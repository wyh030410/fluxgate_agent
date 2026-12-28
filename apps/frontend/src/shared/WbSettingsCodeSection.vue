<script setup lang="ts">
import { FolderOpenIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { const_Qh } from "@/shared/lib/modelRuntime.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { request } from "@/shared/lib/api.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { useSettingValue } from "@/shared/lib/usageApi.js";
import { modelName } from "@/workbench/lib/engineMessages.js";
import AdvancedSettingsSection from "@/shared/AdvancedSettingsSection.vue";
import WbSettingsCloudBadge from "@/shared/WbSettingsCloudBadge.vue";
import CollabDefaultsSection from "@/shared/CollabDefaultsSection.vue";
import { fn_commands } from "@/shared/lib/guideAndTour.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";

const NO_FALLBACK = '__none';

defineEmits(['navigate']);
const {
  t
} = useI18n();
const options3 = computed(() => [{
  value: 'in_project',
  label: t('wbSettings.code.worktreeInProject')
}, {
  value: 'custom',
  label: t('wbSettings.code.worktreeCustom')
}]);
const options4 = computed(() => [{
  value: 0,
  label: t('wbSettings.code.autoArchiveNever')
}, {
  value: 1,
  label: t('wbSettings.code.autoArchive1d')
}, {
  value: 3,
  label: t('wbSettings.code.autoArchive3d')
}, {
  value: 7,
  label: t('wbSettings.code.autoArchive7d')
}, {
  value: 30,
  label: t('wbSettings.code.autoArchive30d')
}]);
// Style files of the imported configuration.
const styleFiles = ref([]);
onMounted(async () => {
  try {
    styleFiles.value = (await request('GET', '/workbench/settings-behaviors/output-styles')).files;
  } catch {}
  // A chosen file that is gone (its import was removed) still shows its name.
  const chosen = String(modelValue9.value ?? '');
  if (chosen.startsWith('style:') && !styleFiles.value.some(file => file.id === chosen)) styleFiles.value = [...styleFiles.value, { id: chosen, name: chosen.slice(6) }];
});
const options5 = computed(() => [{
  value: 'default',
  label: t('wbSettings.code.outputStyleDefault')
}, {
  value: 'proactive',
  label: t('wbSettings.code.outputStyleProactive')
}, {
  value: 'concise',
  label: t('wbSettings.code.outputStyleConcise')
}, {
  value: 'explanatory',
  label: t('wbSettings.code.outputStyleExplanatory')
}, {
  value: 'learning',
  label: t('wbSettings.code.outputStyleLearning')
}, ...styleFiles.value.map(file => ({
  value: file.id,
  label: file.name
})), {
  value: 'custom',
  label: t('wbSettings.code.outputStyleCustom')
}]);
const options6 = computed(() => [{
  value: 'ask',
  label: t('wbSettings.code.offTopicAsk')
}, {
  value: 'new_session',
  label: t('wbSettings.code.offTopicNewSession')
}, {
  value: 'here',
  label: t('wbSettings.code.offTopicCurrent')
}]);
const {
  value: modelValue2,
  setValue
} = useSettingValue('worktree.branchPrefix', 'fluxgate/');
const {
  value: modelValue3,
  setValue: setValue2
} = useSettingValue('sessionStatus.enabled');
const {
  value: autoTitles,
  setValue: setAutoTitles
} = useSettingValue('sessionTitles.enabled');
const {
  value: modelValue4,
  setValue: setValue3
} = useSettingValue('transcript.viewMode', 'normal');
const {
  value: modelValue5,
  setValue: setValue4
} = useSettingValue('workflows.dynamic');
const {
  value: modelValue6,
  setValue: setValue5
} = useSettingValue('suggestions.enabled', true);
const {
  value: modelValue7,
  setValue: setValue6
} = useSettingValue('summaries.enabled');
const {
  value: agentSummaries,
  setValue: setAgentSummaries
} = useSettingValue('agents.progressSummaries');
const {
  value: askBeforeSwitch,
  setValue: setAskBeforeSwitch
} = useSettingValue('models.askBeforeSwitch');
const {
  value: fallbackModels,
  setValue: setFallbackModels
} = useSettingValue('defaults.fallbackModels');
const {
  value: defaultModel
} = useSettingValue('defaults.model');
const {
  value: modelValue8,
  setValue: setValue7
} = useSettingValue('unrelatedTask.mode');
const {
  value: modelValue9,
  setValue: setValue8
} = useSettingValue('outputStyle');
const {
  value: modelValue10,
  setValue: setValue9
} = useSettingValue('outputStyle.custom');
const {
  value,
  setValue: setValue10
} = useSettingValue('autoArchive.afterDays');
const {
  value: value2,
  setValue: setValue11
} = useSettingValue('worktree.root');
const state4 = ref(false);
const modelValue11 = computed(() => value2.value || state4.value ? 'custom' : 'in_project');
const {
  value: modelValue12,
  setValue: setValue12
} = useSettingValue('pr.autoCreate');
const {
  value: modelValue13,
  setValue: setValue13
} = useSettingValue('pr.createAsDraft');
const {
  value: modelValue14,
  setValue: setValue14
} = useSettingValue('pr.autoFix');
const {
  value: modelValue15,
  setValue: setValue15
} = useSettingValue('pr.autoArchive');
const {
  value: modelValue16,
  setValue: setValue16
} = useSettingValue('browser.enabled');
const {
  value: modelValue17,
  setValue: setValue17
} = useSettingValue('computerUse.enabled');
const {
  value: modelValue18,
  setValue: setValue18
} = useSettingValue('orchestrator.enabled', true);
const {
  value: modelValue19,
  setValue: setValue19
} = useSettingValue('keepAwake.enabled');
const { value: awakeForSchedules, setValue: setAwakeForSchedules } = useSettingValue('keepAwake.schedules');
const message = ref(null);
const busy = ref(false);
const defaults3 = computed(() => workbenchHost.settings.value?.account?.['defaults.collab'] ?? const_Qh);
const models2 = computed(() => workbenchHost.models.value?.models ?? []);
const channels = computed(() => workbenchHost.models.value?.channels ?? []);
const collabDefaults = computed(() => workbenchHost.models.value?.collabDefaults ?? null);
const workbenchConfig = computed(() => workbenchHost.models.value?.workbenchConfig ?? null);
const FALLBACK_MAX = 3;
// One picker per chosen model and one for the next, each without the models already taken.
const fallbackRows = computed(() => {
  const chosen = Array.isArray(fallbackModels.value) ? fallbackModels.value : [];
  return Array.from({
    length: Math.min(FALLBACK_MAX, chosen.length + 1)
  }, (_, index) => {
    const current = chosen[index] ?? '',
      free = models2.value.filter(model => model.available !== false && (model.id === current || model.id !== defaultModel.value && !chosen.includes(model.id)));
    return {
      value: current || NO_FALLBACK,
      options: [{
        value: NO_FALLBACK,
        label: t('wbSettings.code.fallbackNone')
      }, ...(current && !free.some(model => model.id === current) ? [{
        value: current,
        label: modelName(current)
      }] : []), ...free.map(model => ({
        value: model.id,
        label: modelName(model.id)
      }))]
    };
  });
});
function handleFallback(index, value3) {
  const chosen = [...(fallbackModels.value ?? [])];
  chosen.splice(index, 1, ...(value3 === NO_FALLBACK ? [] : [String(value3)]));
  setFallbackModels(chosen);
}
async function handleUpdate(defaults4) {
  if (!busy.value) {
    busy.value = true;
    message.value = null;
    try {
      const value3 = await fn_commands(workbenchHost, 'collab.defaults.set', {
        defaults: defaults4
      });
      if (value3.ok) {
        await workbenchHost.refreshSettings();
      } else {
        message.value = value3.error.message;
      }
    } finally {
      busy.value = false;
    }
  }
}
async function handleReset() {
  if (!busy.value) {
    busy.value = true;
    message.value = null;
    try {
      const value3 = await fn_commands(workbenchHost, 'collab.defaults.reset', {});
      if (value3.ok) {
        await workbenchHost.refreshSettings();
      } else {
        message.value = value3.error.message;
      }
    } finally {
      busy.value = false;
    }
  }
}
const workbenchHost = useWorkbenchHost();
const state5 = ref([]);
const description = ref('');
const disabled = ref(false);
const options7 = computed(() => [{
  value: 'normal',
  label: t('wbSettings.code.transcriptNormal'),
  testId: 'wb-code-transcript-normal'
}, {
  value: 'thinking',
  label: t('wbSettings.code.transcriptThinking'),
  testId: 'wb-code-transcript-thinking'
}, {
  value: 'verbose',
  label: t('wbSettings.code.transcriptVerbose'),
  testId: 'wb-code-transcript-verbose'
}]);
function fn(arg) {
  const value3 = arg.target.value.trim();
  setValue(value3);
}
function handleUpdateModelValue(arg) {
  setValue7(String(arg));
}
function handleUpdateModelValue2(arg) {
  setValue8(String(arg));
}
function fn2(arg) {
  setValue9(arg.target.value);
}
function handleUpdateModelValue3(arg) {
  setValue10(Number(arg));
}
function handleUpdateModelValue4(arg) {
  const value3 = String(arg);
  state4.value = value3 === 'custom';
  if (value3 === 'in_project') {
    setValue11(null);
  }
}
function fn3(arg) {
  const value3 = arg.target.value.trim();
  setValue11(value3 || null);
}
async function fn4() {
  try {
    const value3 = await window.studioDesktop?.workbench?.pickFolder?.();
    if (value3?.canceled) return;
    if (!value3?.ok || typeof value3.displayPath != 'string') throw new Error('unavailable');
    setValue11(value3.displayPath);
  } catch {
    description.value = t('wbSettings.code.folderActionFailed');
  }
}
async function fn5() {
  try {
    const value3 = await workbenchHost.api.get('/settings-behaviors/folders');
    state5.value = Array.isArray(value3?.folders) ? value3.folders : [];
    description.value = '';
  } catch {
    description.value = t('wbSettings.code.foldersLoadFailed');
  }
}
async function fn6(arg) {
  if (!disabled.value) {
    disabled.value = true;
    try {
      const value3 = await workbenchHost.command({
        type: 'folders.pin',
        path: arg.path,
        pinned: !arg.pinned
      });
      if (!value3.ok) throw new Error(value3.error.message);
      await fn5();
    } catch {
      description.value = t('wbSettings.code.folderActionFailed');
    } finally {
      disabled.value = false;
    }
  }
}
async function fn7(path3) {
  if (!disabled.value) {
    disabled.value = true;
    try {
      const value3 = await workbenchHost.command({
        type: 'folders.remove',
        path: path3
      });
      if (!value3.ok) throw new Error(value3.error.message);
      await fn5();
    } catch {
      description.value = t('wbSettings.code.folderActionFailed');
    } finally {
      disabled.value = false;
    }
  }
}
async function fn8(path3) {
  try {
    await workbenchHost.api.post('/settings-behaviors/folders/reveal', {
      path: path3
    });
  } catch {
    description.value = t('wbSettings.code.folderActionFailed');
  }
}
async function fn9() {
  if (disabled.value) return;
  const pickFolder = window.studioDesktop?.workbench?.pickFolder;
  if (typeof pickFolder == 'function') {
    disabled.value = true;
    description.value = '';
    try {
      const value3 = await pickFolder();
      if (!value3?.ok || !value3.displayPath) return;
      if (!workbenchHost.projects.value.find(project => project.rootPath.toLocaleLowerCase() === value3.displayPath.toLocaleLowerCase())) {
        const value5 = await workbenchHost.command({
          type: 'project.create',
          folderHandle: value3.folderHandle
        });
        if (!value5.ok) throw new Error(value5.error.message);
        await workbenchHost.refreshLists();
      }
      const value4 = await workbenchHost.command({
        type: 'folders.pin',
        path: value3.displayPath,
        pinned: true
      });
      if (!value4.ok) throw new Error(value4.error.message);
      await fn5();
    } catch {
      description.value = t('wbSettings.code.folderActionFailed');
    } finally {
      disabled.value = false;
    }
  }
}
onMounted(() => {
  fn5();
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-code">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.code.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.code.desc') }}</p>
    </div>
    <WbFrame :title="t('wbSettings.code.codeSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-code-branch-prefix-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.branchPrefix') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.branchPrefixDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbInput
            class="wb-settings-input"
            :model-value="modelValue2"
            :placeholder="t('wbSettings.code.branchPrefixPlaceholder')"
            maxlength="100"
            data-testid="wb-code-branch-prefix-input"
            @change="fn($event)"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-label-status-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.labelByStatus') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.labelByStatusDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue3"
            :aria-label="t('wbSettings.code.labelByStatus')"
            data-testid="wb-code-label-status-toggle"
            @update:modelValue="setValue2"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-auto-titles-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.autoTitles') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.autoTitlesDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="autoTitles"
            :aria-label="t('wbSettings.code.autoTitles')"
            data-testid="wb-code-auto-titles-toggle"
            @update:modelValue="setAutoTitles"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-transcript-view-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.transcriptView') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.transcriptViewDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSegmentedControl
            size="sm"
            :model-value="modelValue4"
            :options="options7"
            :aria-label="t('wbSettings.code.transcriptView')"
            data-testid="wb-code-transcript-view-picker"
            @update:modelValue="setValue3(String($event))"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-open-appearance-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.codeThemeFont') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.openAppearanceDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-code-open-appearance-btn"
            @click="$emit('navigate', 'wb-appearance')"
          >{{ t('wbSettings.code.openAppearance') }}</WbButton>
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-open-account-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.signIn') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.openAccountDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-code-open-account-btn"
            @click="$emit('navigate', 'wb-account')"
          >{{ t('wbSettings.code.openAccount') }}</WbButton>
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-dynamic-workflows-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.dynamicWorkflows') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.dynamicWorkflowsDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue5"
            :aria-label="t('wbSettings.code.dynamicWorkflows')"
            data-testid="wb-code-dynamic-workflows-toggle"
            @update:modelValue="setValue4"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-agent-summaries-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.agentSummaries') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.agentSummariesDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="agentSummaries"
            :aria-label="t('wbSettings.code.agentSummaries')"
            data-testid="wb-code-agent-summaries-toggle"
            @update:modelValue="setAgentSummaries"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-ask-switch-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.askSwitch') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.askSwitchDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="askBeforeSwitch"
            :aria-label="t('wbSettings.code.askSwitch')"
            data-testid="wb-code-ask-switch-toggle"
            @update:modelValue="setAskBeforeSwitch"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-fallback-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.fallback') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.fallbackDesc') }}</p>
        </div>
        <div class="wb-settings-row-control wb-settings-fallback">
          <WbSelect
            v-for="(row, index) in fallbackRows"
            :key="index"
            class="wb-settings-select"
            :model-value="row.value"
            :options="row.options"
            :aria-label="t('wbSettings.code.fallbackN', { n: index + 1 })"
            :data-testid="`wb-code-fallback-${index + 1}`"
            @update:modelValue="handleFallback(index, $event)"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-suggestions-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.suggestions') }}</span>
            <WbBadge variant="secondary" size="sm" data-testid="wb-code-suggestions-local-badge">{{ t('wbSettings.localBadge') }}</WbBadge>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.suggestionsDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue6"
            :aria-label="t('wbSettings.code.suggestions')"
            data-testid="wb-code-suggestions-toggle"
            @update:modelValue="setValue5"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-summary-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.summary') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.summaryDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue7"
            :aria-label="t('wbSettings.code.summary')"
            data-testid="wb-code-summary-toggle"
            @update:modelValue="setValue6"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-off-topic-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.offTopic') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.offTopicDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="modelValue8"
            :options="options6"
            :aria-label="t('wbSettings.code.offTopic')"
            data-testid="wb-code-off-topic-select"
            @update:modelValue="handleUpdateModelValue"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-output-style-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.outputStyle') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.outputStyleDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="modelValue9"
            :options="options5"
            :aria-label="t('wbSettings.code.outputStyle')"
            data-testid="wb-code-output-style-select"
            @update:modelValue="handleUpdateModelValue2"
          />
        </div>
      </div>
      <div
        v-if="modelValue9 === 'custom'"
        class="wb-settings-row is-sub is-col"
        data-testid="wb-code-output-style-custom-row"
      >
        <WbTextarea
          :model-value="modelValue10"
          :placeholder="t('wbSettings.code.outputStyleCustomPlaceholder')"
          :rows="3"
          maxlength="20000"
          data-testid="wb-code-output-style-custom-input"
          @change="fn2($event)"
        />
      </div>
      <div class="wb-settings-row" data-testid="wb-code-auto-archive-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.autoArchive') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.autoArchiveDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="String(value)"
            :options="options4"
            :aria-label="t('wbSettings.code.autoArchive')"
            data-testid="wb-code-auto-archive-select"
            @update:modelValue="handleUpdateModelValue3"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-worktree-location-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.worktreeLocation') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.worktreeLocationDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="modelValue11"
            :options="options3"
            :aria-label="t('wbSettings.code.worktreeLocation')"
            data-testid="wb-code-worktree-select"
            @update:modelValue="handleUpdateModelValue4"
          />
        </div>
      </div>
      <div
        v-if="modelValue11 === 'custom'"
        class="wb-settings-row is-sub"
        data-testid="wb-code-worktree-custom-row"
      >
        <div class="wb-code-path-row">
          <WbInput
            class="wb-code-path-input"
            :model-value="value2 ?? ''"
            :placeholder="t('wbSettings.code.worktreeCustomPlaceholder')"
            data-testid="wb-code-worktree-custom-input"
            @change="fn3($event)"
          />
          <WbTooltip :text="t('wbSettings.code.browseFolder')">
            <WbButton
              variant="outline"
              size="icon-sm"
              :aria-label="t('wbSettings.code.browseFolder')"
              data-testid="wb-code-worktree-browse-btn"
              @click="fn4()"
            >
              <FolderOpenIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.code.prSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-code-auto-create-pr-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.autoCreatePr') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.autoCreatePrDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue12"
            :aria-label="t('wbSettings.code.autoCreatePr')"
            data-testid="wb-code-auto-create-pr-toggle"
            @update:modelValue="setValue12"
          />
        </div>
      </div>
      <div class="wb-settings-row is-sub" data-testid="wb-code-create-draft-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name" :class="{ 'is-disabled': !modelValue12 }">{{ t('wbSettings.code.createAsDraft') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.createAsDraftDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue13"
            :disabled="!modelValue12"
            :aria-label="t('wbSettings.code.createAsDraft')"
            data-testid="wb-code-create-draft-toggle"
            @update:modelValue="modelValue12 &amp;&amp; setValue13($event);"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-auto-fix-pr-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.autoFix') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.autoFixDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue14"
            :aria-label="t('wbSettings.code.autoFix')"
            data-testid="wb-code-auto-fix-pr-toggle"
            @update:modelValue="setValue14"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-auto-archive-pr-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.autoArchivePr') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.autoArchivePrDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue15"
            :aria-label="t('wbSettings.code.autoArchivePr')"
            data-testid="wb-code-auto-archive-pr-toggle"
            @update:modelValue="setValue15"
          />
        </div>
      </div>
    </WbFrame>
    <WbFrame panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-code-browser-tools-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.browserTools') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.browserToolsDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue16"
            :aria-label="t('wbSettings.code.browserTools')"
            data-testid="wb-code-browser-tools-toggle"
            @update:modelValue="setValue16"
          />
        </div>
      </div>
      <div v-if="!isMac()" class="wb-settings-row" data-testid="wb-code-computer-control-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.computerControl') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.computerControlDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue17"
            :aria-label="t('wbSettings.code.computerControl')"
            data-testid="wb-code-computer-control-toggle"
            @update:modelValue="setValue17"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-session-collab-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.sessionCollab') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.sessionCollabDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue18"
            :aria-label="t('wbSettings.code.sessionCollab')"
            data-testid="wb-code-session-collab-toggle"
            @update:modelValue="setValue18"
          />
        </div>
      </div>
      <template #header>
        <div class="wb-code-frame-head">
          <span class="wb-frame__title">{{ t('wbSettings.code.toolsSection') }}</span>
          <WbBadge variant="secondary" size="sm">{{ t('wbSettings.localBadge') }}</WbBadge>
        </div>
      </template>
    </WbFrame>
    <CollabDefaultsSection
      v-if="modelValue18"
      :defaults="defaults3"
      :models="models2"
      :channels="channels"
      :collab-defaults="collabDefaults"
      :workbench-config="workbenchConfig"
      :busy="busy"
      :error="message"
      data-testid="wb-collab-defaults-section"
      @update="handleUpdate"
      @reset="handleReset"
    />
    <WbFrame
      :title="t('wbSettings.code.remoteSection')"
      panel-padding="none"
      data-testid="wb-code-remote-section"
    >
      <WbSettingsCloudBadge>
        <div class="wb-settings-row" data-testid="wb-code-remote-new-session-row">
          <div class="wb-settings-row-main">
            <div class="wb-settings-row-line">
              <span class="wb-settings-row-name">{{ t('wbSettings.code.remoteNewSession') }}</span>
            </div>
            <p class="wb-settings-row-sub">{{ t('wbSettings.code.remoteNewSessionDesc') }}</p>
          </div>
          <div class="wb-settings-row-control">
            <WbSwitch :model-value="false" disabled="" :aria-label="t('wbSettings.code.remoteNewSession')" />
          </div>
        </div>
      </WbSettingsCloudBadge>
      <WbSettingsCloudBadge>
        <div class="wb-settings-row" data-testid="wb-code-remote-allow-row">
          <div class="wb-settings-row-main">
            <div class="wb-settings-row-line">
              <span class="wb-settings-row-name">{{ t('wbSettings.code.remoteAllow') }}</span>
            </div>
            <p class="wb-settings-row-sub">{{ t('wbSettings.code.remoteAllowDesc') }}</p>
          </div>
          <div class="wb-settings-row-control">
            <WbSwitch :model-value="false" disabled="" :aria-label="t('wbSettings.code.remoteAllow')" />
          </div>
        </div>
      </WbSettingsCloudBadge>
      <div class="wb-settings-row" data-testid="wb-code-keep-awake-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.keepAwake') }}</span>
            <WbBadge variant="info" size="sm">{{ t('wbSettings.code.keepAwakeRecommended') }}</WbBadge>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.keepAwakeDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue19"
            :aria-label="t('wbSettings.code.keepAwake')"
            data-testid="wb-code-keep-awake-toggle"
            @update:modelValue="setValue19"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-code-keep-awake-schedules-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.keepAwakeSchedules') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.keepAwakeSchedulesDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="awakeForSchedules === true"
            :aria-label="t('wbSettings.code.keepAwakeSchedules')"
            data-testid="wb-code-keep-awake-schedules-toggle"
            @update:modelValue="setAwakeForSchedules"
          />
        </div>
      </div>
      <div class="wb-settings-row is-col" data-testid="wb-code-folders-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.code.folders') }} ({{ state5.length }})</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.code.foldersDesc') }}</p>
        </div>
        <div class="wb-folder-list" data-testid="wb-code-folder-list">
          <div
            v-for="item in state5"
            :key="item.path"
            class="wb-folder-item"
            :data-testid="`wb-code-folder-${item.path}`"
          >
            <span class="wb-folder-path" :title="item.path">{{ item.path }}</span>
            <div class="wb-folder-actions">
              <WbButton
                variant="ghost"
                size="xs"
                :disabled="disabled"
                :aria-label="t(item.pinned ? 'wbSettings.code.unpinFolder' : 'wbSettings.code.pinFolder')"
                :data-testid="`wb-code-folder-pin-${item.path}`"
                @click="fn6(item)"
              >{{ t(item.pinned ? 'wbSettings.code.unpinFolder' : 'wbSettings.code.pinFolder') }}</WbButton>
              <WbButton
                variant="ghost"
                size="xs"
                :disabled="disabled || !item.exists"
                :aria-label="t('wbSettings.code.showFolder')"
                :data-testid="`wb-code-folder-show-${item.path}`"
                @click="fn8(item.path)"
              >{{ t('wbSettings.code.showFolder') }}</WbButton>
              <WbButton
                variant="ghost"
                size="xs"
                :disabled="disabled"
                :aria-label="t('wbSettings.code.removeFolder')"
                :data-testid="`wb-code-folder-remove-${item.path}`"
                @click="fn7(item.path)"
              >{{ t('wbSettings.code.removeFolder') }}</WbButton>
            </div>
          </div>
          <div v-if="state5.length === 0" class="wb-folder-empty">{{ t('wbSettings.code.noFolders') }}</div>
          <div>
            <WbButton
              variant="outline"
              size="sm"
              data-testid="wb-code-folder-add-btn"
              :disabled="disabled"
              @click="fn9()"
            >{{ t('wbSettings.code.addFolder') }}</WbButton>
          </div>
          <WbAlert v-if="description" variant="danger" :description="description" />
        </div>
      </div>
    </WbFrame>
    <AdvancedSettingsSection />
    <WbSettingsCloudBadge>
      <WbFrame
        :title="t('wbSettings.code.cloudSection')"
        panel-padding="none"
        data-testid="wb-code-cloud-envs-section"
      >
        <div class="wb-settings-row">
          <div class="wb-settings-row-main">
            <p class="wb-settings-row-sub">{{ t('wbSettings.code.cloudDesc') }}</p>
          </div>
          <div class="wb-settings-row-control">
            <WbButton variant="outline" size="sm" disabled="" data-testid="wb-code-cloud-new-btn">{{ t('wbSettings.code.cloudNew') }}</WbButton>
          </div>
        </div>
        <table
          class="wb-cloud-table"
          data-testid="wb-code-cloud-table"
          :aria-label="t('wbSettings.code.cloudSection')"
        >
          <thead>
            <tr>
              <th scope="col">{{ t('wbSettings.code.cloudName') }}</th>
              <th scope="col">{{ t('wbSettings.code.cloudAccess') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="2">{{ t('wbSettings.code.cloudNewDisabled') }}</td>
            </tr>
          </tbody>
        </table>
      </WbFrame>
    </WbSettingsCloudBadge>
  </div>
</template>

<style scoped>
.wb-settings-pane {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 20px;
  min-width: 0;
}

.wb-settings-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 2px;
}

.wb-settings-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,"Noto Serif SC",Georgia,serif);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.wb-settings-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-settings-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-cloud-wrap+.wb-cloud-wrap,
.wb-cloud-wrap+.wb-settings-row,
.wb-settings-row+.wb-cloud-wrap,
.wb-settings-row+.wb-settings-row {
  border-top: 1px solid var(--wb-border);
}

.wb-settings-row.is-sub {
  background: color-mix(in srgb,var(--wb-bg-subtle) 50%,var(--wb-bg-surface));
  padding-left: 36px;
}

.wb-settings-row.is-col {
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
}

.wb-settings-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-settings-row-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-settings-row-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-settings-row-name.is-disabled {
  opacity: var(--wb-disabled-opacity);
}

.wb-settings-row-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-settings-row-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.wb-settings-select {
  max-width: 100%;
  width: 200px;
}

.wb-settings-row-control.wb-settings-fallback {
  align-items: stretch;
  flex-direction: column;
}

.wb-settings-input {
  max-width: 100%;
  width: 220px;
}

@media (max-width:639px) {
  .wb-settings-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .wb-settings-row.is-sub {
    padding-left: 24px;
  }
  .wb-settings-input,
  .wb-settings-select {
    width: 100%;
  }
}

.wb-code-frame-head,
.wb-code-path-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-code-path-row {
  width: 100%;
}

.wb-code-path-input {
  flex: 1;
  min-width: 0;
}

.wb-folder-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.wb-folder-item {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 6px 10px;
}

.wb-folder-path {
  color: var(--wb-fg-1);
  flex: 1;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-folder-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.wb-cloud-table,
.wb-folder-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-cloud-table {
  border-collapse: collapse;
  border-top: 1px solid var(--wb-border);
  width: 100%;
}

.wb-cloud-table td,
.wb-cloud-table th {
  border-bottom: 1px solid var(--wb-border);
  padding: 9px 18px;
  text-align: left;
}

.wb-cloud-table tbody tr:last-child td {
  border-bottom: 0;
}

.wb-cloud-table th {
  background: var(--wb-bg-subtle);
  color: var(--wb-fg-2);
  font-weight: 500;
}
</style>
