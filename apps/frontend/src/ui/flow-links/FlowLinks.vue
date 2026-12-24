<script lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

const const_N = {
  top: {
    x: 0,
    y: -1
  },
  bottom: {
    x: 0,
    y: 1
  },
  left: {
    x: -1,
    y: 0
  },
  right: {
    x: 1,
    y: 0
  }
};
function fn_T(arg, arg2, arg3 = 0.5) {
  const value = Math.min(1, Math.max(0, arg3));
  switch (arg2) {
    case 'top':
      return {
        x: arg.x + arg.w * value,
        y: arg.y
      };
    case 'bottom':
      return {
        x: arg.x + arg.w * value,
        y: arg.y + arg.h
      };
    case 'left':
      return {
        x: arg.x,
        y: arg.y + arg.h * value
      };
    default:
      return {
        x: arg.x + arg.w,
        y: arg.y + arg.h * value
      };
  }
}
function fn_X(arg, arg2, arg3) {
  const value = arg2.y >= arg.y + arg.h - 1,
    value2 = arg2.y + arg2.h <= arg.y + 1,
    value3 = arg2.x >= arg.x + arg.w - 1,
    value4 = arg2.x + arg2.w <= arg.x + 1;
  return arg3 === 'vertical' ? value ? ['bottom', 'top'] : value2 ? ['top', 'bottom'] : arg2.x >= arg.x ? ['right', 'left'] : ['left', 'right'] : value3 ? ['right', 'left'] : value4 ? ['left', 'right'] : arg2.y >= arg.y ? ['bottom', 'top'] : ['top', 'bottom'];
}
function fn_Y(arg, arg2, arg3, arg4, arg5 = {}) {
  const gap = arg5.gap ?? 2,
    curvature = arg5.curvature ?? 0.5,
    minReach = arg5.minReach ?? 16,
    maxReach = arg5.maxReach ?? 140,
    value = const_N[arg2],
    value2 = const_N[arg4],
    value3 = {
      x: arg3.x + value2.x * gap,
      y: arg3.y + value2.y * gap
    },
    value4 = Math.abs((value3.x - arg.x) * value.x + (value3.y - arg.y) * value.y),
    value5 = Math.abs((value3.x - arg.x) * value2.x + (value3.y - arg.y) * value2.y),
    fn = arg6 => Math.min(maxReach, Math.max(minReach, arg6 * curvature)),
    value6 = {
      x: arg.x + value.x * fn(value4),
      y: arg.y + value.y * fn(value4)
    },
    value7 = {
      x: value3.x + value2.x * fn(value5),
      y: value3.y + value2.y * fn(value5)
    },
    fn2 = arg6 => Math.round(arg6 * 10) / 10;
  return `M${fn2(arg.x)} ${fn2(arg.y)} C${fn2(value6.x)} ${fn2(value6.y)} ${fn2(value7.x)} ${fn2(value7.y)} ${fn2(value3.x)} ${fn2(value3.y)}`;
}
function fn_j(arg, arg2, arg3, arg4, arg5) {
  const [value, value2] = fn_X(arg, arg2, arg3),
    from = arg4?.from ?? value,
    to = arg4?.to ?? value2;
  return fn_Y(fn_T(arg, from, arg4?.fromAt), from, fn_T(arg2, to, arg4?.toAt), to, arg5);
}
</script>

<script setup lang="ts">
const list = ['brand', 'muted', 'done', 'setup', 'rising', 'turn', 'climax', 'resolution', 'character', 'scene', 'prop'];
const props = defineProps({
  links: {},
  direction: {
    default: 'vertical'
  },
  arrow: {
    type: Boolean,
    default: true
  },
  animate: {
    type: Boolean,
    default: true
  },
  curvature: {
    default: 0.5
  },
  gap: {
    default: 2
  }
});
const value = `flow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const svgEl = ref(null);
const state = ref([]);
let parentElement = null;
let count = 0;
let resizeObserver = null;
let mutationObserver = null;
let set = new Set();
function fn(arg) {
  if (!parentElement) return null;
  const value2 = `[data-flow-id="${typeof CSS < 'u' && CSS.escape ? CSS.escape(String(arg)) : String(arg)}"]`;
  return parentElement.querySelector(value2);
}
function fn2() {
  count = 0;
  const value2 = svgEl.value;
  if (!value2 || !parentElement) return;
  const boundingClientRect = value2.getBoundingClientRect(),
    value3 = [],
    set2 = new Set();
  for (const link of props.links) {
    const value4 = fn(link.from),
      value5 = fn(link.to);
    if (!value4 || !value5) continue;
    set2.add(value4);
    set2.add(value5);
    const boundingClientRect2 = value4.getBoundingClientRect(),
      boundingClientRect3 = value5.getBoundingClientRect();
    if (!boundingClientRect2.width && !boundingClientRect2.height || !boundingClientRect3.width && !boundingClientRect3.height) continue;
    const value6 = fn_j({
      x: boundingClientRect2.left - boundingClientRect.left,
      y: boundingClientRect2.top - boundingClientRect.top,
      w: boundingClientRect2.width,
      h: boundingClientRect2.height
    }, {
      x: boundingClientRect3.left - boundingClientRect.left,
      y: boundingClientRect3.top - boundingClientRect.top,
      w: boundingClientRect3.width,
      h: boundingClientRect3.height
    }, props.direction, {
      from: link.fromSide,
      to: link.toSide,
      fromAt: link.fromAt,
      toAt: link.toAt
    }, {
      gap: props.gap,
      curvature: props.curvature
    });
    value3.push({
      key: `${link.from}->${link.to}`,
      d: value6,
      tone: link.tone || 'brand',
      active: !!link.active,
      dashed: !!link.dashed,
      faint: !!link.faint,
      noArrow: !!link.noArrow
    });
  }
  if (resizeObserver) {
    for (const item of set) {
      if (!set2.has(item)) {
        resizeObserver.unobserve(item);
      }
    }
    for (const item of set2) {
      if (!set.has(item)) {
        resizeObserver.observe(item);
      }
    }
    set = set2;
  }
  value3.length === state.value.length && value3.every((item, index) => {
    const value4 = state.value[index];
    return value4 && value4.key === item.key && value4.d === item.d && value4.tone === item.tone && value4.active === item.active && value4.dashed === item.dashed && value4.faint === item.faint && value4.noArrow === item.noArrow;
  }) || (state.value = value3);
}
function refresh() {
  count || typeof requestAnimationFrame > 'u' || (count = requestAnimationFrame(fn2));
}
let count2 = 0;
function fn3(arg = 320) {
  if (typeof performance > 'u' || typeof requestAnimationFrame > 'u') return;
  const value2 = performance.now() + arg,
    value3 = count2 > performance.now();
  if (count2 = Math.max(count2, value2), value3) return;
  const fn7 = () => {
    fn2();
    if (performance.now() < count2) {
      requestAnimationFrame(fn7);
    }
  };
  requestAnimationFrame(fn7);
}
function fn4(arg) {
  const value2 = svgEl.value;
  value2 && arg.every(item => value2.contains(item.target)) || (refresh(), fn3());
}
const fn5 = () => refresh();
const fn6 = () => {
  refresh();
  fn3(120);
};
onMounted(() => {
  parentElement = svgEl.value?.parentElement || null;
  if (parentElement) {
    if (typeof ResizeObserver < 'u') {
      resizeObserver = new ResizeObserver(() => refresh());
      resizeObserver.observe(parentElement);
    }
    if (typeof MutationObserver < 'u') {
      mutationObserver = new MutationObserver(fn4);
      mutationObserver.observe(parentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'data-flow-id', 'hidden']
      });
    }
    parentElement.addEventListener('scroll', fn5, {
      capture: true,
      passive: true
    });
    parentElement.addEventListener('transitionrun', fn6, true);
    parentElement.addEventListener('transitionend', fn6, true);
    parentElement.addEventListener('animationend', fn6, true);
    window.addEventListener('resize', fn5, {
      passive: true
    });
    nextTick(() => {
      fn2();
      fn3(400);
    });
  }
});
onBeforeUnmount(() => {
  if (count && typeof cancelAnimationFrame < 'u') {
    cancelAnimationFrame(count);
  }
  count2 = 0;
  resizeObserver?.disconnect();
  mutationObserver?.disconnect();
  if (parentElement) {
    parentElement.removeEventListener('scroll', fn5, true);
    parentElement.removeEventListener('transitionrun', fn6, true);
    parentElement.removeEventListener('transitionend', fn6, true);
    parentElement.removeEventListener('animationend', fn6, true);
  }
  if (typeof window < 'u') {
    window.removeEventListener('resize', fn5);
  }
});
watch(() => [props.links, props.direction, props.curvature, props.gap], () => nextTick(() => {
  fn2();
  fn3();
}), {
  deep: true
});
defineExpose({
  refresh
});
</script>

<template>
  <svg ref_key="svgEl" ref="svgEl" class="flow-links" width="1" height="1" aria-hidden="true" focusable="false">
    <defs>
      <marker
        v-for="item in list"
        :id="`${value}-${item}`"
        :key="item"
        viewBox="0 0 12 12"
        refX="10"
        refY="6"
        markerWidth="10"
        markerHeight="10"
        markerUnits="userSpaceOnUse"
        orient="auto"
      >
        <path d="M1 1.5 L10.5 6 L1 10.5 Q3.5 6 1 1.5 Z" class="flow-arrow" :class="`tone-${item}`" />
      </marker>
    </defs>
    <g
      v-for="item in state"
      :key="item.key"
      :class="['flow-link', `tone-${item.tone}`, { 'is-active': item.active, 'is-dashed': item.dashed, 'is-faint': item.faint, 'no-draw': !animate }]"
    >
      <path
        class="flow-path"
        :d="item.d"
        :pathLength="item.dashed ? undefined : 1"
        :marker-end="arrow &amp;&amp; !item.noArrow ? `url(#${value}-${item.tone})` : undefined"
      />
      <path v-if="item.active" class="flow-run" :d="item.d" />
    </g>
  </svg>
</template>

<style scoped>
.flow-links {
  height: 1px;
  left: 0;
  overflow: visible;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 1px;
  z-index: 0;
}

.flow-link {
  --flow-color: var(--flow);
}

.flow-link.tone-muted {
  --flow-color: var(--flow-muted);
}

.flow-link.tone-done {
  --flow-color: var(--state-done);
}

.flow-link.tone-setup {
  --flow-color: var(--phase-setup);
}

.flow-link.tone-rising {
  --flow-color: var(--phase-rising);
}

.flow-link.tone-turn {
  --flow-color: var(--phase-turn);
}

.flow-link.tone-climax {
  --flow-color: var(--phase-climax);
}

.flow-link.tone-resolution {
  --flow-color: var(--phase-resolution);
}

.flow-link.tone-character {
  --flow-color: var(--kind-character);
}

.flow-link.tone-scene {
  --flow-color: var(--kind-scene);
}

.flow-link.tone-prop {
  --flow-color: var(--kind-prop);
}

.flow-arrow {
  fill: var(--flow);
  stroke: none;
}

.flow-arrow.tone-muted {
  fill: var(--flow-muted);
}

.flow-arrow.tone-done {
  fill: var(--state-done);
}

.flow-arrow.tone-setup {
  fill: var(--phase-setup);
}

.flow-arrow.tone-rising {
  fill: var(--phase-rising);
}

.flow-arrow.tone-turn {
  fill: var(--phase-turn);
}

.flow-arrow.tone-climax {
  fill: var(--phase-climax);
}

.flow-arrow.tone-resolution {
  fill: var(--phase-resolution);
}

.flow-arrow.tone-character {
  fill: var(--kind-character);
}

.flow-arrow.tone-scene {
  fill: var(--kind-scene);
}

.flow-arrow.tone-prop {
  fill: var(--kind-prop);
}

.flow-path {
  animation: flow-draw .55s var(--ease-out) forwards;
  fill: none;
  opacity: .9;
  stroke: var(--flow-color);
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  stroke-linecap: round;
  stroke-width: 2;
  transition: stroke-width .2s var(--ease-out),opacity .2s var(--ease-out),d .24s var(--ease-out);
}

.flow-link.is-dashed .flow-path,
.flow-link.no-draw .flow-path {
  animation: none;
  stroke-dashoffset: 0;
}

.flow-link.is-dashed .flow-path {
  opacity: .6;
  stroke-dasharray: 5 5;
}

.flow-link.is-faint .flow-path {
  opacity: .38;
}

.flow-link.is-active .flow-path {
  opacity: 1;
  stroke-width: 2.5;
}

.flow-run {
  animation: flow-run 1.1s linear infinite;
  fill: none;
  opacity: .75;
  stroke: var(--surface-base);
  stroke-dasharray: 2 14;
  stroke-linecap: round;
  stroke-width: 2.2;
}

@keyframes flow-draw {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes flow-run {
  to {
    stroke-dashoffset: -16;
  }
}

@media (prefers-reduced-motion:reduce) {
  .flow-path {
    animation: none;
    transition: none;
  }
  .flow-link.is-dashed .flow-path,
  .flow-path {
    stroke-dashoffset: 0;
  }
  .flow-run {
    animation: none;
    opacity: 0;
  }
}
</style>
