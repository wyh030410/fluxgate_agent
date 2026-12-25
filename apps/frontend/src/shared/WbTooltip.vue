<script setup lang="ts">
import { computed, ref, unref, useAttrs, useSlots } from "vue";
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger, const_Ll } from "@/vendor/reka-ui.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  text: {
    default: ''
  },
  shortcut: {
    default: undefined
  },
  side: {
    default: 'top'
  },
  align: {
    default: 'center'
  },
  sideOffset: {
    default: 6
  },
  delayDuration: {
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  },
  open: {
    type: Boolean,
    default: undefined
  },
  portalTo: {
    default: 'body'
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:open']);
const attrs = useAttrs();
const slots = useSlots();
const value = const_Ll(null);
const set25 = new Set(['id', 'type', 'disabled', 'aria-haspopup', 'aria-expanded', 'aria-controls', 'aria-disabled', 'data-state']);
const computedValue = computed(() => {
  const value2 = {};
  for (const [item, item2] of Object.entries(attrs)) {
    if (item.startsWith('on') || set25.has(item)) {
      value2[item] = item2;
    }
  }
  return value2;
});
const computedValue2 = computed(() => {
  const value2 = {};
  for (const [item, item2] of Object.entries(attrs)) {
    if (!item.startsWith('on') && !set25.has(item)) {
      value2[item] = item2;
    }
  }
  return value2;
});
const computedValue3 = computed(() => props.shortcut ? Array.isArray(props.shortcut) ? props.shortcut : [props.shortcut] : []);
const computedValue4 = computed(() => !!(props.text || computedValue3.value.length || slots.content));
const state4 = ref(false);
const open2 = computed({
  get: () => props.disabled || !computedValue4.value ? false : props.open !== undefined ? props.open : state4.value,
  set: value2 => {
    state4.value = value2;
    emit('update:open', value2);
  }
});
</script>

<template>
  <TooltipRoot v-if="value" v-model:open="open2" :delay-duration="delayDuration" disable-hoverable-content>
    <TooltipTrigger as-child="" v-bind="computedValue">
      <slot />
    </TooltipTrigger>
    <TooltipPortal v-if="!disabled &amp;&amp; computedValue4" :to="portalTo">
      <TooltipContent
        v-bind="computedValue2"
        class="wb-tooltip-popup"
        :class="contentClass"
        :side="side"
        :align="align"
        :side-offset="sideOffset"
        :collision-padding="8"
        :avoid-collisions="true"
        data-slot="tooltip-popup"
        data-wb-overlay="true"
      >
        <span class="wb-tooltip-body">
          <slot name="content">{{ text }}</slot>
        </span>
        <span v-if="computedValue3.length" class="wb-tooltip-keys">
          <kbd v-for="(item, index) in computedValue3" :key="index" class="wb-tooltip-kbd">{{ item }}</kbd>
        </span>
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
  <TooltipProvider v-else :delay-duration="350" :skip-delay-duration="300">
    <TooltipRoot v-model:open="open2" :delay-duration="delayDuration" disable-hoverable-content>
      <TooltipTrigger as-child="" v-bind="computedValue">
        <slot />
      </TooltipTrigger>
      <TooltipPortal v-if="!disabled &amp;&amp; computedValue4" :to="portalTo">
        <TooltipContent
          v-bind="computedValue2"
          class="wb-tooltip-popup"
          :class="contentClass"
          :side="side"
          :align="align"
          :side-offset="sideOffset"
          :collision-padding="8"
          :avoid-collisions="true"
          data-slot="tooltip-popup"
          data-wb-overlay="true"
        >
          <span class="wb-tooltip-body">
            <slot name="content">{{ text }}</slot>
          </span>
          <span v-if="computedValue3.length" class="wb-tooltip-keys">
            <kbd v-for="(item, index) in computedValue3" :key="index" class="wb-tooltip-kbd">{{ item }}</kbd>
          </span>
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<style>
.wb-tooltip-popup {
  align-items: center;
  background: var(--wb-bg-tooltip);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-tooltip);
  display: inline-flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-xs);
  gap: 8px;
  line-height: 1.35;
  max-width: min(280px,var(--reka-tooltip-content-available-width, calc(100vw - 16px) ));
  padding: 5px 9px;
  pointer-events: none;
  position: relative;
  transform-origin: var(--reka-tooltip-content-transform-origin,bottom center);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-tooltip);
}

/* A label never stands between the mouse and the button under it. The box reka puts around it and the inline style it
   gives it both take clicks. */
[data-reka-popper-content-wrapper]:has(>.wb-tooltip-popup),
.wb-tooltip-popup,
.wb-tooltip-popup * {
  pointer-events: none !important;
}

.wb-tooltip-popup[data-state=delayed-open],
.wb-tooltip-popup[data-state=instant-open] {
  animation: wb-tooltip-in var(--wb-dur-fast) var(--wb-ease-out) both;
}

.wb-tooltip-popup[data-state=instant-open] {
  animation-duration: 0s;
}

.wb-tooltip-popup[data-state=closed] {
  animation: wb-tooltip-out .1s var(--wb-ease-in-out) both;
}

@keyframes wb-tooltip-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-tooltip-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-tooltip-body {
  text-wrap: balance;
}

.wb-tooltip-keys {
  flex-shrink: 0;
  gap: 3px;
}

.wb-tooltip-kbd,
.wb-tooltip-keys {
  align-items: center;
  display: inline-flex;
}

.wb-tooltip-kbd {
  background: #ffffff24;
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-tooltip);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  height: 18px;
  justify-content: center;
  line-height: 1;
  min-width: 18px;
  padding: 0 4px;
}

:root[data-theme=dark] .wb-tooltip-kbd,
[data-theme=dark] .wb-tooltip-kbd {
  background: #0000001f;
}

html.lite .wb-tooltip-popup,
html.lite .wb-tooltip-popup[data-state=closed],
html.lite /* A label never stands between the mouse and the button under it. The box reka puts around it and the inline style it
   gives it both take clicks. */
[data-reka-popper-content-wrapper]:has(>.wb-tooltip-popup),
.wb-tooltip-popup,
.wb-tooltip-popup * {
  pointer-events: none !important;
}

.wb-tooltip-popup[data-state=delayed-open],
html.lite .wb-tooltip-popup[data-state=instant-open] {
  animation: none !important;
  box-shadow: var(--wb-shadow-md);
}

@media (prefers-reduced-motion:reduce) {
  .wb-tooltip-popup[data-state=closed],
  /* A label never stands between the mouse and the button under it. The box reka puts around it and the inline style it
   gives it both take clicks. */
[data-reka-popper-content-wrapper]:has(>.wb-tooltip-popup),
.wb-tooltip-popup,
.wb-tooltip-popup * {
  pointer-events: none !important;
}

.wb-tooltip-popup[data-state=delayed-open],
  .wb-tooltip-popup[data-state=instant-open] {
    animation: none !important;
  }
}
</style>
