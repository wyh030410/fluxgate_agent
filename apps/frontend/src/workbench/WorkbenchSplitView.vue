<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

const props = defineProps({
  controller: {},
  titles: {},
  focus: {}
});
const {
  t
} = useI18n();
const rootEl = ref(null);
const splitRatio = ref(50);
const resizing = ref(false);
let pointerId = null;
const paired = computed(() => props.controller.sessions.value.length === 2);
const computedValue = computed(() => paired.value ? {
  gridTemplateColumns: `minmax(0, ${splitRatio.value}fr) auto minmax(0, ${100 - splitRatio.value}fr)`
} : undefined);
function fn(arg) {
  return Math.max(25, Math.min(75, arg));
}
function resetSplit() {
  splitRatio.value = 50;
}
function handlePointerdown(arg) {
  if (!paired.value || arg.button !== 0) return;
  arg.preventDefault();
  pointerId = arg.pointerId;
  resizing.value = true;
  const currentTarget = arg.currentTarget;
  currentTarget?.focus?.();
  currentTarget?.setPointerCapture?.(arg.pointerId);
}
function handlePointermove(arg) {
  if (!resizing.value || pointerId !== null && arg.pointerId !== pointerId) return;
  const value2 = rootEl.value?.getBoundingClientRect?.();
  !value2 || value2.width <= 0 || (splitRatio.value = fn((arg.clientX - value2.left) / value2.width * 100));
}
function handleLostpointercapture(arg) {
  if (resizing.value) {
    pointerId !== null && arg.pointerId !== pointerId || (arg.currentTarget?.releasePointerCapture?.(arg.pointerId), pointerId = null, resizing.value = false);
  }
}
function handleKeydown(arg) {
  if (!paired.value) return;
  const value2 = arg.shiftKey ? 6 : 2;
  if (arg.key === 'ArrowLeft') {
    arg.preventDefault();
    splitRatio.value = fn(splitRatio.value - value2);
  } else {
    if (arg.key === 'ArrowRight') {
      arg.preventDefault();
      splitRatio.value = fn(splitRatio.value + value2);
    } else {
      if (arg.key === 'Home') {
        arg.preventDefault();
        splitRatio.value = 25;
      } else {
        if (arg.key === 'End') {
          arg.preventDefault();
          splitRatio.value = 75;
        } else {
          if (arg.key === 'Enter' || arg.key === '0') {
            arg.preventDefault();
            resetSplit();
          }
        }
      }
    }
  }
}
let value;
watch(() => props.focus, arg => {
  value?.();
  value = arg?.commands?.register('unsplit', arg2 => {
    const sessions = props.controller.sessions.value;
    return sessions.length !== 2 ? false : (arg2.sessionId && sessions.includes(arg2.sessionId) && props.controller.focus(arg2.sessionId), props.controller.closeFocusedPane(), true);
  });
}, {
  immediate: true
});
watch([() => props.focus, props.controller.sessions, props.controller.focused], ([arg, arg2, arg3]) => {
  arg?.setSplit(arg2, arg3);
}, {
  immediate: true
});
onBeforeUnmount(() => {
  value?.();
  value = undefined;
});
function fn2(arg) {
  if (props.controller.focused.value !== arg) {
    props.controller.focus(arg);
  }
  props.focus?.focusSession(arg);
}
function fn3(arg) {
  fn2(arg);
  props.controller.closeFocusedPane();
}
defineExpose({
  closeFocusedPane: () => props.controller.closeFocusedPane(),
  toggle: arg => props.controller.toggle(arg),
  splitRatio,
  resetSplit
});
</script>

<template>
  <div
    ref_key="rootEl"
    ref="rootEl"
    class="wb-split"
    :class="{ paired: paired, resizing: resizing }"
    :style="computedValue"
  >
    <template v-for="(dataWbSession, index) in controller.sessions.value" :key="dataWbSession">
      <div
        v-if="paired &amp;&amp; index === 1"
        class="wb-split__resizer"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        :aria-label="t('workbenchSplit.resize')"
        :aria-valuemin="25"
        :aria-valuemax="75"
        :aria-valuenow="Math.round(splitRatio)"
        data-split-resizer=""
        @pointerdown="handlePointerdown"
        @pointermove="handlePointermove"
        @pointerup="handleLostpointercapture"
        @pointercancel="handleLostpointercapture"
        @lostpointercapture="handleLostpointercapture"
        @dblclick.prevent="resetSplit"
        @keydown="handleKeydown"
      >
        <span class="wb-split__resizer-line" aria-hidden="true" />
      </div>
      <section
        :data-session="dataWbSession"
        :data-wb-session="dataWbSession"
        :aria-label="titles?.[dataWbSession] || t('workbenchSplit.session')"
        :class="{ secondary: paired &amp;&amp; dataWbSession !== controller.focused.value }"
        @pointerdown.capture="fn2(dataWbSession)"
        @focusin="fn2(dataWbSession)"
      >
        <div v-if="paired" class="wb-split__chrome">
          <WbTooltip :text="t('workbenchSplit.unsplit')">
            <WbButton
              variant="ghost"
              size="icon-xs"
              class="wb-split__close"
              :aria-label="t('workbenchSplit.unsplit')"
              data-split-close=""
              @click.stop="fn3(dataWbSession)"
            >
              <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
        </div>
        <slot :sessionId="dataWbSession" :focused="dataWbSession === controller.focused.value" />
      </section>
    </template>
  </div>
</template>

<style>
.wb-slash-item.focused,
.wb-slash-item:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}
</style>

<style scoped>
.wb-split {
  display: grid;
  grid-template-columns: minmax(0,1fr);
  height: 100%;
  min-height: 0;
  transition: grid-template-columns var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-split.resizing {
  cursor: col-resize;
  transition: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

section {
  background: var(--wb-bg-canvas);
  min-height: 0;
  min-width: 0;
  overflow: auto;
  position: relative;
}

.wb-split.paired section:not(.secondary) {
  box-shadow: inset 0 2px 0 var(--wb-primary);
}

.wb-split.paired section.secondary {
  box-shadow: inset 0 2px 0 transparent;
}

.wb-split__chrome {
  align-items: center;
  display: flex;
  position: absolute;
  right: 10px;
  top: 8px;
  z-index: 4;
}

.wb-split__close {
  background: color-mix(in srgb,var(--wb-bg-canvas) 85%,transparent);
  color: var(--wb-fg-3);
}

.wb-split__close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-split__resizer {
  cursor: col-resize;
  outline: none;
  position: relative;
  touch-action: none;
  width: 0;
  z-index: 5;
}

.wb-split__resizer:before {
  bottom: 0;
  content: "";
  left: -4px;
  position: absolute;
  top: 0;
  width: 9px;
}

.wb-split__resizer-line {
  background: var(--wb-border-strong);
  bottom: 0;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: width var(--wb-dur-fast,.15s) var(--wb-ease-out),background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 1px;
}

.wb-split.resizing .wb-split__resizer-line,
.wb-split__resizer:focus-visible .wb-split__resizer-line,
.wb-split__resizer:hover .wb-split__resizer-line {
  background: var(--wb-ring-border);
  left: -1px;
  width: 3px;
}

@media (max-width:639px) {
  .wb-split.paired {
    grid-template-columns: minmax(0,1fr) !important;
    grid-template-rows: minmax(0,1fr) auto minmax(0,1fr);
  }
  .wb-split__resizer {
    cursor: row-resize;
    height: 1px;
    width: auto;
  }
  .wb-split__resizer-line {
    height: 1px;
    left: 0;
    right: 0;
    width: auto;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-split,
  .wb-split__resizer-line {
    transition: none;
  }
}
</style>
