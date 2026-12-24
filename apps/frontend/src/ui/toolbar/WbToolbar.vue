<script setup lang="ts">
import { nextTick, onMounted, onUpdated, ref } from "vue";

defineOptions({
  name: 'WbToolbar',
  inheritAttrs: false
});
const props = defineProps({
  orientation: {
    default: 'horizontal'
  },
  ariaLabel: {
    default: undefined
  }
});
const rootRef = ref(null);
const state = ref(null);
function fn() {
  const value = rootRef.value;
  return value ? [...value.querySelectorAll('button, a[href], input, select, [data-toolbar-item]')].filter(item => !(item.getAttribute('disabled') !== null || item.disabled === true || item.getAttribute('aria-disabled') === 'true')) : [];
}
function fn2() {
  const value = fn();
  if (value.length) {
    if (!state.value || !value.includes(state.value)) {
      state.value = value[0];
    }
    for (const item of value) {
      const value2 = item === state.value ? '0' : '-1';
      if (item.getAttribute('tabindex') !== value2) {
        item.setAttribute('tabindex', value2);
      }
    }
  }
}
onMounted(async () => {
  await nextTick();
  fn2();
});
onUpdated(fn2);
function handleFocusin(arg) {
  const value = fn(),
    target = arg.target;
  if (target && value.includes(target)) {
    state.value = target;
    fn2();
  }
}
function handleKeydown(arg) {
  const value = fn();
  if (!value.length) return;
  const value2 = props.orientation === 'vertical',
    value3 = value2 ? 'ArrowDown' : 'ArrowRight',
    value4 = value2 ? 'ArrowUp' : 'ArrowLeft';
  let index = value.findIndex(item => item === arg.target || item === state.value);
  if (index < 0) {
    index = 0;
  }
  let value5 = -1;
  if (arg.key === value3) {
    value5 = (index + 1) % value.length;
  } else if (arg.key === value4) {
    value5 = (index - 1 + value.length) % value.length;
  } else if (arg.key === 'Home') {
    value5 = 0;
  } else if (arg.key === 'End') {
    value5 = value.length - 1;
  } else return;
  arg.preventDefault();
  arg.stopPropagation();
  const value6 = value[value5];
  if (value6) {
    state.value = value6;
    fn2();
    value6.focus();
  }
}
</script>

<template>
  <div
    ref_key="rootRef"
    ref="rootRef"
    role="toolbar"
    class="wb-toolbar"
    :class="`wb-toolbar--${orientation}`"
    :aria-orientation="orientation"
    :aria-label="ariaLabel"
    data-slot="toolbar"
    v-bind="$attrs"
    @focusin="handleFocusin"
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>

<style>
.wb-toolbar {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  position: relative;
}

.wb-toolbar--vertical {
  align-items: stretch;
  flex-direction: column;
}
</style>
