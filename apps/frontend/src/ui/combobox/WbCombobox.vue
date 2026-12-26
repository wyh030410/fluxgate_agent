<script setup lang="ts">
import { ChevronsUpDownIcon, XIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack } from "@/shared/lib/dialogStack.js";
import { ComboboxAnchor, ComboboxContent, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxLabel, ComboboxPortal, ComboboxRoot, ComboboxSeparator, ComboboxTrigger, ComboboxViewport } from "@/vendor/reka-ui-combobox.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: undefined
  },
  searchTerm: {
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
  emptyText: {
    default: 'No matches'
  },
  statusText: {
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  clearable: {
    type: Boolean,
    default: false
  },
  size: {
    default: 'md'
  },
  variant: {
    default: 'default'
  },
  displayLabel: {
    default: undefined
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
  openOnClick: {
    type: Boolean,
    default: true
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
  clearLabel: {
    default: 'Clear'
  },
  triggerLabel: {
    default: 'Toggle options'
  },
  contentTestId: {
    default: undefined
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:modelValue', 'update:searchTerm', 'update:open']);
const state = ref(false);
const state2 = ref('');
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state.value,
  set: value => {
    state.value = value;
    emit('update:open', value);
  }
});
const modelValue2 = computed({
  get: () => props.searchTerm !== undefined ? props.searchTerm : state2.value,
  set: value => {
    state2.value = value;
    emit('update:searchTerm', value);
  }
});
const computedValue = computed(() => {
  if (props.groups && props.groups.length > 0) return props.groups;
  if (!props.options.some(option => !!option.group)) return [{
    options: props.options
  }];
  const map = new Map();
  for (const option of props.options) {
    const group = option.group ?? '',
      value = map.get(group) ?? [];
    value.push(option);
    map.set(group, value);
  }
  return Array.from(map.entries()).map(([arg, options2]) => ({
    label: arg || undefined,
    options: options2
  }));
});
const computedValue2 = computed(() => {
  const map = new Map();
  for (const item of computedValue.value) for (const option of item.options) {
    map.set(option.value, option.label);
  }
  return map;
});
const computedValue3 = computed(() => {
  const lowerCase = modelValue2.value.trim().toLowerCase(),
    value = props.displayLabel ? props.displayLabel.toLowerCase() : props.modelValue ? (computedValue2.value.get(props.modelValue) ?? props.modelValue).toLowerCase() : '';
  if (!lowerCase || value && lowerCase === value) return computedValue.value;
  const list = [];
  for (const item of computedValue.value) {
    const options2 = item.options.filter(option => option.label.toLowerCase().includes(lowerCase) || option.value.toLowerCase().includes(lowerCase) || option.description && option.description.toLowerCase().includes(lowerCase));
    if (options2.length > 0) {
      list.push({
        label: item.label,
        options: options2
      });
    }
  }
  return list;
});
const computedValue4 = computed(() => computedValue3.value.some(item => item.options.length > 0));
function displayValue(arg) {
  if (props.displayLabel && (arg == null || arg === '' || String(arg) === props.modelValue)) return props.displayLabel;
  if (arg == null || arg === '') return '';
  const value = String(arg);
  return computedValue2.value.get(value) ?? value;
}
let count = 0;
function handlePointerdown() {
  count = Date.now();
}
function handleClick() {
  props.disabled || !props.openOnClick || Date.now() - count < 1000 || (open2.value = true);
}
function handleClick2() {
  props.disabled || Date.now() - count < 1000 || (open2.value = !open2.value);
}
function fn() {
  modelValue2.value = '';
  emit('update:modelValue', '');
}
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
  <ComboboxRoot
    :model-value="modelValue"
    v-model:open="open2"
    :disabled="disabled"
    :ignore-filter="true"
    :open-on-click="openOnClick"
    @update:modelValue="emit('update:modelValue', $event == null ? '' : String($event))"
  >
    <ComboboxAnchor
      class="wb-combobox-anchor"
      :class="[`is-${size}`, variant === 'ghost' &amp;&amp; 'is-ghost', { 'is-disabled': disabled, 'is-invalid': invalid, 'has-leading': !!$slots.leading }]"
      data-slot="combobox-input-group"
    >
      <span v-if="$slots.leading" class="wb-combobox-leading" aria-hidden="true">
        <slot name="leading" />
      </span>
      <ComboboxInput
        v-bind="$attrs"
        v-model="modelValue2"
        class="wb-combobox-input"
        :display-value="displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-invalid="invalid ? 'true' : undefined"
        data-slot="combobox-input"
        @pointerdown="handlePointerdown"
        @pointerup="handlePointerdown"
        @click="handleClick"
      />
      <button
        v-if="clearable &amp;&amp; (modelValue || modelValue2) &amp;&amp; !disabled"
        type="button"
        class="wb-combobox-btn"
        :aria-label="clearLabel"
        data-slot="combobox-clear"
        @click.stop="fn"
      >
        <XIcon class="wb-combobox-icon" aria-hidden="true" />
      </button>
      <ComboboxTrigger
        v-else
        class="wb-combobox-btn"
        :disabled="disabled"
        :aria-label="triggerLabel"
        data-slot="combobox-trigger"
        @pointerdown="handlePointerdown"
        @pointerup="handlePointerdown"
        @click="handleClick2"
      >
        <ChevronsUpDownIcon class="wb-combobox-icon" aria-hidden="true" />
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal :to="portalTo">
      <ComboboxContent
        class="wb-combobox-popup"
        :class="contentClass"
        position="popper"
        :side="side"
        :align="align"
        :side-offset="sideOffset"
        :collision-padding="overlayPadding"
        :avoid-collisions="true"
        :data-testid="contentTestId"
        data-slot="combobox-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
      >
        <div
          v-if="statusText || loading"
          class="wb-combobox-status"
          role="status"
          aria-live="polite"
          data-slot="combobox-status"
        >
          <span v-if="loading" class="wb-combobox-spinner" aria-hidden="true" />
          <span>{{ statusText }}</span>
        </div>
        <ComboboxViewport class="wb-combobox-list" data-slot="combobox-list">
          <slot>
            <div v-if="!computedValue4 &amp;&amp; !loading" class="wb-combobox-empty" data-slot="combobox-empty">
              <slot name="empty">{{ emptyText }}</slot>
            </div>
            <template v-for="(item, index) in computedValue3" :key="item.label ?? index">
              <ComboboxSeparator v-if="index > 0" class="wb-combobox-separator" data-slot="combobox-separator" />
              <ComboboxGroup class="wb-combobox-group" data-slot="combobox-group">
                <ComboboxLabel
                  v-if="item.label"
                  class="wb-combobox-group-label"
                  data-slot="combobox-group-label"
                >{{ item.label }}</ComboboxLabel>
                <ComboboxItem
                  v-for="value in item.options"
                  :key="value.value"
                  class="wb-combobox-item"
                  :value="value.value"
                  :disabled="value.disabled"
                  :text-value="value.label"
                  :data-testid="value.testId"
                  data-slot="combobox-item"
                >
                  <ComboboxItemIndicator class="wb-combobox-indicator">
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
                  </ComboboxItemIndicator>
                  <div class="wb-combobox-item-body">
                    <span class="wb-combobox-item-label">{{ value.label }}</span>
                    <span v-if="value.description" class="wb-combobox-item-desc">{{ value.description }}</span>
                  </div>
                </ComboboxItem>
              </ComboboxGroup>
            </template>
          </slot>
        </ComboboxViewport>
        <div v-if="$slots.footer" class="wb-combobox-footer" data-slot="combobox-footer">
          <slot name="footer" :close="() => { open2 = false; }" />
        </div>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<style>
.wb-combobox-anchor {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  display: inline-flex;
  min-height: var(--wb-h-md);
  min-width: 160px;
  position: relative;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-combobox-anchor:before {
  border-radius: calc(var(--wb-radius-md) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-combobox-anchor.is-sm {
  min-height: var(--wb-h-sm);
}

.wb-combobox-anchor.is-lg {
  min-height: var(--wb-h-lg);
}

.wb-combobox-anchor.is-ghost {
  background: transparent;
  border-color: transparent;
  border-radius: var(--wb-radius-sm);
  box-shadow: none;
  color: var(--wb-fg-2);
  height: var(--wb-h-sm);
  max-width: 210px;
  min-height: var(--wb-h-sm);
  min-width: 120px;
  width: auto;
}

.wb-combobox-anchor.is-ghost:before {
  box-shadow: none;
}

.wb-combobox-anchor.is-ghost:hover:not(.is-disabled) {
  background: var(--wb-bg-hover);
  border-color: transparent;
  color: var(--wb-fg-0);
}

.wb-combobox-anchor.is-ghost:focus-within {
  background: var(--wb-bg-surface);
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
  color: var(--wb-fg-0);
}

.wb-combobox-leading {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
  padding-inline-start: 7px;
  pointer-events: none;
}

.wb-combobox-anchor.has-leading .wb-combobox-input {
  padding-inline-start: 6px;
}

.wb-combobox-footer {
  border-top: 1px solid var(--wb-border);
  padding: 4px;
}

.wb-combobox-anchor:hover:not(.is-disabled) {
  border-color: var(--wb-border-hover);
}

.wb-combobox-anchor:focus-within {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-combobox-anchor.is-disabled:before,
.wb-combobox-anchor.is-invalid:before,
.wb-combobox-anchor:focus-within:before {
  box-shadow: none;
}

.wb-combobox-anchor.is-invalid {
  border-color: var(--wb-danger);
}

.wb-combobox-anchor.is-invalid:focus-within {
  box-shadow: var(--wb-ring-danger);
}

.wb-combobox-anchor.is-disabled {
  box-shadow: none;
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-combobox-input {
  background: transparent;
  border: 0;
  color: var(--wb-fg-1);
  flex: 1;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  height: 100%;
  line-height: 1.4;
  min-width: 0;
  outline: none;
  padding: 5px 30px 5px 11px;
  width: 100%;
}

.wb-combobox-input::-moz-placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-combobox-input::placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-combobox-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 26px;
  inset-inline-end: 2px;
  justify-content: center;
  outline: none;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  transition: color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 26px;
}

.wb-combobox-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-combobox-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-combobox-icon {
  height: var(--wb-icon);
  pointer-events: none;
  width: var(--wb-icon);
}

.wb-combobox-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  max-width: min(400px,var(--reka-combobox-content-available-width, calc(100vw - 20px) ));
  min-width: var(--reka-combobox-trigger-width,200px);
  outline: none;
  position: relative;
  transform-origin: var(--reka-combobox-content-transform-origin,top left);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-menu);
}

.wb-combobox-popup:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-combobox-anchor,
:root[data-theme=dark] .wb-combobox-popup,
[data-theme=dark] .wb-combobox-anchor,
[data-theme=dark] .wb-combobox-popup {
  background-clip: border-box;
}

.wb-combobox-popup[data-state=open] {
  animation: wb-combobox-in var(--wb-dur-fast) var(--wb-ease-out) both;
}

.wb-combobox-popup[data-state=closed] {
  animation: wb-combobox-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-combobox-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-combobox-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-combobox-status {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  font-weight: 500;
  gap: 8px;
  padding: 7px 10px;
}

.wb-combobox-spinner {
  animation: wb-combobox-spin .7s linear infinite;
  border: 1.5px solid var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  border-top: 1.5px solid transparent;
  height: 12px;
  width: 12px;
}

@keyframes wb-combobox-spin {
  to {
    transform: rotate(1turn);
  }
}

.wb-combobox-list {
  max-height: min(var(--reka-combobox-content-available-height,320px),340px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
}

.wb-combobox-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  padding: 14px 10px;
  text-align: center;
}

.wb-combobox-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.25;
  padding: 6px 8px 4px;
}

.wb-combobox-separator {
  background: var(--wb-border);
  height: 1px;
  margin: 4px 8px;
}

.wb-combobox-item {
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

.wb-combobox-item[data-highlighted] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-combobox-item[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-combobox-indicator {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  grid-column: 1;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.wb-combobox-indicator svg {
  height: 14px;
  width: 14px;
}

.wb-combobox-item-body {
  display: flex;
  flex-direction: column;
  grid-column: 2;
  min-width: 0;
}

.wb-combobox-item-desc,
.wb-combobox-item-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-combobox-item-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

html.lite .wb-combobox-popup,
html.lite .wb-combobox-popup[data-state=closed],
html.lite .wb-combobox-popup[data-state=open],
html.lite .wb-combobox-spinner {
  animation: none !important;
  box-shadow: var(--wb-shadow-md);
}

html.lite .wb-combobox-anchor,
html.lite .wb-combobox-btn,
html.lite .wb-combobox-item {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-combobox-popup[data-state=closed],
  .wb-combobox-popup[data-state=open],
  .wb-combobox-spinner {
    animation: none !important;
  }
  .wb-combobox-anchor,
  .wb-combobox-btn,
  .wb-combobox-item {
    transition: none !important;
  }
}
</style>
