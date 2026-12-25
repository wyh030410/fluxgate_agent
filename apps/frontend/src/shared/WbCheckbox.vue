<script setup lang="ts">
import { computed, inject, useAttrs } from "vue";

defineOptions({
  name: 'WbCheckbox',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    type: [Boolean, String],
    default: false
  },
  indeterminate: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  invalid: {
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
const isIndeterminate = computed(() => props.indeterminate || props.modelValue === 'indeterminate');
const isChecked = computed(() => !isIndeterminate.value && props.modelValue === true);
const isDisabled = computed(() => !!(props.disabled || value?.disabled.value));
const isInvalid = computed(() => !!(props.invalid || value?.invalid.value || attrs['aria-invalid'] === 'true' || attrs['aria-invalid'] === true));
const id2 = computed(() => props.id ?? attrs.id ?? value?.inputId.value);
const ariaChecked = computed(() => isIndeterminate.value ? 'mixed' : isChecked.value ? 'true' : 'false');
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
    'aria-invalid': ariaInvalid,
    ...value3
  } = attrs;
  return value3;
});
function handleClick() {
  if (isDisabled.value) return;
  const value2 = isIndeterminate.value ? true : !isChecked.value;
  emit('update:modelValue', value2);
  emit('change', value2);
}
</script>

<template>
  <button
    :id="id2"
    type="button"
    role="checkbox"
    class="wb-checkbox"
    :class="[{ 'is-checked': isChecked, 'is-indeterminate': isIndeterminate, 'is-invalid': isInvalid, 'is-disabled': isDisabled }, $attrs.class]"
    :style="$attrs.style"
    :disabled="isDisabled"
    :aria-checked="ariaChecked"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-invalid="isInvalid ? 'true' : undefined"
    :aria-label="ariaLabel ?? $attrs['aria-label']"
    :aria-labelledby="ariaLabelledby ?? $attrs['aria-labelledby']"
    :aria-describedby="ariaDescribedby"
    :data-state="isIndeterminate ? 'indeterminate' : isChecked ? 'checked' : 'unchecked'"
    data-slot="checkbox"
    v-bind="computedValue"
    @click="handleClick"
    @keydown.space.prevent="handleClick"
  >
    <span
      v-if="isChecked || isIndeterminate"
      class="wb-checkbox__indicator"
      data-slot="checkbox-indicator"
      aria-hidden="true"
    >
      <svg
        v-if="isIndeterminate"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5.252 12h13.496" />
      </svg>
      <svg
        v-else
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
      </svg>
    </span>
  </button>
</template>

<style>
.wb-checkbox {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  color: var(--wb-primary-fg);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  outline: none;
  padding: 0;
  position: relative;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 16px;
}

.wb-checkbox:before {
  border-radius: 3px;
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

/* The box is 16 px, what the mouse can hit is 24. */
.wb-checkbox:after {
  content: "";
  inset: -5px;
  position: absolute;
}

.wb-checkbox:not(.is-checked):not(.is-indeterminate):not(.is-disabled):not(.is-invalid):not(:focus-visible):before {
  box-shadow: var(--wb-rim);
}

:root[data-theme=dark] .wb-checkbox:not(.is-checked):not(.is-indeterminate):not(.is-invalid),
[data-theme=dark] .wb-checkbox:not(.is-checked):not(.is-indeterminate):not(.is-invalid) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-checkbox:hover:not(.is-disabled):not(.is-checked):not(.is-indeterminate) {
  border-color: var(--wb-border-hover);
}

.wb-checkbox.is-checked,
.wb-checkbox.is-indeterminate {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
  box-shadow: none;
}

.wb-checkbox__indicator {
  align-items: center;
  color: var(--wb-primary-fg);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.wb-checkbox.is-invalid {
  border-color: var(--wb-danger);
  box-shadow: none;
}

.wb-checkbox:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-checkbox.is-invalid:focus-visible {
  box-shadow: var(--wb-ring-danger);
}

.wb-checkbox.is-disabled {
  box-shadow: none;
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

html.lite .wb-checkbox {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-checkbox {
    transition: none !important;
  }
}
</style>
