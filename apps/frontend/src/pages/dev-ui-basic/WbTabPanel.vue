<script setup lang="ts">
import { computed, inject, unref } from "vue";

defineOptions({
  name: 'WbTabPanel',
  inheritAttrs: false
});
const props = defineProps({
  id: {},
  keepMounted: {
    type: Boolean,
    default: undefined
  }
});
const value = inject(Symbol.for('wb-tabs-context'), null);
const computedValue = computed(() => value?.activeId.value === props.id);
const computedValue2 = computed(() => props.keepMounted ?? value?.keepMounted.value ?? true);
</script>

<template>
  <div
    v-if="computedValue2 || computedValue"
    :id="value?.panelDomId(id)"
    role="tabpanel"
    :aria-labelledby="value?.tabDomId(id)"
    :aria-hidden="computedValue ? undefined : 'true'"
    tabindex="0"
    class="wb-tab-panel"
    data-slot="tabs-content"
    v-bind="$attrs"
    v-show="computedValue"
  >
    <slot />
  </div>
</template>

<style>
.wb-tab-panel {
  outline: none;
}

.wb-tab-panel:focus-visible {
  border-radius: var(--wb-radius-sm,6px);
  box-shadow: var(--wb-ring);
}

:root {
  --wb-bg-canvas: #fff;
  --wb-bg-sidebar: #f6f5f2;
  --wb-bg-subtle: #f5f5f4;
  --wb-bg-surface: #fff;
  --wb-bg-popover: #fff;
  --wb-bg-hover: rgba(0,0,0,.045);
  --wb-bg-active: rgba(0,0,0,.08);
  --wb-bg-tooltip: #18181b;
  --wb-fg-tooltip: #fafafa;
  --wb-border: rgba(0,0,0,.085);
  --wb-border-control: rgba(0,0,0,.12);
  --wb-border-hover: rgba(0,0,0,.2);
  --wb-border-strong: rgba(0,0,0,.3);
  --wb-rim: 0 1px 0 rgba(0,0,0,.04);
  --wb-rim-primary: inset 0 1px 0 hsla(0,0%,100%,.16);
  --wb-rim-primary-press: inset 0 1px 0 rgba(0,0,0,.08);
  --wb-fg-0: #0a0a0a;
  --wb-fg-1: #171717;
  --wb-fg-2: #3f3f46;
  --wb-fg-3: #52525b;
  --wb-fg-placeholder: #71717a;
  --wb-primary: #18181b;
  --wb-primary-hover: #27272a;
  --wb-primary-press: #0a0a0a;
  --wb-primary-fg: #fafafa;
  --wb-info: #2563eb;
  --wb-info-fg: #1d4ed8;
  --wb-info-bg: rgba(37,99,235,.08);
  --wb-success: #16a34a;
  --wb-success-fg: #15803d;
  --wb-success-bg: rgba(22,163,74,.09);
  --wb-warning: #d97706;
  --wb-warning-fg: #b45309;
  --wb-warning-bg: rgba(217,119,6,.09);
  --wb-danger: #dc2626;
  --wb-danger-fg: #b91c1c;
  --wb-danger-bg: rgba(220,38,38,.08);
  --wb-danger-solid: #dc2626;
  --wb-danger-solid-hover: #b91c1c;
  --wb-shadow-xs: 0 1px 2px rgba(0,0,0,.05);
  --wb-shadow-sm: 0 1px 2px rgba(0,0,0,.04),0 4px 12px -4px rgba(0,0,0,.06);
  --wb-shadow-md: 0 2px 4px rgba(0,0,0,.05),0 10px 24px -6px rgba(0,0,0,.1);
  --wb-shadow-lg: 0 4px 10px rgba(0,0,0,.06),0 20px 44px -12px rgba(0,0,0,.16);
  --wb-scrim: rgba(0,0,0,.28);
  --wb-scrim-blur: 2px;
  --wb-ring: 0 0 0 1.5px var(--wb-bg-canvas),0 0 0 3.5px rgba(24,24,27,.42);
  --wb-ring-inset: inset 0 0 0 2px rgba(24,24,27,.42);
  --wb-ring-border: rgba(24,24,27,.55);
  --wb-ring-soft: 0 0 0 3px rgba(24,24,27,.14);
  --wb-ring-danger: 0 0 0 3px rgba(220,38,38,.18);
  --wb-focus-ring: var(--wb-ring);
  --wb-radius-xs: 4px;
  --wb-radius-sm: 6px;
  --wb-radius-md: 8px;
  --wb-radius-lg: 12px;
  --wb-radius-xl: 16px;
  --wb-radius-pill: 9999px;
  --wb-h-xs: 24px;
  --wb-h-sm: 28px;
  --wb-h-md: 32px;
  --wb-h-lg: 36px;
  --wb-icon: 16px;
  --wb-text-xs: 12px;
  --wb-text-sm: 13px;
  --wb-text-base: 14px;
  --wb-text-chat: 15px;
  --wb-dur-fast: .15s;
  --wb-dur-normal: .2s;
  --wb-dur-slow: .25s;
  --wb-ease-out: cubic-bezier(.22,1,.36,1);
  --wb-ease-in-out: cubic-bezier(.4,0,.2,1);
  --wb-disabled-opacity: .56;
  --wb-z-sticky: 20;
  --wb-z-panel-drawer: 40;
  --wb-z-floating-aside: 45;
  --wb-z-dialog: 200;
  --wb-z-dialog-nested: 220;
  --wb-z-command: 240;
  --wb-z-popover: 250;
  --wb-z-menu: 255;
  --wb-z-splash: 300;
  --wb-z-toast: 310;
  --wb-z-tooltip: 320;
  --wb-font-mono: var(--font-mono);
  --wb-space-2: 8px;
  --wb-space-3: 12px;
  --wb-danger-soft: var(--wb-danger-bg);
  --wb-info-border: rgba(37,99,235,.28);
  --wb-success-border: rgba(22,163,74,.28);
  --wb-warning-border: rgba(217,119,6,.3);
  --wb-danger-border: rgba(220,38,38,.28);
  --wb-collab-leader: #2563eb;
  --wb-collab-leader-bg: rgba(37,99,235,.1);
  --wb-collab-collaborator: #059669;
  --wb-collab-collaborator-bg: rgba(5,150,105,.1);
  --wb-collab-worker: #d97706;
  --wb-collab-worker-bg: rgba(217,119,6,.1);
  --wb-border-subtle: var(--wb-border);
  --wb-text: var(--wb-fg-1);
  --wb-diff-add: rgba(22,163,74,.12);
  --wb-diff-remove: rgba(220,38,38,.1);
}

:root[data-theme=dark],
[data-theme=dark] {
  --wb-bg-canvas: #111113;
  --wb-bg-sidebar: #0c0c0e;
  --wb-bg-subtle: hsla(0,0%,100%,.04);
  --wb-bg-surface: #161618;
  --wb-bg-popover: #1c1c1f;
  --wb-bg-hover: hsla(0,0%,100%,.055);
  --wb-bg-active: hsla(0,0%,100%,.095);
  --wb-bg-tooltip: #f4f4f5;
  --wb-fg-tooltip: #09090b;
  --wb-border: hsla(0,0%,100%,.075);
  --wb-border-control: hsla(0,0%,100%,.11);
  --wb-border-hover: hsla(0,0%,100%,.19);
  --wb-border-strong: hsla(0,0%,100%,.3);
  --wb-rim: inset 0 1px 0 hsla(0,0%,100%,.06);
  --wb-rim-primary: inset 0 -1px 0 rgba(0,0,0,.12);
  --wb-rim-primary-press: inset 0 1px 0 rgba(0,0,0,.16);
  --wb-fg-0: #fafafa;
  --wb-fg-1: #e4e4e7;
  --wb-fg-2: #c4c4cc;
  --wb-fg-3: #a1a1aa;
  --wb-fg-placeholder: #8b8b94;
  --wb-primary: #f4f4f5;
  --wb-primary-hover: #e4e4e7;
  --wb-primary-press: #d4d4d8;
  --wb-primary-fg: #09090b;
  --wb-info: #3b82f6;
  --wb-info-fg: #93c5fd;
  --wb-info-bg: rgba(59,130,246,.14);
  --wb-success: #22c55e;
  --wb-success-fg: #4ade80;
  --wb-success-bg: rgba(34,197,94,.14);
  --wb-warning: #f59e0b;
  --wb-warning-fg: #fbbf24;
  --wb-warning-bg: rgba(245,158,11,.14);
  --wb-danger: #ef4444;
  --wb-danger-fg: #f87171;
  --wb-danger-bg: rgba(239,68,68,.14);
  --wb-danger-solid: #dc2626;
  --wb-danger-solid-hover: #ef4444;
  --wb-shadow-xs: 0 1px 2px rgba(0,0,0,.32);
  --wb-shadow-sm: 0 1px 2px rgba(0,0,0,.45),0 6px 16px -6px rgba(0,0,0,.48);
  --wb-shadow-md: 0 4px 10px rgba(0,0,0,.5),0 16px 32px -8px rgba(0,0,0,.62);
  --wb-shadow-lg: 0 8px 20px rgba(0,0,0,.55),0 28px 56px -14px rgba(0,0,0,.75);
  --wb-scrim: rgba(0,0,0,.56);
  --wb-ring: 0 0 0 1.5px var(--wb-bg-canvas),0 0 0 3.5px hsla(240,5%,96%,.5);
  --wb-ring-inset: inset 0 0 0 2px hsla(240,5%,96%,.5);
  --wb-ring-border: hsla(240,5%,96%,.6);
  --wb-ring-soft: 0 0 0 3px hsla(240,5%,96%,.2);
  --wb-ring-danger: 0 0 0 3px rgba(239,68,68,.28);
  --wb-diff-add: rgba(34,197,94,.16);
  --wb-diff-remove: rgba(239,68,68,.16);
  --wb-info-border: rgba(59,130,246,.36);
  --wb-success-border: rgba(34,197,94,.34);
  --wb-warning-border: rgba(245,158,11,.36);
  --wb-danger-border: rgba(239,68,68,.36);
  --wb-collab-leader: #60a5fa;
  --wb-collab-leader-bg: rgba(96,165,250,.16);
  --wb-collab-collaborator: #34d399;
  --wb-collab-collaborator-bg: rgba(52,211,153,.16);
  --wb-collab-worker: #fbbf24;
  --wb-collab-worker-bg: rgba(251,191,36,.16);
}

html.lite {
  --wb-dur-fast: 0ms;
  --wb-dur-normal: 0ms;
  --wb-dur-slow: 0ms;
  --wb-scrim-blur: 0px;
  --wb-shadow-xs: none;
  --wb-shadow-sm: none;
  --wb-shadow-md: 0 0 0 1px var(--wb-border-control);
  --wb-shadow-lg: 0 0 0 1px var(--wb-border-control);
}

@media (prefers-reduced-motion:reduce) {
  :root {
    --wb-dur-fast: 0ms;
    --wb-dur-normal: 0ms;
    --wb-dur-slow: 0ms;
    --wb-scrim-blur: 0px;
  }
}

html[data-wb-mode=code][data-wb-mode=code] {
  --bg-base: var(--wb-bg-canvas);
  --bg-0: var(--wb-bg-canvas);
  --bg-1: var(--wb-bg-surface);
  --bg-surface: var(--wb-bg-surface);
  --bg-input: var(--wb-bg-surface);
  --bg-hover: var(--wb-bg-hover);
  --bg-active: var(--wb-bg-active);
  --panel-bg: var(--wb-bg-surface);
  --border: var(--wb-border);
  --text-0: var(--wb-fg-0);
  --text-1: var(--wb-fg-1);
  --text-2: var(--wb-fg-2);
  --text-3: var(--wb-fg-3);
  --sh-bg-page: var(--wb-bg-canvas);
  --sh-bg-panel: var(--wb-bg-canvas);
  --sh-bg-float: var(--wb-bg-popover);
  --sh-bg-sidebar: var(--wb-bg-sidebar);
  --sh-composer-bg: var(--wb-bg-surface);
  --mat-surface-flat: var(--wb-bg-popover);
}

html[data-wb-mode=code][data-wb-mode=code][data-theme=dark] {
  --surface-base: var(--wb-bg-canvas);
  --surface-raised: var(--wb-bg-surface);
  --surface-muted: var(--wb-bg-surface);
  --surface-soft: var(--wb-bg-canvas);
  --surface-input: var(--wb-bg-surface);
  --bg-2: #202023;
  --bg-3: #2a2a2e;
  --header-bg: rgba(17,17,19,.86);
  --wb-user-bubble: #202023;
}

body,
html {
  font-family: -apple-system,BlinkMacSystemFont,SF Pro Text,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;
  font-size: 14px;
  margin: 0;
  padding: 0;
}
</style>
