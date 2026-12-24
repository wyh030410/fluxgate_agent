<script setup>
import { ChevronDownIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";

defineProps({
  title: {
    type: String,
    required: true
  },
  collapsed: {
    type: Boolean,
    default: false
  },
  summary: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['toggle']);
const {
  t
} = useI18n();
</script>

<template>
  <section class="sec cs" :class="{ 'is-collapsed': collapsed }">
    <div
      class="sec-head cs-head"
      role="button"
      tabindex="0"
      :aria-expanded="!collapsed"
      @click="emit('toggle')"
      @keydown.enter.self.prevent="emit('toggle')"
      v-on:keydown.space.self.prevent="emit('toggle')"
    >
      <span class="sec-title">{{ title }}</span>
      <slot name="title-extra" />
      <Transition name="cs-fade">
        <span v-if="collapsed &amp;&amp; summary" class="cs-summary">{{ summary }}</span>
      </Transition>
      <div class="cs-actions" @click.stop>
        <slot name="actions" />
        <button type="button" class="cs-toggle" :aria-expanded="!collapsed" @click="emit('toggle')">
          <span>{{ collapsed ? t('assetsStage.tree.expand') : t('assetsStage.tree.collapse') }}</span>
          <ChevronDownIcon :size="13" class="cs-toggle-icon" />
        </button>
      </div>
    </div>
    <div class="cs-body" :class="{ collapsed: collapsed }" :inert="collapsed || undefined">
      <div class="cs-body-inner">
        <div class="sec-body cs-sec-body">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cs-head {
  border-radius: var(--sh-radius-md);
  cursor: pointer;
  flex-wrap: nowrap;
  padding: 10px 12px 10px 16px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.cs-head:hover {
  background: var(--bg-hover);
}

.cs-head:focus-visible {
  box-shadow: inset 0 0 0 2px var(--button-focus);
  outline: none;
}

.cs-summary {
  color: var(--text-3);
  font-size: 13px;
  font-weight: 400;
  white-space: nowrap;
}

.cs-actions {
  align-items: center;
  cursor: default;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  margin-left: auto;
}

.cs-actions :deep(.seg) {
  margin-left: 0;
}

.cs-toggle {
  align-items: center;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 500 13px var(--font-body);
  gap: 4px;
  height: var(--sh-btn-h-sm);
  justify-content: center;
  min-width: 64px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.cs-toggle:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-0);
}

.cs-toggle:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.cs-toggle-icon {
  transform: rotate(180deg);
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.is-collapsed .cs-toggle-icon {
  transform: rotate(0);
}

.cs-body {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows .26s var(--ease-out),opacity .2s var(--ease-out);
}

.cs-body.collapsed {
  grid-template-rows: 0fr;
  opacity: 0;
}

.cs-body-inner {
  min-height: 0;
  overflow: hidden;
}

.cs-sec-body {
  padding-top: 4px;
}

.cs-fade-enter-active,
.cs-fade-leave-active {
  transition: opacity .18s var(--ease-out);
}

.cs-fade-enter-from,
.cs-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion:reduce) {
  .cs-body,
  .cs-toggle-icon {
    transition: none;
  }
}

.stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  position: relative;
}

.stage-bar {
  gap: 12px;
  min-height: 36px;
}

.stage-bar,
.stage-bar-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.stage-bar-meta {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  gap: 16px;
}

.stage-bar-meta b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
  margin-right: 4px;
}

.stage-bar-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.sec {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  min-width: 0;
}

.sec-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 44px;
  padding: 12px 16px 0;
}

.sec-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.sec-sub {
  color: var(--text-3);
  font-size: 13px;
}

.sec-body {
  min-width: 0;
  padding: 14px 16px 16px;
}

.sec-head .seg {
  margin-left: auto;
}

.seg.seg-sm {
  padding: 2px;
}

.seg.seg-sm .seg-item {
  font-size: 13px;
  padding: 4px 12px;
}

.btn-busy-wrap {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  justify-content: center;
  position: relative;
}

.btn-busy-wrap.busy > :deep(:not(.btn-spin)) {
  visibility: hidden;
}

.btn-spin {
  left: 50%;
  margin: -7px 0 0 -7px;
  position: absolute;
  top: 50%;
}

.chip {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-2);
  display: inline-flex;
  font-size: 12.5px;
  font-weight: 500;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  white-space: nowrap;
}

.chip.solid {
  background: var(--text-0);
  border-color: var(--text-0);
  color: var(--surface-base);
}

.chip.outline {
  border-color: var(--border);
  color: var(--text-2);
}

.chip-x,
.chip.outline {
  background: transparent;
}

.chip-x {
  align-items: center;
  border: none;
  border-radius: 50%;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  height: 16px;
  justify-content: center;
  margin-right: -4px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 16px;
}

.chip-x:hover {
  background: var(--bg-active);
}

.sk {
  background: var(--overlay-track);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
}

.sk:after {
  animation: skShimmer 1.4s ease-in-out infinite;
  background: linear-gradient(90deg,transparent,var(--bg-hover),transparent);
  content: "";
  inset: 0;
  position: absolute;
  transform: translate(-100%);
}

@keyframes skShimmer {
  to {
    transform: translate(100%);
  }
}

.sk-tree {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 0 8px;
}

.sk-root {
  border-radius: var(--sh-radius-md);
  height: 44px;
  width: 200px;
}

.sk-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  justify-content: center;
  max-width: 100%;
  overflow: hidden;
}

.sk-node {
  border-radius: var(--sh-radius-md);
  flex-shrink: 0;
  height: 64px;
  width: 96px;
}

.sk-line {
  height: 12px;
}

.view-swap-enter-active,
.view-swap-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease),transform var(--sh-dur-panel) var(--sh-ease);
}

.view-swap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.view-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.stage-empty {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  min-height: 160px;
  padding: 28px 20px;
  text-align: center;
}

.stage-empty-icon {
  display: none;
}

.stage-empty-title {
  color: var(--text-2);
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 400;
  margin: 0;
}

.stage-empty-desc {
  color: var(--text-3);
  font-size: 13.5px;
  line-height: 1.5;
  margin: 0;
  max-width: 360px;
}

.stars {
  align-items: center;
  color: var(--text-0);
  display: inline-flex;
  flex-shrink: 0;
  gap: 1px;
}

.stars .off {
  color: var(--border-strong);
}

@media (prefers-reduced-motion:reduce) {
  .sk:after {
    animation: none;
  }
  .view-swap-enter-active,
  .view-swap-leave-active {
    transition: none;
  }
}
</style>
