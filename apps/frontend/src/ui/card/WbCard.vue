<script setup lang="ts">
import { unref, useSlots } from "vue";

defineOptions({
  name: 'WbCard',
  inheritAttrs: false
});
defineProps({
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  padding: {
    default: 'md'
  },
  radius: {
    default: 'xl'
  }
});
const slots = useSlots();
</script>

<template>
  <section
    class="wb-card"
    :class="[`wb-card--pad-${padding}`, `wb-card--radius-${radius}`]"
    data-slot="card"
    v-bind="$attrs"
  >
    <header
      v-if="title || description || slots.header || slots.action"
      class="wb-card__header"
      data-slot="card-header"
    >
      <div class="wb-card__header-main">
        <slot name="header">
          <h3 v-if="title" class="wb-card__title" data-slot="card-title">{{ title }}</h3>
          <p v-if="description" class="wb-card__description" data-slot="card-description">{{ description }}</p>
        </slot>
      </div>
      <div v-if="slots.action" class="wb-card__action" data-slot="card-action">
        <slot name="action" />
      </div>
    </header>
    <div v-if="slots.default" class="wb-card__panel" data-slot="card-panel">
      <slot />
    </div>
    <footer v-if="slots.footer" class="wb-card__footer" data-slot="card-footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style>
.wb-card {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  position: relative;
}

.wb-card--radius-lg {
  border-radius: var(--wb-radius-lg,12px);
}

.wb-card--radius-lg:before {
  border-radius: calc(var(--wb-radius-lg, 12px) - 1px);
}

.wb-card--radius-xl {
  border-radius: var(--wb-radius-xl,16px);
}

.wb-card--radius-xl:before {
  border-radius: calc(var(--wb-radius-xl, 16px) - 1px);
}

.wb-card:before {
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-card__header {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-card__header-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.wb-card__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.35;
  margin: 0;
}

.wb-card__description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.45;
  margin: 0;
}

.wb-card__action {
  flex-shrink: 0;
}

.wb-card__panel {
  flex: 1;
  min-width: 0;
}

.wb-card__footer {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-card--pad-none .wb-card__footer,
.wb-card--pad-none .wb-card__header,
.wb-card--pad-none .wb-card__panel {
  padding: 0;
}

.wb-card--pad-sm {
  gap: 10px;
  padding: 12px 14px;
}

.wb-card--pad-md {
  gap: 14px;
  padding: 18px 20px;
}
</style>
