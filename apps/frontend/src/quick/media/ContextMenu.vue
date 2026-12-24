<script lang="ts">
import { nextTick, onBeforeUnmount, reactive, ref, watch } from "vue";

function fn_Qe(arg, arg2, arg3, arg4 = 8) {
  const fn = (arg5, arg6) => Math.max(arg4, Math.min(arg5, Math.max(arg4, arg6))),
    value = arg.x + arg2.width + arg4 > arg3.width ? arg.x - arg2.width : arg.x,
    value2 = arg.y + arg2.height + arg4 > arg3.height ? arg.y - arg2.height : arg.y;
  return {
    left: fn(value, arg3.width - arg2.width - arg4),
    top: fn(value2, arg3.height - arg2.height - arg4)
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  x: {},
  y: {},
  items: {},
  label: {
    default: ''
  }
});
const emit = defineEmits(['select', 'close']);
const menuRef = ref(null);
const state = reactive({
  left: 0,
  top: 0
});
const state2 = ref(false);
let value = null;
let value2 = false;
function fn() {
  const value3 = menuRef.value;
  if (!value3) return;
  const value4 = fn_Qe({
    x: props.x,
    y: props.y
  }, {
    width: value3.offsetWidth,
    height: value3.offsetHeight
  }, {
    width: window.innerWidth,
    height: window.innerHeight
  });
  state.left = value4.left;
  state.top = value4.top;
  state2.value = true;
}
function fn2() {
  return Array.from(menuRef.value?.querySelectorAll('.sh-row') ?? []);
}
function fn3(arg) {
  emit('select', arg);
  emit('close');
}
function handleKeydown(arg) {
  const value3 = fn2();
  if (value3.length === 0) return;
  const value4 = value3.indexOf(document.activeElement);
  let value5 = -1;
  if (arg.key === 'ArrowDown') {
    value5 = value4 < 0 ? 0 : (value4 + 1) % value3.length;
  } else if (arg.key === 'ArrowUp') {
    value5 = value4 < 0 ? value3.length - 1 : (value4 - 1 + value3.length) % value3.length;
  } else if (arg.key === 'Home') {
    value5 = 0;
  } else if (arg.key === 'End') {
    value5 = value3.length - 1;
  } else if (arg.key === 'Tab') {
    arg.preventDefault();
    emit('close');
    return;
  }
  if (!(value5 < 0)) {
    arg.preventDefault();
    value3[value5].focus();
  }
}
function fn4(arg) {
  if (!menuRef.value?.contains(arg.target)) {
    emit('close');
  }
}
function fn5(arg) {
  if (arg.key === 'Escape') {
    arg.stopPropagation();
    arg.preventDefault();
    emit('close');
  }
}
function fn6() {
  emit('close');
}
function fn7(arg) {
  if (!menuRef.value?.contains(arg.target)) {
    emit('close');
  }
}
function fn8() {
  if (!value2) {
    value2 = true;
    document.addEventListener('pointerdown', fn4, true);
    document.addEventListener('keydown', fn5, true);
    document.addEventListener('scroll', fn7, true);
    document.addEventListener('wheel', fn7, {
      capture: true,
      passive: true
    });
    window.addEventListener('resize', fn6);
    window.addEventListener('blur', fn6);
  }
}
function fn9() {
  if (value2) {
    value2 = false;
    document.removeEventListener('pointerdown', fn4, true);
    document.removeEventListener('keydown', fn5, true);
    document.removeEventListener('scroll', fn7, true);
    document.removeEventListener('wheel', fn7, true);
    window.removeEventListener('resize', fn6);
    window.removeEventListener('blur', fn6);
  }
}
watch(() => [props.open && props.items.length > 0, props.x, props.y], async ([arg], arg2) => {
  if (!arg) {
    if (fn9(), arg2?.[0]) {
      const value3 = value;
      value = null;
      if (value3 && (!document.activeElement || document.activeElement === document.body || menuRef.value?.contains(document.activeElement))) {
        value3.focus({
          preventScroll: true
        });
      }
    }
    return;
  }
  if (!arg2?.[0]) {
    value = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  state2.value = false;
  state.left = props.x;
  state.top = props.y;
  fn8();
  await nextTick();
  fn();
  menuRef.value?.focus({
    preventScroll: true
  });
}, {
  immediate: true
});
onBeforeUnmount(fn9);
</script>

<template>
  <Teleport to="body">
    <Transition name="ctxm">
      <div
        v-if="open &amp;&amp; items.length > 0"
        ref_key="menuRef"
        ref="menuRef"
        class="ctxm sh-float"
        role="menu"
        tabindex="-1"
        :aria-label="label"
        :style="{ left: `${state.left}px`, top: `${state.top}px`, visibility: state2 ? 'visible' : 'hidden' }"
        data-testid="context-menu"
        @contextmenu.prevent
        @keydown="handleKeydown"
      >
        <div class="sh-list">
          <template v-for="item in items" :key="item.key">
            <div v-if="item.separated" class="sh-sep" role="separator" />
            <button
              type="button"
              role="menuitem"
              class="sh-row"
              :class="{ 'is-danger': item.danger }"
              :data-testid="`context-menu-${item.key}`"
              @click="fn3(item.key)"
            >
              <span v-if="item.icon" class="sh-row-icon">
                <component :is="item.icon" :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ item.label }}</span>
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ctxm {
  max-height: calc(100vh - 16px);
  max-width: min(280px,calc(100vw - 16px));
  min-width: 184px;
  outline: none;
  overflow-y: auto;
  padding: 6px;
  position: fixed;
  transform-origin: top left;
  z-index: calc(var(--z-blocking, 2000) + 10);
}

.ctxm-enter-active {
  transition: opacity var(--sh-dur-hover) var(--sh-ease),transform var(--sh-dur-hover) var(--sh-ease);
}

.ctxm-leave-active {
  transition: opacity 80ms var(--sh-ease);
}

.ctxm-enter-from {
  opacity: 0;
  transform: scale(.97);
}

.ctxm-leave-to {
  opacity: 0;
}

:global(html.lite .ctxm-enter-active),
:global(html.lite .ctxm-leave-active) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ctxm-enter-active,
  .ctxm-leave-active {
    transition: none;
  }
}
</style>
