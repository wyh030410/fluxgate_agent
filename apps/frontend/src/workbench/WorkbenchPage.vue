<script lang="ts">
import { BellIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { fn_Rn } from "@/shared/lib/routes.js";
import { const_Mk } from "@/shared/lib/deepReviewContracts.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { modesOfRunner } from "@/workbench/lib/runnerModes.js";
import { openSettings, revealSetting } from "@/shared/lib/settingsDialogState.js";
import { useModeLimits } from "@/workbench/lib/modeLimits.js";
import { useDropGuard } from "@/workbench/lib/fileDrop.js";
import { const_Qo, fn_am, fn_exe, fn_nxe, fn_txe } from "@/shared/lib/workbenchHost.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_kK } from "@/shared/lib/dialogStack.js";
import { const_YS, fn_Axe, fn_Ixe2, fn_aie, fn_hie, fn_nh } from "@/shared/lib/settingsText.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import { fn_Wxe, fn_browserEnabled2, useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import WbPopover from "@/shared/WbPopover.vue";
import { topbarBellId } from "@/ui/topbar-slot/lib/topbarPanels.js";
import { createWorkbenchFetch, fn_sshClient } from "@/ssh/lib/sshApi.js";
import { fn_vn } from "@/ssh/lib/provisionApi.js";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import { fn_pt, isLeadSession } from "@/ssh/lib/sessionSidebarState.js";
import SshDeepLinkHost from "@/workbench/SshDeepLinkHost.vue";
import { fn_Xs } from "@/workbench/lib/sessionCreate.js";
import WorkbenchNewProjectDialog from "@/workbench/WorkbenchNewProjectDialog.vue";
import { fn_Ml } from "@/workbench/lib/attachments.js";
import { fn_la } from "@/workbench/lib/newSessionDraft.js";
import { appMode, modeOfSession, setAppMode, settleAppMode } from "@/sidebar/lib/appMode.js";
import NewSessionComposer from "@/workbench/NewSessionComposer.vue";
import WorkbenchArchiveDialog from "@/workbench/WorkbenchArchiveDialog.vue";
import WorkbenchInitRepoDialog from "@/workbench/WorkbenchInitRepoDialog.vue";
import WorkbenchContainerRepoDialog from "@/workbench/WorkbenchContainerRepoDialog.vue";
import WorkbenchNotifications from "@/workbench/WorkbenchNotifications.vue";
import { noticeDock } from "@/workbench/lib/toastPlace.js";
import { fn_Sd2 } from "@/workbench/lib/panelComponents.js";
import { const_Ad2, const_Ka, fn_Ed2, fn_Rd, fn_Ul, fn_tl, fn_u8, set8 } from "@/workbench/lib/shortcuts.js";
import SessionExpiredStatusBar from "@/workbench/SessionExpiredStatusBar.vue";
import { const_Bd, fn_Vd2 } from "@/workbench/lib/splitWindow.js";
import WorkbenchSessionContent from "@/workbench/WorkbenchSessionContent.vue";
import WorkbenchSplitView from "@/workbench/WorkbenchSplitView.vue";
import ProjectNotifications from "@/workbench/ProjectNotifications.vue";
import WorkbenchLinkChoiceDialog from "@/workbench/WorkbenchLinkChoiceDialog.vue";
import WorkbenchShortcutDialog from "@/workbench/WorkbenchShortcutDialog.vue";
import { Class_Rs, fluxgateWorkbenchLastFolderText, fluxgateWorkbenchNewSessionDraftText, fn_lo, fn_messageSend } from "@/workbench/lib/composerSend.js";
import ScheduleDialog from "@/workbench/ScheduleDialog.vue";
import DetachedPanel from "@/workbench/DetachedPanel.vue";
import WorkbenchConnectionBanner from "@/workbench/WorkbenchConnectionBanner.vue";

const fn_Xl = () => ({
  folder: null,
  permissionMode: 'default',
  model: null,
  effort: null,
  ultracode: false,
  touched: {
    permissionMode: false,
    model: false,
    effort: false
  },
  text: '',
  agent: null,
  additionalFolders: []
});
function fn_qs(arg, arg2, arg3) {
  const value = {
    ...arg,
    touched: {
      ...arg.touched
    }
  };
  return !arg.touched.permissionMode && arg2.permissionMode && arg3.includes(arg2.permissionMode) && (value.permissionMode = arg2.permissionMode), !arg.touched.model && arg2.model !== undefined && (value.model = arg2.model ?? null), !arg.touched.effort && arg2.effort !== undefined && (value.effort = arg2.effort ?? null), value;
}
function fn_r8(arg, arg2, arg3) {
  if (!(arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat || arg2.area === 'dialog')) {
    for (const id of const_Ka) if (!(set8.has(id) || !fn_Ed2(arg, fn_Ul(id, arg3)))) {
      if (arg2.area === 'menu' && id !== 'menuItem') return;
      if (id === 'menuItem') {
        const number = fn_tl(arg);
        return arg2.area === 'menu' && !arg2.editing && number <= (arg2.menuCount ?? 0) ? {
          id,
          number,
          sessionId: arg2.sessionId
        } : undefined;
      }
      if (arg2.area === 'editor' || arg2.area === 'terminal') {
        if (id !== 'closePane') return;
      } else if (arg2.editing && arg2.area !== 'composer') return;
      if (arg2.area === 'browser' && ['nextTab', 'previousTab', 'model'].includes(id)) return;
      switch (id) {
        case 'help':
          return {
            id
          };
        case 'newSession':
          // Text fields other than the composer never get here (above); the composer keeps its draft per session.
          return {
            id
          };
        case 'newEnvironment':
          return arg2.newSession ? {
            id
          } : undefined;
        case 'environment':
          {
            const number = fn_tl(arg);
            return arg2.newSession && number <= (arg2.environmentCount ?? 0) ? {
              id,
              number
            } : undefined;
          }
      }
      if (!arg2.sessionId) return;
      if (id === 'nextTab' || id === 'previousTab' || id === 'nextSession' || id === 'previousSession') {
        const visibleSessions = arg2.visibleSessions ?? [],
          value = visibleSessions.indexOf(arg2.sessionId);
        if (value < 0 || visibleSessions.length < 2) return;
        const value2 = id === 'nextTab' || id === 'nextSession' ? 1 : -1;
        return {
          id,
          sessionId: visibleSessions[(value + visibleSessions.length + value2) % visibleSessions.length]
        };
      }
      return id === 'closePane' && !arg2.paneId || id === 'unsplit' && !arg2.split || id === 'element' && arg2.area !== 'browser' ? undefined : {
        id,
        sessionId: arg2.sessionId,
        paneId: arg2.paneId
      };
    }
  }
}
const const_Td2 = shallowRef(null);
let const_ts5 = null;
function fn_c8(accountId = null) {
  return !const_ts5 || accountId !== null && const_ts5.accountId !== null && const_ts5.accountId !== accountId ? const_ts5 = {
    accountId,
    service: fn_u8({
      onUnavailable: (id, reason) => {
        const_Td2.value = {
          id,
          reason,
          at: Date.now()
        };
      }
    })
  } : const_ts5.accountId === null && accountId !== null && (const_ts5.accountId = accountId), const_ts5.service;
}
function fn_h8(arg) {
  const {
      focus
    } = arg,
    fn = arg2 => arg2.sessionId ? (arg.openSession(arg2.sessionId), true) : false,
    list = [focus.commands.register('help', () => (arg.openHelp(), true)), focus.commands.register('newSession', () => (arg.newSession(), true)), focus.commands.register('nextTab', fn), focus.commands.register('previousTab', fn), focus.commands.register('nextSession', fn), focus.commands.register('previousSession', fn), focus.commands.declare('zoomIn'), focus.commands.declare('zoomOut'), focus.commands.declare('zoomReset')];
  return () => {
    for (const item of list) {
      item();
    }
  };
}
function fn_workbench2(arg) {
  return (splitSession, arg2) => {
    if (!fn_Rn(splitSession)) return;
    if (arg2 === 'window') {
      if (!arg.openWindow) {
        arg.onWindowError?.(splitSession);
        return;
      }
      arg.openWindow(splitSession).then(result => {
        if (!result.ok) {
          arg.onWindowError?.(splitSession);
        }
      }).catch(() => arg.onWindowError?.(splitSession));
      return;
    }
    const value = arg.currentSession();
    if (!value || value === splitSession) {
      arg.push(`/workbench/${splitSession}`);
      return;
    }
    arg.push({
      path: `/workbench/${value}`,
      query: {
        ...arg.query(),
        splitSession
      }
    });
  };
}
function fn_LD(arg, arg2, arg3 = {}) {
  const state2 = ref([arg]),
    state3 = ref(arg),
    state4 = shallowRef(null),
    state5 = ref(null);
  function focus(value) {
    if (state2.value.includes(value)) {
      state3.value = value;
    }
  }
  async function fn(sessionId) {
    state5.value = sessionId;
    state4.value = null;
    let value;
    try {
      const value2 = await arg2(sessionId);
      value = value2 === undefined || value2 === true ? {
        ok: true
      } : value2 === false ? {
        ok: false,
        error: 'FAILED'
      } : value2;
    } catch {
      value = {
        ok: false,
        error: 'FAILED'
      };
    }
    return state5.value === sessionId && (state5.value = null), value.ok || (state4.value = {
      sessionId,
      error: value.error
    }), value;
  }
  function open(arg4, arg5 = 'here') {
    if (arg4) {
      if (arg5 === 'window') return fn(arg4);
      if (!state2.value.includes(arg4)) {
        const value = [...state2.value],
          value2 = value.indexOf(state3.value);
        if (arg5 === 'split') {
          value[1 - value2] = arg4;
        } else {
          value[value2] = arg4;
        }
        state2.value = value;
      }
      focus(arg4);
    }
  }
  function fn2(arg4) {
    return state2.value.length !== 2 || !state2.value.includes(arg4) ? false : (state2.value = state2.value.filter(item => item !== arg4), state3.value = state2.value[0], true);
  }
  function closeFocusedPane() {
    if (state2.value.length !== 2) return false;
    const value = state3.value;
    let value2;
    try {
      value2 = arg3.canClose?.(value) ?? true;
    } catch {
      return false;
    }
    return value2 === true ? fn2(value) : value2 === false ? false : Promise.resolve(value2).then(result => result === true && state3.value === value && fn2(value), () => false);
  }
  function toggle(arg4) {
    return state2.value.length === 2 && state2.value.includes(arg4) ? (focus(arg4), closeFocusedPane()) : (open(arg4, 'split'), true);
  }
  function retryWindow() {
    const value = state4.value;
    return value ? fn(value.sessionId) : undefined;
  }
  return {
    sessions: computed(() => [...state2.value]),
    focused: computed(() => state3.value),
    windowError: computed(() => state4.value),
    opening: computed(() => state5.value),
    focus,
    open,
    toggle,
    closeFocusedPane,
    retryWindow,
    dismissWindowError: () => {
      state4.value = null;
    },
    removeFocused: closeFocusedPane
  };
}
const weakSet = new WeakSet();
const const_gM3 = 'input,textarea,select,[role="textbox"],[role="searchbox"],[role="combobox"]';
function fn_yM(arg, arg2) {
  const defaultView = arg.ownerDocument.defaultView,
    platform = arg2.platform ?? (/Mac/i.test(defaultView?.navigator.platform ?? '') ? 'mac' : 'windows'),
    value = 'focus' in arg2 ? arg3 => arg2.focus.context(arg3) : arg2.context,
    value2 = 'focus' in arg2 ? arg3 => arg2.focus.commands.dispatch(arg3) : arg2.dispatch,
    value3 = 'focus' in arg2 ? arg3 => arg2.focus.escape(arg3.sessionId) : arg3 => arg2.escape?.(arg3) ?? false;
  let value4 = '';
  function fn(arg3) {
    arg3.preventDefault();
    arg3.stopPropagation();
  }
  function fn2(arg3) {
    if (weakSet.has(arg3) || (weakSet.add(arg3), arg3.defaultPrevented || arg3.isComposing || arg3.keyCode === 229 || !arg.ownerDocument.hasFocus())) return;
    const value5 = value(arg3);
    if (!value5) return;
    if (arg3.key === 'Escape' && !arg3.ctrlKey && !arg3.metaKey && !arg3.altKey && !arg3.shiftKey) {
      if (fn_kK(arg3)) return;
      if (!arg3.repeat && value3(value5)) {
        fn(arg3);
      }
      return;
    }
    const code = arg3.code || arg3.key;
    if (arg3.repeat || (value4 = ''), arg3.repeat && value4 === code) {
      fn(arg3);
      return;
    }
    const editing = value5.editing || arg3.composedPath().some(item => typeof item.matches == 'function' && (item.matches(const_gM3) || item.isContentEditable)),
      value6 = fn_r8(arg3, {
        ...value5,
        editing
      }, platform);
    if (value6 && value2(value6)) {
      value4 = code;
      fn(arg3);
      return;
    }
    if (fn_Rd(arg3, platform)) {
      arg3.preventDefault();
    }
  }
  function fn3() {
    value4 = '';
  }
  return arg.addEventListener('keydown', fn2), arg.addEventListener('keyup', fn3), defaultView?.addEventListener('blur', fn3), () => {
    arg.removeEventListener('keydown', fn2);
    arg.removeEventListener('keyup', fn3);
    defaultView?.removeEventListener('blur', fn3);
  };
}
function fn___fgDraftKey(arg) {
  const accountId = useWorkbenchHost().accountId.value;
  return typeof accountId == 'string' && accountId ? `${arg}@${accountId}` : null;
}
function fn___fgDraftClaim(arg) {
  const value = fn_lo();
  if (!value || typeof arg != 'string' || !arg.startsWith('fluxgate:')) return;
  const value2 = arg.slice(9);
  for (const item of [fluxgateWorkbenchNewSessionDraftText, fluxgateWorkbenchLastFolderText]) {
    const value3 = `${item}@${arg}`,
      list = [`${item}@pending:fluxgate.${value2}`];
    for (let count = 0; count < value.length; count++) {
      const value4 = value.key(count);
      if (value4 && value4.startsWith(`${item}@local:k.`)) {
        list.push(value4);
      }
    }
    for (const item2 of list) try {
      const item3 = value.getItem(item2);
      if (item3 == null) continue;
      const item4 = value.getItem(value3);
      if (item === fluxgateWorkbenchNewSessionDraftText) {
        value.setItem(value3, item4 ? item4 + `

` + item3 : item3);
        value.removeItem(item2);
      } else {
        if (!item4) {
          value.setItem(value3, item3);
          value.removeItem(item2);
        }
      }
    } catch {}
  }
}
function fn__M() {
  const value = fn_lo();
  if (!value) return '';
  try {
    const value2 = fn___fgDraftKey(fluxgateWorkbenchNewSessionDraftText);
    if (!value2) return '';
    const item = value.getItem(value2);
    return typeof item == 'string' ? item : '';
  } catch {
    return '';
  }
}
function fn_Wi2(arg) {
  const value = fn_lo();
  if (value) try {
    const value2 = fn___fgDraftKey(fluxgateWorkbenchNewSessionDraftText);
    if (value2) {
      if (arg) {
        value.setItem(value2, arg);
      } else {
        value.removeItem(value2);
      }
    }
  } catch {}
}
function fn_Hi() {
  const value = fn_lo();
  if (!value) return null;
  try {
    const value2 = fn___fgDraftKey(fluxgateWorkbenchLastFolderText);
    if (!value2) return null;
    const item = value.getItem(value2);
    if (!item) return null;
    const value3 = JSON.parse(item);
    if (!value3 || typeof value3 != 'object') return null;
    const value4 = value3;
    if (typeof value4.displayPath != 'string' || !value4.displayPath) return null;
    const value5 = {
      displayPath: value4.displayPath
    };
    return typeof value4.projectId == 'string' && value4.projectId && (value5.projectId = value4.projectId), typeof value4.sshEnvironmentId == 'string' && value4.sshEnvironmentId && (value5.sshEnvironmentId = value4.sshEnvironmentId), typeof value4.rootPath == 'string' && value4.rootPath && (value5.rootPath = value4.rootPath), value5.projectId || value5.sshEnvironmentId || value5.rootPath ? value5 : null;
  } catch {
    return null;
  }
}
function fn_Gs(arg) {
  const value = fn_lo();
  if (value) try {
    const value2 = fn___fgDraftKey(fluxgateWorkbenchLastFolderText);
    if (!value2) return;
    if (!arg) {
      value.removeItem(value2);
      return;
    }
    const value3 = {
      displayPath: arg.displayPath
    };
    if (arg.projectId) {
      value3.projectId = arg.projectId;
    }
    if (arg.sshEnvironmentId) {
      value3.sshEnvironmentId = arg.sshEnvironmentId;
    }
    if (arg.rootPath) {
      value3.rootPath = arg.rootPath;
    }
    value.setItem(value2, JSON.stringify(value3));
  } catch {}
}
// A folder from the folder dialog has no id until its first session makes a project of it. With that id it is still
// chosen after the next start.
function rememberProject(projects) {
  try {
    const key = fn___fgDraftKey(fluxgateWorkbenchLastFolderText),
      stored = key && JSON.parse(fn_lo()?.getItem(key) ?? 'null');
    if (typeof stored?.displayPath != 'string' || !stored.displayPath || stored.projectId || stored.sshEnvironmentId || stored.rootPath) return;
    const project = projects.find(item => fn_Xs(item.rootPath, stored.displayPath));
    if (project) fn_Gs({ displayPath: stored.displayPath, projectId: project.id });
  } catch {}
}
function fn_Ud(arg) {
  if (!arg) return null;
  const int = Number.parseInt(arg, 10);
  return Number.isFinite(int) && int > 0 ? int : null;
}
function fn_Ya(arg) {
  return arg.code === 'CONFIRMATION_REQUIRED' && arg.hint === 'confirm_delete_files';
}
async function fn_sessionArchive(arg, sessionId, arg2 = {}) {
  const value = {
      type: 'session.archive',
      sessionId,
      ...(arg2.worktree ? {
        worktree: arg2.worktree
      } : {}),
      ...(arg2.confirmDeleteFiles !== undefined ? {
        confirmDeleteFiles: arg2.confirmDeleteFiles
      } : {})
    },
    value2 = await arg.command(value);
  return value2.ok ? {
    ok: true,
    needsConfirmDeleteFiles: false,
    fileCount: null,
    error: null
  } : {
    ok: false,
    needsConfirmDeleteFiles: fn_Ya(value2.error),
    fileCount: fn_Ya(value2.error) ? fn_Ud(value2.error.detail) : null,
    error: value2.error
  };
}
async function fn_sessionDelete(arg, sessionId, arg2 = {}) {
  const value = {
      type: 'session.delete',
      sessionId,
      ...(arg2.confirmDeleteFiles !== undefined ? {
        confirmDeleteFiles: arg2.confirmDeleteFiles
      } : {})
    },
    value2 = await arg.command(value);
  return value2.ok ? {
    ok: true,
    needsConfirmDeleteFiles: false,
    fileCount: null,
    error: null
  } : {
    ok: false,
    needsConfirmDeleteFiles: fn_Ya(value2.error),
    fileCount: fn_Ya(value2.error) ? fn_Ud(value2.error.detail) : null,
    error: value2.error
  };
}
async function fn_sessionRelocate(arg, arg2) {
  const value = {
      type: 'session.relocate',
      sessionId: arg2.sessionId,
      ...(arg2.folderHandle ? {
        folderHandle: arg2.folderHandle
      } : {}),
      ...(arg2.rootPath ? {
        rootPath: arg2.rootPath
      } : {})
    },
    value2 = await arg.command(value);
  return value2.ok ? {
    ok: true,
    error: null
  } : {
    ok: false,
    error: value2.error
  };
}
const const_xM3 = Symbol('workbench-session-actions');
function fn_CM(arg, arg2) {
  let value = null;
  const value2 = arg.commands.guard(arg3 => {
      if (arg3.id !== 'closeSession' || !arg3.sessionId) return true;
      if (value) return false;
      const sessionId = arg3.sessionId;
      return value = sessionId, arg2.canClose(sessionId).then(result => {
        if (result) {
          arg.commands.dispatch(arg3, {
            force: true
          });
        }
      }, () => {}).finally(() => {
        if (value === sessionId) {
          value = null;
        }
      }), false;
    }),
    value3 = arg.commands.register('closeSession', arg3 => arg3.sessionId ? (arg2.close(arg3.sessionId), true) : false);
  return () => {
    value2();
    value3();
  };
}
function fn_SM(arg) {
  let value = false,
    value2 = false,
    value3 = false;
  async function fn() {
    if (!(value || arg.document.visibilityState === 'hidden')) {
      if (value2) {
        value3 = true;
        return;
      }
      value2 = true;
      try {
        await arg.refresh();
      } catch {} finally {
        value2 = false;
        if (value3) {
          value3 = false;
          fn();
        }
      }
    }
  }
  const fn2 = () => {
    fn();
  };
  arg.window.addEventListener('focus', fn2);
  arg.document.addEventListener('visibilitychange', fn2);
  const value4 = arg.subscribe?.(fn2),
    value5 = (arg.every ?? ((arg2, arg3) => {
      const value6 = setInterval2(arg2, arg3);
      return () => clearInterval(value6);
    }))(fn2, 15000);
  return () => {
    value = true;
    value5();
    value4?.();
    arg.window.removeEventListener('focus', fn2);
    arg.document.removeEventListener('visibilitychange', fn2);
  };
}
function fn_bL(arg) {
  const uRLSearchParams = new URLSearchParams(arg),
    sessionId = uRLSearchParams.get('workbenchSession'),
    panel = uRLSearchParams.get('workbenchPanel');
  return uRLSearchParams.getAll('workbenchSession').length !== 1 || uRLSearchParams.getAll('workbenchPanel').length !== 1 || !sessionId || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(sessionId) || panel !== 'terminal' && panel !== 'diff' ? null : {
    sessionId,
    panel
  };
}
const set19 = new Set(['AUTH_REQUIRED', 'FORBIDDEN', 'NOT_FOUND', 'SESSION_ARCHIVED', 'INVALID_COMMAND', 'SESSION_BUSY', 'VALIDATION_ERROR', 'CONFLICT']);
const set20 = new Set(['TRANSPORT_UNAVAILABLE', 'NETWORK_ERROR', 'TIMEOUT', 'REQUEST_TIMEOUT', 'BACKEND_UNAVAILABLE', 'SERVICE_UNAVAILABLE', 'SSE_DISCONNECTED']);
function fn_Mo(arg) {
  return !arg || set19.has(arg.code) ? false : set20.has(arg.code) ? true : arg.retryable === true;
}
function fn_xL2(arg) {
  if (arg.browserOffline) return {
    disconnected: true,
    reason: 'offline'
  };
  if (fn_Mo(arg.listError)) return {
    disconnected: true,
    reason: 'backend'
  };
  const value = arg.activeSessionId ? arg.sessionErrors[arg.activeSessionId] : undefined;
  if (fn_Mo(value)) return {
    disconnected: true,
    reason: 'backend'
  };
  for (const item of Object.values(arg.sessionErrors)) if (fn_Mo(item)) return {
    disconnected: true,
    reason: 'backend'
  };
  return {
    disconnected: false,
    reason: null
  };
}
</script>

<script setup lang="ts">
const {
  t,
  te
} = useI18n();
const {
  loggedIn,
  account,
  showSessionExpiredDialog,
  closeSessionExpired
} = useDesktopStatus();
const route = useRoute();
useDropGuard();
const router = useRouter();
const workbenchHost = useWorkbenchHost();
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const sessionMarks = useSessionMarks();
const browserOffline = ref(typeof navigator < 'u' && navigator.onLine === false);
const reconnecting = ref(false);
const computedValue = computed(() => fn_xL2({
  browserOffline: browserOffline.value,
  listError: workbenchHost.listError.value,
  sessionErrors: workbenchHost.sessionErrors.value,
  activeSessionId: workbenchHost.activeSessionId.value
}));
async function handleRetry() {
  if (!reconnecting.value) {
    reconnecting.value = true;
    try {
      await workbenchHost.refreshLists().catch(() => {});
      for (const item of Object.keys(workbenchHost.sessionErrors.value)) {
        workbenchHost.retrySession(item);
      }
    } finally {
      reconnecting.value = false;
    }
  }
}
const fn = () => {
  browserOffline.value = false;
  handleRetry();
};
const fn2 = () => {
  browserOffline.value = true;
};
const projectDefaults = ref(null);
const state2 = ref('session');
const value = fn_messageSend(workbenchHost, () => workbenchHost.api.newCommandId(), {
  // Before the first message, so that it already counts for it.
  sessionCreated: async (sessionId, _projectId, sent) => {
    if (sent.ultracode && (sent.runner ?? 'local') === 'local') await workbenchHost.command({
      type: 'session.set_ultracode',
      sessionId,
      on: true
    });
  }
});
const value2 = fn_messageSend(workbenchHost, () => workbenchHost.api.newCommandId(), {
  projectReady: async (projectId2, arg, arg2) => {
    const title = arg.projectName?.trim();
    if (!arg2 && title) {
      await workbenchHost.command({
        type: 'project.rename',
        projectId: projectId2,
        title
      });
    }
    const value13 = projectDefaults.value ?? fn_Wxe(null);
    await sessionMarks.client().applyWizard(projectId2, {
      goal: arg.text.slice(0, 8000),
      model: arg.model,
      effort: arg.effort,
      permissionMode: arg.permissionMode
    }, {
      side: value13.side,
      reportToLead: value13.reportToLead
    });
  },
  sessionCreated: async arg => {
    await sessionMarks.setRole(arg, 'lead');
    await Promise.all([workbenchHost.refreshLists().catch(() => {}), sessionMarks.projectChanged(null)]);
  }
});
const fn3 = () => state2.value === 'project' ? value2 : value;
const computedValue2 = computed(() => route.params.sessionId === 'projects');
watch(computedValue2, arg => {
  if (arg) {
    router.replace('/workbench');
  }
}, {
  immediate: true
});
const computedValue3 = computed(() => typeof route.params.sessionId == 'string' && route.params.sessionId && route.params.sessionId !== 'projects' ? route.params.sessionId : null);
const computedValue4 = computed(() => {
  const splitSession = route.query.splitSession;
  return typeof splitSession == 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(splitSession) ? splitSession : null;
});
const allowBypass = computed(() => workbenchHost.settings.value?.account?.['permissions.allowBypass'] === true);
const availableModes = computed(() => {
  const permissionModes = workbenchHost.runnerInfo.value?.permissionModes;
  return permissionModes && permissionModes.length ? permissionModes : [...const_Mk];
});
const models = computed(() => fn_aie(workbenchHost.models.value?.models, arg => arg ? te(`workbench.modelReason.${arg}`) ? t(`workbench.modelReason.${arg}`) : t('workbenchShell.page.modelUnavailable') : null));
const map2 = new Map();
provide(const_YS, map2);
watch([() => workbenchHost.accountId.value, models], ([arg, arg2], [arg3]) => {
  if (arg !== arg3) {
    map2.clear();
  }
  fn_Axe(map2, arg2);
}, {
  immediate: true
});
const channels = computed(() => workbenchHost.models.value?.channels ?? []);
const catalog = computed(() => workbenchHost.models.value ? {
  models: workbenchHost.models.value.models ? models.value : null,
  runnerEfforts: workbenchHost.models.value.runnerEfforts
} : null);
const fallbackEfforts = computed(() => workbenchHost.models.value?.runnerEfforts ?? workbenchHost.runnerInfo.value?.efforts ?? []);
const projectId = computed(() => {
  const value13 = workbenchHost.sessions.value.find(session => session.id === computedValue3.value);
  if (!value13 || value13.noFolder) return null;
  const value14 = workbenchHost.projects.value.find(project => project.id === value13.projectId);
  return value14 && fn_la(value14.rootPath) ? null : value13.projectId;
});
const unread = ref([]);
const mode = ref('session');
const ariaExpanded = ref(false);
const state3 = ref(false);
const computedValue5 = computed(() => {
  const accountId = workbenchHost.accountId.value ?? '',
    value13 = projectId.value;
  return value13 ? unread.value.filter(item => item.accountId === accountId && item.projectId === value13).length : 0;
});
// The open session shows what waits for an answer itself; a notice about it would only take the room of the card.
const notices = computed(() => noticeDock.value ? const_Qo.value.filter(item => item.kind !== 'approvalNeeded' || item.sessionId !== workbenchHost.activeSessionId.value) : const_Qo.value);
// Answered there, it must not turn up in the next session.
watch(() => {
  const id = workbenchHost.activeSessionId.value;
  return id ? { id, waits: (workbenchHost.session(id).value?.pendingApprovals?.length ?? 0) > 0 } : null;
}, (now, before) => {
  if (now && before?.id === now.id && before.waits && !now.waits) {
    for (const item of const_Qo.value) {
      if (item.kind === 'approvalNeeded' && item.sessionId === now.id) fn_exe(item.key);
    }
  }
});
const systemAllowed = computed(() => !const_Qo.value.some(item => item.status === 'unavailable'));
const nativeStatus = computed(() => {
  const value13 = const_Qo.value[0];
  return value13 ? value13.status : null;
});
function handleRetryNative() {
  const value13 = const_Qo.value.find(item => item.status === 'failed');
  if (value13) {
    handleRetry2(value13.key);
  }
}
const value3 = fn_am();
let value4;
let value5;
async function fn4() {
  try {
    const value13 = await value3?.projectUnread?.list();
    if (value13?.ok && Array.isArray(value13.unread)) {
      unread.value = value13.unread;
    }
  } catch {}
}
async function fn5(arg = projectId.value) {
  if (mode.value = 'session', !!arg) try {
    const value13 = (await workbenchHost.api.settings(undefined, arg)).project?.['project.notifications.mode'];
    if (projectId.value !== arg) return;
    if (value13 === 'off' || value13 === 'session' || value13 === 'project') {
      mode.value = value13;
    }
    await value3?.projectMode?.set(arg, mode.value);
  } catch {}
}
watch(projectId, arg => {
  fn5(arg);
}, {
  immediate: true
});
async function handleMode(value13) {
  const projectId2 = projectId.value;
  if (!(!projectId2 || !(await workbenchHost.command({
    type: 'settings.set',
    scope: 'project',
    key: 'project.notifications.mode',
    projectId: projectId2,
    value: value13
  })).ok) && projectId.value === projectId2) {
    mode.value = value13;
    try {
      await value3?.projectMode?.set(projectId2, value13);
    } catch {}
  }
}
async function open(arg) {
  if (state3.value) return false;
  state3.value = true;
  try {
    await router.push(`/workbench/${arg}`);
    const value13 = workbenchHost.session(arg);
    for (let count2 = 0; count2 < 100; count2++) if (await new Promise(resolve => setTimeout(resolve, 20)), value13.value) return await nextTick(), true;
    return false;
  } catch {
    return false;
  } finally {
    state3.value = false;
  }
}
async function handleAcknowledge(arg) {
  if ((await value3?.projectUnread?.ack(arg))?.ok) {
    unread.value = unread.value.filter(item => !arg.includes(item.key));
  }
}
const computedValue6 = computed(() => {
  const actionError = transcriptViewMode.actionError.value;
  if (!actionError) return '';
  const value13 = `workbenchChat.errors.${actionError.code}.title`;
  return te(value13) ? t(value13) : actionError.message;
});
const dialogOpen = ref(false);
const draft = ref((fn___fgDraftClaim(workbenchHost.accountId.value), {
  ...fn_Xl(),
  folder: transcriptViewMode.consumeDraftFolder() ?? fn_Hi(),
  text: fn__M()
}));
const sending = ref(false);
const picking = ref(false);
const locked = ref(false);
const error = ref(null);
const error2 = ref(null);
const newComposer = ref(null);
const isRepo = ref(false);
const worktreeChecked = ref(false);
const sshEnvironments = ref([]);
const state4 = ref(null);
const projectModel = ref(null);
const projectEffort = ref(null);
const catalogLoading = ref(false);
const catalogError = ref(null);
const computedValue7 = computed(() => fn_hie({
  models: models.value,
  sessionModel: draft.value.touched.model ? draft.value.model : null,
  sessionEffort: draft.value.touched.effort ? draft.value.effort : null,
  projectModel: projectModel.value,
  projectEffort: projectEffort.value,
  accountModel: workbenchHost.settings.value?.account?.['defaults.model'] ?? null,
  accountEffort: workbenchHost.settings.value?.account?.['defaults.effort'] ?? null,
  fallbackEfforts: fallbackEfforts.value
}));
const draft2 = computed(() => ({
  ...draft.value,
  model: computedValue7.value.model,
  effort: computedValue7.value.effort
}));
const state5 = ref(new Set());
const computedValue8 = computed(() => fn_Ixe2({
  models: models.value,
  sessionModel: draft.value.touched.model ? draft.value.model : null,
  sessionEffort: draft.value.touched.effort ? draft.value.effort : null,
  projectModel: projectModel.value,
  projectEffort: projectEffort.value,
  accountModel: workbenchHost.settings.value?.account?.['defaults.model'] ?? null,
  accountEffort: workbenchHost.settings.value?.account?.['defaults.effort'] ?? null,
  fallbackEfforts: fallbackEfforts.value
}));
const deprecatedDefaultNotice = computed(() => {
  const value13 = computedValue8.value;
  return !value13 || state5.value.has(value13.deprecatedModel) ? null : t('workbenchPerm.deprecatedDefaultSwitched', {
    old: fn_nh(value13.deprecatedModel, models.value, map2),
    next: value13.fallbackLabel
  });
});
function handleDismissDeprecatedNotice() {
  const value13 = computedValue8.value;
  if (!value13) return;
  const set21 = new Set(state5.value);
  set21.add(value13.deprecatedModel);
  state5.value = set21;
}
const modelLoading = computed(() => (catalogLoading.value || workbenchHost.modelsLoading?.value === true) && workbenchHost.models.value === null);
const nativePicker = computed(() => typeof window < 'u' && typeof window.studioDesktop?.workbench?.pickFolder == 'function');
const attachments = computed(() => transcriptViewMode.draftOf('__new__').attachments);
const map3 = new Map();
const githubIssuesStatus = ref({
  available: false,
  reason: 'no_folder',
  remoteUrl: null
});
const pluginMenuItems = ref([]);
async function fn6() {
  const value13 = [];
  try {
    const value14 = await workbenchHost.api.get('/plugins');
    if (Array.isArray(value14?.plugins)) for (const plugin of value14.plugins) {
      if (plugin?.id && plugin?.name) {
        value13.push({
          id: plugin.id,
          label: plugin.name,
          kind: 'plugin',
          status: plugin.enabled === false ? 'disabled' : 'connected'
        });
      }
    }
  } catch {}
  try {
    const value14 = await workbenchHost.api.get('/mcp/servers');
    if (Array.isArray(value14?.servers)) for (const server of value14.servers) {
      if (!server?.id || !server?.name) continue;
      const status = server.enabled === false || server.state === 'disabled' ? 'disabled' : server.state === 'failed' ? 'failed' : server.state === 'connected' ? 'connected' : 'untested';
      value13.push({
        id: server.id,
        label: server.name,
        kind: 'mcp',
        status
      });
    }
  } catch {}
  pluginMenuItems.value = value13;
}
function fn7(arg = draft.value.folder) {
  return !arg || arg.sshEnvironmentId || arg.noFolder ? null : arg.projectId ? {
    projectId: arg.projectId
  } : arg.folderHandle && !arg.childDir ? {
    folderHandle: arg.folderHandle
  } : arg.rootPath ? {
    rootPath: arg.rootPath
  } : {
    rootPath: arg.displayPath
  };
}
async function fn8(arg = draft.value.folder) {
  const value13 = fn7(arg);
  if (!value13) {
    githubIssuesStatus.value = {
      available: false,
      reason: 'no_folder',
      remoteUrl: null
    };
    return;
  }
  try {
    githubIssuesStatus.value = await workbenchHost.api.githubIssuesStatus(value13);
  } catch {
    githubIssuesStatus.value = {
      available: false,
      reason: 'not_github_repo',
      remoteUrl: null
    };
  }
}
async function loadGithubIssues(arg) {
  const value13 = fn7(draft.value.folder);
  return value13 ? workbenchHost.api.githubIssues(value13, arg) : {
    status: {
      available: false,
      reason: 'no_folder',
      remoteUrl: null
    },
    issues: []
  };
}
watch(() => draft.value.folder, arg => {
  fn8(arg);
}, {
  immediate: true
});
let model;
let effort;
watch(() => workbenchHost.settings.value?.account?.['defaults.model'] ?? null, arg => {
  if (!(dialogOpen.value && state2.value === 'project')) {
    if (arg === model) {
      model = undefined;
      return;
    }
    draft.value = {
      ...draft.value,
      model: null,
      touched: {
        ...draft.value.touched,
        model: false
      }
    };
  }
});
watch(() => workbenchHost.settings.value?.account?.['defaults.effort'] ?? null, arg => {
  if (!(dialogOpen.value && state2.value === 'project')) {
    if (arg === effort) {
      effort = undefined;
      return;
    }
    draft.value = {
      ...draft.value,
      effort: null,
      touched: {
        ...draft.value.touched,
        effort: false
      }
    };
  }
});
watch(() => draft.value.text, arg => fn_Wi2(arg));
watch(() => workbenchHost.accountId.value, (arg, arg2) => {
  if (arg !== arg2) {
    fn___fgDraftClaim(arg);
    // What was found out about the folder of the account before says nothing about this one.
    count++;
    probed = null;
    isRepo.value = false;
    worktreeChecked.value = false;
    draft.value = {
      ...draft.value,
      text: arg ? fn__M() : '',
      folder: arg ? fn_Hi() : null,
      agent: null,
      additionalFolders: []
    };
    transcriptViewMode.drafts.delete('__new__');
  }
}, {
  flush: 'sync'
});
watch(() => [loggedIn.value, account.value?.id ?? null], (arg, arg2) => {
  if (arg2 && (arg[0] !== arg2[0] || arg[1] !== arg2[1])) {
    workbenchHost.accountChanged?.()?.catch?.(() => {});
  }
});
// The folder chosen in Code mode, kept while the new chat page is in chat mode.
let codeFolder = null;
watch(() => workbenchHost.accountId.value, (() => {
  let accountId = workbenchHost.accountId.value;
  const fn29 = arg => /^(?:fluxgate:|pending:fluxgate\.)([0-9a-f]+)$/.exec(String(arg ?? ''))?.[1] ?? null;
  return arg => {
    if (!arg) return;
    const value13 = accountId;
    accountId = arg;
    if (value13 !== arg) {
      codeFolder = null;
      if (typeof arg == 'string' && arg.startsWith('local:') && !draft.value.folder) {
        draft.value = {
          ...draft.value,
          folder: {
            displayPath: '',
            noFolder: true
          }
        };
      }
      if (fn29(value13) !== null && fn29(arg) !== fn29(value13) && /^\/workbench\/[^/]+/.test(router.currentRoute.value.path)) {
        router.push('/workbench');
      }
    }
  };
})(), {
  flush: 'sync'
});
// Set when the lists of this account have arrived, so that nothing for newcomers flashes for the others.
const listsReadFor = ref(null);
let listsRead = 0;
watch(() => workbenchHost.accountId.value, accountId => {
  const read = ++listsRead;
  listsReadFor.value = null;
  if (accountId) workbenchHost.refreshLists().then(() => {
    if (read !== listsRead) return;
    listsReadFor.value = accountId;
    forgetGoneFolder();
    // A folder that came back with the account has not been looked at yet: is it a repository, what are its defaults?
    const folder = draft.value.folder;
    if (folder && !folder.noFolder && !folder.sshEnvironmentId && !sending.value && probed !== fn11(folder)) fn13(folder);
  }).catch(() => {});
}, {
  immediate: true,
  flush: 'sync'
});
function forgetGoneFolder() {
  const gone = folder => folder && !folder.noFolder && (fn_la(folder.displayPath) || folder.projectId && !workbenchHost.projects.value.some(project => project.id === folder.projectId));
  if (gone(draft.value.folder)) {
    draft.value.folder = null;
    fn_Gs(null);
  }
  if (gone(codeFolder?.folder)) {
    codeFolder = null;
    fn_Gs(null);
  }
}
const firstVisit = computed(() => loggedIn.value && !!listsReadFor.value && !workbenchHost.sessions.value.length);
async function fn9() {
  try {
    const environments = await fn_sshClient(createWorkbenchFetch()).listEnvironments();
    sshEnvironments.value = Array.isArray(environments) ? environments : [];
  } catch {
    sshEnvironments.value = [];
  }
}
function fn10(arg, arg2) {
  const value13 = arg.includes('\\') && !arg.includes('/') ? '\\' : '/';
  return `${arg.replace(/[\\/]+$/, '')}${value13}${arg2}`;
}
const map4 = new Map();
const map5 = new Map();
let count = 0;
// The folder that was looked at last (fn11).
let probed = null;
function fn11(arg) {
  return arg.projectId ? `p:${arg.projectId}` : arg.parentProjectId && arg.childDir ? `c:${arg.parentProjectId}:${arg.childDir}` : arg.folderHandle && !arg.childDir ? `h:${arg.folderHandle}` : arg.rootPath ? `r:${arg.rootPath}` : null;
}
async function fn12(parent, arg = false, arg2 = count) {
  if (!parent || parent.sshEnvironmentId || parent.noFolder) {
    isRepo.value = false;
    worktreeChecked.value = false;
    return;
  }
  const value13 = probed = fn11(parent),
    value14 = value13 ? map5.get(value13) : undefined;
  if (value14) {
    isRepo.value = value14.isRepo;
    worktreeChecked.value = value14.isRepo ? value14.defaultEnabled : false;
    if (arg && value14.container && value14.repos.length >= 2) {
      state4.value = {
        parent,
        repos: value14.repos,
        truncated: value14.truncated
      };
    }
  } else {
    // Not known yet: what the folder before was says nothing about this one.
    isRepo.value = false;
    worktreeChecked.value = false;
  }
  const value15 = parent.projectId ? {
    projectId: parent.projectId
  } : parent.parentProjectId && parent.childDir ? {
    rootPath: parent.displayPath
  } : parent.folderHandle && !parent.childDir ? {
    folderHandle: parent.folderHandle
  } : parent.rootPath ? {
    rootPath: parent.rootPath
  } : null;
  if (!value15) {
    isRepo.value = !!parent.childDir;
    worktreeChecked.value = false;
    return;
  }
  try {
    const value16 = await workbenchHost.api.folderProbe(value15);
    if (value13 && map5.set(value13, value16), arg2 !== count) return;
    isRepo.value = value16.isRepo;
    worktreeChecked.value = value16.isRepo ? value16.defaultEnabled : false;
    if (arg && value16.container && value16.repos.length >= 2) {
      state4.value = {
        parent,
        repos: value16.repos,
        truncated: value16.truncated
      };
    }
  } catch {
    if (arg2 !== count || value14) return;
    isRepo.value = !!parent.childDir;
    worktreeChecked.value = false;
  }
}
async function fn13(arg, arg2 = false) {
  const value13 = ++count;
  if (error2.value = null, arg.noFolder) {
    draft.value = {
      ...draft.value,
      runner: draft.value.runner === 'ssh' ? 'local' : draft.value.runner,
      folder: {
        displayPath: '',
        noFolder: true
      }
    };
    isRepo.value = false;
    worktreeChecked.value = false;
    return;
  }
  const value14 = arg.projectId ? workbenchHost.projects.value.find(project => project.id === arg.projectId) : workbenchHost.projects.value.find(project => fn_Xs(project.rootPath, arg.displayPath)),
    folder = {
      ...arg,
      projectId: arg.projectId ?? value14?.id
    },
    value15 = folder.projectId ? map4.get(folder.projectId) : undefined,
    value16 = value15 ? {
      ...fn17(),
      permissionMode: value15.permissionMode ?? fn17().permissionMode
    } : fn17();
  draft.value = fn_qs({
    ...draft.value,
    folder
  }, value16, availableModes.value);
  fn_Gs(draft.value.folder);
  await Promise.all([fn18(folder, value13), fn12(folder, arg2, value13)]);
}
async function handleSelect(childDir) {
  const value13 = state4.value;
  if (!value13) return;
  state4.value = null;
  const parent = value13.parent,
    displayPath = fn10(parent.displayPath, childDir),
    value14 = workbenchHost.projects.value.find(project => fn_Xs(project.rootPath, displayPath)),
    value15 = value14 ? {
      displayPath: value14.rootPath,
      projectId: value14.id
    } : parent.folderHandle ? {
      displayPath,
      folderHandle: parent.folderHandle,
      childDir
    } : parent.projectId ? {
      displayPath,
      parentProjectId: parent.projectId,
      childDir
    } : {
      displayPath,
      rootPath: fn10(parent.rootPath ?? parent.displayPath, childDir)
    };
  await fn13(value15, false);
  fn_Gs(draft.value.folder);
  sendWaiting();
}
function handleKeep() {
  state4.value = null;
  sendWaiting();
}
function handleCancel() {
  state4.value = null;
  sendWithFolder = false;
}
function fn14(arg = null) {
  dialogOpen.value = false;
  newComposer.value?.greet();
  error2.value = null;
  folderAsked.value = false;
  sendWithFolder = false;
  const value13 = fn17();
  draft.value = {
    ...draft.value,
    permissionMode: value13.permissionMode,
    model: null,
    effort: null,
    agent: null,
    additionalFolders: [],
    touched: {
      ...draft.value.touched,
      model: false,
      effort: false
    }
  };
  const value14 = arg ?? transcriptViewMode.consumeDraftFolder();
  if (value14) {
    setAppMode(modeOfSession(value14));
    fn13(value14);
  }
  if (computedValue3.value || route.path !== '/workbench') {
    router.push('/workbench');
  }
  if (!workbenchHost.models.value || !workbenchHost.runnerInfo.value || !workbenchHost.settings.value) {
    fn16();
  }
  nextTick(() => newComposer.value?.focus());
}
async function fn15(arg, arg2) {
  const attachments2 = transcriptViewMode.draftOf('__new__').attachments,
    value13 = await workbenchHost.api.uploadAttachment(arg2, null),
    index = attachments2.findIndex(item => item.localId === arg);
  if (index !== -1) {
    attachments2[index] = value13.ok ? {
      ...attachments2[index],
      status: 'ready',
      attachmentId: value13.attachment.attachmentId,
      errorCode: null
    } : {
      ...attachments2[index],
      status: 'error',
      errorCode: value13.error.code
    };
  }
}
function handleFilesSelected(arg) {
  const attachments2 = transcriptViewMode.draftOf('__new__').attachments;
  for (const item of fn_Ml(attachments2, arg)) {
    attachments2.push(item.chip);
    if (item.file) {
      map3.set(item.chip.localId, item.file);
      fn15(item.chip.localId, item.file);
    }
  }
}
function handleRemoveAttachment(arg) {
  const attachments2 = transcriptViewMode.draftOf('__new__').attachments,
    index = attachments2.findIndex(item => item.localId === arg);
  if (index !== -1) {
    attachments2.splice(index, 1);
  }
  map3.delete(arg);
}
function handleRetryAttachment(arg) {
  const value13 = map3.get(arg),
    value14 = transcriptViewMode.draftOf('__new__').attachments.find(attachment => attachment.localId === arg);
  !value13 || !value14 || (value14.status = 'uploading', value14.errorCode = null, fn15(arg, value13));
}
// WSL and SSH sessions take fewer permission modes: the choice for the new session follows.
const draftModes = computed(() => modesOfRunner(workbenchHost.runnerInfo.value, draft.value.runner, availableModes.value));
watch(draftModes, modes => {
  if ((draft.value.runner ?? 'local') === 'local' || modes.includes(draft.value.permissionMode)) return;
  draft.value = { ...draft.value, permissionMode: 'default', touched: { ...draft.value.touched, permissionMode: true } };
});
function handleSelectRunner(runner) {
  if (error2.value = null, runner === 'ssh') {
    const folder = draft.value.folder?.sshEnvironmentId ? draft.value.folder : null;
    draft.value = {
      ...draft.value,
      runner: 'ssh',
      folder
    };
    isRepo.value = false;
    worktreeChecked.value = false;
    return;
  }
  const value13 = draft.value.folder?.sshEnvironmentId ? fn_Hi() : draft.value.folder;
  draft.value = {
    ...draft.value,
    runner,
    folder: value13 ?? null
  };
  if (draft.value.folder && !draft.value.folder.noFolder) {
    fn12(draft.value.folder);
  }
}
function handleSelectNoFolder() {
  fn13({
    displayPath: '',
    noFolder: true
  });
}
// The new chat page follows the mode: chats have no folder, coding has one. What was typed stays.
function applyAppMode() {
  // The project dialog fills in the same draft and picks a folder of its own.
  if (dialogOpen.value || sending.value) return;
  const folder = draft.value.folder;
  if (appMode.value === 'chat') {
    if (folder?.noFolder && (draft.value.runner ?? 'local') === 'local') return;
    if (folder && !folder.noFolder) codeFolder = { runner: draft.value.runner, folder };
    draft.value = {
      ...draft.value,
      runner: 'local'
    };
    handleSelectNoFolder();
  } else if (folder?.noFolder) {
    draft.value = {
      ...draft.value,
      runner: codeFolder?.runner ?? draft.value.runner,
      folder: codeFolder?.folder ?? null
    };
    if (codeFolder) fn13(codeFolder.folder);
  }
}
watch([appMode, () => draft.value.folder, () => draft.value.runner, dialogOpen, sending], applyAppMode);
// An opened session shows the mode it belongs to.
watch(() => {
  const row = workbenchHost.sessions.value.find(session => session.id === computedValue3.value);
  return row ? `${row.id} ${modeOfSession(row)}` : null;
}, arg => {
  if (arg) setAppMode(arg.split(' ')[1]);
}, {
  immediate: true
});
watch([() => workbenchHost.sessions.value, () => workbenchHost.projects.value], ([sessions, projects]) => {
  settleAppMode(sessions, projects);
  rememberProject(projects);
});
function handleSelectSsh(arg) {
  const folder = {
    displayPath: `${arg.name}:${arg.remoteFolder}`,
    sshEnvironmentId: arg.id
  };
  draft.value = {
    ...draft.value,
    runner: 'ssh',
    folder
  };
  fn_Gs(folder);
  isRepo.value = false;
  worktreeChecked.value = false;
}
function handleSelectProject(arg) {
  fn13({
    displayPath: arg.rootPath,
    projectId: arg.id
  });
}
function handleSetModel(arg) {
  draft.value = {
    ...draft.value,
    model: arg.model,
    effort: arg.effort,
    touched: {
      ...draft.value.touched,
      model: true,
      effort: true
    }
  };
  if (!dialogOpen.value || state2.value !== 'project') {
    if (arg.model !== null) {
      model = arg.model;
      workbenchHost.setSetting('defaults.model', arg.model);
    }
    if (arg.effort !== null) {
      effort = arg.effort;
      workbenchHost.setSetting('defaults.effort', arg.effort);
    }
  }
}
// Auto mode is not kept for a draft whose model does not have it.
const draftLimits = useModeLimits(() => workbenchHost.models.value?.models, () => draft.value.model);
watch(() => draftLimits.autoUnsupported.value && draft.value.permissionMode === 'auto', reset => {
  if (reset) draft.value = {
    ...draft.value,
    permissionMode: 'default'
  };
}, {
  immediate: true
});
function handleSetEffort(arg) {
  draft.value = {
    ...draft.value,
    effort: arg.effort,
    touched: {
      ...draft.value.touched,
      effort: true
    }
  };
  if ((!dialogOpen.value || state2.value !== 'project') && arg.effort !== null) {
    effort = arg.effort;
    workbenchHost.setSetting('defaults.effort', arg.effort);
  }
}
const draftUltracode = computed(() => (draft.value.runner ?? 'local') === 'local' && workbenchHost.settings.value?.account?.['workflows.dynamic'] !== false ? draft.value.ultracode === true : null);
function handleSetPermissionMode(arg) {
  draft.value = {
    ...draft.value,
    permissionMode: arg.mode,
    touched: {
      ...draft.value.touched,
      permissionMode: true
    }
  };
}
function handleAddFolder(arg) {
  const additionalFolders = draft.value.additionalFolders ?? [];
  if (!additionalFolders.some(additionalFolder => fn_Xs(additionalFolder.displayPath, arg.displayPath))) {
    draft.value = {
      ...draft.value,
      additionalFolders: [...additionalFolders, {
        displayPath: arg.displayPath,
        ...(arg.folderHandle ? {
          folderHandle: arg.folderHandle
        } : {}),
        ...(arg.rootPath ? {
          rootPath: arg.rootPath
        } : {})
      }]
    };
  }
}
function handleRemoveAdditionalFolder(arg) {
  const int = Number.parseInt(arg, 10),
    additionalFolders = draft.value.additionalFolders ?? [];
  !Number.isInteger(int) || int < 0 || int >= additionalFolders.length || (draft.value = {
    ...draft.value,
    additionalFolders: additionalFolders.filter((additionalFolder, index) => index !== int)
  });
}
function formatError(arg) {
  const value13 = arg instanceof Class_Rs ? arg.code : 'NETWORK_ERROR',
    value14 = `workbenchChat.errors.${value13}`;
  return `${te(`${value14}.title`) ? `${t(`${value14}.title`)}\uFF1A${t(`${value14}.reason`)}\u3002${t(`${value14}.next`)}` : t('workbenchSession.requestFailed')} (${value13})`;
}
async function fn16(arg = false) {
  catalogLoading.value = true;
  catalogError.value = null;
  await Promise.all([workbenchHost.refreshModels(arg ? {
    refresh: true
  } : undefined), workbenchHost.refreshRunnerInfo(), workbenchHost.refreshSettings()]);
  if (!workbenchHost.models.value) {
    catalogError.value = t('workbenchSession.catalogFailed');
  }
  catalogLoading.value = false;
}
function fn17() {
  const account2 = workbenchHost.settings.value?.account ?? {},
    value13 = account2['defaults.permissionMode'];
  return {
    permissionMode: value13 === 'bypassPermissions' && !allowBypass.value ? 'default' : value13 ?? 'default',
    model: account2['defaults.model'] ?? null,
    effort: account2['defaults.effort'] ?? null
  };
}
async function fn18(arg, arg2 = count) {
  if (arg.noFolder) {
    const value17 = fn17();
    draft.value = fn_qs({
      ...draft.value,
      folder: {
        displayPath: '',
        noFolder: true
      }
    }, value17, availableModes.value);
    projectDefaults.value = null;
    return;
  }
  const value13 = arg.projectId ? workbenchHost.projects.value.find(project => project.id === arg.projectId) : workbenchHost.projects.value.find(project => fn_Xs(project.rootPath, arg.displayPath)),
    value14 = fn17();
  let value15 = value14;
  const value16 = dialogOpen.value && state2.value === 'project';
  if (projectModel.value = null, projectEffort.value = null, value13) try {
    const value17 = await workbenchHost.api.sessionDefaults(value13.id);
    if (map4.set(value13.id, value17), value16) {
      value15 = value17;
      const value18 = await sessionMarks.client().projectDefaults(value13.id).catch(() => null);
      if (value18?.lead) {
        projectModel.value = value18.lead.model ?? null;
        projectEffort.value = value18.lead.effort ?? null;
      }
    } else {
      value15 = {
        ...value14,
        permissionMode: value17.permissionMode ?? value14.permissionMode
      };
    }
  } catch {}
  if (arg2 === count) {
    draft.value = fn_qs({
      ...draft.value,
      folder: {
        ...arg,
        projectId: arg.projectId ?? value13?.id
      }
    }, value15, availableModes.value);
    projectDefaults.value = state2.value === 'project' ? projectDefaults.value ?? fn_Wxe(null) : null;
  }
}
function fn19(arg = null, value13 = 'session') {
  if (!sending.value) {
    state2.value = value13;
    fn3().reset();
    draft.value = fn_qs(fn_Xl(), fn17(), availableModes.value);
    projectDefaults.value = value13 === 'project' ? fn_Wxe(null) : null;
    error.value = null;
    locked.value = false;
    dialogOpen.value = true;
    fn16();
    if (arg) {
      fn18(arg);
    }
  }
}
function fn20() {
  fn19(null, 'project');
}
const environmentId = computed(() => {
  if (dialogOpen.value) return draft.value.folder?.sshEnvironmentId ?? null;
  const activeSessionId = workbenchHost.activeSessionId.value;
  return activeSessionId ? workbenchHost.session(activeSessionId).value?.sshEnvironmentId ?? null : null;
});
function handleDraft(text) {
  const focused = controller.value?.focused.value ?? computedValue3.value;
  if (focused && !dialogOpen.value) {
    transcriptViewMode.draftOf(focused).text = text;
  } else {
    if (!dialogOpen.value) {
      fn19();
    }
    draft.value.text = text;
  }
}
/** A link the user agreed to: the new session page with its folder and its message. Text typed before stays. */
function handleLocalLink({ folder, promptDraft }) {
  if (sending.value) return;
  fn14(folder);
  if (promptDraft) draft.value.text = [draft.value.text, promptDraft].filter(Boolean).join('\n\n');
}
function handleSelected(arg, arg2) {
  fn19();
  draft.value = {
    ...draft.value,
    runner: 'ssh',
    folder: {
      sshEnvironmentId: arg.id,
      displayPath: arg.name + ':' + arg.remoteFolder
    },
    text: arg2 ?? ''
  };
}
async function handleCancel2() {
  if (sending.value || picking.value) return;
  dialogOpen.value = false;
  const sessionId = fn3().checkpoint?.sessionId;
  if (sessionId) {
    await router.push(`/workbench/${sessionId}`);
  }
  if (route.query.new) {
    await router.replace({
      query: {
        ...route.query,
        new: undefined
      }
    });
  }
}
async function handleChooseFolder() {
  const workbench = window.studioDesktop?.workbench;
  if (!workbench?.pickFolder || picking.value) return false;
  picking.value = true;
  error.value = null;
  error2.value = null;
  try {
    const value13 = await workbench.pickFolder();
    if (value13.ok && value13.folderHandle && value13.displayPath) return await fn13({
      displayPath: value13.displayPath,
      folderHandle: value13.folderHandle
    }, true), true;
    if (!value13.canceled && value13.error) {
      const value14 = t('workbenchShell.wizard.pickFailed', {
        code: value13.error
      });
      error.value = value14;
      error2.value = value14;
    }
    return false;
  } catch (error5) {
    const value13 = formatError(error5);
    return error.value = value13, error2.value = value13, false;
  } finally {
    picking.value = false;
  }
}
async function fn21() {
  await handleChooseFolder();
}
function handleUseRawPath(displayPath) {
  fn13({
    displayPath,
    rootPath: displayPath
  }, true);
}
// A message sent in Code without a folder waits in the box until the user says how it should go out.
const folderAsked = ref(false);
const hasMessage = computed(() => !!(draft.value.text.trim() || attachments.value.length));
const askFolder = computed(() => folderAsked.value && !draft.value.folder && hasMessage.value);
watch(() => !draft.value.folder && hasMessage.value, waiting => {
  if (!waiting) folderAsked.value = false;
});
// The folder is chosen for the waiting message, which then goes out by itself, once.
let sendWithFolder = false;
function sendWaiting() {
  if (!sendWithFolder || state4.value) return;
  sendWithFolder = false;
  if (draft.value.folder) newComposer.value?.send();
}
async function handleChooseAndSend() {
  if (sending.value || picking.value) return;
  sendWithFolder = true;
  if (await handleChooseFolder()) sendWaiting();else sendWithFolder = false;
}
async function handleChatInstead() {
  if (sending.value || draft.value.folder) return;
  setAppMode('chat');
  applyAppMode();
  await nextTick();
  newComposer.value?.send();
}
async function handleSend(arg) {
  if (!sending.value) {
    draft.value.text = arg.text;
    if (!draft.value.folder) {
      folderAsked.value = true;
      return;
    }
    sendWithFolder = false;
    sending.value = true;
    error2.value = null;
    try {
      const value13 = !(draft.value.folder?.noFolder && (draft.value.runner ?? 'local') !== 'ssh') && (draft.value.runner ?? 'local') !== 'ssh' && isRepo.value,
        value14 = computedValue7.value,
        attachments2 = transcriptViewMode.draftOf('__new__').attachments.filter(attachment => attachment.attachmentId && arg.attachmentIds.includes(attachment.attachmentId)).map(item => ({
          attachmentId: item.attachmentId,
          name: item.name,
          mimeType: 'application/octet-stream',
          size: item.size
        })),
        folder = draft.value.folder,
        value15 = await value.start({
          ...draft.value,
          model: value14.model,
          effort: value14.effort,
          touched: {
            ...draft.value.touched,
            model: value14.model !== null || draft.value.touched.model,
            effort: value14.effort !== null || draft.value.touched.effort
          },
          worktreeMode: value13 ? worktreeChecked.value ? 'auto' : 'project_dir' : undefined,
          attachmentIds: arg.attachmentIds,
          mentions: arg.mentions
        }, {
          backgroundSend: true,
          formatError,
          attachments: attachments2
        });
      fn_Wi2('');
      draft.value.text = '';
      draft.value.ultracode = false;
      draft.value.agent = null;
      draft.value.additionalFolders = [];
      transcriptViewMode.drafts.delete('__new__');
      map3.clear();
      value.reset();
      if (folder && !folder.noFolder) {
        fn_Gs(folder);
        rememberProject(workbenchHost.projects.value);
      }
      sending.value = false;
      await router.push(`/workbench/${value15}`);
    } catch (error5) {
      error2.value = formatError(error5);
      locked.value = !!value.checkpoint?.sessionId;
    } finally {
      sending.value = false;
    }
  }
}
async function handleStart() {
  if (sending.value) return;
  sending.value = true;
  error.value = null;
  const value13 = fn3(),
    value14 = state2.value === 'project';
  try {
    const value15 = await value13.start(draft.value);
    value13.reset();
    dialogOpen.value = false;
    if (value14) {
      sessionMarks.projectChanged(null);
      await workbenchHost.refreshLists().catch(() => {});
    }
    await router.push(`/workbench/${value15}`);
  } catch (error5) {
    error.value = formatError(error5);
    locked.value = !!value13.checkpoint?.sessionId;
  } finally {
    sending.value = false;
  }
}
function handleRebuild(arg) {
  const value13 = arg ? workbenchHost.projects.value.find(project => project.id === arg) : null;
  fn19(value13 ? {
    displayPath: value13.rootPath,
    projectId: value13.id
  } : null);
}
function handleOpenLink(arg) {
  if (!/^https?:\/\//i.test(arg)) return;
  const studioDesktop = window.studioDesktop;
  if (studioDesktop?.openExternal) {
    studioDesktop.openExternal(arg).then(result => {
      if (!result.ok) {
        window.open(arg, '_blank', 'noopener,noreferrer');
      }
    });
  } else {
    window.open(arg, '_blank', 'noopener,noreferrer');
  }
}
function handleOpenSettings(arg, target) {
  openSettings(arg);
  if (target) revealSetting(target);
}
const error3 = ref(null);
const busy = ref(false);
const error4 = ref(null);
const done = ref(null);
const path = computed(() => workbenchHost.projects.value.find(project => project.id === transcriptViewMode.initRepoTarget.value?.projectId)?.rootPath ?? '');
function fn22(arg) {
  const value13 = fn_vn(arg.hint, t, te);
  if (value13) return value13;
  const value14 = `workbenchChat.errors.${arg.code}`;
  return te(`${value14}.title`) ? `${t(`${value14}.title`)}\uFF1A${t(`${value14}.reason`)}` : arg.message;
}
const id = ref(null);
const remote = computed(() => {
  const archiveReview = transcriptViewMode.archiveReview.value;
  return archiveReview ? archiveReview.runnerKind === 'ssh' || id.value === archiveReview.id : false;
});
function load() {
  const archiveReview = transcriptViewMode.archiveReview.value;
  return archiveReview ? workbenchHost.api.archiveCheck(archiveReview.id) : Promise.reject(new Error('no session'));
}
async function fn23(arg, arg2 = null) {
  error3.value = null;
  const value13 = await transcriptViewMode.resolveArchiveReview(arg, arg2);
  if (value13?.hint === 'ssh_remote_folder_kept') {
    id.value = transcriptViewMode.archiveReview.value?.id ?? null;
  }
  if (value13) {
    error3.value = fn22(value13);
  }
}
function handleCancel3() {
  error3.value = null;
  transcriptViewMode.cancelArchiveReview();
}
const state6 = ref(null);
function fn24(arg) {
  return workbenchHost.sessions.value.find(session => session.id === arg)?.title || t('workbenchSession.session');
}
async function archiveSession(sessionId, arg = {}) {
  const value13 = await fn_sessionArchive(workbenchHost, sessionId, {
    ...(arg.confirmDeleteFiles !== undefined ? {
      confirmDeleteFiles: arg.confirmDeleteFiles
    } : {})
  });
  return value13.ok ? (workbenchHost.refreshSettings(), true) : value13.needsConfirmDeleteFiles ? (state6.value = {
    action: 'archive',
    sessionId,
    title: arg.title || fn24(sessionId),
    fileCount: value13.fileCount,
    busy: false,
    error: null
  }, false) : value13.error?.code === 'WORKTREE_DIRTY' ? (transcriptViewMode.openArchiveReview(sessionId), false) : (value13.error && (transcriptViewMode.actionError.value = value13.error), false);
}
async function deleteSession(sessionId, arg = {}) {
  const value13 = await fn_sessionDelete(workbenchHost, sessionId, {
    ...(arg.confirmDeleteFiles !== undefined ? {
      confirmDeleteFiles: arg.confirmDeleteFiles
    } : {})
  });
  return value13.ok ? (computedValue3.value === sessionId && router.push('/workbench'), await Promise.allSettled([workbenchHost.refreshLists(), workbenchHost.refreshSettings()]), true) : value13.needsConfirmDeleteFiles ? (state6.value = {
    action: 'delete',
    sessionId,
    title: arg.title || fn24(sessionId),
    fileCount: value13.fileCount,
    busy: false,
    error: null
  }, false) : (value13.error && (transcriptViewMode.actionError.value = value13.error), false);
}
async function resolveScratchConfirm(confirmDeleteFiles) {
  const value13 = state6.value;
  if (!(!value13 || value13.busy)) {
    value13.busy = true;
    value13.error = null;
    try {
      const value14 = value13.action === 'delete' ? await fn_sessionDelete(workbenchHost, value13.sessionId, {
        confirmDeleteFiles
      }) : await fn_sessionArchive(workbenchHost, value13.sessionId, {
        confirmDeleteFiles
      });
      if (value14.ok) {
        state6.value = null;
        if (value13.action === 'delete' && computedValue3.value === value13.sessionId) {
          router.push('/workbench');
        }
        await Promise.allSettled([workbenchHost.refreshLists(), workbenchHost.refreshSettings()]);
        return;
      }
      value13.error = value14.error ? fn22(value14.error) : t('workbenchSession.requestFailed');
    } finally {
      if (state6.value) {
        state6.value.busy = false;
      }
    }
  }
}
function cancelScratchConfirm() {
  if (!state6.value?.busy) {
    state6.value = null;
  }
}
async function relocateSession(sessionId, arg) {
  let value13 = arg;
  if (!value13) {
    const workbench = window.studioDesktop?.workbench;
    if (!workbench?.pickFolder) return false;
    const value15 = await workbench.pickFolder();
    if (!value15.ok || !value15.folderHandle) return !value15.canceled && value15.error && (transcriptViewMode.actionError.value = {
      code: 'PROJECT_DIR_INVALID',
      message: t('workbenchShell.wizard.pickFailed', {
        code: value15.error
      }),
      detail: null,
      retryable: false,
      hint: null
    }), false;
    value13 = {
      folderHandle: value15.folderHandle
    };
  }
  const value14 = await fn_sessionRelocate(workbenchHost, {
    sessionId,
    ...value13
  });
  return value14.ok ? true : (value14.error && (transcriptViewMode.actionError.value = value14.error), false);
}
watch(() => transcriptViewMode.actionError.value, arg => {
  if (!arg || arg.code !== 'CONFIRMATION_REQUIRED' || arg.hint !== 'confirm_delete_files') return;
  const lastArchiveRow = transcriptViewMode.lastArchiveRow.value ?? transcriptViewMode.archiveTarget.value,
    sessionId = lastArchiveRow?.id ?? computedValue3.value;
  if (!sessionId) return;
  const value13 = arg.detail ? Number.parseInt(arg.detail, 10) : Number.NaN;
  transcriptViewMode.lastArchiveRow.value = null;
  transcriptViewMode.clearError();
  state6.value = {
    action: 'archive',
    sessionId,
    title: lastArchiveRow?.title ?? fn24(sessionId),
    fileCount: Number.isFinite(value13) && value13 > 0 ? value13 : null,
    busy: false,
    error: null
  };
});
watch(() => transcriptViewMode.scratchDeleteRequest.value, arg => {
  if (arg) {
    transcriptViewMode.scratchDeleteRequest.value = null;
    state6.value = {
      action: 'delete',
      sessionId: arg.sessionId,
      title: arg.title || fn24(arg.sessionId),
      fileCount: arg.fileCount,
      busy: false,
      error: null
    };
  }
});
watch(() => transcriptViewMode.relocateTick.value, () => {
  const value13 = transcriptViewMode.consumeRelocateTarget();
  if (value13) {
    relocateSession(value13.id);
  }
});
provide(const_xM3, {
  archiveSession,
  deleteSession,
  relocateSession
});
defineExpose({
  archiveSession,
  deleteSession,
  relocateSession,
  resolveScratchConfirm,
  cancelScratchConfirm
});
function load2() {
  const initRepoTarget = transcriptViewMode.initRepoTarget.value;
  return initRepoTarget ? workbenchHost.api.worktreeProbe(initRepoTarget.projectId) : Promise.reject(new Error('no project'));
}
async function handleConfirm() {
  const initRepoTarget = transcriptViewMode.initRepoTarget.value;
  if (!(!initRepoTarget || busy.value)) {
    busy.value = true;
    error4.value = null;
    try {
      const value13 = await workbenchHost.command({
        type: 'worktree.init_repo',
        projectId: initRepoTarget.projectId,
        confirm: true
      });
      if (value13.ok) {
        done.value = typeof value13.commit == 'string' ? value13.commit.slice(0, 7) : '—';
      } else {
        error4.value = fn22(value13.error);
      }
    } finally {
      busy.value = false;
    }
  }
}
function handleCancel4() {
  if (!busy.value) {
    error4.value = null;
    done.value = null;
    transcriptViewMode.closeInitRepo();
  }
}
function handleOpenSession(arg) {
  router.push(`/workbench/${arg}`);
}
const projectTitle = computed(() => workbenchHost.projects.value.find(project => project.id === sessionMarks.state.schedules?.projectId)?.title ?? '');
const value6 = typeof window < 'u' ? fn_bL(window.location?.search ?? '') : null;
const bridge = value6 ? fn_Vd2() : null;
const value7 = value6 ? fn_Sd2() : null;
const value8 = value6 && bridge && value7 ? {
  ...value6,
  bridge,
  terminal: value7.terminal,
  diff: value7.diff
} : null;
const focus = fn_c8();
provide(const_Ad2, focus);
const map6 = new Map();
const controller = shallowRef(null);
function fn25(arg, arg2) {
  if (arg2) {
    map6.set(arg, arg2);
  } else {
    map6.delete(arg);
  }
}
watch([computedValue3, computedValue4], ([arg, arg2]) => {
  if (!arg) {
    controller.value = null;
    return;
  }
  const openSessionWindow = fn_am()?.openSessionWindow,
    value13 = fn_LD(arg, async arg3 => {
      if (!openSessionWindow) return {
        ok: false,
        error: 'UNAVAILABLE'
      };
      const value14 = await openSessionWindow(arg3);
      return value14.ok ? {
        ok: true
      } : {
        ok: false,
        error: value14.error ?? 'FAILED'
      };
    }, {
      canClose: async arg3 => map6.get(arg3)?.canCloseSession ? map6.get(arg3).canCloseSession(arg3) : true
    });
  if (arg2 && arg2 !== arg) {
    value13.open(arg2, 'split');
  }
  controller.value = value13;
}, {
  immediate: true
});
watch(() => controller.value?.sessions.value.length, arg => {
  if (arg === 1 && computedValue4.value) {
    const value13 = controller.value?.sessions.value[0],
      {
        splitSession,
        ...query
      } = route.query;
    if (value13) {
      router.replace({
        path: `/workbench/${value13}`,
        query
      });
    }
  }
});
provide(const_Bd, fn_workbench2({
  currentSession: () => controller.value?.focused.value ?? computedValue3.value,
  query: () => ({
    ...route.query
  }),
  push: arg => router.push(arg),
  openWindow: fn_am()?.openSessionWindow ?? null,
  onWindowError: () => {
    transcriptViewMode.actionError.value = {
      code: 'WINDOW_UNAVAILABLE',
      message: t('workbenchSplit.windowFailed')
    };
  }
}));
const value9 = fn_CM(focus, {
  canClose: async arg => map6.get(arg)?.canCloseSession ? map6.get(arg).canCloseSession(arg) : true,
  close: async arg => {
    if (computedValue3.value === arg) {
      await router.push('/workbench');
    }
  }
});
const platform = typeof navigator < 'u' && /Mac/i.test(navigator.platform ?? '') ? 'mac' : 'windows';
const open2 = ref(false);
const focusArea = ref('workspace');
const state7 = ref({
  delivered: [],
  unavailable: {}
});
function fn26() {
  state7.value = {
    delivered: focus.commands.delivered(),
    unavailable: focus.commands.unavailable()
  };
}
function openHelp() {
  const snapshotResult = focus.snapshot();
  focusArea.value = snapshotResult.paneArea ?? (typeof document < 'u' && document.activeElement?.closest?.('[data-wb-area="composer"]') ? 'composer' : 'workspace');
  fn26();
  open2.value = true;
}
const computedValue9 = computed(() => workbenchHost.sessions.value.filter(session => !session.archivedAt && session.state !== 'archived' && !fn_pt(session) && !isLeadSession(session)).map(item => item.id));
const computedValue10 = computed(() => controller.value?.sessions.value ?? (computedValue3.value ? [computedValue3.value] : []));
watch([computedValue9, computedValue10, () => controller.value?.focused.value ?? computedValue3.value, computedValue2], ([visibleSessions, arg, arg2, arg3]) => {
  focus.setSplit(arg, arg2 ?? null);
  focus.setNavigation({
    visibleSessions,
    activeSessionId: arg2 ?? null,
    newSession: !arg2 && !arg3
  });
}, {
  immediate: true
});
const value10 = focus.subscribe(() => {
  if (open2.value) {
    fn26();
  }
});
const value11 = fn_h8({
  focus,
  openHelp,
  newSession: () => fn14(),
  openSession: arg => {
    router.push(`/workbench/${arg}`);
  }
});
const fn27 = () => openHelp();
/** From the key combination that works in every program. */
const handleNewSession = () => fn14();
/** A prepared request from another page: a new session of that project with the text in the message box. */
function handleCompose(event) {
  const { text, projectId } = event.detail ?? {},
    project = workbenchHost.projects.value.find(item => item.id === projectId);
  setAppMode('code');
  fn14(project && !project.sshEnvironmentId ? {
    displayPath: project.rootPath,
    projectId: project.id
  } : null);
  draft.value = {
    ...draft.value,
    text: draft.value.text.trim() ? `${draft.value.text}\n\n${text}` : text
  };
}
let value12 = null;
const hints = ref([]);
watch(const_Td2, arg => {
  if (arg && !hints.value.some(hint => hint.key === arg.reason)) {
    hints.value.push({
      key: arg.reason,
      text: arg.reason
    });
  }
}, {
  flush: 'sync'
});
const retryable = computed(() => typeof fn_am()?.retryNotice == 'function');
const retrying = ref(null);
const retryError = ref(null);
async function handleRetry2(value13) {
  if (!retrying.value) {
    retrying.value = value13;
    retryError.value = null;
    try {
      if (!(await fn_txe(value13))) {
        retryError.value = value13;
      }
    } finally {
      retrying.value = null;
    }
  }
}
watch(() => controller.value?.focused.value ?? computedValue3.value, value13 => {
  if (workbenchHost.activeSessionId.value = value13, !value13) {
    const value14 = transcriptViewMode.consumeDraftFolder();
    if (value14) {
      fn13(value14);
    }
    nextTick(() => newComposer.value?.focus());
  }
}, {
  immediate: true
});
// When the account is known only after the page is there, the host starts over and forgets which session is open: the
// settings then showed no project. It is told again as soon as its list has that session.
watch(() => {
  const id = controller.value?.focused.value ?? computedValue3.value;
  return id && !workbenchHost.activeSessionId.value && workbenchHost.sessions.value.some(session => session.id === id) ? id : null;
}, id => {
  if (id) workbenchHost.activeSessionId.value = id;
});
watch(transcriptViewMode.wizardTick, () => fn14());
watch(transcriptViewMode.newProjectTick, () => fn20());
watch(() => route.query.new, arg => {
  if (arg === '1') {
    fn14();
  }
});
const fn28 = () => {
  if (!browserOffline.value && document.visibilityState !== 'hidden') {
    workbenchHost.refreshModels({
      refresh: true,
      throttled: true
    });
  }
};
watch(() => [workbenchHost.accountId.value, loggedIn.value, account.value?.id ?? null], ([arg, arg2, arg3], [arg4, arg5, arg6]) => {
  if (arg2 && (!arg5 || arg6 !== null && arg3 !== arg6)) {
    workbenchHost.refreshLists().catch(() => {});
    workbenchHost.refreshModels({
      refresh: true
    });
  } else {
    if (arg4 !== null && arg !== null && arg !== arg4) {
      workbenchHost.refreshModels({
        refresh: true
      });
    }
  }
});
onMounted(() => {
  window.addEventListener('online', fn);
  window.addEventListener('offline', fn2);
  window.addEventListener('focus', fn28);
  document.addEventListener('visibilitychange', fn28);
  window.addEventListener('workbench:open-shortcuts', fn27);
  window.addEventListener('workbench:compose', handleCompose);
  window.addEventListener('workbench:new-session', handleNewSession);
  const value13 = typeof document < 'u' ? document.documentElement : null;
  if (value13 && typeof value13.addEventListener == 'function') {
    value12 = fn_yM(value13, {
      focus
    });
  }
  fn_nxe();
  fn4();
  value4 = value3?.projectUnread?.onChanged?.(arg => {
    unread.value = Array.isArray(arg) ? arg : [];
  });
  value5 = fn_SM({
    window,
    document,
    refresh: () => browserOffline.value ? Promise.resolve() : Promise.allSettled([workbenchHost.refreshLists(), workbenchHost.refreshSettings(), fn5(), fn4()]),
    subscribe: arg => value3?.projectUnread?.onChanged?.(arg)
  });
  workbenchHost.refreshLists().then(() => {
    settleAppMode(workbenchHost.sessions.value, workbenchHost.projects.value);
    forgetGoneFolder();
  }).catch(() => {});
  workbenchHost.refreshSettings();
  fn_browserEnabled2(workbenchHost, useComputerUse());
  workbenchHost.refreshRunnerInfo();
  workbenchHost.refreshModels({
    initial: true
  });
  fn9();
  fn6();
  applyAppMode();
  if (!computedValue3.value) {
    if (draft.value.folder) {
      fn13(draft.value.folder);
    } else {
      draft.value = fn_qs(draft.value, fn17(), availableModes.value);
    }
    nextTick(() => newComposer.value?.focus());
  }
  if (route.query.new === '1') {
    fn14();
  }
});
onBeforeUnmount(() => {
  window.removeEventListener('online', fn);
  window.removeEventListener('offline', fn2);
  window.removeEventListener('focus', fn28);
  document.removeEventListener('visibilitychange', fn28);
  window.removeEventListener('workbench:open-shortcuts', fn27);
  window.removeEventListener('workbench:compose', handleCompose);
  window.removeEventListener('workbench:new-session', handleNewSession);
  value12?.();
  value9();
  value11();
  value10();
  value4?.();
  value5?.();
});
</script>

<template>
  <div v-if="value8" class="wb-page wb-page--child" data-testid="workbench-panel-window">
    <DetachedPanel :session-id="value8.sessionId" :panel="value8.panel" :bridge="value8.bridge">
      <template #terminal="{ sessionId, attachOnly }">
        <component :is="value8.terminal" :session-id="sessionId" :visible="true" :attach-only="attachOnly" />
      </template>
      <template #diff="{ sessionId, attachOnly }">
        <component
          :is="value8.diff"
          :session-id="sessionId"
          :session="null"
          :active="true"
          :attach-only="attachOnly"
        />
      </template>
    </DetachedPanel>
  </div>
  <div v-else class="wb-page" data-testid="workbench-page">
    <WorkbenchConnectionBanner
      :disconnected="computedValue.disconnected"
      :reason="computedValue.reason"
      :reconnecting="reconnecting"
      @retry="handleRetry"
    />
    <Teleport v-if="projectId" defer="" :to="`#${topbarBellId}`">
      <WbTooltip
        :text="computedValue5 > 0 ? `${t('workbenchSplit.notifications')} (${computedValue5})` : t('workbenchSplit.notifications')"
      >
        <span class="wb-page__bell-anchor app-no-drag">
          <WbPopover
            v-model:open="ariaExpanded"
            align="end"
            side="bottom"
            :side-offset="6"
            content-class="wb-page__notifications-popover"
          >
            <ProjectNotifications
              :account-id="workbenchHost.accountId.value ?? ''"
              :project-id="projectId"
              :unread="unread"
              :system-allowed="systemAllowed"
              :mode="mode"
              :open="open"
              :native-status="nativeStatus"
              @mode="handleMode"
              @open-session="open"
              @acknowledge="handleAcknowledge"
              @settings="() => { ariaExpanded = false; handleOpenSettings('workbench'); }"
              @retry-native="handleRetryNative"
            />
            <template #trigger>
              <button
                type="button"
                class="wb-page__project-notifications-trigger app-no-drag"
                data-testid="workbench-notifications-bell"
                :aria-label="t('workbenchSplit.notifications')"
                :aria-expanded="ariaExpanded"
              >
                <BellIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                <span v-if="computedValue5 > 0" class="wb-page__bell-badge">{{ computedValue5 > 99 ? '99+' : computedValue5 }}</span>
              </button>
            </template>
          </WbPopover>
        </span>
      </WbTooltip>
    </Teleport>
    <div
      v-if="transcriptViewMode.actionError.value"
      class="wb-page__error"
      role="alert"
      data-testid="workbench-action-error"
    >
      <span>{{ computedValue6 }}</span>
      <code>{{ transcriptViewMode.actionError.value?.code }}</code>
      <button
        type="button"
        class="wb-page__icon"
        :aria-label="t('workbenchSession.dismiss')"
        :title="t('workbenchSession.dismiss')"
        @click="transcriptViewMode.clearError()"
      >
        <XIcon :size="15" :stroke-width="1.75" />
      </button>
    </div>
    <WorkbenchSplitView
      v-if="computedValue3 &amp;&amp; controller"
      :controller="controller"
      :focus="focus"
      :titles="Object.fromEntries(workbenchHost.sessions.value.map(session => [session.id, session.title]))"
      v-slot="{ sessionId }"
    >
      <WorkbenchSessionContent
        :session-id="sessionId"
        :ref="arg => fn25(sessionId, arg)"
        :models="models"
        :channels="channels"
        :fallback-efforts="fallbackEfforts"
        :available-modes="availableModes"
        :allow-bypass="allowBypass"
        :refresh-catalog="() => workbenchHost.refreshModels({ refresh: true, throttled: true })"
        :plugin-menu-items="pluginMenuItems"
        @open-link="handleOpenLink"
        @open-settings="handleOpenSettings"
        @rebuild="handleRebuild"
        @open-session="handleOpenSession"
      />
    </WorkbenchSplitView>
    <div v-else class="wb-page__home" data-testid="workbench-home">
      <SessionExpiredStatusBar :open="showSessionExpiredDialog" @close="closeSessionExpired" />
      <NewSessionComposer
        ref_key="newComposer"
        ref="newComposer"
        :draft="draft2"
        :attachments="attachments"
        :models="models"
        :channels="channels"
        :deprecated-default-notice="deprecatedDefaultNotice"
        :model-loading="modelLoading"
        :refresh-catalog="() => workbenchHost.refreshModels({ refresh: true, throttled: true })"
        :github-issues-status="githubIssuesStatus"
        :load-github-issues="loadGithubIssues"
        :plugin-menu-items="pluginMenuItems"
        :fallback-efforts="fallbackEfforts"
        :available-modes="draftModes"
        :allow-bypass="allowBypass"
        :recent-projects="workbenchHost.projects.value"
        :ssh-environments="sshEnvironments"
        :native-picker="nativePicker"
        :picking="picking"
        :sending="sending"
        :error="error2"
        :ask-folder="askFolder"
        @chat-instead="handleChatInstead"
        @choose-and-send="handleChooseAndSend"
        :is-git-repo="isRepo"
        :first-visit="firstVisit"
        :worktree-checked="worktreeChecked"
        :ultracode="draftUltracode"
        @set-ultracode="draft.ultracode = $event"
        @set-agent="draft.agent = $event"
        @update:text="draft.text = $event, error2 = null;"
        @send="handleSend"
        @select-runner="handleSelectRunner"
        @select-ssh="handleSelectSsh"
        @open-wizard="fn19(draft.folder)"
        @choose-folder="fn21()"
        @select-no-folder="handleSelectNoFolder"
        @select-project="handleSelectProject"
        @use-raw-path="handleUseRawPath"
        @toggle-worktree="worktreeChecked = $event;"
        @set-model="handleSetModel"
        @set-effort="handleSetEffort"
        @set-permission-mode="handleSetPermissionMode"
        @open-bypass-settings="handleOpenSettings('workbench')"
        @add-folder="handleAddFolder"
        @remove-additional-folder="handleRemoveAdditionalFolder"
        @open-plugins-settings="handleOpenSettings('wb-plugins')"
        @files-selected="handleFilesSelected"
        @remove-attachment="handleRemoveAttachment"
        @retry-attachment="handleRetryAttachment"
        @dismiss-deprecated-notice="handleDismissDeprecatedNotice"
      />
    </div>
    <SshDeepLinkHost
      :dialog-open="dialogOpen"
      :environment-id="environmentId"
      @draft="handleDraft"
      @selected="handleSelected"
      @local="handleLocalLink"
    />
    <WorkbenchNewProjectDialog
      v-if="dialogOpen"
      v-model:draft="draft"
      :catalog="catalog"
      :channels="channels"
      :permission-modes="availableModes"
      :allow-bypass="allowBypass"
      :catalog-loading="catalogLoading"
      :catalog-error="catalogError"
      :busy="sending"
      :picking="picking"
      :error="error"
      :locked="locked"
      :native-picker="nativePicker"
      :require-project-name="state2 === 'project'"
      @choose-folder="handleChooseFolder"
      @use-raw-path="handleUseRawPath"
      @start="handleStart"
      @cancel="handleCancel2"
      :project-defaults="projectDefaults"
      @update:projectDefaults="projectDefaults = $event"
      @retry-catalog="fn16(true)"
    />
    <WorkbenchContainerRepoDialog
      v-if="state4"
      :folder-path="state4.parent.displayPath"
      :repos="state4.repos"
      :truncated="state4.truncated"
      @select="handleSelect"
      @keep="handleKeep"
      @cancel="handleCancel"
    />
    <ScheduleDialog
      v-if="sessionMarks.state.schedules"
      :project-id="sessionMarks.state.schedules.projectId"
      :project-title="projectTitle"
      @close="sessionMarks.closeSchedules()"
      @open-session="handleOpenSession"
    />
    <Teleport to="body">
      <div
        v-if="transcriptViewMode.archiveTarget.value"
        class="overlay wb-page__overlay"
        @keydown.esc.prevent.stop="transcriptViewMode.cancelArchive()"
      >
        <section
          class="dialog dialog-sm wb-page__confirm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="wb-archive-title"
          aria-describedby="wb-archive-text"
          data-testid="workbench-archive-confirm"
        >
          <h2 id="wb-archive-title">{{ t('workbenchSession.archiveRunning') }}</h2>
          <p id="wb-archive-text">{{ t('workbenchSession.archiveRunningHint', { title: transcriptViewMode.archiveTarget.value?.title ?? '' }) }}</p>
          <div class="wb-page__confirm-actions">
            <button
              type="button"
              class="sh-btn sh-btn-ghost"
              :disabled="transcriptViewMode.actionPending.value"
              @click="transcriptViewMode.cancelArchive()"
            >{{ t('workbenchSession.cancel') }}</button>
            <button
              type="button"
              class="sh-btn sh-btn-danger"
              :disabled="transcriptViewMode.actionPending.value"
              data-testid="workbench-archive-confirm-ok"
              @click="transcriptViewMode.confirmArchive()"
            >{{ t('workbenchSession.stopAndArchive') }}</button>
          </div>
        </section>
      </div>
      <WorkbenchArchiveDialog
        v-if="transcriptViewMode.archiveReview.value"
        :key="transcriptViewMode.archiveReview.value.id"
        :title="transcriptViewMode.archiveReview.value.title"
        :load="load"
        :busy="transcriptViewMode.actionPending.value"
        :error="error3"
        :remote="remote"
        @keep="fn23('keep')"
        @discard="fn23('discard', $event)"
        @cancel="handleCancel3"
      />
      <WorkbenchArchiveDialog
        v-else-if="state6"
        :key="`scratch-${state6.action}-${state6.sessionId}`"
        :title="state6.title"
        :load="load"
        :busy="state6.busy"
        :error="state6.error"
        :confirm-delete-files="true"
        :file-count="state6.fileCount"
        :delete-action="state6.action"
        @keep="resolveScratchConfirm(false)"
        @discard="resolveScratchConfirm(true)"
        @cancel="cancelScratchConfirm"
      />
      <WorkbenchInitRepoDialog
        v-if="transcriptViewMode.initRepoTarget.value"
        :key="transcriptViewMode.initRepoTarget.value.projectId"
        :path="path"
        :load="load2"
        :busy="busy"
        :error="error4"
        :done="done"
        @confirm="handleConfirm"
        @cancel="handleCancel4"
      />
    </Teleport>
    <div class="wb-page__notices">
      <Teleport :to="noticeDock || 'body'" :disabled="!noticeDock">
        <WorkbenchNotifications
          :notices="notices"
          :hints="hints"
          :docked="!!noticeDock"
          :retryable="retryable"
          :retrying="retrying"
          :retry-error="retryError"
          :active-session-id="computedValue3"
          @open-session="handleOpenSession"
          @dismiss="fn_exe"
          @settings="handleOpenSettings('workbench')"
          @retry="handleRetry2"
          @dismiss-hint="hints = hints.filter(hint => hint.key !== $event)"
        />
      </Teleport>
    </div>
    <WorkbenchLinkChoiceDialog />
    <WorkbenchShortcutDialog
      :open="open2"
      :platform="platform"
      :focus-area="focusArea"
      :delivered="state7.delivered"
      :unavailable="state7.unavailable"
      @close="open2 = false"
    />
  </div>
</template>

<style scoped>
.wb-page {
  background: var(--sh-bg-page);
  color: var(--text-1);
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  position: relative;
}

.wb-page__error {
  align-items: center;
  color: var(--wb-status-error);
  display: flex;
  font-size: var(--sh-font-xs);
  gap: var(--sp-2);
  justify-content: center;
  padding: 6px var(--sp-4);
}

.wb-page__error code {
  color: var(--text-3);
  font: 12px var(--font-mono);
}

.wb-page__icon {
  background: transparent;
  border: 0;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: grid;
  height: 24px;
  padding: 0;
  place-items: center;
  width: 24px;
}

.wb-page__icon:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.wb-page__home {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.wb-page__overlay {
  padding: var(--sp-3);
  z-index: var(--z-blocking);
}

.wb-page__notices {
  bottom: calc(var(--wb-toast-bottom,0px) + var(--sp-4));
  position: absolute;
  right: calc(var(--wb-toast-right,0px) + var(--sp-4));
  width: min(360px,calc(var(--wb-toast-width,100%) - 32px));
  z-index: var(--wb-z-toast,1700);
}

.wb-page__bell-anchor {
  align-items: center;
  display: inline-flex;
}

.wb-page__project-notifications-trigger {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-md,32px);
  justify-content: center;
  outline: none;
  padding: 0;
  position: relative;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: var(--wb-h-md,32px);
}

.wb-page__project-notifications-trigger:hover,
.wb-page__project-notifications-trigger[aria-expanded=true],
.wb-page__project-notifications-trigger[data-state=open] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-page__project-notifications-trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-page__bell-badge {
  align-items: center;
  background: var(--wb-primary);
  border: 1.5px solid var(--wb-bg-canvas);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  color: var(--wb-primary-fg);
  display: inline-flex;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  height: 14px;
  justify-content: center;
  line-height: 1;
  min-width: 14px;
  padding: 0 3px;
  pointer-events: none;
  position: absolute;
  right: 2px;
  top: 2px;
}

:global(.wb-page__notifications-popover) {
  max-width: calc(100vw - 24px);
  padding: 12px;
  width: 340px;
}

.wb-page__confirm {
  color: var(--text-1);
  padding: var(--sp-5);
}

.wb-page__confirm h2 {
  color: var(--text-0);
  font: 500 18px/1.35 var(--font-content);
  margin: 0 0 var(--sp-2);
}

.wb-page__confirm p {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-page__confirm-actions {
  display: flex;
  gap: var(--sp-2);
  justify-content: flex-end;
  margin-top: var(--sp-5);
}

.wb-page button:focus-visible {
  outline: 2px solid var(--button-focus);
  outline-offset: 2px;
}

@media (max-width:640px) {
  .wb-page__greeting {
    font-size: 25px;
  }
}
</style>
