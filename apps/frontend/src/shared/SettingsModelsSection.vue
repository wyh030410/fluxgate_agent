<script lang="ts">
import { ChevronDownIcon, CpuIcon, Layers3Icon, StarsIcon } from "lucide-vue-next";
import { computed, onMounted, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_US, fn_hl, fn_qS } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";

const const_my = Object.freeze({
  off: 0,
  low: 1,
  medium: 2,
  high: 3
});
function fn_SQ(arg, arg2) {
  return !arg2 || !fn_hl(arg2) ? true : const_my[arg] <= const_my[arg2];
}
</script>

<script setup lang="ts">
const {
  t,
  te
} = useI18n();
const {
  showLoginRequired: showLoginRequired2
} = useDesktopStatus();
const {
  chatReasoningEffort,
  textReasoningEffort,
  unsupportedTextTasks,
  activeTextSupportsReasoning: activeTextSupportsReasoning2,
  activeTextMaxReasoningEffort: activeTextMaxReasoningEffort2,
  refresh: refresh2,
  setReasoningEffort: setReasoningEffort2
} = fn_qS();
const {
  hasModels,
  activeModelLabel,
  activeModelVendorIcon
} = useModelSettings();
const state4 = ref(false);
const computedValue = computed(() => const_US.map(value => ({
  value,
  label: t(`models.reasoning.level.${value}`)
})));
function fn(arg) {
  return fn_SQ(arg, activeTextMaxReasoningEffort2.value);
}
const computedValue2 = computed(() => unsupportedTextTasks.value.map(unsupportedTextTask => {
  const value = `settings.agents.defs.${unsupportedTextTask}.label`;
  return te(value) ? t(value) : unsupportedTextTask;
}));
async function fn2(arg, arg2) {
  if (!(state4.value || (arg === 'chat' ? chatReasoningEffort.value : textReasoningEffort.value) === arg2)) {
    state4.value = true;
    try {
      await setReasoningEffort2(arg, arg2);
    } catch (error2) {
      showError(error2);
    } finally {
      state4.value = false;
    }
  }
}
const state5 = reactive([]);
const serviceType = ref(null);
const state6 = ref(0);
const anchorEl = computed(() => state5[state6.value] ?? null);
function fn3(value, value2) {
  if (!hasModels(value)) {
    showLoginRequired2();
    return;
  }
  if (serviceType.value === value) {
    serviceType.value = null;
    return;
  }
  state6.value = value2;
  serviceType.value = value;
}
const computedValue3 = computed(() => [{
  type: 'text',
  label: t('common.serviceType.text')
}, {
  type: 'image',
  label: t('common.serviceType.image')
}, {
  type: 'video',
  label: t('common.serviceType.video')
}]);
const computedValue4 = computed(() => ({
  text: {
    label: t('common.serviceType.text'),
    desc: t('settings.ai.meta.text')
  },
  image: {
    label: t('common.serviceType.image'),
    desc: t('settings.ai.meta.image')
  },
  video: {
    label: t('common.serviceType.video'),
    desc: t('settings.ai.meta.video')
  }
}));
onMounted(() => {
  refresh2();
});
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-models">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.ai.modelsTitle') }}</h2>
      <p class="settings-desc">{{ t('settings.ai.modelsDesc') }}</p>
    </div>
    <section class="card svc-group default-models-card" data-testid="settings-default-models">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('models.defaultModels') }}</span>
          <div class="svc-group-sub">{{ t('settings.ai.defaultModelsSub') }}</div>
        </div>
      </div>
      <div v-for="(item, index) in computedValue3" :key="`def-${item.type}`" class="config-row">
        <div class="provider-badge style-badge">
          <CpuIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ item.label }}</span>
          </div>
          <div class="config-sub">{{ computedValue4[item.type].desc }}</div>
        </div>
        <button
          :ref="arg => { if (arg) { state5[index] = arg; } }"
          type="button"
          class="default-model-btn"
          :class="{ 'is-empty': !hasModels(item.type) }"
          :data-testid="`settings-default-model-${item.type}`"
          @click="fn3(item.type, index)"
        >
          <img
            v-if="activeModelVendorIcon(item.type)"
            :src="activeModelVendorIcon(item.type)"
            alt=""
            width="16"
            height="16"
            class="default-model-vendor-icon"
            :data-testid="`settings-default-model-icon-${item.type}`"
          >
          <span class="default-model-btn-label">{{ activeModelLabel(item.type, t('models.notSet'), 30) }}</span>
          <ChevronDownIcon :size="13" />
        </button>
      </div>
    </section>
    <section class="card svc-group reasoning-effort-card" data-testid="settings-reasoning-effort">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('models.reasoning.sectionTitle') }}</span>
          <div class="svc-group-sub">{{ t('models.reasoning.sectionSub') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="settings-chat-reasoning-row">
        <div class="provider-badge style-badge">
          <StarsIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('models.reasoning.chatLabel') }}</span>
          </div>
          <div class="config-sub">{{ t('models.reasoning.chatNote') }}</div>
        </div>
        <span
          v-if="hasModels('text') &amp;&amp; !activeTextSupportsReasoning2"
          class="reasoning-unsupported-tag"
          data-testid="settings-chat-reasoning-unsupported"
        >{{ t('models.reasoning.unsupportedModel') }}</span>
        <div
          class="lang-picker"
          :class="{ 'is-disabled': !hasModels('text') || !activeTextSupportsReasoning2 }"
          data-testid="settings-chat-reasoning-picker"
        >
          <button
            v-for="item in computedValue"
            :key="`chat-${item.value}`"
            type="button"
            :data-testid="`settings-chat-reasoning-${item.value}`"
            class="lang-option"
            :class="{ on: activeTextSupportsReasoning2 &amp;&amp; chatReasoningEffort === item.value }"
            :disabled="!hasModels('text') || !activeTextSupportsReasoning2 || state4 || !fn(item.value)"
            @click="fn2('chat', item.value)"
          >{{ item.label }}</button>
        </div>
      </div>
      <div class="config-row" data-testid="settings-text-reasoning-row">
        <div class="provider-badge style-badge">
          <Layers3Icon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('models.reasoning.textLabel') }}</span>
          </div>
          <div class="config-sub">{{ t('models.reasoning.textNote') }}</div>
          <div
            v-if="computedValue2.length > 0"
            class="config-sub reasoning-task-warn"
            data-testid="settings-text-reasoning-unsupported-tasks"
          >{{ t('models.reasoning.unsupportedTasksPrefix') }}{{ computedValue2.join(t('common.listJoin')) }}</div>
        </div>
        <span
          v-if="hasModels('text') &amp;&amp; !activeTextSupportsReasoning2"
          class="reasoning-unsupported-tag"
          data-testid="settings-text-reasoning-unsupported"
        >{{ t('models.reasoning.unsupportedModel') }}</span>
        <div
          class="lang-picker"
          :class="{ 'is-disabled': !hasModels('text') || !activeTextSupportsReasoning2 }"
          data-testid="settings-text-reasoning-picker"
        >
          <button
            v-for="item in computedValue"
            :key="`text-${item.value}`"
            type="button"
            :data-testid="`settings-text-reasoning-${item.value}`"
            class="lang-option"
            :class="{ on: activeTextSupportsReasoning2 &amp;&amp; textReasoningEffort === item.value }"
            :disabled="!hasModels('text') || !activeTextSupportsReasoning2 || state4 || !fn(item.value)"
            @click="fn2('text', item.value)"
          >{{ item.label }}</button>
        </div>
      </div>
      <p class="reasoning-footer-hint" data-testid="settings-reasoning-footer">{{ t('models.reasoning.footerHint') }}</p>
    </section>
    <ModelPickerPopover
      v-if="serviceType"
      :open="!!serviceType"
      :service-type="serviceType"
      :anchor-el="anchorEl"
      prefer-placement="bottom"
      @update:open="$event || (serviceType = null);"
    />
  </div>
</template>

<style scoped>
.settings-pane {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.settings-head {
  margin-bottom: 4px;
}

.settings-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.5;
  margin-top: 4px;
}

.card {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  box-shadow: none;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.svc-group {
  overflow: hidden;
}

.svc-group-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  padding: 14px 20px;
}

.svc-group-heading {
  min-width: 0;
}

.svc-group-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 2px;
}

.config-row {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  transition: background .12s var(--ease-out);
}

.config-row+.config-row {
  border-top: 1px solid var(--border);
}

.provider-badge {
  align-items: center;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: none;
  color: var(--on-accent);
  display: flex;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.provider-badge.style-badge {
  background: var(--bg-1);
  border: 1px solid var(--border);
  color: var(--text-1);
}

.provider-badge[data-provider=openai] {
  background: #10a37f;
}

.provider-badge[data-provider=gemini] {
  background: #4285f4;
}

.provider-badge[data-provider=volcengine] {
  background: #ff5c39;
}

.provider-badge.has-icon {
  background: var(--bg-2);
}

.provider-badge-icon {
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.config-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.config-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.config-name {
  color: var(--text-0);
  font-size: 13.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 11.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 12px;
  padding: 14px 20px;
}

.config-switch {
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
}

.config-switch input:focus-visible+.switch {
  box-shadow: 0 0 0 3.5px var(--button-focus);
}

.btn-icon.btn-sm {
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  width: 30px;
}

.config-tip {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  margin-left: 4px;
  vertical-align: middle;
}

.lang-picker {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.lang-option {
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-height: 26px;
  padding: 0 12px;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.lang-option.on,
.lang-option:hover {
  color: var(--text-0);
}

.lang-option.on {
  background: var(--bg-base);
  box-shadow: 0 0 0 1px var(--border);
  font-weight: 600;
}

.lang-option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 12px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 11px;
  margin-top: 2px;
}

.required {
  color: var(--error);
}

.config-dialog {
  width: min(720px,calc(100vw - 40px));
}

.config-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dialog-sub {
  color: var(--text-2);
  font-size: 12px;
  margin-top: 4px;
}

.default-model-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-0);
  cursor: pointer;
  display: inline-flex;
  font: 500 12.5px/1 var(--font-body);
  gap: 8px;
  height: 32px;
  max-width: 280px;
  padding: 0 12px;
  transition: border-color .12s var(--ease-out),background .12s var(--ease-out);
}

.default-model-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.default-model-btn.is-empty {
  color: var(--text-3);
}

.default-model-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.default-model-vendor-icon {
  display: block;
  flex-shrink: 0;
  height: 16px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 16px;
}

.default-model-btn-label {
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lang-option:hover:not(:disabled) {
  color: var(--text-0);
}

.lang-option:disabled {
  cursor: not-allowed;
  opacity: .45;
}

.lang-picker.is-disabled {
  opacity: .55;
}

.reasoning-unsupported-tag {
  color: var(--text-3);
  font-size: 11.5px;
  white-space: nowrap;
}

.reasoning-task-warn {
  color: var(--text-2);
}

.reasoning-footer-hint {
  border-top: 1px solid var(--border);
  color: var(--text-3);
  font-size: 11.5px;
  margin: 0;
  padding: 10px 20px 12px;
}
</style>
