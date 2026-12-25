<script lang="ts">
import { CheckIcon, FolderOpenIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbInput from "@/shared/WbInput.vue";
import WorkbenchModelPicker from "@/shared/WorkbenchModelPicker.vue";
import PermissionModeMenu from "@/shared/PermissionModeMenu.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import ProjectDefaultsForm from "@/ssh/ProjectDefaultsForm.vue";
import EnvironmentPicker from "@/workbench/EnvironmentPicker.vue";
import { fn__pe } from "@/shared/lib/usageApi.js";
import { fn_Al, fn_Tr, maxlength } from "@/workbench/lib/sessionCreate.js";
import ThinkingChoice from "@/workbench/ThinkingChoice.vue";
import { canSwitchThinking } from "@/workbench/lib/thinkingChoices.js";
import ThinkingSettings from "@/workbench/ThinkingSettings.vue";
import ModelCapabilities from "@/workbench/ModelCapabilities.vue";
import RunnerPicker from "@/workbench/RunnerPicker.vue";

function fn_Fr(arg, arg2) {
  if (arg2.models && arg !== null) return arg2.models.find(model => model.id === arg)?.efforts ?? [];
  if (arg2.models && arg === null) {
    const value = arg2.models.find(model => model.available && model.isDefault);
    return value ? value.efforts : arg2.runnerEfforts;
  }
  return arg2.runnerEfforts;
}
function fn_np(arg, arg2, arg3, arg4 = {}) {
  return arg4.requireProjectName && !fn_Al(arg.projectName) ? 'projectName' : arg.runner === 'ssh' && !arg.folder?.sshEnvironmentId || !arg.folder || !(arg.folder.noFolder || arg.folder.projectId || arg.folder.folderHandle || arg.folder.sshEnvironmentId || arg.folder.rootPath?.trim()) ? 'folder' : arg3.includes(arg.permissionMode) ? arg4.loading ? 'loading' : arg4.catalogError || !arg2 ? 'catalogFailed' : arg2.models && arg2.models.filter(model => model.available).length === 0 ? 'noModels' : arg.model !== null && arg2.models && !arg2.models.some(model => model.id === arg.model && model.available) ? 'model' : arg.effort !== null && !fn_Fr(arg.model, arg2).includes(arg.effort) ? 'effort' : null : 'permission';
}
</script>

<script setup lang="ts">
const props = defineProps({
  draft: {},
  catalog: {},
  channels: {
    default: () => []
  },
  permissionModes: {},
  allowBypass: {
    type: Boolean,
    default: false
  },
  catalogLoading: {
    type: Boolean,
    default: false
  },
  catalogError: {
    default: null
  },
  busy: {
    type: Boolean,
    default: false
  },
  picking: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  },
  locked: {
    type: Boolean,
    default: false
  },
  nativePicker: {
    type: Boolean,
    default: true
  },
  projectDefaults: {
    default: null
  },
  requireProjectName: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:draft', 'chooseFolder', 'useRawPath', 'start', 'cancel', 'retryCatalog', 'update:projectDefaults']);
const {
  t
} = useI18n();
const state2 = ref(0);
const state3 = ref('forward');
const bodyRef = ref(null);
const nameInput = ref(null);
const modelValue = ref('');
const list = ['folder', 'permission', 'model'];
const disabled = computed(() => props.busy || props.picking);
const computedValue = computed(() => !props.requireProjectName || fn_Al(props.draft.projectName) !== null);
const computedValue2 = computed(() => fn_np(props.draft, props.catalog, props.permissionModes, {
  loading: props.catalogLoading,
  catalogError: !!props.catalogError,
  requireProjectName: props.requireProjectName
}));
const computedValue3 = computed(() => computedValue2.value === null && !disabled.value);
const computedValue4 = computed(() => state2.value === 0 ? computedValue.value && !!props.draft.folder : props.permissionModes.includes(props.draft.permissionMode));
const models = computed(() => props.catalog?.models ?? []);
const fallbackEfforts = computed(() => props.catalog ? fn_Fr(props.draft.model, props.catalog) : []);
/** Why "Next" cannot be pressed yet. */
const nextBlocked = computed(() => computedValue4.value ? '' : t(`workbenchShell.wizard.blocked.${state2.value > 0 ? 'permission' : computedValue.value ? 'folder' : 'projectName'}`));
const computedValue5 = computed(() => !!props.catalog?.models && props.catalog.models.filter(model2 => model2.available).length === 0);
const computedValue6 = computed(() => t('workbenchSession.wizardStepAnnouncement', {
  current: state2.value + 1,
  total: list.length,
  title: t(`workbenchSession.${list[state2.value]}`)
}));
const computedValue7 = computed(() => state3.value === 'forward' ? 'is-slide-next' : 'is-slide-prev');
function initialFocus() {
  return props.requireProjectName && state2.value === 0 ? nameInput.value?.el ?? null : null;
}
function handleUpdateOpen(arg) {
  if (!arg && !disabled.value) {
    emit('cancel');
  }
}
function fn(arg, arg2 = {}) {
  emit('update:draft', {
    ...props.draft,
    ...arg,
    touched: {
      ...props.draft.touched,
      ...arg2
    }
  });
}
const model = computed(() => {
  const value = models.value.find(model2 => model2.id === props.draft.model);
  return value?.capabilities ? {
    ...value,
    capabilities: value.capabilities,
    review: value.review ?? null
  } : null;
});
const reviewClock = fn_Tr(() => model.value?.review?.expiresAt);
const canChooseThinking = computed(() => fn__pe(model.value, reviewClock.value).length > 1);
function handleSelect(arg) {
  fn({
    environmentId: arg?.id ?? null,
    folder: arg ? {
      projectId: arg.projectIds[0],
      displayPath: arg.directories[0]
    } : null
  });
}
function handleSetPermissionMode(arg) {
  fn({
    permissionMode: arg.mode
  }, {
    permissionMode: true
  });
}
function handleSetModel(arg) {
  fn({
    model: arg.model,
    effort: arg.effort,
    thinking: undefined
  }, {
    model: true,
    effort: true
  });
}
function handleSetEffort(arg) {
  fn({
    effort: arg.effort
  }, {
    effort: true
  });
}
async function fn2(value) {
  state3.value = value >= state2.value ? 'forward' : 'back';
  state2.value = value;
  await nextTick();
  bodyRef.value?.querySelector('[data-step-heading]')?.focus();
}
function handleClick() {
  if (state2.value < 2) {
    if (computedValue4.value && !disabled.value) {
      fn2(state2.value + 1);
    }
  } else {
    if (computedValue3.value) {
      emit('start');
    }
  }
}
function handleUpdateModelValue(runner) {
  fn({
    runner,
    ...(runner === 'ssh' || props.draft.folder?.sshEnvironmentId ? {
      folder: null
    } : {})
  });
}
const runners = computed(() => ['local', 'wsl', 'ssh'].map(value => ({
  value,
  label: t(`workbenchW5.runner.${value}`)
})));
function fn3(runner) {
  if (!props.draft.environmentId) {
    handleUpdateModelValue(runner);
    return;
  }
  fn({
    runner,
    environmentId: null,
    folder: null
  });
}
function handleSelectSsh(arg) {
  if (!arg) {
    if (props.draft.folder?.sshEnvironmentId) {
      fn({
        folder: null
      });
    }
    return;
  }
  fn({
    runner: 'ssh',
    folder: {
      displayPath: `${arg.name}:${arg.remoteFolder}`,
      sshEnvironmentId: arg.id
    }
  });
}
function handleClick2() {
  const value = modelValue.value.trim();
  if (value) {
    emit('useRawPath', value);
  }
}
</script>

<template>
  <WbDialog
    :open="true"
    size="md"
    :title="t('workbenchSession.newProject')"
    :close-label="t('workbenchSession.cancel')"
    :close-disabled="disabled"
    :close-on-overlay-click="!disabled"
    :close-on-escape="!disabled"
    :initial-focus="initialFocus"
    footer-variant="default"
    :aria-busy="busy ? 'true' : undefined"
    content-class="wb-wizard-dialog"
    data-testid="workbench-new-project"
    @update:open="handleUpdateOpen"
  >
    <div ref_key="bodyRef" ref="bodyRef" class="wb-wizard__body">
      <span class="wb-sr-only" role="status" aria-live="polite" data-wizard-step-live="">{{ computedValue6 }}</span>
      <ol class="wb-wizard__steps" :aria-label="t('workbenchSession.steps')">
        <li
          v-for="(item, index) in list"
          :key="item"
          class="wb-wizard__step"
          :class="{ 'is-done': index < state2, 'is-active': index === state2 }"
          :aria-current="state2 === index ? 'step' : undefined"
        >
          <span class="wb-wizard__step-no" aria-hidden="true">
            <CheckIcon v-if="index < state2" :size="12" :stroke-width="2.25" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="wb-wizard__step-label">{{ t(`workbenchSession.${item}`) }}</span>
          <span v-if="index < list.length - 1" class="wb-wizard__step-line" aria-hidden="true" />
        </li>
      </ol>
      <div :key="state2" class="wb-wizard__pane" :class="computedValue7">
        <h3 data-step-heading="" tabindex="-1" class="wb-wizard__heading">{{ t(`workbenchSession.${list[state2]}`) }}</h3>
        <fieldset :disabled="disabled || locked">
          <template v-if="state2 === 0">
            <label v-if="requireProjectName" class="wb-wizard__name">
              <span class="wb-wizard__label">{{ t('workbenchSession.projectName') }}</span>
              <WbInput
                ref_key="nameInput"
                ref="nameInput"
                :model-value="draft.projectName ?? ''"
                :maxlength="maxlength"
                :placeholder="t('workbenchSession.projectNamePlaceholder')"
                required=""
                data-testid="workbench-wizard-project-name"
                @update:modelValue="fn({ projectName: $event })"
                @keydown.enter.prevent="handleClick"
              />
            </label>
            <EnvironmentPicker
              :model-value="draft.environmentId ?? null"
              :runners="runners"
              :runner="draft.runner ?? 'local'"
              @select="handleSelect"
              @update:runner="fn3($event)"
            >
              <template #folder>
                <RunnerPicker
                  v-if="(draft.runner ?? 'local') === 'ssh'"
                  :segmented="false"
                  :model-value="draft.runner ?? 'local'"
                  :environment-id="draft.folder?.sshEnvironmentId ?? null"
                  :disabled="disabled || locked"
                  @update:modelValue="handleUpdateModelValue"
                  @select-ssh="handleSelectSsh"
                />
                <p v-if="(draft.runner ?? 'local') !== 'ssh'" class="wb-wizard__muted">{{ t((draft.runner ?? 'local') === 'wsl' ? 'workbenchW5.runner.wslDescription' : 'workbenchSession.localDescription') }}</p>
                <div
                  v-if="draft.folder &amp;&amp; (draft.runner ?? 'local') !== 'ssh'"
                  class="wb-wizard__folder"
                  data-testid="workbench-wizard-folder"
                >
                  <FolderOpenIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
                  <span class="wb-wizard__folder-path" :title="draft.folder.displayPath">{{ draft.folder.displayPath }}</span>
                  <WbTooltip :text="t('workbenchSession.removeFolder')" side="top">
                    <WbButton
                      variant="ghost"
                      size="icon-xs"
                      :disabled="disabled || locked"
                      :aria-label="t('workbenchSession.removeFolder')"
                      @click="fn({ folder: null })"
                    >
                      <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    </WbButton>
                  </WbTooltip>
                </div>
                <template v-if="(draft.runner ?? 'local') !== 'ssh'">
                  <WbButton
                    v-if="nativePicker"
                    variant="outline"
                    size="sm"
                    class="wb-wizard__pick"
                    :loading="picking"
                    :disabled="disabled || locked"
                    data-testid="workbench-wizard-choose"
                    @click="emit('chooseFolder')"
                  >
                    <FolderOpenIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
                    <span>{{ t(picking ? 'workbenchSession.loading' : draft.folder ? 'workbenchShell.wizard.changeFolder' : 'workbenchSession.chooseFolder') }}</span>
                  </WbButton>
                  <div v-else class="wb-wizard__raw">
                    <label class="wb-wizard__label" for="wb-wizard-raw">{{ t('workbenchShell.wizard.devPath') }}</label>
                    <div class="wb-wizard__raw-row">
                      <WbInput
                        id="wb-wizard-raw"
                        v-model="modelValue"
                        size="sm"
                        :placeholder="t('workbenchShell.wizard.devPathPlaceholder')"
                        data-testid="workbench-wizard-raw-path"
                        @keydown.enter.prevent="handleClick2"
                      />
                      <WbButton
                        variant="outline"
                        size="sm"
                        :disabled="!modelValue.trim()"
                        data-testid="workbench-wizard-raw-use"
                        @click="handleClick2"
                      >{{ t('workbenchShell.wizard.usePath') }}</WbButton>
                    </div>
                    <p class="wb-wizard__muted">{{ t('workbenchShell.wizard.devPathHint') }}</p>
                  </div>
                  <p v-if="!draft.folder" class="wb-wizard__muted">{{ t('workbenchSession.chooseFolderHint') }}</p>
                </template>
              </template>
            </EnvironmentPicker>
          </template>
          <template v-if="state2 === 1">
            <PermissionModeMenu
              variant="field"
              placement="down"
              :model-value="draft.permissionMode"
              :available-modes="permissionModes"
              :allow-bypass="allowBypass"
              :disabled="disabled || locked"
              @set-permission-mode="handleSetPermissionMode"
            />
            <p class="wb-wizard__muted">{{ t(`workbenchSession.permissionHelp.${draft.permissionMode}`) }}</p>
            <p v-if="!permissionModes.length" role="status" class="wb-wizard__muted">{{ t('workbenchSession.noPermissions') }}</p>
          </template>
          <template v-if="state2 === 2">
            <div class="wb-wizard__field">
              <span class="wb-wizard__label">{{ t('workbenchSession.model') }}</span>
              <WorkbenchModelPicker
                placement="down"
                allow-engine-default=""
                :models="models"
                :channels="channels"
                :model-value="draft.model"
                :effort-value="draft.effort"
                :fallback-efforts="fallbackEfforts"
                :disabled="disabled || locked || catalogLoading || computedValue5"
                @set-model="handleSetModel"
                @set-effort="handleSetEffort"
              />
            </div>
            <ModelCapabilities v-if="!canSwitchThinking(model)" :model="model" />
            <ThinkingChoice
              v-if="canSwitchThinking(model)"
              :model="model"
              :selection="draft.thinking"
              @request-change="fn({ thinking: $event })"
            />
            <ThinkingSettings
              v-else-if="canChooseThinking"
              :model="model"
              :selection="draft.thinking ?? { mode: 'default' }"
              @request-change="fn({ thinking: $event })"
            />
            <label class="wb-wizard__text">
              <span class="wb-wizard__label">{{ t('workbenchSession.firstMessage') }}</span>
              <WbTextarea
                class="wb-wizard__message"
                :model-value="draft.text"
                :rows="3"
                maxlength="200000"
                :placeholder="t('workbenchSession.messagePlaceholder')"
                data-testid="workbench-wizard-text"
                @update:modelValue="fn({ text: $event })"
              />
            </label>
            <ProjectDefaultsForm
              v-if="projectDefaults"
              class="wb-wizard__defaults"
              :model-value="projectDefaults"
              :models="catalog?.models ?? null"
              :channels="channels"
              :runner-efforts="catalog?.runnerEfforts ?? []"
              :sections="['side', 'report']"
              :disabled="disabled || locked"
              @update:modelValue="emit('update:projectDefaults', $event)"
            />
          </template>
        </fieldset>
      </div>
      <p v-if="state2 === 2 &amp;&amp; catalogLoading" role="status" class="wb-wizard__muted">{{ t('workbenchSession.loading') }}</p>
      <div v-if="state2 === 2 &amp;&amp; (catalogError || computedValue5)" class="wb-wizard__error" role="alert">
        <p>{{ catalogError || t('workbenchSession.noModels') }}</p>
        <WbButton variant="ghost" size="sm" :disabled="disabled" @click="emit('retryCatalog')">{{ t('workbenchSession.retry') }}</WbButton>
      </div>
      <div v-if="error" class="wb-wizard__error" role="alert">
        <p>{{ error }}</p>
        <WbButton
          v-if="state2 === 2"
          variant="ghost"
          size="sm"
          :disabled="!computedValue3"
          @click="emit('start')"
        >{{ t('workbenchSession.retry') }}</WbButton>
      </div>
      <p v-if="locked" class="wb-wizard__muted">{{ t('workbenchSession.createdSessionHint') }}</p>
    </div>
    <template #footer>
      <div class="wb-wizard__foot">
        <WbButton variant="ghost" size="sm" :disabled="disabled" @click="emit('cancel')">{{ t('workbenchSession.cancel') }}</WbButton>
        <span class="wb-wizard__grow" />
        <WbButton v-if="state2 > 0" variant="outline" size="sm" :disabled="disabled" @click="fn2(state2 - 1)">{{ t('workbenchSession.back') }}</WbButton>
        <WbTooltip v-if="state2 < 2" :text="nextBlocked" :disabled="!nextBlocked" side="top">
          <span class="wb-wizard__start-wrap">
            <WbButton
              variant="default"
              size="sm"
              :disabled="disabled || !computedValue4"
              data-testid="workbench-wizard-next"
              @click="handleClick"
            >{{ t('workbenchSession.next') }}</WbButton>
          </span>
        </WbTooltip>
        <WbTooltip
          v-else
          :text="computedValue2 ? t(`workbenchShell.wizard.blocked.${computedValue2}`) : ''"
          :disabled="!computedValue2"
          side="top"
        >
          <span class="wb-wizard__start-wrap">
            <WbButton
              variant="default"
              size="sm"
              :loading="busy"
              :disabled="!computedValue3"
              data-testid="workbench-wizard-start"
              @click="handleClick"
            >{{ t(busy ? 'workbenchSession.creating' : 'workbenchSession.start') }}</WbButton>
          </span>
        </WbTooltip>
      </div>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  border: 0;
  white-space: nowrap;
}

.wb-wizard__body {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.wb-wizard__steps {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-wizard__step {
  align-items: center;
  display: flex;
  gap: 6px;
  min-width: 0;
}

.wb-wizard__step:not(:last-child) {
  flex: 1;
}

.wb-wizard__step.is-active {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-wizard__step.is-done {
  color: var(--wb-fg-1);
}

.wb-wizard__step-no {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill);
  color: inherit;
  display: inline-grid;
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
  height: 20px;
  line-height: 1;
  place-items: center;
  width: 20px;
}

.wb-wizard__step.is-active .wb-wizard__step-no {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
  color: var(--wb-primary-fg);
}

.wb-wizard__step.is-done .wb-wizard__step-no {
  background: var(--wb-bg-active);
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.wb-wizard__step-label {
  white-space: nowrap;
}

.wb-wizard__step-line {
  background: var(--wb-border);
  flex: 1;
  height: 1px;
  min-width: 12px;
}

.wb-wizard__step.is-done .wb-wizard__step-line {
  background: var(--wb-border-hover);
}

.wb-wizard__pane {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.wb-wizard__heading {
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-0);
  font: 500 16px/1.4 var(--font-body,system-ui,sans-serif);
  margin: 0;
}

.wb-wizard__heading:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

fieldset {
  align-content: start;
  border: 0;
  display: grid;
  gap: 12px;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.wb-wizard__defaults {
  margin-top: 8px;
}

.wb-wizard__label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-wizard__name {
  display: grid;
  gap: 6px;
}

.wb-wizard__muted {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.wb-wizard__folder {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  display: flex;
  gap: 8px;
  min-width: 0;
  padding: 6px 6px 6px 10px;
}

.wb-wizard__folder-path {
  flex: 1;
  font: var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-wizard__pick {
  justify-self: start;
}

.wb-wizard__raw {
  display: grid;
  gap: 6px;
}

.wb-wizard__raw-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-wizard__field {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 6px 6px 6px 10px;
}

.wb-wizard__text {
  display: grid;
  gap: 6px;
}

.wb-wizard__message :deep(.wb-textarea) {
  font-family: var(--wb-font-message);
  font-size: var(--wb-text-base);
  line-height: 1.5;
  max-height: 240px;
}

.wb-wizard__error {
  align-items: center;
  color: var(--wb-danger-fg);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  justify-content: space-between;
  overflow-wrap: anywhere;
}

.wb-wizard__error p {
  margin: 0;
}

.wb-wizard__foot {
  align-items: center;
  display: flex;
  gap: 8px;
  width: 100%;
}

.wb-wizard__grow {
  flex: 1;
}

.wb-wizard__start-wrap {
  display: inline-flex;
}

.wb-wizard__pane.is-slide-next {
  animation: wb-wizard-in-next .18s var(--wb-ease-out) both;
}

.wb-wizard__pane.is-slide-prev {
  animation: wb-wizard-in-prev .18s var(--wb-ease-out) both;
}

@keyframes wb-wizard-in-next {
  0% {
    opacity: 0;
    transform: translate(16px);
  }
  to {
    opacity: 1;
    transform: translate(0);
  }
}

@keyframes wb-wizard-in-prev {
  0% {
    opacity: 0;
    transform: translate(-16px);
  }
  to {
    opacity: 1;
    transform: translate(0);
  }
}

html.lite .wb-wizard__pane {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-wizard__pane {
    animation: none !important;
  }
}
</style>
