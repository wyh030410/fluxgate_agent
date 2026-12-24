<script setup lang="ts">
defineOptions({
  name: 'WbSeparator',
  inheritAttrs: false
});
defineProps({
  orientation: {
    default: 'horizontal'
  },
  decorative: {
    type: Boolean,
    default: true
  }
});
</script>

<template>
  <div
    class="wb-separator"
    :class="`wb-separator--${orientation}`"
    :role="decorative ? 'none' : 'separator'"
    :aria-orientation="decorative ? undefined : orientation"
    :data-orientation="orientation"
    data-slot="separator"
    v-bind="$attrs"
  />
</template>

<style>
.wb-separator {
  background: var(--wb-border);
  flex-shrink: 0;
}

.wb-separator--horizontal {
  height: 1px;
  width: 100%;
}

.wb-separator--vertical {
  align-self: stretch;
  min-height: 12px;
  width: 1px;
}
</style>
