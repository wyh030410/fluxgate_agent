<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";

const const_N = 48;

const props = defineProps({
  text: {},
  streaming: {
    type: Boolean,
    default: false
  },
  placeholder: {
    default: ''
  },
  maxHeight: {
    default: ''
  },
  compact: {
    type: Boolean,
    default: false
  }
});
const {
  t
} = useI18n();
const scrollEl = ref(null);
const text2 = ref(props.text || '');
const state = ref(false);
let value = null;
let value2 = false;
function fn(arg) {
  return arg.scrollHeight - arg.scrollTop - arg.clientHeight < const_N;
}
function fn2() {
  const value3 = scrollEl.value;
  if (value3) {
    value2 = true;
    value3.scrollTop = value3.scrollHeight;
    requestAnimationFrame(() => {
      value2 = false;
    });
  }
}
function handleScroll() {
  if (value2) return;
  const value3 = scrollEl.value;
  if (value3) {
    state.value = !fn(value3);
  }
}
function handleClick() {
  state.value = false;
  fn2();
}
function fn3(value3) {
  if (value !== null && typeof cancelAnimationFrame == 'function') {
    cancelAnimationFrame(value);
    value = null;
  }
  text2.value = value3;
  if (props.streaming && !state.value) {
    nextTick(() => fn2());
  }
}
watch(() => props.text, arg => {
  if (!props.streaming || typeof requestAnimationFrame != 'function') {
    fn3(arg || '');
    return;
  }
  if (value === null) {
    value = requestAnimationFrame(() => {
      value = null;
      text2.value = props.text || '';
      if (!state.value) {
        nextTick(() => fn2());
      }
    });
  }
});
watch(() => props.streaming, arg => {
  state.value = false;
  fn3(props.text || '');
});
onBeforeUnmount(() => {
  if (value !== null && typeof cancelAnimationFrame == 'function') {
    cancelAnimationFrame(value);
    value = null;
  }
});
</script>

<template>
  <div class="st-wrap" :class="{ 'is-streaming': streaming, 'is-compact': compact }">
    <div
      ref_key="scrollEl"
      ref="scrollEl"
      class="st-scroll sh-scroll"
      :style="maxHeight ? { maxHeight: maxHeight } : undefined"
      @scroll="handleScroll"
    >
      <div class="st-content" :class="{ 'is-placeholder': !text2 &amp;&amp; !!placeholder }">
        <template v-if="text2">{{ text2 }}</template>
        <span v-else-if="placeholder" class="st-placeholder">{{ placeholder }}</span>
        <span v-if="streaming" class="st-cursor sh-no-lite-anim" aria-hidden="true" />
      </div>
    </div>
    <button
      v-if="streaming &amp;&amp; state"
      type="button"
      class="st-jump-btn sh-btn sh-btn-secondary sh-btn-sm sh-btn-pill"
      @click="handleClick"
    >{{ t('streaming.jumpToBottom') }}</button>
  </div>
</template>

<style scoped>
.st-wrap {
  min-width: 0;
  position: relative;
  width: 100%;
}

.st-scroll {
  overflow-x: hidden;
  overflow-y: auto;
  width: 100%;
}

.st-content {
  color: var(--text-0);
  font: 400 14px/1.75 var(--font-content);
  letter-spacing: 0;
  min-height: 54px;
  white-space: pre-wrap;
  word-break: break-word;
}

.st-wrap.is-compact .st-content {
  font-size: 13.5px;
  line-height: 1.65;
}

.st-placeholder {
  color: var(--text-3);
  font-family: var(--font-body);
  font-size: var(--sh-font-sub);
}

.st-cursor {
  animation: st-caret-blink 1s steps(2,start) infinite;
  background: var(--text-0);
  display: inline-block;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  width: 2px;
}

@keyframes st-caret-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  to {
    opacity: 0;
  }
}

:global(html.lite) {
  animation: none !important;
  opacity: .7;
}

@media (prefers-reduced-motion:reduce) {
  .st-cursor {
    animation: none !important;
    opacity: .7;
  }
}

.st-jump-btn {
  background: var(--sh-bg-float);
  border-color: var(--border-strong);
  bottom: var(--sp-2);
  position: absolute;
  right: var(--sp-2);
}
</style>
