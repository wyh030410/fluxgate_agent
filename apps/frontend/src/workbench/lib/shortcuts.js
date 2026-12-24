

const const_Id = {
  help: ['Ctrl+/', 'Cmd+/'],
  newSession: ['Ctrl+N', 'Cmd+N'],
  environment: ['Alt+1–9', 'Cmd+Option+1–9'],
  newEnvironment: ['Alt+0', 'Cmd+Option+0'],
  closeSession: ['Ctrl+W', 'Cmd+W'],
  nextTab: ['Ctrl+Tab', 'Ctrl+Tab'],
  previousTab: ['Ctrl+Shift+Tab', 'Ctrl+Shift+Tab'],
  nextSession: ['Ctrl+Shift+]', 'Cmd+Shift+]'],
  previousSession: ['Ctrl+Shift+[', 'Cmd+Shift+['],
  escape: ['Esc', 'Esc'],
  suggestion: ['Tab / →', 'Tab / →'],
  diff: ['Ctrl+Shift+D', 'Cmd+Shift+D'],
  browser: ['Ctrl+Shift+B', 'Cmd+Shift+B'],
  element: ['Ctrl+Shift+S', 'Cmd+Shift+S'],
  terminal: ['Ctrl+`', 'Ctrl+`'],
  closePane: ['Ctrl+\\', 'Cmd+\\'],
  unsplit: ['Ctrl+Alt+W', 'Cmd+Ctrl+W'],
  sideChat: ['Ctrl+;', 'Cmd+;'],
  transcript: ['Ctrl+O', 'Ctrl+O'],
  permissions: ['Ctrl+Shift+M', 'Cmd+Shift+M'],
  model: ['Ctrl+Shift+I', 'Cmd+Shift+I'],
  effort: ['Ctrl+Shift+E', 'Cmd+Shift+E'],
  menuItem: ['1–9', '1–9'],
  comments: ['Ctrl+Enter', 'Cmd+Enter'],
  sidebar: ['Ctrl+B', 'Cmd+B'],
  search: ['Ctrl+K', 'Cmd+K'],
  find: ['Ctrl+F', 'Cmd+F'],
  zoomIn: ['Ctrl+=', 'Cmd+='],
  zoomOut: ['Ctrl+-', 'Cmd+-'],
  zoomReset: ['Ctrl+0', 'Cmd+0']
};

export const const_Ka = Object.keys(const_Id);

export const set8 = new Set(['escape', 'suggestion', 'transcript', 'comments', 'sidebar', 'search', 'find', 'zoomIn', 'zoomOut', 'zoomReset']);

function isLocal(arg) {
  return set8.has(arg);
}

export function fn_Ul(arg, arg2) {
  return const_Id[arg][arg2 === 'mac' ? 1 : 0];
}

export function fn_Ed2(arg, arg2) {
  const value = arg2.split('+'),
    value2 = value.pop();
  if (!!arg.metaKey !== value.includes('Cmd') || !!arg.ctrlKey !== value.includes('Ctrl') || !!arg.shiftKey !== value.includes('Shift') || !!arg.altKey !== (value.includes('Alt') || value.includes('Option'))) return false;
  if (value2 === '1–9' || value2 === '0') {
    const value3 = fn_tl(arg);
    return value2 === '0' ? value3 === 0 : value3 >= 1 && value3 <= 9;
  }
  return value2 === ']' && arg.key === '}' || value2 === '[' && arg.key === '{' ? true : arg.key.toLowerCase() === value2.toLowerCase();
}

export function fn_tl(arg) {
  return /^\d$/.test(arg.key) ? Number(arg.key) : arg.altKey && /^Digit\d$/.test(arg.code) ? Number(arg.code.slice(-1)) : -1;
}

export function fn_Rd(arg, arg2) {
  return !arg.isComposing && arg.keyCode !== 229 && fn_Ed2(arg, fn_Ul('closeSession', arg2));
}

const set9 = new Set(['closeSession', 'closePane', 'unsplit']);

export function fn_u8(arg = {}) {
  let mode = arg.mode ?? 'coding',
    activeSessionId = null,
    list = [],
    list2 = [],
    newSession = false,
    environmentCount = 0,
    paneId = null,
    paneArea = null;
  const list3 = [],
    list4 = [],
    set21 = new Set(),
    set22 = new Set();
  function snapshot() {
    return {
      mode,
      activeSessionId,
      visibleSessions: [...list],
      splitSessions: [...list2],
      newSession,
      environmentCount,
      paneId,
      paneArea,
      layers: list3.length
    };
  }
  function fn() {
    const value = snapshot();
    for (const item of [...set22]) try {
      item(value);
    } catch {}
  }
  function setMode(arg2) {
    if (mode !== arg2) {
      mode = arg2;
      fn();
    }
  }
  function setNavigation(arg2) {
    if (arg2.visibleSessions) {
      list = [...arg2.visibleSessions];
    }
    if (arg2.newSession !== undefined) {
      newSession = arg2.newSession;
    }
    if (arg2.environmentCount !== undefined) {
      environmentCount = Math.max(0, Math.floor(arg2.environmentCount));
    }
    if (arg2.activeSessionId !== undefined) {
      activeSessionId = arg2.activeSessionId;
    }
    fn();
  }
  function setSplit(arg2, arg3) {
    list2 = [...arg2];
    if (arg3) {
      activeSessionId = arg3;
    }
    fn();
  }
  function focusSession(arg2) {
    !arg2 || activeSessionId === arg2 || (activeSessionId = arg2, fn());
  }
  function focusPane(arg2, arg3 = null) {
    paneId = arg2;
    paneArea = arg2 ? arg3 : null;
    fn();
  }
  function pushLayer(arg2) {
    const value = {
      ...arg2
    };
    return list3.push(value), fn(), {
      update(arg3) {
        Object.assign(value, arg3);
        fn();
      },
      close() {
        const value2 = list3.indexOf(value);
        if (value2 >= 0) {
          list3.splice(value2, 1);
          fn();
        }
      }
    };
  }
  const fn2 = () => list3.at(-1);
  function context(arg2) {
    if (mode !== 'coding') return null;
    let attribute, attribute2, attribute3;
    for (const item of arg2.composedPath()) {
      const value3 = item;
      if (typeof value3.getAttribute == 'function') {
        attribute ??= value3.getAttribute('data-wb-area') ?? undefined;
        attribute2 ??= value3.getAttribute('data-wb-session') ?? undefined;
        attribute3 ??= value3.getAttribute('data-wb-pane') ?? undefined;
      }
    }
    const value = fn2();
    if (value) {
      attribute = value.kind;
    }
    const value2 = list2.length === 2,
      sessionId = attribute2 ?? activeSessionId ?? undefined;
    return {
      area: attribute ?? paneArea ?? 'workspace',
      sessionId,
      visibleSessions: list.length ? list : sessionId ? [sessionId] : [],
      paneId: attribute3 ?? paneId ?? undefined,
      split: value2 && !!sessionId && list2.includes(sessionId),
      newSession,
      environmentCount,
      menuCount: value?.kind === 'menu' ? value.menuCount ?? 0 : 0
    };
  }
  function register(id, handler, options = {}) {
    const value = {
      id,
      handler,
      options
    };
    return list4.push(value), fn(), () => {
      const value2 = list4.indexOf(value);
      if (value2 >= 0) {
        list4.splice(value2, 1);
        fn();
      }
    };
  }
  function declare(id, options = {}) {
    const value = {
      id,
      options
    };
    return list4.push(value), fn(), () => {
      const value2 = list4.indexOf(value);
      if (value2 >= 0) {
        list4.splice(value2, 1);
        fn();
      }
    };
  }
  function guard(arg2) {
    return set21.add(arg2), () => {
      set21.delete(arg2);
    };
  }
  function fn3(arg2) {
    const value = list4.filter(item => item.id === arg2.id && item.handler);
    return value.findLast(item => item.options.sessionId && item.options.sessionId === arg2.sessionId) ?? value.findLast(item => !item.options.sessionId);
  }
  function fn4(arg2) {
    try {
      return arg2.options.available?.() ?? true;
    } catch {
      return 'unavailable';
    }
  }
  function dispatch(arg2, {
    force = false
  } = {}) {
    if (arg2.id === 'menuItem') {
      const value3 = fn2();
      return value3?.kind !== 'menu' || !value3.select || !arg2.number ? false : value3.select(arg2.number) !== false;
    }
    const value = fn3(arg2);
    if (!value?.handler) return false;
    const value2 = fn4(value);
    if (value2 !== true) return arg.onUnavailable?.(arg2.id, value2), true;
    if (!force && set9.has(arg2.id)) for (const item of [...set21]) {
      let value3 = false;
      try {
        value3 = item(arg2);
      } catch {
        value3 = false;
      }
      if (!value3) return true;
    }
    return value.handler(arg2) !== false;
  }
  function escape(arg2) {
    const value = fn2();
    return value ? value.onEscape && value.onEscape() !== false ? true : value.kind === 'dialog' : dispatch({
      id: 'escape',
      sessionId: arg2 ?? activeSessionId ?? undefined
    });
  }
  function delivered() {
    return const_Ka.filter(item => list4.some(item2 => item2.id === item && fn4(item2) === true));
  }
  function unavailable() {
    const value = {};
    for (const item of const_Ka) {
      const value2 = list4.filter(item2 => item2.id === item);
      if (!value2.length || value2.some(item2 => fn4(item2) === true)) continue;
      const value3 = fn4(value2.at(-1));
      if (typeof value3 == 'string') {
        value[item] = value3;
      }
    }
    return value;
  }
  function subscribe(arg2) {
    return set22.add(arg2), () => {
      set22.delete(arg2);
    };
  }
  return {
    snapshot,
    subscribe,
    setMode,
    setNavigation,
    setSplit,
    focusSession,
    focusPane,
    pushLayer,
    topLayer: () => {
      const value = fn2();
      return value ? {
        kind: value.kind,
        menuCount: value.menuCount ?? 0
      } : null;
    },
    context,
    escape,
    commands: {
      register,
      declare,
      guard,
      dispatch,
      delivered,
      unavailable,
      isLocal
    }
  };
}

export const const_Ad2 = Symbol('workbench-focus-service');
