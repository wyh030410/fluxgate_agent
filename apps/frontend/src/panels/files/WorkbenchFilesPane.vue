<script lang="ts">
import { ChevronRightIcon, EllipsisVerticalIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, RotateCwIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { apiHeaders } from "@/shared/lib/api.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WorkbenchFileEditor from "@/panels/files/WorkbenchFileEditor.vue";
import WorkbenchFileTree from "@/panels/files/WorkbenchFileTree.vue";
import { fn_xs, root } from "@/panels/files/lib/fileEditorState.js";
import { fn_Ln2, fn_Ss } from "@/panels/files/lib/fileTree.js";

const apiV1WorkbenchFilesPath = '/api/v1/workbench/files';
class Class_Et extends Error {
  code;
  hint;
  status;
  detail;
  retryable;
  constructor(arg, arg2 = {}) {
    super(arg);
    this.name = 'FileRequestError';
    this.code = arg2.code ?? null;
    this.hint = arg2.hint ?? null;
    this.status = arg2.status ?? 0;
    this.detail = arg2.detail ?? null;
    this.retryable = arg2.retryable ?? false;
  }
}
function fn_vs(arg) {
  const {
      sessionId
    } = arg,
    fetcher = arg.fetcher ?? ((arg2, arg3) => globalThis.fetch(arg2, arg3)),
    fn = arg2 => {
      const uRLSearchParams = new URLSearchParams({
        sessionId
      });
      if (arg.projectId) {
        uRLSearchParams.set('projectId', arg.projectId);
      }
      for (const [item, item2] of Object.entries(arg2)) {
        if (item2 !== undefined) {
          uRLSearchParams.set(item, item2);
        }
      }
      return uRLSearchParams.toString();
    };
  async function fn2(arg2, arg3 = {}) {
    let value;
    try {
      value = await fetcher(arg2, {
        ...arg3,
        headers: {
          ...apiHeaders(!!arg3.body),
          ...(arg3.headers ?? {})
        }
      });
    } catch (error) {
      throw error?.name === 'AbortError' ? error : new Class_Et(error instanceof Error ? error.message : String(error), {
        code: null,
        status: 0,
        retryable: true
      });
    }
    let value2 = null;
    try {
      value2 = await value.json();
    } catch {
      value2 = null;
    }
    if (!value.ok || !value2?.ok || value2.data === undefined) {
      const error = value2?.error;
      throw new Class_Et(error?.message || `File request failed (${value.status})`, {
        code: error?.code ?? null,
        hint: error?.hint ?? null,
        status: value.status,
        detail: error?.detail ?? null,
        retryable: !!error?.retryable
      });
    }
    return value2.data;
  }
  return {
    sessionId,
    roots: arg2 => fn2(`${apiV1WorkbenchFilesPath}/roots?${fn({})}`, {
      signal: arg2?.signal
    }),
    list: (path, arg2) => fn2(`${apiV1WorkbenchFilesPath}/list?${fn({
      root: arg2?.root,
      path
    })}`, {
      signal: arg2?.signal
    }),
    read: (path, arg2) => fn2(`${apiV1WorkbenchFilesPath}/read?${fn({
      root: arg2?.root,
      path
    })}`, {
      signal: arg2?.signal
    }),
    probe: (path, arg2) => fn2(`${apiV1WorkbenchFilesPath}/probe?${fn({
      root: arg2?.root,
      path
    })}`, {
      signal: arg2?.signal
    }),
    write: (path, content, expectedSha256, arg2) => fn2(`${apiV1WorkbenchFilesPath}/write`, {
      method: 'PUT',
      body: JSON.stringify({
        sessionId,
        ...(arg.projectId ? {
          projectId: arg.projectId
        } : {}),
        root: arg2?.root ?? 'cwd',
        path,
        content,
        expectedSha256
      })
    })
  };
}
const drafts = (() => {
  const map = new Map();
  return {
    get: arg => map.get(arg),
    set: (arg, arg2) => {
      map.set(arg, arg2);
    },
    delete: arg => {
      map.delete(arg);
    }
  };
})();
function fn_Cs(arg, arg2) {
  let value = String(arg ?? '').trim().replace(/^[`'"<]+|[`'">]+$/g, '');
  if (!value || value.includes('\0')) return {
    ok: false,
    reason: 'invalid'
  };
  if (/^file:\/\//i.test(value)) try {
    value = decodeURIComponent(value.replace(/^file:\/\/(localhost)?/i, '')).replace(/^\/([A-Za-z]:)/, '$1');
  } catch {
    return {
      ok: false,
      reason: 'invalid'
    };
  }
  let line = null;
  const value2 = /#L(\d+)(?:-L?\d+)?$/i.exec(value);
  if (value2) {
    line = Number(value2[1]);
    value = value.slice(0, value2.index);
  }
  const value3 = /:(\d+)(?::\d+)?$/.exec(value);
  if (value3 && !/^[A-Za-z]:$/.test(value.slice(0, value3.index))) {
    line = line ?? Number(value3[1]);
    value = value.slice(0, value3.index);
  }
  const value4 = value.replace(/\\/g, '/');
  if (!(/^[A-Za-z]:\//.test(value4) || value4.startsWith('/') || value4.startsWith('//'))) {
    const path = fn_Pt(value4);
    return path === null ? {
      ok: false,
      reason: 'outside'
    } : {
      ok: true,
      root,
      path,
      line
    };
  }
  const value5 = /^[A-Za-z]:\//.test(value4) || value4.startsWith('//'),
    fn = arg3 => value5 ? arg3.toLowerCase() : arg3,
    value6 = fn(fn_tt(value4)),
    value7 = arg2.map(item => ({
      id: item.id,
      base: fn(fn_tt(item.path.replace(/\\/g, '/'))).replace(/\/+$/, '')
    })).sort((value8, value9) => value9.base.length - value8.base.length);
  for (const item of value7) {
    if (value6 === item.base) return {
      ok: false,
      reason: 'invalid'
    };
    if (value6.startsWith(`${item.base}/`)) {
      const path = fn_Pt(fn_tt(value4).slice(item.base.length + 1));
      return path === null ? {
        ok: false,
        reason: 'outside'
      } : {
        ok: true,
        root: item.id,
        path,
        line
      };
    }
  }
  return {
    ok: false,
    reason: 'outside'
  };
}
function fn_tt(arg) {
  return arg.replace(/\/{2,}/g, (arg2, arg3) => arg3 === 0 ? '//' : '/');
}
function fn_Pt(arg) {
  const list = [];
  for (const item of arg.split('/')) if (!(item === '' || item === '.')) {
    if (item === '..') return null;
    list.push(item);
  }
  return list.length ? list.join('/') : null;
}
function fn_Me2(arg, arg2 = arg.kind) {
  const code = arg.code,
    hint = arg.hint,
    fn = (arg3, retry) => ({
      key: arg3,
      retry,
      code
    });
  return hint === 'not_found' ? fn('notFound', true) : hint === 'binary' ? fn('binary', false) : hint === 'not_utf8' ? fn('notUtf8', false) : hint === 'too_large' ? fn('tooLarge', false) : hint === 'not_a_file' ? fn('notAFile', false) : hint === 'cwd_missing' ? fn('cwdMissing', true) : hint === 'root_missing' ? fn('rootMissing', true) : hint?.startsWith('read_only') ? fn('readOnly', false) : code === 'WORKSPACE_PATH_OUTSIDE' ? fn('outside', false) : code === 'SESSION_NOT_FOUND' ? fn('sessionMissing', false) : code === null && (arg.status === 0 || arg.status === null) ? fn('offline', true) : fn(arg2 === 'list' ? 'listFailed' : arg2 === 'write' ? 'saveFailed' : 'readFailed', true);
}
function fn_As(arg, arg2) {
  return [`operation: ${arg.kind}`, `code: ${arg.code ?? 'none'}`, `hint: ${arg.hint ?? 'none'}`, `status: ${arg.status ?? 'none'}`, `session: ${arg2.sessionId}`, arg2.root ? `root: ${arg2.root}` : null, arg2.path ? `path: ${arg2.path}` : null, `message: ${arg.message}`].filter(Boolean).join(`
`);
}
const const_ra = 2000;
const fluxgateWorkbenchFilesAutoSaveKey = 'fluxgate-workbench:files:auto-save';
const fluxgateWorkbenchFilesTreeWidthKey = 'fluxgate-workbench:files:tree-width';
const const_Vt = 200;
const ariaValuemin = 130;
const ariaValuemax = 360;
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  projectId: {
    default: null
  },
  wslReadOnly: {
    type: Boolean
  },
  openPath: {
    default: null
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const emit = defineEmits(['path-opened', 'dirty-change', 'file-context-menu']);
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
function fn() {
  try {
    return globalThis.localStorage?.getItem(fluxgateWorkbenchFilesAutoSaveKey) !== '0';
  } catch {
    return true;
  }
}
function fn2() {
  try {
    const value6 = Number(globalThis.localStorage?.getItem(fluxgateWorkbenchFilesTreeWidthKey));
    if (Number.isFinite(value6) && value6 >= ariaValuemin && value6 <= ariaValuemax) return Math.round(value6);
  } catch {}
  return const_Vt;
}
let value = fn();
const observe = arg => reactive(arg);
function fn3() {
  const client = fn_vs({
      sessionId: props.sessionId,
      projectId: props.projectId
    }),
    doc = fn_xs(client, {
      observe,
      scope: props.sessionId,
      drafts,
      readOnlyReason: props.wslReadOnly ? 'wsl' : undefined
    });
  doc.setAutoSave(value);
  const tree2 = fn_Ss(client, {
    observe
  });
  return {
    sessionId: props.sessionId,
    client,
    doc,
    tree: tree2,
    ready: tree2.load()
  };
}
const state = shallowRef(fn3());
const computedValue = computed(() => state.value.doc);
const tree = computed(() => state.value.tree);
const line = ref(null);
const state2 = ref(null);
const state3 = ref(false);
const heading = ref(null);
const open = ref(false);
const isTreeCollapsed = ref(false);
const startWidth = ref(fn2());
const isResizing = ref(false);
const state4 = reactive({
  open: false,
  path: ''
});
let value2 = null;
let promise = null;
let value3;
let value4;
let value5 = null;
function fn4(arg, arg2 = 3) {
  if (!arg) return [];
  const value6 = arg.split(/[\\/]+/).filter(Boolean);
  return value6.length <= arg2 ? value6 : [value6[0], '…', ...value6.slice(-(arg2 - 1))];
}
const activeKey = computed(() => computedValue.value.state.path ? fn_Ln2(computedValue.value.state.root, computedValue.value.state.path) : null);
const computedValue2 = computed(() => computedValue.value.hasUnsavedChanges());
const text = computed(() => tree.value.state.roots.find(root2 => root2.id === (computedValue.value.state.path ? computedValue.value.state.root : 'cwd'))?.path ?? '');
const computedValue3 = computed(() => fn4(text.value, 3));
const computedValue4 = computed(() => fn4(computedValue.value.state.path, 4));
const computedValue5 = computed(() => isTreeCollapsed.value ? undefined : {
  '--wb-files-tree-w': `${startWidth.value}px`
});
const computedValue6 = computed(() => computedValue.value.state.state === 'error' && computedValue.value.state.error?.kind === 'read' ? fn_Me2(computedValue.value.state.error, 'read') : null);
const computedValue7 = computed(() => {
  const error = computedValue.value.state.error;
  return !error || computedValue.value.state.state === 'conflict' || computedValue.value.state.state === 'deleted' ? null : fn_Me2(error, error.kind === 'write' ? 'write' : 'read');
});
const modelValue = computed({
  get: () => computedValue.value.state.content,
  set: arg => computedValue.value.edit(arg)
});
const computedValue8 = computed(() => !computedValue.value.state.autoSave && !computedValue.value.state.readOnly && computedValue2.value && !['conflict', 'deleted', 'saving'].includes(computedValue.value.state.state));
const computedValue9 = computed(() => {
  const state5 = computedValue.value.state;
  return state5.state === 'saving' ? t('workbenchFiles.saving') : state5.state === 'saved' ? t('workbenchFiles.saved') : state5.state === 'error' ? t('workbenchFiles.saveFailed') : state5.state === 'conflict' ? t('workbenchFiles.conflictShort') : state5.state === 'deleted' ? t('workbenchFiles.deletedShort') : state5.state === 'dirty' ? t('workbenchFiles.unsaved') : '';
});
const computedValue10 = computed(() => {
  const state5 = computedValue.value.state.state;
  return state5 === 'saving' ? 'running' : state5 === 'error' ? 'error' : state5 === 'conflict' || state5 === 'deleted' ? 'warn' : state5 === 'dirty' ? 'idle' : 'ok';
});
const file = computed(() => state4.path.split('/').at(-1) || state4.path);
watch(computedValue2, arg => emit('dirty-change', arg));
watch(() => computedValue.value.state.state, (arg, arg2) => {
  if (arg !== 'deleted' && arg2 !== 'deleted') return;
  const {
    root: root2,
    path
  } = computedValue.value.state;
  if (!path) return;
  const value6 = path.lastIndexOf('/');
  tree.value.refresh(root2, value6 < 0 ? '' : path.slice(0, value6));
});
function fn5(arg) {
  return Math.round(Math.min(ariaValuemax, Math.max(ariaValuemin, arg)));
}
function fn6(arg) {
  try {
    globalThis.localStorage?.setItem(fluxgateWorkbenchFilesTreeWidthKey, String(arg));
  } catch {}
}
function handlePointerdown(arg) {
  if (arg.button === 0) {
    arg.preventDefault();
    value5 = {
      pointerId: arg.pointerId,
      startX: arg.clientX,
      startWidth: startWidth.value
    };
    isResizing.value = true;
    try {
      arg.currentTarget?.setPointerCapture?.(arg.pointerId);
    } catch {}
  }
}
function handlePointermove(arg) {
  !value5 || arg.pointerId !== value5.pointerId || (startWidth.value = fn5(value5.startWidth + (arg.clientX - value5.startX)));
}
function handleLostpointercapture(arg) {
  if (!(!value5 || arg.pointerId !== value5.pointerId)) {
    try {
      arg.currentTarget?.releasePointerCapture?.(arg.pointerId);
    } catch {}
    value5 = null;
    isResizing.value = false;
    fn6(startWidth.value);
  }
}
function handlePointercancel(arg) {
  !value5 || arg.pointerId !== value5.pointerId || (startWidth.value = value5.startWidth, value5 = null, isResizing.value = false);
}
function fn7() {
  startWidth.value = const_Vt;
  try {
    globalThis.localStorage?.removeItem(fluxgateWorkbenchFilesTreeWidthKey);
  } catch {}
}
function handleKeydown(arg) {
  const value6 = arg.shiftKey ? 48 : 16;
  let value7 = null;
  if (arg.key === 'ArrowRight') {
    value7 = startWidth.value + value6;
  } else {
    if (arg.key === 'ArrowLeft') {
      value7 = startWidth.value - value6;
    } else {
      if (arg.key === 'Home') {
        value7 = ariaValuemin;
      } else {
        if (arg.key === 'End') {
          value7 = ariaValuemax;
        }
      }
    }
  }
  if (value7 != null) {
    arg.preventDefault();
    startWidth.value = fn5(value7);
    fn6(startWidth.value);
  }
}
function fn8(arg) {
  if (arg.tree.dispose(), arg.doc.hasUnsavedChanges() && (arg.doc.stashDraft(), arg.doc.state.autoSave && arg.doc.state.state !== 'conflict' && arg.doc.state.state !== 'deleted')) {
    arg.doc.flush().finally(() => arg.doc.dispose());
    return;
  }
  arg.doc.dispose();
}
watch(() => [props.sessionId, props.projectId, props.wslReadOnly], ([arg, arg2, arg3], [arg4, arg5, arg6]) => {
  if (arg === arg4 && arg2 === arg5 && arg3 === arg6) return;
  const value6 = state.value;
  fn10('cancel');
  state2.value = null;
  line.value = null;
  state.value = fn3();
  fn8(value6);
  if (props.openPath) {
    openPath2(props.openPath);
  }
});
async function openFile(root2, arg, value6 = null) {
  const value7 = state.value,
    doc = value7.doc;
  if (doc.state.path === arg && doc.state.root === root2 && !(doc.state.state === 'error' && doc.state.error?.kind === 'read')) return line.value = value6, emit('path-opened', arg, {
    sessionId: value7.sessionId,
    root: root2
  }), true;
  if (doc.hasUnsavedChanges() && !(await canClose()) || state.value !== value7) return false;
  line.value = null;
  const value8 = await doc.open(arg, {
    root: root2
  });
  return state.value !== value7 || value8 === false ? false : (line.value = value6, emit('path-opened', arg, {
    sessionId: value7.sessionId,
    root: root2
  }), true);
}
async function openPath2(arg) {
  const value6 = state.value;
  if (await value6.ready, state.value !== value6) return false;
  const value7 = fn_Cs(arg, value6.tree.state.roots.length ? value6.tree.state.roots : [{
    id: 'cwd',
    path: ''
  }]);
  if (!value7.ok) return state2.value = {
    reason: value7.reason
  }, false;
  state2.value = null;
  const value8 = await openFile(value7.root, value7.path, value7.line);
  return value8 && state.value === value6 && value6.tree.reveal(value7.root, value7.path), value8;
}
watch(() => props.openPath, arg => {
  if (arg) {
    openPath2(arg);
  }
});
function handleClick() {
  const value6 = computedValue.value;
  value6.open(value6.state.path, {
    root: value6.state.root
  });
}
function handleClick2() {
  computedValue.value.close();
}
async function handleClick3() {
  computedValue.value.hasUnsavedChanges() && !(await canClose()) || computedValue.value.close();
}
function fn9() {
  return promise || (state4.open = true, state4.path = computedValue.value.state.path, promise = new Promise(resolve => {
    value2 = resolve;
  }), promise);
}
function fn10(arg) {
  if (!state4.open && !value2) return;
  const value6 = value2;
  state4.open = false;
  value2 = null;
  promise = null;
  value6?.(arg);
}
async function canClose() {
  const value6 = computedValue.value;
  if (!value6.hasUnsavedChanges()) return true;
  const value7 = value6.state.state === 'conflict' || value6.state.state === 'deleted';
  return value6.state.autoSave && !value7 && (await value6.flush()) || value6 !== computedValue.value ? true : fn11(value6, await fn9());
}
async function fn11(arg, arg2) {
  return arg2 === 'cancel' ? false : arg2 === 'discard' ? (arg.discard(), true) : arg.state.state === 'conflict' ? arg.resolveConflict('override') : arg.state.state === 'deleted' ? arg.resolveConflict('recreate') : arg.save();
}
function handleClick4() {
  computedValue.value.save();
}
function handleClick5() {
  computedValue.value.cancel();
}
function fn12(arg) {
  computedValue.value.resolveConflict(arg);
}
function handleClick6() {
  tree.value.load();
}
function fn13(arg, arg2) {
  const path = tree.value.state.roots.find(root2 => root2.id === arg)?.path;
  if (!path) return null;
  const value6 = path.includes('\\') ? '\\' : '/';
  return arg2 ? `${path.replace(/[\\/]+$/, '')}${value6}${arg2.split('/').join(value6)}` : path;
}
function fn14(root2, relativePath, entryType, arg, arg2, anchor) {
  const absolutePath = fn13(root2, relativePath),
    path = root2 === 'cwd' ? relativePath : absolutePath ?? relativePath;
  return {
    target: {
      kind: 'file',
      sessionId: state.value.sessionId,
      path,
      source: 'files'
    },
    root: root2,
    relativePath,
    absolutePath,
    entryType,
    x: arg,
    y: arg2,
    anchor
  };
}
function handleOpenFile(arg) {
  openFile(arg.root, arg.path);
}
function handleContextMenu(arg) {
  const {
    node
  } = arg;
  emit('file-context-menu', fn14(node.root, node.path, node.type === 'file' ? 'file' : 'dir', arg.x, arg.y, arg.anchor));
}
function handleContextmenu(arg) {
  arg.preventDefault();
  const state5 = computedValue.value.state;
  emit('file-context-menu', fn14(state5.root, state5.path, 'file', arg.clientX ?? 0, arg.clientY ?? 0, arg.currentTarget ?? null));
}
function handleUpdateModelValue(arg) {
  value = arg;
  computedValue.value.setAutoSave(value);
  try {
    globalThis.localStorage?.setItem(fluxgateWorkbenchFilesAutoSaveKey, value ? '1' : '0');
  } catch {}
}
function handleKeydown2(arg) {
  if (arg.isComposing || arg.altKey || arg.shiftKey || !(arg.ctrlKey || arg.metaKey) || arg.key.toLowerCase() !== 's') return;
  const value6 = computedValue.value;
  !value6.state.path || value6.state.readOnly || (arg.preventDefault(), arg.stopPropagation(), value6.state.state === 'conflict' || value6.state.state === 'deleted' ? Promise.resolve(false) : value6.save());
}
async function fn15(arg, arg2) {
  const state5 = computedValue.value.state,
    value6 = fn_As(arg, {
      sessionId: state.value.sessionId,
      root: state5.path ? state5.root : undefined,
      path: state5.path || undefined
    });
  try {
    await globalThis.navigator?.clipboard?.writeText(value6);
  } catch {}
  anchoredToast.show(arg2?.currentTarget ?? null, t('workbenchFiles.copied'));
  state3.value = true;
  if (value4) {
    clearTimeout(value4);
  }
  value4 = setTimeout(() => {
    state3.value = false;
  }, 1500);
}
function notifyWorkspaceChanged(arg) {
  const value6 = computedValue.value;
  if (arg.some(item => value6.matches(item))) {
    value6.checkExternalChange({
      force: true
    });
  }
  const set = new Set();
  for (const item of arg) {
    if (item.type === 'modified') continue;
    const value7 = item.path.lastIndexOf('/');
    set.add(`${item.root ?? 'cwd'}:${value7 < 0 ? '' : item.path.slice(0, value7)}`);
  }
  for (const item of set) {
    const value7 = item.indexOf(':');
    tree.value.refresh(item.slice(0, value7), item.slice(value7 + 1));
  }
}
function fn16(arg) {
  const value6 = computedValue.value;
  if (value6.hasUnsavedChanges()) {
    value6.stashDraft();
    if (value6.state.autoSave && value6.state.state !== 'conflict' && value6.state.state !== 'deleted') {
      value6.flush();
    }
    arg.preventDefault();
    arg.returnValue = '';
  }
}
onMounted(() => {
  value3 = setInterval2(() => {
    typeof document < 'u' && document.visibilityState === 'hidden' || computedValue.value.checkExternalChange();
  }, const_ra);
  globalThis.window?.addEventListener?.('beforeunload', fn16);
  if (props.openPath) {
    openPath2(props.openPath);
  }
});
onBeforeUnmount(() => {
  if (value3) {
    clearInterval(value3);
  }
  if (value4) {
    clearTimeout(value4);
  }
  globalThis.window?.removeEventListener?.('beforeunload', fn16);
  fn10('cancel');
  fn8(state.value);
});
defineExpose({
  canClose,
  flush: () => computedValue.value.flush(),
  hasUnsavedChanges: () => computedValue.value.hasUnsavedChanges(),
  openPath: openPath2,
  openFile,
  notifyWorkspaceChanged,
  focus: () => heading.value?.focus()
});
</script>

<template>
  <section
    class="wb-files"
    :class="{ 'is-embedded': embedded, 'is-resizing': isResizing }"
    role="region"
    :aria-label="t('workbenchFiles.title')"
    @keydown="handleKeydown2"
  >
    <Teleport defer="" :to="toolsTarget || 'body'" :disabled="!embedded || !toolsTarget">
      <header class="wb-files-head" :class="{ 'is-embedded': embedded }" data-pane-tools-of="files">
        <h2
          ref_key="heading"
          ref="heading"
          class="wb-files-title"
          :class="{ 'wb-files-sr': embedded }"
          tabindex="-1"
        >{{ t('workbenchFiles.title') }}</h2>
        <WbTooltip :text="t('workbenchFiles.toggleTree')" side="bottom">
          <button
            type="button"
            class="wb-files-icon"
            :aria-label="t('workbenchFiles.toggleTree')"
            :aria-pressed="!isTreeCollapsed"
            data-testid="files-toggle-tree"
            @click="isTreeCollapsed = !isTreeCollapsed"
          >
            <PanelLeftOpenIcon v-if="isTreeCollapsed" :size="18" :stroke-width="1.75" aria-hidden="true" />
            <PanelLeftCloseIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </WbTooltip>
        <WbTooltip v-if="text" :text="text" side="bottom">
          <span class="wb-files-breadcrumb wb-files-root" data-testid="files-root-breadcrumb">
            <template v-for="(item, index) in computedValue3" :key="`${index}-${item}`">
              <ChevronRightIcon
                v-if="index > 0"
                :size="12"
                :stroke-width="1.75"
                class="wb-crumb-sep"
                aria-hidden="true"
              />
              <span class="wb-crumb-seg" :class="{ 'is-last': index === computedValue3.length - 1 }">{{ item }}</span>
            </template>
          </span>
        </WbTooltip>
        <WbTooltip :text="t('workbenchFiles.refresh')" side="bottom">
          <button
            type="button"
            class="wb-files-icon wb-files-refresh"
            :aria-label="t('workbenchFiles.refresh')"
            @click="handleClick6"
          >
            <RotateCwIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </WbTooltip>
        <WbTooltip :text="t('workbenchFiles.more')" side="bottom">
          <span class="wb-files-menu-wrap">
            <WbMenu v-model:open="open" side="bottom" align="end" :aria-label="t('workbenchFiles.more')">
              <WbMenuCheckboxItem
                :model-value="computedValue.state.autoSave"
                @update:modelValue="handleUpdateModelValue"
              >{{ t('workbenchFiles.autoSave') }}</WbMenuCheckboxItem>
              <WbMenuItem @select="handleClick6">{{ t('workbenchFiles.refresh') }}</WbMenuItem>
              <template #trigger>
                <button
                  type="button"
                  class="wb-files-icon"
                  aria-haspopup="menu"
                  :aria-expanded="open ? 'true' : 'false'"
                  :aria-label="t('workbenchFiles.more')"
                >
                  <EllipsisVerticalIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </template>
            </WbMenu>
          </span>
        </WbTooltip>
      </header>
    </Teleport>
    <div v-if="state2" class="wb-files-notice-wrap">
      <WbAlert
        variant="warning"
        class="wb-files-notice"
        :title="t(`workbenchFiles.pathNotice.${state2.reason}.title`)"
        :description="t(`workbenchFiles.pathNotice.${state2.reason}.reason`)"
      >
        <template #action>
          <WbTooltip :text="t('workbenchFiles.dismiss')" side="left">
            <button
              type="button"
              class="wb-files-icon sm"
              :aria-label="t('workbenchFiles.dismiss')"
              @click="state2 = null"
            >
              <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </template>
      </WbAlert>
    </div>
    <div class="wb-files-body" :class="{ 'is-tree-collapsed': isTreeCollapsed }" :style="computedValue5">
      <nav class="wb-files-tree" :aria-label="t('workbenchFiles.files')" v-show="!isTreeCollapsed">
        <WorkbenchFileTree
          :tree="tree"
          :active-key="activeKey"
          @open-file="handleOpenFile"
          @context-menu="handleContextMenu"
        >
          <template #error="{ problem }">
            <div class="wb-files-problem compact" role="alert">
              <p class="wb-files-problem-title"><span class="wb-dot error" aria-hidden="true" /> {{ t(`workbenchFiles.problem.${fn_Me2(problem, 'list').key}.title`) }}</p>
              <p class="wb-files-problem-reason">{{ t(`workbenchFiles.problem.${fn_Me2(problem, 'list').key}.reason`) }}</p>
              <p v-if="problem.code" class="wb-files-code">{{ problem.code }}</p>
              <div class="wb-files-actions">
                <WbButton variant="outline" size="xs" @click="handleClick6">{{ t('workbenchFiles.retry') }}</WbButton>
                <WbButton variant="ghost" size="xs" @click="fn15(problem, $event)">{{ state3 ? t('workbenchFiles.copied') : t('workbenchFiles.copyDiagnostics') }}</WbButton>
              </div>
            </div>
          </template>
        </WorkbenchFileTree>
      </nav>
      <WbTooltip v-if="!isTreeCollapsed" :text="t('workbenchFiles.resizeTree')" side="right">
        <div
          class="wb-files-resizer"
          :class="{ 'is-resizing': isResizing }"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="t('workbenchFiles.resizeTree')"
          :aria-valuemin="ariaValuemin"
          :aria-valuemax="ariaValuemax"
          :aria-valuenow="startWidth"
          data-files-resizer=""
          @pointerdown="handlePointerdown"
          @pointermove="handlePointermove"
          @pointerup="handleLostpointercapture"
          @pointercancel="handlePointercancel"
          @lostpointercapture="handleLostpointercapture"
          @dblclick.prevent="fn7"
          @keydown="handleKeydown"
        >
          <span class="wb-files-resizer-line" aria-hidden="true" />
        </div>
      </WbTooltip>
      <main class="wb-files-main">
        <div v-if="!computedValue.state.path" class="wb-files-placeholder">
          <PaneEmpty art="files" :title="t('workbenchFiles.chooseFile')" />
        </div>
        <div
          v-else-if="computedValue.state.loading"
          class="wb-files-loading"
          role="status"
          :aria-label="t('workbenchFiles.loadingFile')"
        >
          <WbSkeleton v-for="item in 9" :key="item" :width="`${30 + item * 37 % 60}%`" height="14px" />
        </div>
        <div v-else-if="computedValue6" class="wb-files-problem" role="alert">
          <p class="wb-files-problem-path" :title="computedValue.state.path">{{ computedValue.state.path }}</p>
          <p class="wb-files-problem-title"><span class="wb-dot error" aria-hidden="true" /> {{ t(`workbenchFiles.problem.${computedValue6.key}.title`) }}</p>
          <p class="wb-files-problem-reason">{{ t(`workbenchFiles.problem.${computedValue6.key}.reason`) }}</p>
          <p v-if="computedValue6.code" class="wb-files-code">{{ computedValue6.code }}</p>
          <div class="wb-files-actions">
            <WbButton v-if="computedValue6.retry" variant="outline" size="sm" @click="handleClick">{{ t('workbenchFiles.retry') }}</WbButton>
            <WbButton variant="ghost" size="sm" @click="fn15(computedValue.state.error, $event)">{{ state3 ? t('workbenchFiles.copied') : t('workbenchFiles.copyDiagnostics') }}</WbButton>
            <WbButton variant="ghost" size="sm" @click="handleClick2">{{ t('workbenchFiles.closeFile') }}</WbButton>
          </div>
        </div>
        <template v-else>
          <div class="wb-files-toolbar">
            <WbTooltip :text="computedValue.state.path" side="bottom">
              <span
                class="wb-files-breadcrumb wb-files-path"
                data-testid="files-path-breadcrumb"
                @contextmenu="handleContextmenu"
              >
                <template v-for="(item, index) in computedValue4" :key="`${index}-${item}`">
                  <ChevronRightIcon
                    v-if="index > 0"
                    :size="12"
                    :stroke-width="1.75"
                    class="wb-crumb-sep"
                    aria-hidden="true"
                  />
                  <span class="wb-crumb-seg" :class="{ 'is-last': index === computedValue4.length - 1 }">{{ item }}</span>
                </template>
              </span>
            </WbTooltip>
            <WbBadge v-if="computedValue.state.readOnly" variant="outline">{{ t('workbenchFiles.readOnlyBadge') }}</WbBadge>
            <span class="wb-files-status" role="status" aria-live="polite" data-testid="files-save-status"><span v-if="computedValue9" class="wb-dot" :class="computedValue10" aria-hidden="true" />{{ computedValue9 }}</span>
            <template v-if="computedValue8">
              <WbButton variant="default" size="xs" @click="handleClick4">{{ t('workbenchFiles.save') }}</WbButton>
              <WbButton variant="ghost" size="xs" @click="handleClick5">{{ t('workbenchFiles.cancel') }}</WbButton>
            </template>
          </div>
          <div v-if="computedValue.state.state === 'deleted'" class="wb-files-banner-wrap">
            <WbAlert variant="warning" class="wb-files-banner" :description="t('workbenchFiles.deleted')">
              <template #action>
                <div class="wb-files-banner-actions">
                  <WbButton
                    v-if="!computedValue.state.readOnly"
                    variant="outline"
                    size="xs"
                    @click="fn12('recreate')"
                  >{{ t('workbenchFiles.recreate') }}</WbButton>
                  <WbButton variant="ghost" size="xs" @click="handleClick3">{{ t('workbenchFiles.closeFile') }}</WbButton>
                </div>
              </template>
            </WbAlert>
          </div>
          <div v-else-if="computedValue7" class="wb-files-banner-wrap">
            <WbAlert
              variant="danger"
              class="wb-files-banner error"
              :title="t(`workbenchFiles.problem.${computedValue7.key}.title`)"
              :description="`${t(`workbenchFiles.problem.${computedValue7.key}.reason`)}${computedValue7.code ? ` (${computedValue7.code})` : ''}`"
            >
              <template #action>
                <div class="wb-files-banner-actions">
                  <WbButton
                    v-if="computedValue7.retry"
                    variant="outline"
                    size="xs"
                    @click="computedValue.save()"
                  >{{ t('workbenchFiles.retry') }}</WbButton>
                  <WbButton variant="ghost" size="xs" @click="fn15(computedValue.state.error, $event)">{{ state3 ? t('workbenchFiles.copied') : t('workbenchFiles.copyDiagnostics') }}</WbButton>
                </div>
              </template>
            </WbAlert>
          </div>
          <p v-if="computedValue.state.readOnly" class="wb-files-readonly">{{ t(`workbenchFiles.readOnly.${computedValue.state.readOnlyReason ?? 'protected'}`) }}</p>
          <WorkbenchFileEditor
            :key="activeKey ?? ''"
            v-model="modelValue"
            :path="computedValue.state.path"
            :read-only="computedValue.state.readOnly"
            :label="computedValue.state.path"
            :line="line"
          />
        </template>
      </main>
    </div>
    <WbAlertDialog
      :open="computedValue.state.state === 'conflict'"
      :title="t('workbenchFiles.conflictTitle')"
      :description="t('workbenchFiles.conflict')"
      content-class="wb-files-banner"
      data-testid="files-conflict-dialog"
      @update:open="() => {}"
    >
      <template #footer>
        <WbButton variant="outline" size="sm" @click="fn12('discard')">{{ t('workbenchFiles.discard') }}</WbButton>
        <WbButton variant="destructive" size="sm" @click="fn12('override')">{{ t('workbenchFiles.override') }}</WbButton>
      </template>
    </WbAlertDialog>
    <WbAlertDialog
      :open="state4.open"
      :title="t('workbenchFiles.guard.title')"
      :description="t('workbenchFiles.guard.body', { file: file })"
      data-testid="files-guard-dialog"
      @update:open="$event || fn10('cancel');"
      @cancel="fn10('cancel')"
      @keydown.esc.prevent.stop="fn10('cancel')"
    >
      <template #footer>
        <WbButton variant="ghost" size="sm" @click="fn10('cancel')">{{ t('workbenchFiles.guard.cancel') }}</WbButton>
        <WbButton variant="outline" size="sm" @click="fn10('discard')">{{ t('workbenchFiles.guard.discard') }}</WbButton>
        <WbButton variant="default" size="sm" @click="fn10('save')">{{ t('workbenchFiles.guard.save') }}</WbButton>
      </template>
    </WbAlertDialog>
  </section>
</template>

<style scoped>
.wb-files {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-0);
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  position: relative;
}

.wb-files.is-resizing,
.wb-files.is-resizing :deep(*) {
  cursor: col-resize !important;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-files-head,
.wb-files-toolbar {
  align-items: center;
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  gap: 6px;
  min-height: 40px;
  padding: 0 8px;
}

.wb-files-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
  outline: none;
}

.wb-files-head.is-embedded {
  background: transparent;
  border: 0;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  padding: 0;
  gap: 2px;
  height: 40px;
}

.wb-files-sr {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0 0 0 0);
  border: 0;
  white-space: nowrap;
}

.wb-files-title:focus-visible {
  border-radius: var(--wb-radius-xs);
  box-shadow: var(--wb-ring);
}

.wb-files-breadcrumb {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  flex: 1;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  gap: 2px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.wb-files-path {
  color: var(--wb-fg-2);
}

.wb-crumb-sep {
  color: var(--wb-fg-3);
  flex: none;
  opacity: .65;
}

.wb-crumb-seg {
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-crumb-seg.is-last {
  color: var(--wb-fg-0);
  flex-shrink: 0;
  font-weight: 500;
}

.wb-files-icon {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
}

.wb-files-icon.sm {
  height: var(--wb-h-xs);
  width: var(--wb-h-xs);
}

.wb-files-icon:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-files-icon:active {
  background: var(--wb-bg-active);
}

.wb-files-icon[aria-pressed=true] {
  color: var(--wb-fg-0);
}

.wb-files-icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-files-menu-wrap {
  align-items: center;
  display: inline-flex;
  flex: none;
}

.wb-files-banner-wrap,
.wb-files-notice-wrap {
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  padding: 6px 8px;
}

.wb-files-banner-actions {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.wb-files-body {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.wb-files-tree {
  background: var(--wb-bg-sidebar);
  flex: 0 0 var(--wb-files-tree-w,200px);
  min-width: 0;
  overflow: auto;
  padding: 2px 4px;
  width: var(--wb-files-tree-w,200px);
}

.wb-files-resizer {
  cursor: col-resize;
  flex: 0 0 0;
  outline: none;
  position: relative;
  touch-action: none;
  width: 0;
  z-index: 2;
}

.wb-files-resizer:before {
  bottom: 0;
  content: "";
  left: -3px;
  position: absolute;
  top: 0;
  width: 12px;
}

.wb-files-resizer-line {
  background: var(--wb-border);
  bottom: 0;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),width var(--wb-dur-fast) var(--wb-ease-out);
  width: 1px;
}

.wb-files-resizer:focus-visible .wb-files-resizer-line,
.wb-files-resizer:hover .wb-files-resizer-line {
  background: var(--wb-border-hover);
  left: -.5px;
  width: 2px;
}

.wb-files-resizer.is-resizing .wb-files-resizer-line {
  background: var(--wb-primary);
  left: -.5px;
  width: 2px;
}

.wb-files-resizer:focus-visible .wb-files-resizer-line {
  box-shadow: var(--wb-ring);
}

.wb-files-main {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.wb-files-status {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  flex: none;
  font-size: var(--wb-text-xs);
  gap: 6px;
}

.wb-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  display: inline-block;
  flex: none;
  height: 6px;
  width: 6px;
}

.wb-dot.running {
  animation: wb-pulse .9s ease-in-out infinite;
  background: var(--wb-info);
}

.wb-dot.ok {
  background: var(--wb-success);
}

.wb-dot.idle {
  background: transparent;
  box-shadow: inset 0 0 0 1.5px var(--wb-warning);
}

.wb-dot.warn {
  background: var(--wb-warning);
}

.wb-dot.error {
  background: var(--wb-danger);
}

.wb-files-readonly {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0;
  padding: 5px 10px;
}

.wb-files-placeholder {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 16px;
}

.wb-files-loading {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
}

.wb-files-problem {
  align-content: start;
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 6px;
  padding: 16px;
}

.wb-files-problem.compact {
  font-size: var(--wb-text-xs);
  padding: 10px 8px;
}

.wb-files-problem p {
  margin: 0;
}

.wb-files-problem-path {
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-files-problem-title {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  font-weight: 600;
  gap: 8px;
}

.wb-files-problem-reason {
  color: var(--wb-fg-2);
}

.wb-files-code {
  color: var(--wb-fg-3);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-files-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

@keyframes wb-pulse {
  50% {
    opacity: .45;
  }
}

:global(html.lite) {
  animation: none !important;
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-dot.running {
    animation: none !important;
  }
  .wb-files-icon,
  .wb-files-resizer-line {
    transition: none !important;
  }
}

.wb-files-root {
  padding-left: 4px;
}

@container wb-tools (max-width: 200px) {
  .wb-files-root {
    display: none;
  }
}

/* It is in the menu beside it, too. */
@container wb-tools (max-width: 140px) {
  .wb-files-refresh {
    display: none;
  }
}

@container (max-width: 380px) {
  .wb-files-body:not(.is-tree-collapsed) {
    flex-direction: column;
  }
  .wb-files-body:not(.is-tree-collapsed) .wb-files-tree {
    border-bottom: 1px solid var(--wb-border);
    flex: 0 0 32%;
    min-height: 96px;
    width: 100%;
  }
  .wb-files-resizer {
    display: none;
  }
}
</style>
