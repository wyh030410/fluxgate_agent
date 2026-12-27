<script lang="ts">
import { AppWindowIcon, GitBranchPlusIcon, MessagesSquareIcon, RefreshCwIcon, Undo2Icon, XIcon } from "lucide-vue-next";
import { computed, effectScope, inject, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { apiHeaders, request } from "@/shared/lib/api.js";
import { fn_tF } from "@/shared/lib/commandContracts.js";
import { fn_orchMsgReportNeedsYou, fn_uF, fn_x2e } from "@/shared/lib/orchestratorState.js";
import { fn_E2e, fn_P2e, fn_R2e, fn_crossSessionMessage } from "@/shared/lib/crossSession.js";
import { fn_U2e } from "@/shared/lib/toolSummaries.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_am } from "@/shared/lib/workbenchHost.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_hie } from "@/shared/lib/settingsText.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import { openResume, sessionJumps } from "@/workbench/lib/sessionJumps.js";
import { fn_projects, fn_Jxe2, fn_Qxe2, useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import { fn_usage } from "@/shared/lib/usageApi.js";
import WbEmpty from "@/shared/WbEmpty.vue";
import { fn_commands as fn_commands2 } from "@/shared/lib/guideAndTour.js";
import { const_a } from "@/ui/topbar-slot/lib/topbarPanels.js";
import { offerPanelOpener } from "@/workbench/lib/panelOpener.js";
import { const_ce, fn_ed as fn_ed2 } from "@/ssh/lib/sshRemoteApi.js";
import SshRemoteHost from "@/ssh/SshRemoteHost.vue";
import { RESEND_KEY, RETRY_KEY, const_ad as const_ad2, const_nd, const_sd, fn_od, useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import { fn_taskStart } from "@/ssh/lib/orchestratorApi.js";
import CollabEntryBar from "@/collab/CollabEntryBar.vue";
import CollabConfigDialog from "@/collab/CollabConfigDialog.vue";
import CollabCallCard from "@/collab/CollabCallCard.vue";
import CollabDecisionTableCard from "@/collab/CollabDecisionTableCard.vue";
import { ELEMENT_PICKING } from "@/workbench/lib/previewServers.js";
import WorkbenchComposer from "@/workbench/WorkbenchComposer.vue";
import { lastTurnOutcome } from "@/workbench/lib/composerPet.js";
import { const_Ko, fn_Xr, fn_ao, fn_la } from "@/workbench/lib/newSessionDraft.js";
import WorkbenchContainerRepoDialog from "@/workbench/WorkbenchContainerRepoDialog.vue";
import WorkbenchSessionLayout from "@/workbench/WorkbenchSessionLayout.vue";
import { const_td } from "@/workbench/lib/fileMenu.js";
import WorkbenchApprovalDock from "@/workbench/WorkbenchApprovalDock.vue";
import WorkbenchTranscript from "@/workbench/WorkbenchTranscript.vue";
import WorkbenchFindBar from "@/workbench/WorkbenchFindBar.vue";
import WorkbenchTaskList from "@/workbench/WorkbenchTaskList.vue";
import WorkbenchApprovalCard from "@/workbench/WorkbenchApprovalCard.vue";
import UsageRing from "@/workbench/UsageRing.vue";
import WorkbenchDecisionCard from "@/workbench/WorkbenchDecisionCard.vue";
import WorkbenchOfferedTaskCard from "@/workbench/WorkbenchOfferedTaskCard.vue";
import WorkbenchHostEvents from "@/workbench/WorkbenchHostEvents.vue";
import WorkbenchPreviewCard from "@/workbench/WorkbenchPreviewCard.vue";
import ShownFiles from "@/workbench/ShownFiles.vue";
import { documentAt, documentState, sessionDocuments, shownFileEntries } from "@/workbench/lib/shownFiles.js";
import WebPageCard from "@/workbench/WebPageCard.vue";
import { pageCardEntries, tabOfPage } from "@/workbench/lib/pageCards.js";
import { createWorkbenchToolsApi } from "@/workbench/lib/sessionFolders.js";
import WorkbenchSessionOptions from "@/workbench/WorkbenchSessionOptions.vue";
import WorkbenchFileMenu from "@/workbench/WorkbenchFileMenu.vue";
import WorkbenchContentHost from "@/workbench/WorkbenchContentHost.vue";
import { loadPanes, savePanes } from "@/workbench/lib/paneLayoutStore.js";
import { latestPlan } from "@/workbench/lib/planComments.js";
import ContextCompactDialog from "@/workbench/ContextCompactDialog.vue";
import ContextUsagePopover from "@/workbench/ContextUsagePopover.vue";
import ContextReportCard from "@/workbench/ContextReportCard.vue";
import { fn_W2, fn_contextUsage } from "@/workbench/lib/contextUsage.js";
import SshRemoteFiles from "@/workbench/SshRemoteFiles.vue";
import { fn_Sd, fn_compact } from "@/workbench/lib/sideSession.js";
import { fn_Sd2 } from "@/workbench/lib/panelComponents.js";
import BackgroundTasksHost from "@/workbench/BackgroundTasksHost.vue";
import GoalChip from "@/workbench/GoalChip.vue";
import LoopChip from "@/workbench/LoopChip.vue";
import LoopDialog from "@/workbench/LoopDialog.vue";
import SubagentConversation from "@/workbench/SubagentConversation.vue";
import { RUN_IN_BACKGROUND, SUBAGENTS } from "@/workbench/lib/engineMessages.js";
import PaneCard from "@/workbench/PaneCard.vue";
import SideQuestionPanel from "@/workbench/SideQuestionPanel.vue";
import ForkDialog from "@/workbench/ForkDialog.vue";
import WorkbenchProjectMcpCard from "@/workbench/WorkbenchProjectMcpCard.vue";
import WorkbenchFolderTrustCard from "@/workbench/WorkbenchFolderTrustCard.vue";
import RewindDialog from "@/workbench/RewindDialog.vue";
import ExportDialog from "@/workbench/ExportDialog.vue";
import { rewindKey } from "@/workbench/lib/rewind.js";
import SlashInfoDialog from "@/workbench/SlashInfoDialog.vue";
import ProjectSettingsDialog from "@/ssh/ProjectSettingsDialog.vue";
import { requestedSection } from "@/settings/library/libraryApi.js";
import MemoryFiles from "@/workbench/MemoryFiles.vue";
import { const_workbenchSplitCopyDiagnostics as toast } from "@/shared/lib/diagnostics.js";
import { useFileDrop } from "@/workbench/lib/fileDrop.js";
import WorkbenchRepoTrustCard from "@/workbench/WorkbenchRepoTrustCard.vue";
import { const_Ad2 } from "@/workbench/lib/shortcuts.js";
import { fileOfLink, opensInFolder, pathInside } from "@/workbench/lib/fileLinks.js";
import ProjectPauseBanner from "@/workbench/ProjectPauseBanner.vue";
import ProjectLeadRail from "@/workbench/ProjectLeadRail.vue";
import CrossSessionMessageCard from "@/workbench/CrossSessionMessageCard.vue";
import ComputerUseAccessPrompt from "@/workbench/ComputerUseAccessPrompt.vue";
import ComputerUseIndicator from "@/workbench/ComputerUseIndicator.vue";
import OrchTail from "@/workbench/OrchTail.vue";
import SessionW5Details from "@/workbench/SessionW5Details.vue";
import { useModeLimits } from "@/workbench/lib/modeLimits.js";
import WorkbenchDeniedNotice from "@/workbench/WorkbenchDeniedNotice.vue";
import { MEMORY_READER } from "@/workbench/lib/memoryRecall.js";
import { modesOfRunner } from "@/workbench/lib/runnerModes.js";
import WorkbenchOutsideWriteNotice from "@/workbench/WorkbenchOutsideWriteNotice.vue";
import SessionExpiredStatusBar from "@/workbench/SessionExpiredStatusBar.vue";
import LowBalanceNotice from "@/workbench/LowBalanceNotice.vue";
import { const_Bd, fn_Vd2, fn_al2, fn_jd } from "@/workbench/lib/splitWindow.js";

function fn_oi(arg) {
  return arg.filter(item => !fn_la(item));
}
function fn_workspaceChanged(arg) {
  const list = [];
  for (const item of arg) {
    if (!item || typeof item != 'object' || item.kind !== 'workspace.changed') continue;
    const payload = item.payload,
      value = payload && typeof payload == 'object' && Array.isArray(payload.changes) ? payload.changes : [];
    for (const item2 of value) {
      !item2 || typeof item2.path != 'string' || (item2.change === 'renamed' ? (typeof item2.oldPath == 'string' && list.push({
        path: item2.oldPath,
        type: 'deleted'
      }), list.push({
        path: item2.path,
        type: 'created'
      })) : list.push({
        path: item2.path,
        type: item2.change === 'added' ? 'created' : item2.change === 'deleted' ? 'deleted' : 'modified'
      }));
    }
  }
  return list;
}
function fn_H2(arg) {
  return fn_W2(arg) !== null;
}
const const_MP3 = Symbol('workbench-panel-components');
const const_f8 = ['purchase', 'payment_details', 'account_creation', 'captcha'];
const browserTakeoverText = 'browser.takeover.';
function fn_v8(arg) {
  const value = arg;
  if (!value || typeof value != 'object' || typeof value.key != 'string' || !value.key.startsWith(browserTakeoverText)) return null;
  const kind = value.key.slice(browserTakeoverText.length);
  if (!const_f8.includes(kind)) return null;
  const value2 = typeof value.text == 'string' ? /^([a-z0-9.-]+\.[a-z0-9-]+|localhost):\s/i.exec(value.text) : null;
  return {
    kind,
    site: value2 ? value2[1].toLowerCase() : null
  };
}
function fn_p8(arg, arg2 = null) {
  const list = [];
  for (const item of arg) {
    const value = item;
    if (!value || typeof value != 'object' || value.kind !== 'notification' || arg2 !== null && (typeof value.ts != 'string' || Date.parse(value.ts) < arg2)) continue;
    const value2 = fn_v8(value.payload);
    if (value2) {
      list.push(value2);
    }
  }
  return list;
}
function fn_m8(arg) {
  const {
      focus
    } = arg,
    value = {
      sessionId: arg.sessionId
    },
    list = [focus.commands.register('diff', () => (arg.togglePanel('diff'), true), value), focus.commands.register('browser', () => (arg.togglePanel('browser'), true), value), focus.commands.register('terminal', () => (arg.togglePanel('terminal'), true), value), focus.commands.register('closePane', () => (arg.closePanel(), true), value), focus.commands.register('sideChat', () => (arg.openSide(), true), value), focus.commands.register('permissions', () => (arg.openMenu('permission'), true), value), focus.commands.register('model', () => (arg.openMenu('model'), true), value), focus.commands.register('effort', () => (arg.openMenu('effort'), true), value), focus.commands.register('element', () => (arg.pickElement(), true), {
      ...value,
      available: arg.elementAvailable
    }), focus.commands.declare('escape'), focus.commands.declare('transcript'), focus.commands.declare('suggestion'), focus.commands.declare('find')];
  return () => {
    for (const item of list) {
      item();
    }
  };
}
const const_b8 = ['filter', 'hook', 'fsmonitor', 'textconv', 'include', 'attributes', 'other'];
const worktreesTrustPath = '/worktrees/trust';
const worktreeTrustRepoText = 'worktree.trust_repo';
function fn_Di(arg) {
  return arg && typeof arg == 'object' && !Array.isArray(arg) ? arg : null;
}
function fn_g8(arg, arg2) {
  const value = fn_Di(arg);
  if (!value || typeof value.trusted != 'boolean') return null;
  const findings = [];
  if (Array.isArray(value.findings)) for (const finding of value.findings) {
    const value2 = fn_Di(finding);
    if (!value2 || typeof value2.key != 'string' || !value2.key) continue;
    const kind = const_b8.includes(String(value2.kind)) ? value2.kind : 'other';
    findings.push({
      kind,
      key: value2.key,
      value: typeof value2.value == 'string' ? value2.value : null
    });
  }
  return {
    projectId: typeof value.projectId == 'string' ? value.projectId : arg2,
    trusted: value.trusted,
    findings
  };
}
function fn_y8(arg) {
  const map2 = new Map();
  return {
    check(arg2, arg3 = {}) {
      if (!arg3.force && map2.has(arg2)) return map2.get(arg2);
      const value = Promise.resolve().then(() => arg.query(arg2)).then(result => fn_g8(result, arg2)).catch(() => null);
      return map2.set(arg2, value), value;
    },
    async trust(projectId) {
      const value = await arg.trust(projectId);
      return value.ok && map2.set(projectId, Promise.resolve({
        projectId,
        trusted: true,
        findings: []
      })), value;
    }
  };
}
function fn_commands(arg) {
  return {
    query: arg2 => arg.get(`${worktreesTrustPath}?projectId=${encodeURIComponent(arg2)}`),
    async trust(projectId) {
      try {
        const value = await arg.post('/commands', {
          v: 1,
          commandId: arg.newId(),
          clientId: arg.clientId,
          clientKind: 'desktop',
          type: worktreeTrustRepoText,
          projectId,
          confirm: true
        });
        return value.ok ? {
          ok: true
        } : {
          ok: false,
          code: value.error?.code ?? 'INTERNAL',
          message: value.error?.message ?? ''
        };
      } catch (error) {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : String(error)
        };
      }
    }
  };
}
let const_Mi3 = null;
function fn_workbench(arg) {
  return const_Mi3 ??= fn_y8(fn_commands({
    get: arg2 => arg.api.get(arg2),
    post: async (arg2, arg3) => {
      const value = await fetch(`/api/v1/workbench${arg2}`, {
        method: 'POST',
        body: JSON.stringify(arg3),
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
        headers: {
          ...apiHeaders(true),
          Accept: 'application/json'
        }
      });
      let value2 = {};
      try {
        value2 = await value.json();
      } catch {}
      return {
        ok: value.ok && value2.ok === true,
        error: value2.error ?? null
      };
    },
    newId: () => arg.api.newCommandId(),
    clientId: 'workbench-trust'
  })), const_Mi3;
}
function fn_S8(arg, arg2) {
  const state2 = reactive({
    current: null,
    busy: false,
    error: null,
    done: false,
    dismissed: new Set()
  });
  watch(arg2, async arg3 => {
    if (state2.current = null, state2.error = null, state2.done = false, !arg3) return;
    const checkResult = await fn_workbench(arg).check(arg3);
    if (arg2() === arg3) {
      state2.current = checkResult && !checkResult.trusted ? checkResult : null;
    }
  }, {
    immediate: true
  });
  async function trust() {
    const projectId = state2.current?.projectId;
    if (!(!projectId || state2.busy)) {
      state2.busy = true;
      state2.error = null;
      try {
        const value = await fn_workbench(arg).trust(projectId);
        if (value.ok) {
          state2.done = true;
        } else {
          state2.error = value.message || value.code;
        }
      } finally {
        state2.busy = false;
      }
    }
  }
  function dismiss() {
    const projectId = state2.current?.projectId;
    if (projectId) {
      state2.dismissed = new Set([...state2.dismissed, projectId]);
    }
  }
  return {
    state: state2,
    visible: () => !!state2.current && !state2.dismissed.has(state2.current.projectId),
    trust,
    dismiss
  };
}
let const_ji3 = null;
function fn_NT() {
  return const_ji3 ??= `win-${globalThis.crypto.randomUUID()}`, const_ji3;
}
function fn_OT(arg, arg2 = {}) {
  const client = arg2.client ?? fn_taskStart({
      request: (arg3, arg4, arg5) => request(arg3, arg4, arg5),
      clientId: arg2.clientId ?? fn_NT()
    }),
    cards = ref(null),
    loading = ref(false),
    error = ref(null),
    busy = ref(new Set());
  async function refresh() {
    const value = arg();
    if (!value) {
      cards.value = null;
      return;
    }
    loading.value = true;
    try {
      cards.value = await client.cards(value);
      error.value = null;
    } catch (error2) {
      error.value = error2 instanceof Error ? error2.message : String(error2);
    } finally {
      loading.value = false;
    }
  }
  async function fn(arg3, arg4) {
    if (!busy.value.has(arg3)) {
      busy.value = new Set([...busy.value, arg3]);
      try {
        await arg4();
        error.value = null;
      } catch (error2) {
        error.value = error2 instanceof Error ? error2.message : String(error2);
      } finally {
        const set21 = new Set(busy.value);
        set21.delete(arg3);
        busy.value = set21;
        await refresh();
      }
    }
  }
  return {
    cards,
    loading,
    error,
    busy,
    taskCards: computed(() => fn_uF(cards.value?.tasks ?? [])),
    messageCards: computed(() => (cards.value?.messages ?? []).map(fn_orchMsgReportNeedsYou)),
    children: computed(() => fn_E2e(cards.value?.children ?? [])),
    inbound: computed(() => cards.value?.inbound ?? null),
    refresh,
    start: (arg3, arg4) => fn(`start:${arg3}`, () => client.start(arg3, arg4)),
    startAll: arg3 => fn(`all:${arg3}`, () => client.startAll(arg3)),
    doHere: arg3 => fn(`here:${arg3}`, () => client.doHere(arg3)),
    dismiss: arg3 => fn(`dismiss:${arg3}`, () => client.dismiss(arg3)),
    release: arg3 => fn(`release:${arg3}`, () => client.release(arg3)),
    discard: arg3 => fn(`discard:${arg3}`, () => client.discard(arg3)),
    setInbound: arg3 => {
      const value = arg();
      return value ? fn('inbound', () => client.setInbound(value, arg3)) : Promise.resolve();
    }
  };
}
const apiV1WorkbenchVoiceTranscriptionsPath = '/api/v1/workbench/voice/transcriptions';
const set16 = new Set(['VOICE_AUDIO_INVALID', 'VOICE_AUDIO_TOO_LARGE', 'VOICE_TIMEOUT', 'VOICE_CANCELLED', 'VOICE_PROVIDER_UNAVAILABLE', 'VOICE_CONSENT_REQUIRED', 'VOICE_SERVICE_FAILED', 'VOICE_LANGUAGE_UNAVAILABLE', 'VOICE_SERVICE_UNAVAILABLE']);
const set17 = new Set([404, 405, 501]);
function fn_Vi2(code) {
  const error = new Error(code);
  return error.code = code, error;
}
function fn_QT({
  fetchImpl = globalThis.fetch,
  getHeaders = () => ({})
} = {}) {
  return async ({
    audio,
    provider,
    remoteConfirmed,
    signal
  }) => {
    signal?.throwIfAborted();
    const headers = new Headers(await getHeaders());
    signal?.throwIfAborted();
    headers.set('Content-Type', 'application/json');
    let value = '';
    for (let count = 0; count < audio.length; count += 16384) {
      value += String.fromCharCode(...audio.subarray(count, count + 16384));
    }
    let body = JSON.stringify({
      provider,
      audioBase64: btoa(value),
      remoteConfirmed
    });
    value = '';
    try {
      const value2 = await fetchImpl(apiV1WorkbenchVoiceTranscriptionsPath, {
        method: 'POST',
        headers,
        body,
        signal,
        credentials: 'same-origin',
        redirect: 'error'
      });
      if (set17.has(value2.status)) throw fn_Vi2('VOICE_SERVICE_UNAVAILABLE');
      const value3 = await value2.json().catch(() => null);
      if (!value2.ok || value3?.ok !== true || typeof value3?.data?.text != 'string') {
        const code = value3?.error?.code;
        throw fn_Vi2(set16.has(code) ? code : 'VOICE_SERVICE_FAILED');
      }
      return value3.data.text;
    } finally {
      body = '';
    }
  };
}
async function fn_XT(arg) {
  const openSessionWindow = fn_jd()?.openSessionWindow;
  if (!openSessionWindow) return false;
  try {
    return fn_al2(await openSessionWindow(arg));
  } catch {
    return false;
  }
}
function fn_JT() {
  return fn_QT({
    getHeaders: () => apiHeaders(false)
  });
}
const set18 = new Set(['crossSession.message', 'task.proposal', 'session.link']);
const const_eD = /^mcp__fluxgate_sessions__/;
function fn_tD(arg) {
  const client = arg?.client;
  return typeof client?.clientId == 'string' ? client.clientId : null;
}
function fn_messageUser(arg = 200) {
  const set21 = new Set();
  return arg2 => {
    let value = false;
    for (const item of arg2) {
      const payload = item.payload ?? null;
      if (set18.has(item.kind) || item.kind === 'message.user' && /^orch(-task)?:/.test(fn_tD(item.payload) ?? '')) {
        value = true;
      } else {
        if ((item.kind === 'tool.started' || item.kind === 'tool.input') && typeof payload?.name == 'string' && const_eD.test(payload.name) && typeof payload.toolUseId == 'string') {
          set21.add(payload.toolUseId);
          if (set21.size > arg) {
            set21.delete(set21.values().next().value);
          }
        } else {
          if (item.kind === 'tool.result' && typeof payload?.toolUseId == 'string' && set21.delete(payload.toolUseId)) {
            value = true;
          }
        }
      }
    }
    return value;
  };
}
function fn_sD3(arg) {
  return arg.some(item => item.kind.startsWith('pr.'));
}
function fn_ns(arg, arg2) {
  return `${arg}:${arg2}`;
}
const const_ID3 = true;
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  models: {},
  channels: {},
  fallbackEfforts: {},
  availableModes: {},
  allowBypass: {
    type: Boolean
  },
  refreshCatalog: {
    type: [Function, null]
  },
  pluginMenuItems: {}
});
const emit = defineEmits(['openLink', 'openSettings', 'rebuild', 'openSession']);
const {
  t,
  te
} = useI18n();
const workbenchHost = useWorkbenchHost();
const {
  context,
  loadUsage
} = fn_usage(workbenchHost);
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const computerUse = useComputerUse();
const value = {
  ...fn_Sd2(),
  ...inject(const_MP3, {})
};
const value2 = fn_contextUsage({
  send: async (sessionId2, destination2) => {
    const value24 = await workbenchHost.command({
      type: 'context.request',
      sessionId: sessionId2,
      // /context and a new threshold start an engine that has ended (after a restart, say); a look at the ring does not.
      start: destination2 !== 'popover'
    });
    if (!value24.ok) throw new Error(value24.error.code);
    return {
      seq: value24.seq ?? null,
      // No engine answered: the last report it gave is all there is.
      stored: fn(sessionId2)
    };
  }
});
function fn(arg) {
  const view = computedValue.value?.view;
  return view && view.id === arg && view.context?.source === 'engine_report' ? view.context : null;
}
const state2 = reactive({});
const value3 = value2.subscribe((arg, arg2) => {
  state2[arg] = arg2;
});
const expanded = ref(false);
const compactAsked = ref(false);
const {
  showSessionExpiredDialog,
  closeSessionExpired
} = useDesktopStatus();
const map2 = new Map();
const state3 = reactive({});
const state4 = reactive({});
const hooks = {
  openLink: arg => emit('openLink', arg),
  openSettings: (arg, target) => emit('openSettings', arg, target),
  rebuild: arg => emit('rebuild', arg),
  reviewChanges: arg => transcriptViewMode.openArchiveReview(arg),
  chooseWorktreeMode: arg => transcriptViewMode.openInitRepo(arg),
  contextRequestAvailable: () => const_ID3,
  requestContext: (sessionId2, destination2, afterSeq) => value2.request({
    sessionId: sessionId2,
    destination: destination2,
    afterSeq
  }).then(result => result.context, result => {
    const value24 = fn(sessionId2);
    if (value24) return { ...value24, stale: true };
    throw result;
  }),
  openSession: arg => emit('openSession', arg),
  notify: arg => toast.success(arg),
  // The user's own message has gone out: show it, wherever he was reading.
  showLatest: () => nextTick(() => transcriptRef.value?.atEnd() || transcriptRef.value?.jumpToLatest()),
  // What the page does for a typed command (table: lib/slashCommands.js).
  slash: {
    startRename: () => transcriptViewMode.startRename(),
    resume: arg => openResume(arg),
    help: () => slashInfo.value = 'help',
    status: () => slashInfo.value = 'status',
    memory: () => openMemory(),
    tasks: () => openTasks(),
    diff: () => layoutRef.value?.openPanel('diff'),
    model: arg => pickModel(arg),
    effort: arg => pickEffort(arg),
    permissions: () => emit('openSettings', 'workbench', 'workbench-approval-rules'),
    outputStyles: () => emit('openSettings', 'workbench'),
    plugins: (_arg, name) => {
      requestedSection.value = { skills: 'skills', agents: 'agents', hooks: 'hooks', plugin: 'plugins' }[name] ?? 'mcp';
      emit('openSettings', 'wb-plugins');
    },
    account: () => emit('openSettings', 'wb-account'),
    appearance: () => emit('openSettings', 'wb-appearance')
  },
  suggestionsEnabled: () => workbenchHost.settings.value?.account?.['suggestions.enabled'] === true && workbenchHost.settings.value?.account?.['summaries.enabled'] === false
};
const state5 = shallowRef(null);
let value4 = null;
watch(() => props.sessionId, (arg, arg2) => {
  if (arg2) {
    map2.get(arg2)?.flush?.();
  }
  state5.value?.dispose?.();
  value4?.stop();
  value4 = effectScope();
  state5.value = value4.run(() => fn_compact(arg, {
    runtime: workbenchHost,
    shell: transcriptViewMode,
    t,
    te,
    hooks
  }));
  expanded.value = false;
  compactAsked.value = false;
}, {
  immediate: true
});
const computedValue = computed(() => state5.value);
function handleCompact() {
  compactAsked.value = false;
  computedValue.value.deliver('message.send', { text: '/compact', attachmentIds: [], mentions: [] });
}
// The servers of .mcp.json and their resources belong to sessions of this computer.
const isLocalSession = computed(() => !!computedValue.value?.view && !['wsl', 'ssh'].includes(computedValue.value.view.runnerKind));
const mcpProject = computed(() => isLocalSession.value ? computedValue.value.view.projectId ?? null : null);
const open = ref(false);
const error = ref(null);
const busyItemId = ref(null);
const state6 = ref(null);
let value6 = null;
const config = computed(() => computedValue.value?.view?.collabConfig ?? state6.value);
watch(() => [props.sessionId, computedValue.value?.view?.id ?? null, !!computedValue.value?.view?.collabConfig], ([arg, arg2, arg3]) => {
  !arg || !arg2 || arg3 || value6 === arg || (value6 = arg, state6.value = null, workbenchHost.api.get(`/collab/sessions/${encodeURIComponent(arg)}`).then(result => {
    if (value6 !== arg) return;
    const config2 = result?.config ?? null;
    if (config2) {
      state6.value = config2;
    }
  }).catch(() => {
    if (value6 === arg) {
      value6 = null;
    }
  }));
}, {
  immediate: true
});
// Collaboration stands above the message box only while it is on or proposed; else it is an entry of the + menu.
const collabBar = computed(() => config.value?.enabled === true || !!config.value?.recommendedCollaborator);
const composerExtensions = computed(() => config.value && !collabBar.value && !computedValue.value.archived ? [{ id: 'collab', label: t('workbenchCollab.entry.menu') }] : []);
function handleExtension(extension) {
  // Switches of plugins come the same way, with their kind.
  if (extension.id === 'collab' && !extension.kind) open.value = true;
}
function handleCollabOpen(value24) {
  open.value = value24;
  // After the dialog has given the focus back to where it was.
  if (!value24) setTimeout(() => computedValue.value.composer?.focus());
}
const collabDefaults = computed(() => workbenchHost.models.value?.collabDefaults ?? null);
const workbenchConfig = computed(() => workbenchHost.models.value?.workbenchConfig ?? null);
const sessionMarks = useSessionMarks();
const computedValue2 = computed(() => sessionMarks.mark(props.sessionId));
const computedValue3 = computed(() => computedValue2.value?.role === 'lead' || computedValue2.value?.role === 'side');
const model = ref(null);
const effort = ref(null);
watch(() => [computedValue2.value?.role ?? null, computedValue2.value?.projectId ?? computedValue.value?.view?.projectId ?? null], async ([arg, arg2]) => {
  if (arg !== 'lead' && arg !== 'side' || !arg2) {
    model.value = null;
    effort.value = null;
    return;
  }
  try {
    const value24 = await sessionMarks.client().projectDefaults(arg2),
      value25 = arg === 'lead' ? value24.lead : value24.side;
    model.value = value25.model ?? null;
    effort.value = value25.effort ?? null;
  } catch {
    model.value = null;
    effort.value = null;
  }
}, {
  immediate: true
});
const computedValue4 = computed(() => fn_hie({
  models: props.models,
  sessionModel: computedValue.value?.view?.model ?? null,
  sessionEffort: computedValue.value?.view?.effort ?? null,
  projectModel: computedValue3.value ? model.value : null,
  projectEffort: computedValue3.value ? effort.value : null,
  accountModel: workbenchHost.settings.value?.account?.['defaults.model'] ?? null,
  accountEffort: workbenchHost.settings.value?.account?.['defaults.effort'] ?? null,
  fallbackEfforts: props.fallbackEfforts
}));
async function handleSetModel(arg) {
  if ((await computedValue.value.setModel(arg)) && !computedValue3.value) {
    if (arg.model !== null) {
      workbenchHost.setSetting('defaults.model', arg.model);
    }
    if (arg.effort !== null) {
      workbenchHost.setSetting('defaults.effort', arg.effort);
    }
  }
}
async function handleSetEffort(arg) {
  if ((await computedValue.value.setEffort(arg)) && !computedValue3.value && arg.effort !== null) {
    workbenchHost.setSetting('defaults.effort', arg.effort);
  }
}
const additionalFolders = computed(() => fn_oi(computedValue.value?.view?.additionalDirectories ?? []).map((displayPath, index) => ({
  id: `${index}:${displayPath}`,
  displayPath,
  removable: false
})));
const computedValue5 = computed(() => {
  const view = computedValue.value?.view;
  return view?.noFolder || computedValue.value?.row?.noFolder ? true : view?.cwd ? fn_la(view.cwd) : false;
});
const projectFiles = fn_projects({ request: (method, path, body) => request(method, path, body), clientId: `win-${globalThis.crypto.randomUUID()}` });
provide(MEMORY_READER, async name => (await projectFiles.memoryFile(computedValue.value.view.projectId, name)).text);
const sessionModes = computed(() => modesOfRunner(workbenchHost.runnerInfo.value, computedValue.value?.view?.runnerKind, props.availableModes));
const nativeFolderPicker = computed(() => typeof window < 'u' && typeof window.studioDesktop?.workbench?.pickFolder == 'function');
const githubIssuesStatus = ref({
  available: false,
  reason: 'no_folder',
  remoteUrl: null
});
watch(() => [props.sessionId, computedValue.value?.view?.cwd ?? null, computedValue.value?.view?.id ?? null, computedValue5.value], async ([sessionId2, arg, arg2, arg3]) => {
  if (!sessionId2 || !arg2 || !arg || arg3 || computedValue.value?.view?.sshEnvironmentId) {
    githubIssuesStatus.value = {
      available: false,
      reason: 'no_folder',
      remoteUrl: null
    };
    return;
  }
  try {
    const value24 = await workbenchHost.api.githubIssuesStatus({
      sessionId: sessionId2
    });
    if (props.sessionId === sessionId2) {
      githubIssuesStatus.value = value24;
    }
  } catch {
    if (props.sessionId === sessionId2) {
      githubIssuesStatus.value = {
        available: false,
        reason: 'not_github_repo',
        remoteUrl: null
      };
    }
  }
}, {
  immediate: true
});
async function loadGithubIssues(arg) {
  return workbenchHost.api.githubIssues({
    sessionId: props.sessionId
  }, arg);
}
async function handleAddFolder(arg) {
  if (!arg.folderHandle) {
    computedValue.value.sendError = t('workbenchComposer.folderHandleRequired');
    return;
  }
  const value24 = await workbenchHost.command({
    type: 'session.add_directory',
    sessionId: props.sessionId,
    folderHandle: arg.folderHandle
  });
  if (!value24.ok) {
    computedValue.value.sendError = t('workbenchComposer.folderAddFailed', {
      reason: value24.error.message || value24.error.code
    });
  }
}
const modelLoading = computed(() => workbenchHost.modelsLoading?.value === true && workbenchHost.models.value === null && !computedValue.value?.view?.model);
provide(ELEMENT_PICKING, {
  picking: computed(() => computedValue.value.pickingElement),
  async pick(arg) {
    const value24 = computedValue.value;
    return arg && (layoutRef.value?.openPanel('browser'), await nextTick(), await new Promise(resolve => requestAnimationFrame(() => resolve()))), value24 === computedValue.value ? value24.pickElement(arg) : false;
  },
  cancel() {
    computedValue.value.cancelElementPick();
  }
});
const set21 = new Set();
let value7 = false;
function fn2() {
  const sessionId2 = props.sessionId,
    id = computedValue.value?.view?.id;
  !value7 || typeof document < 'u' && document.visibilityState === 'hidden' || sessionId2 !== id || set21.has(sessionId2) || (set21.add(sessionId2), fn_am()?.projectUnread?.shown(sessionId2)?.then(arg => {
    if (!arg.ok) {
      set21.delete(sessionId2);
    }
  }).catch(() => {
    set21.delete(sessionId2);
  }));
}
watch(() => [props.sessionId, computedValue.value?.view?.id], fn2, {
  flush: 'post'
});
function fn3() {
  set21.delete(props.sessionId);
  fn2();
}
onMounted(() => {
  value7 = true;
  nextTick(fn2);
  document.addEventListener('visibilitychange', fn3);
  window.addEventListener('focus', fn3);
});
onBeforeUnmount(() => {
  value7 = false;
  document.removeEventListener('visibilitychange', fn3);
  window.removeEventListener('focus', fn3);
});
const value8 = fn_Sd();
const value9 = fn_S8(workbenchHost, () => computedValue.value.view?.projectId ?? null);
provide(const_ad2, computed(() => computedValue.value.canFork ? computedValue.value.openFork : null));
provide(rewindKey, computed(() => computedValue.value.rewind));
provide(const_nd, arg => {
  const value24 = workbenchHost.sessions.value.find(session2 => session2.id === arg);
  return value24?.title ? value24.title : arg === props.sessionId && computedValue.value?.view?.title ? computedValue.value.view.title : null;
});
const layoutRef = shallowRef(null);
const transcriptRef = shallowRef(null);
provide(RESEND_KEY, computed(() => computedValue.value.archived || computedValue.value.running || computedValue.value.sending ? null : computedValue.value.resend));
provide(RETRY_KEY, computed(() => computedValue.value.retryState));
const slashInfo = ref(null);
const memoryOpen = ref(false);
const statusRows = computed(() => {
  const view = computedValue.value?.view,
    engine = view?.engine,
    row = (key, text) => ({
      label: t(`wbCompose.status.${key}`),
      value: text || t('wbCompose.status.unknown')
    });
  return [row('version', engine?.version), row('model', view?.model ?? computedValue4.value.model), row('effort', view?.effort ?? computedValue4.value.effort), row('mode', view?.permissionMode ? t(`workbenchPerm.permissionModes.${view.permissionMode}`) : null), row('folder', computedValue5.value ? t('workbenchChat.noFolder.environment') : view?.cwd), row('session', engine?.sessionId ?? props.sessionId), row('mcp', (engine?.mcpServers ?? []).map(server => `${server.name} (${server.status})`).join(', ') || t('wbCompose.status.none'))];
});
function openShortcuts() {
  slashInfo.value = null;
  nextTick(() => focus?.commands.dispatch({
    id: 'help'
  }));
}
function openMemory() {
  const view = computedValue.value.view;
  // Chats without a folder share one memory; it is in the settings.
  if (computedValue5.value) {
    emit('openSettings', 'wb-assistant', 'wb-chat-memory');
    return;
  }
  if (view?.projectId) {
    memoryOpen.value = true;
    return;
  }
  if (!view?.engine?.memoryFiles?.length) {
    computedValue.value.sendError = t('wbCompose.memory.noProject');
    return;
  }
  // No project, but instruction files: they are listed in the details of the session.
  if (!layoutRef.value?.focusPane('details')) layoutRef.value?.toggleDetails();
  nextTick(() => {
    const toggle = document.querySelector('[data-detail-toggle="instructions"]');
    if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
  });
}
/** An instruction file, in the editor of the files panel (a preview could not change it). */
function openMemoryFile(path) {
  memoryOpen.value = false;
  openInFiles(props.sessionId, path);
}
function initMemory() {
  memoryOpen.value = false;
  computedValue.value.sendRaw('/init');
}
function openTasks() {
  const view = computedValue.value.view;
  if (!view?.subagents.length && !view?.backgroundTasks.length) {
    toast.info(t('wbCompose.tasks.none'));
    return;
  }
  layoutRef.value?.openPanel('tasks');
}
/** `/model name`: that model when the name fits exactly one; otherwise the list opens. */
function pickModel(arg) {
  const wanted = arg.toLowerCase(),
    models = props.models ?? [],
    exact = models.filter(item => item.id?.toLowerCase() === wanted),
    close = exact.length ? exact : models.filter(item => `${item.id} ${item.label ?? ''}`.toLowerCase().includes(wanted));
  if (wanted && close.length === 1) handleSetModel({
    model: close[0].id,
    effort: null
  });else computedValue.value.composer?.openMenu?.('model');
}
/** Offered on this computer while dynamic workflows are on; the menu adds: for models with the level xhigh. */
const ultracode = computed(() => computedValue.value.view?.runnerKind === 'local-claude' && workbenchHost.settings.value?.account?.['workflows.dynamic'] !== false ? computedValue.value.view.ultracode === true : null);
function setUltracode(on) {
  return computedValue.value.simple('session.set_ultracode', { on });
}
function pickEffort(arg) {
  const wanted = arg.toLowerCase(),
    model = (props.models ?? []).find(item => item.id === computedValue4.value.model),
    levels = model?.efforts?.length ? model.efforts : props.fallbackEfforts ?? [];
  if (wanted === 'ultracode' && ultracode.value !== null && levels.some(level => (level?.id ?? level) === 'xhigh')) setUltracode(true);else if (wanted && levels.some(level => (level?.id ?? level) === wanted)) handleSetEffort({
    effort: wanted
  });else computedValue.value.composer?.openMenu?.('effort');
}
const dockEl = ref(null);
const paneEl = computed(() => dockEl.value?.closest?.('.wb-main') ?? null);
const dropping = useFileDrop(() => paneEl.value, {
  enabled: () => !computedValue.value?.archived && computedValue.value?.state.status === 'ready',
  onFiles: files => {
    computedValue.value.addFiles(files);
    computedValue.value.composer?.focus?.();
  }
});
function fn4(id) {
  const value24 = workbenchHost.sessions.value.find(session2 => session2.id === id);
  return {
    id,
    projectId: value24?.projectId ?? '',
    title: value24?.title ?? '',
    state: value24?.state ?? 'idle',
    model: null,
    effort: null,
    permissionMode: 'default',
    pendingConfig: [],
    authMode: null,
    cwd: null,
    additionalDirectories: [],
    promptAdditions: {
      enabled: false,
      version: null
    },
    engine: {
      ready: false,
      version: null,
      sessionId: null,
      slashCommands: [],
      skills: [],
      agents: [],
      pendingSuggestion: null
    },
    turnId: null,
    transcript: [],
    activity: [],
    tasks: [],
    subagents: [],
    backgroundTasks: [],
    previewServers: [],
    diff: null,
    worktreeNotice: null,
    baseRef: null,
    context: null,
    queue: [],
    pendingApprovals: [],
    lastError: null,
    lastSeq: 0,
    diagnostics: []
  };
}
const session = computed(() => {
  const view = computedValue.value.view ?? fn4(props.sessionId);
  return computedValue5.value ? {
    ...view,
    noFolder: true,
    cwd: null,
    // Not shown as a folder; the preview and the output list find the chat's files in it.
    ownFolder: view.cwd,
    additionalDirectories: fn_oi(view.additionalDirectories),
    diff: null,
    worktreeNotice: null
  } : view;
});
const changes = computed(() => {
  if (computedValue5.value) return null;
  const diff = session.value.diff;
  return diff ? {
    sessionId: session.value.id,
    files: diff.files,
    additions: diff.additions,
    deletions: diff.deletions,
    branch: diff.branch,
    status: 'ready'
  } : null;
});
const diffBadge = computed(() => {
  if (computedValue5.value) return null;
  const diff = session.value.diff;
  return diff && diff.files > 0 ? {
    additions: diff.additions,
    deletions: diff.deletions
  } : null;
});
// The plan panel is offered once there is a plan.
const hasPlan = computed(() => !!latestPlan(session.value));
const hasDocuments = computed(() => sessionDocuments(session.value).length > 0);
const availablePanels = computed(() => const_Ko.filter(panel => (panel !== 'plan' || hasPlan.value) && (panel !== 'document' || hasDocuments.value)));
// The document in the panel of each session, and the panels themselves.
const documentPaths = reactive({}), documentPanes = new Map(), droppedWriting = ref(new Set());
const documentOf = view => documentPaths[view?.id] ?? sessionDocuments(view)[0]?.path ?? null;
const writingOf = view => view?.writing && !droppedWriting.value.has(view.writing.toolUseId) ? view.writing : null;
function openDocument(path) {
  documentPaths[props.sessionId] = path;
  savePanes(props.sessionId, { document: path });
  layoutRef.value?.openPanel('document');
}
// Claude opened a document: it comes up beside the conversation, but not for a history that is only shown again.
// Once for each: the view is a new object with every event, and the user may have closed the panel since.
const newestDocument = () => computedValue.value?.view?.shownFiles?.findLast(call => call.as === 'document'), broughtUp = new Set();
const callKey = call => call && `${props.sessionId}\0${call.toolUseId ?? call.ts}`;
watch(() => callKey(newestDocument()), key => {
  const call = newestDocument();
  if (!call || broughtUp.has(key)) return;
  broughtUp.add(key);
  if (Date.now() - Date.parse(call.ts) > 15000) return;
  documentPaths[props.sessionId] = call.files[0].path;
  savePanes(props.sessionId, { document: call.files[0].path });
  layoutRef.value?.revealPanel('document');
}, { flush: 'post' });
// What the user has written in a document is on disk before Claude gets the next message.
async function deliverSaved(type, message) {
  const documents = documentPanes.get(props.sessionId), { deliver } = computedValue.value;
  if (documents) await Promise.race([documents.flush().catch(() => {}), new Promise(resolve => setTimeout(resolve, 1500))]);
  return deliver(type, message);
}
watch(() => props.sessionId, id => {
  const saved = loadPanes(id), preview = state4[id] ? null : saved?.preview;
  if (saved?.document) documentPaths[id] ??= saved.document;
  if (preview) state4[id] = { path: preview, source: 'tool' };
}, {
  immediate: true
});
function sendPlanComments(text) {
  return fn_commands2(workbenchHost, session.value.turnId ? 'queue.add' : 'message.send', { sessionId: props.sessionId, text });
}
const environmentName = computed(() => computedValue5.value ? t('workbenchChat.noFolder.environment') : workbenchHost.projects.value.find(project => project.id === session.value.projectId)?.title || null);
const retainSessionIds = computed(() => workbenchHost.sessions.value.filter(session2 => !session2.archivedAt && session2.state !== 'archived').map(item => item.id));
const fn5 = arg => arg?.state === 'archived' || !!workbenchHost.sessions.value.find(session2 => session2.id === arg?.id)?.archivedAt;
function fn6(arg, arg2) {
  const value24 = arg2;
  if (value24 && typeof value24.canClose == 'function') {
    map2.set(arg, value24);
  } else {
    map2.delete(arg);
  }
}
async function canRelease(arg, arg2, arg3) {
  if (arg2.includes('document')) await documentPanes.get(arg)?.canClose();
  if (!arg2.includes('files')) return true;
  const value24 = map2.get(arg);
  return value24 ? value24.canClose() : true;
}
function handleRelease({
  sessionId: sessionId2,
  panels,
  reason
}) {
  if (panels.includes('files')) {
    map2.delete(sessionId2);
  }
  if (reason === 'removed' && computerUse.available) {
    computerUse.closeSession(sessionId2);
  }
}
function openPath(path) {
  const sessionId2 = props.sessionId;
  const written = computedValue.value?.view?.sshEnvironmentId ? null : documentAt(computedValue.value?.view, path);
  if (written) return openDocument(written.path);
  const openIn = globalThis.window?.studioDesktop?.workbench?.openIn;
  if (typeof openIn == 'function' && !computedValue.value?.view?.sshEnvironmentId && opensInFolder(path)) {
    // The desktop side refuses files outside the session's folders; the files panel then says why.
    openIn({ action: 'reveal', sessionId: sessionId2, path }).catch(() => null).then(result => {
      if (!result?.ok) openInFiles(sessionId2, path);
    });
    return;
  }
  if (computedValue.value?.view?.sshEnvironmentId && (path = fn_ed2(path, computedValue.value.view.cwd)), fn_H2(path)) {
    state4[sessionId2] = {
      path,
      source: 'tool'
    };
    savePanes(sessionId2, { preview: path });
    layoutRef.value?.openPanel('preview');
    return;
  }
  openInFiles(sessionId2, path);
}
// Sent files: whether they are still there, in whichever folder of the session, and their folder.
const canReveal = typeof globalThis.window?.studioDesktop?.workbench?.openIn == 'function';
async function revealFile(path) {
  return !!(await globalThis.window.studioDesktop.workbench.openIn({ action: 'reveal', sessionId: props.sessionId, path }).catch(() => null))?.ok;
}
// An Office file in its own program, only from its card (open-in.ts lets nothing else through).
async function launchFile(path) {
  return globalThis.window.studioDesktop.workbench.openIn({ action: 'launch', sessionId: props.sessionId, path }).catch(() => null);
}
async function fileExists(path) {
  const query = `sessionId=${encodeURIComponent(props.sessionId)}`, { roots } = await request('GET', `/workbench/files/roots?${query}`);
  const root = roots.find(item => pathInside(item.path, path));
  return root ? (await request('GET', `/workbench/files/probe?${query}&root=${encodeURIComponent(root.id)}&path=${encodeURIComponent(pathInside(root.path, path))}`)).exists : null;
}
function openInFiles(sessionId2, path) {
  if (sessionId2 !== props.sessionId) return;
  const value24 = map2.get(sessionId2);
  layoutRef.value?.openPanel('files');
  if (value24) {
    value24.openPath(path);
  } else {
    state3[sessionId2] = path;
  }
}
provide(const_sd, openPath);
const fileMenuRef = ref(null);
provide(const_td, arg => {
  fileMenuRef.value?.open(arg);
});
function fn7(arg, arg2) {
  arg !== props.sessionId || arg2.target.kind !== 'file' || fileMenuRef.value?.open({
    path: arg2.target.path,
    source: 'files',
    x: arg2.x,
    y: arg2.y,
    directory: arg2.entryType === 'dir'
  });
}
function fn8(arg) {
  if (arg === props.sessionId) {
    layoutRef.value?.openPanel('files');
  }
}
function locate(arg) {
  transcriptRef.value?.locate(arg);
}
// The cards on top of the conversation make room for it.
const talking = computed(() => !!computedValue.value.view?.transcript.length || items.value.length > 0);
const openAgentId = ref(null);
provide(SUBAGENTS, {
  byToolUseId: computed(() => new Map((computedValue.value.view?.subagents ?? []).filter(item => item.toolUseId).map(item => [item.toolUseId, item]))),
  canOpen: toolUseId => !!toolUseId && !!computedValue.value.view?.transcript.some(item => item.type === 'tool' && item.id === toolUseId),
  open: toolUseId => {
    openAgentId.value = toolUseId;
  }
});
watch(() => props.sessionId, () => {
  openAgentId.value = null;
});
provide(RUN_IN_BACKGROUND, {
  canMove: item => {
    const view = computedValue.value.view;
    if (view?.runnerKind !== 'local-claude' || item.status !== 'running' || item.parentToolUseId || item.input?.run_in_background === true) return false;
    return item.name === 'Agent' || item.name === 'Task' ? view.subagents.some(agent => agent.toolUseId === item.id && agent.status === 'running' && !agent.background) : ['Bash', 'PowerShell'].includes(item.name);
  },
  move: async item => {
    const result = await workbenchHost.command({
      type: 'task.background',
      sessionId: props.sessionId,
      toolUseId: item.id
    });
    if (!result.ok) computedValue.value.sendError = computedValue.value.errorText(result.error);else if (!result.moved && computedValue.value.view?.transcript.some(entry => entry.id === item.id && entry.status === 'running')) toast.info(t('workbenchMsg.background.failed'));
  }
});
// A message found by the search: shown once this session's transcript has it.
watch(() => {
  const wanted = sessionJumps.message;
  return wanted?.sessionId === props.sessionId && computedValue.value.view?.transcript.some(item => item.id === wanted.id) ? wanted : null;
}, wanted => {
  if (!wanted) return;
  sessionJumps.message = null;
  // After the transcript has laid itself out and pinned itself to its end.
  setTimeout(() => {
    // What was kept of the session may still have had it; the events since then can have removed it.
    if (computedValue.value.view?.transcript.some(item => item.id === wanted.id)) transcriptRef.value?.locate(wanted.id);else toast.info(t('workbenchSession.messageGone'));
  }, 300);
}, { immediate: true, flush: 'post' });
// Cleared or rewound since the search: say so instead of waiting for it. The rest of the events gets a moment to arrive.
watch(() => computedValue.value.state.status === 'ready' && sessionJumps.message?.sessionId === props.sessionId ? sessionJumps.message : null, (wanted, _old, onCleanup) => {
  if (!wanted) return;
  const timer = setTimeout(() => {
    if (sessionJumps.message !== wanted) return;
    sessionJumps.message = null;
    toast.info(t('workbenchSession.messageGone'));
  }, 1000);
  onCleanup(() => clearTimeout(timer));
}, { immediate: true });
watch(() => computedValue.value.contextCards.length, (arg, arg2) => {
  if (arg > (arg2 ?? 0)) {
    nextTick(() => transcriptRef.value?.jumpToLatest());
  }
});
function handleClose() {
  layoutRef.value?.closeActivePanel();
}
const value10 = Date.now();
const value11 = workbenchHost.onEvents((arg, arg2) => {
  value2.handleEvents(arg, arg2);
  value8.handleEvents(arg, arg2);
  for (const item of fn_p8(arg2, value10 - 60000)) {
    computerUse.showTakeover(arg, item);
  }
  if (arg2.some(item => item.kind === 'tool.result')) documentPanes.get(arg)?.look();
  const value24 = fn_workspaceChanged(arg2);
  if (value24.length) {
    map2.get(arg)?.notifyWorkspaceChanged(value24);
  }
});
function handleRequestContext(arg) {
  if (arg.destination === 'transcript') {
    computedValue.value.showContext();
    return;
  }
  value2.request({
    sessionId: arg.sessionId,
    destination: arg.destination,
    afterSeq: computedValue.value.view?.lastSeq ?? 0
  }).catch(() => {});
}
function handleOpenContext(arg) {
  if (arg === props.sessionId) {
    expanded.value = true;
  }
}
const set22 = ref(new Set());
const computedValue6 = computed(() => {
  if (computedValue5.value) return null;
  const worktreeNotice = computedValue.value.view?.worktreeNotice;
  return worktreeNotice && !set22.value.has(props.sessionId) && !computedValue.value.archived ? worktreeNotice : null;
});
function handleClick() {
  set22.value = new Set([...set22.value, props.sessionId]);
}
const state7 = ref(null);
const state8 = ref(false);
const busy = ref(false);
watch(() => [computedValue6.value, computedValue.value.view?.projectId], ([arg, projectId]) => {
  if (arg !== 'not_git_repository' || !projectId) {
    state7.value = null;
    return;
  }
  if (state7.value?.projectId !== projectId) {
    workbenchHost.api.folderProbe({
      projectId
    }).then(result => {
      if (computedValue.value.view?.projectId === projectId) {
        state7.value = {
          projectId,
          container: result.container,
          repos: result.repos,
          truncated: result.truncated
        };
      }
    }).catch(() => {});
  }
}, {
  immediate: true
});
const computedValue7 = computed(() => computedValue6.value === 'not_git_repository' && state7.value?.projectId === computedValue.value.view?.projectId && state7.value?.container === true);
async function handleSelect(childDir) {
  const projectId = computedValue.value.view?.projectId;
  if (!(!projectId || busy.value)) {
    busy.value = true;
    try {
      const value24 = await workbenchHost.command({
          type: 'project.create',
          parentProjectId: projectId,
          childDir
        }),
        projectId2 = value24.ok && 'projectId' in value24 ? String(value24.projectId) : null;
      if (!projectId2) return;
      const value25 = await workbenchHost.command({
          type: 'session.create',
          projectId: projectId2
        }),
        value26 = value25.ok && 'sessionId' in value25 ? String(value25.sessionId) : null;
      state8.value = false;
      if (value26) {
        emit('openSession', value26);
      }
    } finally {
      busy.value = false;
    }
  }
}
function fn9(composer) {
  computedValue.value.composer = composer;
}
async function closeSideCard() {
  // The card goes at once; the keyboard does not wait for the engine of the side question to end.
  const closed = computedValue.value.closeSide();
  await nextTick();
  const next = document.querySelector('[data-pane-card] button');
  if (next) next.focus(); else computedValue.value.composer?.focus();
  await closed;
}
// Its button goes with the loop.
async function endLoop() {
  const session = computedValue.value;
  if (await session.stopLoop()) session.composer?.focus();
}
// A link to a file of this session opens like any of its files.
function openFileLink(arg, relative = true) {
  const file = fileOfLink(arg);
  if (!file) return false;
  if (relative || !file.relative) openPath(file.path);
  return true;
}
function handleCardLink(arg) {
  if (!openFileLink(arg)) emit('openLink', arg);
}
// The side sessions have folders of their own: only a full path is sure to mean the same file here.
function handleRailLink(arg) {
  if (!openFileLink(arg, false)) handleOpenLink(arg);
}
function handleOpenLink(arg, arg2) {
  const value24 = fn_x2e(arg);
  if (value24) {
    handleOpenSession(value24);
    return;
  }
  if (openFileLink(arg)) return;
  computerUse.openLink(props.sessionId, arg, arg2);
}
const computedValue8 = computed(() => fn_Qxe2(computedValue2.value));
const railRef = shallowRef(null);
const railBanner = ref(false);
const busy2 = ref(false);
let value12 = null;
let set23 = new Set();
async function fn10(arg) {
  await nextTick();
  layoutRef.value?.showAside();
  if (!railRef.value?.activeSideId?.()) {
    railRef.value?.openSide(arg);
  }
}
async function fn11(arg, arg2 = false) {
  if (await sessionMarks.load(arg, arg2 ? {
    fresh: true
  } : undefined), props.sessionId !== arg) return;
  const value24 = sessionMarks.sideIds(arg);
  if (value12 !== arg) {
    value12 = arg;
    set23 = new Set(value24);
    const value26 = sessionMarks.peekPendingSide(arg);
    if (value26 && set23.has(value26)) {
      sessionMarks.consumePendingSide(arg);
      fn10(value26);
    }
    return;
  }
  const value25 = value24.filter(item => !set23.has(item));
  for (const item of value24) {
    set23.add(item);
  }
  if (value25.length > 0) {
    workbenchHost.refreshLists().catch(() => {});
    fn10(value25[0]);
  }
}
function handleNewSide(arg) {
  layoutRef.value?.showAside();
  const value24 = arg.filter(item => !set23.has(item));
  for (const item of arg) {
    set23.add(item);
  }
  if (arg.length > 0 && !railRef.value?.activeSideId?.()) {
    railRef.value?.openSide(value24[0] ?? arg[0]);
  }
  workbenchHost.refreshLists().catch(() => {});
}
const value13 = fn_Jxe2(() => {
  fn11(props.sessionId);
}, 2000);
watch(() => props.sessionId, arg => {
  value12 = null;
  set23 = new Set();
  fn11(arg);
}, {
  immediate: true
});
watch(() => computedValue.value.view?.lastSeq ?? 0, (arg, arg2) => {
  if (arg !== arg2 && arg2 !== undefined) {
    value13();
  }
});
const anchoredToast = useAnchoredToast();
let count = 0;
async function handleOpenSession(id) {
  const value24 = ++count,
    sessionId2 = props.sessionId,
    activeElement = document.activeElement;
  try {
    const value25 = await workbenchHost.api.sessions(false);
    if (value24 !== count || sessionId2 !== props.sessionId) return;
    if (!value25.some(item => item.id === id && !item.archivedAt && item.state !== 'archived')) {
      anchoredToast.show(activeElement ?? document.body, t('workbench.orch.msg.unavailable'));
      return;
    }
    transcriptViewMode.revealSession.value = {
      id
    };
    emit('openSession', id);
  } catch {
    if (value24 === count && sessionId2 === props.sessionId) {
      anchoredToast.show(activeElement ?? document.body, t('workbench.orch.msg.loadFailed'));
    }
  }
}
function fn12() {
  const value24 = sessionMarks.peekPendingSide(props.sessionId);
  !value24 || !railRef.value || railRef.value.openSide(value24) && (sessionMarks.consumePendingSide(props.sessionId), layoutRef.value?.showAside());
}
watch([() => props.sessionId, () => sessionMarks.peekPendingSide(props.sessionId), () => computedValue2.value?.sideCount ?? 0, () => railRef.value], () => {
  nextTick(fn12);
}, {
  immediate: true
});
const value14 = inject(const_Bd, null);
async function fn13(arg, arg2) {
  if (value14) {
    value14(arg, arg2);
    return;
  }
  arg2 === 'window' && (await fn_XT(arg)) || emit('openSession', arg);
}
function handleArchive(arg) {
  const value24 = workbenchHost.sessions.value.find(session2 => session2.id === arg);
  if (value24) {
    transcriptViewMode.archive(value24);
  }
}
async function handleResume() {
  const projectId = computedValue2.value?.projectId;
  if (!(!projectId || busy2.value)) {
    busy2.value = true;
    try {
      await sessionMarks.client().projectCommand(projectId, 'project.resume');
      await sessionMarks.projectChanged(projectId);
    } catch {} finally {
      busy2.value = false;
    }
  }
}
function handleProjectChanged() {
  sessionMarks.projectChanged(computedValue2.value?.projectId ?? null);
  workbenchHost.refreshLists().catch(() => {});
}
const state9 = ref(null);
function handleOpenOutput(arg) {
  if (arg.sessionId === props.sessionId) {
    openPath(arg.path);
    return;
  }
  state9.value = {
    sessionId: arg.sessionId,
    path: arg.path
  };
  emit('openSession', arg.sessionId);
}
watch(() => props.sessionId, arg => {
  const value24 = state9.value;
  if (!value24 || value24.sessionId !== arg) return;
  state9.value = null;
  const path = value24.path;
  nextTick(() => openPath(path));
});
const orch = fn_OT(() => props.sessionId);
const value15 = fn_messageUser();
const value16 = fn_Jxe2(() => {
  orch.refresh();
}, 800);
const state10 = ref({});
let value17 = null;
function fn14() {
  if (value17) {
    clearTimeout(value17);
    value17 = null;
  }
}
function fn15(arg) {
  if (!arg.length) return;
  const value24 = {
    ...state10.value
  };
  for (const item of arg) {
    value24[item.id] = item;
  }
  state10.value = value24;
}
watch(() => props.sessionId, () => {
  fn14();
  state10.value = {};
  orch.refresh();
}, {
  immediate: true
});
const computedValue9 = computed(() => {
  const map3 = new Map();
  for (const item of Object.values(state10.value)) {
    map3.set(item.id, item);
  }
  for (const message of orch.cards.value?.messages ?? []) {
    const value24 = map3.get(message.id);
    map3.set(message.id, value24?.deliveredMessageId && !message.deliveredMessageId ? value24 : message);
  }
  const map4 = new Map(workbenchHost.sessions.value.map(session2 => [session2.id, session2.title]));
  return [...map3.values()].map(item => ({
    ...item,
    fromTitle: map4.get(item.fromSessionId) || item.fromTitle,
    toTitle: map4.get(item.toSessionId) || item.toTitle
  }));
});
const computedValue10 = computed(() => fn_P2e(computedValue9.value));
const computedValue11 = computed(() => {
  const map3 = new Map();
  for (const message of computedValue10.value.messages) {
    if (message.direction === 'inbound' && message.deliveredMessageId) {
      map3.set(message.deliveredMessageId, fn_orchMsgReportNeedsYou(message));
    }
  }
  return map3;
});
const state11 = ref('');
const state12 = ref(false);
const state13 = ref(null);
watch(() => props.sessionId, () => {
  state11.value = '';
  state12.value = false;
});
const computedValue12 = computed(() => {
  const map3 = new Map();
  for (const item of computedValue.value.view?.transcript ?? []) {
    if (item.type !== 'notice' || !item.key) continue;
    if (item.key === 'wsl_endpoint_host_address') {
      map3.set(item.id, {
        i18nKey: 'wbWave6.wslEndpoint',
        params: {},
        level: item.level,
        action: null,
        notAStop: true
      });
      continue;
    }
    const value24 = fn_U2e({
      ...item,
      key: item.key
    }, state11.value || t('wbWave6.remoteMachine'));
    if (value24) {
      map3.set(item.id, value24);
    }
  }
  return map3;
});
async function fn16(messageId) {
  if (!state13.value) {
    state13.value = messageId;
    state12.value = false;
    try {
      const type = 'message.retry_held';
      if (fn_tF(type)) {
        if (!(await workbenchHost.command({
          type,
          sessionId: props.sessionId,
          messageId
        })).ok) {
          state12.value = true;
        }
      } else {
        await const_ce.retryHeld(props.sessionId, messageId);
      }
    } catch {
      state12.value = true;
    } finally {
      state13.value = null;
    }
  }
}
const state14 = reactive({});
function handleOpenDiff(arg) {
  state14[props.sessionId] = arg?.currentFinding ?? null;
  layoutRef.value?.openPanel('diff');
}
const inline = computed(() => new Set(computedValue11.value.keys()));
const computedValue13 = computed(() => {
  const value24 = orch.cards.value ? {
    ...orch.cards.value,
    messages: computedValue10.value.messages
  } : computedValue9.value.length ? {
    messages: computedValue10.value.messages,
    tasks: []
  } : null;
  return fn_R2e(value24, inline.value).map(data => ({
    key: data.key,
    createdAt: data.at,
    data
  }));
});
const workbenchToolsApi = createWorkbenchToolsApi(workbenchHost.api, '');
const pending = ref(false);
async function fn17(type, arg) {
  if (!(pending.value || computedValue.value.archived)) {
    pending.value = true;
    try {
      await workbenchHost.command({
        type,
        sessionId: props.sessionId,
        ...arg
      });
    } finally {
      pending.value = false;
    }
  }
}
async function openServer(arg) {
  layoutRef.value?.openPanel('browser');
  await computerUse.open(props.sessionId, arg, {
    reuse: true
  });
}
// The websites Claude opened: which of them the browser panel still has.
const tabsKnown = ref(null);
watch(() => [props.sessionId, !!computedValue.value.view?.openedPages?.length], async ([sessionId2, any]) => {
  if (any && computerUse.available && tabsKnown.value !== sessionId2 && (await computerUse.refresh(sessionId2)).ok) tabsKnown.value = sessionId2;
}, {
  immediate: true
});
const pageState = page => tabsKnown.value !== props.sessionId ? null : tabOfPage(computerUse.view(props.sessionId).tabs, page.url) ? 'open' : 'closed';
async function showPage(page) {
  const tab = tabOfPage(computerUse.view(props.sessionId).tabs, page.url);
  layoutRef.value?.openPanel('browser');
  if (tab && (await computerUse.tab('activate', props.sessionId, tab.tabId)).ok) return { ok: true };
  return computerUse.open(props.sessionId, page.url);
}
async function stopServer(arg) {
  await workbenchToolsApi.stop(props.sessionId, arg);
}
async function fetchLogs(arg) {
  return workbenchToolsApi.logs(props.sessionId, arg, 30);
}
const anchoredEntries = computed(() => {
  const view = computedValue.value.view,
    transcript = view?.transcript ?? [],
    createdAt = transcript[transcript.length - 1]?.ts ?? '1970-01-01T00:00:00.000Z',
    map3 = new Map();
  for (const item of transcript) {
    if (item.type === 'tool') {
      map3.set(item.id, item.ts);
    }
  }
  const value24 = computedValue13.value.map(item => ({
    key: item.key,
    createdAt: item.createdAt,
    data: {
      kind: 'orch',
      entry: item.data
    }
  }));
  for (const task of view?.offeredTasks ?? []) {
    if (task.status === 'dismissed') continue;
    const createdAt2 = view?.offeredTaskTimes?.[task.taskId] ?? createdAt;
    value24.push({
      key: `offered:${task.taskId}`,
      createdAt: createdAt2,
      data: {
        kind: 'offered_task',
        task
      }
    });
  }
  const taskLists = view?.taskLists ?? [];
  if (taskLists.length > 0) for (const snapshot of taskLists) {
    if (!snapshot.items.length) continue;
    const createdAt2 = (snapshot.toolUseId ? map3.get(snapshot.toolUseId) : undefined) ?? snapshot.createdAt;
    value24.push({
      key: `tasks:${snapshot.id}:${snapshot.createdAt}`,
      createdAt: createdAt2,
      data: {
        kind: 'task_list',
        snapshot
      }
    });
  } else {
    if (view?.tasks?.length) {
      value24.push({
        key: 'tasks:latest',
        createdAt,
        data: {
          kind: 'task_list',
          snapshot: {
            id: 'latest',
            turnId: null,
            toolUseId: null,
            items: view.tasks,
            createdAt,
            updatedAt: createdAt,
            turnBoundary: 0
          }
        }
      });
    }
  }
  for (const server of view?.previewServers ?? []) {
    if (!server.toolUseId && server.source !== 'engine') continue;
    const createdAt2 = (server.toolUseId ? map3.get(server.toolUseId) : undefined) ?? server.startedAt ?? server.updatedAt ?? createdAt;
    value24.push({
      key: `preview:${server.serverId}:${server.toolUseId ?? 'engine'}`,
      createdAt: createdAt2,
      data: {
        kind: 'preview_server',
        server
      }
    });
  }
  value24.push(...pageCardEntries(view), ...shownFileEntries(view));
  for (const call of view?.collabCalls ?? []) {
    const createdAt2 = (call.toolUseId ? map3.get(call.toolUseId) : undefined) ?? call.createdAt ?? call.startedAt ?? createdAt;
    value24.push({
      key: `collab_call:${call.id}`,
      createdAt: createdAt2,
      toolUseId: call.toolUseId ?? null,
      inlineByTime: true,
      data: {
        kind: 'collab_call',
        call
      }
    });
  }
  for (const report of view?.collabDecisions ?? []) {
    const createdAt2 = (report.toolUseId ? map3.get(report.toolUseId) : undefined) ?? report.createdAt ?? createdAt;
    value24.push({
      key: `collab_decision:${report.id}`,
      createdAt: createdAt2,
      toolUseId: report.toolUseId ?? null,
      inlineByTime: true,
      data: {
        kind: 'collab_decision',
        report
      }
    });
  }
  return value24;
});
const expiredPermissionIds = computed(() => {
  const set24 = new Set();
  for (const item of computedValue.value.view?.transcript ?? []) {
    if (item.type === 'permission' && computedValue.value.expired(item)) {
      set24.add(item.id);
    }
  }
  return set24;
});
const items = computed(() => computedValue.value.archived ? [] : fn_ao(computedValue.value.view?.transcript, expiredPermissionIds.value));
const attentionRequired = computed(() => computedValue.value.archived ? false : items.value.length > 0 ? true : (computedValue.value.view?.transcript ?? []).some(item => item.type === 'permission' && item.status === 'pending' && !expiredPermissionIds.value.has(item.id)));
// What the pixel pet beside the chat box reacts to.
const pet = computed(() => {
  const { view, running, sending, archived, sendError } = computedValue.value;
  if (!view) return { sessionKey: props.sessionId, status: null };
  const { turnId, endedAt, status } = lastTurnOutcome(view);
  return {
    sessionKey: props.sessionId,
    turnId,
    endedAt,
    status: archived ? 'idle' : attentionRequired.value || view.state === 'waiting_approval' ? 'needs_you' : running || sending ? 'running' : sendError ? 'error' : status
  };
});
const computedValue14 = computed(() => {
  const taskLists = computedValue.value.view?.taskLists ?? [],
    value24 = taskLists[taskLists.length - 1];
  return value24 ? `${value24.id}:${value24.createdAt}` : 'latest';
});
function fn18(arg) {
  return !computedValue.value.running || attentionRequired.value ? false : (arg.id === 'latest' ? 'latest' : `${arg.id}:${arg.createdAt}`) === computedValue14.value;
}
const computedValue15 = computed(() => fn_Xr(computedValue.value.view, expiredPermissionIds.value));
const state15 = ref(null);
const loading = ref(false);
const value18 = computed(() => {
  const activeDecision = computedValue15.value.activeDecision;
  return activeDecision ? `${props.sessionId}|${activeDecision.question}|${activeDecision.actions.join('|')}` : null;
});
watch(value18, (arg, arg2) => {
  if (arg !== arg2) {
    state15.value = null;
  }
});
const computedValue16 = computed(() => {
  const activeDecision = computedValue15.value.activeDecision;
  return !activeDecision || !value18.value || state15.value === value18.value ? null : activeDecision;
});
const modeLimits = useModeLimits(() => props.models, () => computedValue.value.view?.model ?? null);
const composerHasDraft = computed(() => computedValue.value.draft.text.trim().length > 0 || computedValue.value.draft.attachments.length > 0 || (computedValue.value.elementRefs?.length ?? 0) > 0);
// Beside another session only the one in use has its buttons in the top row; the focus itself is not reactive.
const focusChanges = ref(0);
onBeforeUnmount(inject(const_Ad2, null)?.subscribe(() => focusChanges.value++) ?? (() => {}));
const enableGlobalShortcut = computed(() => {
  void focusChanges.value;
  const activeSessionId = focus?.snapshot().activeSessionId;
  return !activeSessionId || activeSessionId === props.sessionId;
});
async function handleChoose(text) {
  if (!(loading.value || computedValue.value.archived)) {
    loading.value = true;
    try {
      await workbenchHost.command({
        type: 'message.send',
        sessionId: props.sessionId,
        text
      });
    } finally {
      loading.value = false;
    }
  }
}
function handleDismiss() {
  if (value18.value) {
    state15.value = value18.value;
  }
}
const detailsRef = shallowRef(null);
// A page that Claude opened is shown beside the conversation; pages opened long ago (a replayed history) are not.
const openingPages = new Set();
function showOpenedPage(events) {
  for (const event of events) {
    const { toolUseId, name, input, isError } = event.payload ?? {};
    if (event.kind === 'tool.input' && (/^mcp__fluxgate_preview__preview_(navigate|start)$/.test(name) || name === 'mcp__fluxgate_preview__preview_tabs' && input?.op === 'new')) {
      openingPages.add(toolUseId);
    } else if (event.kind === 'tool.result' && openingPages.delete(toolUseId) && !isError && Date.now() - Date.parse(event.ts) < 15000) {
      layoutRef.value?.revealPanel('browser');
    }
  }
}
// Already while the page loads: the panel comes up when a tab goes to another page during such a call.
watch(() => computerUse.view(props.sessionId).tabs.filter(tab => tab.loading && /^https?:/.test(tab.url)).map(tab => `${tab.tabId} ${tab.url}`), (now, before) => {
  if (openingPages.size && now.some(tab => !before.includes(tab))) {
    openingPages.clear();
    layoutRef.value?.revealPanel('browser');
  }
});
const value19 = workbenchHost.onEvents((arg, arg2) => {
  if (arg !== props.sessionId) return;
  showOpenedPage(arg2);
  const value24 = arg2,
    {
      messages,
      sawOrchUser
    } = fn_crossSessionMessage(value24, props.sessionId);
  fn15(messages);
  if (messages.length > 0) {
    fn14();
    orch.refresh();
    fn11(props.sessionId, true);
  } else {
    if (value15(value24)) {
      value16();
      if (sawOrchUser && !value17) {
        value17 = setTimeout(() => {
          value17 = null;
          orch.refresh();
        }, 400);
      }
    }
  }
  if (value24.some(item => item.kind === 'session.link' || item.kind === 'task.proposal' || item.kind === 'session.role_changed' || item.kind === 'session.resolved' || item.kind === 'session.reopened')) {
    fn11(props.sessionId, true);
    railRef.value?.refresh?.();
  }
  if (fn_sD3(value24)) {
    detailsRef.value?.refreshPr();
  }
});
const value20 = fn_JT();
const computedValue17 = computed(() => workbenchHost.settings.value?.machine ?? {});
const computedValue18 = computed(() => computedValue17.value['voice.provider'] === 'windows_offline' ? 'windows_offline' : 'fluxgate_gateway');
const computedValue19 = computed(() => computedValue17.value['voice.enabled'] === true);
const computedValue20 = computed(() => computedValue17.value['computerUse.enabled'] === true);
const value21 = fn_Vd2();
const state16 = reactive({});
const value22 = value21?.subscribe?.((arg, arg2, arg3) => {
  state16[fn_ns(arg, arg2)] = arg3;
}) ?? (() => {});
watch(() => props.sessionId, async arg => {
  if (value21?.list) try {
    for (const item of await value21.list(arg)) {
      state16[fn_ns(arg, item)] = true;
    }
  } catch {}
}, {
  immediate: true
});
const state17 = ref(null);
async function fn19(arg, arg2) {
  if (!value21) return;
  state17.value = null;
  state16[fn_ns(arg, arg2)] = true;
  let value24 = false;
  try {
    value24 = await value21.open(arg, arg2);
  } catch {
    value24 = false;
  }
  if (!value24) {
    state16[fn_ns(arg, arg2)] = false;
    state17.value = fn_ns(arg, arg2);
  }
}
async function fn20(arg, arg2) {
  if (!value21) return;
  let value24 = false;
  try {
    value24 = await value21.dock(arg, arg2);
  } catch {
    value24 = false;
  }
  if (value24) {
    state16[fn_ns(arg, arg2)] = false;
  }
}
const fn21 = (arg, arg2) => state16[fn_ns(arg, arg2)] === true;
const value23 = computerUse.onSignal(arg => {
  if (arg.type === 'reveal' && arg.sessionId === props.sessionId) {
    layoutRef.value?.openPanel('browser');
  }
  if (arg.type === 'shortcut' && arg.action === 'pick-element' && arg.sessionId === props.sessionId && elementAvailable() === true) {
    computedValue.value.pickElement();
  }
});
function elementAvailable() {
  return computerUse.available ? computerUse.store.settings.enabled === false ? t('workbench.browser.disabled.title') : true : t('workbenchW3.element.unavailable');
}
const focus = inject(const_Ad2, null);
const state18 = reactive({});
function handleLayoutChange({
  sessionId: sessionId2,
  layout
}) {
  state18[sessionId2] = {
    active: layout.active,
    opened: [...layout.opened]
  };
  if (sessionId2 === props.sessionId) {
    focus?.focusPane(layout.active && layout.opened.includes(layout.active) ? `${sessionId2}:${layout.active}` : null);
  }
}
function togglePanel(arg) {
  if (layoutRef.value?.inUse(arg)) {
    layoutRef.value.closeActivePanel();
  } else {
    layoutRef.value?.openPanel(arg);
  }
}
function minimizeSide() {
  computedValue.value.side.minimized = true;
  computedValue.value.composer?.focus?.();
}
/** The line on the card of a minimised side chat. */
function readSide() {
  const { side, sideView } = computedValue.value;
  if (side.error) return side.error;
  if (side.busy || sideView?.state === 'running') return t('workbenchSide.sideRunning');
  return sideView?.messages.findLast(message => message.role === 'assistant')?.text.trim().split('\n')[0] || sideView?.title || t('workbenchSide.sideIdle');
}
let withdrawOpener = () => {};
watch(enableGlobalShortcut, inUse => {
  withdrawOpener();
  withdrawOpener = inUse ? offerPanelOpener(togglePanel) : () => {};
}, {
  immediate: true
});
onBeforeUnmount(() => withdrawOpener());
let fn22 = () => {};
watch(() => props.sessionId, sessionId2 => {
  fn22();
  fn22 = focus ? fn_m8({
    focus,
    sessionId: sessionId2,
    togglePanel,
    closePanel: () => {
      layoutRef.value?.closeActivePanel();
    },
    openSide: () => computedValue.value.openSide(),
    openMenu: arg => computedValue.value.composer?.openMenu?.(arg),
    pickElement: () => {
      computedValue.value.pickElement();
    },
    elementAvailable
  }) : () => {};
}, {
  immediate: true
});
// Ctrl+F: the find bar of this conversation. Editors and terminals have their own.
const findOpen = ref(false);
const findBarRef = shallowRef(null);
watch(() => props.sessionId, () => {
  findOpen.value = false;
});
async function openFind() {
  const text = String(document.getSelection() ?? '').trim();
  findOpen.value = true;
  await nextTick();
  findBarRef.value?.focus(text && text.length <= 100 && !text.includes('\n') ? text : '');
}
function closeFind() {
  findOpen.value = false;
  computedValue.value.composer?.focus?.();
}
function handleFindKey(arg, modal) {
  if (modal || arg.target?.closest?.('[data-file-editor="true"], .cm-editor, .xterm')) return false;
  const key = arg.key.toLowerCase(),
    command = /Mac/i.test(navigator.platform) ? arg.metaKey && !arg.ctrlKey : arg.ctrlKey && !arg.metaKey;
  if (key === 'f' && command && !arg.shiftKey && !arg.altKey) {
    if (!transcriptRef.value) return false;
    openFind();
  } else if (findOpen.value && (key === 'f3' && !command || key === 'g' && command) && !arg.altKey) {
    findBarRef.value?.step(arg.shiftKey ? -1 : 1);
  } else return false;
  arg.preventDefault();
  return true;
}
function fn23(arg) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) return;
  const value24 = arg.target?.closest?.('[data-wb-session]')?.getAttribute('data-wb-session') ?? focus?.snapshot().activeSessionId;
  if (value24 && value24 !== props.sessionId) return;
  const value25 = computedValue.value,
    value26 = typeof document < 'u' && !!document.querySelector?.('[aria-modal="true"]');
  if (handleFindKey(arg, value26)) return;
  if (arg.key === 'Escape' && !arg.repeat && !value25.running && !value26 && value25.rewind.escape()) {
    arg.preventDefault();
    return;
  }
  if (arg.key === 'Escape' && value25.running && !value25.archived && !value26) {
    arg.preventDefault();
    value25.simple('turn.interrupt');
    return;
  }
  if (arg.ctrlKey && !arg.shiftKey && !arg.altKey && !arg.metaKey && arg.key.toLowerCase() === 'o' && !arg.repeat) {
    if (arg.target?.closest?.('[data-file-editor="true"]')) return;
    arg.preventDefault();
    transcriptViewMode.setTranscriptMode(fn_od(transcriptViewMode.transcriptMode.value, value25.view?.transcript ?? []));
  }
}
onMounted(() => {
  window.addEventListener('keydown', fn23);
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn23);
  value11();
  value3();
  value2.dispose();
  value23();
  fn22();
  value19();
  value22();
  value13.dispose();
  value16.dispose();
  fn14();
  state5.value?.dispose?.();
  value4?.stop();
});
async function canCloseSession(arg) {
  return layoutRef.value ? layoutRef.value.removeSession(arg) : true;
}
async function handleUpdateConfig(config2) {
  if (!config.value) return;
  error.value = null;
  const value24 = await fn_commands2(workbenchHost, 'session.set_collab_config', {
    sessionId: props.sessionId,
    config: config2
  });
  if (!value24.ok) {
    error.value = value24.error.message;
  }
}
async function handleApplyRecommendation(modelId) {
  await fn_commands2(workbenchHost, 'collab.recommendation.respond', {
    targetSessionId: props.sessionId,
    modelId,
    action: 'apply'
  });
}
async function handleDismissRecommendation(modelId) {
  await fn_commands2(workbenchHost, 'collab.recommendation.respond', {
    targetSessionId: props.sessionId,
    modelId,
    action: 'dismiss'
  });
}
async function handleSetLeaderModel(arg) {
  await computedValue.value.setModel(arg);
}
async function handleSetLeaderEffort(arg) {
  await computedValue.value.setEffort(arg);
}
async function handleRetry(callId) {
  await fn_commands2(workbenchHost, 'collab.call.retry', {
    sessionId: props.sessionId,
    callId
  });
}
async function handleCancel(callId) {
  await fn_commands2(workbenchHost, 'collab.call.cancel', {
    sessionId: props.sessionId,
    callId
  });
}
async function handleConfirm(callId, decision) {
  await fn_commands2(workbenchHost, 'collab.call.confirm', {
    sessionId: props.sessionId,
    callId,
    decision
  });
}
async function handleReviewDecide(callId, decision) {
  await fn_commands2(workbenchHost, 'collab.review.decide', {
    sessionId: props.sessionId,
    callId,
    decision
  });
}
async function handleChoose2(arg) {
  busyItemId.value = arg.itemId;
  try {
    await fn_commands2(workbenchHost, 'collab.decision.choose', {
      sessionId: props.sessionId,
      reportId: arg.reportId,
      itemId: arg.itemId,
      choice: arg.choice
    });
  } finally {
    busyItemId.value = null;
  }
}
defineExpose({
  openPanel: arg => layoutRef.value?.openPanel(arg),
  locate,
  openPath,
  canCloseSession
});
</script>

<template>
  <WorkbenchSessionLayout
    ref_key="layoutRef"
    ref="layoutRef"
    class="wb-session"
    :session="session"
    :changes="changes"
    :diff-badge="diffBadge"
    :environment-name="environmentName"
    :available-panels="availablePanels"
    :loading="computedValue.state.status === 'loading'"
    :show-toolbar="enableGlobalShortcut"
    :toolbar-target="enableGlobalShortcut ? const_a : undefined"
    :retain-session-ids="retainSessionIds"
    :can-release="canRelease"
    :aside-label="computedValue8 ? t('workbenchLead.rail.title') : null"
    data-testid="workbench-session"
    @open-context="handleOpenContext"
    @open-path="openPath"
    @open-memory="openMemoryFile"
    @init-memory="initMemory"
    @memory="openMemory"
    @release="handleRelease"
    @layout-change="handleLayoutChange"
  >
    <template #cards>
      <PaneCard
        v-if="computedValue.side.open && computedValue.side.minimized"
        :key="sessionId"
        kind="side"
        :icon="MessagesSquareIcon"
        :name="t('workbenchSide.sidePanelTitle')"
        :read="readSide"
        @expand="computedValue.side.minimized = false"
        @close="closeSideCard"
      />
    </template>
    <template #conversation>
      <section
        :key="sessionId"
        class="wb-session__main"
        :aria-label="computedValue.row?.title || t('workbenchSession.session')"
        :data-wb-session="sessionId"
      >
        <WorkbenchContentHost v-if="computedValue.view" :session="computedValue.view" @open-plan="layoutRef?.openPanel('plan')" />
        <WorkbenchFileMenu
          ref_key="fileMenuRef"
          ref="fileMenuRef"
          :session-id="sessionId"
          :read-only="computedValue.archived"
        />
        <WorkbenchRepoTrustCard
          v-if="value9.visible()"
          :state="value9.state.current"
          :busy="value9.state.busy"
          :error="value9.state.error"
          :done="value9.state.done"
          @trust="value9.trust"
          @dismiss="value9.dismiss"
        />
        <WorkbenchFolderTrustCard
          v-if="computedValue.folderSetup.visible && !computedValue.archived"
          class="wb-session__folder-trust"
          :compact="talking"
          :setup="computedValue.folderSetup.state.setup"
          :busy="computedValue.folderSetup.state.busy"
          :error="computedValue.folderSetup.state.error"
          @decide="computedValue.folderSetup.decide"
        />
        <WorkbenchProjectMcpCard
          v-if="mcpProject && !computedValue.archived"
          class="wb-session__folder-trust"
          :compact="talking"
          :project-id="mcpProject"
          :revision="computedValue.running"
        />
        <SideQuestionPanel
          v-if="computedValue.side.open"
          v-show="!computedValue.side.minimized"
          :minimized="computedValue.side.minimized"
          class="wb-session__side"
          :side="computedValue.sideView"
          :busy="computedValue.side.busy"
          :error="computedValue.side.error"
          @send="computedValue.askSide"
          @close="computedValue.closeSide"
          @minimize="minimizeSide"
          @open-link="handleCardLink"
        />
        <SshRemoteHost
          v-if="computedValue.view?.sshEnvironmentId"
          :key="computedValue.view.sshEnvironmentId"
          class="wb-session__remote"
          :environment-id="computedValue.view.sshEnvironmentId"
          :panel="false"
          @host="state11 = $event"
        />
        <p v-if="state12" class="wb-session__banner is-error" role="alert">{{ t('workbenchSession.requestFailed') }}</p>
        <p v-if="computedValue.view?.preparingWsl" class="wb-session__notice" role="status">{{ t('wbWave6.wslPreparing') }}</p>
        <ProjectPauseBanner
          v-if="!(computedValue8 && railBanner)"
          :paused="!!computedValue2?.projectPaused &amp;&amp; (computedValue2?.role === 'lead' || computedValue2?.role === 'side')"
          :busy="busy2"
          @resume="handleResume"
        />
        <div
          v-if="computedValue.state.status === 'error'"
          class="wb-session__state"
          role="alert"
          data-testid="workbench-session-error"
        >
          <p>{{ t('workbenchShell.page.loadFailed') }}<span v-if="computedValue.state.error" class="wb-session__code">{{ computedValue.state.error?.code }}</span></p>
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            data-testid="workbench-session-retry"
            @click="computedValue.retryLoad()"
          ><RefreshCwIcon :size="15" :stroke-width="1.75" />{{ t('workbenchSession.retry') }}</button>
        </div>
        <template v-else>
          <div
            v-if="computedValue.archived"
            class="wb-session__banner"
            role="status"
            data-testid="workbench-archived-banner"
          >
            <span>{{ t('workbenchSession.archivedReadOnly') }}</span>
            <button
              type="button"
              class="sh-btn sh-btn-secondary sh-btn-sm"
              :disabled="transcriptViewMode.actionPending.value"
              @click="$event => computedValue.row &amp;&amp; transcriptViewMode.restore(computedValue.row)"
            ><Undo2Icon :size="14" :stroke-width="1.75" />{{ t('workbenchSession.restore') }}</button>
          </div>
          <div
            v-if="computedValue.loadFailed"
            class="wb-session__banner is-error"
            role="alert"
            data-testid="workbench-folder-failed"
          >
            <template v-if="computedValue.worktreeRemoved">
              <span>{{ t('workbenchShell.worktree.removed') }}</span>
              <button
                type="button"
                class="sh-btn sh-btn-secondary sh-btn-sm"
                :disabled="computedValue.worktreeBusy"
                data-testid="workbench-worktree-recreate"
                @click="computedValue.recreateWorktree()"
              ><GitBranchPlusIcon :size="14" :stroke-width="1.75" />{{ t('workbenchShell.worktree.recreate') }}</button>
            </template>
            <template v-else>
              <span>{{ t('workbenchSession.folderFailed') }}</span>
              <button
                type="button"
                class="sh-btn sh-btn-secondary sh-btn-sm"
                @click="emit('rebuild', computedValue.view?.projectId ?? null)"
              >{{ t('workbenchSession.rebuild') }}</button>
            </template>
          </div>
          <p v-if="computedValue.styleNotice" class="wb-session__notice" role="status" data-testid="workbench-style-notice">{{ computedValue.styleNotice }}</p>
          <div
            v-if="computedValue6"
            class="wb-session__notice"
            role="status"
            data-testid="workbench-worktree-notice"
          >
            <span>{{ t(computedValue7 ? 'workbenchShell.worktree.notice.container_dir' : `workbenchShell.worktree.notice.${computedValue6}`) }}</span>
            <button
              v-if="computedValue7"
              type="button"
              class="wb-session__link"
              data-testid="workbench-pick-container-repo"
              @click="state8 = true"
            >{{ t('workbenchShell.worktree.pickRepo') }}</button>
            <button
              v-else-if="computedValue6 === 'not_git_repository'"
              type="button"
              class="wb-session__link"
              data-testid="workbench-init-repo-open"
              @click="transcriptViewMode.openInitRepo(computedValue.view?.projectId ?? null)"
            >{{ t('workbenchShell.worktree.initRepo') }}</button>
            <button
              type="button"
              class="wb-session__icon"
              :aria-label="t('workbenchSession.dismiss')"
              :title="t('workbenchSession.dismiss')"
              @click="handleClick"
            >
              <XIcon :size="13" :stroke-width="1.75" />
            </button>
          </div>
          <WorkbenchContainerRepoDialog
            v-if="state8 &amp;&amp; state7"
            :folder-path="computedValue.view?.cwd ?? ''"
            :repos="state7.repos"
            :truncated="state7.truncated"
            :busy="busy"
            :allow-keep="false"
            @select="handleSelect"
            @cancel="state8 = false"
          />
          <WorkbenchFindBar v-if="findOpen &amp;&amp; transcriptRef" ref="findBarRef" :transcript="transcriptRef" @close="closeFind" />
          <WorkbenchTranscript
            ref_key="transcriptRef"
            ref="transcriptRef"
            :items="(computedValue.view?.transcript ?? []).filter(item => !computedValue10.hiddenRows.has(item.id))"
            :mode="transcriptViewMode.transcriptMode.value"
            :running="computedValue.running"
            :rate-limit-label="computedValue.view?.rateLimitQueued ? workbenchConfig?.strings?.rateLimitQueued?.trim() || null : null"
            :retry="computedValue.view?.retry ?? null"
            :running-label="computedValue.view?.context?.compaction === 'running' ? t('workbenchMsg.compacting') : null"
            :loading="computedValue.state.status === 'loading'"
            :archived="computedValue.archived"
            :override-ids="new Set([...inline, ...computedValue12.keys()])"
            :expired-permission-ids="expiredPermissionIds"
            :external-approval-dock="true"
            :anchored-entries="anchoredEntries"
            :inline-decision-questions="computedValue15.inlineQuestions"
            @recover="computedValue.recover"
            @turn-action="computedValue.turnAction"
            @open-link="handleOpenLink"
          >
            <template #override="{ item }">
              <div
                v-if="computedValue12.has(item.id)"
                class="wb-session__remote-notice"
                :class="`is-${computedValue12.get(item.id).level}`"
                role="status"
                data-remote-notice=""
              >
                <span>{{ t(computedValue12.get(item.id).i18nKey, computedValue12.get(item.id).params) }}</span>
                <button
                  v-if="computedValue12.get(item.id).action &amp;&amp; !computedValue.archived"
                  type="button"
                  :disabled="!!state13"
                  @click="fn16(computedValue12.get(item.id).action.messageId)"
                >{{ t('workbench.sshRemote.action.retry_held') }}</button>
              </div>
              <CrossSessionMessageCard
                v-else-if="computedValue11.get(item.id)"
                :message="computedValue11.get(item.id)"
                :busy="orch.busy.value"
                @release="orch.release"
                @discard="orch.discard"
                @open="handleOpenSession"
              />
            </template>
            <template #anchor="{ entry }">
              <OrchTail
                v-if="entry.data.kind === 'orch'"
                :entry="entry.data.entry"
                :orch="orch"
                :messages="computedValue10.messages"
                :view="computedValue.view"
                :models="models"
                :fallback-efforts="fallbackEfforts"
                :available-modes="sessionModes"
                :allow-bypass="allowBypass"
                :inline="inline"
                @open-session="handleOpenSession"
              />
              <WorkbenchOfferedTaskCard
                v-else-if="entry.data.kind === 'offered_task'"
                :task="entry.data.task"
                :archived="computedValue.archived"
                :pending="pending"
                @open-session="emit('openSession', $event)"
                @start="fn17('task.start_offered', { taskId: $event })"
                @here="fn17('message.send', { text: $event })"
                @dismiss="fn17('task.dismiss_offered', { taskId: $event })"
              />
              <WorkbenchTaskList
                v-else-if="entry.data.kind === 'task_list'"
                :items="entry.data.snapshot.items"
                :running="fn18(entry.data.snapshot)"
                :started-at="entry.data.snapshot.createdAt"
                :tokens="entry.data.snapshot.tokens ?? null"
              />
              <WorkbenchPreviewCard
                v-else-if="entry.data.kind === 'preview_server'"
                :server="entry.data.server"
                :session-id="sessionId"
                :archived="computedValue.archived"
                :browser-available="computerUse.available"
                :open-server="openServer"
                :stop-server="stopServer"
                :fetch-logs="fetchLogs"
              />
              <WebPageCard
                v-else-if="entry.data.kind === 'web_page'"
                :page="entry.data.page"
                :state="pageState(entry.data.page)"
                :available="computerUse.available"
                :show="showPage"
                :open-external="computerUse.openExternal"
              />
              <ShownFiles
                v-else-if="entry.data.kind === 'shown_files'"
                :sent="entry.data.sent"
                :open="openPath"
                :reveal="canReveal ? revealFile : undefined"
                :launch="canReveal && isLocalSession ? launchFile : undefined"
                :exists="fileExists"
                :state-of="path => documentState(computedValue.view, path)"
              />
              <CollabCallCard
                v-else-if="entry.data.kind === 'collab_call'"
                :call="entry.data.call"
                :disabled="computedValue.archived"
                @retry="handleRetry"
                @cancel="handleCancel"
                @confirm="handleConfirm"
                @review-decide="handleReviewDecide"
                @open-child="emit('openSession', $event)"
              />
              <CollabDecisionTableCard
                v-else-if="entry.data.kind === 'collab_decision'"
                :report="entry.data.report"
                :disabled="computedValue.archived"
                :busy-item-id="busyItemId"
                :show-open-panel="true"
                @choose="handleChoose2"
                @open-panel="layoutRef?.openPanel('decisions')"
              />
            </template>
            <template #permission="{ item }">
              <WorkbenchApprovalCard
                :item="item"
                :session-id="sessionId"
                :submit="computedValue.submitApproval"
                :cwd="computedValue5 ? null : computedValue.view?.cwd ?? null"
                :pending="computedValue.approvalPending.has(item.id)"
                :expired="computedValue.expired(item)"
                :error="computedValue.approvalErrors[item.id] ?? null"
                :allow-bypass="allowBypass"
                :available-modes="sessionModes"
                :disabled-modes="modeLimits.disabledModes.value"
                :composer-draft="computedValue.draft.text"
                @respond="computedValue.respond"
                @open-link="handleCardLink"
              />
            </template>
            <template #empty>
              <div class="wb-session__empty">
                <p>{{ t('workbenchShell.page.emptyPrompt') }}</p>
              </div>
            </template>
            <template #tail>
              <WorkbenchHostEvents
                v-if="computedValue.view"
                :key="sessionId"
                :session="computedValue.view"
                :archived="computedValue.archived"
                :expired-permission-ids="expiredPermissionIds"
                :show-decision="false"
                :show-offered-tasks="false"
                @open-session="emit('openSession', $event)"
                @open-diff="handleOpenDiff"
              />
              <ContextReportCard
                v-for="contextCard in computedValue.contextCards"
                :key="contextCard.id"
                :session-id="sessionId"
                :context="contextCard.context"
                :status="contextCard.status"
                :error="contextCard.error"
                @retry="computedValue.showContext(contextCard.id)"
              />
              <ComputerUseAccessPrompt v-if="computedValue20" :session-id="sessionId" />
            </template>
          </WorkbenchTranscript>
          <p v-if="computedValue.slowLoad" class="wb-session__slow" role="status">{{ t('workbenchShell.page.slowLoad') }} <button type="button" class="wb-session__link" @click="computedValue.retryLoad()">{{ t('workbenchSession.retry') }}</button></p>
        </template>
      </section>
    </template>
    <template #composer>
      <div
        v-if="computedValue.state.status !== 'error'"
        :key="sessionId"
        ref="dockEl"
        class="wb-session__dock"
        data-wb-area="composer"
        :data-wb-session="sessionId"
      >
        <SessionExpiredStatusBar :open="showSessionExpiredDialog" @close="closeSessionExpired" />
        <WorkbenchDeniedNotice
          v-if="!items.length &amp;&amp; !computedValue.archived"
          class="wb-session__denied"
          :session-id="sessionId"
          :transcript="computedValue.view?.transcript"
          :permission-mode="computedValue.view?.permissionMode"
          :busy="!!computedValue.pending.permissionMode"
          @set-permission-mode="computedValue.setPermissionMode($event)"
        />
        <WorkbenchOutsideWriteNotice
          v-if="!items.length &amp;&amp; !computedValue.archived &amp;&amp; !computedValue5"
          class="wb-session__denied"
          :session-id="sessionId"
          :transcript="computedValue.view?.transcript"
          :folders="computedValue.view?.additionalDirectories"
        />
        <ComputerUseIndicator v-if="computedValue20" :session-id="sessionId" class="wb-session__cu" />
        <WorkbenchApprovalDock
          v-if="items.length"
          :items="items"
          :session-id="sessionId"
          :composer-has-draft="composerHasDraft"
          :enable-global-shortcut="enableGlobalShortcut"
          class="wb-session__approvals"
          v-slot="{ item }"
        >
          <WorkbenchApprovalCard
            :item="item"
            :session-id="sessionId"
            :submit="computedValue.submitApproval"
            :cwd="computedValue5 ? null : computedValue.view?.cwd ?? null"
            :pending="computedValue.approvalPending.has(item.id)"
            :expired="computedValue.expired(item)"
            :error="computedValue.approvalErrors[item.id] ?? null"
            :allow-bypass="allowBypass"
            :available-modes="sessionModes"
            :disabled-modes="modeLimits.disabledModes.value"
            :composer-draft="computedValue.draft.text"
            :composer-has-draft="composerHasDraft"
            :enable-global-shortcut="enableGlobalShortcut"
            @respond="computedValue.respond"
            @open-link="handleCardLink"
          />
        </WorkbenchApprovalDock>
        <WorkbenchDecisionCard
          v-else-if="computedValue16"
          class="wb-session__decision"
          :recap="computedValue16.recap"
          :question="computedValue16.question"
          :actions="computedValue16.actions"
          :session-id="sessionId"
          :disabled="computedValue.archived"
          :loading="loading"
          :composer-has-draft="composerHasDraft"
          :enable-global-shortcut="enableGlobalShortcut"
          @choose="handleChoose"
          @dismiss="handleDismiss"
        />
        <LoopChip
          v-if="computedValue.view?.loop"
          :loop="computedValue.view.loop"
          :held="!computedValue.running &amp;&amp; !!computedValue.view.queue?.length"
          :readonly="computedValue.archived"
          @stop="endLoop"
        />
        <GoalChip
          v-if="computedValue.view?.goal"
          :goal="computedValue.view.goal"
          :running="computedValue.running"
          :readonly="computedValue.archived"
          @clear="computedValue.deliver('message.send', { text: '/goal clear', attachmentIds: [], mentions: [] })"
        />
        <LowBalanceNotice v-if="!computedValue.archived" class="wb-session__denied" />
        <WorkbenchComposer
          :ref="fn9"
          v-model="computedValue.draft.text"
          :attachments="computedValue.draft.attachments"
          :running="computedValue.running"
          :sending="computedValue.sending"
          :disabled="computedValue.state.status !== 'ready'"
          :archived="computedValue.archived"
          :queue="computedValue.view?.queue ?? []"
          :resource-project="isLocalSession ? mcpProject : undefined"
          :mention-candidates="computedValue.mentionCandidates"
          :mention-results="computedValue.mentionResults"
          :mention-loading="computedValue.mentionLoading"
          :agents="computedValue.agents"
          :session-agent="computedValue.view?.agent"
          :history="computedValue.history"
          :slash-commands="computedValue.slashCommands"
          :slash-items="computedValue.slashItems"
          :suggestion="computedValue.suggestion"
          :element-refs="computedValue.elementRefs"
          :stale-element-refs="computedValue.staleElementRefs"
          :models="models"
          :channels="props.channels ?? []"
          :model="computedValue4.model"
          :effort="computedValue4.effort"
          :model-loading="modelLoading"
          :refresh-catalog="props.refreshCatalog ?? (() => workbenchHost.refreshModels({ refresh: true }))"
          :fallback-efforts="fallbackEfforts"
          :pending-model="computedValue.pending.model"
          :pending-effort="computedValue.pending.effort"
          :permission-mode="computedValue.view?.permissionMode ?? 'default'"
          :available-modes="sessionModes"
          :allow-bypass="allowBypass"
          :pending-permission="computedValue.pending.permissionMode"
          :attention-required="attentionRequired"
          :waiting-approval="attentionRequired || computedValue.view?.state === 'waiting_approval'"
          :approval-hint="computedValue.approvalHint"
          :context="computedValue.view?.context ?? null"
          :error="computedValue.sendError"
          :pet="pet"
          :additional-folders="additionalFolders"
          :can-add-folder="!computedValue.view?.sshEnvironmentId &amp;&amp; nativeFolderPicker"
          :native-folder-picker="nativeFolderPicker"
          :github-issues-status="githubIssuesStatus"
          :load-github-issues="loadGithubIssues"
          :plugin-menu-items="props.pluginMenuItems ?? []"
          @send="deliverSaved('message.send', $event)"
          @steer="deliverSaved('message.steer', $event)"
          @queue-add="deliverSaved('queue.add', $event)"
          @queue-update="computedValue.simple('queue.update', $event)"
          @queue-remove="computedValue.simple('queue.remove', $event)"
          @queue-send="computedValue.sendQueued"
          @queue-reorder="computedValue.simple('queue.reorder', { itemIds: $event })"
          @queue-take-back="computedValue.takeBackQueued"
          @interrupt="computedValue.simple('turn.interrupt')"
          @set-model="handleSetModel"
          :ultracode="ultracode"
          @set-effort="handleSetEffort"
          @set-ultracode="setUltracode"
          @set-permission-mode="computedValue.setPermissionMode"
          @open-bypass-settings="emit('openSettings', 'workbench')"
          @add-folder="handleAddFolder"
          @open-plugins-settings="emit('openSettings', 'wb-plugins')"
          @files-selected="computedValue.addFiles"
          @remove-attachment="computedValue.removeAttachment"
          @retry-attachment="computedValue.retryAttachment"
          @mention-query="computedValue.loadMentions"
          @remove-element-ref="computedValue.removeElement"
          :extensions="composerExtensions"
          @extension-selected="handleExtension"
        >
          <template #context="{ running }">
            <UsageRing
              v-if="context"
              :context="context"
              :load-usage="loadUsage"
              :percent="computedValue.view?.context?.percent"
              :running="running"
              :expanded="expanded"
              compact=""
              @open="expanded = true"
              @close="expanded = false"
            >
              <template #context>
                <ContextUsagePopover
                  embedded=""
                  compact=""
                  :running="running"
                  :session-id="sessionId"
                  :context="computedValue.view?.context ?? null"
                  :readonly="computedValue.archived"
                  :request-status="state2[sessionId]?.status ?? 'idle'"
                  :request-error="state2[sessionId]?.error === 'engine_not_running' ? t('workbenchW3.context.noAnswer') : state2[sessionId]?.error ?? null"
                  data-testid="workbench-context-ring"
                  @request-context="handleRequestContext"
                  @ask-compact="compactAsked = true"
                />
              </template>
            </UsageRing>
            <ContextUsagePopover
              v-else
              v-model:open="expanded"
              compact=""
              :running="running"
              :session-id="sessionId"
              :context="computedValue.view?.context ?? null"
              :readonly="computedValue.archived"
              @request-context="handleRequestContext"
              @compact="handleCompact"
            />
            <ContextCompactDialog
              v-model:open="compactAsked"
              :disabled="computedValue.archived || computedValue.view?.context?.compaction === 'running'"
              @confirm="handleCompact"
            />
          </template>
          <template v-if="computedValue.view &amp;&amp; collabBar" #collab-bar>
            <CollabEntryBar
              :config="config"
              :models="models"
              :disabled="computedValue.archived"
              @open="open = true"
              @apply-recommendation="handleApplyRecommendation"
              @dismiss-recommendation="handleDismissRecommendation"
            />
          </template>
        </WorkbenchComposer>
        <SubagentConversation
          :tool-use-id="openAgentId"
          :view="computedValue.view"
          :mode="transcriptViewMode.transcriptMode.value"
          @open-link="handleOpenLink"
          @close="openAgentId = null"
        />
        <RewindDialog :rewind="computedValue.rewind" />
        <LoopDialog
          :state="computedValue.loop"
          :self-paced="computedValue.view?.runnerKind === 'local-claude'"
          @start="(prompt, minutes) => computedValue.submitLoop(prompt, minutes)"
          @close="computedValue.loop.open = false"
        />
        <ExportDialog
          :open="computedValue.exporting"
          :session-id="sessionId"
          :api="workbenchHost.api"
          @close="computedValue.exporting = false"
        />
        <ForkDialog
          :open="!!computedValue.fork.messageId"
          :session-id="sessionId"
          :from-message-id="computedValue.fork.messageId ?? ''"
          :parent-title="computedValue.row?.title ?? ''"
          :busy="computedValue.fork.busy"
          :error="computedValue.fork.error"
          @confirm="computedValue.confirmFork"
          @cancel="computedValue.cancelFork"
        />
        <SlashInfoDialog
          :open="!!slashInfo"
          :mode="slashInfo ?? 'help'"
          :commands="computedValue.slashItems"
          :status="statusRows"
          @close="slashInfo = null"
          @shortcuts="openShortcuts"
        />
        <ProjectSettingsDialog
          v-if="memoryOpen"
          :open="memoryOpen"
          :project-id="computedValue.view?.projectId"
          :models="models"
          :runner-efforts="fallbackEfforts"
          initial-pane="memory"
          @close="memoryOpen = false"
        >
          <template v-if="computedValue.view?.engine?.memoryFiles" #instructions>
            <MemoryFiles :session="computedValue.view" @open="openMemoryFile" @init="initMemory" />
          </template>
        </ProjectSettingsDialog>
        <Teleport v-if="dropping &amp;&amp; paneEl" :to="paneEl">
          <div class="wb-session__drop" data-testid="workbench-drop-overlay">
            <p>{{ t('wbCompose.drop') }}</p>
          </div>
        </Teleport>
        <CollabConfigDialog
          v-if="config"
          :open="open"
          :config="config"
          :models="models"
          :channels="props.channels ?? []"
          :collab-defaults="collabDefaults"
          :workbench-config="workbenchConfig"
          :fallback-efforts="fallbackEfforts"
          :disabled="computedValue.archived"
          :error="error"
          @update:open="handleCollabOpen"
          @update-config="handleUpdateConfig"
          @set-leader-model="handleSetLeaderModel"
          @set-leader-effort="handleSetLeaderEffort"
        />
      </div>
    </template>
    <template #terminal="{ sessionId: sessionId2, session: session2, active, toolsTarget, restored }">
      <p v-if="session2?.runnerKind === 'wsl'" class="wb-session__notice">{{ t('wbWave6.wslTerminal') }}</p>
      <div v-else-if="fn21(sessionId2, 'terminal')" class="wb-session__docked" data-panel-detached="terminal">
        <AppWindowIcon :size="18" :stroke-width="1.5" aria-hidden="true" />
        <p>{{ t('workbenchW5.panelWindow.open', { panel: t('workbenchPanels.terminal') }) }}</p>
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          data-panel-dock="terminal"
          @click="fn20(sessionId2, 'terminal')"
        >{{ t('workbenchW5.panelWindow.dock') }}</button>
      </div>
      <component
        v-else
        :is="value.terminal"
        :session-id="sessionId2"
        :archived="fn5(session2)"
        :visible="active"
        :auto-create="!restored"
        embedded=""
        :tools-target="toolsTarget"
      />
      <Teleport
        v-if="session2?.runnerKind !== 'wsl' &amp;&amp; value21 &amp;&amp; toolsTarget &amp;&amp; !fn21(sessionId2, 'terminal')"
        :to="toolsTarget"
      >
        <button
          type="button"
          class="wb-session__detach"
          :title="t('workbenchW5.panelWindow.detach')"
          :aria-label="t('workbenchW5.panelWindow.detach')"
          data-panel-detach="terminal"
          @click="fn19(sessionId2, 'terminal')"
        >
          <AppWindowIcon :size="18" :stroke-width="1.75" />
        </button>
      </Teleport>
    </template>
    <template #files="{ sessionId: sessionId2, session: session2, toolsTarget }">
      <SshRemoteFiles
        v-if="session2?.sshEnvironmentId"
        :key="session2.sshEnvironmentId"
        :environment-id="session2.sshEnvironmentId"
        :path="state3[sessionId2]"
        @preview-file="openPath"
      />
      <component
        v-else
        :is="value.files"
        :ref="arg => fn6(sessionId2, arg)"
        :session-id="sessionId2"
        :project-id="session2?.projectId || null"
        :wsl-read-only="session2?.runnerKind === 'wsl'"
        :open-path="state3[sessionId2] ?? null"
        embedded=""
        :tools-target="toolsTarget"
        @path-opened="fn8(sessionId2)"
        @file-context-menu="fn7(sessionId2, $event)"
      />
    </template>
    <template #diff="{ sessionId: sessionId2, session: session2, active, toolsTarget }">
      <div
        v-if="computedValue5 || session2?.noFolder"
        class="wb-session__nofolder-diff"
        data-testid="workbench-nofolder-diff"
      >
        <WbTooltip :text="t('workbenchChat.noFolder.diffDisabled')">
          <div>
            <WbEmpty
              variant="compact"
              :title="t('workbenchChat.noFolder.diffTitle')"
              :description="t('workbenchChat.noFolder.diffDisabled')"
            />
          </div>
        </WbTooltip>
      </div>
      <div v-else-if="fn21(sessionId2, 'diff')" class="wb-session__docked" data-panel-detached="diff">
        <AppWindowIcon :size="18" :stroke-width="1.5" aria-hidden="true" />
        <p>{{ t('workbenchW5.panelWindow.open', { panel: t('workbenchPanels.diff') }) }}</p>
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          data-panel-dock="diff"
          @click="fn20(sessionId2, 'diff')"
        >{{ t('workbenchW5.panelWindow.dock') }}</button>
      </div>
      <component
        v-else
        :is="value.diff"
        :review-target="state14[sessionId2]"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :active="active"
        embedded=""
        :tools-target="toolsTarget"
        @close="handleClose"
      />
      <Teleport
        v-if="!computedValue5 &amp;&amp; !session2?.noFolder &amp;&amp; value21 &amp;&amp; toolsTarget &amp;&amp; !fn21(sessionId2, 'diff')"
        :to="toolsTarget"
      >
        <button
          type="button"
          class="wb-session__detach"
          :title="t('workbenchW5.panelWindow.detach')"
          :aria-label="t('workbenchW5.panelWindow.detach')"
          data-panel-detach="diff"
          @click="fn19(sessionId2, 'diff')"
        >
          <AppWindowIcon :size="18" :stroke-width="1.75" />
        </button>
      </Teleport>
    </template>
    <template #browser="{ sessionId: sessionId2, session: session2, active, toolsTarget }">
      <component
        :is="value.browser"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :active="active"
        embedded=""
        :tools-target="toolsTarget"
        @close="handleClose"
      />
    </template>
    <template #preview="{ sessionId: sessionId2, session: session2, active, toolsTarget }">
      <SshRemoteFiles
        v-if="session2?.sshEnvironmentId"
        :key="session2.sshEnvironmentId"
        :environment-id="session2.sshEnvironmentId"
        :path="state4[sessionId2]?.path"
        :active="active"
        preview=""
      />
      <component
        v-else
        :is="value.preview"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :active="active"
        :target="state4[sessionId2] ?? null"
        embedded=""
        :tools-target="toolsTarget"
        @close="handleClose"
      />
    </template>
    <template #document="{ sessionId: sessionId2, session: session2, active }">
      <component
        :is="value.document"
        :ref="pane => pane?.flush ? documentPanes.set(sessionId2, pane) : pane || documentPanes.delete(sessionId2)"
        :session-id="sessionId2"
        :project-id="session2?.projectId || null"
        :path="documentOf(session2)"
        :documents="sessionDocuments(session2)"
        :writing="writingOf(session2)"
        :active="active"
        :reveal="canReveal ? revealFile : undefined"
        @select="openDocument"
        @open-link="handleCardLink"
        @dismiss-writing="droppedWriting = new Set([...droppedWriting, $event])"
      />
    </template>
    <template #plan="{ sessionId: sessionId2, session: session2 }">
      <component
        :is="value.plan"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :archived="fn5(session2)"
        :submit="computedValue.submitApproval"
        :send="sendPlanComments"
        @open-link="handleCardLink"
      />
    </template>
    <template #decisions="{ sessionId: sessionId2, session: session2, active, toolsTarget }">
      <component
        :is="value.decisions"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :active="active"
        embedded=""
        :tools-target="toolsTarget"
        @close="handleClose"
      />
    </template>
    <template #tasks="{ sessionId: sessionId2, session: session2, active }">
      <component
        :is="value.tasks"
        :session-id="sessionId2"
        :session="session2 ?? null"
        :active="active"
        :archived="fn5(session2)"
        :mode="transcriptViewMode.transcriptMode.value"
        @locate="locate"
        @open-link="handleOpenLink"
      />
    </template>
    <template #details-environment="{ session: session2 }">
      <WorkbenchSessionOptions :key="session2.id" :session="session2" />
      <SshRemoteHost
        v-if="session2.sshEnvironmentId"
        :key="`remote-${session2.sshEnvironmentId}`"
        class="wb-session__remote-panel"
        :environment-id="session2.sshEnvironmentId"
        :worktree="!!session2.baseRef"
        :banner="false"
      />
    </template>
    <template #details-tasks="{ session: session2 }">
      <BackgroundTasksHost :session-id="session2.id" :session="session2" @locate="locate" @open-panel="layoutRef?.openPanel($event)" />
    </template>
    <template #details-extra="{ session: session2 }">
      <SessionW5Details
        ref_key="detailsRef"
        ref="detailsRef"
        :session="session2"
        :title="computedValue.row?.title ?? ''"
        :archived="fn5(session2)"
        :orch="orch"
      />
    </template>
    <template v-if="computedValue8" #aside="{ toggle, floating }">
      <ProjectLeadRail
        ref_key="railRef"
        ref="railRef"
        :lead-session-id="sessionId"
        :models="models"
        :channels="props.channels ?? []"
        :fallback-efforts="fallbackEfforts"
        :available-modes="sessionModes"
        :allow-bypass="allowBypass"
        :refresh-catalog="props.refreshCatalog ?? (() => workbenchHost.refreshModels({ refresh: true }))"
        :plugin-menu-items="props.pluginMenuItems ?? []"
        :pause-banner="floating"
        @pause-banner="railBanner = $event"
        @open-session="emit('openSession', $event)"
        @open-split="fn13($event, 'split')"
        @open-window="fn13($event, 'window')"
        @archive="handleArchive"
        @new-side="handleNewSide"
        @collapse="toggle()"
        @open-link="handleRailLink"
        @open-settings="emit('openSettings', $event)"
        @schedule="sessionMarks.openSchedules($event)"
        @project-changed="handleProjectChanged"
        @open-output="handleOpenOutput"
      />
    </template>
  </WorkbenchSessionLayout>
</template>

<style>
.wb-main:has(> .wb-session__drop) {
  position: relative;
}

.wb-session__drop {
  background: color-mix(in srgb,var(--wb-bg-canvas) 82%,transparent);
  display: grid;
  inset: 0;
  padding: 12px;
  pointer-events: none;
  position: absolute;
  z-index: var(--wb-z-menu);
}

.wb-session__drop p {
  align-items: center;
  border: 1px dashed var(--wb-ring-border);
  border-radius: var(--wb-radius-xl);
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm);
  justify-content: center;
  margin: 0;
}
</style>

<style scoped>
.wb-session {
  background: var(--wb-bg-canvas);
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.wb-session :deep(.wb-composer),
.wb-session :deep(.wb-workspace) {
  background: var(--wb-bg-canvas);
}

.wb-session__main {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  position: relative;
}

.wb-session__side {
  bottom: 0;
  position: absolute;
  right: 0;
  top: 0;
  width: min(400px,100%);
  z-index: 6;
}

.wb-session__state {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-sm,13px);
  gap: 12px;
  justify-items: center;
  margin: auto;
  padding: 24px;
  text-align: center;
}

.wb-session__state p {
  margin: 0;
}

.wb-session__banner button,
.wb-session__state button {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.wb-session__code {
  color: var(--wb-fg-3);
  font: var(--wb-text-xs,12px) var(--font-mono);
  margin-left: 8px;
}

.wb-session__banner {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  gap: 12px;
  justify-content: center;
  padding: 8px 16px;
}

.wb-session__banner.is-error {
  color: var(--wb-danger-fg);
}

.wb-session__folder-trust {
  margin: 10px auto 0;
  width: min(880px,calc(100% - 32px));
}

.wb-session__notice {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  justify-content: center;
  padding: 6px 16px;
}

.wb-session .wb-session__remote:empty {
  display: none;
}

.wb-session .wb-session__remote {
  flex-shrink: 0;
  padding: 8px 16px 0;
}

.wb-session .wb-session__remote-panel {
  border-top: 1px solid var(--wb-border);
  margin-top: 10px;
  padding-top: 10px;
}

.wb-session__remote-notice {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  justify-content: center;
  padding: 6px 0;
  text-align: center;
}

.wb-session__remote-notice.is-error,
.wb-session__remote-notice.is-warning {
  color: var(--wb-warning-fg);
}

.wb-session__remote-notice button {
  background: transparent;
  border: 0;
  color: var(--wb-fg-1);
  cursor: pointer;
  font: inherit;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wb-session__remote-notice button:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-session__icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-grid;
  height: 22px;
  padding: 0;
  place-items: center;
  width: 22px;
}

.wb-session__icon:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-session__empty {
  color: var(--wb-fg-0);
  display: grid;
  font: 400 26px/1.3 var(--font-content);
  min-height: 40vh;
  place-items: center;
  text-align: center;
}

.wb-session__empty p {
  margin: 0;
}

.wb-session__slow {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  font-size: var(--wb-text-xs,12px);
  margin: 0;
  padding: 4px 16px;
  text-align: center;
}

.wb-session__link {
  background: transparent;
  border: 0;
  color: var(--wb-fg-1);
  cursor: pointer;
  font: inherit;
  padding: 0 4px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wb-session__dock {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 880px;
  padding: 6px 24px 14px;
  width: 100%;
}

.wb-session__nofolder-diff {
  display: grid;
  height: 100%;
  padding: 24px;
  place-items: center;
}

.wb-session__approvals,
.wb-session__decision {
  margin-bottom: 8px;
}

.wb-session button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-session__denied {
  margin-bottom: 8px;
  max-width: 100%;
  width: fit-content;
}

.wb-session__cu {
  margin-bottom: 6px;
}

.wb-session__docked {
  align-content: center;
  animation: wb-session-fade var(--wb-dur-fast,.15s) var(--wb-ease-out);
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-sm,13px);
  gap: 10px;
  height: 100%;
  justify-items: center;
  padding: 24px;
  text-align: center;
}

.wb-session__docked p {
  margin: 0;
}

.wb-session__detach {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  flex-shrink: 0;
  height: var(--wb-h-md);
  padding: 0;
  place-items: center;
  transition: background var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: var(--wb-h-md);
  order: 1;
}

.wb-session__detach:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-session__detach:active {
  background: var(--wb-bg-active);
}

.wb-session__detach:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-session__voice {
  position: relative;
}

.wb-session__voice :deep(.voice-capture__status) {
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  bottom: calc(100% + 8px);
  box-shadow: var(--wb-shadow-md);
  padding: 3px 10px;
  position: absolute;
  right: 0;
  white-space: nowrap;
  z-index: 2;
}

.wb-session__voice :deep(.voice-capture__cancel) {
  margin-right: 2px;
  position: absolute;
  right: 100%;
  white-space: nowrap;
}

@keyframes wb-session-fade {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-session__docked {
    animation: none;
  }
  .wb-session__detach {
    transition: none;
  }
}

html.lite .wb-session__docked {
  animation: none;
}

@media (max-width:899px) {
  .wb-session__dock {
    padding-inline: 12px;
  }
}
</style>
