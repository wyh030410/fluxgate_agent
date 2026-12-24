<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";

defineOptions({
  name: 'WbScrollArea',
  inheritAttrs: false
});
const props = defineProps({
  orientation: {
    default: 'vertical'
  },
  scrollFade: {
    type: Boolean,
    default: true
  },
  overscrollContain: {
    type: Boolean,
    default: false
  },
  maxHeight: {
    default: undefined
  },
  maxWidth: {
    default: undefined
  }
});
const viewportRef = ref(null);
const isScrolling = ref(false);
const state4 = ref(false);
const state5 = ref(false);
const state6 = ref(false);
const state7 = ref(false);
const state8 = ref(0);
const state9 = ref(0);
const hasOverflowY = ref(false);
const state10 = ref(0);
const state11 = ref(0);
const hasOverflowX = ref(false);
let value = null;
let resizeObserver = null;
function refresh2() {
  const value2 = viewportRef.value;
  if (!value2) return;
  const scrollTop = value2.scrollTop ?? 0,
    scrollHeight = value2.scrollHeight ?? 0,
    clientHeight = value2.clientHeight ?? 0,
    scrollLeft = value2.scrollLeft ?? 0,
    scrollWidth = value2.scrollWidth ?? 0,
    clientWidth = value2.clientWidth ?? 0,
    value3 = props.orientation === 'vertical' || props.orientation === 'both',
    value4 = props.orientation === 'horizontal' || props.orientation === 'both',
    value5 = Math.max(0, scrollHeight - clientHeight);
  if (hasOverflowY.value = value3 && value5 > 1, state4.value = value3 && scrollTop > 1, state5.value = value3 && scrollTop < value5 - 1, hasOverflowY.value && clientHeight > 0) {
    const value7 = clientHeight / scrollHeight,
      value8 = Math.max(24, Math.round(clientHeight * value7)),
      value9 = Math.max(0, clientHeight - 8 - value8);
    state8.value = value8;
    state9.value = value5 > 0 ? Math.round(scrollTop / value5 * value9) : 0;
  }
  const value6 = Math.max(0, scrollWidth - clientWidth);
  if (hasOverflowX.value = value4 && value6 > 1, state6.value = value4 && scrollLeft > 1, state7.value = value4 && scrollLeft < value6 - 1, hasOverflowX.value && clientWidth > 0) {
    const value7 = clientWidth / scrollWidth,
      value8 = Math.max(24, Math.round(clientWidth * value7)),
      value9 = Math.max(0, clientWidth - 8 - value8);
    state10.value = value8;
    state11.value = value6 > 0 ? Math.round(scrollLeft / value6 * value9) : 0;
  }
}
function handleScroll() {
  refresh2();
  isScrolling.value = true;
  if (value) {
    clearTimeout(value);
  }
  value = setTimeout(() => {
    isScrolling.value = false;
  }, 300);
}
function fn(arg, arg2) {
  const value2 = viewportRef.value;
  if (!value2) return;
  arg2.preventDefault();
  const value3 = arg === 'y' ? arg2.clientY : arg2.clientX,
    value4 = arg === 'y' ? value2.scrollTop : value2.scrollLeft,
    fn2 = arg3 => {
      const value5 = (arg === 'y' ? arg3.clientY : arg3.clientX) - value3;
      if (arg === 'y') {
        const value6 = Math.max(1, value2.clientHeight - 8 - state8.value),
          value7 = Math.max(0, value2.scrollHeight - value2.clientHeight);
        value2.scrollTop = value4 + value5 / value6 * value7;
      } else {
        const value6 = Math.max(1, value2.clientWidth - 8 - state10.value),
          value7 = Math.max(0, value2.scrollWidth - value2.clientWidth);
        value2.scrollLeft = value4 + value5 / value6 * value7;
      }
    },
    fn3 = () => {
      window.removeEventListener('pointermove', fn2);
      window.removeEventListener('pointerup', fn3);
    };
  window.addEventListener('pointermove', fn2);
  window.addEventListener('pointerup', fn3);
}
onMounted(() => {
  if (typeof ResizeObserver < 'u' && viewportRef.value) {
    resizeObserver = new ResizeObserver(() => refresh2());
    resizeObserver.observe(viewportRef.value);
    if (viewportRef.value.firstElementChild) {
      resizeObserver.observe(viewportRef.value.firstElementChild);
    }
  }
  refresh2();
  nextTick().then(() => refresh2());
});
onBeforeUnmount(() => {
  if (value) {
    clearTimeout(value);
  }
  resizeObserver?.disconnect();
  resizeObserver = null;
});
const computedValue = computed(() => ({
  ...(props.maxHeight ? {
    maxHeight: props.maxHeight
  } : {}),
  ...(props.maxWidth ? {
    maxWidth: props.maxWidth
  } : {})
}));
defineExpose({
  viewportRef,
  refresh: refresh2,
  scrollTo: arg => viewportRef.value?.scrollTo?.(arg)
});
</script>

<template>
  <div
    class="wb-scroll-area"
    :class="{ 'is-scrolling': isScrolling, 'has-overflow-y': hasOverflowY, 'has-overflow-x': hasOverflowX }"
    data-slot="scroll-area"
    v-bind="$attrs"
  >
    <div
      ref_key="viewportRef"
      ref="viewportRef"
      class="wb-scroll-area__viewport"
      :class="[`wb-scroll-area__viewport--${orientation}`, { 'is-overscroll-contain': overscrollContain, 'has-fade-top': scrollFade &amp;&amp; state4, 'has-fade-bottom': scrollFade &amp;&amp; state5, 'has-fade-left': scrollFade &amp;&amp; state6, 'has-fade-right': scrollFade &amp;&amp; state7 }]"
      :style="computedValue"
      tabindex="0"
      data-slot="scroll-area-viewport"
      @scroll="handleScroll"
    >
      <div class="wb-scroll-area__content" data-slot="scroll-area-content">
        <slot />
      </div>
    </div>
    <div
      v-if="hasOverflowY"
      class="wb-scroll-area__bar wb-scroll-area__bar--vertical"
      data-orientation="vertical"
      data-slot="scroll-area-scrollbar"
      aria-hidden="true"
    >
      <div
        class="wb-scroll-area__thumb"
        :style="{ height: `${state8}px`, transform: `translateY(${state9}px)` }"
        data-slot="scroll-area-thumb"
        @pointerdown="fn('y', $event)"
      />
    </div>
    <div
      v-if="hasOverflowX"
      class="wb-scroll-area__bar wb-scroll-area__bar--horizontal"
      data-orientation="horizontal"
      data-slot="scroll-area-scrollbar"
      aria-hidden="true"
    >
      <div
        class="wb-scroll-area__thumb"
        :style="{ width: `${state10}px`, transform: `translateX(${state11}px)` }"
        data-slot="scroll-area-thumb"
        @pointerdown="fn('x', $event)"
      />
    </div>
  </div>
</template>

<style>
.wb-scroll-area {
  min-height: 0;
  min-width: 0;
  position: relative;
  width: 100%;
}

.wb-scroll-area__viewport {
  border-radius: inherit;
  box-sizing: border-box;
  height: 100%;
  outline: none;
  scrollbar-width: none;
  width: 100%;
}

.wb-scroll-area__viewport::-webkit-scrollbar {
  display: none;
}

.wb-scroll-area__viewport:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-scroll-area__viewport--vertical {
  overflow-x: hidden;
  overflow-y: auto;
}

.wb-scroll-area__viewport--horizontal {
  overflow-x: auto;
  overflow-y: hidden;
}

.wb-scroll-area__viewport--both {
  overflow: auto;
}

.wb-scroll-area__viewport.is-overscroll-contain {
  overscroll-behavior: contain;
}

.wb-scroll-area__viewport.has-fade-top:not(.has-fade-bottom) {
  -webkit-mask-image: linear-gradient(180deg,transparent,#000 24px);
  mask-image: linear-gradient(180deg,transparent,#000 24px);
}

.wb-scroll-area__viewport.has-fade-bottom:not(.has-fade-top) {
  -webkit-mask-image: linear-gradient(0deg,transparent,#000 24px);
  mask-image: linear-gradient(0deg,transparent,#000 24px);
}

.wb-scroll-area__viewport.has-fade-top.has-fade-bottom {
  -webkit-mask-image: linear-gradient(180deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
  mask-image: linear-gradient(180deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
}

.wb-scroll-area__viewport.has-fade-left:not(.has-fade-right) {
  -webkit-mask-image: linear-gradient(90deg,transparent,#000 24px);
  mask-image: linear-gradient(90deg,transparent,#000 24px);
}

.wb-scroll-area__viewport.has-fade-right:not(.has-fade-left) {
  -webkit-mask-image: linear-gradient(270deg,transparent,#000 24px);
  mask-image: linear-gradient(270deg,transparent,#000 24px);
}

.wb-scroll-area__viewport.has-fade-left.has-fade-right {
  -webkit-mask-image: linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
  mask-image: linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
}

.wb-scroll-area__content {
  min-width: 0;
}

.wb-scroll-area__bar {
  opacity: 0;
  position: absolute;
  transition: opacity .15s var(--wb-ease-out) .3s;
  z-index: 2;
}

.wb-scroll-area.is-scrolling .wb-scroll-area__bar,
.wb-scroll-area:hover .wb-scroll-area__bar {
  opacity: 1;
  transition: opacity .1s var(--wb-ease-out) 0s;
}

.wb-scroll-area__bar--vertical {
  bottom: 4px;
  right: 4px;
  top: 4px;
  width: 6px;
}

.wb-scroll-area__bar--horizontal {
  bottom: 4px;
  height: 6px;
  left: 4px;
  right: 4px;
}

.wb-scroll-area__thumb {
  background: color-mix(in srgb,var(--wb-fg-0) 22%,transparent);
  border-radius: var(--wb-radius-pill,9999px);
  cursor: pointer;
  height: 100%;
  width: 100%;
}

.wb-scroll-area__thumb:hover {
  background: color-mix(in srgb,var(--wb-fg-0) 38%,transparent);
}

html.lite .wb-scroll-area__bar {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-scroll-area__bar {
    transition: none !important;
  }
}
</style>
