<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "@/vendor/reka-ui.js";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack } from "@/shared/lib/dialogStack.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  open: {
    type: Boolean,
    default: undefined
  },
  side: {
    default: 'bottom'
  },
  align: {
    default: 'center'
  },
  sideOffset: {
    default: 4
  },
  alignOffset: {
    default: 0
  },
  collisionPadding: {
    default: () => overlayPadding
  },
  tooltipStyle: {
    type: Boolean,
    default: false
  },
  modal: {
    type: Boolean,
    default: false
  },
  portalTo: {
    default: 'body'
  },
  ariaLabel: {
    default: undefined
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:open']);
const state4 = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state4.value,
  set: value => {
    state4.value = value;
    emit('update:open', value);
  }
});
const {
  guardEscapeKeyDown
} = createDialogStack({
  open: open2,
  modal: false,
  onClose: () => {
    open2.value = false;
  }
});
</script>

<template>
  <PopoverRoot v-model:open="open2" :modal="modal">
    <PopoverTrigger as-child="">
      <slot name="trigger" :open="open2" />
    </PopoverTrigger>
    <PopoverPortal :to="portalTo">
      <PopoverContent
        v-bind="$attrs"
        class="wb-popover-popup"
        :class="[tooltipStyle ? 'is-tooltip-style' : '', contentClass]"
        :side="side"
        :align="align"
        :side-offset="sideOffset"
        :align-offset="alignOffset"
        :collision-padding="collisionPadding"
        :avoid-collisions="true"
        :aria-label="ariaLabel"
        data-slot="popover-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
      >
        <div class="wb-popover-viewport" data-slot="popover-viewport">
          <slot :close="() => { open2 = false; }" />
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style>
.wb-popover-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  max-width: min(420px,var(--reka-popover-content-available-width, calc(100vw - 20px) ));
  outline: none;
  position: relative;
  transform-origin: var(--reka-popover-content-transform-origin,top center);
  z-index: var(--wb-z-popover);
}

.wb-popover-popup:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-popover-popup,
[data-theme=dark] .wb-popover-popup {
  background-clip: border-box;
}

.wb-popover-popup.is-tooltip-style {
  border-radius: var(--wb-radius-md);
  font-size: var(--wb-text-xs);
}

.wb-popover-popup.is-tooltip-style:before {
  border-radius: calc(var(--wb-radius-md) - 1px);
}

.wb-popover-popup[data-state=open] {
  animation: wb-popover-in var(--wb-dur-normal) var(--wb-ease-out) both;
}

.wb-popover-popup[data-state=closed] {
  animation: wb-popover-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-popover-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-popover-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-popover-viewport {
  max-height: min(var(--reka-popover-content-available-height,440px),480px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 14px 16px;
  position: relative;
  width: 100%;
}

.wb-popover-popup.is-tooltip-style .wb-popover-viewport {
  padding: 4px 8px;
}

html.lite .wb-popover-popup,
html.lite .wb-popover-popup[data-state=closed],
html.lite .wb-popover-popup[data-state=open] {
  animation: none !important;
  box-shadow: var(--wb-shadow-md);
}

@media (prefers-reduced-motion:reduce) {
  .wb-popover-popup[data-state=closed],
  .wb-popover-popup[data-state=open] {
    animation: none !important;
  }
}
</style>
