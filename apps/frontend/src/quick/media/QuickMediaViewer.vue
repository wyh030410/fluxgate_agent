<script lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, StarIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_static } from "@/ui/thumbnail/lib/staticUrl.js";
import { mediaUrl } from "@/quick/media/lib/quickMessages.js";
import { fn_Ae } from "@/quick/media/lib/galleryActions.js";

const scale = 1;
const const_tn = 8;
const const_nn = 2;
const const_j = {
  scale: 1,
  x: 0,
  y: 0
};
function fn_J(arg) {
  return Number.isFinite(arg) ? Math.min(const_tn, Math.max(scale, arg)) : scale;
}
function fn_Pe(arg, arg2, arg3) {
  const scale2 = fn_J(arg.scale);
  if (scale2 <= scale) return {
    scale,
    x: 0,
    y: 0
  };
  const value = Math.max((arg2.width * scale2 - arg3.width) / 2, arg2.width * (scale2 - 1) / 2),
    value2 = Math.max((arg2.height * scale2 - arg3.height) / 2, arg2.height * (scale2 - 1) / 2);
  return {
    scale: scale2,
    x: Math.min(value, Math.max(-value, arg.x)) + 0,
    y: Math.min(value2, Math.max(-value2, arg.y)) + 0
  };
}
function fn_ee2(arg, arg2, arg3, arg4, arg5) {
  const scale2 = fn_J(arg2),
    value = fn_J(arg.scale),
    value2 = (arg3.x - arg.x) / value,
    value3 = (arg3.y - arg.y) / value;
  return fn_Pe({
    scale: scale2,
    x: arg3.x - value2 * scale2,
    y: arg3.y - value3 * scale2
  }, arg4, arg5);
}
function fn_on2(arg, arg2 = 0) {
  const value = arg2 === 1 ? arg * 32 : arg2 === 2 ? arg * 400 : arg,
    value2 = Math.max(-240, Math.min(240, value));
  return Math.exp(-value2 * 0.002);
}
function fn_an2(arg, arg2, arg3, arg4) {
  return arg.scale > scale + 0.01 ? {
    ...const_j
  } : fn_ee2(arg, const_nn, arg2, arg3, arg4);
}
function fn_pe2(arg, arg2, arg3, arg4, arg5) {
  return fn_Pe({
    scale: arg.scale,
    x: arg.x + arg2,
    y: arg.y + arg3
  }, arg4, arg5);
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  items: {},
  index: {}
});
const emit = defineEmits(['close', 'update:index', 'favorite']);
const {
  t
} = useI18n();
const closeBtnRef = ref(null);
const imgRef = ref(null);
const computedValue = computed(() => props.items[props.index] ?? null);
const src = computed(() => computedValue.value ? mediaUrl(computedValue.value.url) : '');
const computedValue2 = computed(() => computedValue.value ? computedValue.value.posterUrl ? mediaUrl(computedValue.value.posterUrl) : fn_static(src.value) : '');
const download = computed(() => {
  const value3 = computedValue.value;
  return value3 ? fn_Ae({
    createdAt: value3.msg.created_at,
    model: value3.msg.model,
    url: value3.url,
    kind: value3.kind
  }) : '';
});
function fn(arg) {
  const length = props.items.length;
  if (!(length <= 1)) {
    emit('update:index', (props.index + arg + length) % length);
  }
}
const state = ref({
  ...const_j
});
const isZoomed = computed(() => state.value.scale > scale + 0.001);
const isDragging = ref(false);
let value = null;
let value2 = false;
function fn2() {
  state.value = {
    ...const_j
  };
  isDragging.value = false;
  value = null;
}
function fn3(arg) {
  const value3 = imgRef.value;
  if (!value3) return null;
  const value4 = value3.offsetLeft + value3.offsetWidth / 2,
    value5 = value3.offsetTop + value3.offsetHeight / 2;
  return {
    image: {
      width: value3.offsetWidth,
      height: value3.offsetHeight
    },
    stage: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    point: arg ? {
      x: arg.clientX - value4,
      y: arg.clientY - value5
    } : {
      x: 0,
      y: 0
    }
  };
}
function fn4(arg) {
  if (computedValue.value?.kind === 'video') return;
  const value3 = fn3(arg);
  if (value3) {
    state.value = fn_ee2(state.value, state.value.scale * fn_on2(arg.deltaY, arg.deltaMode), value3.point, value3.image, value3.stage);
  }
}
function handleDblclick(arg) {
  const value3 = fn3(arg);
  if (value3) {
    state.value = fn_an2(state.value, value3.point, value3.image, value3.stage);
  }
}
function fn5(arg) {
  const value3 = fn3();
  if (value3) {
    state.value = fn_ee2(state.value, state.value.scale * arg, value3.point, value3.image, value3.stage);
  }
}
function handlePointerdown(arg) {
  arg.button !== 0 || !isZoomed.value || (value = {
    id: arg.pointerId,
    x: arg.clientX,
    y: arg.clientY,
    moved: false
  }, arg.currentTarget.setPointerCapture?.(arg.pointerId));
}
function handlePointermove(arg) {
  if (!value || arg.pointerId !== value.id) return;
  const value3 = arg.clientX - value.x,
    value4 = arg.clientY - value.y;
  if (!value.moved && Math.hypot(value3, value4) < 3) return;
  value.moved = true;
  isDragging.value = true;
  value.x = arg.clientX;
  value.y = arg.clientY;
  const value5 = fn3();
  if (value5) {
    state.value = fn_pe2(state.value, value3, value4, value5.image, value5.stage);
  }
}
function handlePointercancel(arg) {
  !value || arg.pointerId !== value.id || (value.moved && (value2 = true, setTimeout(() => {
    value2 = false;
  }, 0)), value = null, isDragging.value = false);
}
function handleClick(arg) {
  if (value2) {
    value2 = false;
    return;
  }
  if (!arg.target?.closest('[data-viewer-tool], .qmv-media')) {
    emit('close');
  }
}
function fn6(arg) {
  if (props.open) {
    if (arg.key === 'Escape') {
      arg.stopPropagation();
      emit('close');
    } else {
      if (arg.key === 'ArrowLeft') {
        fn(-1);
      } else {
        if (arg.key === 'ArrowRight') {
          fn(1);
        } else {
          if (arg.key === '+' || arg.key === '=') {
            fn5(1.5);
          } else {
            if (arg.key === '-') {
              fn5(1 / 1.5);
            } else {
              if (arg.key === '0') {
                fn2();
              }
            }
          }
        }
      }
    }
  }
}
function fn7() {
  const value3 = fn3();
  if (value3) {
    state.value = fn_pe2(state.value, 0, 0, value3.image, value3.stage);
  }
}
watch(() => props.open, arg => {
  fn2();
  if (arg) {
    nextTick(() => closeBtnRef.value?.focus());
  }
});
watch(() => computedValue.value?.id, fn2);
watch(() => [props.open, props.items.length, props.index], ([arg, arg2, arg3]) => {
  if (arg && (arg2 === 0 || arg3 >= arg2)) {
    emit('close');
  }
});
onMounted(() => {
  document.addEventListener('keydown', fn6, true);
  window.addEventListener('resize', fn7);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', fn6, true);
  window.removeEventListener('resize', fn7);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="qmv">
      <div
        v-if="open &amp;&amp; computedValue"
        class="qmv-overlay"
        :class="{ 'is-zoomed': isZoomed, 'is-dragging': isDragging }"
        role="dialog"
        aria-modal="true"
        :aria-label="t('quick.viewer.title')"
        data-testid="quick-media-viewer"
        :data-zoom="state.scale.toFixed(2)"
        @click="handleClick"
        @wheel.prevent="fn4"
      >
        <div class="qmv-top">
          <span class="qmv-readout">
            <span class="qmv-counter" data-testid="quick-viewer-counter">{{ index + 1 }} / {{ items.length }}</span>
            <span v-if="isZoomed" class="qmv-zoom" data-testid="quick-viewer-zoom">{{ t('mediaTimeline.zoomLevel', { n: Math.round(state.scale * 100) }) }}</span>
          </span>
          <div class="qmv-top-actions" data-viewer-tool="">
            <button
              type="button"
              class="qmv-btn"
              :class="{ 'is-on': computedValue.favorite }"
              :title="computedValue.favorite ? t('quick.media.unfavorite') : t('quick.media.favorite')"
              :aria-label="computedValue.favorite ? t('quick.media.unfavorite') : t('quick.media.favorite')"
              :aria-pressed="computedValue.favorite"
              data-testid="quick-viewer-favorite"
              @click="emit('favorite', computedValue.id)"
            >
              <StarIcon :size="17" :stroke-width="1.8" :fill="computedValue.favorite ? 'currentColor' : 'none'" />
            </button>
            <a
              class="qmv-btn"
              :href="src"
              :download="download"
              :title="t('quick.media.download')"
              :aria-label="t('quick.media.download')"
              data-testid="quick-viewer-download"
            >
              <DownloadIcon :size="17" :stroke-width="1.8" />
            </a>
            <button
              ref_key="closeBtnRef"
              ref="closeBtnRef"
              type="button"
              class="qmv-btn"
              :title="t('common.close')"
              :aria-label="t('common.close')"
              data-testid="quick-viewer-close"
              @click="emit('close')"
            >
              <XIcon :size="18" :stroke-width="1.8" />
            </button>
          </div>
        </div>
        <button
          v-if="items.length > 1"
          type="button"
          class="qmv-nav qmv-nav--prev"
          :title="t('quick.viewer.prev')"
          :aria-label="t('quick.viewer.prev')"
          data-viewer-tool=""
          data-testid="quick-viewer-prev"
          @click="fn(-1)"
        >
          <ChevronLeftIcon :size="22" :stroke-width="1.8" />
        </button>
        <div class="qmv-stage">
          <video
            v-if="computedValue.kind === 'video'"
            :key="`v${computedValue.id}`"
            :src="src"
            :poster="computedValue2 || undefined"
            class="qmv-media"
            controls=""
            autoplay=""
            data-testid="quick-viewer-video"
          />
          <img
            v-else
            :key="`i${computedValue.id}`"
            ref_key="imgRef"
            ref="imgRef"
            :src="src"
            :alt="computedValue.prompt"
            class="qmv-media qmv-image"
            :style="{ transform: `translate3d(${state.x}px, ${state.y}px, 0) scale(${state.scale})` }"
            draggable="false"
            data-testid="quick-viewer-image"
            @dblclick="handleDblclick"
            @pointerdown="handlePointerdown"
            @pointermove="handlePointermove"
            @pointerup="handlePointercancel"
            @pointercancel="handlePointercancel"
          >
        </div>
        <button
          v-if="items.length > 1"
          type="button"
          class="qmv-nav qmv-nav--next"
          :title="t('quick.viewer.next')"
          :aria-label="t('quick.viewer.next')"
          data-viewer-tool=""
          data-testid="quick-viewer-next"
          @click="fn(1)"
        >
          <ChevronRightIcon :size="22" :stroke-width="1.8" />
        </button>
        <p v-if="computedValue.prompt" class="qmv-caption" data-testid="quick-viewer-caption">{{ computedValue.prompt }}</p>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.qmv-overlay {
  inset: 0;
  position: fixed;
  z-index: var(--z-blocking,2000);
  -webkit-app-region: no-drag;
  background: #08080ae6;
  color: #fff;
  justify-content: center;
  overflow: hidden;
}

.qmv-overlay,
.qmv-top {
  align-items: center;
  display: flex;
}

.qmv-top {
  height: 56px;
  justify-content: space-between;
  left: 0;
  padding: 0 calc(var(--titlebar-controls-w, 0px) + 12px) 0 calc(var(--titlebar-controls-left, 0px) + 20px);
  pointer-events: none;
  position: absolute;
  right: 0;
  top: 0;
  z-index: 2;
}

.qmv-top-actions {
  pointer-events: auto;
}

.qmv-readout {
  align-items: center;
  border-radius: 13px;
  color: #ffffffb8;
  display: inline-flex;
  font: 400 14px/1 var(--font-body);
  font-variant-numeric: tabular-nums;
  gap: 10px;
  height: 26px;
  margin-left: -10px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.qmv-zoom {
  color: #fff;
}

.qmv-top-actions {
  align-items: center;
  display: flex;
  gap: 4px;
}

.qmv-btn,
.qmv-nav {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: #ffffffdb;
  cursor: pointer;
  display: inline-flex;
  justify-content: center;
  text-decoration: none;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.qmv-btn {
  border-radius: 8px;
  height: 34px;
  width: 34px;
}

.qmv-btn:hover,
.qmv-nav:hover {
  background: #ffffff24;
  color: #fff;
}

.qmv-btn.is-on {
  color: #f6c453;
}

.qmv-btn:focus-visible,
.qmv-nav:focus-visible {
  box-shadow: 0 0 0 2px #ffffffb8;
  outline: none;
}

.qmv-overlay.is-zoomed .qmv-btn,
.qmv-overlay.is-zoomed .qmv-nav,
.qmv-overlay.is-zoomed .qmv-readout {
  background: #0a0a0a8f;
}

.qmv-overlay.is-zoomed .qmv-btn:hover,
.qmv-overlay.is-zoomed .qmv-nav:hover {
  background: #0a0a0ac7;
}

.qmv-nav {
  border-radius: 50%;
  height: 44px;
  margin-top: -22px;
  position: absolute;
  top: 50%;
  width: 44px;
  z-index: 2;
}

.qmv-nav--prev {
  left: 16px;
}

.qmv-nav--next {
  right: 16px;
}

.qmv-stage {
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
  padding: 64px 76px 72px;
  width: 100%;
}

.qmv-media {
  border-radius: 8px;
  max-height: 100%;
  max-width: 100%;
  -o-object-fit: contain;
  object-fit: contain;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.qmv-image {
  cursor: zoom-in;
  touch-action: none;
  transform-origin: center center;
  transition: transform .14s var(--sh-ease);
  will-change: transform;
}

.qmv-overlay.is-zoomed .qmv-image {
  border-radius: 0;
  cursor: grab;
}

.qmv-overlay.is-dragging .qmv-image {
  cursor: grabbing;
  transition: none;
}

.qmv-caption {
  bottom: 20px;
  color: #ffffffc7;
  display: -webkit-box;
  font: 400 14px/1.6 var(--font-content);
  left: 50%;
  -webkit-line-clamp: 2;
  margin: 0;
  max-width: min(760px,calc(100vw - 160px));
  position: absolute;
  text-align: center;
  transform: translate(-50%);
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
}

.qmv-overlay.is-zoomed .qmv-caption {
  opacity: 0;
}

.qmv-enter-active,
.qmv-leave-active {
  transition: opacity .14s var(--sh-ease);
}

.qmv-enter-from,
.qmv-leave-to {
  opacity: 0;
}

@media (max-width:720px) {
  .qmv-stage {
    padding: 60px 12px 72px;
  }
  .qmv-nav--prev {
    left: 4px;
  }
  .qmv-nav--next {
    right: 4px;
  }
}

:global(html.lite .qmv-btn),
:global(html.lite .qmv-caption),
:global(html.lite .qmv-enter-active),
:global(html.lite .qmv-image),
:global(html.lite .qmv-leave-active),
:global(html.lite .qmv-nav),
:global(html.lite .qmv-readout) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .qmv-enter-active,
  .qmv-image,
  .qmv-leave-active {
    transition: none;
  }
}
</style>
