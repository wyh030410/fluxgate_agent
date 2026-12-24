<script setup lang="ts">
defineOptions({
  name: 'WbGroup',
  inheritAttrs: false
});
defineProps({
  orientation: {
    default: 'horizontal'
  },
  ariaLabel: {
    default: undefined
  }
});
</script>

<template>
  <div
    role="group"
    class="wb-group"
    :class="`wb-group--${orientation}`"
    :data-orientation="orientation"
    :aria-label="ariaLabel"
    data-slot="group"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>

<style>
.wb-group {
  align-items: stretch;
  display: inline-flex;
  width: -moz-fit-content;
  width: fit-content;
}

.wb-group--vertical {
  flex-direction: column;
}

.wb-group>:focus-visible,
.wb-group>:has(:focus-visible) {
  position: relative;
  z-index: 2;
}

.wb-group--horizontal>:not(:last-child),
.wb-group--horizontal>:not(:last-child):before {
  border-bottom-right-radius: 0;
  border-top-right-radius: 0;
}

.wb-group--horizontal>:not(:first-child) {
  margin-left: -1px;
}

.wb-group--horizontal>:not(:first-child),
.wb-group--horizontal>:not(:first-child):before {
  border-bottom-left-radius: 0;
  border-top-left-radius: 0;
}

.wb-group--horizontal>.wb-btn--default:not(:first-child) {
  border-left-color: color-mix(in srgb,var(--wb-primary-fg) 22%,transparent);
}

.wb-group--horizontal>.wb-btn--secondary:not(:first-child) {
  border-left-color: var(--wb-border);
}

.wb-group--vertical>:not(:last-child),
.wb-group--vertical>:not(:last-child):before {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.wb-group--vertical>:not(:first-child) {
  margin-top: -1px;
}

.wb-group--vertical>:not(:first-child),
.wb-group--vertical>:not(:first-child):before {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}
</style>
