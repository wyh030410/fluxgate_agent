<script setup lang="ts">
import { BookOpenIcon, CalendarClockIcon, CodeIcon, CornerDownLeftIcon, FileDiffIcon, FolderIcon, FolderOpenIcon, FolderPlusIcon, Layers3Icon, MessageSquarePlusIcon, MessageSquareTextIcon, SearchXIcon, SettingsIcon, StarIcon, TerminalIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { request } from "@/shared/lib/api.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import { useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbTabs from "@/shared/WbTabs.vue";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import { fn_hd } from "@/ssh/lib/sessionSidebarState.js";
import { const_Td2, fn_Kd2, fn_Rd2, fn_workbenchSchedules } from "@/ssh/lib/sessionsStore.js";
import { fn_Dd2 } from "@/ssh/lib/sessionFilters.js";
import WbCommandShell from "@/ui/command-shell/WbCommandShell.vue";
import { panelOpener } from "@/workbench/lib/panelOpener.js";
import { openResume, showMessage } from "@/workbench/lib/sessionJumps.js";
import { fn_collabSessions } from "@/sidebar/lib/collabSessions.js";

const {
  t
} = useI18n();
const route = useRoute();
const router = useRouter();
const workbenchHost = useWorkbenchHost();
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const sessionMarks = useSessionMarks();
const value = fn_collabSessions();
const open = computed(() => transcriptViewMode.searchOpen.value);
const commandRef = ref(null);
const query = ref('');
const modelValue = ref('all');
const leadProjects = ref([]);
const schedules = ref([]);
const state2 = ref(false);
let activeElement = null;
const computedValue = computed(() => fn_hd(workbenchHost.settings.value?.account?.['sidebar.organization']));
const tabs = computed(() => const_Td2.map(id => ({
  id,
  label: t(`workbenchSession.searchPalette.tabs.${id}`),
  testId: `workbench-search-tab-${id}`
})));
const list = [{
  id: 'new-session',
  labelKey: 'workbenchSession.searchPalette.newSession',
  icon: MessageSquarePlusIcon,
  keywords: ['new', 'session', '新建', '会话']
}, {
  id: 'resume-cli',
  labelKey: 'workbenchResume.entry',
  icon: TerminalIcon,
  keywords: ['resume', 'cli', 'terminal', 'continue', '继续', '终端']
}, {
  id: 'new-project',
  labelKey: 'workbenchSession.searchPalette.newProject',
  icon: FolderPlusIcon,
  keywords: ['new', 'project', '新建', '项目']
}, {
  id: 'open-settings',
  labelKey: 'workbenchSession.searchPalette.openSettings',
  icon: SettingsIcon,
  keywords: ['settings', 'preferences', '设置']
}, {
  id: 'toggle-terminal',
  labelKey: 'workbenchSession.searchPalette.toggleTerminal',
  icon: TerminalIcon,
  keywords: ['terminal', 'shell', '终端']
}, {
  id: 'toggle-files',
  labelKey: 'workbenchSession.searchPalette.toggleFiles',
  icon: FolderOpenIcon,
  keywords: ['files', 'explorer', '文件']
}, {
  id: 'toggle-diff',
  labelKey: 'workbenchSession.searchPalette.toggleDiff',
  icon: FileDiffIcon,
  keywords: ['diff', 'changes', '改动']
}];
const computedValue2 = computed(() => fn_Kd2({
  query: query.value,
  tab: modelValue.value,
  sessions: workbenchHost.sessions.value,
  projects: workbenchHost.projects.value,
  leadProjects: leadProjects.value,
  schedules: schedules.value,
  manualParents: computedValue.value.manualParents,
  recentLimit: 8
}));
const value2 = {
  folder: FolderIcon,
  book: BookOpenIcon,
  code: CodeIcon,
  layers: Layers3Icon,
  star: StarIcon
};
// What was said, found by the backend in every session, archived ones too; the lists above only know titles.
const messageHits = ref([]);
let hitRound = 0, hitTimer = null;
watch([query, modelValue, open], () => {
  const current = ++hitRound, text = query.value.trim();
  clearTimeout(hitTimer);
  if (!open.value || text.length < 2 || !['all', 'sessions'].includes(modelValue.value)) {
    messageHits.value = [];
    return;
  }
  hitTimer = setTimeout(async () => {
    const found = await workbenchHost.api.get(`/sessions/search?q=${encodeURIComponent(text)}`).catch(() => null);
    if (current === hitRound) messageHits.value = found?.hits ?? [];
  }, 200);
});
const messageItems = computed(() => messageHits.value.map(hit => ({
  id: `message:${hit.sessionId}`,
  label: hit.title || t('workbenchResume.untitled'),
  description: hit.snippet,
  icon: MessageSquareTextIcon,
  testId: `workbench-search-message-${hit.sessionId}`,
  data: { type: 'message', hit, relTime: fn2(hit.ts) }
})));
function fn(arg) {
  return arg.kind === 'schedule' ? CalendarClockIcon : arg.kind === 'project' ? value2[arg.icon ?? 'folder'] ?? FolderIcon : CodeIcon;
}
function fn2(arg) {
  if (!arg) return '';
  const value4 = Date.parse(arg);
  if (!Number.isFinite(value4)) return '';
  const value5 = Math.max(0, Math.floor((Date.now() - value4) / 60000));
  if (value5 < 1) return t('workbenchSession.searchPalette.relJustNow');
  if (value5 < 60) return t('workbenchSession.searchPalette.relMinutes', {
    n: value5
  });
  const value6 = Math.floor(value5 / 60);
  if (value6 < 24) return t('workbenchSession.searchPalette.relHours', {
    n: value6
  });
  const value7 = Math.floor(value6 / 24);
  return t('workbenchSession.searchPalette.relDays', {
    n: value7
  });
}
function fn3(entry) {
  return {
    id: entry.key,
    label: entry.title || (entry.kind === 'session' ? t('workbenchShell.title.empty') : ''),
    description: entry.snippet || entry.subtitle,
    icon: fn(entry),
    testId: `workbench-search-item-${entry.kind}-${entry.id}`,
    data: {
      type: 'entry',
      entry,
      relTime: fn2(entry.updatedAt)
    }
  };
}
const items = computed(() => {
  const localeLowerCase = query.value.normalize('NFKC').trim().toLocaleLowerCase();
  // Panels belong to an open session.
  return list.filter(item => panelOpener.value || !item.id.startsWith('toggle-')).filter(item => localeLowerCase ? t(item.labelKey).normalize('NFKC').toLocaleLowerCase().includes(localeLowerCase) || item.keywords.some(keyword => keyword.toLocaleLowerCase().includes(localeLowerCase)) : true).map(item => ({
    id: `action:${item.id}`,
    label: t(item.labelKey),
    icon: item.icon,
    testId: `workbench-search-action-${item.id}`,
    data: {
      type: 'action',
      actionId: item.id
    }
  }));
});
const groups = computed(() => {
  const list2 = [],
    value4 = !!query.value.trim();
  if (computedValue2.value.length) if (!value4) {
    list2.push({
      id: 'recent',
      label: t('workbenchSession.searchPalette.recent'),
      items: computedValue2.value.map(fn3)
    });
  } else {
    const items2 = [],
      items3 = [],
      items4 = [],
      items5 = [];
    for (const item of computedValue2.value) {
      const value5 = fn3(item);
      if (item.kind === 'project') {
        items2.push(value5);
      } else {
        if (item.kind === 'schedule') {
          items5.push(value5);
        } else {
          if (item.badge === 'side' || item.badge === 'collaborator' || item.badge === 'worker') {
            items3.push(value5);
          } else {
            items4.push(value5);
          }
        }
      }
    }
    if (items2.length) {
      list2.push({
        id: 'projects',
        label: t('workbenchSession.searchPalette.groups.projects'),
        items: items2
      });
    }
    if (items4.length) {
      list2.push({
        id: 'sessions',
        label: t('workbenchSession.searchPalette.groups.sessions'),
        items: items4
      });
    }
    if (items3.length) {
      list2.push({
        id: 'collab',
        label: t('workbenchSession.searchPalette.groups.collab'),
        items: items3
      });
    }
    if (items5.length) {
      list2.push({
        id: 'schedules',
        label: t('workbenchSession.searchPalette.groups.schedules'),
        items: items5
      });
    }
  }
  if (messageItems.value.length) {
    list2.push({
      id: 'messages',
      label: t('workbenchSession.searchPalette.groups.messages'),
      items: messageItems.value
    });
  }
  return items.value.length && list2.push({
    id: 'actions',
    label: t('workbenchSession.searchPalette.actions'),
    items: items.value
  }), list2;
});
const hints = computed(() => [{
  keys: ['↑', '↓'],
  label: t('workbenchSession.searchPalette.hintMove')
}, {
  keys: ['←', '→'],
  label: t('workbenchSession.searchPalette.hintSwitchTab')
}, {
  keys: ['↵'],
  label: t('workbenchSession.searchPalette.hintOpen')
}, {
  keys: ['Esc'],
  label: t('workbenchSession.searchPalette.hintClose')
}]);
function fn4(arg) {
  return arg.data?.entry?.badge ?? null;
}
function fn5(arg) {
  return arg.data?.relTime ?? '';
}
function initialFocus() {
  return document.querySelector('[data-testid="workbench-search-input"]');
}
function fn6(value4) {
  modelValue.value = value4;
  nextTick(() => {
    commandRef.value?.highlightFirst?.();
    commandRef.value?.focusInput?.();
  });
}
function handleUpdateModelValue(arg) {
  if (const_Td2.includes(arg)) {
    fn6(arg);
  }
}
function fn7(arg) {
  const value4 = const_Td2.indexOf(modelValue.value),
    value5 = const_Td2[(value4 + arg + const_Td2.length) % const_Td2.length];
  fn6(value5);
}
function handleClick() {
  query.value = '';
  modelValue.value = 'all';
  nextTick(() => {
    commandRef.value?.highlightFirst?.();
    commandRef.value?.focusInput?.();
  });
}
function fn8(arg = true) {
  if (transcriptViewMode.closeSearch(), arg) {
    const value4 = activeElement;
    activeElement = null;
    nextTick(() => {
      if (value4 && value4.isConnected) {
        value4.focus();
      }
    });
  } else {
    activeElement = null;
  }
}
function fn9(arg) {
  if (fn8(false), arg.kind === 'project') {
    if (arg.leadSessionId) {
      workbenchHost.activeSessionId.value = arg.leadSessionId;
      router.push(`/workbench/${arg.leadSessionId}`);
    } else {
      // No lead session: a new session in the folder of the project, as in the sidebar.
      transcriptViewMode.openDraft(arg.subtitle ? { displayPath: arg.subtitle, projectId: arg.id } : null);
      if (route.path !== '/workbench') {
        router.push('/workbench');
      }
    }
    return;
  }
  if (arg.kind === 'schedule') {
    sessionMarks.openSchedules(arg.projectId ?? null);
    if (!route.path.startsWith('/workbench')) {
      router.push('/workbench');
    }
    return;
  }
  if (arg.parentSessionId) {
    const value4 = workbenchHost.sessions.value.find(session => session.id === arg.id);
    if (value.isCollabSession(value4)) {
      workbenchHost.activeSessionId.value = arg.id;
      router.push(`/workbench/${arg.id}`);
      return;
    }
    const value5 = workbenchHost.sessions.value.find(session => session.id === arg.parentSessionId);
    if (value5 && !value5.archivedAt) {
      sessionMarks.requestOpenSide(value5.id, arg.id);
      workbenchHost.activeSessionId.value = value5.id;
      router.push(`/workbench/${value5.id}`);
      return;
    }
  }
  workbenchHost.activeSessionId.value = arg.id;
  router.push(`/workbench/${arg.id}`);
}
const emit = defineEmits(['navigated']);
function fn10(arg) {
  panelOpener.value?.(arg);
}
function fn11(arg) {
  fn8(false);
  if (arg === 'new-session') {
    transcriptViewMode.openDraft();
    if (route.path !== '/workbench') {
      router.push('/workbench');
    }
  } else {
    if (arg === 'resume-cli') {
      openResume();
      return;
    }
    if (arg === 'new-project') {
      transcriptViewMode.openNewProject();
      if (!route.path.startsWith('/workbench')) {
        router.push('/workbench');
      }
    } else {
      if (arg === 'open-settings') {
        openSettings('wb-code');
      } else {
        if (arg === 'toggle-terminal') {
          fn10('terminal');
        } else {
          if (arg === 'toggle-files') {
            fn10('files');
          } else {
            if (arg === 'toggle-diff') {
              fn10('diff');
            }
          }
        }
      }
    }
  }
}
function handleSelect(arg) {
  const data = arg.data;
  if (data) {
    // In a narrow window the sidebar is a drawer: what is chosen would open under it.
    emit('navigated');
    if (data.type === 'message') {
      const { sessionId, messageId, blockIndex } = data.hit;
      fn8(false);
      if (messageId) showMessage(sessionId, messageId, blockIndex);
      workbenchHost.activeSessionId.value = sessionId;
      router.push(`/workbench/${sessionId}`);
    } else if (data.type === 'entry' && data.entry) {
      fn9(data.entry);
    } else {
      if (data.type === 'action' && data.actionId) {
        fn11(data.actionId);
      }
    }
  }
}
function handleInputKeydown(arg) {
  if (!arg.isComposing && (arg.key === 'ArrowLeft' || arg.key === 'ArrowRight')) {
    const target = arg.target,
      value4 = !query.value,
      value5 = target ? arg.key === 'ArrowLeft' ? target.selectionStart === 0 && target.selectionEnd === 0 : target.selectionStart === query.value.length && target.selectionEnd === query.value.length : true;
    if (value4 || value5) {
      arg.preventDefault();
      arg.stopPropagation();
      fn7(arg.key === 'ArrowRight' ? 1 : -1);
    }
  }
}
const value3 = fn_workbenchSchedules((arg, arg2, arg3) => request(arg, arg2, arg3), arg => workbenchHost.command(arg));
async function fn12() {
  state2.value = true;
  try {
    try {
      leadProjects.value = await sessionMarks.client().projects();
    } catch {}
    try {
      const value4 = fn_Dd2(await value3.list(), null);
      schedules.value = value4.map(item => ({
        id: item.id,
        name: item.name || item.task || item.id,
        prompt: item.task || undefined,
        projectId: item.projectId ?? null,
        updatedAt: item.lastRunAt ?? item.nextRunAt ?? ''
      }));
    } catch {
      schedules.value = [];
    }
  } finally {
    state2.value = false;
  }
}
watch([query, modelValue], () => {
  nextTick(() => commandRef.value?.highlightFirst?.());
});
watch(open, async arg => {
  if (arg) {
    if (typeof document < 'u') {
      activeElement = document.activeElement;
    }
    query.value = '';
    modelValue.value = 'all';
    fn12();
    await nextTick();
    await nextTick();
    commandRef.value?.highlightFirst?.();
    commandRef.value?.focusInput?.();
  }
});
</script>

<template>
  <WbDialog
    :open="open"
    layer="command"
    size="lg"
    :show-close-button="false"
    :scroll-fade="false"
    :initial-focus="initialFocus"
    content-class="wb-search-dialog-shell"
    :aria-label="t('workbenchSession.searchPalette.placeholder')"
    data-testid="workbench-search-palette"
    @update:open="$event || fn8(true);"
  >
    <WbCommandShell
      ref_key="commandRef"
      ref="commandRef"
      v-model:query="query"
      :groups="groups"
      :placeholder="t('workbenchSession.searchPalette.placeholder')"
      :search-aria-label="t('workbenchSession.searchPalette.placeholder')"
      :clear-label="t('workbenchSession.searchPalette.clearFilter')"
      :external-filter="true"
      :auto-highlight="true"
      :hints="hints"
      max-height="min(620px, calc(100vh - 108px))"
      input-test-id="workbench-search-input"
      list-test-id="workbench-search-results"
      @select="handleSelect"
      @escape="fn8(true)"
      @input-keydown="handleInputKeydown"
    >
      <template #search-addon>
        <WbSpinner v-if="state2" size="sm" aria-hidden="true" />
        <button
          type="button"
          class="wb-search-close"
          :aria-label="t('workbenchSession.searchPalette.close')"
          data-testid="workbench-search-close"
          @click="fn8(true)"
        >
          <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </template>
      <template #before-list>
        <div class="wb-search-tabs-bar">
          <WbTabs
            :model-value="modelValue"
            :tabs="tabs"
            variant="underline"
            size="sm"
            :aria-label="t('workbenchSession.searchPalette.hintSwitchTab')"
            @update:modelValue="handleUpdateModelValue"
          />
        </div>
      </template>
      <template #before-groups>
        <WbEmpty
          v-if="query.trim() &amp;&amp; !computedValue2.length &amp;&amp; !messageItems.length"
          variant="compact"
          :icon="SearchXIcon"
          :title="t('workbenchSession.searchPalette.noMatches')"
          class="wb-search-empty-box"
          data-testid="workbench-search-empty"
        >
          <template #action>
            <WbButton variant="outline" size="sm" @click="handleClick">{{ t('workbenchSession.searchPalette.clearFilter') }}</WbButton>
          </template>
        </WbEmpty>
      </template>
      <template #item="{ item, highlighted }">
        <span class="wb-search-row__icon" aria-hidden="true">
          <component v-if="item.icon" :is="item.icon" :size="15" :stroke-width="1.75" />
        </span>
        <span class="wb-search-row__main">
          <span class="wb-search-row__title">
            <template v-for="(item2, index) in fn_Rd2(item.label, query)" :key="index">
              <mark v-if="item2.match" class="wb-search-mark">{{ item2.text }}</mark>
              <template v-else>{{ item2.text }}</template>
            </template>
          </span>
          <span v-if="query.trim() &amp;&amp; item.description" class="wb-search-row__sub">
            <template v-for="(item2, index) in fn_Rd2(item.description, query)" :key="index">
              <mark v-if="item2.match" class="wb-search-mark">{{ item2.text }}</mark>
              <template v-else>{{ item2.text }}</template>
            </template>
          </span>
        </span>
        <span class="wb-search-row__meta">
          <WbBadge
            v-if="fn4(item) === 'project'"
            variant="secondary"
            size="sm"
            data-testid="workbench-session-lead-badge"
          >{{ t('workbenchSession.projectTag') }}</WbBadge>
          <WbBadge
            v-else-if="fn4(item) === 'side'"
            variant="info"
            size="sm"
            data-testid="workbench-session-side-badge"
          >{{ t('workbenchSession.sideTag') }}</WbBadge>
          <WbBadge
            v-else-if="fn4(item) === 'collaborator'"
            variant="secondary"
            size="sm"
            data-testid="workbench-session-collaborator-badge"
          >{{ t('workbenchCollab.roles.collaborator') }}</WbBadge>
          <WbBadge
            v-else-if="fn4(item) === 'worker'"
            variant="secondary"
            size="sm"
            data-testid="workbench-session-worker-badge"
          >{{ t('workbenchCollab.roles.worker') }}</WbBadge>
          <WbBadge v-if="item.data?.hit?.archived" variant="secondary" size="sm">{{ t('workbenchSession.archived') }}</WbBadge>
          <span v-if="fn5(item)" class="wb-search-row__time">{{ fn5(item) }}</span>
          <CornerDownLeftIcon
            v-if="highlighted"
            :size="14"
            :stroke-width="1.75"
            class="wb-search-row__enter"
            aria-hidden="true"
          />
        </span>
      </template>
    </WbCommandShell>
  </WbDialog>
</template>

<style>
.wb-search-dialog-shell {
  background: transparent !important;
  border: 0 !important;
  box-shadow: var(--wb-shadow-lg);
  max-width: min(620px,calc(100vw - 32px));
  overflow: visible;
  padding: 0 !important;
  width: min(620px,calc(100vw - 32px));
  z-index: var(--wb-z-command);
}

.wb-search-dialog-shell:before {
  display: none;
}

.wb-search-dialog-shell .wb-dialog-panel {
  overflow: visible;
  padding: 0 !important;
}

.wb-search-dialog-shell .wb-dialog-panel-inner {
  padding: 0 !important;
}
</style>

<style scoped>
.wb-search-close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 26px;
  justify-content: center;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 26px;
}

.wb-search-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-search-close:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-search-tabs-bar {
  flex-shrink: 0;
  padding: 6px 10px 0;
}

.wb-search-empty-box {
  margin-bottom: 4px;
}

.wb-search-row__icon {
  color: var(--wb-fg-3);
  display: inline-grid;
  flex-shrink: 0;
  place-items: center;
}

.wb-search-row__main {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.wb-search-row__title {
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-search-row__sub,
.wb-search-row__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-search-row__sub {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-search-mark {
  background: var(--wb-warning-bg);
  border-radius: 3px;
  color: var(--wb-fg-0);
  font-weight: 600;
  padding: 0 2px;
}

.wb-search-row__meta {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
  margin-left: auto;
}

.wb-search-row__time {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.wb-search-row__enter {
  color: var(--wb-fg-2);
  flex-shrink: 0;
}

html.lite .wb-search-close {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-search-close {
    transition: none;
  }
}
</style>
