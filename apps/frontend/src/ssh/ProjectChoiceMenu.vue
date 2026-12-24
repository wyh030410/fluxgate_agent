<script setup lang="ts">
import { computed } from "vue";
import WbField from "@/shared/WbField.vue";
import WbSelect from "@/shared/WbSelect.vue";

const wbEmptyText = '__wb_empty__';

const props = defineProps({
  modelValue: {},
  label: {},
  options: {},
  disabled: {
    type: Boolean
  }
});
const emit = defineEmits(['update:modelValue']);
function fn(arg) {
  return arg === '' ? wbEmptyText : arg;
}
function fn2(arg) {
  const value = String(arg);
  return value === wbEmptyText ? '' : value;
}
const options2 = computed(() => props.options.map(option => ({
  value: fn(option.value),
  label: option.label
})));
function handleUpdateModelValue(arg) {
  if (!props.disabled) {
    emit('update:modelValue', fn2(arg));
  }
}
</script>

<template>
  <WbField :label="label" :disabled="disabled" class="wb-project-choice">
    <WbSelect
      :model-value="fn(modelValue)"
      :options="options2"
      :disabled="disabled"
      :aria-label="label"
      @update:modelValue="handleUpdateModelValue"
    >
      <template #item="{ option }">
        <span :data-choice-value="fn2(option.value)">{{ option.label }}</span>
      </template>
    </WbSelect>
  </WbField>
</template>

<style scoped>
.wb-project-choice {
  min-width: 0;
}
</style>
