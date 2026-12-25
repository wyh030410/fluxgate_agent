<script setup lang="ts">
import { ChevronDownIcon, ChevronUpIcon, ChevronsUpDownIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { SelectContent, SelectGroup, SelectItem, SelectItemIndicator, SelectItemText, SelectLabel, SelectPortal, SelectRoot, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, SelectViewport } from "@/vendor/reka-ui.js";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack } from "@/shared/lib/dialogStack.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: undefined
  },
  options: {
    default: () => []
  },
  groups: {
    default: undefined
  },
  placeholder: {
    default: ''
  },
  size: {
    default: 'md'
  },
  triggerVariant: {
    default: 'default'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  invalid: {
    type: Boolean,
    default: false
  },
  open: {
    type: Boolean,
    default: undefined
  },
  side: {
    default: 'bottom'
  },
  align: {
    default: 'start'
  },
  sideOffset: {
    default: 4
  },
  portalTo: {
    default: 'body'
  },
  ariaLabel: {
    default: undefined
  },
  contentTestId: {
    default: undefined
  },
  contentClass: {
    default: ''
  },
  contentAttrs: {
    default: () => ({})
  }
});
const emit = defineEmits(['update:modelValue', 'update:open']);
const state4 = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state4.value,
  set: value => {
    state4.value = value;
    emit('update:open', value);
  }
});
let count = 0;
function handlePointerdown() {
  count = Date.now();
}
function handleClick() {
  props.disabled || Date.now() - count < 1000 || (open2.value = !open2.value);
}
let count2 = 0;
function handlePointerup() {
  count2 = Date.now();
}
function fn(arg, arg2) {
  arg2 || Date.now() - count2 < 1000 || (emit('update:modelValue', arg), open2.value = false);
}
const computedValue = computed(() => {
  if (props.groups && props.groups.length > 0) return props.groups;
  if (!props.options.some(option => !!option.group)) return [{
    options: props.options
  }];
  const map5 = new Map();
  for (const option of props.options) {
    const group = option.group ?? '',
      value = map5.get(group) ?? [];
    value.push(option);
    map5.set(group, value);
  }
  return Array.from(map5.entries()).map(([arg, options3]) => ({
    label: arg || undefined,
    options: options3
  }));
});
const {
  guardEscapeKeyDown
} = createDialogStack({
  open: open2,
  modal: false,
  onClose: () => {
    open2.value = false;
  }
});
</script>

<template>
  <SelectRoot
    :model-value="modelValue !== undefined ? String(modelValue) : undefined"
    v-model:open="open2"
    :disabled="disabled"
    @update:modelValue="emit('update:modelValue', String($event))"
  >
    <SelectTrigger
      v-bind="$attrs"
      class="wb-select-trigger"
      :class="[`is-${size}`, triggerVariant === 'ghost' &amp;&amp; 'is-ghost']"
      :aria-label="ariaLabel"
      :aria-invalid="invalid ? 'true' : undefined"
      data-slot="select-trigger"
      @pointerdown="handlePointerdown"
      @pointerup="handlePointerdown"
      @click="handleClick"
    >
      <slot name="value">
        <SelectValue class="wb-select-value" :placeholder="placeholder" data-slot="select-value" />
      </slot>
      <ChevronsUpDownIcon class="wb-select-chevron" aria-hidden="true" />
    </SelectTrigger>
    <SelectPortal :to="portalTo">
      <SelectContent
        v-bind="contentAttrs"
        class="wb-select-popup"
        :class="contentClass"
        position="popper"
        :side="side"
        :align="align"
        :side-offset="sideOffset"
        :collision-padding="overlayPadding"
        :avoid-collisions="true"
        :data-testid="contentTestId"
        data-slot="select-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
      >
        <SelectScrollUpButton class="wb-select-scroll-btn" data-slot="select-scroll-up">
          <ChevronUpIcon class="wb-select-scroll-icon" aria-hidden="true" />
        </SelectScrollUpButton>
        <SelectViewport class="wb-select-list" data-slot="select-list">
          <slot :close="() => { open2 = false; }">
            <template v-for="(item, index) in computedValue" :key="item.label ?? index">
              <SelectSeparator v-if="index > 0" class="wb-select-separator" data-slot="select-separator" />
              <SelectGroup data-slot="select-group">
                <SelectLabel v-if="item.label" class="wb-select-group-label" data-slot="select-group-label">{{ item.label }}</SelectLabel>
                <SelectItem
                  v-for="option in item.options"
                  :key="String(option.value)"
                  class="wb-select-item"
                  :value="String(option.value)"
                  :disabled="option.disabled"
                  :text-value="option.label"
                  :data-testid="option.testId"
                  data-slot="select-item"
                  @pointerup="handlePointerup"
                  @click="fn(option.value, option.disabled)"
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
                  <SelectItemText class="wb-select-item-text">
                    <slot name="item" :option="option">{{ option.label }}</slot>
                  </SelectItemText>
                  <span v-if="option.description" class="wb-select-item-description">{{ option.description }}</span>
                </SelectItem>
              </SelectGroup>
            </template>
          </slot>
        </SelectViewport>
        <div v-if="$slots.footer" class="wb-select-footer" data-slot="select-footer">
          <slot name="footer" :close="() => { open2 = false; }" />
        </div>
        <SelectScrollDownButton class="wb-select-scroll-btn" data-slot="select-scroll-down">
          <ChevronDownIcon class="wb-select-scroll-icon" aria-hidden="true" />
        </SelectScrollDownButton>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<style>
.wb-select-trigger {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  cursor: default;
  display: inline-flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  gap: 8px;
  justify-content: space-between;
  min-height: var(--wb-h-md);
  min-width: 140px;
  outline: none;
  padding: 0 11px;
  position: relative;
  text-align: left;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 100%;
}

.wb-select-trigger:before {
  border-radius: calc(var(--wb-radius-md) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-select-trigger.is-sm {
  gap: 6px;
  min-height: var(--wb-h-sm);
  padding: 0 9px;
}

.wb-select-trigger.is-lg {
  min-height: var(--wb-h-lg);
}

.wb-select-trigger.is-ghost {
  background: transparent;
  border-color: transparent;
  border-radius: var(--wb-radius-sm);
  box-shadow: none;
  color: var(--wb-fg-2);
  cursor: pointer;
  gap: 5px;
  min-width: 0;
  padding: 0 8px;
  width: auto;
}

.wb-select-trigger.is-ghost:before {
  box-shadow: none;
}

.wb-select-trigger.is-ghost:hover:not([data-disabled]),
.wb-select-trigger.is-ghost[data-state=open] {
  background: var(--wb-bg-hover);
  border-color: transparent;
  box-shadow: none;
  color: var(--wb-fg-0);
}

.wb-select-trigger.is-ghost:focus-visible {
  border-color: transparent;
  box-shadow: var(--wb-ring);
}

.wb-select-footer {
  border-top: 1px solid var(--wb-border);
  padding: 4px;
}

.wb-select-trigger:hover:not([data-disabled]) {
  border-color: var(--wb-border-hover);
}

.wb-select-trigger:focus-visible,
.wb-select-trigger[data-state=open] {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-select-trigger:focus-visible:before,
.wb-select-trigger[aria-invalid=true]:before,
.wb-select-trigger[data-disabled]:before,
.wb-select-trigger[data-state=open]:before {
  box-shadow: none;
}

.wb-select-trigger[aria-invalid=true] {
  border-color: var(--wb-danger);
}

.wb-select-trigger[aria-invalid=true]:focus-visible {
  box-shadow: var(--wb-ring-danger);
}

.wb-select-trigger[data-disabled] {
  box-shadow: none;
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-select-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-select-trigger[data-placeholder] .wb-select-value {
  color: var(--wb-fg-placeholder);
}

.wb-select-chevron {
  flex-shrink: 0;
  height: var(--wb-icon);
  margin-inline-end: -3px;
  opacity: .72;
  pointer-events: none;
  width: var(--wb-icon);
}

.wb-select-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  font-family: var(--font-body,system-ui,sans-serif);
  max-width: min(360px,var(--reka-select-content-available-width, calc(100vw - 20px) ));
  min-width: var(--reka-select-trigger-width,160px);
  outline: none;
  position: relative;
  transform-origin: var(--reka-select-content-transform-origin,top left);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-menu);
}

.wb-select-popup:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-select-popup,
:root[data-theme=dark] .wb-select-trigger,
[data-theme=dark] .wb-select-popup,
[data-theme=dark] .wb-select-trigger {
  background-clip: border-box;
}

.wb-select-popup[data-state=open] {
  animation: wb-select-in var(--wb-dur-fast) var(--wb-ease-out) both;
}

.wb-select-popup[data-state=closed] {
  animation: wb-select-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-select-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-select-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-select-list {
  max-height: min(var(--reka-select-content-available-height,320px),320px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
}

.wb-select-scroll-btn {
  align-items: center;
  color: var(--wb-fg-3);
  cursor: default;
  display: flex;
  height: 22px;
  justify-content: center;
}

.wb-select-scroll-icon {
  height: 14px;
  width: 14px;
}

.wb-select-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.25;
  padding: 6px 8px 4px;
}

.wb-select-separator {
  background: var(--wb-border);
  height: 1px;
  margin: 4px 8px;
}

.wb-select-item {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: default;
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 8px;
  grid-template-columns: 14px minmax(0,1fr);
  line-height: 1.35;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 4px 10px 4px 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-select-item[data-highlighted] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-select-item[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-select-indicator {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  grid-column: 1;
  justify-content: center;
}

.wb-select-indicator,
.wb-select-indicator svg {
  height: 14px;
  width: 14px;
}

.wb-select-item-text {
  grid-column: 2;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-select-item-description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  grid-column: 2;
  line-height: 1.4;
  margin-top: -6px;
  overflow-wrap: anywhere;
  white-space: normal;
}

html.lite .wb-select-popup,
html.lite .wb-select-popup[data-state=closed],
html.lite .wb-select-popup[data-state=open] {
  animation: none !important;
  box-shadow: var(--wb-shadow-md);
}

html.lite .wb-select-item,
html.lite .wb-select-trigger {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-select-popup[data-state=closed],
  .wb-select-popup[data-state=open] {
    animation: none !important;
  }
  .wb-select-item,
  .wb-select-trigger {
    transition: none !important;
  }
}
</style>
