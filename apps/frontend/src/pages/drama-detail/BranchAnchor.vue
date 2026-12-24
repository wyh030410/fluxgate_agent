<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  target: {},
  flowId: {},
  inset: {
    default: 20
  }
});
const el = ref(null);
const state = ref(0);
const state2 = ref(false);
let count = 0;
function fn() {
  if (props.target === null || props.target === undefined || props.target === '') return null;
  const value = String(props.target),
    value2 = `[data-flow-id="${typeof CSS < 'u' && CSS.escape ? CSS.escape(value) : value}"]`;
  let parentElement = el.value?.parentElement || null;
  for (; parentElement;) {
    const element = parentElement.querySelector(value2);
    if (element) return element;
    parentElement = parentElement.parentElement;
  }
  return null;
}
function fn2(arg, arg2) {
  let parentElement = arg.parentElement;
  for (; parentElement && parentElement !== document.body;) {
    const value = getComputedStyle(parentElement);
    if (/(auto|scroll|hidden)/.test(value.overflowX) && parentElement.scrollWidth > parentElement.clientWidth + 1) {
      const boundingClientRect = parentElement.getBoundingClientRect();
      if (arg2 < boundingClientRect.left + 4 || arg2 > boundingClientRect.right - 4) return true;
    }
    parentElement = parentElement.parentElement;
  }
  return false;
}
function fn3() {
  count = requestAnimationFrame(fn3);
  const value = el.value,
    offsetParent = value?.offsetParent;
  if (!value || !offsetParent) return;
  const value2 = fn();
  if (!value2) {
    if (state2.value) {
      state2.value = false;
    }
    return;
  }
  const boundingClientRect = value2.getBoundingClientRect();
  if (!boundingClientRect.width && !boundingClientRect.height) {
    if (state2.value) {
      state2.value = false;
    }
    return;
  }
  const boundingClientRect2 = offsetParent.getBoundingClientRect(),
    value3 = boundingClientRect.left + boundingClientRect.width / 2,
    value4 = value3 - boundingClientRect2.left - offsetParent.clientLeft,
    value5 = Math.max(props.inset, offsetParent.clientWidth - props.inset),
    value6 = Math.round(Math.min(value5, Math.max(props.inset, value4))),
    value7 = !fn2(value2, value3);
  if (value6 !== state.value) {
    state.value = value6;
  }
  if (value7 !== state2.value) {
    state2.value = value7;
  }
}
onMounted(() => {
  if (typeof requestAnimationFrame < 'u') {
    count = requestAnimationFrame(fn3);
  }
});
onBeforeUnmount(() => {
  if (count && typeof cancelAnimationFrame < 'u') {
    cancelAnimationFrame(count);
  }
});
watch(() => props.target, () => {});
</script>

<template>
  <span
    ref_key="el"
    ref="el"
    class="branch-anchor"
    :class="{ 'is-hidden': !state2 }"
    :data-flow-id="state2 ? flowId : undefined"
    :style="{ left: `${state}px` }"
    aria-hidden="true"
  />
</template>

<style scoped>
.branch-anchor {
  background: var(--surface-raised);
  border: 2px solid var(--brand);
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--brand-glow);
  height: 10px;
  margin: -5px 0 0 -5px;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: opacity .18s var(--ease-out);
  width: 10px;
  z-index: 2;
}

.branch-anchor.is-hidden {
  opacity: 0;
}
</style>
