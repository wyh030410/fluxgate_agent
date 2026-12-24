import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { fn_kK } from "@/shared/lib/dialogStack.js";

export function fn_Te(arg = {}) {
  const isOpen = ref(false),
    anchorEl = ref(null),
    panelEl = ref(null),
    panelStyle = ref({}),
    placement = ref('bottom'),
    offset = arg.offset ?? 6,
    viewportMargin = arg.viewportMargin ?? 12,
    minWidth = arg.minWidth ?? 160,
    maxHeight = arg.maxHeight ?? 320;
  async function fn() {
    const value = anchorEl.value?.getBoundingClientRect();
    if (!value) return;
    const value2 = arg.matchWidth ? value.width : Math.max(minWidth, value.width);
    let left = value.left;
    if (arg.placement === 'bottom-end') {
      left = value.right - value2;
    } else {
      if (arg.placement === 'bottom') {
        left = value.left + value.width / 2 - value2 / 2;
      }
    }
    left = Math.max(viewportMargin, Math.min(left, window.innerWidth - value2 - viewportMargin));
    placement.value = 'bottom';
    panelStyle.value = {
      position: 'fixed',
      top: `${value.bottom + offset}px`,
      left: `${left}px`,
      width: `${value2}px`,
      maxHeight: `${maxHeight}px`
    };
    await nextTick();
    const offsetHeight = panelEl.value?.offsetHeight ?? 0,
      value3 = window.innerHeight - value.bottom - viewportMargin,
      value4 = value.top - viewportMargin;
    if (value3 < Math.min(offsetHeight, 240) && value4 > value3) {
      placement.value = 'top';
      panelStyle.value = {
        ...panelStyle.value,
        top: `${Math.max(viewportMargin, value.top - offsetHeight - offset)}px`
      };
    }
  }
  function fn2(arg2) {
    panelEl.value && arg2.target instanceof Node && panelEl.value.contains(arg2.target) || close();
  }
  function fn3() {
    close();
  }
  function fn4(arg2) {
    arg2.key !== 'Escape' || arg2.defaultPrevented || arg2.isComposing || arg2.keyCode === 229 || arg2.repeat || fn_kK(arg2) || (arg2.preventDefault(), arg2.stopPropagation(), close(), anchorEl.value?.focus?.());
  }
  function fn5(arg2) {
    const target = arg2.target;
    anchorEl.value?.contains(target) || panelEl.value?.contains(target) || close();
  }
  function fn6() {
    document.removeEventListener('scroll', fn2, true);
    document.removeEventListener('pointerdown', fn5, true);
    document.removeEventListener('keydown', fn4);
    window.removeEventListener('resize', fn3);
  }
  watch(isOpen, async arg2 => {
    if (arg2) {
      await fn();
      document.addEventListener('scroll', fn2, true);
      document.addEventListener('pointerdown', fn5, true);
      document.addEventListener('keydown', fn4);
      window.addEventListener('resize', fn3);
    } else {
      fn6();
    }
  });
  onBeforeUnmount(fn6);
  function open() {
    isOpen.value = true;
  }
  function close() {
    isOpen.value = false;
  }
  function toggle() {
    if (isOpen.value) {
      close();
    } else {
      open();
    }
  }
  return {
    isOpen,
    anchorEl,
    panelEl,
    panelStyle,
    placement,
    open,
    close,
    toggle
  };
}
