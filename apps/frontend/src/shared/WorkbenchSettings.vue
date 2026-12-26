<script setup lang="ts">
import { onBeforeUnmount, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import BypassFacts from "@/shared/BypassFacts.vue";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbField from "@/shared/WbField.vue";
import AccountProviderSection from "@/shared/AccountProviderSection.vue";
import PermissionRulesSection from "@/shared/PermissionRulesSection.vue";
import WorkbenchModelPicker from "@/shared/WorkbenchModelPicker.vue";
import PermissionModeMenu from "@/shared/PermissionModeMenu.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";

const maxlength = 20000;

const props = defineProps({
  authStatuses: {},
  currentAuthMode: {},
  models: {},
  channels: {
    default: () => []
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  defaultModel: {},
  defaultEffort: {},
  fallbackEfforts: {
    default: () => []
  },
  defaultPermissionMode: {},
  /** Mode of the session that is open; null without one. */
  sessionPermissionMode: {
    default: null
  },
  availableModes: {},
  policyDisabledModes: {},
  allowBypass: {
    type: Boolean
  },
  promptAdditionsEnabled: {
    type: Boolean
  },
  promptAdditionsText: {},
  suggestionsEnabled: {
    type: Boolean
  },
  customInstructions: {},
  permissionRules: {
    default: () => []
  },
  catalogAvailable: {
    type: Boolean,
    default: true
  },
  rulesAvailable: {
    type: Boolean,
    default: true
  },
  rulesLoading: {
    type: Boolean,
    default: false
  },
  rulesError: {
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  authError: {
    default: null
  },
  embedded: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['selectAuthMode', 'clearAuthMode', 'saveAnthropicKey', 'clearAnthropicKey', 'setDefaultModel', 'setDefaultEffort', 'setDefaultPermissionMode', 'setSessionPermissionMode', 'setAllowBypass', 'setPromptAdditionsEnabled', 'setSuggestionsEnabled', 'setCustomInstructions', 'revokePermissionRule']);
const {
  t
} = useI18n();
const open2 = ref(false);
const open3 = ref(false);
const modelValue2 = ref(props.customInstructions);
const state4 = ref(false);
const ariaLabelledby = useId();
const ariaLabelledby2 = useId();
const ariaLabelledby3 = useId();
const id = useId();
let customInstructions2 = props.customInstructions;
watch(() => props.customInstructions, value => {
  customInstructions2 = value;
  if (!state4.value) {
    modelValue2.value = value;
  }
});
function handleChange() {
  if (modelValue2.value !== customInstructions2) {
    customInstructions2 = modelValue2.value;
    emit('setCustomInstructions', modelValue2.value);
  }
}
function handleBlur() {
  state4.value = false;
  handleChange();
}
function handleUpdateModelValue(arg) {
  if (arg && !props.allowBypass) {
    open3.value = true;
    return;
  }
  emit('setAllowBypass', arg);
}
function handleConfirm() {
  props.disabled || props.busy || (open3.value = false, emit('setAllowBypass', true));
}
function handleCancel() {
  open3.value = false;
}
onBeforeUnmount(handleChange);
</script>

<template>
  <div class="wb-account-settings" data-testid="workbench-account-settings">
    <div v-if="embedded" class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.nav.defaults') }}</h2>
      <p class="wb-settings-desc">{{ t('workbenchPerm.permissionSection') }} · {{ t('workbenchPerm.modelSection') }}</p>
    </div>
    <AccountProviderSection
      v-if="!embedded"
      :statuses="authStatuses"
      :current-mode="currentAuthMode"
      :disabled="disabled"
      :busy="busy"
      :error="authError"
      @select-mode="emit('selectAuthMode', $event)"
      @clear-mode="emit('clearAuthMode', $event)"
      @save-key="emit('saveAnthropicKey', $event)"
      @clear-key="emit('clearAnthropicKey')"
    />
    <WbFrame :aria-labelledby="ariaLabelledby" panel-padding="none">
      <div class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.defaultModelSetting') }}</strong>
          <small>{{ t('workbenchPerm.defaultModelHint') }}</small>
        </span>
        <WorkbenchModelPicker
          :models="models"
          :channels="channels"
          :refresh-catalog="refreshCatalog"
          allow-engine-default=""
          placement="down"
          :model-value="defaultModel"
          :effort-value="defaultEffort"
          :fallback-efforts="fallbackEfforts"
          :disabled="disabled"
          data-testid="workbench-default-model"
          @set-model="emit('setDefaultModel', $event.model, $event.effort)"
          @set-effort="emit('setDefaultEffort', $event.effort)"
        />
      </div>
      <p v-if="catalogAvailable &amp;&amp; !models.length" class="wb-hint">{{ t('workbenchPerm.noModels') }}</p>
      <template #header>
        <div class="px-head">
          <PermissionMark name="model" />
          <div>
            <p class="wb-eyebrow">{{ t('workbenchPerm.modelSection') }}</p>
            <h2 :id="ariaLabelledby" class="wb-frame__title">{{ t('workbenchPerm.modelSettingsTitle') }}</h2>
          </div>
        </div>
      </template>
    </WbFrame>
    <WbFrame :aria-labelledby="ariaLabelledby2" panel-padding="none">
      <div class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.newSessionPermission') }}</strong>
          <small>{{ t('workbenchPerm.newSessionPermissionHint') }}</small>
        </span>
        <div class="wb-setting-control" data-testid="workbench-default-permission">
          <PermissionModeMenu
            variant="field"
            placement="down"
            :model-value="defaultPermissionMode"
            :available-modes="availableModes"
            :allow-bypass="allowBypass"
            :policy-disabled-modes="policyDisabledModes"
            :disabled="disabled"
            @set-permission-mode="emit('setDefaultPermissionMode', $event.mode)"
          />
        </div>
      </div>
      <div v-if="sessionPermissionMode" class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.openSessionPermission') }}</strong>
          <small>{{ t('workbenchPerm.openSessionPermissionHint') }}</small>
        </span>
        <div class="wb-setting-control" data-testid="workbench-session-permission">
          <PermissionModeMenu
            variant="field"
            placement="down"
            :model-value="sessionPermissionMode"
            :available-modes="availableModes"
            :allow-bypass="allowBypass"
            :policy-disabled-modes="policyDisabledModes"
            :disabled="disabled"
            @set-permission-mode="emit('setSessionPermissionMode', $event.mode)"
          />
        </div>
      </div>
      <div class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.allowBypassSetting') }}</strong>
          <small>{{ t('workbenchPerm.allowBypassHint') }}</small>
        </span>
        <WbSwitch
          :model-value="allowBypass"
          :disabled="disabled"
          :aria-label="t('workbenchPerm.allowBypassSetting')"
          data-testid="workbench-allow-bypass"
          @update:modelValue="handleUpdateModelValue"
        />
      </div>
      <template #header>
        <div class="px-head">
          <PermissionMark name="default" />
          <div>
            <p class="wb-eyebrow">{{ t('workbenchPerm.permissionSection') }}</p>
            <h2 :id="ariaLabelledby2" class="wb-frame__title">{{ t('workbenchPerm.permissionSettingsTitle') }}</h2>
          </div>
        </div>
      </template>
    </WbFrame>
    <PermissionRulesSection
      v-if="rulesAvailable"
      :rules="permissionRules"
      :loading="rulesLoading"
      :disabled="disabled"
      :error="rulesError"
      @revoke="emit('revokePermissionRule', $event)"
    />
    <WbFrame v-if="!embedded" :aria-labelledby="ariaLabelledby3" panel-padding="none">
      <div class="wb-setting-row">
        <label class="wb-setting-copy" :for="id">
          <strong>{{ t('workbenchPerm.fluxgateAdditions') }}</strong>
          <small>{{ t('workbenchPerm.fluxgateAdditionsHint') }}</small>
        </label>
        <span class="wb-setting-actions">
          <WbButton
            variant="ghost"
            size="sm"
            :disabled="disabled"
            data-testid="workbench-show-prompt"
            @click="open2 = true"
          >{{ t('workbenchPerm.viewOriginal') }}</WbButton>
          <WbSwitch
            :id="id"
            :model-value="promptAdditionsEnabled"
            :disabled="disabled"
            data-testid="workbench-prompt-additions-enabled"
            @update:modelValue="emit('setPromptAdditionsEnabled', $event)"
          />
        </span>
      </div>
      <div class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.suggestionsSetting') }}</strong>
          <small>{{ t('workbenchPerm.suggestionsHint') }}</small>
        </span>
        <WbSwitch
          :model-value="suggestionsEnabled"
          :disabled="disabled"
          :aria-label="t('workbenchPerm.suggestionsSetting')"
          data-testid="workbench-suggestions-enabled"
          @update:modelValue="emit('setSuggestionsEnabled', $event)"
        />
      </div>
      <div class="wb-setting-row is-col">
        <WbField :label="t('workbenchPerm.customInstructions')">
          <WbTextarea
            :model-value="modelValue2"
            :maxlength="maxlength"
            :disabled="disabled"
            :rows="5"
            :placeholder="t('workbenchPerm.customInstructionsPlaceholder')"
            data-testid="workbench-custom-instructions"
            @update:modelValue="modelValue2 = $event"
            @focus="state4 = true"
            @blur="handleBlur"
            @change="handleChange"
          />
        </WbField>
        <span class="wb-counter" data-testid="workbench-custom-instructions-count">{{ modelValue2.length }}/{{ maxlength }}</span>
      </div>
      <template #header>
        <div>
          <p class="wb-eyebrow">{{ t('workbenchPerm.instructionsSection') }}</p>
          <h2 :id="ariaLabelledby3" class="wb-frame__title">{{ t('workbenchPerm.instructionsTitle') }}</h2>
        </div>
      </template>
    </WbFrame>
    <WbFrame v-else panel-padding="none" data-testid="workbench-suggestions-panel">
      <div class="wb-setting-row">
        <span class="wb-setting-copy">
          <strong>{{ t('workbenchPerm.suggestionsSetting') }}</strong>
          <small data-testid="workbench-suggestions-hint">{{ t('workbenchPerm.suggestionsHint') }}</small>
        </span>
        <WbSwitch
          :model-value="suggestionsEnabled"
          :disabled="disabled"
          :aria-label="t('workbenchPerm.suggestionsSetting')"
          data-testid="workbench-suggestions-enabled"
          @update:modelValue="emit('setSuggestionsEnabled', $event)"
        />
      </div>
      <template #header>
        <div class="px-head">
          <PermissionMark name="question" />
          <div>
            <p class="wb-eyebrow">{{ t('workbenchPerm.instructionsSection') }}</p>
            <h2 class="wb-frame__title">{{ t('workbenchPerm.suggestionsSetting') }}</h2>
          </div>
        </div>
      </template>
    </WbFrame>
    <WbDialog
      v-model:open="open2"
      size="lg"
      :title="t('workbenchPerm.promptPreviewTitle')"
      :description="t('workbenchPerm.promptPreviewHint')"
      data-testid="workbench-prompt-preview"
    >
      <WbScrollArea max-height="56vh" class="wb-prompt-scroll">
        <pre class="wb-prompt-text">{{ promptAdditionsText || t('workbenchPerm.promptUnavailable') }}</pre>
      </WbScrollArea>
    </WbDialog>
    <WbAlertDialog
      :open="open3"
      :title="t('workbenchPerm.bypassTitle')"
      :description="t('workbenchPerm.bypassSettingWarning')"
      :cancel-label="t('workbenchPerm.cancel')"
      :confirm-label="t('workbenchPerm.confirmRisk')"
      variant="destructive"
      :loading="busy"
      icon="bypassPermissions"
      tone="danger"
      cancel-test-id="workbench-bypass-setting-cancel"
      confirm-test-id="workbench-bypass-setting-accept"
      data-testid="workbench-bypass-setting-confirm"
      @cancel="handleCancel"
      @confirm="handleConfirm"
    >
      <BypassFacts />
    </WbAlertDialog>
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
  font-family: var(--font-body,system-ui,sans-serif);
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

.wb-account-settings {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.wb-eyebrow {
  margin: 0 0 2px;
}

.wb-eyebrow,
.wb-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-hint {
  margin: 0;
  padding: 0 18px 12px;
}

.wb-setting-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding: 13px 18px;
  width: 100%;
}

.wb-setting-row+.wb-setting-row {
  border-top: 1px solid var(--wb-border);
}

.wb-setting-row.is-col {
  align-items: stretch;
  flex-direction: column;
  gap: 8px;
}

.wb-setting-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-setting-row:not(.is-col) > :last-child:not(:first-child) {
  flex: 0 0 auto;
  max-width: 60%;
}

.wb-setting-copy strong {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-setting-copy small {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
}

.wb-setting-control {
  flex: 0 0 auto;
  width: 220px;
}

.wb-setting-actions {
  align-items: center;
  display: inline-flex;
  flex: 0 0 auto;
  gap: 10px;
}

.wb-counter {
  align-self: flex-end;
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
}

.wb-prompt-scroll {
  background: var(--wb-code-bg);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
}

.wb-prompt-text {
  background: var(--wb-code-bg);
  color: var(--wb-code-fg);
  font: 400 var(--wb-text-xs)/1.55 var(--font-mono,ui-monospace,monospace);
  margin: 0;
  min-height: 120px;
  overflow-wrap: anywhere;
  padding: 12px 14px;
  white-space: pre-wrap;
}

@media (max-width:639px) {
  .wb-setting-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .wb-setting-control {
    width: 100%;
  }
}
</style>
