<script setup lang="ts">
import { computed } from "vue";

defineOptions({
  name: 'WbBadge',
  inheritAttrs: false
});
const props = defineProps({
  variant: {
    default: 'default'
  },
  size: {
    default: 'default'
  },
  as: {
    default: 'span'
  },
  href: {
    default: undefined
  }
});
const computedValue = computed(() => props.href ? 'a' : props.as);
const computedValue2 = computed(() => props.variant === 'error' ? 'danger' : props.variant);
</script>

<template>
  <component
    :is="computedValue"
    class="wb-badge"
    :class="[`wb-badge--${computedValue2}`, `wb-badge--size-${size}`]"
    :href="href"
    :type="computedValue === 'button' ? 'button' : undefined"
    data-slot="badge"
    v-bind="$attrs"
  >
    <slot />
  </component>
</template>

<style>
.wb-badge {
  align-items: center;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-xs,4px);
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  font-family: inherit;
  font-weight: 500;
  gap: 4px;
  justify-content: center;
  line-height: 1;
  outline: none;
  position: relative;
  text-decoration: none;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  white-space: nowrap;
}

.wb-badge svg {
  flex-shrink: 0;
  height: 12px;
  opacity: .85;
  pointer-events: none;
  width: 12px;
}

.wb-badge:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-badge--size-sm {
  font-size: var(--wb-text-xs,12px);
  height: 20px;
  min-width: 20px;
  padding: 0 5px;
}

.wb-badge--size-default {
  font-size: var(--wb-text-xs,12px);
  height: 22px;
  min-width: 22px;
  padding: 0 6px;
}

.wb-badge--size-lg {
  font-size: var(--wb-text-sm,13px);
  height: 24px;
  min-width: 24px;
  padding: 0 8px;
}

.wb-badge--default {
  background: var(--wb-primary);
  color: var(--wb-primary-fg);
}

a.wb-badge--default:hover,
button.wb-badge--default:hover {
  background: var(--wb-primary-hover);
}

.wb-badge--secondary {
  background: var(--wb-bg-subtle);
  color: var(--wb-fg-1);
}

:root[data-theme=dark] .wb-badge--secondary,
[data-theme=dark] .wb-badge--secondary,
a.wb-badge--secondary:hover,
button.wb-badge--secondary:hover {
  background: var(--wb-bg-active);
}

.wb-badge--outline {
  background: var(--wb-bg-surface);
  border-color: var(--wb-border-control);
  color: var(--wb-fg-1);
}

a.wb-badge--outline:hover,
button.wb-badge--outline:hover {
  background: var(--wb-bg-hover);
}

.wb-badge--info {
  background: var(--wb-info-bg);
  color: var(--wb-info-fg);
}

.wb-badge--success {
  background: var(--wb-success-bg);
  color: var(--wb-success-fg);
}

.wb-badge--warning {
  background: var(--wb-warning-bg);
  color: var(--wb-warning-fg);
}

.wb-badge--danger {
  background: var(--wb-danger-bg);
  color: var(--wb-danger-fg);
}

a.wb-badge,
button.wb-badge {
  cursor: pointer;
}

.wb-badge:disabled {
  opacity: var(--wb-disabled-opacity,.56);
  pointer-events: none;
}

html.lite .wb-badge {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-badge {
    transition: none !important;
  }
}
</style>
