<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from "@/vendor/reka-ui.js";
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
    default: 'right'
  },
  title: {
    default: undefined
  },
  description: {
    default: undefined
  },
  width: {
    default: 'min(400px, calc(100vw - 48px))'
  },
  showCloseButton: {
    type: Boolean,
    default: true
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
  modal: {
    type: Boolean,
    default: true
  },
  contained: {
    type: Boolean,
    default: false
  },
  bottomOffset: {
    default: '0px'
  },
  headless: {
    type: Boolean,
    default: false
  },
  portalTo: {
    default: 'body'
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:open']);
const state = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state.value,
  set: value => {
    state.value = value;
    emit('update:open', value);
  }
});
const {
  guardEscapeKeyDown,
  isLegacyNestedMenuTarget
} = createDialogStack({
  open: open2,
  modal: props.modal,
  onClose: () => {
    open2.value = false;
  }
});
const computedValue = computed(() => props.bottomOffset && props.bottomOffset !== '0px' ? {
  bottom: props.bottomOffset
} : undefined);
function handlePointerDownOutside(arg) {
  if (!props.modal || isLegacyNestedMenuTarget(arg)) {
    arg.preventDefault();
  }
}
</script>

<template>
  <DialogRoot v-model:open="open2" :modal="modal">
    <DialogTrigger v-if="$slots.trigger" as-child="">
      <slot name="trigger" :open="open2" />
    </DialogTrigger>
    <DialogPortal :to="portalTo">
      <DialogOverlay
        v-if="modal"
        class="wb-sheet-backdrop"
        :class="{ 'is-contained': contained }"
        :style="computedValue"
        data-slot="sheet-backdrop"
        data-wb-overlay="true"
      />
      <button
        v-else-if="open2"
        type="button"
        class="wb-sheet-backdrop wb-sheet-backdrop--nonmodal wb-scrim"
        :class="{ 'is-contained': contained }"
        :style="computedValue"
        :aria-label="closeLabel"
        data-slot="sheet-backdrop"
        data-wb-overlay="true"
        @click="open2 = false"
      />
      <div
        class="wb-sheet-viewport"
        :class="[`is-${side}`, { 'is-contained': contained }]"
        :style="computedValue"
        data-slot="sheet-viewport"
        data-wb-overlay="true"
      >
        <DialogContent
          v-bind="$attrs"
          class="wb-sheet-popup"
          :class="[`is-${side}`, { 'is-headless': headless }, contentClass]"
          :style="{ width: width }"
          data-slot="sheet-popup"
          data-wb-overlay="true"
          @escape-key-down="guardEscapeKeyDown"
          @pointer-down-outside="handlePointerDownOutside"
          @interact-outside="handlePointerDownOutside"
        >
          <div
            v-if="title || description || $slots.header"
            class="wb-sheet-header"
            :class="{ 'sr-only': headless &amp;&amp; !$slots.header }"
            data-slot="sheet-header"
          >
            <slot name="header">
              <DialogTitle v-if="title" class="wb-sheet-title" data-slot="sheet-title">{{ title }}</DialogTitle>
              <DialogDescription v-if="description" class="wb-sheet-description" data-slot="sheet-description">{{ description }}</DialogDescription>
            </slot>
          </div>
          <div
            class="wb-sheet-panel"
            :class="{ 'has-scroll-fade': scrollFade &amp;&amp; !headless, 'is-headless': headless }"
            data-slot="sheet-panel"
          >
            <div v-if="!headless" class="wb-sheet-panel-inner">
              <slot :close="() => { open2 = false; }" />
            </div>
            <slot v-else :close="() => { open2 = false; }" />
          </div>
          <div
            v-if="$slots.footer"
            class="wb-sheet-footer"
            :class="footerVariant === 'bare' ? 'is-bare' : 'is-default'"
            data-slot="sheet-footer"
          >
            <slot name="footer" :close="() => { open2 = false; }" />
          </div>
          <DialogClose
            v-if="showCloseButton"
            class="wb-sheet-close"
            :aria-label="closeLabel"
            data-slot="sheet-close"
            type="button"
          >
            <XIcon class="wb-sheet-close-icon" aria-hidden="true" />
          </DialogClose>
        </DialogContent>
      </div>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.wb-sheet-backdrop {
  backdrop-filter: blur(var(--wb-scrim-blur));
  -webkit-backdrop-filter: blur(var(--wb-scrim-blur));
  background: var(--wb-scrim);
  border: 0;
  inset: 0;
  padding: 0;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-sheet-backdrop.is-contained {
  position: absolute;
  z-index: var(--wb-z-panel-drawer);
}

.wb-sheet-backdrop--nonmodal,
.wb-sheet-backdrop[data-state=open] {
  animation: wb-sheet-fade-in var(--wb-dur-normal) var(--wb-ease-out) both;
}

.wb-sheet-backdrop[data-state=closed] {
  animation: wb-sheet-fade-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

.wb-sheet-viewport {
  display: flex;
  inset: 0;
  pointer-events: none;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-sheet-viewport.is-contained {
  position: absolute;
  z-index: var(--wb-z-panel-drawer);
}

.wb-sheet-viewport.is-right {
  justify-content: flex-end;
}

.wb-sheet-viewport.is-left {
  justify-content: flex-start;
}

.wb-sheet-popup {
  background: var(--wb-bg-popover);
  box-shadow: var(--wb-shadow-lg);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  height: 100%;
  max-height: 100vh;
  min-width: 0;
  outline: none;
  pointer-events: auto;
  position: relative;
}

.wb-sheet-popup.is-right {
  border-inline-start: 1px solid var(--wb-border-control);
}

.wb-sheet-popup.is-left {
  border-inline-end: 1px solid var(--wb-border-control);
}

.wb-sheet-popup.is-right[data-state=open] {
  animation: wb-sheet-in-right var(--wb-dur-normal) var(--wb-ease-in-out) both;
}

.wb-sheet-popup.is-right[data-state=closed] {
  animation: wb-sheet-out-right var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

.wb-sheet-popup.is-left[data-state=open] {
  animation: wb-sheet-in-left var(--wb-dur-normal) var(--wb-ease-in-out) both;
}

.wb-sheet-popup.is-left[data-state=closed] {
  animation: wb-sheet-out-left var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-sheet-fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes wb-sheet-fade-out {
  0% {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes wb-sheet-in-right {
  0% {
    opacity: 0;
    transform: translate(32px);
  }
  to {
    opacity: 1;
    transform: translate(0);
  }
}

@keyframes wb-sheet-out-right {
  0% {
    opacity: 1;
    transform: translate(0);
  }
  to {
    opacity: 0;
    transform: translate(32px);
  }
}

@keyframes wb-sheet-in-left {
  0% {
    opacity: 0;
    transform: translate(-32px);
  }
  to {
    opacity: 1;
    transform: translate(0);
  }
}

@keyframes wb-sheet-out-left {
  0% {
    opacity: 1;
    transform: translate(0);
  }
  to {
    opacity: 0;
    transform: translate(-32px);
  }
}

.wb-sheet-header {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 6px;
  padding: 20px 20px 12px;
  padding-inline-end: 44px;
}

.wb-sheet-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,Georgia,serif);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.25;
  margin: 0;
}

.wb-sheet-description {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.45;
  margin: 0;
}

.wb-sheet-header.sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  border: 0;
  white-space: nowrap;
}

.wb-sheet-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.wb-sheet-panel.is-headless {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.wb-sheet-panel.has-scroll-fade {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent);
  mask-image: linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent);
}

.wb-sheet-panel-inner {
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  padding: 12px 20px 20px;
}

.wb-sheet-footer {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  justify-content: flex-end;
  padding: 0 20px;
}

.wb-sheet-footer.is-default {
  background: var(--wb-bg-subtle);
  border-top: 1px solid var(--wb-border);
  padding-block: 14px;
}

.wb-sheet-footer.is-bare {
  padding-bottom: 18px;
  padding-top: 8px;
}

.wb-sheet-close {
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

.wb-sheet-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-sheet-close:active {
  background: var(--wb-bg-active);
}

.wb-sheet-close:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-sheet-close-icon {
  height: var(--wb-icon);
  width: var(--wb-icon);
}

html.lite .wb-sheet-backdrop,
html.lite .wb-sheet-backdrop[data-state=closed],
html.lite .wb-sheet-backdrop[data-state=open],
html.lite .wb-sheet-popup,
html.lite .wb-sheet-popup[data-state=closed],
html.lite .wb-sheet-popup[data-state=open] {
  animation: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-sheet-backdrop[data-state=closed],
  .wb-sheet-backdrop[data-state=open],
  .wb-sheet-popup[data-state=closed],
  .wb-sheet-popup[data-state=open] {
    animation: none !important;
  }
  .wb-sheet-close {
    transition: none !important;
  }
}
</style>
