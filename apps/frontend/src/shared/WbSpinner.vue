<script setup lang="ts">
import { LoaderCircleIcon } from "lucide-vue-next";

defineOptions({
  name: 'WbSpinner',
  inheritAttrs: false
});
defineProps({
  size: {
    default: 16
  },
  strokeWidth: {
    default: 2
  },
  label: {
    default: 'Loading'
  }
});
</script>

<template>
  <LoaderCircleIcon
    class="wb-spinner"
    :size="Number(size)"
    :stroke-width="Number(strokeWidth)"
    role="status"
    :aria-label="label"
    data-slot="spinner"
    v-bind="$attrs"
  />
</template>
