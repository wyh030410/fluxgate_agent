<script setup>
import { ArrowUpRightIcon, ClapperboardIcon, FileUpIcon, LoaderCircleIcon, LockIcon, RotateCcwIcon, StarsIcon } from "lucide-vue-next";
import { computed, onActivated, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_wE } from "@/vendor/nuxt.js";
import { episodeAPI } from "@/shared/lib/api.js";
import { isAbortError } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI, fn_dxe, fn_fy, fn_uxe } from "@/shared/lib/dramasStore.js";
import { fn_bxe, fn_kxe, fn_mxe, fn_vxe, fn_workbenchBatchProcess, fn_yxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";
import { createDramaNavigator } from "@/copilot/lib/studioJobs.js";
import { useCopilotBridge } from "@/copilot/lib/copilotBridge.js";
import ActionDialog from "@/copilot/ActionDialog.vue";
import { fn_Ir, fn_textJobs } from "@/copilot/lib/textJobs.js";
import { fn_Mr } from "@/copilot/lib/episodePipelineApi.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import PipelineToggle from "@/pages/drama-detail/PipelineToggle.vue";
import BranchAnchor from "@/pages/drama-detail/BranchAnchor.vue";
import EpisodeRail from "@/pages/drama-detail/EpisodeRail.vue";
import TextJobSlot from "@/pages/drama-detail/TextJobSlot.vue";
import RulePlanCard from "@/pages/drama-detail/RulePlanCard.vue";
import AiPlanCard from "@/pages/drama-detail/AiPlanCard.vue";
import ShotRiskStrip from "@/pages/drama-detail/ShotRiskStrip.vue";
import ShotListCard from "@/pages/drama-detail/ShotListCard.vue";

const props = defineProps({
  drama: {
    type: Object,
    default: null
  },
  focusEpisodeId: {
    type: Number,
    default: null
  },
  shotsTick: {
    type: Number,
    default: 0
  }
});
const emit = defineEmits(['changed', 'goto', 'copilot-storyboard']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.drama?.id || null);
const state = ref(null);
const state2 = ref(false);
function fn(arg) {
  return t('workbench.epShort', {
    n: String(arg).padStart(2, '0')
  });
}
function fn2(arg) {
  return fn_yxe(arg, locale.value);
}
function fn3(arg) {
  const value5 = Math.round(Number(arg) || 0);
  return `${Math.floor(value5 / 60)}:${String(value5 % 60).padStart(2, '0')}`;
}
const episodes = computed(() => (state.value?.episodes || []).map(episode => ({
  ...episode,
  id: episode.episode_id
})));
const computedValue2 = computed(() => ({
  total: episodes.value.length,
  planned: episodes.value.filter(episode => episode.segment_count > 0).length,
  segments: episodes.value.reduce((total, item) => total + (item.segment_count || 0), 0),
  duration: episodes.value.reduce((total, item) => total + (item.total_duration || 0), 0)
}));
function nodeClass(arg) {
  return [arg.locked ? 'sbn-locked' : '', arg.segment_count ? 'sbn-has' : 'sbn-empty'];
}
function nodeLabel(arg) {
  return `${fn(arg.number)} ${arg.title || ''} ${arg.segment_count || 0}${t('storyboardStage.segUnit')}`;
}
const computedValue3 = computed(() => `drama:${computedValue.value}:storyboard-ep`);
const selectedId = ref(null);
const computedValue4 = computed(() => episodes.value.find(episode => episode.id === selectedId.value) || null);
const links = computed(() => selectedId.value ? [{
  from: `flow-ep-${selectedId.value}`,
  to: 'sb-panel',
  tone: 'brand',
  active: true,
  fromSide: 'bottom',
  toSide: 'top'
}] : []);
const state3 = reactive({});
const loading = ref(false);
const plans = computed(() => selectedId.value && state3[selectedId.value] || null);
const state4 = reactive({});
const computedValue5 = computed(() => {
  const storyboard_source = state4[selectedId.value]?.storyboard_source;
  return storyboard_source === 'import' ? t('storyboardStage.sourceImport') : storyboard_source === 'user' ? t('storyboardStage.sourceUser') : '';
});
const {
  options,
  set
} = fn_Ir(() => props.drama);
const {
  report,
  loading: loading2,
  refresh
} = fn_Mr(() => selectedId.value, {
  enabled: () => !!(options.value.shootability && computedValue4.value?.segment_count)
});
function fn4(value5) {
  if (value5 !== selectedId.value) {
    selectedId2.value = null;
  }
  selectedId.value = value5;
  fn_vxe(computedValue3.value, String(value5));
  fn6(value5);
}
const state5 = reactive({});
const loading3 = ref(false);
const selectedId2 = ref(null);
const shots = computed(() => selectedId.value ? state5[selectedId.value] || [] : []);
async function fn5(arg) {
  if (arg) {
    if (!state5[arg]) {
      loading3.value = true;
    }
    try {
      state5[arg] = (await episodeAPI.storyboards(arg)) || [];
    } catch {
      if (!state5[arg]) {
        state5[arg] = [];
      }
    } finally {
      loading3.value = false;
    }
    if (arg === selectedId.value && selectedId2.value && !state5[arg].some(item => item.id === selectedId2.value)) {
      selectedId2.value = null;
    }
  }
}
function handleApplied({
  id,
  field,
  text
}) {
  const value5 = shots.value.find(shot => shot.id === id);
  if (value5) {
    value5[field] = text;
  }
  fn5(selectedId.value);
}
watch(() => props.shotsTick, () => fn5(selectedId.value));
watch([selectedId, selectedId2], ([episodeId, shotId]) => emit('copilot-storyboard', {
  episodeId,
  shotId
}), {
  immediate: true
});
const value = useCopilotBridge().onReveal(arg => arg.type !== 'storyboard_field' || !shots.value.some(shot => shot.id === arg.id) ? false : (selectedId2.value = arg.id, true));
let value2 = null;
watch(() => [props.focusEpisodeId, episodes.value.length], ([arg]) => {
  if (!arg) {
    value2 = null;
    return;
  }
  arg === value2 || !episodes.value.some(episode => episode.id === arg) || (value2 = arg, arg !== selectedId.value && fn4(arg));
});
async function fn6(arg) {
  if (arg) {
    fn5(arg);
    if (!state3[arg]) {
      loading.value = true;
    }
    try {
      state3[arg] = await dramaOverviewAPI.storyboardPlans(arg);
    } catch (error) {
      if (!state3[arg]) {
        showError(error);
      }
    } finally {
      loading.value = false;
    }
    dramaOverviewAPI.scriptStatus(arg).then(result => {
      state4[arg] = result;
    }).catch(() => {});
  }
}
async function fn7() {
  const value5 = computedValue.value;
  if (value5) {
    state2.value = true;
    try {
      if (state.value = await dramaOverviewAPI.storyboardOverview(value5), !computedValue4.value && episodes.value.length) {
        const value6 = Number(fn_bxe(computedValue3.value, '0')),
          value7 = episodes.value.find(episode => episode.id === value6) || episodes.value.find(episode => !episode.locked) || episodes.value[0];
        fn4(value7.id);
      } else {
        if (selectedId.value) {
          fn6(selectedId.value);
        }
      }
    } catch (error) {
      if (!state.value) {
        showError(error);
      }
    } finally {
      state2.value = false;
    }
  }
}
async function fn8() {
  await fn7();
  refresh();
  emit('changed');
}
const state6 = reactive({});
const state7 = reactive({});
const value3 = {};
function fn9(arg) {
  return !!state6[arg];
}
function fn10(arg) {
  return state6[arg] || null;
}
function fn11(arg) {
  const savedShots = state7[arg]?.savedShots || 0;
  return savedShots > 0 ? t('streaming.storyboardsSaved', {
    n: savedShots
  }) : '';
}
function fn12(arg) {
  if (value3[arg]) {
    value3[arg].abort();
    delete value3[arg];
  }
  state6[arg] = null;
  toast2.info(t('streaming.cancelledTask'));
}
onBeforeUnmount(() => {
  value();
  for (const item of Object.keys(value3)) {
    value3[item]?.abort();
    delete value3[item];
  }
});
const state8 = reactive({
  open: false,
  message: '',
  resolve: null
});
function fn13(arg) {
  return new Promise(resolve => {
    const target = arg?.data?.target;
    state8.message = t(target === 'script' ? 'workbench.overwriteScriptMsg' : target === 'storyboard' ? 'workbench.overwriteStoryboardMsg' : 'workbench.overwriteMsg');
    state8.resolve = arg2 => {
      state8.open = false;
      state8.resolve = null;
      resolve(arg2);
    };
    state8.open = true;
  });
}
async function fn14(arg, arg2, arg3, arg4) {
  if (state6[arg]) return;
  state6[arg] = arg2;
  state7[arg] = {
    step: 'starting',
    hintCount: 0,
    savedShots: 0
  };
  const fn18 = arg5 => ({
    onStep: (arg6, arg7) => {
      arg5.signal.aborted || !state7[arg] || (state7[arg].step = arg6 || 'starting', state7[arg].hintCount = Number(arg7?.hintCount || 0));
    },
    onItemSaved: arg6 => {
      arg5.signal.aborted || !state7[arg] || (arg6?.kind === 'storyboards' ? (state7[arg].savedShots = (state7[arg].savedShots || 0) + Number(arg6?.count || 0), fn7(), fn6(arg)) : arg6?.kind === 'storyboard_plan' && fn6(arg));
    }
  });
  let abortController = new AbortController();
  value3[arg] = abortController;
  try {
    try {
      await arg3(false, fn18(abortController), abortController.signal);
    } catch (error) {
      if (isAbortError(error) || abortController.signal.aborted) return;
      if (fn_dxe(error) !== 'user_authored') throw error;
      if (state6[arg] = null, delete value3[arg], !(await fn13(error))) return;
      state6[arg] = arg2;
      state7[arg] = {
        step: 'starting',
        hintCount: 0,
        savedShots: 0
      };
      abortController = new AbortController();
      value3[arg] = abortController;
      await arg3(true, fn18(abortController), abortController.signal);
    }
    if (abortController.signal.aborted) return;
    toast2.success(t(arg4));
    if (arg2 !== 'ai') {
      fn_kxe(arg);
    }
  } catch (error) {
    if (isAbortError(error) || abortController.signal.aborted) return;
    fn15(error);
  } finally {
    if (value3[arg] === abortController) {
      delete value3[arg];
      state6[arg] = null;
    }
    fn8();
  }
}
const dramaNavigator = createDramaNavigator({
  dramaId: () => computedValue.value,
  goto: arg => emit('goto', arg)
});
function fn15(arg) {
  const value5 = fn_dxe(arg);
  if (!dramaNavigator.handle(arg)) {
    if (fn_uxe(arg)) {
      toast2.error(t('workbench.lockedToast'));
    } else {
      if (value5 === 'no_ai_plan') {
        toast2.error(t('storyboardStage.err.noPlan'));
      } else {
        if (value5 === 'ai_plan_stale') {
          toast2.error(t('storyboardStage.err.stale'));
        } else {
          if (value5 === 'ai_plan_incomplete') {
            toast2.error(t('storyboardStage.err.incomplete'));
          } else {
            if (value5 === 'no_script') {
              toast2.error(t('storyboardStage.noScript'));
            } else {
              showError(arg);
            }
          }
        }
      }
    }
  }
}
const state9 = reactive({
  open: false,
  kind: 'regen',
  text: ''
});
function handleClick() {
  state9.kind = 'regen';
  state9.text = '';
  state9.open = true;
}
function handleRun() {
  state9.kind = 'ai';
  state9.text = '';
  state9.open = true;
}
function handleConfirm() {
  const value5 = computedValue4.value;
  if (!value5) return;
  const value6 = state9.text.trim();
  state9.open = false;
  if (state9.kind === 'ai') {
    fn14(value5.id, 'ai', (arg, arg2, arg3) => dramaOverviewAPI.streamRunAiPlan(value5.id, value6 || undefined, arg2, arg3), 'storyboardStage.ai.done');
  } else {
    fn14(value5.id, 'regen', (force, arg, arg2) => dramaOverviewAPI.streamRegenerateStoryboard(computedValue.value, value5.id, {
      instruction: value6 || undefined,
      force
    }, arg, arg2), 'storyboardStage.regenDone');
  }
}
const state10 = reactive({
  open: false,
  text: ''
});
function handleClick2() {
  state10.text = '';
  state10.open = true;
}
function handleConfirm2() {
  const value5 = computedValue4.value,
    value6 = state10.text.trim();
  !value5 || !value6 || (state10.open = false, fn14(value5.id, 'import', (arg, arg2, arg3) => dramaOverviewAPI.streamImportStoryboard(computedValue.value, value5.id, value6, arg, {}, arg2, arg3), 'storyboardStage.importDone'));
}
function handleAdopt() {
  const value5 = computedValue4.value;
  if (value5) {
    fn14(value5.id, 'adopt', (arg, arg2, arg3) => arg2 ? dramaOverviewAPI.streamAdoptAiPlan(computedValue.value, value5.id, arg, {}, arg2, arg3) : dramaOverviewAPI.adoptAiPlan(computedValue.value, value5.id, arg), 'storyboardStage.ai.adopted');
  }
}
function fn16(arg) {
  fn_wE(fn_mxe(computedValue.value, arg.number, 'videos'));
}
const job = fn_textJobs(() => computedValue.value);
const state11 = ref('');
const state12 = reactive({
  open: false,
  type: 'storyboard',
  message: ''
});
const label = computed(() => job.job.value?.type === 'advisor' ? t('storyboardStage.batchAdvisorJob') : t('storyboardStage.batchStoryboardJob'));
async function fn17(type) {
  if (!(state11.value || job.active.value)) {
    state11.value = type;
    try {
      const value5 = await job.estimate({
        type
      });
      if (!value5?.episodes?.length) {
        toast2.info(fn_workbenchBatchProcess(t, value5) || t('storyboardStage.nothingToDo'));
        return;
      }
      state12.type = type;
      state12.message = fn_workbenchBatchProcess(t, value5);
      state12.open = true;
    } catch (error) {
      if (fn_fy(error)) {
        toast2.error(t('workbench.job.unavailable'));
      } else {
        showError(error);
      }
    } finally {
      state11.value = '';
    }
  }
}
async function handleConfirm3() {
  const value5 = await job.start({
    type: state12.type
  });
  if (state12.open = false, !value5) {
    if (dramaNavigator.handle(job.lastError.value)) return;
    const error = job.error.value;
    if (error) {
      toast2.error(/404|Unexpected token|not valid JSON/i.test(error) ? t('workbench.job.unavailable') : error);
    }
  }
}
watch(() => job.job.value?.status, (arg, arg2) => {
  if (!(!arg2 || !['queued', 'running'].includes(arg2) || ['queued', 'running'].includes(arg))) {
    for (const item of Object.keys(state3)) {
      delete state3[item];
    }
    fn7().then(refresh);
    emit('changed');
    if (arg === 'completed') {
      toast2.success(t('storyboardStage.batchDone'));
    }
  }
});
let value4 = null;
job.onItemSaved(() => {
  if (!value4) {
    value4 = setTimeout(() => {
      value4 = null;
      fn7();
      if (selectedId.value) {
        fn6(selectedId.value);
      }
    }, 200);
  }
});
watch(() => job.job.value?.items?.filter(arg => arg.status === 'done').length, (arg, arg2) => {
  if (arg && arg !== arg2 && job.active.value) {
    fn7();
  }
});
onMounted(async () => {
  fn7();
  await job.attach('storyboard');
  if (!job.job.value) {
    await job.attach('advisor');
  }
});
onActivated(async () => {
  emit('copilot-storyboard', {
    episodeId: selectedId.value,
    shotId: selectedId2.value
  });
  if (state.value) {
    fn7().then(refresh);
  }
  if (!job.active.value) {
    await job.attach('storyboard');
    if (!job.job.value) {
      await job.attach('advisor');
    }
  }
});
watch(computedValue, () => {
  state.value = null;
  selectedId.value = null;
  selectedId2.value = null;
  for (const item of Object.keys(state3)) {
    delete state3[item];
  }
  for (const item of Object.keys(state5)) {
    delete state5[item];
  }
  fn7();
});
</script>

<template>
  <div class="stage-wrap">
    <div class="stage-bar">
      <div class="stage-bar-meta">
        <span><b>{{ computedValue2.planned }}</b>/ {{ computedValue2.total }} {{ t('storyboardStage.planned') }}</span>
        <span><b>{{ computedValue2.segments }}</b>{{ t('storyboardStage.segUnit') }}</span>
        <span class="mono">{{ fn2(computedValue2.duration) }}</span>
      </div>
      <div class="stage-bar-actions">
        <Tip :text="t('storyboardStage.batchStoryboardTip')">
          <button
            type="button"
            class="btn"
            :disabled="job.active.value || !!state11 || !computedValue2.total"
            @click="fn17('storyboard')"
          >
            <span class="btn-busy-wrap" :class="{ busy: state11 === 'storyboard' }">
              <ClapperboardIcon :size="14" />
              <span>{{ t('storyboardStage.batchStoryboard') }}</span>
              <LoaderCircleIcon v-if="state11 === 'storyboard'" :size="14" class="animate-spin btn-spin" />
            </span>
          </button>
        </Tip>
        <Tip :text="t('storyboardStage.batchAdvisorTip')">
          <button
            type="button"
            class="btn"
            :disabled="job.active.value || !!state11 || !computedValue2.total"
            @click="fn17('advisor')"
          >
            <span class="btn-busy-wrap" :class="{ busy: state11 === 'advisor' }">
              <StarsIcon :size="14" />
              <span>{{ t('storyboardStage.batchAdvisor') }}</span>
              <LoaderCircleIcon v-if="state11 === 'advisor'" :size="14" class="animate-spin btn-spin" />
            </span>
          </button>
        </Tip>
      </div>
    </div>
    <TextJobSlot :job="job" :label="label" />
    <FlowLinks :links="links" direction="vertical" :animate="true" :arrow="true" :curvature="0.5" :gap="4" />
    <section class="sec">
      <div class="sec-body sb-tree-body">
        <div v-if="state2 &amp;&amp; !state" class="sk-tree" aria-hidden="true">
          <div class="sk sk-root" />
          <div class="sk-row">
            <div v-for="item in 8" :key="item" class="sk sk-node" style="width:102px;height:84px" />
          </div>
        </div>
        <div v-else-if="!episodes.length" class="stage-empty">
          <div class="stage-empty-icon">
            <ClapperboardIcon :size="22" />
          </div>
          <p class="stage-empty-title">{{ t('storyboardStage.emptyTitle') }}</p>
          <p class="stage-empty-desc">{{ t('storyboardStage.emptyDesc') }}</p>
        </div>
        <EpisodeRail
          v-else
          :episodes="episodes"
          :selected-id="selectedId"
          :cell-width="128"
          :node-class="nodeClass"
          :node-label="nodeLabel"
          @select="fn4($event.id)"
        >
          <template #root>
            <span class="sb-root-title truncate">{{ drama?.title }}</span>
            <span class="sb-root-sub">{{ t('storyboardStage.rootSub', { n: episodes.length }) }}</span>
          </template>
          <template #node="{ ep }">
            <span class="sbn-top">
              <LockIcon v-if="ep.locked" :size="10" />
              <span class="mono sbn-num">{{ fn(ep.number) }}</span>
            </span>
            <span class="sbn-title truncate" :title="ep.title || fn(ep.number)">{{ ep.title || fn(ep.number) }}</span>
            <template v-if="ep.segment_count">
              <span class="sbn-count"><b>{{ ep.segment_count }}</b>{{ t('storyboardStage.segUnit') }}</span>
              <span class="sbn-meta">
                <span class="mono">{{ fn3(ep.total_duration) }}</span>
                <span v-if="ep.applied_kind" class="sbn-kind" :class="ep.applied_kind">{{ ep.applied_kind === 'ai' ? 'AI' : t('storyboardStage.kindRule') }}</span>
                <span
                  v-if="ep.has_ai_plan &amp;&amp; ep.applied_kind !== 'ai'"
                  class="sbn-dot"
                  :class="{ stale: ep.ai_plan_status === 'stale' }"
                  :title="t('storyboardStage.hasAiPlan')"
                />
              </span>
            </template>
          </template>
        </EpisodeRail>
      </div>
    </section>
    <Transition name="view-swap" mode="out-in">
      <section v-if="computedValue4" :key="computedValue4.id" class="sb-detail">
        <BranchAnchor :target="`flow-ep-${selectedId}`" flow-id="sb-panel" />
        <header class="sb-detail-head">
          <div class="sb-detail-title">
            <span class="mono sb-detail-num">{{ fn(computedValue4.number) }}</span>
            <h3 class="truncate">{{ computedValue4.title || fn(computedValue4.number) }}</h3>
            <span v-if="computedValue4.locked" class="chip outline"><LockIcon :size="11" />{{ t('workbench.locked') }}</span>
            <span v-if="computedValue5" class="chip outline">{{ computedValue5 }}</span>
          </div>
          <div class="sb-detail-actions">
            <div class="sb-opts">
              <PipelineToggle
                :model-value="options.shotLanguage"
                :label="t('shots.toggle.shotLanguage')"
                :tip="t('shots.toggle.shotLanguageTip')"
                @update:modelValue="set('shotLanguage', $event)"
              />
              <PipelineToggle
                :model-value="options.shootability"
                :label="t('shots.toggle.shootability')"
                :tip="t('shots.toggle.shootabilityTip')"
                @update:modelValue="set('shootability', $event)"
              />
            </div>
            <Tip :text="computedValue4.locked ? t('workbench.lockedTip') : t('storyboardStage.importTip')">
              <button
                type="button"
                class="btn btn-sm"
                :disabled="computedValue4.locked || fn9(computedValue4.id)"
                @click="handleClick2"
              >
                <span class="btn-busy-wrap" :class="{ busy: fn10(computedValue4.id) === 'import' }">
                  <FileUpIcon :size="13" />
                  <span>{{ t('storyboardStage.import') }}</span>
                  <LoaderCircleIcon
                    v-if="fn10(computedValue4.id) === 'import'"
                    :size="14"
                    class="animate-spin btn-spin"
                  />
                </span>
              </button>
            </Tip>
            <Tip :text="computedValue4.locked ? t('workbench.lockedTip') : t('storyboardStage.regenTip')">
              <button
                type="button"
                :class="['btn', 'btn-sm', !computedValue4.segment_count &amp;&amp; !computedValue4.locked ? 'btn-primary' : '']"
                :disabled="computedValue4.locked || fn9(computedValue4.id)"
                @click="handleClick"
              >
                <span class="btn-busy-wrap" :class="{ busy: fn10(computedValue4.id) === 'regen' }">
                  <RotateCcwIcon :size="13" />
                  <span>{{ computedValue4.segment_count ? t('storyboardStage.regen') : t('storyboardStage.generate') }}</span>
                  <LoaderCircleIcon
                    v-if="fn10(computedValue4.id) === 'regen'"
                    :size="14"
                    class="animate-spin btn-spin"
                  />
                </span>
              </button>
            </Tip>
            <Tip :text="t('workbench.openWorkbench')">
              <button type="button" class="btn btn-sm sb-open-btn" @click="fn16(computedValue4)">
                <ArrowUpRightIcon :size="13" />
                <span>{{ computedValue4.locked ? t('storyboardStage.view') : computedValue4.segment_count ? t('storyboardStage.continueWork') : t('storyboardStage.startWork') }}</span>
              </button>
            </Tip>
          </div>
        </header>
        <div class="sb-progress" :class="{ on: fn9(computedValue4.id) }" aria-hidden="true">
          <i />
        </div>
        <div v-if="fn9(computedValue4.id) &amp;&amp; fn10(computedValue4.id) !== 'ai'" class="sb-live-strip">
          <LiveStatusLine
            :step="state7[computedValue4.id]?.step || 'breaking_storyboards'"
            :hint-count="state7[computedValue4.id]?.hintCount || 0"
            :progress-text="fn11(computedValue4.id)"
            cancellable=""
            @cancel="fn12(computedValue4.id)"
          />
        </div>
        <ShotRiskStrip
          v-if="options.shootability &amp;&amp; computedValue4.segment_count"
          :report="report"
          :loading="loading2"
        />
        <RulePlanCard :plans="plans" :loading="loading" />
        <AiPlanCard
          :plans="plans"
          :loading="loading"
          :running="fn10(computedValue4.id) === 'ai'"
          :step="state7[computedValue4.id]?.step || 'advising_storyboards'"
          :hint-count="state7[computedValue4.id]?.hintCount || 0"
          :cancellable="fn10(computedValue4.id) === 'ai'"
          :adopting="fn10(computedValue4.id) === 'adopt'"
          :locked="computedValue4.locked || fn9(computedValue4.id) &amp;&amp; !['ai', 'adopt'].includes(fn10(computedValue4.id))"
          @run="handleRun"
          @adopt="handleAdopt"
          @cancel="fn12(computedValue4.id)"
        />
        <ShotListCard
          v-if="shots.length || loading3 &amp;&amp; computedValue4.segment_count"
          :shots="shots"
          :selected-id="selectedId2"
          :loading="loading3"
          @select="selectedId2 = $event"
          @applied="handleApplied"
        />
      </section>
    </Transition>
    <ActionDialog
      v-model="state9.text"
      :open="state9.open"
      :title="state9.kind === 'ai' ? t('storyboardStage.ai.runTitle') : t('storyboardStage.regenTitle')"
      :message="state9.kind === 'ai' ? t('storyboardStage.ai.runMsg') : t('storyboardStage.regenMsg')"
      :confirm-text="t('storyboardStage.generate')"
      input="line"
      :placeholder="t('workbench.instructionPlaceholder')"
      @confirm="handleConfirm"
      @cancel="state9.open = false"
    />
    <ActionDialog
      v-model="state10.text"
      :open="state10.open"
      :title="t('storyboardStage.importTitle')"
      :message="t('storyboardStage.importMsg')"
      :confirm-text="t('storyboardStage.importConfirm')"
      input="text"
      required=""
      file-accept=".txt,.md,.markdown,text/plain,text/markdown"
      :placeholder="t('storyboardStage.importPlaceholder')"
      @confirm="handleConfirm2"
      @cancel="state10.open = false"
    />
    <ActionDialog
      :open="state12.open"
      :title="state12.type === 'advisor' ? t('storyboardStage.batchAdvisorTitle') : t('storyboardStage.batchStoryboardTitle')"
      :message="state12.message"
      :confirm-text="t('workbench.batch.start')"
      :loading="job.starting.value"
      @confirm="handleConfirm3"
      @cancel="state12.open = false"
    />
    <ActionDialog
      :open="state8.open"
      :title="t('workbench.overwriteTitle')"
      :message="state8.message"
      :confirm-text="t('workbench.overwriteConfirm')"
      danger=""
      @confirm="state8.resolve?.(true)"
      @cancel="state8.resolve?.(false)"
    />
  </div>
</template>

<style scoped>
.sb-tree-body {
  padding-top: 18px;
}

.sb-root-title {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  max-width: 300px;
}

.sb-root-sub {
  color: var(--text-3);
  font-size: 11px;
}

.sbn-top {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  gap: 3px;
}

.sbn-num {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .04em;
}

.sbn-count {
  color: var(--text-2);
  font-size: 11px;
}

.sbn-count b {
  color: var(--text-0);
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0;
  margin-right: 2px;
}

.sbn-meta {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  font-size: 10.5px;
  gap: 5px;
  min-height: 16px;
}

.sbn-kind {
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-2);
  font-size: 9.5px;
  font-weight: 600;
  line-height: 15px;
  padding: 0 5px;
}

.sbn-kind.ai {
  border-color: var(--text-0);
  color: var(--surface-base);
}

.sbn-dot,
.sbn-kind.ai {
  background: var(--text-0);
}

.sbn-dot {
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.sbn-dot.stale {
  background: transparent;
  box-shadow: inset 0 0 0 1px var(--text-3);
}

.sb-tree-body :deep(.rail-node.sbn-empty) {
  background: var(--sh-bg-page);
}

.sb-tree-body :deep(.rail-node.sbn-empty .sbn-count b) {
  color: var(--text-3);
}

.sb-tree-body :deep(.rail-node.sbn-locked) {
  opacity: .72;
}

.sbn-title {
  color: var(--text-1);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.3;
  max-width: 100%;
}

.sb-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  position: relative;
}

.sb-detail-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 36px;
}

.sb-detail-title {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 10px;
  min-width: 0;
}

.sb-detail-num {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
}

.sb-detail-title h3 {
  color: var(--text-0);
  font-size: 16px;
  font-weight: 600;
  min-width: 0;
}

.sb-detail-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.sb-opts {
  border-right: 1px solid var(--border);
  gap: 6px;
  margin-right: 2px;
  padding-right: 10px;
}

.sb-open-btn,
.sb-opts {
  align-items: center;
  display: inline-flex;
}

.sb-open-btn {
  gap: 5px;
}

.sb-progress {
  background: transparent;
  border-radius: 2px;
  height: 2px;
  margin-top: -6px;
  overflow: hidden;
}

.sb-live-strip {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  padding: 6px 12px;
}

.sb-progress i {
  background: var(--text-0);
  display: block;
  height: 100%;
  opacity: 0;
  transform: translate(-100%);
  width: 30%;
}

.sb-progress.on i {
  animation: sbIndeterminate 1.4s var(--ease-out) infinite;
  opacity: 1;
}

@keyframes sbIndeterminate {
  0% {
    transform: translate(-100%);
  }
  to {
    transform: translate(340%);
  }
}

@media (prefers-reduced-motion:reduce) {
  .sb-progress.on i {
    animation: none;
    opacity: .4;
    transform: none;
    width: 100%;
  }
}

.stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  position: relative;
}

.stage-bar {
  gap: 12px;
  min-height: 36px;
}

.stage-bar,
.stage-bar-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.stage-bar-meta {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  gap: 16px;
}

.stage-bar-meta b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0;
  margin-right: 4px;
}

.stage-bar-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.sec {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  min-width: 0;
}

.sec-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 44px;
  padding: 12px 16px 0;
}

.sec-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 600;
}

.sec-sub {
  color: var(--text-3);
  font-size: 12px;
}

.sec-body {
  min-width: 0;
  padding: 14px 16px 16px;
}

.sec-head .seg {
  margin-left: auto;
}

.seg.seg-sm {
  padding: 2px;
}

.seg.seg-sm .seg-item {
  font-size: 12px;
  padding: 4px 12px;
}

.btn-busy-wrap {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  justify-content: center;
  position: relative;
}

.btn-busy-wrap.busy > :deep(:not(.btn-spin)) {
  visibility: hidden;
}

.btn-spin {
  left: 50%;
  margin: -7px 0 0 -7px;
  position: absolute;
  top: 50%;
}

.chip {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-2);
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  white-space: nowrap;
}

.chip.solid {
  background: var(--text-0);
  border-color: var(--text-0);
  color: var(--surface-base);
}

.chip.outline {
  border-color: var(--border);
  color: var(--text-2);
}

.chip-x,
.chip.outline {
  background: transparent;
}

.chip-x {
  align-items: center;
  border: none;
  border-radius: 50%;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  height: 16px;
  justify-content: center;
  margin-right: -4px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 16px;
}

.chip-x:hover {
  background: var(--bg-active);
}

.sk {
  background: var(--overlay-track);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
}

.sk:after {
  animation: skShimmer 1.4s ease-in-out infinite;
  background: linear-gradient(90deg,transparent,var(--bg-hover),transparent);
  content: "";
  inset: 0;
  position: absolute;
  transform: translate(-100%);
}

@keyframes skShimmer {
  to {
    transform: translate(100%);
  }
}

.sk-tree {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 0 8px;
}

.sk-root {
  border-radius: var(--sh-radius-md);
  height: 44px;
  width: 200px;
}

.sk-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  justify-content: center;
  max-width: 100%;
  overflow: hidden;
}

.sk-node {
  border-radius: var(--sh-radius-md);
  flex-shrink: 0;
  height: 64px;
  width: 96px;
}

.sk-line {
  height: 12px;
}

.view-swap-enter-active,
.view-swap-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease),transform var(--sh-dur-panel) var(--sh-ease);
}

.view-swap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.view-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.stage-empty {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  min-height: 160px;
  padding: 28px 20px;
  text-align: center;
}

.stage-empty-icon {
  display: none;
}

.stage-empty-title {
  color: var(--text-2);
  font-family: var(--font-content);
  font-size: 14px;
  font-weight: 400;
  margin: 0;
}

.stage-empty-desc {
  color: var(--text-3);
  font-size: 12.5px;
  line-height: 1.5;
  margin: 0;
  max-width: 360px;
}

.stars {
  align-items: center;
  color: var(--text-0);
  display: inline-flex;
  flex-shrink: 0;
  gap: 1px;
}

.stars .off {
  color: var(--border-strong);
}

@media (prefers-reduced-motion:reduce) {
  .sk:after {
    animation: none;
  }
  .view-swap-enter-active,
  .view-swap-leave-active {
    transition: none;
  }
}
</style>
