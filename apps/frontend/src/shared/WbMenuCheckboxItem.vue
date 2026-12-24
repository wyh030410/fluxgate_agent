<script setup lang="ts">
import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: undefined
  },
  checked: {
    type: Boolean,
    default: undefined
  },
  variant: {
    default: 'default'
  },
  keepOpen: {
    type: Boolean,
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  },
  textValue: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'update:checked', 'select']);
function fn() {
  return props.modelValue !== undefined ? props.modelValue : !!props.checked;
}
function handleSelect(arg) {
  if (props.keepOpen ?? props.variant === 'switch') {
    arg.preventDefault();
  }
  emit('select', arg);
}
function handleUpdateModelValue(arg) {
  const value = arg === true;
  emit('update:modelValue', value);
  emit('update:checked', value);
}
</script>

<template>
  <DropdownMenuCheckboxItem
    v-bind="$attrs"
    class="wb-menu-checkbox-item"
    :class="variant === 'switch' ? 'is-switch' : 'is-check'"
    :model-value="fn()"
    :disabled="disabled"
    :text-value="textValue"
    data-slot="menu-checkbox-item"
    @select="handleSelect"
    @update:modelValue="handleUpdateModelValue"
  >
    <template v-if="variant === 'switch'">
      <span class="wb-menu-check-label">
        <slot />
      </span>
      <DropdownMenuItemIndicator
        class="wb-menu-switch-track"
        :force-mount="true"
        :data-state="fn() ? 'checked' : 'unchecked'"
      >
        <span class="wb-menu-switch-thumb" aria-hidden="true" />
      </DropdownMenuItemIndicator>
    </template>
    <template v-else>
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
    </template>
  </DropdownMenuCheckboxItem>
</template>

<style>
.wb-menu-checkbox-item {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: default;
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 8px;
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

.wb-menu-checkbox-item.is-check {
  grid-template-columns: 14px minmax(0,1fr) auto;
}

.wb-menu-checkbox-item.is-switch {
  gap: 16px;
  grid-template-columns: minmax(0,1fr) auto;
  padding-inline-end: 6px;
}

.wb-menu-checkbox-item[data-highlighted] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-menu-checkbox-item[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-menu-indicator {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  grid-column: 1;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.wb-menu-indicator svg {
  flex-shrink: 0;
  height: 14px;
  pointer-events: none;
  width: 14px;
}

.wb-menu-check-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-menu-checkbox-item.is-check .wb-menu-check-label {
  grid-column: 2;
}

.wb-menu-switch-track {
  --wb-menu-thumb: 12px;
  align-items: center;
  background: var(--wb-border-control);
  border-radius: var(--wb-radius-pill);
  display: inline-flex;
  flex-shrink: 0;
  grid-column: 2;
  height: calc(var(--wb-menu-thumb) + 4px);
  padding: 2px;
  transition: background-color var(--wb-dur-normal) var(--wb-ease-out);
  width: calc(var(--wb-menu-thumb)*2 + 4px);
}

.wb-menu-switch-track[data-state=checked] {
  background: var(--wb-primary);
}

.wb-menu-switch-thumb {
  background: var(--wb-primary-fg);
  border-radius: var(--wb-radius-pill);
  box-shadow: var(--wb-shadow-xs);
  display: block;
  height: var(--wb-menu-thumb);
  pointer-events: none;
  transform-origin: left center;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-menu-thumb);
  will-change: transform;
}

.wb-menu-switch-track[data-state=checked] .wb-menu-switch-thumb {
  transform: translate(var(--wb-menu-thumb));
  transform-origin: right center;
}

.wb-menu-checkbox-item.is-switch:active:not([data-disabled]) .wb-menu-switch-thumb {
  transform: scaleX(1.1);
}

.wb-menu-checkbox-item.is-switch:active:not([data-disabled]) .wb-menu-switch-track[data-state=checked] .wb-menu-switch-thumb {
  transform: translate(var(--wb-menu-thumb)) scaleX(1.1);
}

html.lite .wb-menu-checkbox-item,
html.lite .wb-menu-switch-thumb,
html.lite .wb-menu-switch-track {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-menu-checkbox-item,
  .wb-menu-switch-thumb,
  .wb-menu-switch-track {
    transition: none !important;
  }
}
</style>
