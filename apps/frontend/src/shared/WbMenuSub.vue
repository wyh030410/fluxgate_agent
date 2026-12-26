<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, watch } from "vue";
import { DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@/vendor/reka-ui.js";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack } from "@/shared/lib/dialogStack.js";
import { const_JS2 } from "@/shared/lib/menuContext.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  label: {
    default: ''
  },
  open: {
    type: Boolean,
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  },
  inset: {
    type: Boolean,
    default: false
  },
  sideOffset: {
    default: 2
  },
  alignOffset: {
    default: -5
  },
  collisionPadding: {
    default: () => overlayPadding
  },
  portalTo: {
    default: undefined
  },
  triggerTestId: {
    default: undefined
  },
  contentTestId: {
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
  set: value3 => {
    state4.value = value3;
    emit('update:open', value3);
  }
});
const {
  guardEscapeKeyDown,
  isTop
} = createDialogStack({
  open: open2,
  modal: false,
  onClose: () => {
    open2.value = false;
  }
});
function fn(arg) {
  !open2.value || arg.defaultPrevented || arg.key !== 'Escape' || arg.isComposing || arg.keyCode === 229 || arg.repeat || isTop() && (arg.preventDefault(), arg.stopImmediatePropagation(), open2.value = false);
}
let value = null;
function fn2(arg) {
  if (value?.(), value = null, !arg) return;
  const list = [];
  if (typeof window < 'u' && typeof window.addEventListener == 'function') {
    list.push(window);
  }
  if (typeof document < 'u' && typeof document.addEventListener == 'function') {
    list.push(document);
  }
  for (const item of list) {
    item.addEventListener?.('keydown', fn, true);
  }
  value = () => {
    for (const item of list) {
      item.removeEventListener?.('keydown', fn, true);
    }
  };
}
watch(open2, fn2, {
  immediate: true,
  flush: 'sync'
});
onBeforeUnmount(() => {
  value?.();
  value = null;
});
function handleEscapeKeyDown(arg) {
  guardEscapeKeyDown(arg);
  if (!arg.defaultPrevented) {
    arg.preventDefault();
    open2.value = false;
  }
}
const state5 = ref(false);
const subContentRef = ref(null);
function handleFocusOutside(arg) {
  const target = arg.target,
    value3 = subContentRef.value,
    value4 = value3 instanceof HTMLElement ? value3 : value3?.$el,
    value5 = target?.getAttribute?.('data-slot');
  if ((value5 === 'menu-popup' || value5 === 'menu-sub-content') && (state5.value || value4?.matches?.(':hover'))) {
    arg.preventDefault();
  }
}
function handleClick() {
  props.disabled || open2.value || (open2.value = true);
}
function handleKeydown(arg) {
  if (!arg.defaultPrevented && arg.key === 'Escape' && !arg.isComposing && arg.keyCode !== 229) {
    arg.preventDefault();
    arg.stopPropagation();
    open2.value = false;
  }
}
const value2 = inject(const_JS2, null);
const to = computed(() => props.portalTo ?? value2?.value ?? 'body');
</script>

<template>
  <DropdownMenuSub v-model:open="open2" data-slot="menu-sub">
    <DropdownMenuSubTrigger
      :data-testid="triggerTestId"
      v-bind="$attrs"
      class="wb-menu-sub-trigger"
      :disabled="disabled"
      :data-inset="inset ? '' : undefined"
      data-slot="menu-sub-trigger"
      @click="handleClick"
    >
      <slot name="trigger">
        <slot name="icon" />
        <span class="wb-menu-text">{{ label }}</span>
      </slot>
      <ChevronRightIcon class="wb-menu-sub-chevron" aria-hidden="true" />
    </DropdownMenuSubTrigger>
    <DropdownMenuPortal :to="to">
      <DropdownMenuSubContent
        ref_key="subContentRef"
        ref="subContentRef"
        class="wb-menu-popup wb-menu-sub-popup"
        :class="contentClass"
        :side-offset="sideOffset"
        :align-offset="alignOffset"
        :collision-padding="collisionPadding"
        :data-testid="contentTestId"
        data-slot="menu-sub-content"
        data-wb-overlay="true"
        @pointerenter="state5 = true"
        @pointerleave="state5 = false"
        @focus-outside="handleFocusOutside"
        @escape-key-down="handleEscapeKeyDown"
        @keydown="handleKeydown"
      >
        <div class="wb-menu-scroll">
          <slot />
        </div>
      </DropdownMenuSubContent>
    </DropdownMenuPortal>
  </DropdownMenuSub>
</template>

<style>
.wb-menu-sub-trigger {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: default;
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  line-height: 1.35;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 4px 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-menu-sub-trigger[data-inset] {
  padding-inline-start: 28px;
}

.wb-menu-sub-trigger[data-highlighted],
.wb-menu-sub-trigger[data-state=open] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-menu-sub-trigger[data-disabled] {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.wb-menu-sub-trigger>svg:not(.wb-menu-sub-chevron) {
  margin-inline: -2px;
  opacity: .8;
}

.wb-menu-sub-chevron,
.wb-menu-sub-trigger>svg:not(.wb-menu-sub-chevron) {
  flex-shrink: 0;
  height: var(--wb-icon);
  pointer-events: none;
  width: var(--wb-icon);
}

.wb-menu-sub-chevron {
  margin-inline-end: -2px;
  margin-inline-start: auto;
  opacity: .72;
}

.wb-menu-sub-popup {
  border-radius: 10px;
  z-index: calc(var(--wb-z-menu, 255) + 1);
}

.wb-menu-sub-popup:before {
  border-radius: 9px;
}

html.lite .wb-menu-sub-trigger {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-menu-sub-trigger {
    transition: none !important;
  }
}

.wb-menu-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  font-family: var(--font-body,system-ui,sans-serif);
  max-width: min(320px,calc(100vw - 20px));
  min-width: 160px;
  outline: none;
  position: relative;
  transform-origin: var(--reka-dropdown-menu-content-transform-origin,var(--reka-context-menu-content-transform-origin,top left));
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-menu);
}

.wb-menu-popup:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-menu-popup,
[data-theme=dark] .wb-menu-popup {
  background-clip: border-box;
}

.wb-menu-popup[data-state=open] {
  animation: wb-menu-in var(--wb-dur-fast) var(--wb-ease-out) both;
}

.wb-menu-popup[data-state=closed] {
  animation: wb-menu-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-menu-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-menu-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-menu-scroll {
  max-height: min(var(--reka-dropdown-menu-content-available-height,var(--reka-context-menu-content-available-height,360px)),380px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
  width: 100%;
}

html.lite .wb-menu-popup,
html.lite .wb-menu-popup[data-state=closed],
html.lite .wb-menu-popup[data-state=open] {
  animation: none !important;
  box-shadow: var(--wb-shadow-md);
}

@media (prefers-reduced-motion:reduce) {
  .wb-menu-popup[data-state=closed],
  .wb-menu-popup[data-state=open] {
    animation: none !important;
  }
}
</style>
