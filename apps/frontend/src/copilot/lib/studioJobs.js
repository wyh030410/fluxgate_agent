import { getCurrentInstance, onBeforeUnmount, onDeactivated, ref } from "vue";
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRouter } from "vue-router";
import { i18n } from "@/shared/lib/i18n.js";
import { api, errorReason } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";

export function fn_Ho(arg, arg2 = {}) {
  const delay = arg2.delay ?? 800,
    snapshot = arg2.snapshot,
    enabled = arg2.enabled ?? (() => true),
    status = ref('idle'),
    savedAt = ref(null);
  let value = null,
    value2 = null,
    value3 = null,
    value4 = null,
    value5 = false,
    value6 = true,
    value7 = false;
  function fn() {
    if (value) {
      clearTimeout(value);
      value = null;
    }
  }
  function isDirty() {
    if (snapshot) {
      const value8 = value2 ? value3 : value4;
      return value8 === null ? value5 : snapshot() !== value8;
    }
    return value5;
  }
  function fn2() {
    if (status.value === 'pending') {
      status.value = savedAt.value ? 'saved' : 'idle';
    }
  }
  async function fn3() {
    const value8 = snapshot ? snapshot() : null;
    value3 = value8;
    value5 = false;
    status.value = 'saving';
    try {
      await arg(value8);
      if (snapshot) {
        value4 = value8;
      }
      savedAt.value = new Date();
      value6 = true;
      value3 = null;
      status.value = fn4() ? 'pending' : 'saved';
      arg2.onSaved?.(value8);
    } catch (error) {
      value3 = null;
      value5 = true;
      value6 = false;
      status.value = 'error';
      arg2.onError?.(error);
    }
  }
  function fn4() {
    return snapshot ? value4 === null ? value5 : snapshot() !== value4 : value5;
  }
  function flush() {
    if (fn(), value2) return value2.then(() => flush());
    if (!enabled() || !isDirty()) return fn2(), Promise.resolve();
    const value8 = fn3().finally(() => {
      if (value2 === value8) {
        value2 = null;
      }
    });
    return value2 = value8, value8.then(() => {
      if (value6 && !value && enabled() && isDirty()) return flush();
    });
  }
  function markDirty() {
    if (value5 = true, !!enabled()) {
      if (!isDirty()) {
        fn();
        fn2();
        return;
      }
      if (status.value !== 'saving') {
        status.value = 'pending';
      }
      fn();
      if (!value7) {
        value = setTimeout(() => {
          value = null;
          flush();
        }, delay);
      }
    }
  }
  function markSaved(arg3) {
    fn();
    value5 = false;
    if (snapshot) {
      value4 = arg3 ?? snapshot();
    }
    fn2();
  }
  function dispose() {
    value7 = true;
    fn();
  }
  return {
    status,
    savedAt,
    flush,
    markDirty,
    markSaved,
    isDirty,
    isSaving: () => !!value2,
    lastSaved: () => value4,
    dispose
  };
}

const const_gt = 3000;

function fn_No(arg) {
  if (typeof window > 'u') return () => {};
  const __studioRegisterFlush = window.__studioRegisterFlush;
  if (typeof __studioRegisterFlush != 'function') return () => {};
  const value = __studioRegisterFlush(arg);
  return typeof value == 'function' ? value : () => {};
}

function waitAtMost(arg, arg2) {
  return new Promise(resolve => {
    const value = setTimeout(resolve, arg2);
    arg.then(() => {
      clearTimeout(value);
      resolve();
    }, () => {
      clearTimeout(value);
      resolve();
    });
  });
}

export function fn_Uo(arg, arg2) {
  const value = fn_No(arg);
  if (getCurrentInstance()) {
    try {
      onBeforeRouteLeave(() => waitAtMost(arg(), const_gt));
      onBeforeRouteUpdate(() => waitAtMost(arg(), const_gt));
    } catch {}
    onDeactivated(() => {
      arg();
    });
    onBeforeUnmount(() => {
      arg();
      value();
      arg2?.();
    });
  }
  return value;
}

export function fn_gr(arg, arg2 = {}) {
  const value = fn_Ho(arg, arg2);
  return fn_Uo(value.flush, value.dispose), value;
}

const studioJobsChangedKey = 'studio:jobs-changed';

function fn_Ko(arg) {
  return arg === 'rewrite' || arg === 'review' ? 'rewrite' : arg === 'extract' ? 'assets' : arg === 'storyboard' || arg === 'advisor' ? 'storyboard' : null;
}

export function fn_Do() {
  if (typeof window < 'u') {
    window.dispatchEvent(new CustomEvent(studioJobsChangedKey));
  }
}

export function createDramaNavigator(arg) {
  const fn = (arg2, arg3) => i18n.global.t(arg2, {});
  let router = null;
  try {
    router = useRouter();
  } catch {
    router = null;
  }
  function goStage(arg2) {
    if (arg.goto) {
      arg.goto(arg2);
      return;
    }
    const value = arg.dramaId();
    if (value && router) {
      router.push(`/drama/${value}?stage=${arg2}`);
    }
  }
  async function act(arg2, arg3) {
    try {
      await api.post(`/text-jobs/${arg2}/${arg3}`, {});
      toast2.success(fn(arg3 === 'resume' ? 'jobConflict.resumed' : 'jobConflict.cancelled'));
      fn_Do();
      arg.onChanged?.();
    } catch (error) {
      showError(error);
    }
  }
  async function fn2(arg2) {
    let value = null;
    if (arg2) try {
      value = fn_Ko((await api.get(`/text-jobs/${arg2}`))?.type);
    } catch {}
    toast2.info(fn('jobConflict.running'), {
      duration: 6000,
      ...(value ? {
        action: {
          label: fn('jobConflict.view'),
          onClick: () => goStage(value)
        }
      } : {})
    });
  }
  function handle(arg2) {
    if (errorReason(arg2) !== 'job_running') return false;
    const data = arg2?.data || {},
      value = Number(data.job_id) || null;
    return data.job_status === 'interrupted' && value ? toast2.warning(fn('jobConflict.interrupted'), {
      duration: 12000,
      action: {
        label: fn('jobConflict.resume'),
        onClick: () => {
          act(value, 'resume');
        }
      },
      cancel: {
        label: fn('jobConflict.cancel'),
        onClick: () => {
          act(value, 'cancel');
        }
      }
    }) : fn2(value), true;
  }
  return {
    handle,
    act,
    goStage
  };
}
