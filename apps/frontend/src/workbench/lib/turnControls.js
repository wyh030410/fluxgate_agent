import { computed, effectScope, onScopeDispose, ref, shallowRef, watch } from "vue";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_eE, fn_ql } from "@/workbench/lib/turnState.js";

const set13 = new Set(['starting', 'running', 'waiting_approval', 'stopping']);

export function fn_turnInterrupt(arg, arg2) {
  const info = shallowRef(null),
    loading = ref(false),
    error = ref(null),
    busy = ref(new Set()),
    now = ref(arg2.now()),
    views = shallowRef({}),
    map2 = new Map(),
    state2 = shallowRef(null);
  let value = null,
    value2 = null,
    value3 = null,
    value4 = null,
    count = 0;
  async function refresh() {
    const value5 = arg();
    if (!value5) {
      info.value = null;
      return;
    }
    const value6 = ++count;
    loading.value = true;
    try {
      const infoResult = await arg2.lead.info(value5);
      if (value6 !== count || value5 !== arg()) return;
      info.value = infoResult;
      error.value = null;
    } catch (error2) {
      if (value6 === count) {
        error.value = error2 instanceof Error ? error2.message : String(error2);
      }
    } finally {
      if (value6 === count) {
        loading.value = false;
      }
    }
  }
  function fn(arg3 = 250) {
    if (value4) {
      clearTimeout(value4);
    }
    value4 = setTimeout(() => {
      value4 = null;
      refresh();
    }, arg3);
  }
  watch(() => (info.value?.sides ?? []).map(side => side.id).join(','), () => {
    const set21 = new Set((info.value?.sides ?? []).map(side => side.id)),
      value5 = {};
    for (const [item, item2] of map2) {
      if (!set21.has(item)) {
        item2.stop();
        map2.delete(item);
      }
    }
    for (const item of set21) if (map2.has(item)) {
      value5[item] = views.value[item];
    } else {
      const value6 = effectScope(true),
        value7 = value6.run(() => arg2.sessionState(item));
      map2.set(item, value6);
      value5[item] = value7;
    }
    views.value = value5;
  });
  watch(arg, arg3 => {
    value?.stop();
    value = null;
    state2.value = null;
    info.value = null;
    if (arg3) {
      value = effectScope(true);
      state2.value = value.run(() => arg2.sessionState(arg3));
      value.run(() => watch(() => state2.value?.value.view?.lastSeq ?? 0, (arg4, arg5) => {
        if (arg4 !== arg5) {
          fn();
        }
      }));
      refresh();
    }
  }, {
    immediate: true
  });
  watch(() => Object.entries(views.value).map(([arg3, arg4]) => `${arg3}:${arg4.value.view?.state ?? ''}`).join(','), (arg3, arg4) => {
    if (arg4 !== undefined && arg3 !== arg4) {
      fn(400);
    }
  });
  const sides = computed(() => (info.value?.sides ?? []).map(side => fn_eE(side, views.value[side.id]?.value.view ?? null, now.value))),
    computedValue = computed(() => sides.value.filter(side => set13.has(side.state))),
    leadTitle = computed(() => {
      const value5 = arg();
      return state2.value?.value.view?.title?.trim() || (value5 ? arg2.sessionTitle?.(value5)?.trim() : '') || info.value?.session.title?.trim() || '';
    }),
    pollMs = arg2.pollMs ?? 4000;
  if (pollMs > 0) {
    value2 = setInterval2(() => {
      refresh();
    }, pollMs);
  }
  value3 = setInterval2(() => {
    if (computedValue.value.length) {
      now.value = arg2.now();
    }
  }, 1000);
  onScopeDispose(() => {
    if (value2) {
      clearInterval(value2);
    }
    if (value3) {
      clearInterval(value3);
    }
    if (value4) {
      clearTimeout(value4);
    }
    for (const item of map2.values()) {
      item.stop();
    }
    map2.clear();
    value?.stop();
  });
  async function fn2(arg3, arg4) {
    if (busy.value.has(arg3)) return false;
    busy.value = new Set([...busy.value, arg3]);
    try {
      return await arg4(), error.value = null, true;
    } catch (error2) {
      return error.value = error2 instanceof Error ? error2.message : String(error2), false;
    } finally {
      const set21 = new Set(busy.value);
      set21.delete(arg3);
      busy.value = set21;
      await refresh();
    }
  }
  async function fn3(arg3) {
    const value5 = await arg2.command(arg3);
    if (!value5.ok) throw new Error(value5.error.message || value5.error.code);
  }
  return {
    info,
    sides,
    leadTitle,
    loading,
    error,
    busy,
    now,
    views,
    refresh,
    groups: arg3 => fn_ql(sides.value, arg3),
    markResolved: arg3 => fn2(`resolve:${arg3}`, () => arg2.lead.markResolved(arg3)),
    reopen: arg3 => fn2(`reopen:${arg3}`, () => arg2.lead.reopen(arg3)),
    stop: sessionId => fn2(`stop:${sessionId}`, () => fn3({
      type: 'turn.interrupt',
      sessionId
    })),
    stopAll: () => fn2('stopAll', async () => {
      const value5 = (await Promise.all(computedValue.value.map(item => arg2.command({
        type: 'turn.interrupt',
        sessionId: item.id
      })))).find(item => !item.ok);
      if (value5 && !value5.ok) throw new Error(value5.error.message || value5.error.code);
    }),
    releaseReport: arg3 => fn2(`release:${arg3}`, () => arg2.releaseMessage(arg3))
  };
}
