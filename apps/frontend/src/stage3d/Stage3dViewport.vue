<script setup lang="ts">
import { ScanIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { lite } from "@/shared/lib/theme.js";
import { const_Ut } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { activeCamera, fn_mo } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { fn_Fe, fn_Ho, fn_Io2, fn_Wo2, fn_Xo2, fn_Yo, fn_jo, fn_qn as fn_qn2, patchCamera, toScenePoint } from "@/quick/asset-picker/lib/stage3dCamera.js";
import { fn_Nl } from "@/stage3d/lib/stageRenderer.js";
import { fn_oS } from "@/stage3d/lib/stageScene.js";

const const_gS2 = 4;

const props = defineProps({
  stage: {},
  selection: {},
  mode: {},
  aspect: {}
});
const emit = defineEmits(['update:mode', 'select', 'edit', 'settle', 'renderer']);
const {
  t
} = useI18n();
const wrapRef = ref(null);
const canvasRef = ref(null);
const state = ref(null);
const state2 = ref(null);
const isDragging = ref(false);
let value = null;
let count = 0;
let resizeObserver = null;
let mutationObserver = null;
let value2 = null;
function fn(arg, arg2) {
  const value4 = getComputedStyle(document.documentElement).getPropertyValue(arg).trim();
  return /^#[0-9a-f]{6}$/i.test(value4) ? value4 : arg2;
}
function theme() {
  if (value2 === null) {
    const sky = fn('--bg-2', '#f5f5f5'),
      ground = fn('--bg-3', '#ebebeb');
    value2 = {
      sky,
      ground,
      grid: fn_Nl(ground),
      accent: fn('--border-focus', '#171717')
    };
  }
  return value2;
}
function fn2() {
  count !== 0 || value === null || (count = requestAnimationFrame(() => {
    if (count = 0, value === null) return;
    value.render();
    const value4 = value.rendererKind();
    if (value4 !== null && value4 !== state.value) {
      state.value = value4;
      emit('renderer', value4);
    }
  }));
}
function fn3() {
  const value4 = wrapRef.value;
  if (!value4 || value === null) return;
  const boundingClientRect = value4.getBoundingClientRect();
  value.setSize(boundingClientRect.width, boundingClientRect.height);
  state2.value = value.frame();
  fn2();
}
function handleClick() {
  value?.resetFreeView();
  fn2();
}
onMounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    value = fn_oS({
      canvas,
      theme,
      lite: () => lite.value,
      nameOf: (arg, arg2) => t(arg === 'camera' ? 'stage3d.cameraN' : 'stage3d.actorN', {
        n: arg2
      })
    });
    value.setStage(props.stage);
    value.setSelection(props.selection);
    value.setMode(props.mode);
    value.setAspect(props.aspect);
    fn3();
    resizeObserver = new ResizeObserver(fn3);
    if (wrapRef.value) {
      resizeObserver.observe(wrapRef.value);
    }
    mutationObserver = new MutationObserver(() => {
      value2 = null;
      fn2();
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class']
    });
    wrapRef.value?.addEventListener('wheel', fn6, {
      passive: false
    });
  }
});
onBeforeUnmount(() => {
  if (count !== 0) {
    cancelAnimationFrame(count);
  }
  count = 0;
  resizeObserver?.disconnect();
  mutationObserver?.disconnect();
  wrapRef.value?.removeEventListener('wheel', fn6);
  value?.dispose();
  value = null;
});
watch(() => props.stage, arg => {
  value?.setStage(arg);
  fn2();
});
watch(() => props.selection, arg => {
  value?.setSelection(arg);
  fn2();
});
watch(() => props.mode, arg => {
  value?.setMode(arg);
  fn2();
});
watch(() => props.aspect, arg => {
  value?.setAspect(arg);
  state2.value = value?.frame() ?? null;
  fn2();
});
watch(lite, () => fn2());
let value3 = null;
function fn4(arg) {
  const boundingClientRect = wrapRef.value.getBoundingClientRect();
  return {
    x: arg.clientX - boundingClientRect.left,
    y: arg.clientY - boundingClientRect.top
  };
}
function fn5(arg, arg2) {
  if (arg2.kind === 'actor') {
    const value5 = arg.actors.find(actor => actor.id === arg2.id);
    if (!value5) return null;
    const value6 = fn_mo(arg, value5);
    return {
      origin: [value6.offset[0], value6.offset[2]],
      planeY: value6.offset[1] + const_Ut
    };
  }
  if (arg2.kind === 'prop') {
    const value5 = (arg.props ?? []).find(prop => prop.id === arg2.id);
    return value5 ? {
      origin: toScenePoint(arg, value5.x, value5.z),
      planeY: value5.y
    } : null;
  }
  const value4 = arg.cameras.find(camera => camera.id === arg2.id);
  return value4 ? {
    origin: [value4.x, value4.z],
    planeY: value4.y
  } : null;
}
function handlePointerdown(arg) {
  if (value === null || value3 !== null || arg.button !== 0 && arg.button !== 2) return;
  const {
      x: startX,
      y: startY
    } = fn4(arg),
    value4 = arg.button === 2 || arg.shiftKey,
    item = value4 ? null : value.pick(startX, startY),
    value5 = {
      pointerId: arg.pointerId,
      startX,
      startY,
      lastX: startX,
      lastY: startY,
      moved: false
    };
  if (item !== null) {
    emit('select', item);
    const value6 = fn5(props.stage, item),
      grab = value6 ? value.pointOnPlane(startX, startY, value6.planeY) : null;
    value3 = value6 && grab ? {
      ...value5,
      kind: 'move',
      item,
      planeY: value6.planeY,
      grab,
      origin: value6.origin,
      empty: false
    } : {
      ...value5,
      kind: 'orbit',
      empty: false
    };
  } else {
    value3 = {
      ...value5,
      kind: value4 ? 'pan' : 'orbit',
      empty: !value4
    };
  }
  arg.currentTarget.setPointerCapture(arg.pointerId);
}
function handlePointermove(arg) {
  const value4 = value3;
  if (value4 === null || value === null || arg.pointerId !== value4.pointerId) return;
  const {
    x: lastX,
    y: lastY
  } = fn4(arg);
  if (!value4.moved && Math.hypot(lastX - value4.startX, lastY - value4.startY) < const_gS2) return;
  value4.moved = true;
  isDragging.value = true;
  const value5 = lastX - value4.lastX,
    value6 = lastY - value4.lastY;
  if (value4.lastX = lastX, value4.lastY = lastY, value4.kind === 'move' && value4.item && value4.grab && value4.origin && value4.planeY !== undefined) {
    const value8 = value.pointOnPlane(lastX, lastY, value4.planeY);
    if (value8 === null) return;
    const value9 = value4.origin[0] + (value8[0] - value4.grab[0]),
      value10 = value4.origin[1] + (value8[2] - value4.grab[2]),
      value11 = `drag:${value4.item.kind}:${value4.item.id}`;
    if (value4.item.kind === 'camera') {
      emit('edit', patchCamera(props.stage, value4.item.id, {
        x: Math.round(value9 * 100) / 100,
        z: Math.round(value10 * 100) / 100
      }), value11);
      return;
    }
    const [value12, value13] = fn_Ho(props.stage, value9, value10),
      value14 = {
        x: fn_Wo2(value12),
        z: fn_Wo2(value13)
      };
    emit('edit', value4.item.kind === 'actor' ? fn_qn2(props.stage, value4.item.id, value14) : fn_Io2(props.stage, value4.item.id, value14), value11);
    return;
  }
  if (props.mode === 'free') {
    if (value4.kind === 'pan') {
      value.pan(value5, value6);
    } else {
      value.orbit(-value5 * 0.4, value6 * 0.3);
    }
    fn2();
    return;
  }
  const value7 = activeCamera(props.stage);
  if (value4.kind === 'pan') {
    const value8 = value.view(),
      {
        right,
        up
      } = fn_Fe(value8),
      value9 = Math.hypot(value7.x - value7.targetX, value7.y - value7.targetY, value7.z - value7.targetZ) / value8.focal,
      value10 = -value5 * value9,
      value11 = value6 * value9;
    emit('edit', patchCamera(props.stage, value7.id, fn_Xo2(value7, right[0] * value10 + up[0] * value11, right[1] * value10 + up[1] * value11, right[2] * value10 + up[2] * value11)), `cam-pan:${value7.id}`);
  } else {
    emit('edit', patchCamera(props.stage, value7.id, fn_jo(value7, -value5 * 0.3, value6 * 0.25)), `cam-orbit:${value7.id}`);
  }
}
function handlePointercancel(arg) {
  const value4 = value3;
  if (!(value4 === null || arg.pointerId !== value4.pointerId)) {
    value3 = null;
    isDragging.value = false;
    try {
      arg.currentTarget.releasePointerCapture(arg.pointerId);
    } catch {}
    if (!value4.moved && value4.empty) {
      emit('select', null);
    }
    if (value4.moved) {
      emit('settle');
    }
  }
}
function fn6(arg) {
  if (value === null) return;
  arg.preventDefault();
  const value4 = Math.exp(-arg.deltaY * 0.0012);
  if (props.mode === 'free') {
    value.zoom(value4);
    fn2();
    return;
  }
  const value5 = activeCamera(props.stage);
  emit('edit', patchCamera(props.stage, value5.id, fn_Yo(value5, value4)), `cam-dolly:${value5.id}`);
}
</script>

<template>
  <div
    ref_key="wrapRef"
    ref="wrapRef"
    class="s3d-viewport"
    :class="{ 'is-dragging': isDragging }"
    :data-mode="mode"
    :data-renderer="state ?? ''"
    data-testid="stage3d-viewport"
    @pointerdown="handlePointerdown"
    @pointermove="handlePointermove"
    @pointerup="handlePointercancel"
    @pointercancel="handlePointercancel"
    @contextmenu.prevent
  >
    <canvas ref_key="canvasRef" ref="canvasRef" class="s3d-canvas" data-testid="stage3d-canvas" />
    <div
      v-if="mode === 'camera' &amp;&amp; state2"
      class="s3d-frame"
      :style="{ left: `${state2.x}px`, top: `${state2.y}px`, width: `${state2.width}px`, height: `${state2.height}px` }"
      data-testid="stage3d-frame"
    />
    <div class="s3d-view-bar" @pointerdown.stop>
      <div class="s3d-seg" role="radiogroup" :aria-label="t('stage3d.cameraView')">
        <button
          type="button"
          role="radio"
          class="s3d-seg-btn"
          :class="{ 'is-active': mode === 'free' }"
          :aria-checked="mode === 'free'"
          data-testid="stage3d-view-free"
          @click="emit('update:mode', 'free')"
        >{{ t('stage3d.freeView') }}</button>
        <button
          type="button"
          role="radio"
          class="s3d-seg-btn"
          :class="{ 'is-active': mode === 'camera' }"
          :aria-checked="mode === 'camera'"
          data-testid="stage3d-view-camera"
          @click="emit('update:mode', 'camera')"
        >{{ t('stage3d.cameraView') }}</button>
      </div>
      <button
        v-if="mode === 'free'"
        type="button"
        class="sh-icon-btn s3d-view-reset"
        :title="t('stage3d.resetView')"
        :aria-label="t('stage3d.resetView')"
        data-testid="stage3d-view-reset"
        @click="handleClick"
      >
        <ScanIcon :size="16" :stroke-width="1.75" />
      </button>
    </div>
    <span v-if="state === '2d'" class="s3d-view-note" data-testid="stage3d-2d-note">{{ t('stage3d.preview2d') }}</span>
  </div>
</template>

<style>
.s3d-viewport {
  background: var(--bg-2);
  cursor: grab;
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  position: relative;
  touch-action: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.s3d-viewport.is-dragging {
  cursor: grabbing;
}

.s3d-canvas {
  display: block;
  height: 100%;
  inset: 0;
  position: absolute;
  width: 100%;
}

.s3d-frame {
  border: 1px solid var(--border-focus);
  box-sizing: border-box;
  outline: 4000px solid var(--scrim);
  pointer-events: none;
  position: absolute;
}

.s3d-view-bar {
  align-items: center;
  cursor: default;
  display: flex;
  gap: var(--sp-2);
  left: var(--sp-3);
  position: absolute;
  top: var(--sp-3);
}

.s3d-view-reset {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
}

.s3d-view-reset:hover:not(:disabled) {
  background: var(--bg-2);
}

.s3d-view-note {
  bottom: var(--sp-3);
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  left: var(--sp-3);
  pointer-events: none;
  position: absolute;
}

.s3d-seg {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: inline-flex;
  gap: 2px;
  padding: 2px;
}

.s3d-seg-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  height: 26px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.s3d-seg-btn:hover {
  color: var(--text-0);
}

.s3d-seg-btn.is-active {
  background: var(--bg-active);
  color: var(--text-0);
}

.s3d-seg-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.s3d-inspector .s3d-seg {
  display: flex;
}

.s3d-inspector .s3d-seg-btn {
  flex: 1;
}
</style>
