<script setup lang="ts">
import { computed, inject, ref, unref, useAttrs, watch } from "vue";

defineOptions({
  name: 'WbTextarea',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: ''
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
  rows: {
    default: 3
  },
  resize: {
    default: 'vertical'
  },
  id: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'input', 'change']);
const attrs = useAttrs();
const textareaRef = ref(null);
const value = inject(Symbol.for('wb-field-context'), null);
const value2 = inject(Symbol.for('wb-input-group-context'), null);
const dataSize = computed(() => props.size ?? value2?.size.value ?? 'md');
const computedValue = computed(() => props.unstyled || !!value2);
const isDisabled = computed(() => !!(props.disabled || value2?.disabled.value || value?.disabled.value));
const isInvalid = computed(() => !!(props.invalid || value2?.invalid.value || value?.invalid.value || attrs['aria-invalid'] === 'true' || attrs['aria-invalid'] === true));
const id2 = computed(() => props.id ?? attrs.id ?? value?.inputId.value);
const ariaDescribedby = computed(() => {
  const value3 = [attrs['aria-describedby'], value?.descriptionId.value, value?.errorId.value].filter(Boolean);
  return value3.length ? value3.join(' ') : undefined;
});
const computedValue2 = computed(() => {
  const {
    class: value3,
    style,
    id: id3,
    'aria-describedby': ariaDescribedby2,
    'aria-invalid': ariaInvalid,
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
  focus: () => textareaRef.value?.focus()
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
  focus: () => textareaRef.value?.focus(),
  blur: () => textareaRef.value?.blur(),
  select: () => textareaRef.value?.select(),
  el: textareaRef
});
</script>

<template>
  <span
    class="wb-textarea-control"
    :class="[!computedValue &amp;&amp; 'is-surface', `wb-textarea-control--size-${dataSize}`, { 'is-invalid': isInvalid, 'is-disabled': isDisabled }, $attrs.class]"
    :style="$attrs.style"
    :data-size="dataSize"
    data-slot="textarea-control"
  >
    <textarea
      :id="id2"
      ref_key="textareaRef"
      ref="textareaRef"
      class="wb-textarea"
      :style="{ resize: value2 ? 'none' : resize }"
      :rows="rows"
      :value="modelValue"
      :disabled="isDisabled"
      :readonly="readonly"
      :aria-invalid="isInvalid ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      data-slot="textarea"
      v-bind="computedValue2"
      @input="handleInput"
      @change="handleChange"
    ></textarea>
  </span>
</template>

<style>
.wb-textarea-control {
  box-sizing: border-box;
  display: inline-grid;
  min-width: 0;
  position: relative;
  width: 100%;
}

.wb-textarea-control.is-surface {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-xs);
  transition: border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-textarea-control.is-surface:before {
  border-radius: calc(var(--wb-radius-md, 8px) - 1px);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-textarea-control.is-surface:not(.is-disabled):not(.is-invalid):not(:has(:focus-visible)):before {
  box-shadow: var(--wb-rim);
}

.wb-textarea-control.is-surface:hover:not(.is-disabled):not(:has(:focus-visible)):not(.is-invalid) {
  border-color: var(--wb-border-hover);
}

.wb-textarea-control.is-surface:has(:focus-visible) {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-textarea-control.is-surface.is-invalid {
  border-color: var(--wb-danger);
  box-shadow: none;
}

.wb-textarea-control.is-surface.is-invalid:has(:focus-visible) {
  border-color: var(--wb-danger);
  box-shadow: var(--wb-ring-danger);
}

.wb-textarea-control.is-disabled {
  box-shadow: none;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-textarea {
  field-sizing: content;
  background: transparent;
  border: 0;
  border-radius: inherit;
  box-sizing: border-box;
  color: var(--wb-fg-1);
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  line-height: 1.5;
  min-height: 70px;
  min-width: 0;
  outline: none;
  padding: 6px 11px;
  width: 100%;
}

.wb-textarea::-moz-placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-textarea::placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-textarea:disabled {
  cursor: not-allowed;
}

.wb-textarea-control--size-sm .wb-textarea {
  min-height: 64px;
  padding: 4px 9px;
}

.wb-textarea-control--size-lg .wb-textarea {
  font-size: var(--wb-text-base,14px);
  min-height: 76px;
  padding: 8px 11px;
}

html.lite .wb-textarea-control {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-textarea-control {
    transition: none !important;
  }
}
</style>
