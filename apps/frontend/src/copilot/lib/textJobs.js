import { computed, getCurrentInstance, onBeforeUnmount, reactive, ref, shallowRef, watch } from "vue";
import { api, dramaAPI, errorReason } from "@/shared/lib/api.js";
import { fn_Z2e2 } from "@/shared/lib/assistantStream.js";
import { showError } from "@/shared/lib/diagnostics.js";

const const_Hs2 = Object.freeze({
  shootability: false,
  shotLanguage: false,
  videoPromptStyle: 'simple'
});

function fn_Ns(arg) {
  let value = arg;
  if (typeof value == 'string') try {
    value = JSON.parse(value);
  } catch {
    value = null;
  }
  return (!value || typeof value != 'object') && (value = {}), {
    shootability: value.shootability === true,
    shotLanguage: value.shotLanguage === true,
    videoPromptStyle: value.videoPromptStyle === 'refined' ? 'refined' : 'simple'
  };
}

const const_We = reactive({});

const set = new Set();

export function fn_Ir(arg) {
  const computedValue = computed(() => arg()?.id ?? null);
  watch(() => [computedValue.value, arg()?.pipeline_options], ([arg2, arg3]) => {
    !arg2 || set.has(arg2) || (const_We[arg2] = fn_Ns(arg3));
  }, {
    immediate: true,
    deep: true
  });
  const options = computed(() => computedValue.value && const_We[computedValue.value] || {
    ...const_Hs2
  });
  async function set2(arg2, arg3) {
    const value = computedValue.value;
    if (!value) return false;
    const value2 = {
      ...options.value
    };
    const_We[value] = {
      ...value2,
      [arg2]: arg3
    };
    set.add(value);
    try {
      return await dramaAPI.update(value, {
        pipeline_options: {
          [arg2]: arg3
        }
      }), true;
    } catch (error) {
      return const_We[value] = value2, showError(error), false;
    } finally {
      set.delete(value);
      const value3 = arg();
      if (value3 && value3.id === value) {
        value3.pipeline_options = {
          ...const_We[value]
        };
      }
    }
  }
  return {
    options,
    set: set2
  };
}

const studioJobsChangedKey2 = 'studio:jobs-changed';

const const_Ze = ['queued', 'running'];

const const_Us2 = 1800;

function fn_Xe(arg) {
  if (!arg) return null;
  const job = arg.job ?? arg;
  if (!job || job.id == null) return null;
  const counts = job.counts ?? {},
    items = job.items ?? [];
  return {
    id: Number(job.id),
    type: job.type,
    status: job.status,
    total: Number(counts.total ?? job.total ?? items.length ?? 0),
    done: Number(counts.done ?? job.done ?? items.filter(item => item.status === 'done').length),
    failed: Number(counts.failed ?? job.failed ?? items.filter(item => item.status === 'failed').length),
    skipped: Number(counts.skipped ?? items.filter(item => item.status === 'skipped').length),
    cancelled: Number(counts.cancelled ?? items.filter(item => item.status === 'cancelled').length),
    interrupted: Number(counts.interrupted ?? items.filter(item => item.status === 'interrupted').length),
    items,
    error: job.error ?? null
  };
}

export function fn_textJobs(arg) {
  const job = ref(null),
    starting = ref(false),
    message = ref(null),
    lastError = shallowRef(null),
    liveSlots = reactive({}),
    set2 = new Set();
  let value = null,
    value2 = null,
    value3 = null,
    value4 = false,
    value5;
  const active = computed(() => !!job.value && const_Ze.includes(job.value.status)),
    progress = computed(() => {
      const value6 = job.value;
      return !value6 || !value6.total ? 0 : Math.round((value6.done + value6.failed) / value6.total * 100);
    });
  function fn() {
    for (const item of Object.keys(liveSlots)) {
      delete liveSlots[item];
    }
  }
  function fn2() {
    if (value2) {
      value2.stop();
      value2 = null;
    }
    value3 = null;
  }
  function fn3() {
    if (value) {
      clearTimeout(value);
      value = null;
    }
  }
  function fn4(slotKey, arg2 = {}) {
    let value6 = liveSlots[slotKey];
    return value6 ? (arg2.episodeId !== undefined && (value6.episodeId = arg2.episodeId), arg2.targetId !== undefined && (value6.targetId = arg2.targetId)) : (value6 = {
      slotKey,
      episodeId: arg2.episodeId,
      targetId: arg2.targetId,
      status: arg2.status || 'running',
      step: arg2.step || 'starting',
      toolName: arg2.toolName,
      hintCount: arg2.hintCount ?? 0,
      text: arg2.text ?? '',
      charsGenerated: arg2.charsGenerated ?? 0
    }, liveSlots[slotKey] = value6), value6;
  }
  function slotOfEpisode(arg2) {
    return arg2 && (liveSlots[`ep:${arg2}`] || Object.values(liveSlots).find(item => item.episodeId === arg2)) || null;
  }
  const liveSummary = computed(() => {
    if (!active.value) return null;
    const value6 = Object.values(liveSlots).filter(item => item.status === 'running')[0] || null;
    if (!value6) {
      const value8 = job.value?.items.find(arg2 => arg2.status === 'running') || null;
      return value8 ? {
        step: 'starting',
        hintCount: 0,
        episodeId: value8.episode_id,
        episodeNumber: value8.episode_number ?? null,
        charsGenerated: 0
      } : null;
    }
    const value7 = job.value?.items.find(arg2 => arg2.episode_id === value6.episodeId);
    return {
      step: value6.step || 'starting',
      hintCount: value6.hintCount || 0,
      episodeId: value6.episodeId ?? null,
      episodeNumber: value7?.episode_number ?? null,
      charsGenerated: value6.charsGenerated || 0
    };
  });
  function handleItemSaved(arg2) {
    return set2.add(arg2), () => {
      set2.delete(arg2);
    };
  }
  function fn5(arg2) {
    if (value4 || !arg2 || value3 === arg2 && value2) return;
    fn2();
    fn();
    value3 = arg2;
    const value6 = fn_Z2e2(`/text-jobs/${arg2}/live`, {
      onSnapshot: arg3 => {
        if (value4 || value3 !== arg2) return;
        if (arg3?.job) {
          const value7 = fn_Xe(arg3.job);
          if (value7) {
            job.value = value7;
          }
        }
        const slots = arg3?.slots || {};
        fn();
        for (const [item, item2] of Object.entries(slots)) {
          liveSlots[item] = {
            slotKey: item2.slotKey || item,
            episodeId: item2.episodeId,
            targetId: item2.targetId,
            status: item2.status || 'running',
            step: item2.step || 'starting',
            toolName: item2.toolName,
            hintCount: Number(item2.hintCount || 0),
            text: String(item2.text || ''),
            charsGenerated: Number(item2.charsGenerated || 0)
          };
        }
      },
      onStep: (arg3, arg4) => {
        if (value4 || value3 !== arg2) return;
        const value7 = String(arg4?.slot || (arg4?.episodeId ? `ep:${arg4.episodeId}` : 'main')),
          value8 = fn4(value7, {
            episodeId: arg4?.episodeId,
            targetId: arg4?.targetId
          });
        value8.step = arg3 || 'starting';
        if (arg4?.toolName !== undefined) {
          value8.toolName = arg4.toolName;
        }
        if (arg4?.hintCount !== undefined) {
          value8.hintCount = Number(arg4.hintCount || 0);
        }
      },
      onTextReset: arg3 => {
        if (value4 || value3 !== arg2) return;
        const value7 = String(arg3?.slot || (arg3?.episodeId ? `ep:${arg3.episodeId}` : 'main')),
          value8 = fn4(value7, {
            episodeId: arg3?.episodeId
          });
        value8.text = '';
        value8.charsGenerated = 0;
      },
      onTextDelta: (text, arg3) => {
        if (value4 || value3 !== arg2 || !text) return;
        const value7 = String(arg3?.slot || (arg3?.episodeId ? `ep:${arg3.episodeId}` : 'main')),
          value8 = fn4(value7, {
            episodeId: arg3?.episodeId
          });
        value8.text += text;
        value8.charsGenerated = Number(arg3?.charsGenerated ?? value8.text.length);
      },
      onItemSaved: arg3 => {
        if (!(value4 || value3 !== arg2)) for (const item of set2) try {
          item(arg3);
        } catch {}
      },
      onSlotDone: arg3 => {
        if (value4 || value3 !== arg2) return;
        const value7 = String(arg3?.slot || (arg3?.episodeId ? `ep:${arg3.episodeId}` : 'main')),
          value8 = liveSlots[value7];
        if (value8) {
          value8.status = arg3?.status === 'failed' ? 'failed' : 'done';
          value8.text = '';
        }
        refresh(arg2);
      },
      onDone: () => {
        value4 || value3 !== arg2 || (fn2(), fn(), refresh(arg2));
      },
      onError: () => {
        if (value3 === arg2) {
          fn2();
        }
      }
    });
    value2 = value6;
    value6.done.catch(() => {
      if (value3 === arg2) {
        fn2();
      }
    });
  }
  async function refresh(arg2 = job.value?.id) {
    if (!(!arg2 || value4)) {
      try {
        const value6 = fn_Xe(await api.get(`/text-jobs/${arg2}`));
        if (value4) return;
        job.value = value6;
        message.value = null;
        lastError.value = null;
        if (value6 && const_Ze.includes(value6.status)) {
          fn5(value6.id);
        } else {
          fn2();
          fn();
        }
      } catch (value6) {
        if (value4) return;
        message.value = value6?.message || String(value6);
        lastError.value = value6;
      }
      fn3();
      if (active.value && !value4) {
        value = setTimeout(() => refresh(arg2), const_Us2);
      }
    }
  }
  async function start(arg2) {
    const value6 = arg();
    if (!value6 || starting.value || active.value) return null;
    starting.value = true;
    message.value = null;
    lastError.value = null;
    try {
      const value7 = fn_Xe(await api.post(`/dramas/${value6}/text-jobs`, arg2));
      return job.value = value7, value7 && (const_Ze.includes(value7.status) && fn5(value7.id), await refresh(value7.id)), job.value;
    } catch (value7) {
      return message.value = value7?.message || String(value7), lastError.value = value7, null;
    } finally {
      starting.value = false;
    }
  }
  async function estimate(arg2) {
    const value6 = arg();
    return value6 ? api.post(`/dramas/${value6}/text-jobs/estimate`, arg2) : null;
  }
  async function cancel() {
    if (!job.value) return;
    const id = job.value.id,
      value6 = job.value.status === 'interrupted';
    fn2();
    fn();
    fn3();
    await api.post(`/text-jobs/${id}/cancel`, {});
    await refresh(id);
    if (value6 && typeof window < 'u') {
      window.dispatchEvent(new CustomEvent(studioJobsChangedKey2));
    }
  }
  async function resume() {
    if (!job.value || job.value.status !== 'interrupted') return;
    message.value = null;
    lastError.value = null;
    const type = job.value.type;
    try {
      await api.post(`/text-jobs/${job.value.id}/resume`, {});
    } catch (error) {
      throw (errorReason(error) === 'job_superseded' || errorReason(error) === 'job_not_resumable') && (job.value = null, await attach(type)), error;
    }
    await refresh();
  }
  async function attach(arg2) {
    if (arg2 !== undefined) {
      value5 = arg2;
    }
    const value6 = arg();
    if (!(!value6 || value4)) try {
      const value7 = await api.get(`/dramas/${value6}/text-jobs?active=1`);
      if (value4 || arg() !== value6) return;
      const value8 = (Array.isArray(value7) ? value7 : value7?.jobs ?? []).map(fn_Xe).filter(Boolean).filter(item => !value5 || item.type === value5).sort((value9, value10) => value10.id - value9.id)[0];
      if (value8) {
        job.value = value8;
        if (const_Ze.includes(value8.status)) {
          fn5(value8.id);
        }
        await refresh(value8.id);
      } else {
        fn2();
        fn();
        job.value = null;
      }
    } catch {}
  }
  watch(arg, (arg2, arg3) => {
    if (arg2 !== arg3) {
      fn3();
      fn2();
      fn();
      job.value = null;
      if (arg2 && value5) {
        attach(value5);
      }
    }
  });
  function fn6() {
    if (!value4) {
      if (job.value) {
        refresh(job.value.id);
      } else {
        attach(value5);
      }
    }
  }
  return typeof window < 'u' && window.addEventListener(studioJobsChangedKey2, fn6), getCurrentInstance() && onBeforeUnmount(() => {
    value4 = true;
    fn3();
    fn2();
    fn();
    set2.clear();
    if (typeof window < 'u') {
      window.removeEventListener(studioJobsChangedKey2, fn6);
    }
  }), {
    job,
    active,
    progress,
    starting,
    error: message,
    lastError,
    liveSlots,
    liveSummary,
    slotOfEpisode,
    onItemSaved: handleItemSaved,
    start,
    estimate,
    cancel,
    resume,
    refresh,
    attach
  };
}
