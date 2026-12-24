<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useSlots } from "vue";

const props = defineProps({
  text: {
    type: String,
    default: ''
  },
  placement: {
    type: String,
    default: 'top'
  },
  block: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
});
const slots = useSlots();
const anchor = ref(null);
const state4 = ref(false);
const state5 = ref(props.placement);
const state6 = ref({
  x: 0,
  y: 0
});
let value = null;
const computedValue = computed(() => !props.disabled && (!!props.text || !!slots.content));
const computedValue2 = computed(() => ({
  left: `${state6.value.x}px`,
  top: `${state6.value.y}px`
}));
function fn() {
  const value2 = anchor.value;
  if (!value2) return;
  const boundingClientRect = value2.getBoundingClientRect(),
    value3 = props.placement !== 'bottom',
    value4 = boundingClientRect.top > 64;
  state5.value = value3 && value4 ? 'top' : 'bottom';
  const value5 = Math.min(Math.max(boundingClientRect.left + boundingClientRect.width / 2, 150), window.innerWidth - 150);
  state6.value = {
    x: value5,
    y: state5.value === 'top' ? boundingClientRect.top - 8 : boundingClientRect.bottom + 8
  };
}
function handleFocusin() {
  if (computedValue.value) {
    clearTimeout(value);
    fn();
    state4.value = true;
    nextTick(fn);
  }
}
function handleMouseenter() {
  clearTimeout(value);
  value = setTimeout(handleFocusin, 120);
}
function handleMouseleave() {
  clearTimeout(value);
  state4.value = false;
}
onBeforeUnmount(() => clearTimeout(value));
</script>

<template>
  <span
    ref_key="anchor"
    ref="anchor"
    class="tip-anchor"
    :class="{ block: block }"
    @mouseenter="handleMouseenter"
    @mouseleave="handleMouseleave"
    @focusin="handleFocusin"
    @focusout="handleMouseleave"
  >
    <slot />
    <Teleport to="body">
      <Transition name="tip-fade">
        <div
          v-if="state4 &amp;&amp; computedValue"
          class="tip-bubble"
          :class="`tip-${state5}`"
          role="tooltip"
          :style="computedValue2"
        >
          <slot name="content">{{ text }}</slot>
        </div>
      </Transition>
    </Teleport>
  </span>
</template>

<style scoped>
.tip-anchor {
  display: inline-flex;
  min-width: 0;
}

.tip-anchor.block {
  display: flex;
}

.tip-bubble {
  background: var(--inverse-surface);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  color: var(--on-inverse);
  font-size: 13px;
  letter-spacing: 0;
  line-height: 1.55;
  max-width: 280px;
  padding: 7px 10px;
  pointer-events: none;
  position: fixed;
  white-space: pre-line;
  word-break: break-word;
  z-index: 1200;
}

.tip-top {
  transform: translate(-50%,-100%);
}

.tip-bottom {
  transform: translate(-50%);
}

.tip-fade-enter-active,
.tip-fade-leave-active {
  transition: opacity .15s var(--ease-out),margin .15s var(--ease-out);
}

.tip-fade-enter-from,
.tip-fade-leave-to {
  opacity: 0;
}

.tip-top.tip-fade-enter-from {
  margin-top: 4px;
}

.tip-bottom.tip-fade-enter-from {
  margin-top: -4px;
}

@media (prefers-reduced-motion:reduce) {
  .tip-fade-enter-active,
  .tip-fade-leave-active {
    transition: none;
  }
}
</style>
