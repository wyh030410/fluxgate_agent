<script lang="ts">
import { FolderIcon, FolderOpenIcon, LaptopIcon, ServerIcon, TerminalIcon } from "lucide-vue-next";
import { computed, inject, nextTick, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { SelectGroup, SelectItem, SelectItemIndicator, SelectItemText, SelectSeparator, toast2 } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbCombobox from "@/ui/combobox/WbCombobox.vue";
import { appMode } from "@/sidebar/lib/appMode.js";
import SnowFall from "@/workbench/SnowFall.vue";
import SunShine from "@/workbench/SunShine.vue";
import GitMissingNotice from "@/workbench/GitMissingNotice.vue";
import LowBalanceNotice from "@/workbench/LowBalanceNotice.vue";
import { isUploading } from "@/workbench/lib/attachments.js";
import { useFolderSetup } from "@/workbench/lib/folderSetup.js";
import WorkbenchProjectMcpCard from "@/workbench/WorkbenchProjectMcpCard.vue";
import WorkbenchFolderTrustCard from "@/workbench/WorkbenchFolderTrustCard.vue";
import WorkbenchComposer from "@/workbench/WorkbenchComposer.vue";
import { fn_la } from "@/workbench/lib/newSessionDraft.js";
import SlashInfoDialog from "@/workbench/SlashInfoDialog.vue";
import { useFileDrop } from "@/workbench/lib/fileDrop.js";
import { createMentionSearch } from "@/workbench/lib/mentionSearch.js";
import { const_Ad2 } from "@/workbench/lib/shortcuts.js";
import { buildSlashCommands, resolveSlash } from "@/workbench/lib/slashCommands.js";
import { openSettings, revealSetting } from "@/shared/lib/settingsDialogState.js";
import { openResume } from "@/workbench/lib/sessionJumps.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";

const noFolderText = '__no_folder__';
function fn_tp(arg) {
  return arg?.noFolder === true;
}
</script>

<script setup lang="ts">
const props = defineProps({
  draft: {},
  attachments: {
    default: () => []
  },
  models: {
    default: () => []
  },
  channels: {
    default: () => []
  },
  deprecatedDefaultNotice: {
    default: null
  },
  fallbackEfforts: {
    default: () => []
  },
  availableModes: {
    default: () => ['default', 'acceptEdits', 'plan']
  },
  allowBypass: {
    type: Boolean,
    default: false
  },
  recentProjects: {
    default: () => []
  },
  sshEnvironments: {
    default: () => []
  },
  isWindows: {
    type: Boolean,
    default: () => typeof navigator < 'u' && /Win/i.test(navigator.platform || navigator.userAgent)
  },
  nativePicker: {
    type: Boolean,
    default: true
  },
  picking: {
    type: Boolean,
    default: false
  },
  sending: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  },
  askFolder: {
    type: Boolean,
    default: false
  },
  isGitRepo: {
    type: Boolean,
    default: false
  },
  worktreeChecked: {
    type: Boolean,
    default: false
  },
  modelLoading: {
    type: Boolean,
    default: false
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  githubIssuesStatus: {
    default: null
  },
  loadGithubIssues: {
    type: [Function, null],
    default: null
  },
  ultracode: {
    type: [Boolean, null],
    default: null
  },
  pluginMenuItems: {
    default: () => []
  },
  firstVisit: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:text', 'send', 'selectRunner', 'selectSsh', 'openWizard', 'chooseFolder', 'chatInstead', 'chooseAndSend', 'selectNoFolder', 'selectProject', 'useRawPath', 'toggleWorktree', 'setModel', 'setEffort', 'setUltracode', 'setPermissionMode', 'openBypassSettings', 'addFolder', 'removeAdditionalFolder', 'openPluginsSettings', 'filesSelected', 'removeAttachment', 'retryAttachment', 'dismissDeprecatedNotice', 'setAgent']);
const {
  t
} = useI18n();
// The title is picked at random every time the new chat page opens or "New" is chosen again.
const GREETINGS = ['greetingSnow', 'greetingSun', 'greetingNoodle'];
const pickGreeting = () => GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
const greeting = ref(pickGreeting());
// Counts the visits, so that the pet changes clothes with every one.
const visit = ref(0);
// Snow and sun go as soon as a message is sent, until the next new chat.
const messageSent = ref(false);
watch(() => props.sending, sending => {
  if (sending) messageSent.value = true;
});
const composerRef = ref(null);
const open = ref(false);
const open2 = ref(false);
const searchTerm = ref('');
const modelValue = ref('');
const state2 = ref(false);
const id = useId();
const additionalFolders = computed(() => (props.draft.additionalFolders ?? []).map((additionalFolder, index) => ({
  id: String(index),
  displayPath: additionalFolder.displayPath,
  removable: true
})));
// The folder's own Claude setup. Sessions on other machines (WSL, SSH) do not use it.
const folderSetup = useFolderSetup(() => {
  const folder = props.draft.folder;
  if ((props.draft.runner ?? 'local') !== 'local' || folder?.sshEnvironmentId) return null;
  if (!folder || folder.noFolder) return {};
  if (folder.projectId) return { projectId: folder.projectId };
  if (folder.parentProjectId && folder.childDir) return { rootPath: folder.displayPath };
  if (folder.folderHandle && !folder.childDir) return { folderHandle: folder.folderHandle };
  return folder.rootPath ? { rootPath: folder.rootPath } : null;
});
// A folder picked by hand can be one of the projects already.
const knownProject = computed(() => {
  const folder = props.draft.folder;
  return folder?.displayPath && !folder.noFolder && !folder.childDir ? computedValue3.value.find(item => item.rootPath === folder.displayPath)?.id ?? null : null;
});
const isLocal = computed(() => (props.draft.runner ?? 'local') === 'local' && !props.draft.folder?.sshEnvironmentId);
const mcpProject = computed(() => isLocal.value ? props.draft.folder?.projectId ?? knownProject.value : null);
const computedValue = computed(() => {
  if (props.draft.runner === 'wsl') return t('workbenchSession.draftRunnerWsl');
  if (props.draft.runner === 'ssh') {
    const value = props.sshEnvironments.find(sshEnvironment => sshEnvironment.id === props.draft.folder?.sshEnvironmentId);
    return value ? value.name : t('workbenchSession.draftRunnerSsh');
  }
  return t('workbenchSession.draftRunnerLocal');
});
const modelValue2 = computed(() => props.draft.runner === 'ssh' && props.draft.folder?.sshEnvironmentId ? `ssh:${props.draft.folder.sshEnvironmentId}` : props.draft.runner === 'wsl' ? 'wsl' : 'local');
const disabled = computed(() => fn_tp(props.draft.folder) && (props.draft.runner ?? 'local') !== 'ssh');
const computedValue2 = computed(() => {
  if (disabled.value) return t('workbenchSession.draftNoFolder');
  const displayPath = props.draft.folder?.displayPath;
  return displayPath ? displayPath.replace(/[\\/]+$/, '').split(/[\\/]/).filter(Boolean).pop() || displayPath : t('workbenchSession.draftFolderPlaceholder');
});
const computedValue3 = computed(() => {
  const set21 = new Set(),
    list = [];
  for (const recentProject of props.recentProjects) {
    if (fn_la(recentProject.rootPath) || recentProject.noFolder) continue;
    const lowerCase = recentProject.rootPath.replace(/[\\/]+$/, '').toLowerCase();
    if (!set21.has(lowerCase) && (set21.add(lowerCase), list.push(recentProject), list.length >= 8)) break;
  }
  return list;
});
const options = computed(() => {
  const list = [];
  // Chats without a folder have a mode of their own.
  if (appMode.value === 'chat') {
    list.push({
      value: noFolderText,
      label: t('workbenchSession.draftNoFolder'),
      description: t('workbenchSession.draftNoFolderDesc'),
      testId: 'workbench-draft-no-folder'
    });
  }
  for (const item of computedValue3.value) {
    list.push({
      value: item.id,
      label: item.title,
      description: item.rootPath,
      group: t('workbenchSession.draftRecentFolders')
    });
  }
  return list;
});
const modelValue3 = computed(() => {
  if (disabled.value) return noFolderText;
  const folder = props.draft.folder;
  if (!folder) return '';
  const value = computedValue3.value.find(item => item.id === folder.projectId || item.rootPath === folder.displayPath);
  return value ? value.id : folder.displayPath;
});
watch([() => props.draft.folder?.displayPath, () => disabled.value, open2], ([,, arg]) => {
  if (!arg) {
    searchTerm.value = props.draft.folder ? computedValue2.value : '';
    state2.value = false;
  }
}, {
  immediate: true
});
const placeholder = computed(() => disabled.value ? t('workbenchSession.draftNoFolderMessagePlaceholder') : props.draft.folder ? t('workbenchSession.draftFolderMessagePlaceholder') : t('workbenchSession.messagePlaceholder'));
const computedValue4 = computed(() => !disabled.value && (props.draft.runner ?? 'local') !== 'ssh' && !!props.draft.folder && props.isGitRepo);
// Until the first conversation: something to click for people who do not know what to write.
const EXAMPLES = ['summarize', 'report', 'improve'];
const showExamples = computed(() => props.firstVisit && appMode.value === 'chat' && !props.draft.text && !props.attachments.length && !props.sending && !props.askFolder && !props.error);
function useExample(name) {
  // The file picker opens only during the click itself.
  if (name === 'summarize') composerRef.value?.pickFiles();
  emit('update:text', t(`workbenchSession.examples.${name}.text`));
  nextTick(() => composerRef.value?.focusEnd());
}
let count = 0;
function handlePointerup() {
  count = Date.now();
}
function handleUpdateModelValue(arg) {
  if (arg === 'local') {
    emit('selectRunner', 'local');
    return;
  }
  if (arg === 'wsl') {
    if (!props.isWindows) return;
    emit('selectRunner', 'wsl');
    return;
  }
  if (arg.startsWith('ssh:')) {
    const value = arg.slice(4),
      value2 = props.sshEnvironments.find(sshEnvironment => sshEnvironment.id === value);
    if (value2) {
      emit('selectSsh', value2);
    }
  }
}
function fn(arg, arg2 = false) {
  arg2 || Date.now() - count < 1000 || (handleUpdateModelValue(arg), open.value = false);
}
function handleUpdateModelValue2(arg) {
  if (arg === noFolderText) {
    emit('selectNoFolder');
    open2.value = false;
    return;
  }
  const value = computedValue3.value.find(item => item.id === arg);
  if (value) {
    emit('selectProject', value);
    open2.value = false;
  }
}
function chooseFolderFirst() {
  if (props.nativePicker) {
    emit('chooseAndSend');
    return;
  }
  open2.value = true;
  handleClick();
}
function handleClick() {
  if (props.nativePicker) {
    open2.value = false;
    emit('chooseFolder');
    return;
  }
  state2.value = true;
}
function handleClick2() {
  const value = modelValue.value.trim();
  if (value) {
    emit('useRawPath', value);
    modelValue.value = '';
    state2.value = false;
    open2.value = false;
  }
}
function fn2() {
  props.sending || emit('toggleWorktree', !props.worktreeChecked);
}
const host = useWorkbenchHost();
const shortcuts = inject(const_Ad2, null);
const helpOpen = ref(false);
// Commands that work before the session exists; the others need its conversation.
const slashActions = {
  config: () => openSettings('workbench'),
  permissions: () => {
    openSettings('workbench');
    revealSetting('workbench-approval-rules');
  },
  plugins: () => openSettings('wb-plugins'),
  account: () => openSettings('wb-account'),
  appearance: () => openSettings('wb-appearance'),
  resume: arg => openResume(arg),
  help: () => {
    helpOpen.value = true;
  },
  model: () => composerRef.value?.openMenu('model'),
  effort: () => composerRef.value?.openMenu('effort')
};
const slashItems = computed(() => buildSlashCommands({
  draft: true,
  own: [...(folderSetup.state.names?.commands ?? []), ...(folderSetup.state.names?.skills ?? [])],
  actions: new Set(Object.keys(slashActions))
}));
// Another folder may not have the subagent that was chosen.
watch(() => folderSetup.state.names, names => {
  if (names && props.draft.agent && !names.agents.includes(props.draft.agent)) emit('setAgent', null);
});
function handleSend(message) {
  const slash = resolveSlash(message.text, {
    draft: true
  });
  if (slash.kind === 'action' && slashActions[slash.action]) {
    emit('update:text', '');
    slashActions[slash.action](slash.arg);
    return;
  }
  if (/^\/loop(?:\s|$)/i.test(message.text.trim())) {
    toast2.info(t('workbenchLoop.errors.needsSession'));
    return;
  }
  emit('send', message);
}
function openShortcuts() {
  helpOpen.value = false;
  nextTick(() => shortcuts?.commands.dispatch({
    id: 'help'
  }));
}
const mentionSearch = createMentionSearch((text2, limit) => host.api.searchFiles(props.draft.folder.projectId, text2, {
  folderHandle: props.draft.folder.folderHandle,
  limit
}));
const {
  known: mentionCandidates,
  results: mentionResults,
  loading: mentionLoading
} = mentionSearch;
function handleMentionQuery(text2) {
  if (props.draft.folder?.projectId || props.draft.folder?.folderHandle) mentionSearch.query(text2);else mentionResults.value = [];
}
const draftEl = ref(null);
const dropping = useFileDrop(() => draftEl.value, {
  enabled: () => !props.sending,
  onFiles: files => {
    emit('filesSelected', files);
    composerRef.value?.focus();
  }
});
defineExpose({
  focus: () => composerRef.value?.focus(),
  send: () => composerRef.value?.send(),
  greet: () => {
    greeting.value = pickGreeting();
    visit.value++;
    messageSent.value = false;
  }
});
</script>

<template>
  <section ref="draftEl" class="wb-draft" data-testid="workbench-new-session-draft">
    <div v-if="dropping" class="wb-session__drop" data-testid="workbench-drop-overlay">
      <p>{{ t('wbCompose.drop') }}</p>
    </div>
    <SlashInfoDialog
      :open="helpOpen"
      mode="help"
      :commands="slashItems"
      @close="helpOpen = false"
      @shortcuts="openShortcuts"
    />
    <Transition name="wb-snow">
      <SnowFall v-if="greeting === 'greetingSnow' &amp;&amp; !messageSent" />
      <SunShine v-else-if="greeting === 'greetingSun' &amp;&amp; !messageSent" />
    </Transition>
    <header class="wb-draft__header">
      <h1 class="wb-draft__greeting">{{ t(`workbenchShell.page.${greeting}`) }}</h1>
      <p class="wb-draft__sub">{{ t(appMode === 'chat' ? 'workbenchSession.draftChatHint' : 'workbenchSession.draftWelcomeHint') }}</p>
    </header>
    <div class="wb-draft__composer">
      <WbAlert
        v-if="deprecatedDefaultNotice"
        variant="warning"
        role="status"
        class="wb-draft__notice"
        data-testid="workbench-deprecated-default-notice"
        :description="deprecatedDefaultNotice"
      >
        <template #action>
          <WbButton
            variant="ghost"
            size="xs"
            data-testid="workbench-deprecated-default-dismiss"
            @click="emit('dismissDeprecatedNotice')"
          >{{ t('workbenchSession.dismiss') }}</WbButton>
        </template>
      </WbAlert>
      <GitMissingNotice v-if="isWindows &amp;&amp; appMode === 'code' &amp;&amp; computedValue4" :key="draft.folder.displayPath" class="wb-draft__notice" />
      <WorkbenchFolderTrustCard
        v-if="folderSetup.visible.value"
        class="wb-draft__notice"
        :setup="folderSetup.state.setup"
        :busy="folderSetup.state.busy"
        :error="folderSetup.state.error"
        @decide="folderSetup.decide"
      />
      <WorkbenchProjectMcpCard v-if="mcpProject" class="wb-draft__notice" :project-id="mcpProject" />
      <LowBalanceNotice class="wb-draft__notice" />
      <WbAlert
        v-if="askFolder"
        variant="default"
        role="status"
        class="wb-draft__notice"
        data-testid="workbench-draft-ask-folder"
      >
        <div class="wb-draft__ask">
          <span>{{ t('workbenchSession.draftAskFolder') }}</span>
          <div class="wb-draft__ask-actions">
            <WbButton size="xs" :disabled="sending || picking || isUploading(attachments)" data-testid="workbench-draft-chat-instead" @click="emit('chatInstead')">{{ t('workbenchSession.draftChatInstead') }}</WbButton>
            <WbButton variant="outline" size="xs" :disabled="sending || picking || isUploading(attachments)" data-testid="workbench-draft-ask-choose" @click="chooseFolderFirst">{{ t('workbenchSession.draftAskChoose') }}</WbButton>
          </div>
        </div>
      </WbAlert>
      <WorkbenchComposer
        ref_key="composerRef"
        ref="composerRef"
        :model-value="draft.text"
        :placeholder="placeholder"
        :attachments="attachments"
        :models="models"
        :channels="channels"
        :model="draft.model"
        :effort="draft.effort"
        :model-loading="modelLoading"
        :refresh-catalog="refreshCatalog"
        :fallback-efforts="fallbackEfforts"
        :permission-mode="draft.permissionMode"
        :available-modes="availableModes"
        :allow-bypass="allowBypass"
        :sending="sending"
        :error="error"
        :show-context-ring="false"
        :pet="{ sessionKey: `new-${visit}`, weather: { greetingSnow: 'snow', greetingSun: 'sun' }[greeting], status: sending ? 'running' : error ? 'error' : 'idle' }"
        :additional-folders="additionalFolders"
        :can-add-folder="(draft.runner ?? 'local') !== 'ssh'"
        :native-folder-picker="nativePicker"
        :github-issues-status="disabled ? { available: false, reason: 'no_folder' } : githubIssuesStatus"
        :load-github-issues="loadGithubIssues"
        :plugin-menu-items="pluginMenuItems"
        @update:modelValue="emit('update:text', $event)"
        :slash-items="slashItems"
        :resource-project="isLocal ? mcpProject : undefined"
        :agents="folderSetup.state.names?.agents ?? []"
        :session-agent="isLocal ? draft.agent : null"
        :agent-for-session="isLocal"
        @set-agent="emit('setAgent', $event)"
        :mention-candidates="mentionCandidates"
        :mention-results="mentionResults"
        :mention-loading="mentionLoading"
        @mention-query="handleMentionQuery"
        @send="handleSend"
        @set-model="emit('setModel', $event)"
        :ultracode="ultracode"
        @set-effort="emit('setEffort', $event)"
        @set-ultracode="emit('setUltracode', $event)"
        @set-permission-mode="emit('setPermissionMode', $event)"
        @open-bypass-settings="emit('openBypassSettings')"
        @add-folder="emit('addFolder', $event)"
        @remove-additional-folder="emit('removeAdditionalFolder', $event)"
        @open-plugins-settings="emit('openPluginsSettings')"
        @files-selected="emit('filesSelected', $event)"
        @remove-attachment="emit('removeAttachment', $event)"
        @retry-attachment="emit('retryAttachment', $event)"
      >
        <template #bottom-left>
          <div v-if="appMode === 'code'" class="wb-draft__left">
            <WbSelect
              v-model:open="open"
              :model-value="modelValue2"
              trigger-variant="ghost"
              size="sm"
              side="top"
              align="start"
              :disabled="sending"
              :aria-label="t('workbenchSession.draftRunnerAria')"
              data-testid="workbench-draft-runner"
              content-test-id="workbench-draft-runner-menu"
              @update:modelValue="handleUpdateModelValue"
            >
              <SelectGroup data-slot="select-group">
                <SelectItem
                  class="wb-select-item"
                  value="local"
                  :text-value="t('workbenchSession.draftRunnerLocal')"
                  data-slot="select-item"
                  @pointerup="handlePointerup"
                  @click="fn('local')"
                >
                  <SelectItemIndicator class="wb-select-indicator">
                    <svg
                      aria-hidden="true"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                    </svg>
                  </SelectItemIndicator>
                  <span class="wb-draft__opt-row">
                    <LaptopIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    <SelectItemText class="wb-select-item-text">{{ t('workbenchSession.draftRunnerLocal') }}</SelectItemText>
                  </span>
                </SelectItem>
                <SelectItem
                  class="wb-select-item"
                  value="wsl"
                  :disabled="!isWindows"
                  :text-value="t('workbenchSession.draftRunnerWsl')"
                  data-slot="select-item"
                  @pointerup="handlePointerup"
                  @click="fn('wsl', !isWindows)"
                >
                  <SelectItemIndicator class="wb-select-indicator">
                    <svg
                      aria-hidden="true"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                    </svg>
                  </SelectItemIndicator>
                  <span class="wb-draft__opt-row">
                    <TerminalIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    <span class="wb-draft__opt-body">
                      <SelectItemText class="wb-select-item-text">{{ t('workbenchSession.draftRunnerWsl') }}</SelectItemText>
                      <span v-if="!isWindows" class="wb-draft__opt-hint">{{ t('workbenchSession.draftWslUnavailable') }}</span>
                    </span>
                  </span>
                </SelectItem>
              </SelectGroup>
              <template v-if="sshEnvironments.length">
                <SelectSeparator class="wb-select-separator" data-slot="select-separator" />
                <SelectGroup data-slot="select-group">
                  <SelectItem
                    v-for="sshEnvironment in sshEnvironments"
                    :key="sshEnvironment.id"
                    class="wb-select-item"
                    :value="`ssh:${sshEnvironment.id}`"
                    :disabled="disabled"
                    :text-value="sshEnvironment.name"
                    data-slot="select-item"
                    @pointerup="handlePointerup"
                    @click="fn(`ssh:${sshEnvironment.id}`, disabled)"
                  >
                    <SelectItemIndicator class="wb-select-indicator">
                      <svg
                        aria-hidden="true"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
                      </svg>
                    </SelectItemIndicator>
                    <span class="wb-draft__opt-row">
                      <ServerIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                      <span class="wb-draft__opt-body">
                        <SelectItemText class="wb-select-item-text">{{ sshEnvironment.name }}</SelectItemText>
                        <span class="wb-draft__opt-hint">{{ disabled ? t('workbenchSession.draftNoFolderSshDisabled') : sshEnvironment.remoteFolder }}</span>
                      </span>
                    </span>
                  </SelectItem>
                </SelectGroup>
              </template>
              <template #value>
                <span class="wb-draft__select-val">
                  <TerminalIcon v-if="draft.runner === 'wsl'" :size="14" :stroke-width="1.75" aria-hidden="true" />
                  <ServerIcon
                    v-else-if="draft.runner === 'ssh'"
                    :size="14"
                    :stroke-width="1.75"
                    aria-hidden="true"
                  />
                  <LaptopIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
                  <span class="wb-draft__chip-text">{{ computedValue }}</span>
                </span>
              </template>
              <template v-if="!disabled" #footer="{ close }">
                <button type="button" class="wb-draft__footer-btn" @click="close(), emit('openWizard');">
                  <ServerIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                  <span>{{ t('workbenchSession.draftManageSsh') }}</span>
                </button>
              </template>
            </WbSelect>
            <WbTooltip
              :text="disabled ? t('workbenchSession.draftNoFolderDesc') : draft.folder?.displayPath || t('workbenchSession.chooseFolder')"
              side="top"
            >
              <span class="wb-draft__folder-wrap" :class="{ 'is-unselected': !draft.folder }">
                <WbCombobox
                  v-model:open="open2"
                  :search-term="searchTerm"
                  @update:searchTerm="searchTerm = $event"
                  :model-value="modelValue3"
                  :display-label="draft.folder ? computedValue2 : ''"
                  :options="options"
                  :placeholder="t('workbenchSession.draftFolderPlaceholder')"
                  :empty-text="t('workbenchSession.noResults')"
                  variant="ghost"
                  size="sm"
                  side="top"
                  align="start"
                  :disabled="sending || picking"
                  :aria-label="t('workbenchSession.draftFolderAria')"
                  :trigger-label="t('workbenchSession.draftFolderAria')"
                  data-testid="workbench-draft-folder"
                  content-test-id="workbench-draft-folder-menu"
                  @update:modelValue="handleUpdateModelValue2"
                >
                  <template #leading>
                    <FolderIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                  </template>
                  <template #footer>
                    <button
                      type="button"
                      class="wb-draft__footer-btn"
                      data-testid="workbench-draft-choose-folder"
                      @click="handleClick"
                    >
                      <FolderOpenIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                      <span>{{ t('workbenchSession.draftFolderChoose') }}</span>
                    </button>
                    <div v-if="state2" class="wb-draft__raw" @click.stop>
                      <WbInput
                        v-model="modelValue"
                        size="sm"
                        :placeholder="t('workbenchShell.wizard.devPathPlaceholder')"
                        data-testid="workbench-draft-raw-path"
                        @keydown.enter.prevent="handleClick2"
                      />
                      <WbButton
                        variant="outline"
                        size="sm"
                        :disabled="!modelValue.trim()"
                        data-testid="workbench-draft-raw-use"
                        @click="handleClick2"
                      >{{ t('workbenchShell.wizard.usePath') }}</WbButton>
                    </div>
                  </template>
                </WbCombobox>
              </span>
            </WbTooltip>
            <WbTooltip v-if="computedValue4" :text="t('workbenchSession.draftWorktree')" side="top">
              <div
                class="wb-draft__worktree"
                :class="{ 'is-disabled': sending }"
                data-testid="workbench-draft-worktree"
              >
                <WbCheckbox
                  :id="id"
                  :model-value="worktreeChecked"
                  :disabled="sending"
                  data-testid="workbench-draft-worktree-input"
                  @update:modelValue="emit('toggleWorktree', $event)"
                />
                <label :for="id" class="wb-draft__worktree-label" @click.prevent="fn2">{{ t('workbenchSession.draftWorktree') }}</label>
              </div>
            </WbTooltip>
          </div>
        </template>
        <template v-if="$slots['collab-bar']" #collab-bar>
          <slot name="collab-bar" />
        </template>
      </WorkbenchComposer>
      <div v-if="showExamples" class="wb-draft__examples" data-testid="workbench-draft-examples">
        <WbButton
          v-for="example in EXAMPLES"
          :key="example"
          variant="outline"
          size="sm"
          :data-testid="`workbench-draft-example-${example}`"
          @click="useExample(example)"
        >{{ t(`workbenchSession.examples.${example}.label`) }}</WbButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wb-draft {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 28px;
  justify-content: center;
  min-width: 0;
  padding: 24px 0 10vh;
  width: 100%;
}

.wb-draft__header {
  display: grid;
  gap: 8px;
  justify-items: center;
  padding: 0 24px;
  /* above the snow */
  position: relative;
  text-align: center;
}

.wb-draft__greeting {
  color: var(--wb-fg-0);
  font: 400 30px/1.3 var(--font-content);
  margin: 0;
}

.wb-draft__sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.45;
  margin: 0;
}

.wb-draft__composer {
  box-sizing: border-box;
  min-width: 0;
  padding: 0 24px;
  position: relative;
  width: min(880px,100%);
}

/* Out of the flow, so that nothing moves when it goes. */
.wb-draft__examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  left: 24px;
  position: absolute;
  right: 24px;
  top: calc(100% + 12px);
}

.wb-draft__notice {
  margin-bottom: 10px;
}

.wb-draft__ask {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  justify-content: space-between;
}

.wb-draft__ask-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wb-draft__left {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.wb-draft__select-val {
  align-items: center;
  display: inline-flex;
  gap: 5px;
  max-width: 180px;
  min-width: 0;
}

.wb-draft__chip-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-draft__opt-row {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  grid-column: 2;
  min-width: 0;
}

.wb-draft__opt-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wb-draft__opt-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-draft__folder-wrap {
  align-items: center;
  display: inline-flex;
  min-width: 0;
}

.wb-draft__folder-wrap :deep(.wb-combobox-anchor) {
  max-width: 340px;
  min-width: 0;
  width: auto;
}

.wb-draft__folder-wrap.is-unselected :deep(.wb-combobox-anchor.is-ghost) {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border-control);
}

.wb-draft__folder-wrap.is-unselected :deep(.wb-combobox-anchor.is-ghost:hover) {
  border-color: var(--wb-border-hover);
}

.wb-draft__folder-wrap :deep(.wb-combobox-input) {
  field-sizing: content;
  flex: 0 1 auto;
  max-width: 280px;
  min-width: 44px;
  text-overflow: ellipsis;
  /* The width of the text alone is rounded down on some screens, which slices the last letter. */
  width: calc-size(auto, size + 3px);
}

.wb-draft__footer-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 4px 10px 4px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-draft__footer-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-draft__footer-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-draft__raw {
  align-items: center;
  display: flex;
  gap: 6px;
  padding: 6px 4px 2px;
}

.wb-draft__worktree {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 6px;
  height: var(--wb-h-sm);
  padding: 0 7px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-draft__worktree:hover:not(.is-disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-draft__worktree.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.wb-draft__worktree-label {
  cursor: pointer;
  line-height: 24px;
}

.wb-draft__worktree.is-disabled .wb-draft__worktree-label {
  cursor: not-allowed;
}

@media (max-width:640px) {
  .wb-draft__greeting {
    font-size: 25px;
  }
}

html.lite .wb-draft__footer-btn,
html.lite .wb-draft__worktree {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-draft__footer-btn,
  .wb-draft__worktree {
    transition: none !important;
  }
}
</style>
