<script setup lang="ts">
import { DropdownMenuLabel } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
defineProps({
  inset: {
    type: Boolean,
    default: false
  }
});
</script>

<template>
  <DropdownMenuLabel
    v-bind="$attrs"
    class="wb-menu-label"
    :data-inset="inset ? '' : undefined"
    data-slot="menu-label"
  >
    <slot />
  </DropdownMenuLabel>
</template>

<style>
.wb-menu-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.25;
  padding: 6px 8px 4px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-menu-label[data-inset] {
  padding-inline-start: 28px;
}
</style>
