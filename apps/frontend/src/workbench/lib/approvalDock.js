import { onBeforeUnmount, onMounted, watch } from "vue";
import { fn_he, fn_ke, isMac, isTextField } from "@/ui/groups/lib/composerFocus.js";

export const const_ad = Symbol('workbench-approval-dock');

export const APPROVAL_DOCK = Symbol('workbench-approval-dock-context');

function fn_p0(arg, arg2, arg3) {
  const value = arg,
    value2 = value?.closest?.('[data-side-view]');
  if (arg3 === 'side') {
    if (!value2) return false;
    const attribute = value2.getAttribute('data-side-view');
    return !!(arg2 && attribute && attribute !== arg2);
  }
  if (value2) return true;
  const value3 = value?.closest?.('[data-wb-session]')?.getAttribute('data-wb-session');
  return !!(arg2 && value3 && value3 !== arg2);
}

export function fn_ca2(arg) {
  const surface = arg.surface ?? 'main';
  function fn(arg2) {
    if (!arg.enabled()) return;
    const value2 = arg.sessionId?.();
    if (!fn_p0(arg2.target, value2, surface)) {
      if (fn_he(arg2, {
        risk: arg.risk?.() ?? 'low',
        disabled: arg.disabled?.() ?? false,
        busy: arg.busy?.() ?? false,
        composerHasDraft: arg.composerHasDraft?.() ?? false
      })) {
        arg2.preventDefault();
        arg2.stopPropagation();
        arg.onPrimary();
        return;
      }
      if (arg.onModShiftEnter && (!arg.modShiftEnabled || arg.modShiftEnabled()) && fn_ke(arg2, {
        risk: arg.risk?.() ?? 'low',
        disabled: arg.disabled?.() ?? false,
        busy: arg.busy?.() ?? false,
        composerHasDraft: arg.composerHasDraft?.() ?? false
      })) {
        arg2.preventDefault();
        arg2.stopPropagation();
        arg.onModShiftEnter();
        return;
      }
      if ((arg.pagerTotal?.() ?? 0) > 1 && !arg2.defaultPrevented && !arg2.isComposing && arg2.keyCode !== 229 && !arg2.repeat && arg2.altKey && !arg2.ctrlKey && !arg2.metaKey && !arg2.shiftKey && !isTextField(arg2.target)) {
        if (typeof document < 'u' && document.querySelector('[aria-modal="true"]')) return;
        if (arg2.key === 'ArrowLeft' && arg.onPrev) {
          arg2.preventDefault();
          arg2.stopPropagation();
          arg.onPrev();
        } else {
          if (arg2.key === 'ArrowRight' && arg.onNext) {
            arg2.preventDefault();
            arg2.stopPropagation();
            arg.onNext();
          }
        }
      }
    }
  }
  let value = false;
  function fn2() {
    value || typeof window > 'u' || (window.addEventListener('keydown', fn), value = true);
  }
  function fn3() {
    !value || typeof window > 'u' || (window.removeEventListener('keydown', fn), value = false);
  }
  return onMounted(() => {
    if (arg.enabled()) {
      fn2();
    }
  }), watch(arg.enabled, arg2 => {
    if (arg2) {
      fn2();
    } else {
      fn3();
    }
  }), onBeforeUnmount(fn3), {
    isMac: isMac()
  };
}
