<script setup lang="ts">
import { DropdownMenuItemIndicator, DropdownMenuRadioItem } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
defineProps({
  value: {},
  disabled: {
    type: Boolean,
    default: false
  },
  shortcut: {
    default: undefined
  },
  textValue: {
    default: undefined
  }
});
const emit = defineEmits(['select']);
</script>

<template>
  <DropdownMenuRadioItem
    v-bind="$attrs"
    class="wb-menu-radio-item"
    :value="value"
    :disabled="disabled"
    :aria-disabled="disabled ? 'true' : $attrs['aria-disabled']"
    :text-value="textValue"
    data-slot="menu-radio-item"
    @select="emit('select', $event)"
  >
    <DropdownMenuItemIndicator class="wb-menu-indicator">
      <svg
        aria-hidden="true"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
      </svg>
    </DropdownMenuItemIndicator>
    <span class="wb-menu-check-label">
      <slot />
    </span>
    <kbd v-if="shortcut" class="wb-menu-shortcut" data-slot="menu-shortcut">{{ shortcut }}</kbd>
  </DropdownMenuRadioItem>
</template>

<style>
.wb-menu-radio-item {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: default;
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 8px;
  grid-template-columns: 14px minmax(0,1fr) auto;
  line-height: 1.35;
  min-height: var(--wb-h-sm);
  outline: none;
  padding-block: 4px;
  padding-inline-end: 12px;
  padding-inline-start: 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-menu-radio-item[data-highlighted] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-menu-radio-item[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-menu-radio-item .wb-menu-check-label {
  align-items: center;
  display: flex;
  gap: 8px;
  grid-column: 2;
  min-width: 0;
}

html.lite .wb-menu-radio-item {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-menu-radio-item {
    transition: none !important;
  }
}
</style>
