<script setup lang="ts">
import { computed } from "vue";

const props = defineProps({
  label: {},
  modelValue: {},
  min: {},
  max: {},
  step: {
    default: 1
  },
  unit: {
    default: ''
  },
  digits: {
    default: 0
  },
  testid: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'settle']);
const value = computed(() => Math.max(props.min, Math.min(props.max, Number.isFinite(props.modelValue) ? props.modelValue : 0)));
const value2 = computed(() => Number(value.value.toFixed(props.digits)));
function fn(arg) {
  const value3 = Number(arg);
  if (arg.trim() === '' || !Number.isFinite(value3)) return null;
  const value4 = Math.max(props.min, Math.min(props.max, value3));
  return emit('update:modelValue', value4), value4;
}
function handleInput(arg) {
  fn(arg.target.value);
}
function handleChange(arg) {
  const target = arg.target,
    value3 = fn(target.value);
  target.value = String(Number((value3 ?? value.value).toFixed(props.digits)));
  emit('settle');
}
</script>

<template>
  <label class="s3d-field" :data-testid="testid">
    <span class="s3d-field-label">{{ label }}</span>
    <input
      class="s3d-range"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="value"
      :aria-label="label"
      @input="handleInput"
      @change="emit('settle')"
    >
    <span class="s3d-num-wrap">
      <input
        class="s3d-num"
        type="number"
        :min="min"
        :max="max"
        :step="step"
        :value="value2"
        :aria-label="label"
        @change="handleChange"
        @keydown.stop
      >
      <span v-if="unit" class="s3d-unit">{{ unit }}</span>
    </span>
  </label>
</template>

<style>
.s3d-range {
  -moz-appearance: none;
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  cursor: pointer;
  height: 16px;
  margin: 0;
  width: 100%;
}

.s3d-range::-webkit-slider-runnable-track {
  background: var(--border-strong);
  border-radius: 1px;
  height: 2px;
}

.s3d-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  background: var(--text-0);
  border: none;
  border-radius: 50%;
  height: 12px;
  margin-top: -5px;
  width: 12px;
}

.s3d-range:focus-visible {
  outline: none;
}

.s3d-range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px var(--button-focus);
}

.s3d-num-wrap {
  align-items: center;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: flex;
  height: var(--sh-btn-h-sm);
  padding: 0 6px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.s3d-num-wrap:focus-within {
  border-color: var(--border-focus);
}

.s3d-num {
  -webkit-appearance: textfield;
  appearance: textfield;
  -moz-appearance: textfield;
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font: 400 var(--sh-font-xs)/1 var(--font-body);
  font-variant-numeric: tabular-nums;
  min-width: 0;
  outline: none;
  padding: 0;
  text-align: right;
  width: 100%;
}

.s3d-num::-webkit-inner-spin-button,
.s3d-num::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.s3d-unit {
  color: var(--text-3);
  font-size: 11px;
  margin-left: 2px;
}
</style>
