<script setup lang="ts">
import { computed, inject, ref, useAttrs, watch } from "vue";

defineOptions({
  name: 'WbInput',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: ''
  },
  type: {
    default: 'text'
  },
  size: {
    default: undefined
  },
  invalid: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  unstyled: {
    type: Boolean,
    default: false
  },
  id: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'input', 'change']);
const attrs = useAttrs();
const inputRef = ref(null);
const value = inject(Symbol.for('wb-field-context'), null);
const value2 = inject(Symbol.for('wb-input-group-context'), null);
const dataSize = computed(() => props.size ?? value2?.size.value ?? 'md');
const computedValue = computed(() => props.unstyled || !!value2);
const isDisabled = computed(() => !!(props.disabled || value2?.disabled.value || value?.disabled.value));
const isInvalid = computed(() => !!(props.invalid || value2?.invalid.value || value?.invalid.value || attrs['aria-invalid'] === 'true' || attrs['aria-invalid'] === true));
const id2 = computed(() => props.id ?? attrs.id ?? value?.inputId.value);
const type2 = computed(() => props.type === 'password' && value2?.passwordVisible.value ? 'text' : props.type);
const ariaDescribedby = computed(() => {
  const value3 = [attrs['aria-describedby'], value?.descriptionId.value, value?.errorId.value].filter(Boolean);
  return value3.length ? value3.join(' ') : undefined;
});
const dataSlot = computed(() => attrs['data-slot'] ?? 'input');
const computedValue2 = computed(() => {
  const {
    class: value3,
    style,
    id: id3,
    'aria-describedby': ariaDescribedby2,
    'aria-invalid': ariaInvalid,
    'data-slot': dataSlot2,
    onInput,
    onChange,
    ...value4
  } = attrs;
  return value4;
});
function setValue(arg) {
  emit('update:modelValue', arg);
  value2?.notifyValue(arg);
}
value2 && (value2.registerControl({
  getValue: () => String(props.modelValue ?? ''),
  setValue,
  focus: () => inputRef.value?.focus()
}), watch(() => props.modelValue, arg => value2.notifyValue(String(arg ?? '')), {
  immediate: true
}));
function handleInput(arg) {
  const target = arg.target?.value ?? '';
  setValue(target);
  emit('input', arg);
}
function handleChange(arg) {
  emit('change', arg);
}
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
  el: inputRef
});
</script>

<template>
  <span
    class="wb-input-control"
    :class="[!computedValue &amp;&amp; 'is-surface', `wb-input-control--size-${dataSize}`, { 'is-invalid': isInvalid, 'is-disabled': isDisabled }, $attrs.class]"
    :style="$attrs.style"
    :data-size="dataSize"
    data-slot="input-control"
  >
    <input
      :id="id2"
      ref_key="inputRef"
      ref="inputRef"
      class="wb-input"
      :type="type2"
      :value="modelValue"
      :disabled="isDisabled"
      :readonly="readonly"
      :aria-invalid="isInvalid ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :data-slot="dataSlot"
      v-bind="computedValue2"
      @input="handleInput"
      @change="handleChange"
    >
  </span>
</template>

<style>
.wb-input-control {
  box-sizing: border-box;
  display: inline-flex;
  min-width: 0;
  position: relative;
  width: 100%;
}

.wb-input-control.is-surface {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-xs);
  transition: border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-input-control.is-surface:before {
  border-radius: calc(var(--wb-radius-md, 8px) - 1px);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-input-control.is-surface:not(.is-disabled):not(.is-invalid):not(:has(:focus-visible)):before {
  box-shadow: var(--wb-rim);
}

.wb-input-control.is-surface:hover:not(.is-disabled):not(:has(:focus-visible)):not(.is-invalid) {
  border-color: var(--wb-border-hover);
}

.wb-input-control.is-surface:has(:focus-visible) {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-input-control.is-surface.is-invalid {
  border-color: var(--wb-danger);
  box-shadow: none;
}

.wb-input-control.is-surface.is-invalid:has(:focus-visible) {
  border-color: var(--wb-danger);
  box-shadow: var(--wb-ring-danger);
}

.wb-input-control.is-disabled {
  box-shadow: none;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-input {
  background: transparent;
  border: 0;
  border-radius: inherit;
  box-sizing: border-box;
  color: var(--wb-fg-1);
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  min-width: 0;
  outline: none;
  width: 100%;
}

.wb-input::-moz-placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-input::placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-input:disabled {
  cursor: not-allowed;
}

.wb-input[type=search]::-webkit-search-cancel-button,
.wb-input[type=search]::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
}

.wb-input-control--size-sm .wb-input {
  height: calc(var(--wb-h-sm, 28px) - 2px);
  padding: 0 9px;
}

.wb-input-control--size-md .wb-input {
  height: calc(var(--wb-h-md, 32px) - 2px);
  padding: 0 11px;
}

.wb-input-control--size-lg .wb-input {
  font-size: var(--wb-text-base,14px);
  height: calc(var(--wb-h-lg, 36px) - 2px);
  padding: 0 11px;
}

html.lite .wb-input-control {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-input-control {
    transition: none !important;
  }
}

.wb-cmd__input :deep(.wb-input) {
  font-size: var(--wb-text-base,14px);
  height: 36px;
}
</style>
