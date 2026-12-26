<script lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { fn_ixe, fn_rxe } from "@/shared/lib/dialogStack.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";

const const_Ut = ['[data-wb-overlay="true"]', '[data-wb-overlay]:not([data-wb-overlay="false"]):not([data-wb-toast])', '[role="dialog"]', '[role="alertdialog"]', '[role="menu"]', '[role="listbox"]', '.overlay', '.dialog', '.app-menu'].join(', ');
const const_Wt = '[data-sonner-toaster], [data-sonner-toast], [data-wb-toast], [data-wb-overlay="false"]';
function fn_Ee(arg) {
  return typeof arg.closest == 'function' && !!arg.closest(const_Wt);
}
function fn_Ht(arg) {
  const width = Math.max(0, Math.round(arg.width)),
    height = Math.max(0, Math.round(arg.height));
  return !width || !height || !Number.isFinite(arg.left) || !Number.isFinite(arg.top) ? null : {
    x: Math.round(arg.left),
    y: Math.round(arg.top),
    width,
    height
  };
}
function fn_Gt(arg, arg2) {
  return arg === null || arg2 === null ? arg === arg2 : arg.x === arg2.x && arg.y === arg2.y && arg.width === arg2.width && arg.height === arg2.height;
}
function fn_qt(arg) {
  return {
    left: arg.x,
    top: arg.y,
    right: arg.x + arg.width,
    bottom: arg.y + arg.height
  };
}
function fn_jt(arg, arg2) {
  return !(arg.right <= arg2.left || arg.left >= arg2.right || arg.bottom <= arg2.top || arg.top >= arg2.bottom);
}
function fn_Yt(arg, arg2) {
  const value = fn_qt(arg);
  return arg2.some(item => item.right > item.left && item.bottom > item.top && fn_jt(item, value));
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  visible: {
    type: Boolean
  }
});
const computerUse = useComputerUse();
const el = ref(null);
let value = null;
let sessionId2 = null;
let value2 = false;
const list = [];
const set2 = new Set(['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT']);
function fn(arg) {
  const boundingClientRect = arg.getBoundingClientRect();
  if (boundingClientRect.width <= 0 || boundingClientRect.height <= 0) return null;
  const value3 = getComputedStyle(arg);
  return value3.visibility === 'hidden' || value3.display === 'none' || Number(value3.opacity) === 0 ? null : {
    left: boundingClientRect.left,
    top: boundingClientRect.top,
    right: boundingClientRect.right,
    bottom: boundingClientRect.bottom
  };
}
function fn2(arg) {
  const list2 = [],
    // In a narrow window the page stands in a drawer; what darkens the app behind that drawer does not cover it.
    behind = arg.closest('[data-slot="sheet-viewport"]')?.previousElementSibling;
  for (const item of Array.from(document.querySelectorAll(const_Ut))) {
    if (item === arg || item.contains(arg) || fn_Ee(item) || item === behind && item.matches('[data-slot="sheet-backdrop"]')) continue;
    // A closed dialog leaves its empty frame over the whole window; that must not hide the page.
    if (item.matches('[data-slot$="viewport"]:not(:has(*))')) continue;
    const value3 = fn(item);
    if (value3) {
      list2.push(value3);
    }
  }
  return list2;
}
function fn3() {
  const value3 = el.value;
  if (!value3 || !props.visible || value3.offsetParent === null || fn_ixe()) return null;
  const value4 = fn_Ht(value3.getBoundingClientRect());
  return value4 ? fn_Yt(value4, fn2(value3)) ? null : value4 : null;
}
function fn4(arg = false) {
  if (value2) return;
  const value3 = fn3();
  !arg && sessionId2 === props.sessionId && fn_Gt(value3, value) || (value = value3, sessionId2 = props.sessionId, computerUse.setBounds(props.sessionId, value3));
}
function fn5(arg) {
  if (arg) {
    computerUse.setBounds(arg, null);
  }
}
onMounted(() => {
  const value3 = el.value;
  if (!value3) return;
  let count = 0;
  const fn6 = () => {
    count || value2 || (count = requestAnimationFrame(() => {
      count = 0;
      fn4();
    }));
  };
  list.push(fn_rxe(fn6));
  const resizeObserver = new ResizeObserver(fn6);
  resizeObserver.observe(value3);
  if (value3.parentElement) {
    resizeObserver.observe(value3.parentElement);
  }
  const intersectionObserver = new IntersectionObserver(fn6);
  intersectionObserver.observe(value3);
  const mutationObserver = new MutationObserver(fn6),
    fn7 = () => {
      mutationObserver.disconnect();
      mutationObserver.observe(document.body, {
        childList: true
      });
      for (const item of Array.from(document.body.children)) {
        item.contains(value3) || set2.has(item.tagName) || fn_Ee(item) || mutationObserver.observe(item, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-state', 'data-wb-overlay', 'hidden', 'open', 'style', 'class']
        });
      }
    };
  fn7();
  const mutationObserver2 = new MutationObserver(() => {
    fn7();
    fn6();
  });
  mutationObserver2.observe(document.body, {
    childList: true
  });
  const list2 = ['pointerdown', 'pointerup', 'keydown', 'focusin', 'transitionend', 'animationend'];
  for (const item of list2) {
    document.addEventListener(item, fn6, true);
  }
  window.addEventListener('resize', fn6);
  const value4 = performance.now();
  let value5 = requestAnimationFrame(function value7() {
    fn4();
    if (!value2 && performance.now() - value4 < 1000) {
      value5 = requestAnimationFrame(value7);
    }
  });
  const value6 = computerUse.onSignal(arg => {
    if (arg.type === 'reset') {
      fn4(true);
    }
  });
  list.push(() => {
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    mutationObserver.disconnect();
    mutationObserver2.disconnect();
    if (count) {
      cancelAnimationFrame(count);
    }
    cancelAnimationFrame(value5);
    for (const item of list2) {
      document.removeEventListener(item, fn6, true);
    }
    window.removeEventListener('resize', fn6);
    value6();
  });
  fn4(true);
});
watch(() => props.visible, () => fn4());
watch(() => props.sessionId, (arg, arg2) => {
  fn5(arg2);
  value = null;
  sessionId2 = null;
  fn4(true);
});
onBeforeUnmount(() => {
  value2 = true;
  for (const item of list.splice(0)) {
    item();
  }
  fn5(sessionId2 ?? props.sessionId);
});
</script>

<template>
  <div ref_key="el" ref="el" class="wb-browser-surface" :data-session-id="sessionId" aria-hidden="true" />
</template>

<style scoped>
.wb-browser-surface {
  background: transparent;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
}
</style>
