<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, useAttrs, watch } from "vue";
import { AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle, AlertDialogTrigger } from "@/vendor/reka-ui.js";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbButton from "@/shared/WbButton.vue";
import { const_Jf, createDialogStack, fn_Pm2 } from "@/shared/lib/dialogStack.js";

defineOptions({
  inheritAttrs: false
});
const attrs = useAttrs();
function fn() {
  return fn_Pm2(attrs, arg => {
    if (arg.key === 'Escape') {
      fn7(arg);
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
  cancelLabel: {
    default: 'Cancel'
  },
  confirmLabel: {
    default: 'Confirm'
  },
  variant: {
    default: 'destructive'
  },
  loading: {
    type: Boolean,
    default: false
  },
  nested: {
    type: Boolean,
    default: false
  },
  footerVariant: {
    default: 'default'
  },
  portalTo: {
    default: 'body'
  },
  contentClass: {
    default: ''
  },
  // A question about a permission: its pixel object, which also switches the night header on.
  icon: {
    default: null
  },
  tone: {
    default: null
  },
  cancelTestId: {
    default: undefined
  },
  confirmTestId: {
    default: undefined
  }
});
const emit = defineEmits(['update:open', 'confirm', 'cancel']);
const state4 = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state4.value,
  set: value4 => {
    !value4 && props.loading || (state4.value = value4, emit('update:open', value4));
  }
});
const value = inject(const_Jf, null);
const isNested = computed(() => props.nested || !!value);
const contentRef = ref(null);
let value2 = null;
function fn2() {
  const value4 = contentRef.value;
  return value4 ? typeof value4 == 'object' && '$el' in value4 ? value4.$el ?? null : value4 : null;
}
function fn3() {
  const value4 = fn2();
  if (value4) {
    (value4.querySelector('button:not(:disabled), [tabindex]:not([tabindex="-1"])') ?? value4).focus();
  }
}
function fn4(arg) {
  if (!open2.value) return;
  const value4 = fn2(),
    target = arg.target;
  if (value4 && target && !value4.contains(target)) {
    fn3();
  }
}
function fn5(arg) {
  if (!open2.value) return;
  const value4 = fn2(),
    target = arg.target;
  if (value4 && target && !value4.contains(target)) {
    arg.preventDefault();
    arg.stopPropagation();
  }
}
function fn6(arg) {
  if (!(typeof document > 'u')) {
    document.removeEventListener('focusin', fn4, true);
    document.removeEventListener('click', fn5, true);
    if (arg) {
      document.addEventListener('focusin', fn4, true);
      document.addEventListener('click', fn5, true);
    }
  }
}
let value3 = false;
watch(open2, (arg, arg2) => {
  if (arg && !arg2 && (value2 = typeof document < 'u' && document.activeElement instanceof HTMLElement ? document.activeElement : null, nextTick(() => {
    if (open2.value) {
      const value4 = fn2();
      if (value4 && (!document.activeElement || !value4.contains(document.activeElement))) {
        fn3();
      }
    }
  })), fn6(arg), !arg && arg2) {
    const value4 = value2;
    value2 = null;
    const value5 = fn2(),
      value6 = typeof document < 'u' ? document.activeElement : null;
    if (!(value6 && value6 !== document.body && (!value5 || !value5.contains(value6))) && value4 && (document.body?.contains?.(value4) ?? value4.isConnected) && typeof value4.focus == 'function') {
      value4.focus();
    }
  }
  if (value) {
    if (arg && !value3) {
      value.nestedCount.value += 1;
      value3 = true;
    } else {
      if (!arg && value3) {
        value.nestedCount.value = Math.max(0, value.nestedCount.value - 1);
        value3 = false;
      }
    }
  }
}, {
  immediate: true,
  flush: 'sync'
});
onBeforeUnmount(() => {
  fn6(false);
  if (value && value3) {
    value.nestedCount.value = Math.max(0, value.nestedCount.value - 1);
    value3 = false;
  }
});
const {
  guardEscapeKeyDown,
  routeContentEscape
} = createDialogStack({
  open: open2,
  modal: true,
  onClose: () => {
    if (!props.loading) {
      emit('cancel');
      open2.value = false;
    }
  }
});
function handleEscapeKeyDown(arg) {
  if (props.loading) {
    arg.preventDefault();
    return;
  }
  guardEscapeKeyDown(arg);
}
function fn7(arg) {
  if (!props.loading) {
    routeContentEscape(arg);
  }
}
function handleCloseAutoFocus(arg) {
  const value4 = fn2(),
    value5 = typeof document < 'u' ? document.activeElement : null;
  if (value5 && value5 !== document.body && (!value4 || !value4.contains(value5))) {
    arg.preventDefault();
  }
}
function handleClick(arg) {
  if (props.loading) {
    arg.preventDefault();
    return;
  }
  emit('confirm');
}
function handleClick2(arg) {
  if (props.loading) {
    arg.preventDefault();
    return;
  }
  emit('cancel');
}
</script>

<template>
  <AlertDialogRoot v-model:open="open2">
    <AlertDialogTrigger v-if="$slots.trigger" as-child="">
      <slot name="trigger" :open="open2" />
    </AlertDialogTrigger>
    <AlertDialogPortal :to="portalTo">
      <AlertDialogOverlay
        class="wb-alert-backdrop"
        :class="{ 'is-nested': isNested }"
        data-slot="alert-dialog-backdrop"
        data-wb-overlay="true"
      />
      <div
        class="wb-alert-viewport"
        :class="{ 'is-nested': isNested }"
        data-slot="alert-dialog-viewport"
        data-wb-overlay="true"
      >
        <AlertDialogContent
          ref_key="contentRef"
          ref="contentRef"
          v-bind="fn()"
          class="wb-alert-popup"
          :class="[{ 'is-nested': isNested }, contentClass]"
          data-slot="alert-dialog-popup"
          data-wb-overlay="true"
          @escape-key-down="handleEscapeKeyDown"
          @close-auto-focus="handleCloseAutoFocus"
        >
          <div
            class="wb-alert-header"
            :class="icon ? ['px-night', tone &amp;&amp; `is-${tone}`] : null"
            data-slot="alert-dialog-header"
          >
            <slot name="header">
              <PermissionMark v-if="icon" :name="icon" />
              <div class="wb-alert-copy">
                <AlertDialogTitle v-if="title" class="wb-alert-title" data-slot="alert-dialog-title">{{ title }}</AlertDialogTitle>
                <AlertDialogDescription
                  v-if="description"
                  class="wb-alert-description"
                  data-slot="alert-dialog-description"
                >{{ description }}</AlertDialogDescription>
              </div>
            </slot>
          </div>
          <div v-if="$slots.default" class="wb-alert-body">
            <slot />
          </div>
          <div
            class="wb-alert-footer"
            :class="footerVariant === 'bare' ? 'is-bare' : 'is-default'"
            data-slot="alert-dialog-footer"
          >
            <slot name="footer" :loading="loading" :close="() => { open2 = false; }">
              <AlertDialogCancel as-child="">
                <slot name="cancel" :disabled="loading">
                  <WbButton
                    variant="outline"
                    size="md"
                    :disabled="loading"
                    :data-testid="cancelTestId"
                    @click="handleClick2"
                  >{{ cancelLabel }}</WbButton>
                </slot>
              </AlertDialogCancel>
              <AlertDialogAction as-child="">
                <slot name="action" :loading="loading">
                  <WbButton
                    :variant="variant === 'destructive' ? 'destructive' : 'default'"
                    size="md"
                    :loading="loading"
                    :disabled="loading"
                    :data-testid="confirmTestId"
                    @click="handleClick"
                  >{{ confirmLabel }}</WbButton>
                </slot>
              </AlertDialogAction>
            </slot>
          </div>
        </AlertDialogContent>
      </div>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<style>
.wb-alert-backdrop {
  backdrop-filter: blur(var(--wb-scrim-blur));
  -webkit-backdrop-filter: blur(var(--wb-scrim-blur));
  background: var(--wb-scrim);
  inset: 0;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-alert-backdrop.is-nested {
  z-index: var(--wb-z-dialog-nested);
}

.wb-alert-backdrop[data-state=open] {
  animation: wb-alert-fade-in var(--wb-dur-normal) var(--wb-ease-out) both;
}

.wb-alert-backdrop[data-state=closed] {
  animation: wb-alert-fade-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

.wb-alert-viewport {
  display: grid;
  grid-template-rows: 1fr auto 3fr;
  inset: 0;
  justify-items: center;
  padding: 16px;
  pointer-events: none;
  position: fixed;
  z-index: var(--wb-z-dialog);
}

.wb-alert-viewport.is-nested {
  z-index: var(--wb-z-dialog-nested);
}

.wb-alert-popup {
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
  max-width: 440px;
  min-width: 0;
  outline: none;
  pointer-events: auto;
  position: relative;
  transform-origin: center center;
  width: 100%;
}

.wb-alert-popup:before {
  border-radius: calc(var(--wb-radius-xl) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-alert-popup,
[data-theme=dark] .wb-alert-popup {
  background-clip: border-box;
}

.wb-alert-popup[data-state=open] {
  animation: wb-alert-in var(--wb-dur-normal) var(--wb-ease-in-out) both;
}

.wb-alert-popup[data-state=closed] {
  animation: wb-alert-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-alert-fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes wb-alert-fade-out {
  0% {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes wb-alert-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-alert-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

.wb-alert-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px 24px 18px;
}

.wb-alert-copy {
  display: contents;
}

.wb-alert-header.px-night {
  align-items: center;
  border-radius: calc(var(--wb-radius-xl) - 1px) calc(var(--wb-radius-xl) - 1px) 0 0;
  flex-direction: row;
  gap: 14px;
  padding: 18px 24px 22px;
}

.wb-alert-header.px-night .wb-alert-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.wb-alert-header.px-night .wb-alert-title {
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: 17px;
}

.wb-alert-header.px-night + .wb-alert-body {
  max-height: 46vh;
  overflow: auto;
  overscroll-behavior: contain;
  padding-top: 14px;
}

.wb-alert-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,Georgia,serif);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.25;
  margin: 0;
}

.wb-alert-description {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-alert-body {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  padding: 0 24px 16px;
}

.wb-alert-footer {
  align-items: center;
  border-bottom-left-radius: calc(var(--wb-radius-xl) - 1px);
  border-bottom-right-radius: calc(var(--wb-radius-xl) - 1px);
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding: 0 24px;
}

.wb-alert-footer.is-default {
  background: var(--wb-bg-subtle);
  border-top: 1px solid var(--wb-border);
  padding-block: 14px;
}

.wb-alert-footer.is-bare {
  padding-bottom: 20px;
}

html.lite .wb-alert-backdrop,
html.lite .wb-alert-backdrop[data-state=closed],
html.lite .wb-alert-backdrop[data-state=open],
html.lite .wb-alert-popup,
html.lite .wb-alert-popup[data-state=closed],
html.lite .wb-alert-popup[data-state=open] {
  animation: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-alert-backdrop[data-state=closed],
  .wb-alert-backdrop[data-state=open],
  .wb-alert-popup[data-state=closed],
  .wb-alert-popup[data-state=open] {
    animation: none !important;
  }
}
</style>
