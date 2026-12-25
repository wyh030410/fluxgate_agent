<script setup lang="ts">
import { computed, inject, useAttrs } from "vue";

defineOptions({
  name: 'WbSwitch',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  id: {
    default: undefined
  },
  ariaLabel: {
    default: undefined
  },
  ariaLabelledby: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'change']);
const attrs = useAttrs();
const value = inject(Symbol.for('wb-field-context'), null);
const isDisabled = computed(() => !!(props.disabled || value?.disabled.value));
const id2 = computed(() => props.id ?? attrs.id ?? value?.inputId.value);
const ariaDescribedby = computed(() => {
  const value2 = [attrs['aria-describedby'], value?.descriptionId.value, value?.errorId.value].filter(Boolean);
  return value2.length ? value2.join(' ') : undefined;
});
const computedValue = computed(() => {
  const {
    class: value2,
    style,
    id: id3,
    'aria-describedby': ariaDescribedby2,
    'aria-label': ariaLabel2,
    'aria-labelledby': ariaLabelledby2,
    ...value3
  } = attrs;
  return value3;
});
function handleClick() {
  if (isDisabled.value) return;
  const value2 = !props.modelValue;
  emit('update:modelValue', value2);
  emit('change', value2);
}
</script>

<template>
  <button
    :id="id2"
    type="button"
    role="switch"
    class="wb-switch"
    :class="[{ 'is-checked': modelValue, 'is-disabled': isDisabled }, $attrs.class]"
    :style="$attrs.style"
    :disabled="isDisabled"
    :aria-checked="modelValue ? 'true' : 'false'"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-label="ariaLabel ?? $attrs['aria-label']"
    :aria-labelledby="ariaLabelledby ?? $attrs['aria-labelledby']"
    :aria-describedby="ariaDescribedby"
    :data-state="modelValue ? 'checked' : 'unchecked'"
    data-slot="switch"
    v-bind="computedValue"
    @click="handleClick"
    @keydown.space.prevent="handleClick"
    v-on:keydown.enter.prevent="handleClick"
  >
    <span class="wb-switch__thumb" data-slot="switch-thumb" aria-hidden="true" />
    <slot />
  </button>
</template>

<style>
.wb-switch {
  --wb-switch-thumb: 16px;
  align-items: center;
  background: var(--wb-border-control);
  border: 0;
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 18px;
  outline: none;
  padding: 1px;
  position: relative;
  transition: background-color var(--wb-dur-normal,.2s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 32px;
}

:root[data-theme=dark] .wb-switch:not(.is-checked),
[data-theme=dark] .wb-switch:not(.is-checked) {
  background: var(--wb-bg-active);
  box-shadow: inset 0 0 0 1px var(--wb-border-control);
}

/* What is drawn is 18 px high, what the mouse can hit is 26. */
.wb-switch:after {
  content: "";
  inset: -4px;
  position: absolute;
}

.wb-switch.is-checked {
  background: var(--wb-primary);
}

.wb-switch__thumb {
  background: var(--wb-bg-surface);
  border-radius: var(--wb-radius-pill,9999px);
  box-shadow: var(--wb-shadow-xs);
  display: block;
  height: var(--wb-switch-thumb);
  pointer-events: none;
  transform: translate(0);
  transform-origin: left center;
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out),width var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: var(--wb-switch-thumb);
  will-change: transform;
}

:root[data-theme=dark] .wb-switch:not(.is-checked) .wb-switch__thumb,
[data-theme=dark] .wb-switch:not(.is-checked) .wb-switch__thumb {
  background: var(--wb-fg-0);
}

.wb-switch.is-checked .wb-switch__thumb {
  background: var(--wb-primary-fg);
  transform: translate(14px);
  transform-origin: right center;
}

.wb-switch:active:not(:disabled) .wb-switch__thumb {
  width: 19px;
}

.wb-switch.is-checked:active:not(:disabled) .wb-switch__thumb {
  transform: translate(11px);
}

.wb-switch:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-switch.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

html.lite .wb-switch,
html.lite .wb-switch__thumb {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-switch,
  .wb-switch__thumb {
    transition: none !important;
  }
}
</style>
