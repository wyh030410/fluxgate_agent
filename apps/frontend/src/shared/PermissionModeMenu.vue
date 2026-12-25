<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import BypassFacts from "@/shared/BypassFacts.vue";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import { fn_workbenchPermModeReasonsPolicyDisabled } from "@/shared/lib/menuContext.js";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";
import WbMenu from "@/shared/WbMenu.vue";

const props = defineProps({
  modelValue: {},
  availableModes: {},
  allowBypass: {
    type: Boolean,
    default: false
  },
  policyDisabledModes: {},
  unavailableReasons: {},
  pending: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  placement: {
    default: 'up'
  },
  variant: {
    default: 'inline'
  },
  attentionRequired: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['setPermissionMode', 'openBypassSettings']);
const {
  t
} = useI18n();
const shortcut = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? ['⌘', '⇧', 'M'] : ['Ctrl', 'Shift', 'M'];
const open2 = ref(false);
const open3 = ref(false);
const triggerEl = ref(null);
const side = computed(() => props.placement === 'down' ? 'bottom' : 'top');
const computedValue = computed(() => fn_workbenchPermModeReasonsPolicyDisabled({
  availableModes: props.availableModes,
  allowBypass: props.allowBypass,
  policyDisabledModes: props.policyDisabledModes,
  unavailableReasons: props.unavailableReasons
}));
const computedValue2 = computed(() => props.variant === 'field' ? fn2(props.modelValue) : fn(props.modelValue));
function fn(arg) {
  return t(`workbenchPerm.permissionModesShort.${arg}`);
}
function fn2(arg) {
  return t(`workbenchPerm.permissionModes.${arg}`);
}
function fn3(arg) {
  return arg.disabled ? arg.reason || (arg.reasonKey ? t(arg.reasonKey) : t('workbenchPerm.policyDisabled')) : t(`workbenchPerm.permissionModeDescriptions.${arg.mode}`);
}
function open4() {
  props.disabled || props.pending || (open2.value = true);
}
function handleUpdateOpen(value) {
  value && (props.disabled || props.pending) || (open2.value = value);
}
function handleKeydown(arg) {
  open2.value || arg.key !== 'ArrowUp' && arg.key !== 'ArrowDown' || (arg.preventDefault(), open4());
}
function fn4(mode) {
  if (props.disabled || props.pending) return;
  const value = computedValue.value.find(item => item.mode === mode);
  if (value) {
    if (value.disabled) {
      if (value.action === 'open_bypass_settings') {
        open2.value = false;
        emit('openBypassSettings');
      }
      return;
    }
    if (mode === props.modelValue) {
      open2.value = false;
      return;
    }
    if (mode === 'bypassPermissions') {
      open2.value = false;
      open3.value = true;
      return;
    }
    emit('setPermissionMode', {
      mode
    });
    open2.value = false;
  }
}
function fn5(arg, arg2) {
  if (arg.disabled && !arg.action) {
    arg2.preventDefault();
    return;
  }
  fn4(arg.mode);
}
function fn6() {
  return computedValue.value.some(item => item.mode === 'bypassPermissions' && !item.disabled);
}
function handleConfirm() {
  open3.value = false;
  if (!props.disabled && !props.pending && fn6()) {
    emit('setPermissionMode', {
      mode: 'bypassPermissions'
    });
  }
  triggerEl.value?.focus();
  nextTick(() => triggerEl.value?.focus());
}
function handleCancel() {
  if (open3.value) {
    open3.value = false;
    triggerEl.value?.focus();
    nextTick(() => triggerEl.value?.focus());
  }
}
function handleKeydown2(arg) {
  if (!(arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) && /^[1-9]$/.test(arg.key) && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    arg.preventDefault();
    arg.stopPropagation();
    const value = Number(arg.key) - 1,
      value2 = computedValue.value[value];
    if (!value2 || value2.disabled && !value2.action) return;
    fn4(value2.mode);
  }
}
defineExpose({
  open: open4
});
</script>

<template>
  <div class="wb-pm" :class="`is-${variant}`">
    <WbMenu
      :open="open2"
      :side="side"
      :align="variant === 'field' ? 'start' : 'end'"
      :side-offset="6"
      :aria-label="t('workbenchPerm.permissionModeLabel')"
      :content-class="`wb-pm-menu is-${placement} is-${variant}`"
      data-testid="workbench-permission-mode-menu"
      @update:open="handleUpdateOpen"
      @keydown="handleKeydown2"
    >
      <WbMenuLabel data-testid="workbench-permission-menu-header">{{ t(variant === 'field' ? 'workbenchPerm.permissionModeLabel' : 'workbenchPerm.menuHeader') }}</WbMenuLabel>
      <WbMenuRadioGroup :model-value="modelValue">
        <WbMenuRadioItem
          v-for="(item, index) in computedValue"
          :key="item.mode"
          :value="item.mode"
          :disabled="item.disabled &amp;&amp; (!item.action || variant === 'field')"
          :aria-disabled="item.disabled ? 'true' : undefined"
          :aria-keyshortcuts="index < 9 ? String(index + 1) : undefined"
          :shortcut="index < 9 ? String(index + 1) : undefined"
          class="wb-pm-row"
          :class="[`is-mode-${item.mode}`, { 'is-disabled': item.disabled, 'has-action': !!(item.disabled &amp;&amp; item.action) }]"
          :data-testid="`workbench-permission-mode-${item.mode}`"
          @select="fn5(item, $event)"
        >
          <PermissionMark :name="item.mode" size="small" />
          <span class="wb-pm-row-copy">
            <span class="wb-pm-row-name">{{ fn2(item.mode) }}</span>
            <small class="wb-pm-row-reason">{{ fn3(item) }}</small>
          </span>
        </WbMenuRadioItem>
      </WbMenuRadioGroup>
      <template #trigger>
        <WbTooltip
          :text="t('workbenchPerm.permissionModeLabel')"
          :shortcut="shortcut"
          :disabled="variant !== 'inline' || open2"
          side="top"
        >
          <button
            ref_key="triggerEl"
            ref="triggerEl"
            type="button"
            :class="[variant === 'field' ? 'wb-pm-field' : 'wb-inline-choice', `is-mode-${modelValue}`, { 'is-attention': attentionRequired &amp;&amp; variant === 'inline' }]"
            :data-attention="attentionRequired &amp;&amp; variant === 'inline' ? 'true' : undefined"
            :disabled="disabled"
            :aria-disabled="pending ? 'true' : undefined"
            aria-haspopup="menu"
            :aria-expanded="open2 ? 'true' : 'false'"
            data-testid="workbench-permission-mode-trigger"
            @keydown="handleKeydown"
          >
            <PermissionMark :name="modelValue || 'default'" size="bare" />
            <span class="wb-pm-label" data-testid="workbench-permission-mode-label">{{ computedValue2 }}</span>
            <ChevronDownIcon
              v-if="variant === 'field'"
              class="wb-pm-caret"
              :size="16"
              :stroke-width="1.75"
              aria-hidden="true"
            />
            <span
              v-if="pending"
              class="wb-pending-dot"
              aria-hidden="true"
              data-testid="workbench-permission-mode-pending"
            />
          </button>
        </WbTooltip>
      </template>
    </WbMenu>
    <span class="sr-only" role="status">{{ pending ? t('workbenchPerm.pending') : '' }}</span>
    <WbAlertDialog
      v-model:open="open3"
      :title="t('workbenchPerm.bypassTitle')"
      :description="t('workbenchPerm.bypassWarning')"
      :cancel-label="t('workbenchPerm.cancel')"
      :confirm-label="t('workbenchPerm.confirmRisk')"
      variant="destructive"
      icon="bypassPermissions"
      tone="danger"
      cancel-test-id="workbench-bypass-cancel"
      confirm-test-id="workbench-bypass-accept"
      data-testid="workbench-bypass-confirm"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    >
      <BypassFacts />
    </WbAlertDialog>
  </div>
</template>

<style>
html.lite .wb-inline-choice,
html.lite .wb-pending-dot {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-inline-choice,
  .wb-pending-dot {
    animation: none !important;
    transition: none !important;
  }
}

.wb-pm {
  display: inline-flex;
  min-width: 0;
  position: relative;
}

.wb-pm-field,
.wb-pm.is-field {
  display: flex;
  width: 100%;
}

.wb-pm-field {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-0);
  cursor: pointer;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  font-weight: 400;
  gap: 8px;
  justify-content: space-between;
  line-height: 1.4;
  min-height: var(--wb-h-md);
  outline: none;
  padding: 0 10px;
  position: relative;
  text-align: left;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-pm-field:hover:not(:disabled),
.wb-pm-field[aria-expanded=true] {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-pm-field:focus-visible {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-pm-field:disabled {
  color: var(--wb-fg-3);
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-pm-field .wb-pm-label {
  flex: 1;
}

.wb-pm .is-mode-bypassPermissions .wb-pm-label {
  color: #ff9c84;
}

.wb-pm-caret {
  color: var(--wb-fg-3);
  flex: 0 0 auto;
}

.wb-pm .wb-inline-choice.is-attention {
  color: var(--wb-warning-fg);
  font-weight: 500;
}

.wb-pm .wb-inline-choice.is-attention:hover:not(:disabled),
.wb-pm .wb-inline-choice.is-attention[aria-expanded=true] {
  background: var(--wb-warning-bg);
  color: var(--wb-warning-fg);
}

.wb-pm-menu {
  max-width: min(400px,calc(100vw - 24px));
  min-width: 312px;
}

.wb-pm-row {
  padding-block: 7px;
}

.wb-pm-row .wb-menu-check-label {
  gap: 10px;
}

.wb-pm-row[data-state=checked] {
  background: color-mix(in srgb,var(--wb-primary) 13%,transparent);
  border-radius: 0;
  box-shadow: inset 3px 0 var(--wb-primary);
}

.wb-pm-row[data-state=checked][data-highlighted] {
  background: color-mix(in srgb,var(--wb-primary) 20%,transparent);
}

.wb-pm-row .wb-menu-indicator {
  color: var(--wb-primary);
}

.wb-pm-row.is-mode-bypassPermissions .wb-pm-row-name {
  color: #ff9c84;
}

.wb-pm-row.is-mode-bypassPermissions[data-state=checked] {
  background: color-mix(in srgb,#ff7a5c 12%,transparent);
  box-shadow: inset 3px 0 #ff7a5c;
}

.wb-pm-row.is-disabled .px-mark {
  filter: grayscale(.8);
  opacity: .6;
}

.wb-pm-row.is-disabled,
.wb-pm-row.is-disabled .wb-pm-row-name {
  color: var(--wb-fg-3);
}

.wb-pm-row.is-disabled.has-action {
  cursor: pointer;
}

.wb-pm-row-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  white-space: normal;
}

.wb-pm-row-name {
  color: inherit;
  font-weight: 500;
}

.wb-pm-row-reason {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.4;
  white-space: normal;
}

html.lite .wb-pm-field {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-pm-field {
    transition: none !important;
  }
}
</style>
