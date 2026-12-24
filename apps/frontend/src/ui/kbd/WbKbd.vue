<script setup lang="ts">
defineOptions({
  name: 'WbKbd',
  inheritAttrs: false
});
defineProps({
  variant: {
    default: 'default'
  },
  size: {
    default: 'sm'
  }
});
</script>

<template>
  <kbd
    class="wb-kbd"
    :class="[`wb-kbd--${variant}`, size === 'xs' &amp;&amp; 'wb-kbd--size-xs']"
    data-slot="kbd"
    v-bind="$attrs"
  >
    <slot />
  </kbd>
</template>

<style>
.wb-kbd {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-xs,4px);
  box-sizing: border-box;
  color: var(--wb-fg-3);
  display: inline-flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  gap: 4px;
  height: 20px;
  justify-content: center;
  line-height: 1;
  min-width: 20px;
  padding: 0 5px;
  pointer-events: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}

.wb-kbd svg {
  flex-shrink: 0;
  height: 12px;
  width: 12px;
}

.wb-kbd--size-xs {
  font-size: var(--wb-text-xs,12px);
  height: 17px;
  line-height: 1;
  min-width: 17px;
  padding: 0 4px;
}

.wb-btn--default .wb-kbd,
.wb-btn--destructive .wb-kbd,
.wb-kbd--inverted {
  background: color-mix(in srgb,currentColor 18%,transparent);
  border-color: transparent;
  color: inherit;
}
</style>
