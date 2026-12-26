<script lang="ts">
import { computed, inject, nextTick, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_ll } from "@/shared/lib/engineContracts.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { const_YS, fn_Mm2, fn_fie, fn_nh, fn_ns } from "@/shared/lib/settingsText.js";
import { modelFamily, shortModelName, splitModels } from "@/shared/lib/modelMenu.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import PixelModelIcon from "@/shared/PixelModelIcon.vue";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import { WorkflowIcon } from "lucide-vue-next";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WorkbenchModelMenuContent from "@/shared/WorkbenchModelMenuContent.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";

function fn_cie(arg, arg2) {
  if (!arg || !arg2.length) return false;
  const value = arg2.find(item => item.id === arg);
  return !value || !value.available;
}
function fn_uie(arg) {
  if (arg.modelValue === null) return arg.unresolvedLabel && !arg.allowEngineDefault ? arg.unresolvedLabel : arg.defaultLabel;
  const value = arg.retiredLabel || arg.currentModel?.label || arg.currentModel?.baseModel || arg.modelValue,
    channels = arg.channels ?? [];
  if (!channels.length) return value;
  const value2 = arg.currentModel ? fn_ns(arg.currentModel) : fn_ns({
      id: arg.modelValue,
      label: arg.modelValue
    }),
    value3 = arg.providerLabel(value2),
    value4 = channels.filter(channel => fn_ll(channel.provider, channel.id) === value2);
  if (value4.length >= 2 && arg.currentModel?.channelId) {
    const value5 = value4.find(item => item.id === arg.currentModel?.channelId);
    if (value5) return `${value3} \xB7 ${value5.name} \xB7 ${value}`;
  }
  return `${value3} \xB7 ${value}`;
}
const const_rre = 60000;
</script>

<script setup lang="ts">
const props = defineProps({
  models: {},
  channels: {
    default: () => []
  },
  modelValue: {},
  effortValue: {},
  fallbackEfforts: {
    default: () => []
  },
  pendingModel: {
    type: Boolean,
    default: false
  },
  pendingEffort: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  allowEngineDefault: {
    type: Boolean,
    default: false
  },
  showEffortPicker: {
    type: Boolean,
    default: true
  },
  modelLoading: {
    type: Boolean,
    default: false
  },
  unresolvedModelLabel: {
    default: undefined
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  placement: {
    default: 'up'
  },
  error: {
    default: null
  },
  compact: {
    type: Boolean,
    default: false
  },
  /** On or off; null where it is not offered. */
  ultracode: {
    type: [Boolean, null],
    default: null
  }
});
const emit = defineEmits(['setModel', 'setEffort', 'setUltracode', 'select']);
const {
  t
} = useI18n();
const value = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const shortcut = value ? ['⌘', '⇧', 'I'] : ['Ctrl', 'Shift', 'I'];
const state4 = ref(null);
const refreshingCatalog = ref(false);
const state5 = ref(null);
const modelTriggerEl = ref(null);
const effortOpen = ref(false);
const side = computed(() => props.placement === 'down' ? 'bottom' : 'top');
const currentModel = computed(() => props.modelValue === null ? null : props.models.find(model => model.id === props.modelValue) ?? null);
const provider = computed(() => props.modelValue === null ? null : currentModel.value ? fn_ns(currentModel.value) : fn_ns({
  id: props.modelValue,
  label: props.modelValue
}));
const icon = computed(() => currentModel.value?.icon ?? null);
const value2 = inject(const_YS, undefined);
const isDeprecated = computed(() => fn_cie(props.modelValue, props.models));
function providerLabel(arg) {
  return t(`workbenchShell.modelProviders.${arg}`);
}
const computedValue = computed(() => fn_uie({
  modelValue: props.modelValue,
  currentModel: currentModel.value,
  channels: props.channels,
  providerLabel,
  defaultLabel: t('workbenchPerm.defaultModel'),
  unresolvedLabel: props.unresolvedModelLabel,
  retiredLabel: isDeprecated.value && props.modelValue ? fn_nh(props.modelValue, props.models, value2) : undefined,
  allowEngineDefault: props.allowEngineDefault
}));
const computedValue2 = computed(() => {
  const value3 = shortModelName(computedValue.value);
  return props.compact && value3.replace(/^(?:OpenAI|Google)\s+/i, '').trim() || value3;
});
const computedValue3 = computed(() => fn_Mm2(currentModel.value, props.fallbackEfforts));
const computedValue4 = computed(() => props.showEffortPicker && computedValue3.value.length > 0 && !(props.modelLoading && props.modelValue === null));
const computedValue5 = computed(() => props.effortValue ? t(`workbenchPerm.effortLevels.${props.effortValue}`) : t('workbenchPerm.effortDefault'));
const ultracodeOffered = computed(() => props.ultracode !== null && computedValue3.value.includes('xhigh'));
const effortText = computed(() => ultracodeOffered.value && props.ultracode ? `${computedValue5.value} · ${t('workbenchPerm.ultracode')}` : computedValue5.value);
const modelValue2 = computed(() => props.effortValue === null ? '__default__' : props.effortValue);
const computedValue6 = computed(() => props.models.length > 0 || props.allowEngineDefault);
const computedValue7 = computed(() => {
  const value3 = computedValue3.value.map(value4 => ({
    key: `effort:${value4}`,
    value: value4,
    label: t(`workbenchPerm.effortLevels.${value4}`),
    current: value4 === props.effortValue,
    disabled: false,
    testId: `workbench-effort-option-${value4}`
  }));
  return props.allowEngineDefault && value3.push({
    key: 'effort:default',
    value: '__default__',
    label: t('workbenchPerm.effortDefault'),
    current: props.effortValue === null,
    disabled: false,
    testId: 'workbench-effort-option-default'
  }), value3;
});
const split = computed(() => splitModels(props.models, currentModel.value?.channelId ?? null));
// Several providers or channels keep their own nested lists.
const nestedMore = computed(() => new Set(split.value.more.map(model => fn_ns(model))).size > 1 || props.channels.length > 1);
function modelRow(model) {
  return {
    id: model.id,
    label: shortModelName(model.label || model.baseModel || model.id),
    family: modelFamily(model),
    disabled: !model.available,
    reason: model.available ? null : model.reason || t('workbenchPerm.unavailable')
  };
}
const quickRows = computed(() => split.value.quick.map(modelRow));
const moreRows = computed(() => [...(isDeprecated.value && !currentModel.value ? [{
  id: props.modelValue,
  label: shortModelName(fn_nh(props.modelValue, props.models, value2)),
  family: modelFamily({
    id: props.modelValue
  }),
  disabled: true,
  reason: t('workbenchPerm.deprecatedReason')
}] : []), ...split.value.more.map(modelRow)]);
// The model that new chats start with.
const workbenchHost = useWorkbenchHost();
const defaultModelId = computed(() => {
  if (props.allowEngineDefault) return null;
  const setting = workbenchHost.settings.value?.account?.['defaults.model'] ?? null;
  return props.models.find(model => model.id === setting && model.available)?.id ?? fn_fie(props.models, setting)?.id ?? null;
});
const moreLabel = computed(() => props.modelValue !== null && !quickRows.value.some(row => row.id === props.modelValue) ? computedValue2.value : '');
// The gateway does not always name one; new chats then start with medium (settingsText.js, fn_hie).
const recommendedEffort = computed(() => currentModel.value ? currentModel.value.defaultEffort ?? 'medium' : null);
async function fn2() {
  if (!props.refreshCatalog) return;
  if (!computedValue6.value) {
    if (refreshingCatalog.value) return;
    refreshingCatalog.value = true;
    try {
      await props.refreshCatalog();
      state5.value = Date.now();
    } catch (error2) {
      console.warn('[workbench] catalog refresh on dropdown open failed', error2);
    } finally {
      refreshingCatalog.value = false;
    }
    return;
  }
  const value3 = Date.now();
  state5.value !== null && value3 - state5.value < const_rre || (state5.value = value3, props.refreshCatalog().catch(error2 => {
    console.warn('[workbench] background catalog refresh failed', error2);
  }));
}
async function open2(value3) {
  if (props.disabled || props.pendingModel || props.pendingEffort || value3 === 'effort' && !computedValue4.value) return;
  state4.value = 'model';
  if (value3 === 'effort') {
    await nextTick();
    effortOpen.value = true;
  } else {
    await fn2();
  }
}
function close() {
  effortOpen.value = false;
  state4.value = null;
}
function handleOpen(arg) {
  if (arg) open2('model');
  else close();
}
function handleSelect(arg) {
  if (!(props.disabled || props.pendingModel)) {
    if (arg.model === props.modelValue) {
      close();
      return;
    }
    emit('setModel', {
      model: arg.model,
      effort: arg.effort
    });
    emit('select', arg);
    close();
  }
}
function handleUpdateModelValue(arg) {
  if (props.disabled || props.pendingEffort) return;
  const index = computedValue7.value.findIndex(item => item.value === arg);
  if (!(index < 0)) {
    fn4(index);
  }
}
function fn4(arg) {
  if (props.disabled || props.pendingEffort) return;
  const value3 = computedValue7.value[arg];
  if (value3) {
    if (value3.current) {
      close();
      return;
    }
    emit('setEffort', {
      effort: value3.key === 'effort:default' ? null : computedValue3.value[arg] ?? null
    });
    close();
  }
}
function selectModel(id) {
  if (id === '__default__') {
    handleSelect({
      model: null,
      effort: null
    });
    return;
  }
  const model = props.models.find(item => item.id === id);
  if (model?.available) {
    handleSelect({
      model: id,
      effort: model.efforts.includes(props.effortValue) ? props.effortValue : null
    });
  }
}
function handleTriggerKeydown(arg) {
  if (state4.value === null && (arg.key === 'ArrowUp' || arg.key === 'ArrowDown')) {
    arg.preventDefault();
    open2('model');
  }
}
defineExpose({
  open: open2
});
</script>

<template>
  <div class="wb-mp">
    <span v-if="error" class="wb-mp-error" role="alert" data-testid="workbench-model-error">{{ error }}</span>
    <div class="wb-mp-anchor">
      <WbMenu
        :open="state4 !== null"
        :side="side"
        align="end"
        :side-offset="6"
        :aria-label="t('workbenchPerm.modelMenuLabel')"
        :content-class="`wb-mp-menu wb-mm is-${placement}`"
        data-testid="workbench-model-menu"
        @update:open="handleOpen"
      >
        <template #trigger>
          <WbTooltip
            :text="t('workbenchPerm.modelMenuTooltip')"
            :shortcut="shortcut"
            :disabled="state4 !== null"
            side="top"
          >
            <button
              ref_key="modelTriggerEl"
              ref="modelTriggerEl"
              type="button"
              class="wb-inline-choice"
              :class="{ 'is-deprecated': isDeprecated }"
              :disabled="disabled"
              :aria-disabled="pendingModel || pendingEffort ? 'true' : undefined"
              aria-haspopup="menu"
              :aria-expanded="state4 !== null ? 'true' : 'false'"
              data-testid="workbench-model-trigger"
              @keydown="handleTriggerKeydown"
            >
              <WbSkeleton
                v-if="modelLoading &amp;&amp; modelValue === null"
                width="88px"
                height="16px"
                rounded="sm"
                data-testid="workbench-model-skeleton"
              />
              <template v-else>
                <WbProviderIcon v-if="provider &amp;&amp; provider !== 'claude'" :icon="icon" :provider="provider" :size="16" />
                <span class="wb-mp-label" data-testid="workbench-model-label">{{ computedValue2 }}</span>
                <span v-if="isDeprecated" class="wb-mp-deprecated" data-testid="workbench-model-deprecated">{{ t('workbenchPerm.deprecatedBadge') }}</span>
                <span v-if="computedValue4" class="wb-mp-effort" data-testid="workbench-effort-label">{{ computedValue5 }}</span>
                <span v-if="ultracodeOffered &amp;&amp; ultracode" class="wb-mp-ultracode" data-testid="workbench-ultracode-on"><WorkflowIcon :size="13" :stroke-width="1.75" aria-hidden="true" /><span class="sr-only">{{ t('workbenchPerm.ultracode') }}</span></span>
              </template>
              <span
                v-if="pendingModel || pendingEffort"
                class="wb-pending-dot"
                aria-hidden="true"
                data-testid="workbench-model-pending"
              />
            </button>
          </WbTooltip>
        </template>
        <WbMenuRadioGroup v-if="quickRows.length || allowEngineDefault" :model-value="modelValue ?? '__default__'" @update:modelValue="selectModel">
          <WbMenuRadioItem v-if="allowEngineDefault" value="__default__" data-testid="workbench-model-option-default">{{ t('workbenchPerm.defaultModel') }}</WbMenuRadioItem>
          <WbMenuRadioItem
            v-for="row in quickRows"
            :key="row.id"
            :value="row.id"
            :data-testid="`workbench-model-option-${row.id}`"
          >
            <PixelModelIcon :family="row.family" />
            <span>{{ row.label }}</span>
            <span v-if="row.id === defaultModelId" class="wb-mm-badge">{{ t('workbenchPerm.effortDefault') }}</span>
          </WbMenuRadioItem>
        </WbMenuRadioGroup>
        <template v-if="computedValue4">
          <WbMenuSeparator v-if="quickRows.length || allowEngineDefault" />
          <WbMenuSub
            v-model:open="effortOpen"
            trigger-test-id="workbench-effort-trigger"
            content-test-id="workbench-effort-menu"
            content-class="wb-mm wb-mm-effort"
            :side-offset="8"
          >
            <template #trigger>
              <span class="wb-menu-text">{{ t('workbenchPerm.effortMenuLabel') }}</span>
              <span class="wb-mm-value">{{ effortText }}</span>
            </template>
            <p class="wb-mm-hint">{{ t('workbenchPerm.effortHint') }}</p>
            <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
              <WbMenuRadioItem
                v-for="value3 in computedValue7"
                :key="value3.key"
                :value="value3.value"
                :data-testid="value3.testId"
              >
                <span>{{ value3.label }}</span>
                <span v-if="value3.value === recommendedEffort" class="wb-mm-badge">{{ t('workbenchPerm.effortRecommended') }}</span>
                <span v-else-if="value3.value === 'max'" class="wb-mm-badge is-warning">{{ t('workbenchPerm.effortCostly') }}</span>
              </WbMenuRadioItem>
            </WbMenuRadioGroup>
            <template v-if="ultracodeOffered">
              <WbMenuSeparator />
              <WbMenuCheckboxItem
                variant="switch"
                class="wb-mm-ultracode"
                :model-value="ultracode"
                :disabled="pendingEffort || disabled"
                data-testid="workbench-ultracode"
                @update:modelValue="emit('setUltracode', $event)"
              >
                <span class="wb-mp-row-copy">
                  <span>{{ t('workbenchPerm.ultracode') }}</span>
                  <small class="wb-mp-row-reason">{{ t('workbenchPerm.ultracodeHint') }}</small>
                </span>
              </WbMenuCheckboxItem>
            </template>
          </WbMenuSub>
        </template>
        <template v-if="moreRows.length &amp;&amp; quickRows.length">
          <WbMenuSeparator />
          <WbMenuSub
            trigger-test-id="workbench-model-more"
            content-test-id="workbench-model-more-menu"
            content-class="wb-mm"
            :side-offset="8"
          >
            <template #trigger>
              <span class="wb-menu-text">{{ t('workbenchPerm.moreModels') }}</span>
              <span v-if="moreLabel" class="wb-mm-value">{{ moreLabel }}</span>
            </template>
            <WorkbenchModelMenuContent
              v-if="nestedMore"
              :models="split.more"
              :channels="channels"
              :model-value="moreLabel ? modelValue : null"
              :effort-value="effortValue"
              :placement="placement"
              @select="handleSelect"
            />
            <WbMenuRadioGroup v-else :model-value="modelValue ?? '__default__'" @update:modelValue="selectModel">
              <WbMenuRadioItem
                v-for="row in moreRows"
                :key="row.id"
                :value="row.id"
                :disabled="row.disabled"
                :data-testid="`workbench-model-option-${row.id}`"
              >
                <PixelModelIcon :family="row.family" />
                <span class="wb-mp-row-copy">
                  <span>{{ row.label }}</span>
                  <small v-if="row.reason" class="wb-mp-row-reason">{{ row.reason }}</small>
                </span>
              </WbMenuRadioItem>
            </WbMenuRadioGroup>
          </WbMenuSub>
        </template>
        <WorkbenchModelMenuContent
          v-if="!quickRows.length &amp;&amp; (moreRows.length || !allowEngineDefault)"
          :models="models"
          :channels="channels"
          :model-value="modelValue"
          :effort-value="effortValue"
          :placement="placement"
          :refreshing-catalog="refreshingCatalog"
          @select="handleSelect"
        />
      </WbMenu>
    </div>
    <span class="sr-only" role="status">{{ pendingModel || pendingEffort ? t('workbenchPerm.pending') : '' }}</span>
  </div>
</template>

<style>
.wb-mp {
  align-items: center;
  gap: 8px;
}

.wb-mp,
.wb-mp-anchor {
  display: inline-flex;
  min-width: 0;
  position: relative;
}

.wb-mp-label {
  display: inline-block;
  max-width: 100%;
}

.wb-mp-error,
.wb-mp-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mp-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin-right: 6px;
  max-width: 240px;
}

.wb-inline-choice {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  font-weight: 400;
  gap: 5px;
  height: var(--wb-h-sm);
  line-height: 1.4;
  outline: none;
  padding: 0 6px;
  position: relative;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  white-space: nowrap;
}

.wb-inline-choice.is-muted {
  color: var(--wb-fg-3);
}

.wb-inline-choice:hover:not(:disabled),
.wb-inline-choice[aria-expanded=true] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-inline-choice.is-muted:hover:not(:disabled),
.wb-inline-choice.is-muted[aria-expanded=true] {
  color: var(--wb-fg-1);
}

.wb-inline-choice:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-inline-choice:disabled {
  color: var(--wb-fg-3);
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-inline-choice[aria-disabled=true] {
  cursor: progress;
}

.wb-mp-deprecated {
  align-items: center;
  background: var(--wb-warning-bg);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-warning-fg);
  display: inline-flex;
  font-size: 12px;
  height: 16px;
  line-height: 1;
  padding: 0 5px;
}

.wb-pending-dot {
  animation: wb-mp-pulse 1s ease-in-out infinite alternate;
  background: var(--wb-primary);
  border-radius: var(--wb-radius-pill);
  height: 5px;
  pointer-events: none;
  position: absolute;
  right: 1px;
  top: 2px;
  width: 5px;
}

.wb-mp-menu {
  min-width: 180px;
}

.wb-mp-effort {
  color: var(--wb-fg-3);
}

.wb-mp-ultracode {
  color: var(--wb-primary);
  display: inline-flex;
  flex: none;
}

/* Rows of the model and effort menus: name on the left, tick on the right. */
.wb-mm {
  border-radius: 14px;
  max-width: min(340px,calc(100vw - 20px));
  min-width: 250px;
}

.wb-mm:before {
  border-radius: 13px;
}

.wb-mm .wb-menu-scroll {
  max-height: min(var(--reka-dropdown-menu-content-available-height,460px),460px);
  padding: 6px;
}

.wb-mm .wb-menu-radio-item,
.wb-mm .wb-menu-sub-trigger {
  border-radius: 9px;
  color: var(--wb-fg-0);
  font-size: 15px;
  min-height: 34px;
  padding-inline: 10px;
}

.wb-mm .wb-menu-radio-item {
  grid-template-columns: minmax(0,1fr) 18px;
}

.wb-mm .wb-menu-radio-item>.wb-menu-check-label {
  grid-column: 1;
  grid-row: 1;
}

.wb-mm .wb-menu-radio-item>.wb-menu-indicator,
.wb-mm .wb-menu-radio-item>.wb-menu-shortcut {
  grid-column: 2;
  grid-row: 1;
  justify-self: center;
  margin: 0;
  padding: 0;
}

.wb-mm .wb-menu-radio-item>.wb-menu-indicator {
  color: var(--wb-primary);
}

.wb-mm .wb-menu-radio-item[data-state=checked]>.wb-menu-shortcut {
  display: none;
}

.wb-mm-badge {
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-pill);
  color: var(--wb-fg-2);
  flex-shrink: 0;
  font-size: 12px;
  line-height: 18px;
  padding: 0 8px;
  white-space: nowrap;
}

.wb-mm-badge.is-warning {
  background: var(--wb-warning-bg);
  color: var(--wb-warning-fg);
}

.wb-mm-value {
  color: var(--wb-fg-2);
  margin-inline-start: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mm-value+.wb-menu-sub-chevron {
  margin-inline-start: 0;
}

.wb-mm-hint {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 6px 10px 8px;
}

.wb-mm-effort {
  width: 290px;
}

.wb-mm .wb-mm-ultracode {
  border-radius: 9px;
  color: var(--wb-fg-0);
  font-size: 15px;
  padding: 8px 10px;
}
</style>
