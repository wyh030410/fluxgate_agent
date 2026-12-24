<script setup lang="ts">
import { DropdownMenuRadioGroup } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
defineProps({
  modelValue: {}
});
const emit = defineEmits(['update:modelValue']);
</script>

<template>
  <DropdownMenuRadioGroup
    v-bind="$attrs"
    :model-value="modelValue"
    data-slot="menu-radio-group"
    @update:modelValue="emit('update:modelValue', $event)"
  >
    <slot />
  </DropdownMenuRadioGroup>
</template>
