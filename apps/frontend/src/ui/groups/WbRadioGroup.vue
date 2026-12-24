<script setup lang="ts">
import { computed, provide, ref } from "vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";

defineOptions({
  name: 'WbRadioGroup',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: null
  },
  options: {
    default: undefined
  },
  variant: {
    default: 'default'
  },
  orientation: {
    default: 'vertical'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  ariaLabel: {
    default: undefined
  },
  ariaLabelledby: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'change']);
const state = ref([]);
function registerItem(arg) {
  const index = state.value.findIndex(item => item.value === arg.value);
  if (index >= 0) {
    state.value[index] = arg;
  } else {
    state.value.push(arg);
  }
}
function unregisterItem(arg) {
  state.value = state.value.filter(item => item.value !== arg);
}
function selectValue(arg) {
  if (!props.disabled) {
    emit('update:modelValue', arg);
    emit('change', arg);
  }
}
const activeTabStopValue = computed(() => {
  if (props.options) {
    const value3 = props.options.find(option => option.value === props.modelValue && !option.disabled);
    if (value3) return value3.value;
    const value4 = props.options.find(option => !option.disabled);
    return value4 ? value4.value : null;
  }
  const value = state.value.find(item => item.value === props.modelValue && !item.disabled);
  if (value) return value.value;
  const value2 = state.value.find(item => !item.disabled);
  return value2 ? value2.value : null;
});
provide(Symbol.for('wb-radio-group-context'), {
  modelValue: computed(() => props.modelValue),
  variant: computed(() => props.variant),
  groupDisabled: computed(() => props.disabled),
  activeTabStopValue,
  selectValue,
  registerItem,
  unregisterItem
});
const map = new Map();
function fn(arg, arg2) {
  if (arg2 instanceof HTMLElement || arg2 && typeof arg2 == 'object' && 'focus' in arg2) {
    map.set(arg, arg2);
  } else {
    map.delete(arg);
  }
}
function fn2() {
  return props.options ? props.options.filter(option => !props.disabled && !option.disabled).map(value => ({
    value: value.value,
    el: map.get(value.value) ?? null
  })) : state.value.filter(item => !props.disabled && !item.disabled).map(value => ({
    value: value.value,
    el: value.el
  }));
}
function handleKeydown(arg) {
  const value = fn2();
  if (!value.length) return;
  let count = 0;
  if (arg.key === 'ArrowDown' || arg.key === 'ArrowRight') {
    count = 1;
  } else if (arg.key === 'ArrowUp' || arg.key === 'ArrowLeft') {
    count = -1;
  } else if (arg.key !== 'Home' && arg.key !== 'End') return;
  arg.preventDefault();
  arg.stopPropagation();
  let count2 = 0;
  if (arg.key === 'End') {
    count2 = value.length - 1;
  } else if (arg.key !== 'Home') {
    const index = value.findIndex(item => item.el === arg.target || item.value === props.modelValue);
    count2 = ((index >= 0 ? index : 0) + count + value.length) % value.length;
  }
  const value2 = value[count2];
  if (value2) {
    selectValue(value2.value);
    value2.el?.focus();
  }
}
</script>

<template>
  <div
    role="radiogroup"
    class="wb-radio-group"
    :class="[`wb-radio-group--${variant}`, `wb-radio-group--${orientation}`, { 'is-disabled': disabled }]"
    :aria-orientation="orientation"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    data-slot="radio-group"
    v-bind="$attrs"
    @keydown="handleKeydown"
  >
    <template v-if="options">
      <button
        v-for="option in options"
        :key="String(option.value)"
        :ref="arg => fn(option.value, arg)"
        type="button"
        role="radio"
        class="wb-radio-option"
        :class="[variant === 'card' ? 'wb-radio-card' : 'wb-radio-row', { 'is-checked': modelValue === option.value, 'is-disabled': disabled || option.disabled }]"
        :disabled="disabled || option.disabled"
        :tabindex="disabled || option.disabled ? -1 : activeTabStopValue === option.value ? 0 : -1"
        :aria-checked="modelValue === option.value ? 'true' : 'false'"
        :aria-disabled="disabled || option.disabled ? 'true' : undefined"
        :data-value="String(option.value)"
        :data-state="modelValue === option.value ? 'checked' : 'unchecked'"
        data-slot="radio"
        @click="$event => !disabled &amp;&amp; !option.disabled &amp;&amp; selectValue(option.value)"
      >
        <span class="wb-radio-dot" :class="{ 'is-checked': modelValue === option.value }" aria-hidden="true">
          <span v-if="modelValue === option.value" class="wb-radio-dot__inner" />
        </span>
        <span class="wb-radio-body">
          <span class="wb-radio-label">{{ option.label }}</span>
          <span v-if="option.description" class="wb-radio-desc">{{ option.description }}</span>
        </span>
        <WbKbd v-if="option.keyHint !== undefined" class="wb-radio-kbd">{{ option.keyHint }}</WbKbd>
      </button>
    </template>
    <slot v-else />
  </div>
</template>

<style>
.wb-radio-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-radio-group--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 14px;
}

.wb-radio-group--card {
  gap: 8px;
}

.wb-radio-option {
  align-items: flex-start;
  background: transparent;
  border: 0;
  box-sizing: border-box;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  gap: 10px;
  outline: none;
  padding: 0;
  position: relative;
  text-align: left;
}

.wb-radio-row {
  align-items: center;
  border-radius: var(--wb-radius-sm,6px);
  gap: 8px;
  padding: 2px 0;
}

.wb-radio-row:focus-visible .wb-radio-dot {
  box-shadow: var(--wb-ring);
}

.wb-radio-card {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-xs);
  padding: 10px 12px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-radio-card:hover:not(.is-disabled) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-radio-card.is-checked {
  background: var(--wb-bg-subtle);
  border-color: var(--wb-primary);
}

.wb-radio-card:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-radio-dot {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  position: relative;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 16px;
}

.wb-radio-dot.is-checked {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
  box-shadow: none;
}

:root[data-theme=dark] .wb-radio-dot:not(.is-checked),
[data-theme=dark] .wb-radio-dot:not(.is-checked) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-radio-dot__inner {
  background: var(--wb-primary-fg);
  border-radius: var(--wb-radius-pill,9999px);
  height: 6px;
  width: 6px;
}

.wb-radio-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-radio-label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  line-height: 1.35;
}

.wb-radio-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.4;
}

.wb-radio-kbd {
  flex-shrink: 0;
  margin-left: auto;
}

.wb-radio-option.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

html.lite .wb-radio-card,
html.lite .wb-radio-dot {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-radio-card,
  .wb-radio-dot {
    transition: none !important;
  }
}
</style>
