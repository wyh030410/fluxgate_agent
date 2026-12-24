<script>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowReactive, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { api, errorReason, uploadFile } from "@/shared/lib/api.js";
import { fn_fs2, isAbortError } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { fn_errorsLocalAuth, showError } from "@/shared/lib/diagnostics.js";
import { fn_fy, fn_hd2 } from "@/shared/lib/dramasStore.js";
import { fn_workbenchBatchProcess } from "@/shared/lib/modelSettings.js";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";
import { createStreamingText } from "@/ui/streaming-text/lib/staticThumb.js";
import { createDramaNavigator, fn_Ho, fn_Uo } from "@/copilot/lib/studioJobs.js";
import ActionDialog from "@/copilot/ActionDialog.vue";
import { fn_Ir, fn_textJobs } from "@/copilot/lib/textJobs.js";
import TextJobPanel from "@/pages/drama-detail/TextJobPanel.vue";
import EpisodeFlowChart from "@/pages/drama-detail/EpisodeFlowChart.vue";
import EpisodeDetailPanel from "@/pages/drama-detail/EpisodeDetailPanel.vue";
import PipelineToggle from "@/pages/drama-detail/PipelineToggle.vue";

const const_episodes = {
  get: arg => api.get(`/episodes/${arg}/script`),
  put: (arg, script_content) => api.put(`/episodes/${arg}/script`, {
    script_content
  }),
  upload: (arg, arg2) => uploadFile(`/episodes/${arg}/script/upload`, arg2)
};
const const_scriptRewriterChat = {
  run: (drama_id, episode_id, arg = {}, arg2, signal) => {
    const body = {
      drama_id,
      episode_id,
      ...(arg.instruction ? {
        instruction: arg.instruction
      } : {}),
      ...(arg.force ? {
        force: true
      } : {}),
      ...(arg.model ? {
        model: arg.model
      } : {}),
      ...(arg.config_id ? {
        config_id: arg.config_id
      } : {})
    };
    return arg2 || signal ? fn_fs2('/agent/script_rewriter/chat', {
      method: 'POST',
      body,
      signal,
      ...(arg2 || {})
    }) : api.post('/agent/script_rewriter/chat', body);
  },
  streamRun: (arg, arg2, arg3 = {}, arg4, arg5) => const_scriptRewriterChat.run(arg, arg2, arg3, arg4 || {}, arg5)
};
const const_dramas9 = {
  get: arg => api.get(`/dramas/${arg}/text-status`)
};
const const_pipelineEpisodes = {
  run: (arg, arg2 = {}) => api.post(`/pipeline/episodes/${arg}/review`, arg2),
  streamRun: (arg, body = {}, arg2, signal) => fn_fs2(`/pipeline/episodes/${arg}/review`, {
    method: 'POST',
    body,
    signal,
    ...(arg2 || {})
  }),
  get: arg => api.get(`/pipeline/episodes/${arg}/review`),
  instruction: (arg, issues) => api.post(`/pipeline/episodes/${arg}/review/instruction`, {
    issues
  }),
  summary: arg => api.get(`/pipeline/dramas/${arg}/reviews`)
};
</script>

<script setup>
const props = defineProps({
  drama: {
    type: Object,
    required: true
  }
});
const emit = defineEmits(['changed', 'goto', 'copilot-episode']);
const {
  t
} = useI18n();
const drama_id = computed(() => props.drama.id);
const dramaNavigator = createDramaNavigator({
  dramaId: () => drama_id.value,
  goto: arg => emit('goto', arg),
  onChanged: () => fn13(true)
});
const episodes = ref([]);
const state = ref(false);
const computedValue = computed(() => `fluxgate-agent:rewrite:openEp:${drama_id.value}`);
const selectedId = ref(null);
watch(selectedId, arg => emit('copilot-episode', arg), {
  immediate: true
});
const state2 = ref('script');
const ep = computed(() => selectedId.value ? episodes.value.find(episode => episode.episode_id === selectedId.value) ?? null : null);
const state3 = reactive({});
const state4 = reactive({});
const value = shallowReactive({});
const include_user_authored = ref(false);
const value2 = fn_textJobs(() => drama_id.value);
const list = ['queued', 'running'];
const value3 = fn_textJobs(() => drama_id.value);
const computedValue2 = computed(() => value2.active.value || value3.active.value);
const job = computed(() => value3.active.value ? value3.job.value : value2.job.value);
const state5 = ref(false);
const state6 = reactive({
  open: false,
  message: ''
});
const reviews = ref({});
const state7 = reactive({});
const state8 = reactive({});
const state9 = reactive({});
const state10 = reactive({});
const value4 = {};
const episode_id = ref(null);
const state11 = reactive({
  open: false,
  ep: null,
  instruction: '',
  count: 0
});
const state12 = reactive({
  active: false,
  text: '',
  step: 'starting'
});
const streamingText = createStreamingText(arg => {
  state12.active = arg.active;
  state12.text = arg.streamingText;
  state12.step = arg.step;
});
let value5 = null;
function fn(arg) {
  if (!arg) return false;
  if (state18.id === arg && !state18.done && state12.active) return true;
  if (value2.active.value) {
    const value10 = value2.slotOfEpisode(arg);
    if (value10 && value10.status === 'running') return true;
    const value11 = value2.job.value?.items.find(arg2 => arg2.episode_id === arg);
    if (value11 && value11.status === 'running') return true;
  }
  return false;
}
function fn2(arg) {
  return arg ? state18.id === arg && state12.active ? state12.text : value2.active.value && value2.slotOfEpisode(arg)?.text || '' : '';
}
function fn3(arg) {
  return arg ? state18.id === arg && state12.active ? state12.step || 'writing_script' : value2.active.value && value2.slotOfEpisode(arg)?.step || 'writing_script' : 'writing_script';
}
const {
  options,
  set
} = fn_Ir(() => props.drama);
const state13 = ref(false);
const state14 = reactive({
  open: false,
  message: ''
});
const computedValue3 = computed(() => value2.lastError.value ? fn_errorsLocalAuth(value2.lastError.value) : value2.error.value || '');
const open = ref(false);
const state15 = ref(null);
const modelValue = ref('');
const danger = ref(false);
const loading = ref(false);
const fileInputRef = ref(null);
let value6 = null;
const flowAreaRef = ref(null);
const state16 = ref(60);
const state17 = ref(true);
function fn4() {
  if (!selectedId.value || !flowAreaRef.value) {
    state17.value = false;
    return;
  }
  const value10 = flowAreaRef.value,
    element = value10.querySelector(`[data-flow-id="ep-node-${selectedId.value}"]`);
  if (!element) {
    state17.value = false;
    return;
  }
  const boundingClientRect = value10.getBoundingClientRect(),
    boundingClientRect2 = element.getBoundingClientRect();
  if (boundingClientRect2.right < boundingClientRect.left || boundingClientRect2.left > boundingClientRect.right) {
    state17.value = false;
    return;
  }
  state17.value = true;
  const value11 = boundingClientRect2.left + boundingClientRect2.width / 2 - boundingClientRect.left,
    count2 = 24;
  state16.value = Math.max(count2, Math.min(boundingClientRect.width - count2, value11));
}
const links = computed(() => !selectedId.value || !state17.value ? [] : [{
  from: `ep-node-${selectedId.value}`,
  to: 'ep-detail-anchor',
  tone: 'brand',
  active: false,
  noArrow: true,
  fromSide: 'bottom',
  toSide: 'top',
  fromAt: 0.5,
  toAt: 0.5
}]);
function fn5(arg) {
  return episodes.value.find(episode => episode.episode_id === arg) || null;
}
function fn6(arg) {
  const value10 = (props.drama.episodes || []).find(episode => episode.id === arg.episode_id);
  return String(value10?.content || '');
}
function fn7(arg) {
  if (state18.id === arg && !state18.done) return true;
  if (!value2.active.value) return false;
  const value10 = value2.job.value?.items.find(arg2 => arg2.episode_id === arg);
  return !!value10 && list.includes(value10.status);
}
function fn8(arg) {
  return value[arg] || (value[arg] = fn_Ho(async arg2 => {
    const value10 = await const_episodes.put(arg, arg2 ?? ''),
      value11 = fn5(arg);
    if (value11 && value10) {
      value11.has_script = !!value10.script_content;
      value11.script_source = value10.script_source;
      value11.script_stale = !!value10.script_stale;
    }
    if (reviews.value[arg]) {
      fn26();
    }
  }, {
    delay: 800,
    snapshot: () => state3[arg] ?? '',
    enabled: () => !!state4[arg] && !fn5(arg)?.locked,
    onError: arg2 => showError(arg2)
  })), value[arg];
}
function fn9(arg, arg2) {
  state3[arg] = arg2;
  fn8(arg).markSaved(arg2);
  fn13(true);
}
function fn10(arg) {
  return value[arg]?.status.value ?? 'idle';
}
function fn11(arg) {
  return value[arg]?.savedAt.value ?? null;
}
async function fn12() {
  await Promise.all(Object.values(value).map(item => item.flush()));
}
fn_Uo(fn12, () => {
  for (const item of Object.values(value)) {
    item.dispose();
  }
});
let value7 = {};
async function fn13(arg = false) {
  if (!arg) {
    state.value = true;
  }
  try {
    const value11 = await const_dramas9.get(drama_id.value);
    episodes.value = value11.episodes || [];
  } catch {
    episodes.value = (props.drama.episodes || []).map(episode => ({
      episode_id: episode.id,
      episode_number: episode.episode_number,
      title: episode.title,
      locked: !!episode.completed_at,
      has_source: !!episode.content,
      has_script: !!episode.script_content,
      script_source: episode.script_source || null,
      script_stale: false,
      storyboard_source: null,
      storyboard_count: 0,
      phase_key: episode.phase_key || null
    }));
  } finally {
    state.value = false;
  }
  const value10 = {},
    list2 = [];
  for (const episode of episodes.value) {
    value10[episode.episode_id] = `${episode.has_script}|${episode.script_source}|${episode.script_stale}`;
    if (value7[episode.episode_id] !== undefined && value7[episode.episode_id] !== value10[episode.episode_id]) {
      list2.push(episode.episode_id);
    }
  }
  value7 = value10;
  if (list2.length) {
    await fn17(list2);
  }
  fn26();
}
onMounted(async () => {
  await fn13();
  await value2.attach('rewrite');
  await value3.attach('review');
  fn14();
  window.addEventListener('resize', fn4, {
    passive: true
  });
  if (flowAreaRef.value) {
    flowAreaRef.value.addEventListener('scroll', fn4, {
      capture: true,
      passive: true
    });
  }
});
onBeforeUnmount(() => {
  if (value5) {
    value5.abort();
    value5 = null;
  }
  for (const item of Object.keys(value4)) {
    value4[item]?.abort();
    delete value4[item];
  }
  window.removeEventListener('resize', fn4);
  if (flowAreaRef.value) {
    flowAreaRef.value.removeEventListener('scroll', fn4, true);
  }
});
value2.onItemSaved(arg => {
  const value10 = Number(arg?.episodeId || 0);
  if (value10 && arg?.kind === 'script') {
    fn13(true).then(() => fn17([value10]));
  }
});
value3.onItemSaved(() => {
  fn26();
});
function fn14() {
  if (episodes.value.length === 0) return;
  try {
    const item = localStorage.getItem(computedValue.value);
    if (item) {
      const value11 = Number(item);
      if (episodes.value.find(episode => episode.episode_id === value11)) {
        fn15(value11);
        return;
      }
    }
  } catch {}
  const value10 = episodes.value.find(episode => !episode.has_script && !episode.locked);
  fn15((value10 ?? episodes.value[0]).episode_id);
}
watch(() => props.drama, () => {
  if (!state.value) {
    fn13(true);
  }
});
watch(drama_id, async (arg, arg2) => {
  !arg || arg === arg2 || (value5 && (value5.abort(), value5 = null), streamingText.abort(), selectedId.value = null, await fn13(), fn14());
});
watch(() => (value2.job.value?.items || []).filter(item => item.status === 'done').map(item => item.episode_id).join(','), (arg, arg2) => {
  if (!value2.active.value) return;
  const set2 = new Set(String(arg2 || '').split(',').filter(Boolean).map(Number)),
    value10 = String(arg || '').split(',').filter(Boolean).map(Number).filter(item => !set2.has(item));
  if (value10.length) {
    fn13(true).then(() => fn17(value10));
  }
});
watch(() => value2.job.value?.status, async (arg, arg2) => {
  if (!arg2 || !list.includes(arg2) || list.includes(arg)) return;
  await fn13(true);
  await fn17();
  emit('changed');
  const job2 = value2.job.value;
  if (arg === 'completed' && job2) {
    toast2.success(t('jobs.panel.summary', {
      done: job2.done,
      failed: job2.failed,
      skipped: job2.skipped
    }));
  }
});
watch(selectedId, () => {
  nextTick(fn4);
});
function fn15(value10) {
  if (selectedId.value && selectedId.value !== value10) {
    fn8(selectedId.value).flush();
  }
  selectedId.value = value10;
  state2.value = 'script';
  fn16(value10);
  if (reviews.value[value10]) {
    fn27(value10);
  }
  try {
    localStorage.setItem(computedValue.value, String(value10));
  } catch {}
}
function handleClose() {
  if (selectedId.value) {
    fn8(selectedId.value).flush();
  }
  selectedId.value = null;
  try {
    localStorage.removeItem(computedValue.value);
  } catch {}
}
function handleSelect(arg) {
  if (selectedId.value === arg) {
    handleClose();
  } else {
    fn15(arg);
  }
}
async function fn16(arg, arg2 = false) {
  const value10 = fn8(arg);
  if (!(state4[arg] && !arg2) && !(state4[arg] && (value10.isDirty() || value10.isSaving()))) try {
    const value11 = await const_episodes.get(arg);
    if (state4[arg] && (value10.isDirty() || value10.isSaving())) return;
    const script_content = value11.script_content ?? '';
    state3[arg] = script_content;
    state4[arg] = true;
    value10.markSaved(script_content);
    const value12 = fn5(arg);
    if (value12) {
      value12.script_stale = value11.script_stale;
      value12.has_script = !!value11.script_content;
      value12.script_source = value11.script_source;
    }
  } catch {
    if (!state4[arg]) {
      state3[arg] = '';
      state4[arg] = true;
    }
  }
}
async function fn17(arg) {
  const value10 = Object.keys(state4).map(Number).filter(item => state4[item] && (!arg || arg.includes(item)));
  await Promise.all(value10.map(item => fn16(item, true)));
}
function fn18(arg, arg2) {
  state3[arg.episode_id] = arg2;
  fn8(arg.episode_id).markDirty();
}
function fn19(arg) {
  return fn8(arg.episode_id).flush();
}
function fn20(value10) {
  state15.value = value10;
  modelValue.value = '';
  danger.value = false;
  open.value = true;
}
function handleCancel() {
  open.value = false;
  danger.value = false;
}
async function fn21(arg, arg2, arg3, arg4 = {
  kind: 'manual',
  count: 0
}) {
  if (value5) {
    value5.abort();
    value5 = null;
  }
  const abortController = new AbortController();
  value5 = abortController;
  fn22(arg, arg4);
  streamingText.begin('starting');
  if (arg3 || !arg.has_script || arg.script_source === 'ai') {
    open.value = false;
  }
  try {
    await fn8(arg.episode_id).flush();
    await const_scriptRewriterChat.run(drama_id.value, arg.episode_id, {
      instruction: arg2 || undefined,
      force: arg3 || undefined,
      ...(await fn_hd2())
    }, {
      onStep: arg5 => streamingText.setStep(arg5 || 'writing_script'),
      onTextReset: () => streamingText.resetText(),
      onTextDelta: arg5 => streamingText.pushDelta(arg5)
    }, abortController.signal);
  } catch (error) {
    return value5 === abortController && (value5 = null), streamingText.abort(), fn23(arg.episode_id), isAbortError(error) || abortController.signal.aborted ? 'cancelled' : errorReason(error) === 'user_authored' ? 'user_authored' : dramaNavigator.handle(error) ? 'job_running' : (showError(error), 'error');
  }
  if (value5 === abortController && (value5 = null), abortController.signal.aborted) return streamingText.abort(), fn23(arg.episode_id), 'cancelled';
  const value10 = fn5(arg.episode_id);
  if (value10) {
    value10.has_script = true;
    value10.script_source = 'ai';
    value10.script_stale = false;
  }
  try {
    const script_content = (await const_episodes.get(arg.episode_id))?.script_content ?? streamingText.state.streamingText;
    await streamingText.commit(script_content, {
      applyDraft: arg5 => {
        state3[arg.episode_id] = arg5;
        state4[arg.episode_id] = true;
      },
      markSaved: arg5 => {
        fn8(arg.episode_id).markSaved(arg5);
      }
    });
  } catch {
    streamingText.abort();
    if (state4[arg.episode_id]) {
      await fn16(arg.episode_id, true);
    }
  }
  return await fn13(true), emit('changed'), fn24(arg.episode_id), 'ok';
}
function handleCancelRewrite() {
  const id = state18.id;
  if (value5) {
    value5.abort();
    value5 = null;
  }
  streamingText.abort();
  if (id) {
    fn23(id);
  }
  toast2.info(t('streaming.cancelledTask'));
}
const state18 = reactive({
  id: null,
  startedAt: 0,
  expectedSec: 60,
  kind: 'manual',
  count: 0,
  epNumber: 0,
  done: false
});
let value8 = null;
function fn22(arg, arg2) {
  clearTimeout(value8);
  const episode_id2 = arg.episode_id,
    value10 = (state3[episode_id2] || '').length || (fn6(arg) || '').length || 3000;
  Object.assign(state18, {
    id: episode_id2,
    startedAt: Date.now(),
    expectedSec: Math.min(180, Math.max(40, 30 + value10 / 50)),
    kind: arg2?.kind === 'review' ? 'review' : 'manual',
    count: arg2?.count || 0,
    epNumber: arg.episode_number,
    done: false
  });
}
function fn23(arg) {
  if (state18.id === arg) {
    clearTimeout(value8);
    state18.id = null;
    state18.done = false;
  }
}
function fn24(arg) {
  if (state18.id === arg) {
    state18.done = true;
    clearTimeout(value8);
    value8 = setTimeout(() => fn23(arg), 1600);
  }
}
function fn25(arg) {
  if (!arg || state18.id !== arg) return null;
  const ep2 = String(state18.epNumber).padStart(2, '0');
  return {
    title: state18.kind === 'review' ? t('rewrite.progress.titleReview', {
      n: state18.count,
      ep: ep2
    }) : t('rewrite.progress.titleManual', {
      ep: ep2
    }),
    startedAt: state18.startedAt,
    expectedSec: state18.expectedSec,
    done: state18.done
  };
}
onBeforeUnmount(() => clearTimeout(value8));
async function handleConfirm() {
  const value10 = state15.value;
  if (!(!value10 || loading.value)) {
    loading.value = true;
    try {
      const value11 = await fn21(value10, modelValue.value.trim(), danger.value);
      if (value11 === 'ok') {
        open.value = false;
        danger.value = false;
        toast2.success(t('common.saved'));
      } else {
        if (value11 === 'cancelled') {
          open.value = false;
          danger.value = false;
        } else {
          if (value11 === 'user_authored') {
            open.value = true;
            danger.value = true;
          } else {
            if (value11 === 'job_running') {
              open.value = false;
            }
          }
        }
      }
    } finally {
      loading.value = false;
    }
  }
}
let count = 0;
async function fn26() {
  const value10 = ++count;
  try {
    const summaryResult = await const_pipelineEpisodes.summary(drama_id.value);
    if (value10 !== count) return;
    const value11 = {};
    for (const review of summaryResult?.reviews || []) {
      value11[review.episode_id] = review;
    }
    const value12 = selectedId.value,
      value13 = value12 ? reviews.value[value12] : null;
    reviews.value = value11;
    const value14 = value12 ? value11[value12] : null;
    if (value12 && value14 && (!value13 || value13.stale !== value14.stale || value13.created_at !== value14.created_at || !(value12 in state7))) {
      fn27(value12);
    }
  } catch {}
}
async function fn27(arg) {
  try {
    const value10 = await const_pipelineEpisodes.get(arg);
    state7[arg] = value10?.review ?? null;
  } catch {}
}
function fn28(arg) {
  if (!value3.active.value) return false;
  const value10 = value3.job.value?.items.find(arg2 => arg2.episode_id === arg);
  return !!value10 && list.includes(value10.status);
}
async function fn29(arg) {
  const episode_id2 = arg.episode_id;
  if (state8[episode_id2]) return;
  const abortController = new AbortController();
  value4[episode_id2] = abortController;
  state8[episode_id2] = true;
  state9[episode_id2] = 'starting';
  state10[episode_id2] = 0;
  try {
    await fn8(episode_id2).flush();
    const value10 = await const_pipelineEpisodes.streamRun(episode_id2, {
      drama_id: drama_id.value,
      ...(await fn_hd2())
    }, {
      onStep: (arg2, arg3) => {
        state9[episode_id2] = arg2 || 'reviewing_script';
        state10[episode_id2] = Number(arg3?.hintCount || 0);
      }
    }, abortController.signal);
    if (abortController.signal.aborted) return;
    const review = value10?.review ?? null;
    state7[episode_id2] = review;
    if (review) {
      reviews.value = {
        ...reviews.value,
        [episode_id2]: {
          episode_id: episode_id2,
          verdict: review.result?.verdict ?? null,
          issue_count: review.counts.total,
          major_count: review.counts.major,
          stale: review.stale,
          created_at: review.created_at
        }
      };
      toast2.success(review.result?.verdict === 'pass' && !review.counts.total ? t('review.donePass') : t('review.done', {
        n: review.counts.total
      }));
    }
    fn26();
  } catch (error) {
    if (isAbortError(error) || abortController.signal.aborted) return;
    if (!dramaNavigator.handle(error)) {
      showError(error);
    }
  } finally {
    if (value4[episode_id2] === abortController) {
      delete value4[episode_id2];
      state8[episode_id2] = false;
    }
  }
}
function fn30(arg) {
  const episode_id2 = arg?.episode_id;
  if (episode_id2) {
    if (value4[episode_id2]) {
      value4[episode_id2].abort();
      delete value4[episode_id2];
    }
    state8[episode_id2] = false;
    toast2.info(t('streaming.cancelledTask'));
  }
}
async function fn31(ep2, arg) {
  if (!(episode_id.value !== null || loading.value)) {
    episode_id.value = ep2.episode_id;
    try {
      await fn8(ep2.episode_id).flush();
      const {
          instruction
        } = await const_pipelineEpisodes.instruction(ep2.episode_id, arg),
        value10 = await fn21(ep2, instruction, false, {
          kind: 'review',
          count: arg.length
        });
      if (value10 === 'ok') {
        toast2.success(t('review.applied'));
      } else {
        if (value10 === 'user_authored') {
          Object.assign(state11, {
            open: true,
            ep: ep2,
            instruction,
            count: arg.length
          });
        }
      }
    } catch (error) {
      if (!dramaNavigator.handle(error)) {
        showError(error);
      }
      if (errorReason(error) === 'review_stale') {
        fn26();
      }
    } finally {
      episode_id.value = null;
    }
  }
}
async function handleConfirm2() {
  const {
    ep: ep2,
    instruction,
    count: count2
  } = state11;
  if (!(!ep2 || episode_id.value !== null)) {
    episode_id.value = ep2.episode_id;
    try {
      const value10 = await fn21(ep2, instruction, true, {
        kind: 'review',
        count: count2 || 0
      });
      if (value10 === 'ok') {
        toast2.success(t('review.applied'));
      }
      if (value10 !== 'user_authored') {
        state11.open = false;
      }
    } finally {
      episode_id.value = null;
    }
  }
}
const value9 = {
  no_script: () => t('review.batch.reason.no_script'),
  reviewed: () => t('review.batch.reason.reviewed'),
  not_found: () => t('review.batch.reason.not_found')
};
function fn32(arg) {
  const list2 = [t('review.batch.process', {
      n: arg?.episodes?.length ?? 0
    })],
    skipped = arg?.skipped || [];
  if (skipped.length) {
    const map = new Map();
    for (const item of skipped) {
      map.set(item.reason, (map.get(item.reason) || 0) + 1);
    }
    const value10 = [...map.entries()].map(([arg2, arg3]) => `${value9[arg2] ? value9[arg2]() : arg2} ${arg3}`);
    list2.push(t('review.batch.skipped', {
      n: skipped.length,
      reasons: value10.join(t('common.listJoin'))
    }));
  }
  return arg?.episodes?.length && list2.push(t('review.batch.concurrency', {
    n: arg.concurrency
  })), list2.join(`
`);
}
async function handleClick() {
  if (!(state5.value || computedValue2.value)) {
    state5.value = true;
    try {
      await fn12();
      const value10 = await value3.estimate({
        type: 'review'
      });
      if (!value10?.episodes?.length) {
        toast2.info(t('review.batch.nothing'));
        return;
      }
      state6.message = fn32(value10);
      state6.open = true;
    } catch (error) {
      if (fn_fy(error)) {
        toast2.error(t('workbench.job.unavailable'));
      } else {
        showError(error);
      }
    } finally {
      state5.value = false;
    }
  }
}
async function handleConfirm3() {
  await fn12();
  await value3.start({
    type: 'review'
  });
  state6.open = false;
  if (value3.lastError.value) {
    if (!dramaNavigator.handle(value3.lastError.value)) {
      showError(value3.lastError.value);
    }
    value3.lastError.value = null;
    value3.error.value = null;
  }
}
async function onResume() {
  try {
    await value3.resume();
  } catch (error) {
    showError(error);
  }
}
watch(() => (value3.job.value?.items || []).filter(item => item.status === 'done').map(item => item.episode_id).join(','), (arg, arg2) => {
  if (arg !== arg2 && value3.job.value) {
    fn26();
  }
});
watch(() => value3.job.value?.status, async (arg, arg2) => {
  if (!arg2 || !list.includes(arg2) || list.includes(arg)) return;
  await fn26();
  const value10 = selectedId.value;
  if (value10 && reviews.value[value10]) {
    fn27(value10);
  }
  const job2 = value3.job.value;
  if (arg === 'completed' && job2) {
    toast2.success(t('jobs.panel.summary', {
      done: job2.done,
      failed: job2.failed,
      skipped: job2.skipped
    }));
  }
});
async function handleClick2() {
  if (!(state13.value || value2.active.value)) {
    state13.value = true;
    try {
      await fn12();
      const value10 = await value2.estimate({
        type: 'rewrite',
        include_user_authored: include_user_authored.value
      });
      if (!value10?.episodes?.length) {
        toast2.info(fn_workbenchBatchProcess(t, value10) || t('rewrite.batch.nothing'));
        return;
      }
      state14.message = fn_workbenchBatchProcess(t, value10);
      state14.open = true;
    } catch (error) {
      if (fn_fy(error)) {
        toast2.error(t('workbench.job.unavailable'));
      } else {
        showError(error);
      }
    } finally {
      state13.value = false;
    }
  }
}
async function handleConfirm4() {
  await fn12();
  await value2.start({
    type: 'rewrite',
    include_user_authored: include_user_authored.value
  });
  state14.open = false;
  if (value2.lastError.value && dramaNavigator.handle(value2.lastError.value)) {
    value2.lastError.value = null;
    value2.error.value = null;
  }
}
async function onResume2() {
  try {
    await value2.resume();
  } catch (error) {
    showError(error);
  }
}
function fn33(arg) {
  value6 = arg;
  fileInputRef.value?.click();
}
async function handleChange(arg) {
  const value10 = arg.target.files?.[0];
  if (!value10 || !value6) return;
  const value11 = value6;
  value6 = null;
  try {
    const value12 = await const_episodes.upload(value11.episode_id, value10),
      value13 = fn5(value11.episode_id);
    if (value13) {
      value13.has_script = !!value12.script_content;
      value13.script_source = value12.script_source;
      value13.script_stale = value12.script_stale;
    }
    state3[value11.episode_id] = value12.script_content ?? '';
    state4[value11.episode_id] = true;
    fn8(value11.episode_id).markSaved(value12.script_content ?? '');
    toast2.success(t('rewrite.episode.uploadOk'));
    fn26();
    emit('changed');
  } catch (error) {
    showError(error);
  } finally {
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
}
</script>

<template>
  <div class="rewrite-stage">
    <div class="rewrite-toolbar card">
      <div class="rewrite-toolbar-left">
        <span class="rewrite-toolbar-title">{{ t('rewrite.episodeList.title') }}</span>
        <span class="rewrite-toolbar-count">{{ episodes.length }} {{ t('rewrite.episodeList.total') }}</span>
      </div>
      <div class="rewrite-toolbar-right">
        <PipelineToggle
          :model-value="options.shootability"
          :label="t('review.shootability.label')"
          :tip="t('review.shootability.tip')"
          @update:modelValue="set('shootability', $event)"
        />
        <button
          type="button"
          class="btn review-all-btn"
          :disabled="computedValue2 || state5 || episodes.length === 0"
          @click="handleClick"
        ><span v-if="state5 || value3.starting.value" class="ring-spinner sm" /> {{ t('review.batch.run') }}</button>
        <span class="rewrite-toolbar-sep" aria-hidden="true" />
        <label class="rewrite-toggle" :title="t('rewrite.batch.includeEdited')">
          <input v-model="include_user_authored" type="checkbox" class="sr-only">
          <span class="toggle-track" :class="{ on: include_user_authored }">
            <span class="toggle-thumb" />
          </span>
          <span class="toggle-label">{{ t('rewrite.batch.includeEdited') }}</span>
        </label>
        <button
          type="button"
          class="btn btn-primary rewrite-all-btn"
          :disabled="computedValue2 || state13 || episodes.length === 0"
          @click="handleClick2"
        ><span v-if="state13 || value2.starting.value" class="ring-spinner sm" /> {{ t('rewrite.batch.rewriteAll') }}</button>
      </div>
    </div>
    <Transition name="ep-expand">
      <div v-if="computedValue3" class="rewrite-job-error" role="alert">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{{ computedValue3 }}</span>
      </div>
    </Transition>
    <TextJobPanel
      v-if="value2.job.value"
      :job="value2.job.value"
      :live-summary="value2.liveSummary.value"
      :on-cancel="value2.cancel"
      :on-resume="onResume2"
    />
    <TextJobPanel
      v-if="value3.job.value"
      :job="value3.job.value"
      :live-summary="value3.liveSummary.value"
      :title="t('review.batch.title')"
      :on-cancel="value3.cancel"
      :on-resume="onResume"
    />
    <div v-if="episodes.length === 0 &amp;&amp; !state" class="rewrite-empty">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
      <p>{{ t('rewrite.episodeList.empty') }}</p>
      <button type="button" class="btn btn-sm" @click="$emit('goto', 'plan')">{{ t('rewrite.flow.goPlan') }}</button>
    </div>
    <div v-else-if="state" class="rewrite-flow-skeleton">
      <div v-for="item in 4" :key="item" class="rewrite-node-skeleton" />
    </div>
    <div v-else ref_key="flowAreaRef" ref="flowAreaRef" class="rewrite-flow-area">
      <FlowLinks
        v-if="selectedId &amp;&amp; state17"
        :links="links"
        direction="vertical"
        :animate="false"
        :arrow="false"
        :curvature="0.4"
      />
      <EpisodeFlowChart
        :episodes="episodes"
        :selected-id="selectedId"
        :job="job"
        :reviews="reviews"
        :busy-ids="state18.id ? [state18.id] : []"
        @select="handleSelect"
      />
      <div v-if="!selectedId &amp;&amp; episodes.length > 0" class="rewrite-flow-hint"><svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        >
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg> {{ t('rewrite.flow.hint') }}</div>
      <Transition name="panel-slide">
        <div v-if="selectedId &amp;&amp; ep" :key="selectedId" class="ep-detail-wrapper">
          <div
            v-if="state17"
            class="ep-detail-anchor"
            data-flow-id="ep-detail-anchor"
            :style="{ left: `${state16}px` }"
            aria-hidden="true"
          />
          <EpisodeDetailPanel
            :ep="ep"
            :draft="state3[selectedId] ?? ''"
            :flush-draft="() => fn8(selectedId).flush()"
            @assistant-applied="fn9(selectedId, $event)"
            :draft-loaded="!!state4[selectedId]"
            :draft-status="fn10(selectedId)"
            :draft-saved-at="fn11(selectedId)"
            :source-text="fn6(ep)"
            :has-script="ep.has_script"
            :has-source="ep.has_source"
            :is-busy="fn7(selectedId)"
            :streaming="fn(selectedId)"
            :streaming-text="fn2(selectedId)"
            :streaming-step="fn3(selectedId)"
            :can-cancel-stream="state18.id === selectedId &amp;&amp; !state18.done"
            :review="state7[selectedId] ?? null"
            :review-running="!!state8[selectedId]"
            :review-step="state9[selectedId] || 'reviewing_script'"
            :review-hint-count="state10[selectedId] || 0"
            :review-applying="episode_id === selectedId"
            :review-queued="fn28(selectedId)"
            :rewrite-progress="fn25(selectedId)"
            flow-id="ep-detail"
            @review="fn29(ep)"
            @cancel-review="fn30(ep)"
            @apply-review="fn31(ep, $event)"
            @rewrite="fn20(ep)"
            @cancel-rewrite="handleCancelRewrite"
            @upload="fn33(ep)"
            @close="handleClose"
            @input="fn18(ep, $event)"
            @retry-save="fn19(ep)"
          />
        </div>
      </Transition>
    </div>
    <ActionDialog
      v-model="modelValue"
      :open="open"
      :title="t('rewrite.episode.rewrite')"
      :message="danger ? t('rewrite.episode.confirmOverwrite') : ''"
      input="line"
      :placeholder="t('rewrite.episode.instructionPlaceholder')"
      :confirm-text="danger ? t('rewrite.episode.overwrite') : t('rewrite.episode.rewrite')"
      :danger="danger"
      :loading="loading"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
    <ActionDialog
      :open="state14.open"
      :title="t('rewrite.batch.confirmTitle')"
      :message="state14.message"
      :confirm-text="t('rewrite.batch.start')"
      :loading="value2.starting.value"
      @confirm="handleConfirm4"
      @cancel="state14.open = false"
    />
    <ActionDialog
      :open="state6.open"
      :title="t('review.batch.run')"
      :message="state6.message"
      :confirm-text="t('review.batch.start')"
      :loading="value3.starting.value"
      @confirm="handleConfirm3"
      @cancel="state6.open = false"
    />
    <ActionDialog
      :open="state11.open"
      :title="t('review.apply')"
      :message="t('rewrite.episode.confirmOverwrite')"
      :confirm-text="t('rewrite.episode.overwrite')"
      danger=""
      :loading="episode_id !== null"
      @confirm="handleConfirm2"
      @cancel="state11.open = false"
    />
    <input
      ref_key="fileInputRef"
      ref="fileInputRef"
      type="file"
      accept=".txt,.md"
      style="display:none"
      @change="handleChange"
    >
  </div>
</template>

<style scoped>
.rewrite-stage {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0;
}

.rewrite-stage .card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
}

.rewrite-toolbar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 16px;
}

.rewrite-toolbar-left {
  align-items: center;
  display: flex;
  gap: 8px;
}

.rewrite-toolbar-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 600;
}

.rewrite-toolbar-count {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 12px;
}

.rewrite-toolbar-right {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 10px;
  margin-left: auto;
}

.rewrite-toggle {
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.toggle-track {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: none;
  flex-shrink: 0;
  height: 16px;
  position: relative;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
  width: 30px;
}

.toggle-track.on {
  background: var(--action-primary);
  border-color: var(--action-primary);
}

.toggle-thumb {
  background: var(--action-primary-text);
  border-radius: 50%;
  height: 10px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform var(--sh-dur-panel) var(--sh-ease);
  width: 10px;
}

.toggle-track.on .toggle-thumb {
  transform: translate(14px);
}

.toggle-label {
  color: var(--text-2);
  font-size: 12px;
}

@media (prefers-reduced-motion:reduce) {
  .toggle-thumb,
  .toggle-track {
    transition: none;
  }
}

.review-all-btn,
.rewrite-all-btn {
  flex-shrink: 0;
}

.rewrite-toolbar-sep {
  background: var(--border);
  flex-shrink: 0;
  height: 18px;
  width: 1px;
}

.rewrite-job-error {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--error);
  display: flex;
  font-size: 12.5px;
  gap: 8px;
  padding: 8px 12px;
}

.rewrite-job-error svg {
  flex-shrink: 0;
}

.rewrite-empty {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  color: var(--text-3);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 32px 24px;
  text-align: center;
}

.rewrite-empty svg {
  display: none;
}

.rewrite-empty p {
  font-size: 13px;
  margin: 0;
}

.rewrite-flow-skeleton {
  display: flex;
  gap: 24px;
  padding: 16px 4px;
}

.rewrite-node-skeleton {
  animation: sk-shimmer 1.6s ease-in-out infinite;
  background: var(--overlay-track);
  border-radius: var(--sh-radius-md);
  flex-shrink: 0;
  height: 64px;
  width: 128px;
}

@keyframes sk-shimmer {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .rewrite-node-skeleton {
    animation: none;
  }
}

.rewrite-flow-area {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 12px 16px;
  position: relative;
}

.rewrite-flow-hint {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: 12px;
  gap: 6px;
  opacity: .7;
  padding: 4px 4px 8px;
}

.rewrite-flow-hint svg {
  flex-shrink: 0;
}

.ep-detail-wrapper {
  margin-top: 20px;
  position: relative;
}

.ep-detail-anchor {
  background: var(--brand);
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--brand-glow);
  height: 10px;
  pointer-events: none;
  position: absolute;
  top: -6px;
  transform: translate(-50%);
  transition: left .22s var(--ease-out);
  width: 10px;
  z-index: 2;
}

.panel-slide-enter-active {
  transition: opacity .2s var(--ease-out),transform .22s var(--ease-out);
}

.panel-slide-leave-active {
  transition: opacity .15s var(--ease-out),transform .18s var(--ease-out);
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion:reduce) {
  .panel-slide-enter-active,
  .panel-slide-leave-active {
    transition: none;
  }
}

.ep-expand-enter-active {
  max-height: 200px;
  overflow: hidden;
  transition: opacity .2s var(--ease-out),max-height .25s var(--ease-out);
}

.ep-expand-leave-active {
  max-height: 200px;
  overflow: hidden;
  transition: opacity .15s var(--ease-out),max-height .2s var(--ease-out);
}

.ep-expand-enter-from,
.ep-expand-leave-to {
  max-height: 0 !important;
  opacity: 0;
}

@media (prefers-reduced-motion:reduce) {
  .ep-expand-enter-active,
  .ep-expand-leave-active {
    transition: none;
  }
}
</style>
