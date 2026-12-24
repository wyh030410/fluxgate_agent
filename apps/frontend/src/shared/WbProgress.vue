<script setup lang="ts">
import { computed, useId } from "vue";

defineOptions({
  name: 'WbProgress',
  inheritAttrs: false
});
const props = defineProps({
  value: {
    default: null
  },
  max: {
    default: 100
  },
  indeterminate: {
    type: Boolean,
    default: false
  },
  size: {
    default: 'md'
  },
  label: {
    default: undefined
  },
  showValue: {
    type: Boolean,
    default: false
  },
  ariaLabel: {
    default: undefined
  }
});
const id = `wb-progress-label-${useId()}`;
const isIndeterminate = computed(() => props.indeterminate || props.value === null || props.value === undefined);
const ariaValuemax = computed(() => props.max > 0 ? props.max : 100);
const computedValue = computed(() => isIndeterminate.value ? 0 : Math.min(ariaValuemax.value, Math.max(0, Number(props.value))));
const computedValue2 = computed(() => isIndeterminate.value ? 0 : Math.round(computedValue.value / ariaValuemax.value * 100));
</script>

<template>
  <div
    class="wb-progress"
    :class="[`wb-progress--size-${size}`, { 'is-indeterminate': isIndeterminate }]"
    role="progressbar"
    aria-valuemin="0"
    :aria-valuemax="ariaValuemax"
    :aria-valuenow="isIndeterminate ? undefined : computedValue"
    :aria-labelledby="label ? id : undefined"
    :aria-label="label ? undefined : ariaLabel"
    data-slot="progress"
    v-bind="$attrs"
  >
    <div v-if="label || showValue" class="wb-progress__meta">
      <span v-if="label" :id="id" class="wb-progress__label" data-slot="progress-label">{{ label }}</span>
      <span v-if="showValue &amp;&amp; !isIndeterminate" class="wb-progress__value" data-slot="progress-value">{{ computedValue2 }}%</span>
    </div>
    <div class="wb-progress__track" data-slot="progress-track">
      <div
        class="wb-progress__indicator"
        :style="isIndeterminate ? undefined : { width: `${computedValue2}%` }"
        data-slot="progress-indicator"
      />
    </div>
  </div>
</template>
