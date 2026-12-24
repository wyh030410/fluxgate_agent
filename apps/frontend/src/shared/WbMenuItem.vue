<script setup lang="ts">
import { DropdownMenuItem } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
defineProps({
  disabled: {
    type: Boolean,
    default: false
  },
  inset: {
    type: Boolean,
    default: false
  },
  variant: {
    default: 'default'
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
  <DropdownMenuItem
    v-bind="$attrs"
    class="wb-menu-item"
    :disabled="disabled"
    :text-value="textValue"
    :data-inset="inset ? '' : undefined"
    :data-variant="variant"
    data-slot="menu-item"
    @select="emit('select', $event)"
  >
    <slot name="icon" />
    <span class="wb-menu-text">
      <slot />
    </span>
    <kbd v-if="shortcut" class="wb-menu-shortcut" data-slot="menu-shortcut">{{ shortcut }}</kbd>
  </DropdownMenuItem>
</template>

<style>
.wb-menu-item {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: default;
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  line-height: 1.35;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 4px 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-menu-item[data-inset] {
  padding-inline-start: 28px;
}

.wb-menu-item[data-highlighted] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-menu-item[data-variant=destructive] {
  color: var(--wb-danger-fg);
}

.wb-menu-item[data-variant=destructive][data-highlighted] {
  background: var(--wb-danger-bg);
  color: var(--wb-danger-fg);
}

.wb-menu-item[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-menu-icon,
.wb-menu-item>svg {
  flex-shrink: 0;
  height: var(--wb-icon);
  margin-inline: -2px;
  opacity: .8;
  pointer-events: none;
  width: var(--wb-icon);
}

.wb-menu-item[data-variant=destructive] .wb-menu-icon,
.wb-menu-item[data-variant=destructive]>svg {
  opacity: .92;
}

.wb-menu-text {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-menu-shortcut {
  color: var(--wb-fg-3);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  letter-spacing: .04em;
  margin-inline-start: auto;
  padding-inline-start: 12px;
}

html.lite .wb-menu-item {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-menu-item {
    transition: none !important;
  }
}
</style>
