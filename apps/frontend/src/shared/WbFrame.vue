<script setup lang="ts">
import { unref, useSlots } from "vue";

defineOptions({
  name: 'WbFrame',
  inheritAttrs: false
});
defineProps({
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  panelPadding: {
    default: 'md'
  },
  bare: {
    type: Boolean,
    default: false
  }
});
const slots = useSlots();
</script>

<template>
  <section class="wb-frame" data-slot="frame" v-bind="$attrs">
    <header
      v-if="title || description || slots.header || slots['header-action']"
      class="wb-frame__header"
      data-slot="frame-panel-header"
    >
      <div class="wb-frame__header-text">
        <slot name="header">
          <div v-if="title" class="wb-frame__title" data-slot="frame-panel-title">{{ title }}</div>
          <div v-if="description" class="wb-frame__description" data-slot="frame-panel-description">{{ description }}</div>
        </slot>
      </div>
      <div v-if="slots['header-action']" class="wb-frame__header-action">
        <slot name="header-action" />
      </div>
    </header>
    <slot v-if="bare" />
    <div v-else class="wb-frame__panel" :class="`wb-frame__panel--pad-${panelPadding}`" data-slot="frame-panel">
      <slot />
    </div>
    <footer v-if="slots.footer" class="wb-frame__footer" data-slot="frame-panel-footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style>
.wb-frame {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-xl,16px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px;
  position: relative;
}

.wb-frame__header {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 12px 16px 8px;
}

.wb-frame__header-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-frame__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.4;
}

.wb-frame__description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.45;
}

.wb-frame__header-action {
  flex-shrink: 0;
}

.wb-frame__panel {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  position: relative;
}

.wb-frame__panel:before {
  border-radius: calc(var(--wb-radius-lg, 12px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-frame__panel--pad-none {
  overflow: hidden;
  padding: 0;
}

.wb-frame__panel--pad-sm {
  padding: 12px 14px;
}

.wb-frame__panel--pad-md {
  padding: 16px 18px;
}

.wb-frame__footer {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  padding: 10px 16px 12px;
}
</style>
