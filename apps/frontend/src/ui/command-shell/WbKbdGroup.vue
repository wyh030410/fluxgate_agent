<script setup lang="ts">
defineOptions({
  name: 'WbKbdGroup',
  inheritAttrs: false
});
</script>

<template>
  <kbd class="wb-kbd-group" data-slot="kbd-group" v-bind="$attrs">
    <slot />
  </kbd>
</template>

<style>
.wb-kbd-group {
  align-items: center;
  display: inline-flex;
  font-family: inherit;
  gap: 4px;
}
</style>
