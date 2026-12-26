<script setup lang="ts">
import { BookOpenIcon, CodeIcon, FolderIcon, Layers3Icon, StarIcon } from "lucide-vue-next";
import { computed, inject, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";
import { fn_Gxe, fn_Wxe } from "@/shared/lib/workbenchSettings.js";
import WbTabs from "@/shared/WbTabs.vue";
import SshEnvironmentFlow from "@/ssh/SshEnvironmentFlow.vue";
import SshProvisionPanel from "@/ssh/SshProvisionPanel.vue";
import ProjectSwitch from "@/ssh/ProjectSwitch.vue";
import ProjectDefaultsForm from "@/ssh/ProjectDefaultsForm.vue";
import ProjectChoiceMenu from "@/ssh/ProjectChoiceMenu.vue";
import { const_Qr, fn_qr } from "@/ssh/lib/orchestratorApi.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  projectId: {},
  projectTitle: {},
  models: {},
  runnerEfforts: {
    default: () => []
  },
  // The page to start on, e.g. 'memory' for the /memory command.
  initialPane: {
    default: 'general'
  }
});
const emit = defineEmits(['close', 'saved', 'changed']);
const {
  t,
  locale
} = useI18n();
const fn = arg => t(`workbenchLead.project.${arg}`);
const value = inject(const_Qr, null) ?? fn_qr();
const lead = value.lead;
const list = ['general', 'memory', 'environment', 'plugins', 'usage'];
const dataProjectPane = ref('general');
const value2 = {
  folder: FolderIcon,
  book: BookOpenIcon,
  code: CodeIcon,
  layers: Layers3Icon,
  star: StarIcon
};
const settingsResult = ref(null);
const modelValue = ref(fn_Wxe(null));
const state = ref({
  title: '',
  goal: '',
  instructions: ''
});
const disabled = ref(false);
const description = ref('');
const open2 = ref(false);
const state2 = ref([]);
const label = ref(null);
const text = ref('');
const text2 = ref('');
const usageResult = ref(null);
const tabs = computed(() => list.map(dataProjectTab => ({
  id: dataProjectTab,
  label: fn(dataProjectTab),
  disabled: disabled.value,
  attrs: {
    'data-project-tab': dataProjectTab
  }
})));
const computedValue = computed(() => Object.fromEntries(Object.entries(state.value).filter(([arg, arg2]) => arg2 !== settingsResult.value?.[arg])));
const computedValue2 = computed(() => Object.keys(computedValue.value).length > 0);
const { asking, close, keep, discard } = useUnsaved(() => !!settingsResult.value && computedValue2.value || !!label.value && text.value !== text2.value, () => emit('close'));
const computedValue3 = computed(() => {
  const currency = usageResult.value?.currency;
  return currency && currency.trim() ? currency.trim() : fn('cost');
});
function handleClick() {
  if (settingsResult.value) {
    const {
      title,
      goal,
      instructions
    } = settingsResult.value;
    state.value = {
      title,
      goal,
      instructions
    };
  }
}
async function fn2(arg) {
  if (!disabled.value) {
    disabled.value = true;
    description.value = '';
    try {
      await arg();
    } catch (error) {
      description.value = error instanceof Error ? error.message : String(error);
    } finally {
      disabled.value = false;
    }
  }
}
const state3 = ref(false);
async function handleChanged() {
  settingsResult.value = await lead.settings(props.projectId);
}
watch(() => props.projectId, async (arg, arg2, arg3) => {
  let value3 = true;
  arg3(() => {
    value3 = false;
  });
  disabled.value = true;
  description.value = '';
  label.value = null;
  settingsResult.value = null;
  dataProjectPane.value = 'general';
  try {
    const [value4, value5] = await Promise.all([lead.settings(arg), lead.projectDefaults(arg)]);
    if (!value3) return;
    settingsResult.value = value4;
    modelValue.value = fn_Wxe(value5);
    handleClick();
    if (props.initialPane !== 'general') {
      disabled.value = false;
      handleUpdateModelValue(props.initialPane);
    }
  } catch (error) {
    if (value3) {
      description.value = String(error);
    }
  } finally {
    if (value3) {
      disabled.value = false;
    }
  }
}, {
  immediate: true
});
function handleUpdateModelValue(arg) {
  const value3 = arg;
  dataProjectPane.value = value3;
  open2.value = false;
  fn2(async () => {
    if (value3 === 'memory') {
      state2.value = await lead.memory(props.projectId);
    }
    if (value3 === 'usage') {
      usageResult.value = await lead.usage(props.projectId);
    }
  });
}
function fn3(arg, arg2 = {}) {
  return lead.projectCommand(props.projectId, arg, arg2);
}
function fn4(patch) {
  return fn2(async () => {
    await fn3('project.update', {
      patch
    });
    await handleChanged();
    emit('changed', 'project.update');
  });
}
function fn5(arg, arg2) {
  const pluginIds = settingsResult.value?.pluginIds ?? [];
  return fn4({
    pluginIds: arg2 ? [...pluginIds, arg] : pluginIds.filter(pluginId => pluginId !== arg)
  });
}
function handleUpdateModelValue2(arg) {
  return fn2(async () => {
    const value3 = await lead.updateDefaults(props.projectId, fn_Gxe(modelValue.value, arg));
    modelValue.value = fn_Wxe(value3);
    emit('saved', value3);
  });
}
function fn6(arg) {
  return fn2(async () => {
    await fn3(arg, arg === 'project.delete' ? {
      confirm: true
    } : {});
    emit('changed', arg);
    if (['project.delete', 'project.archive', 'project.unarchive'].includes(arg)) {
      emit('close');
    } else {
      await handleChanged();
    }
  });
}
function fn7(value3) {
  return fn2(async () => {
    const value4 = await lead.memoryFile(props.projectId, value3);
    label.value = value3;
    text2.value = value4.text;
    text.value = value4.text;
  });
}
function fn8(arg = false) {
  return fn2(async () => {
    if (label.value) {
      await fn3(arg ? 'project.memory.delete' : 'project.memory.write', {
        name: label.value,
        ...(arg ? {} : {
          text: text.value
        })
      });
      if (arg) {
        label.value = null;
      } else {
        text2.value = text.value;
      }
      state2.value = await lead.memory(props.projectId);
    }
  });
}
function fn9(path) {
  return fn2(async () => {
    if (path) {
      await fn3('project.folder.remove', {
        path
      });
    } else {
      const folderHandle = await value.pickFolder?.();
      if (!folderHandle) return;
      await fn3('project.folder.add', {
        folderHandle
      });
    }
    await handleChanged();
  });
}
function handleClick2() {
  open2.value = false;
  fn6('project.delete');
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="t('workbenchLead.defaults.title')"
    :description="settingsResult?.title || projectTitle"
    :close-label="t('workbenchLead.defaults.close')"
    data-project-settings=""
    @update:open="$event || close()"
  >
    <div class="wb-psd-body">
      <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
      <WbTabs
        :model-value="dataProjectPane"
        :tabs="tabs"
        variant="underline"
        :aria-label="t('workbenchLead.defaults.title')"
        class="wb-psd-tabs"
        @update:modelValue="handleUpdateModelValue"
      />
      <WbAlert v-if="description" variant="danger" :description="description" />
      <div v-if="!settingsResult &amp;&amp; disabled" class="wb-psd-skeleton">
        <WbSkeleton height="44px" />
        <WbSkeleton height="84px" />
      </div>
      <fieldset
        v-for="item in settingsResult ? [settingsResult] : []"
        key="pane"
        :disabled="disabled"
        class="project-pane"
        :data-project-pane="dataProjectPane"
      >
        <template v-if="dataProjectPane === 'general'">
          <WbFrame class="wb-psd-card">
            <WbField :label="fn('name')">
              <WbInput
                :model-value="state.title"
                data-project-name=""
                maxlength="200"
                @update:modelValue="state.title = $event;"
              />
            </WbField>
            <div class="wb-psd-icon-row" :aria-label="fn('icon')">
              <span class="wb-psd-field-label">{{ fn('icon') }}</span>
              <div class="wb-psd-icon-choices">
                <WbTooltip v-for="(item2, icon) in value2" :key="icon" :text="fn(icon)">
                  <WbButton
                    :variant="item.icon === icon ? 'secondary' : 'outline'"
                    size="icon-sm"
                    :aria-label="fn(icon)"
                    :aria-pressed="item.icon === icon"
                    @click="fn4({ icon })"
                  >
                    <component :is="item2" :size="16" :stroke-width="1.75" />
                  </WbButton>
                </WbTooltip>
              </div>
            </div>
            <WbField :label="fn('goal')">
              <WbTextarea
                :model-value="state.goal"
                data-goal=""
                maxlength="8000"
                :rows="3"
                @update:modelValue="state.goal = $event;"
              />
            </WbField>
          </WbFrame>
          <WbFrame class="wb-psd-card">
            <ProjectDefaultsForm
              :model-value="modelValue"
              :models="models"
              :runner-efforts="runnerEfforts"
              :disabled="disabled"
              @update:modelValue="handleUpdateModelValue2"
            />
          </WbFrame>
          <WbFrame class="wb-psd-card">
            <ProjectSwitch
              :model-value="item.autoContinue"
              :disabled="disabled"
              :label="fn('autoContinue')"
              data-auto-continue=""
              @update:modelValue="fn4({ autoContinue: $event })"
            />
            <ProjectChoiceMenu
              data-lifecycle=""
              :model-value="String(item.lifecycleDays)"
              :disabled="disabled"
              :label="fn('lifecycle')"
              :options="[0, 3, 7, 14].map(item2 => ({ value: String(item2), label: item2 ? t('workbenchLead.project.days', { n: item2 }) : fn('never') }))"
              @update:modelValue="fn4({ lifecycleDays: Number($event) })"
            />
          </WbFrame>
          <div class="project-buttons">
            <WbBlocked :reason="item.archived || item.paused ? fn('restartNotNow') : item.leadSessionId ? '' : fn('restartNoLead')">
              <WbButton
                variant="outline"
                size="sm"
                :disabled="!item.leadSessionId || item.paused || item.archived"
                @click="fn6('session.lead.restart')"
              >{{ fn('restart') }}</WbButton>
            </WbBlocked>
            <WbButton variant="outline" size="sm" @click="fn6(item.paused ? 'project.resume' : 'project.pause')">{{ fn(item.paused ? 'resume' : 'pause') }}</WbButton>
            <WbButton
              variant="outline"
              size="sm"
              @click="fn6(item.archived ? 'project.unarchive' : 'project.archive')"
            >{{ fn(item.archived ? 'unarchive' : 'archive') }}</WbButton>
            <WbButton variant="destructive-outline" size="sm" data-project-delete="" @click="open2 = true">{{ fn('delete') }}</WbButton>
          </div>
          <WbAlertDialog
            :open="open2"
            :title="fn('delete')"
            :description="fn('deleteQuestion')"
            @update:open="$event || (open2 = false);"
          >
            <template #actions>
              <WbButton variant="outline" @click="open2 = false">{{ fn('cancel') }}</WbButton>
              <WbButton variant="destructive" data-project-confirm-delete="" @click="handleClick2">{{ fn('confirmDelete') }}</WbButton>
            </template>
          </WbAlertDialog>
        </template>
        <template v-else-if="dataProjectPane === 'memory'">
          <div v-if="$slots.instructions" class="wb-psd-section">
            <h3 class="wb-psd-subhead">{{ t('wbMemoryFiles.loaded') }}</h3>
            <slot name="instructions" />
          </div>
          <WbField :label="fn('instructions')">
            <WbTextarea
              :model-value="state.instructions"
              data-instructions=""
              maxlength="16000"
              :rows="5"
              @update:modelValue="state.instructions = $event;"
            />
          </WbField>
          <details class="wb-psd-details">
            <summary>{{ fn('exact') }}</summary>
            <WbScrollArea max-height="200px">
              <pre class="wb-psd-pre">{{ item.exactInstructions }}</pre>
            </WbScrollArea>
          </details>
          <div class="wb-psd-section">
            <h3 class="wb-psd-subhead">{{ fn('memoryFiles') }}</h3>
            <p v-if="!state2.length" class="wb-psd-muted">{{ fn('emptyMemory') }}</p>
            <WbFrame v-else class="wb-psd-list">
              <button
                v-for="item2 in state2"
                :key="item2.name"
                type="button"
                class="file-row"
                @click="fn7(item2.name)"
              >{{ item2.name }}</button>
            </WbFrame>
          </div>
          <WbFrame v-if="label" class="wb-psd-card">
            <WbField :label="label">
              <WbTextarea
                :model-value="text"
                data-memory-content=""
                :rows="7"
                class="wb-psd-mono"
                @update:modelValue="text = $event;"
              />
            </WbField>
            <div class="project-buttons">
              <WbBlocked :reason="text === text2 ? fn('noChanges') : ''">
                <WbButton variant="default" size="sm" :disabled="text === text2" @click="fn8()">{{ fn('save') }}</WbButton>
              </WbBlocked>
              <WbButton variant="outline" size="sm" @click="text = text2">{{ fn('discard') }}</WbButton>
              <WbButton variant="destructive-outline" size="sm" @click="fn8(true)">{{ fn('remove') }}</WbButton>
            </div>
          </WbFrame>
        </template>
        <template v-else-if="dataProjectPane === 'environment'">
          <WbFrame class="wb-psd-card">
            <WbField :label="fn('projectFolder')">
              <div class="wb-psd-inline-row">
                <WbInput readonly="" :model-value="item.rootPath" class="wb-psd-mono" />
                <WbButton variant="outline" size="sm" @click="fn6('project.folder.reveal')">{{ fn('reveal') }}</WbButton>
              </div>
            </WbField>
            <div class="wb-psd-section">
              <h3 class="wb-psd-subhead">{{ fn('folders') }}</h3>
              <div
                v-for="additionalDirectory in item.additionalDirectories"
                :key="additionalDirectory"
                class="folder-row"
              >
                <span class="wb-psd-mono">{{ additionalDirectory }}</span>
                <WbButton variant="ghost" size="xs" @click="fn9(additionalDirectory)">{{ fn('remove') }}</WbButton>
              </div>
              <div v-if="value.pickFolder">
                <WbButton variant="outline" size="sm" @click="fn9()">{{ fn('addFolder') }}</WbButton>
              </div>
            </div>
          </WbFrame>
          <WbFrame class="wb-psd-card">
            <ProjectChoiceMenu
              data-environment=""
              :model-value="item.environmentId || ''"
              :disabled="disabled"
              :label="fn('environment')"
              :options="[{ value: '', label: fn('none') }, ...item.environments.map(environment => ({ value: environment.id, label: environment.label }))]"
              @update:modelValue="fn4({ environmentId: $event || null })"
            />
            <div>
              <WbButton
                variant="outline"
                size="sm"
                data-ssh-environment-new=""
                :disabled="disabled"
                @click="state3 = true"
              >{{ t('workbenchW5.ssh.title') }}</WbButton>
            </div>
            <SshProvisionPanel
              management=""
              :project-id="projectId"
              :environment-id="item.environmentId ?? undefined"
              @changed="handleChanged"
            />
            <SshEnvironmentFlow
              v-if="state3"
              @created="state3 = false, handleChanged();"
              @cancel="state3 = false"
            />
            <ProjectChoiceMenu
              data-worktree=""
              :model-value="String(item.useWorktree)"
              :disabled="disabled"
              :label="fn('worktree')"
              :options="[{ value: 'null', label: fn('follow') }, { value: 'true', label: fn('on') }, { value: 'false', label: fn('off') }]"
              @update:modelValue="fn4({ useWorktree: $event === 'null' ? null : $event === 'true' })"
            />
          </WbFrame>
        </template>
        <template v-else-if="dataProjectPane === 'plugins'">
          <h3 class="wb-psd-subhead">{{ fn('installed') }}</h3>
          <p v-if="!item.plugins.length" class="wb-psd-muted">{{ fn('noPlugins') }}</p>
          <WbFrame v-else class="wb-psd-card">
            <ProjectSwitch
              v-for="plugin in item.plugins"
              :key="plugin.id"
              :model-value="item.pluginIds.includes(plugin.id)"
              :disabled="disabled"
              :label="plugin.label"
              :data-plugin="plugin.id"
              @update:modelValue="fn5(plugin.id, $event)"
            />
          </WbFrame>
        </template>
        <template v-else>
          <template v-for="item2 in usageResult ? [usageResult] : []" key="usage">
            <p v-if="!item2.sessions.length" class="wb-psd-muted">{{ fn('noUsage') }}</p>
            <template v-else>
              <div class="wb-psd-section">
                <h3 class="wb-psd-subhead">{{ fn('bySession') }}</h3>
                <WbFrame class="wb-psd-table-frame">
                  <table class="wb-psd-table">
                    <thead>
                      <tr>
                        <th>{{ fn('name') }}</th>
                        <th class="is-num">{{ fn('tokens') }}</th>
                        <th class="is-num">{{ computedValue3 }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="session in item2.sessions" :key="session.id">
                        <td>{{ session.lead ? fn('lead') + ' · ' : '' }}{{ session.title || session.id }}</td>
                        <td class="is-num">{{ session.tokens?.toLocaleString(locale) ?? '—' }}</td>
                        <td class="is-num">{{ session.costUsd ?? '—' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </WbFrame>
              </div>
              <div class="wb-psd-section">
                <h3 class="wb-psd-subhead">{{ fn('byModel') }}</h3>
                <WbFrame class="wb-psd-table-frame">
                  <table class="wb-psd-table">
                    <thead>
                      <tr>
                        <th>{{ fn('model') }}</th>
                        <th class="is-num">{{ fn('tokens') }}</th>
                        <th class="is-num">{{ computedValue3 }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="model in item2.models" :key="model.model || ''">
                        <td>{{ model.model || fn('unknown') }}</td>
                        <td class="is-num">{{ model.tokens?.toLocaleString(locale) ?? '—' }}</td>
                        <td class="is-num">{{ model.costUsd ?? '—' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </WbFrame>
              </div>
            </template>
          </template>
        </template>
      </fieldset>
    </div>
    <template #footer>
      <span class="wb-psd-future">{{ fn('future') }}</span>
      <div v-if="dataProjectPane === 'general' || dataProjectPane === 'memory'" class="project-buttons">
        <WbBlocked :reason="computedValue2 ? '' : fn('noChanges')">
          <WbButton variant="outline" size="sm" :disabled="disabled || !computedValue2" @click="handleClick">{{ fn('discard') }}</WbButton>
        </WbBlocked>
        <WbBlocked :reason="!computedValue2 ? fn('noChanges') : state.title.trim() ? '' : fn('noTitle')">
          <WbButton
            variant="default"
            size="sm"
            data-defaults-save=""
            :disabled="disabled || !computedValue2 || !state.title.trim()"
            @click="fn4(computedValue)"
          >{{ fn('save') }}</WbButton>
        </WbBlocked>
      </div>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-psd-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.wb-psd-tabs :deep(.wb-tabs__panels:empty) {
  display: none;
}

.wb-psd-skeleton {
  gap: 10px;
}

.project-pane,
.wb-psd-skeleton {
  display: flex;
  flex-direction: column;
}

.project-pane {
  border: 0;
  font-size: var(--wb-text-sm);
  gap: 14px;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.wb-psd-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
}

.wb-psd-icon-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
}

.wb-psd-field-label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-psd-icon-choices {
  gap: 6px;
}

.project-buttons,
.wb-psd-icon-choices {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.project-buttons {
  gap: 8px;
}

.wb-psd-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-psd-subhead {
  font-weight: 500;
}

.wb-psd-muted,
.wb-psd-subhead {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.wb-psd-details {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-psd-details summary {
  cursor: pointer;
  font-weight: 500;
  padding: 4px 0;
}

.wb-psd-pre {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 6px 0 0;
  overflow-wrap: anywhere;
  padding: 10px 12px;
  white-space: pre-wrap;
}

.wb-psd-list {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.file-row {
  background: transparent;
  border: 0;
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  padding: 8px 12px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.file-row:first-child {
  border-top: 0;
}

.file-row:hover {
  background: var(--wb-bg-hover);
}

.wb-psd-inline-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-psd-inline-row :deep(.wb-input) {
  flex: 1 1 auto;
}

.folder-row {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 6px 10px;
}

.folder-row span {
  overflow-wrap: anywhere;
}

.wb-psd-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-psd-table-frame {
  overflow: hidden;
  padding: 0;
}

.wb-psd-table {
  border-collapse: collapse;
  font-size: var(--wb-text-xs);
  width: 100%;
}

.wb-psd-table td,
.wb-psd-table th {
  border-top: 1px solid var(--wb-border);
  padding: 8px 12px;
  text-align: left;
}

.wb-psd-table thead tr th {
  background: var(--wb-bg-subtle);
  border-top: 0;
  color: var(--wb-fg-3);
  font-weight: 500;
}

.wb-psd-table .is-num {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.wb-psd-future {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin-inline-end: auto;
}
</style>
