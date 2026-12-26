<script setup lang="ts">
import { InboxIcon } from "lucide-vue-next";
import { unref, useSlots } from "vue";

defineOptions({
  name: 'WbEmpty',
  inheritAttrs: false
});
defineProps({
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  variant: {
    default: 'full'
  },
  icon: {
    default: undefined
  }
});
const slots = useSlots();
</script>

<template>
  <div class="wb-empty" :class="`wb-empty--${variant}`" data-slot="empty" v-bind="$attrs">
    <div v-if="variant === 'full'" class="wb-empty__media" data-slot="empty-media" aria-hidden="true">
      <div class="wb-empty__ghost wb-empty__ghost--left" />
      <div class="wb-empty__ghost wb-empty__ghost--right" />
      <div class="wb-empty__icon-box">
        <slot name="icon">
          <component :is="icon || InboxIcon" :size="18" :stroke-width="1.75" />
        </slot>
      </div>
    </div>
    <div
      v-else
      class="wb-empty__icon-box wb-empty__icon-box--compact"
      data-slot="empty-media"
      aria-hidden="true"
    >
      <slot name="icon">
        <component :is="icon || InboxIcon" :size="16" :stroke-width="1.75" />
      </slot>
    </div>
    <div class="wb-empty__header" data-slot="empty-header">
      <div v-if="title || slots.title" class="wb-empty__title" data-slot="empty-title">
        <slot name="title">{{ title }}</slot>
      </div>
      <p v-if="description || slots.description" class="wb-empty__description" data-slot="empty-description">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div v-if="slots.action || slots.actions || slots.default" class="wb-empty__content" data-slot="empty-content">
      <slot name="action">
        <slot name="actions">
          <slot />
        </slot>
      </slot>
    </div>
  </div>
</template>

<style>
.wb-empty {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  text-align: center;
}

.wb-empty--full {
  gap: 18px;
  padding: 40px 24px;
}

.wb-empty--compact {
  gap: 10px;
  padding: 20px 16px;
}

.wb-empty__media {
  margin-bottom: 4px;
}

.wb-empty__icon-box,
.wb-empty__media {
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
}

.wb-empty__icon-box {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-sm);
  color: var(--wb-fg-1);
  height: 38px;
  width: 38px;
  z-index: 1;
}

.wb-empty__icon-box:before {
  border-radius: calc(var(--wb-radius-md, 8px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-empty__icon-box--compact {
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-3);
  height: 32px;
  width: 32px;
}

.wb-empty__ghost {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  bottom: 1px;
  height: 36px;
  pointer-events: none;
  position: absolute;
  width: 36px;
}

.wb-empty__ghost--left {
  transform: translate(-3px) rotate(-10deg) scale(.84);
  transform-origin: bottom left;
}

.wb-empty__ghost--right {
  transform: translate(3px) rotate(10deg) scale(.84);
  transform-origin: bottom right;
}

.wb-empty__header {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 360px;
}

.wb-empty__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.4;
}

.wb-empty--full .wb-empty__title {
  font-size: 16px;
}

.wb-empty__description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.5;
  margin: 0;
}

.wb-empty__content {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
}
</style>
