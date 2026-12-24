<script setup lang="ts">
import { computed, useAttrs } from "vue";
import WbSwitch from "@/shared/WbSwitch.vue";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    type: Boolean
  },
  label: {},
  disabled: {
    type: Boolean
  }
});
const emit = defineEmits(['update:modelValue']);
const attrs = useAttrs();
const computedValue = computed(() => {
  const {
    class: value,
    style,
    ...value2
  } = attrs;
  return value2;
});
function handleClick() {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue);
  }
}
</script>

<template>
  <div class="wb-project-switch" :class="[{ 'is-disabled': disabled }, $attrs.class]" :style="$attrs.style">
    <span class="wb-project-switch__label" aria-hidden="true" @click="handleClick">{{ label }}</span>
    <WbSwitch
      v-bind="computedValue"
      :model-value="modelValue"
      :disabled="disabled"
      :aria-label="label"
      @update:modelValue="emit('update:modelValue', $event)"
    >
      <span class="wb-project-switch__sr">{{ label }}</span>
    </WbSwitch>
  </div>
</template>

<style scoped>
.wb-project-switch {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: 32px;
}

.wb-project-switch__label {
  color: var(--wb-fg-1);
  cursor: pointer;
  font-size: var(--wb-text-sm);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-project-switch__sr {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  border: 0;
  white-space: nowrap;
}

.wb-project-switch.is-disabled .wb-project-switch__label {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}
</style>
