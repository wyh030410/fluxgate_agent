

export const root = 'cwd';

function fn_Rt(arg) {
  const lowerCase = arg.replace(/\\/g, '/').toLowerCase();
  return lowerCase === '.mcp.json' || lowerCase.endsWith('/.mcp.json') || /(^|\/)\.claude\/settings(?:\.local)?\.json$/.test(lowerCase);
}

function fn_pe(arg) {
  return !!arg.path && !arg.readOnly && arg.content !== arg.savedContent;
}

function fn_bs(arg, arg2, arg3) {
  return `${arg}\0${arg2}\0${arg3}`;
}

export function fn_me(arg, kind) {
  const value = arg ?? {};
  return {
    kind,
    code: typeof value.code == 'string' ? value.code : null,
    hint: typeof value.hint == 'string' ? value.hint : null,
    status: typeof value.status == 'number' ? value.status : null,
    message: typeof value.message == 'string' && value.message ? value.message : String(arg)
  };
}

function fn_ws(arg) {
  const value = arg;
  return value?.hint === 'conflict' || value?.status === 409 || value?.code === 'WORKSPACE_IO_ERROR' && /changed since it was read/i.test(value.message ?? '');
}

function fn_Ye(arg) {
  const value = arg;
  return value?.hint === 'not_found' || value?.status === 404 && value?.code !== 'SESSION_NOT_FOUND';
}

function isAbort(arg) {
  return arg?.name === 'AbortError';
}

function fn_et(autoSave = true) {
  return {
    root,
    path: '',
    content: '',
    savedContent: '',
    sha256: '',
    mtimeMs: 0,
    size: 0,
    readOnly: true,
    readOnlyReason: null,
    autoSave,
    state: 'clean',
    loading: false,
    error: null,
    external: null
  };
}

export function fn_xs(arg, arg2 = {}) {
  const state = (arg2.observe ?? (arg3 => arg3))(fn_et()),
    debounceMs = arg2.debounceMs ?? 1000;
  let value,
    gen = 0,
    value2,
    value3 = false,
    value4,
    value5 = false;
  const fn = () => arg2.onChange?.(Object.freeze({
      ...state
    })),
    fn2 = () => {
      if (value) {
        clearTimeout(value);
      }
      value = undefined;
    },
    fn3 = () => {
      fn2();
      if (!value5) {
        value = setTimeout(() => {
          value = undefined;
          save();
        }, debounceMs);
      }
    },
    fn4 = (arg3, arg4) => arg2.scope && arg2.drafts ? fn_bs(arg2.scope, arg3, arg4) : null,
    fn5 = () => (value4?.abort(), value4 = typeof AbortController > 'u' ? undefined : new AbortController(), value4?.signal),
    fn6 = () => ({
      gen,
      root: state.root,
      path: state.path
    }),
    fn7 = arg3 => !value5 && arg3.gen === gen && arg3.root === state.root && arg3.path === state.path;
  function fn8(arg3, arg4) {
    Object.assign(state, {
      root: arg3.root ?? arg4,
      path: arg3.path,
      content: arg3.content,
      savedContent: arg3.content,
      sha256: arg3.sha256,
      mtimeMs: arg3.mtimeMs,
      size: arg3.size ?? fn_zt(arg3.content),
      readOnly: !!arg2.readOnlyReason || arg3.readOnly || fn_Rt(arg3.path),
      readOnlyReason: arg2.readOnlyReason ?? arg3.readOnlyReason ?? (fn_Rt(arg3.path) ? 'protected' : null),
      state: 'clean',
      loading: false,
      error: null,
      external: null
    });
  }
  /** What changed on disk and what the user wrote meanwhile, as one text; it still has to be saved. */
  function merge(external, base = state.savedContent) {
    const content = !state.readOnly && arg2.merge?.(base, state.content, external.content);
    if (typeof content != 'string') return false;
    fn8(external, state.root);
    if (content === external.content) return true;
    state.content = content;
    state.state = 'dirty';
    if (state.autoSave && !value2) fn3();
    return true;
  }
  function fn9(external) {
    const value6 = fn4(state.root, state.path),
      value7 = value6 ? arg2.drafts.get(value6) : undefined;
    if (!(!value6 || !value7 || state.readOnly)) {
      if (value7.content === external.content) {
        arg2.drafts.delete(value6);
        return;
      }
      state.content = value7.content;
      // Once it is in the text it must not come back: whoever leaves it unsaved puts it aside again.
      arg2.drafts.delete(value6);
      if (value7.baseSha256 === external.sha256) {
        state.state = 'dirty';
        if (state.autoSave) {
          fn3();
        }
      } else if (!merge(external, value7.savedContent)) {
        state.sha256 = value7.baseSha256;
        state.external = external;
        state.state = 'conflict';
      }
    }
  }
  async function open(path, arg3 = {}) {
    const root2 = arg3.root ?? root;
    if (state.path === path && state.root === root2 && !(state.state === 'error' && state.error?.kind === 'read')) return 'same';
    fn2();
    value3 = false;
    const value6 = ++gen,
      signal = fn5();
    if (Object.assign(state, {
      ...fn_et(state.autoSave),
      root: root2,
      path,
      loading: true
    }), fn(), value2 && (await value2.catch(() => false)), value6 !== gen || value5) return false;
    try {
      const value7 = await arg.read(path, {
        root: root2,
        signal
      });
      return value6 !== gen || value5 ? false : (fn8(value7, root2), fn9(value7), fn(), true);
    } catch (error) {
      if (value6 !== gen || value5 || isAbort(error)) return false;
      const key = fn4(root2, path), draft = key && fn_Ye(error) && !arg2.readOnlyReason ? arg2.drafts.get(key) : null;
      if (draft) {
        // The file is gone, what the user wrote in it is not.
        arg2.drafts.delete(key);
        Object.assign(state, { content: draft.content, savedContent: draft.savedContent, sha256: draft.baseSha256, readOnly: false, loading: false, error: null, state: 'deleted' });
        fn();
        return true;
      }
      return (Object.assign(state, {
        loading: false,
        readOnly: true,
        state: 'error',
        error: fn_me(error, 'read')
      }), fn()), false;
    }
  }
  async function save(arg3 = state.sha256) {
    if (state.readOnly || !state.path || state.loading || value5) return false;
    if (value2) {
      value3 = true;
      const value8 = fn6();
      return value2.then(async result => !value3 || !fn7(value8) ? result : (value3 = false, state.state === 'conflict' || state.state === 'deleted' ? false : save(state.sha256)));
    }
    fn2();
    const value6 = fn6(),
      content = state.content,
      value7 = fn4(value6.root, value6.path);
    return state.state = 'saving', state.error = null, fn(), value2 = (async () => {
      try {
        const value8 = await arg.write(value6.path, content, arg3, {
          root: value6.root
        });
        return value7 && arg2.drafts.get(value7)?.content === content && arg2.drafts.delete(value7), fn7(value6) && (Object.assign(state, {
          sha256: value8.sha256,
          mtimeMs: value8.mtimeMs,
          size: value8.size ?? fn_zt(content),
          savedContent: content,
          error: null,
          external: null
        }), state.state = state.content === content ? 'saved' : 'dirty', fn()), true;
      } catch (error) {
        if (!fn7(value6)) return false;
        if (fn_ws(error)) try {
          const external = await arg.read(value6.path, {
            root: value6.root,
            signal: fn5()
          });
          if (!fn7(value6)) return false;
          arg2.settle?.();
          if (external.sha256 === state.sha256) {
            state.state = 'error';
            state.error = fn_me(error, 'write');
          } else if (!merge(external)) {
            state.external = external;
            state.state = 'conflict';
            state.error = null;
          }
        } catch (error2) {
          if (!fn7(value6)) return false;
          if (fn_Ye(error2)) {
            state.external = null;
            state.state = 'deleted';
            state.error = null;
          } else {
            state.state = 'conflict';
            state.external = null;
            state.error = fn_me(error, 'write');
          }
        } else {
          state.state = 'error';
          state.error = fn_me(error, 'write');
        }
        return fn(), false;
      } finally {
        value2 = undefined;
        if (fn7(value6) && state.autoSave && state.state === 'dirty' && !value && !value3) {
          fn3();
        }
      }
    })(), value2;
  }
  function edit(content) {
    if (state.readOnly || !state.path || state.loading) {
      fn();
      return;
    }
    if (content !== state.content) {
      if (state.content = content, state.state === 'conflict' || state.state === 'deleted') {
        fn();
        return;
      }
      if (state.error = null, content === state.savedContent && state.state !== 'saving') {
        fn2();
        state.state = 'clean';
        fn();
        return;
      }
      if (state.state !== 'saving') {
        state.state = 'dirty';
      }
      fn();
      if (state.autoSave) {
        fn3();
      }
    }
  }
  async function flush() {
    if (fn2(), !fn_pe(state)) return value2 ? value2.then(() => !fn_pe(state)) : true;
    if (state.state === 'conflict' || state.state === 'deleted') return false;
    if (value2 && (await value2), !fn_pe(state)) return true;
    const state2 = state.state;
    if (state2 === 'conflict' || state2 === 'deleted') return false;
    // Merged with a change on disk: what came out is saved too.
    return (await save()) || state.state === 'dirty' && save();
  }
  async function checkExternalChange(arg3 = {}) {
    if (!state.path || state.loading || state.state === 'saving' || value2 || value5 || state.state === 'error' && state.error?.kind === 'read') return false;
    const value6 = fn6(),
      signal = fn5();
    try {
      if (arg.probe && !arg3.force) {
        const value8 = await arg.probe(value6.path, {
          root: value6.root,
          signal
        });
        if (!fn7(value6) || value2) return false;
        if (!value8.exists) return fn11();
        const external = state.external ?? state;
        if (state.state !== 'deleted' && value8.mtimeMs === external.mtimeMs && value8.size === (external.size ?? state.size)) return false;
      }
      const value7 = await arg.read(value6.path, {
        root: value6.root,
        signal
      });
      return !fn7(value6) || value2 ? false : fn10(value7);
    } catch (error) {
      return !fn7(value6) || isAbort(error) ? false : fn_Ye(error) ? fn11() : false;
    }
  }
  function fn10(external) {
    if (external.sha256 === state.sha256 && state.state !== 'deleted') return state.mtimeMs = external.mtimeMs, state.size = external.size ?? state.size, state.state !== 'conflict' ? false : (state.external = null, state.state = fn_pe(state) ? 'dirty' : 'clean', fn(), state.state === 'dirty' && state.autoSave && fn3(), true);
    // What is still being typed somewhere else than in the text becomes part of it before the text changes.
    arg2.settle?.();
    const value6 = fn_pe(state);
    return state.state === 'deleted' && external.content === state.content || !value6 && state.state !== 'conflict' && state.state !== 'deleted' ? fn8(external, state.root) : state.state !== 'conflict' && state.state !== 'deleted' && merge(external) || (state.external = external, state.state = 'conflict', state.error = null), fn(), true;
  }
  function fn11() {
    return state.state === 'deleted' ? false : (fn2(), state.state = 'deleted', state.external = null, state.error = null, fn(), true);
  }
  async function resolveConflict(arg3) {
    if (value2 && (await value2.catch(() => false)), state.readOnly) return false;
    if (state.state === 'deleted') return arg3 !== 'recreate' && arg3 !== 'override' ? false : save(null);
    if (state.state !== 'conflict') return false;
    if (arg3 === 'discard') {
      if (!state.external) return false;
      fn8(state.external, state.root);
      const value6 = fn4(state.root, state.path);
      return value6 && arg2.drafts.delete(value6), fn(), true;
    }
    return state.external ? save(state.external.sha256) : checkExternalChange({
      force: true
    });
  }
  async function cancel() {
    if (fn2(), !state.path) return false;
    if (value2) {
      await value2.catch(() => false);
    }
    const value6 = fn6();
    try {
      const value7 = await arg.read(value6.path, {
        root: value6.root,
        signal: fn5()
      });
      if (!fn7(value6)) return false;
      fn8(value7, value6.root);
      const value8 = fn4(value6.root, value6.path);
      return value8 && arg2.drafts.delete(value8), fn(), true;
    } catch (error) {
      return !fn7(value6) || isAbort(error) ? false : fn_Ye(error) ? fn11() : (state.error = fn_me(error, 'read'), fn(), false);
    }
  }
  function discard() {
    fn2();
    value3 = false;
    const value6 = fn4(state.root, state.path);
    if (value6) {
      arg2.drafts.delete(value6);
    }
    if (state.path) {
      state.content = state.savedContent;
      if (state.state !== 'deleted') {
        state.state = 'clean';
      }
      state.external = null;
      state.error = null;
      fn();
    }
  }
  function stashDraft() {
    const value6 = fn4(state.root, state.path);
    return !value6 || !fn_pe(state) ? false : (arg2.drafts.set(value6, {
      content: state.content,
      baseSha256: state.sha256,
      savedContent: state.savedContent
    }), true);
  }
  function close() {
    fn2();
    value4?.abort();
    value3 = false;
    gen++;
    Object.assign(state, fn_et(state.autoSave));
    fn();
  }
  function setAutoSave(autoSave) {
    state.autoSave = autoSave;
    if (autoSave && state.state === 'dirty') {
      fn3();
    } else {
      if (!autoSave) {
        fn2();
      }
    }
    fn();
  }
  function matches(arg3) {
    return !!state.path && arg3.path === state.path && (arg3.root ?? root) === state.root;
  }
  function dispose() {
    fn2();
    value4?.abort();
    gen++;
    value5 = true;
  }
  return {
    state,
    open,
    edit,
    save,
    flush,
    cancel,
    discard,
    close,
    stashDraft,
    checkExternalChange,
    resolveConflict,
    setAutoSave,
    matches,
    dispose,
    hasUnsavedChanges: () => fn_pe(state)
  };
}

function fn_zt(arg) {
  return typeof TextEncoder > 'u' ? arg.length : new TextEncoder().encode(arg).length;
}
