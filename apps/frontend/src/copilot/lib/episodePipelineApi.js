import { computed, ref, watch } from "vue";
import { api } from "@/shared/lib/api.js";

function fn_pipelineEpisodes(arg, arg2 = {}) {
  const uRLSearchParams = new URLSearchParams();
  if (arg2.refLimit) {
    uRLSearchParams.set('ref_limit', String(arg2.refLimit));
  }
  if (arg2.configId) {
    uRLSearchParams.set('config_id', String(arg2.configId));
  }
  if (arg2.model) {
    uRLSearchParams.set('model', arg2.model);
  }
  const string = uRLSearchParams.toString();
  return api.get(`/pipeline/episodes/${arg}/shot-risks${string ? `?${string}` : ''}`);
}

export function fn_Mr(arg, arg2 = {}) {
  const report = ref(null),
    loading = ref(false),
    error = ref(null);
  let count = 0;
  const computedValue = computed(() => {
    const id = arg();
    return !id || arg2.enabled && !arg2.enabled() ? null : {
      id,
      refLimit: arg2.refLimit?.() ?? null
    };
  });
  async function refresh() {
    const value = computedValue.value;
    if (!value) return report.value = null, null;
    const value2 = ++count;
    loading.value = true;
    try {
      const value3 = await fn_pipelineEpisodes(value.id, {
        refLimit: value.refLimit
      });
      return value2 === count && (report.value = value3, error.value = null), value3;
    } catch (value3) {
      return value2 === count && (error.value = value3), null;
    } finally {
      if (value2 === count) {
        loading.value = false;
      }
    }
  }
  watch(() => computedValue.value ? `${computedValue.value.id}:${computedValue.value.refLimit ?? ''}` : '', arg3 => {
    if (!arg3 || report.value?.episode_id !== computedValue.value?.id) {
      report.value = null;
    }
    if (arg3) {
      refresh();
    } else {
      count++;
      loading.value = false;
    }
  }, {
    immediate: true
  });
  const segments = computed(() => report.value?.segments || []),
    byStoryboardId = computed(() => {
      const value = {};
      for (const segment of segments.value) {
        value[segment.storyboard_id] = segment;
      }
      return value;
    }),
    byNumber = computed(() => {
      const value = {};
      for (const segment of segments.value) {
        value[segment.number] = segment;
      }
      return value;
    }),
    hardest = computed(() => report.value?.hardest || []),
    hardestNumbers = computed(() => hardest.value.map(item => item.number));
  function riskOf(arg3) {
    return arg3 && byStoryboardId.value[arg3] || null;
  }
  return {
    report,
    segments,
    byStoryboardId,
    byNumber,
    hardest,
    hardestNumbers,
    riskOf,
    loading,
    error,
    refresh
  };
}
