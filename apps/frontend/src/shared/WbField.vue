<script setup lang="ts">
import { computed, provide, useId, useSlots } from "vue";

defineOptions({
  name: 'WbField',
  inheritAttrs: false
});
const props = defineProps({
  label: {
    default: undefined
  },
  description: {
    default: undefined
  },
  error: {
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
  required: {
    type: Boolean,
    default: false
  },
  layout: {
    default: 'vertical'
  },
  id: {
    default: undefined
  }
});
const slots = useSlots();
const id2 = useId();
const inputId = computed(() => props.id || `wb-field-${id2}`);
const computedValue = computed(() => !!(props.description || slots.description));
const computedValue2 = computed(() => !!(props.error || slots.error));
const invalid2 = computed(() => !!(props.invalid || computedValue2.value));
const descriptionId = computed(() => computedValue.value ? `${inputId.value}-desc` : undefined);
const errorId = computed(() => computedValue2.value ? `${inputId.value}-err` : undefined);
provide(Symbol.for('wb-field-context'), {
  inputId,
  descriptionId,
  errorId,
  invalid: invalid2,
  disabled: computed(() => props.disabled)
});
</script>

<template>
  <div
    class="wb-field"
    :class="[`wb-field--${layout}`, { 'is-invalid': invalid2, 'is-disabled': disabled }]"
    :data-invalid="invalid2 ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    data-slot="field"
    v-bind="$attrs"
  >
    <div v-if="label || $slots.label || layout === 'row' &amp;&amp; computedValue" class="wb-field__meta">
      <label v-if="label || $slots.label" :for="inputId" class="wb-field__label" data-slot="field-label">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" class="wb-field__req" aria-hidden="true">*</span>
      </label>
      <p
        v-if="layout === 'row' &amp;&amp; computedValue"
        :id="descriptionId"
        class="wb-field__desc"
        data-slot="field-description"
      >
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div class="wb-field__control" data-slot="field-item">
      <slot
        :id="inputId"
        :invalid="invalid2"
        :describedBy="[descriptionId, errorId].filter(Boolean).join(' ') || undefined"
      />
    </div>
    <p
      v-if="layout === 'vertical' &amp;&amp; computedValue"
      :id="descriptionId"
      class="wb-field__desc"
      data-slot="field-description"
    >
      <slot name="description">{{ description }}</slot>
    </p>
    <p v-if="computedValue2" :id="errorId" role="alert" class="wb-field__error" data-slot="field-error">
      <slot name="error">{{ error }}</slot>
    </p>
  </div>
</template>

<style>
.wb-field {
  align-items: stretch;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  width: 100%;
}

.wb-field--row {
  align-items: center;
  -moz-column-gap: 16px;
  column-gap: 16px;
  display: grid;
  grid-template-columns: minmax(0,1fr) auto;
  row-gap: 4px;
}

.wb-field__meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-field__label {
  align-items: center;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 4px;
  line-height: 1.35;
}

.wb-field.is-disabled .wb-field__label {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-field__req {
  color: var(--wb-danger-fg);
}

.wb-field__control {
  align-items: center;
  display: flex;
  min-width: 0;
}

.wb-field--row .wb-field__control {
  justify-self: end;
}

.wb-field__desc {
  color: var(--wb-fg-3);
}

.wb-field__desc,
.wb-field__error {
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  margin: 0;
}

.wb-field__error {
  color: var(--wb-danger-fg);
}

.wb-field--row .wb-field__error {
  grid-column: 1/-1;
}
</style>
