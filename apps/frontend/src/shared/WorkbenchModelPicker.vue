<script lang="ts">
import { computed, inject, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_ll } from "@/shared/lib/engineContracts.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { const_YS, fn_Mm2, fn_nh, fn_ns } from "@/shared/lib/settingsText.js";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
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
  }
});
const emit = defineEmits(['setModel', 'setEffort', 'select']);
const {
  t
} = useI18n();
const value = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const shortcut = value ? ['⌘', '⇧', 'I'] : ['Ctrl', 'Shift', 'I'];
const shortcut2 = value ? ['⌘', '⇧', 'E'] : ['Ctrl', 'Shift', 'E'];
const state4 = ref(null);
const refreshingCatalog = ref(false);
const state5 = ref(null);
const modelTriggerEl = ref(null);
const effortTriggerEl = ref(null);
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
  const value3 = computedValue.value;
  return props.compact && value3.replace(/^(?:Claude|Anthropic|OpenAI|Google)\s+/i, '').trim() || value3;
});
const computedValue3 = computed(() => fn_Mm2(currentModel.value, props.fallbackEfforts));
const computedValue4 = computed(() => props.showEffortPicker && computedValue3.value.length > 0 && !(props.modelLoading && props.modelValue === null));
const computedValue5 = computed(() => props.effortValue ? t(`workbenchPerm.effortLevels.${props.effortValue}`) : t('workbenchPerm.effortDefault'));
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
function fn(arg) {
  return arg === 'model' ? props.pendingModel : props.pendingEffort;
}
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
  props.disabled || fn(value3) || value3 === 'effort' && !computedValue4.value || (state4.value = value3, value3 === 'model' && (await fn2()));
}
function fn3(value3, arg) {
  if (arg) {
    if (props.disabled || fn(value3) || value3 === 'effort' && !computedValue4.value) return;
    state4.value = value3;
    if (value3 === 'model') {
      fn2();
    }
  } else {
    if (state4.value === value3) {
      state4.value = null;
    }
  }
}
function handleSelect(arg) {
  if (!(props.disabled || props.pendingModel)) {
    if (arg.model === props.modelValue) {
      state4.value = null;
      return;
    }
    emit('setModel', {
      model: arg.model,
      effort: arg.effort
    });
    emit('select', arg);
    state4.value = null;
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
      state4.value = null;
      return;
    }
    emit('setEffort', {
      effort: value3.key === 'effort:default' ? null : computedValue3.value[arg] ?? null
    });
    state4.value = null;
  }
}
function fn5(arg, arg2) {
  state4.value === arg2 || arg.key !== 'ArrowUp' && arg.key !== 'ArrowDown' || (arg.preventDefault(), open2(arg2));
}
function fn6(arg, arg2) {
  if (!(arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) && arg2 === 'effort' && /^[1-9]$/.test(arg.key) && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    arg.preventDefault();
    arg.stopPropagation();
    const value3 = Number(arg.key) - 1,
      value4 = computedValue7.value[value3];
    if (!value4 || value4.disabled) return;
    fn4(value3);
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
        :open="state4 === 'model'"
        :side="side"
        align="end"
        :side-offset="6"
        :aria-label="t('workbenchPerm.modelMenuLabel')"
        :content-class="`wb-mp-menu is-${placement}`"
        data-testid="workbench-model-menu"
        @update:open="fn3('model', $event)"
        @keydown="fn6($event, 'model')"
      >
        <template #trigger>
          <WbTooltip
            :text="t('workbenchPerm.modelMenuLabel')"
            :shortcut="shortcut"
            :disabled="state4 === 'model'"
            side="top"
          >
            <button
              ref_key="modelTriggerEl"
              ref="modelTriggerEl"
              type="button"
              class="wb-inline-choice"
              :class="{ 'is-deprecated': isDeprecated }"
              :disabled="disabled"
              :aria-disabled="pendingModel ? 'true' : undefined"
              aria-haspopup="menu"
              :aria-expanded="state4 === 'model' ? 'true' : 'false'"
              data-testid="workbench-model-trigger"
              @keydown="fn5($event, 'model')"
            >
              <WbSkeleton
                v-if="modelLoading &amp;&amp; modelValue === null"
                width="88px"
                height="16px"
                rounded="sm"
                data-testid="workbench-model-skeleton"
              />
              <template v-else>
                <WbProviderIcon v-if="provider" :icon="icon" :provider="provider" :size="16" />
                <span class="wb-mp-label" data-testid="workbench-model-label">{{ computedValue2 }}</span>
                <span v-if="isDeprecated" class="wb-mp-deprecated" data-testid="workbench-model-deprecated">{{ t('workbenchPerm.deprecatedBadge') }}</span>
              </template>
              <span
                v-if="pendingModel"
                class="wb-pending-dot"
                aria-hidden="true"
                data-testid="workbench-model-pending"
              />
            </button>
          </WbTooltip>
        </template>
        <WorkbenchModelMenuContent
          :models="models"
          :channels="channels"
          :model-value="modelValue"
          :effort-value="effortValue"
          :allow-engine-default="allowEngineDefault"
          :placement="placement"
          :refreshing-catalog="refreshingCatalog"
          @select="handleSelect"
        />
      </WbMenu>
    </div>
    <div v-if="computedValue4" class="wb-mp-anchor">
      <WbMenu
        :open="state4 === 'effort'"
        :side="side"
        align="end"
        :side-offset="6"
        :aria-label="t('workbenchPerm.effortMenuLabel')"
        :content-class="`wb-mp-menu wb-mp-menu-effort is-${placement}`"
        data-testid="workbench-effort-menu"
        @update:open="fn3('effort', $event)"
        @keydown="fn6($event, 'effort')"
      >
        <template #trigger>
          <WbTooltip
            :text="t('workbenchPerm.effortMenuLabel')"
            :shortcut="shortcut2"
            :disabled="state4 === 'effort'"
            side="top"
          >
            <button
              ref_key="effortTriggerEl"
              ref="effortTriggerEl"
              type="button"
              class="wb-inline-choice is-muted"
              :disabled="disabled"
              :aria-disabled="pendingEffort ? 'true' : undefined"
              aria-haspopup="menu"
              :aria-expanded="state4 === 'effort' ? 'true' : 'false'"
              data-testid="workbench-effort-trigger"
              @keydown="fn5($event, 'effort')"
            >
              <span data-testid="workbench-effort-label">{{ computedValue5 }}</span>
              <span
                v-if="pendingEffort"
                class="wb-pending-dot"
                aria-hidden="true"
                data-testid="workbench-effort-pending"
              />
            </button>
          </WbTooltip>
        </template>
        <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
          <WbMenuRadioItem
            v-for="(value3, index) in computedValue7"
            :key="value3.key"
            :value="value3.value"
            :shortcut="index < 9 ? String(index + 1) : undefined"
            :aria-keyshortcuts="index < 9 ? String(index + 1) : undefined"
            :data-testid="value3.testId"
          >{{ value3.label }}</WbMenuRadioItem>
        </WbMenuRadioGroup>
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
  font-size: 11px;
  height: 16px;
  line-height: 1;
  padding: 0 5px;
}

.wb-pending-dot {
  animation: wb-mp-pulse 1s ease-in-out infinite alternate;
  background: var(--wb-info);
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

.wb-mp-menu-effort {
  min-width: 150px;
}
</style>
