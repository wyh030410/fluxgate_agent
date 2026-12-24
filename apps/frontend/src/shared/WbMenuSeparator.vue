<script setup lang="ts">
import { DropdownMenuSeparator } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
</script>

<template>
  <DropdownMenuSeparator v-bind="$attrs" class="wb-menu-separator" data-slot="menu-separator" />
</template>

<style>
.wb-menu-separator {
  background: var(--wb-border);
  height: 1px;
  margin: 4px 8px;
}
</style>
