<script setup lang="ts">
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-vue-next";
import { computed, unref, useSlots } from "vue";

defineOptions({
  name: 'WbAlert',
  inheritAttrs: false
});
const props = defineProps({
  variant: {
    default: 'default'
  },
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  showIcon: {
    type: Boolean,
    default: true
  }
});
const slots = useSlots();
const computedValue = computed(() => props.variant === 'error' ? 'danger' : props.variant);
const computedValue2 = computed(() => {
  switch (computedValue.value) {
    case 'info':
      return InfoIcon;
    case 'success':
      return CircleCheckIcon;
    case 'warning':
      return TriangleAlertIcon;
    case 'danger':
      return CircleAlertIcon;
    default:
      return InfoIcon;
  }
});
</script>

<template>
  <div
    role="alert"
    class="wb-alert"
    :class="[`wb-alert--${computedValue}`, { 'has-icon': showIcon || !!slots.icon, 'has-action': !!slots.action }]"
    data-slot="alert"
    v-bind="$attrs"
  >
    <div v-if="showIcon || slots.icon" class="wb-alert__icon" aria-hidden="true">
      <slot name="icon">
        <component :is="computedValue2" :size="16" :stroke-width="1.85" />
      </slot>
    </div>
    <div class="wb-alert__body">
      <div v-if="title || slots.title" class="wb-alert__title" data-slot="alert-title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="description || slots.default" class="wb-alert__description" data-slot="alert-description">
        <slot>{{ description }}</slot>
      </div>
    </div>
    <div v-if="slots.action" class="wb-alert__action" data-slot="alert-action">
      <slot name="action" />
    </div>
  </div>
</template>

<style>
.wb-alert {
  align-items: start;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  -moz-column-gap: 10px;
  column-gap: 10px;
  display: grid;
  font-size: var(--wb-text-sm,13px);
  grid-template-columns: minmax(0,1fr);
  padding: 12px 14px;
  position: relative;
  row-gap: 4px;
  width: 100%;
}

.wb-alert.has-icon {
  grid-template-columns: 16px minmax(0,1fr);
}

.wb-alert.has-action {
  grid-template-columns: minmax(0,1fr) auto;
}

.wb-alert.has-icon.has-action {
  grid-template-columns: 16px minmax(0,1fr) auto;
}

.wb-alert__icon {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  height: 20px;
  justify-content: center;
}

.wb-alert__body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-alert__title {
  color: var(--wb-fg-0);
  font-weight: 500;
  line-height: 1.45;
}

.wb-alert__description {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.5;
}

.wb-alert__action {
  align-items: center;
  align-self: center;
  display: flex;
  gap: 6px;
}

.wb-alert--default {
  background: var(--wb-bg-surface);
}

.wb-alert--info {
  background: var(--wb-info-bg);
  border-color: color-mix(in srgb,var(--wb-info) 28%,transparent);
}

.wb-alert--info .wb-alert__icon {
  color: var(--wb-info);
}

.wb-alert--success {
  background: var(--wb-success-bg);
  border-color: color-mix(in srgb,var(--wb-success) 28%,transparent);
}

.wb-alert--success .wb-alert__icon {
  color: var(--wb-success);
}

.wb-alert--warning {
  background: var(--wb-warning-bg);
  border-color: color-mix(in srgb,var(--wb-warning) 32%,transparent);
}

.wb-alert--warning .wb-alert__icon {
  color: var(--wb-warning);
}

.wb-alert--danger {
  background: var(--wb-danger-bg);
  border-color: color-mix(in srgb,var(--wb-danger) 30%,transparent);
}

.wb-alert--danger .wb-alert__icon {
  color: var(--wb-danger);
}
</style>
