<script lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, provide, ref, useAttrs, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from "@/vendor/reka-ui.js";
import { const_Jf, createDialogStack, fn_Pm2 } from "@/shared/lib/dialogStack.js";

const const_kr = [];
</script>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false
});
const attrs = useAttrs();
function fn() {
  return fn_Pm2(attrs, arg => {
    if (arg.key === 'Escape') {
      fn4(arg);
    }
  });
}
const props = defineProps({
  open: {
    type: Boolean,
    default: undefined
  },
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  size: {
    default: 'md'
  },
  nested: {
    type: Boolean,
    default: false
  },
  showCloseButton: {
    type: Boolean,
    default: true
  },
  closeDisabled: {
    type: Boolean,
    default: false
  },
  closeLabel: {
    default: 'Close'
  },
  footerVariant: {
    default: 'default'
  },
  scrollFade: {
    type: Boolean,
    default: true
  },
  closeOnOverlayClick: {
    type: Boolean,
    default: true
  },
  closeOnEscape: {
    type: Boolean,
    default: true
  },
  initialFocus: {
    type: [Function, null],
    default: null
  },
  layer: {
    default: 'dialog'
  },
  portalTo: {
    default: 'body'
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:open', 'escape']);
const state4 = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state4.value,
  set: value4 => {
    state4.value = value4;
    emit('update:open', value4);
  }
});
const value = inject(const_Jf, null);
const isNested = computed(() => props.nested || !!value);
const nestedCount = ref(0);
provide(const_Jf, {
  depth: (value?.depth ?? 0) + 1,
  nestedCount
});
let value2 = false;
watch(open2, arg => {
  if (value) {
    if (arg && !value2) {
      value.nestedCount.value += 1;
      value2 = true;
    } else {
      if (!arg && value2) {
        value.nestedCount.value = Math.max(0, value.nestedCount.value - 1);
        value2 = false;
      }
    }
  }
}, {
  immediate: true
});
const value3 = {
  target: null
};
function fn2() {
  value3.target = typeof document < 'u' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!const_kr.includes(value3)) {
    const_kr.push(value3);
  }
}
function fn3(arg) {
  const value4 = const_kr.indexOf(value3);
  if (value4 < 0) return;
  const target = value3.target;
  value3.target = null;
  const_kr.splice(value4, 1);
  const value5 = const_kr.at(value4);
  if (value5) {
    value5.target = target;
    return;
  }
  !target || !target.isConnected || typeof target.focus != 'function' || (arg ? queueMicrotask(() => {
    if (target.isConnected && document.activeElement !== target) {
      target.focus();
    }
  }) : target.focus());
}
watch(open2, (arg, arg2) => {
  if (arg && !arg2) {
    fn2();
  } else {
    if (!arg && arg2) {
      fn3(true);
    }
  }
}, {
  immediate: true,
  flush: 'sync'
});
onBeforeUnmount(() => {
  if (value && value2) {
    value.nestedCount.value = Math.max(0, value.nestedCount.value - 1);
    value2 = false;
  }
  fn3(false);
});
const {
  guardEscapeKeyDown,
  routeContentEscape,
  isLegacyNestedMenuTarget
} = createDialogStack({
  open: open2,
  modal: true,
  onClose: () => {
    if (!props.closeOnEscape) return;
    let value4 = false;
    const value5 = typeof KeyboardEvent == 'function' ? new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true
    }) : {
      key: 'Escape',
      preventDefault() {
        value4 = true;
      },
      get defaultPrevented() {
        return value4;
      }
    };
    emit('escape', value5);
    if (!value5.defaultPrevented && !value4) {
      open2.value = false;
    }
  }
});
const weakSet = new WeakSet();
function handleEscapeKeyDown(arg) {
  if (weakSet.has(arg)) {
    arg.preventDefault();
    return;
  }
  if (emit('escape', arg), !arg.defaultPrevented) {
    if (!props.closeOnEscape) {
      arg.preventDefault();
      return;
    }
    guardEscapeKeyDown(arg);
  }
}
function fn4(arg) {
  if (props.closeOnEscape) {
    arg.isComposing || arg.keyCode === 229 || arg.repeat || arg.defaultPrevented || (weakSet.add(arg), routeContentEscape(arg));
  }
}
function handlePointerDownOutside(arg) {
  if (!props.closeOnOverlayClick || isLegacyNestedMenuTarget(arg)) {
    arg.preventDefault();
  }
}
function handleInteractOutside(arg) {
  if (!props.closeOnOverlayClick || isLegacyNestedMenuTarget(arg)) {
    arg.preventDefault();
  }
}
function handleOpenAutoFocus(arg) {
  const value4 = props.initialFocus?.();
  if (value4) {
    arg.preventDefault();
    value4.focus();
  }
}
</script>

<template>
  <DialogRoot v-model:open="open2">
    <DialogTrigger v-if="$slots.trigger" as-child="">
      <slot name="trigger" :open="open2" />
    </DialogTrigger>
    <DialogPortal :to="portalTo">
      <DialogOverlay
        class="wb-dialog-backdrop"
        :class="{ 'is-nested': isNested, 'is-command': layer === 'command' }"
        data-slot="dialog-backdrop"
        data-wb-overlay="true"
      />
      <div
        class="wb-dialog-viewport"
        :class="{ 'is-nested': isNested, 'is-command': layer === 'command' }"
        data-slot="dialog-viewport"
        data-wb-overlay="true"
      >
        <DialogContent
          v-bind="fn()"
          class="wb-dialog-popup"
          :class="[`is-${size}`, { 'is-nested': isNested, 'has-nested': nestedCount > 0 }, contentClass]"
          :aria-describedby="(description || $slots.header, undefined)"
          :aria-hidden="nestedCount > 0 ? 'true' : undefined"
          :inert="nestedCount > 0 ? true : undefined"
          :data-nested-open="nestedCount > 0 ? 'true' : undefined"
          data-slot="dialog-popup"
          data-wb-overlay="true"
          @escape-key-down="handleEscapeKeyDown"
          @pointer-down-outside="handlePointerDownOutside"
          @interact-outside="handleInteractOutside"
          @open-auto-focus="handleOpenAutoFocus"
        >
          <div v-if="title || description || $slots.header" class="wb-dialog-header" data-slot="dialog-header">
            <slot name="header">
              <DialogTitle v-if="title" class="wb-dialog-title" data-slot="dialog-title">{{ title }}</DialogTitle>
              <DialogDescription v-if="description" class="wb-dialog-description" data-slot="dialog-description">{{ description }}</DialogDescription>
            </slot>
          </div>
          <div class="wb-dialog-panel" :class="{ 'has-scroll-fade': scrollFade }" data-slot="dialog-panel">
            <div class="wb-dialog-panel-inner">
              <slot :close="() => { open2 = false; }" />
            </div>
          </div>
          <div
            v-if="$slots.footer"
            class="wb-dialog-footer"
            :class="footerVariant === 'bare' ? 'is-bare' : 'is-default'"
            data-slot="dialog-footer"
          >
            <slot name="footer" :close="() => { open2 = false; }" />
          </div>
          <DialogClose
            v-if="showCloseButton"
            class="wb-dialog-close"
            :disabled="closeDisabled"
            :aria-label="closeLabel"
            data-slot="dialog-close"
            type="button"
          >
            <XIcon class="wb-dialog-close-icon" aria-hidden="true" />
          </DialogClose>
        </DialogContent>
      </div>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.wb-dialog-backdrop {
  backdrop-filter: blur(var(--wb-scrim-blur));
  -webkit-backdrop-filter: blur(var(--wb-scrim-blur));
  background: var(--wb-scrim);
  inset: 0;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-dialog-backdrop.is-nested {
  z-index: var(--wb-z-dialog-nested);
}

.wb-dialog-backdrop.is-command,
.wb-dialog-viewport.is-command {
  z-index: var(--wb-z-command);
}

.wb-dialog-backdrop[data-state=open] {
  animation: wb-dialog-fade-in var(--wb-dur-normal) var(--wb-ease-out) both;
}

.wb-dialog-backdrop[data-state=closed] {
  animation: wb-dialog-fade-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

.wb-dialog-viewport {
  display: grid;
  grid-template-rows: 1fr auto 3fr;
  inset: 0;
  justify-items: center;
  padding: 16px;
  pointer-events: none;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-dialog-viewport.is-nested {
  z-index: var(--wb-z-dialog-nested);
}

.wb-dialog-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xl);
  box-shadow: var(--wb-shadow-lg);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  grid-row: 2;
  max-height: calc(100vh - 2 * var(--titlebar-h, 48px));
  min-height: 0;
  min-width: 0;
  outline: none;
  pointer-events: auto;
  position: relative;
  transform-origin: center center;
  transition: transform var(--wb-dur-normal) var(--wb-ease-in-out),opacity var(--wb-dur-normal) var(--wb-ease-in-out);
  width: 100%;
}

.wb-dialog-popup.is-sm {
  max-width: 420px;
}

.wb-dialog-popup.is-md {
  max-width: 512px;
}

.wb-dialog-popup.is-lg {
  max-width: 680px;
}

.wb-dialog-popup.is-xl {
  max-width: 860px;
}

.wb-dialog-popup.has-nested {
  opacity: .92;
  transform: scale(.95);
}

.wb-dialog-popup:before {
  border-radius: calc(var(--wb-radius-xl) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-dialog-popup,
[data-theme=dark] .wb-dialog-popup {
  background-clip: border-box;
}

.wb-dialog-popup[data-state=open] {
  animation: wb-dialog-in var(--wb-dur-normal) var(--wb-ease-in-out) both;
}

.wb-dialog-popup[data-state=closed] {
  animation: wb-dialog-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-dialog-fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes wb-dialog-fade-out {
  0% {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes wb-dialog-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-dialog-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-dialog-header {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 6px;
  padding: 20px 24px 12px;
  padding-inline-end: 48px;
}

.wb-dialog-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,Georgia,serif);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.25;
  margin: 0;
}

.wb-dialog-description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.45;
  margin: 0;
}

.wb-dialog-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  position: relative;
}

.wb-dialog-panel.has-scroll-fade {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent);
  mask-image: linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent);
}

.wb-dialog-panel-inner {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-base);
  line-height: 1.5;
  padding: 12px 24px 20px;
}

.wb-dialog-footer {
  align-items: center;
  border-bottom-left-radius: calc(var(--wb-radius-xl) - 1px);
  border-bottom-right-radius: calc(var(--wb-radius-xl) - 1px);
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  justify-content: flex-end;
  padding: 0 24px;
}

.wb-dialog-footer.is-default {
  background: var(--wb-bg-subtle);
  border-top: 1px solid var(--wb-border);
  padding-block: 14px;
}

.wb-dialog-footer.is-bare {
  padding-bottom: 20px;
  padding-top: 8px;
}

.wb-dialog-close {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-sm);
  inset-inline-end: 12px;
  justify-content: center;
  outline: none;
  position: absolute;
  top: 12px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-dialog-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-dialog-close:active {
  background: var(--wb-bg-active);
}

.wb-dialog-close:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-dialog-close-icon {
  height: var(--wb-icon);
  width: var(--wb-icon);
}

html.lite .wb-dialog-backdrop,
html.lite .wb-dialog-backdrop[data-state=closed],
html.lite .wb-dialog-backdrop[data-state=open],
html.lite .wb-dialog-popup,
html.lite .wb-dialog-popup[data-state=closed],
html.lite .wb-dialog-popup[data-state=open] {
  animation: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-dialog-backdrop[data-state=closed],
  .wb-dialog-backdrop[data-state=open],
  .wb-dialog-popup[data-state=closed],
  .wb-dialog-popup[data-state=open] {
    animation: none !important;
  }
  .wb-dialog-close,
  .wb-dialog-popup {
    transition: none !important;
  }
}
</style>
