<script lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, provide, ref, toRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import WorkflowSessionFrame from "@/pages/quick-session/WorkflowSessionFrame.vue";
import WorkflowTimeline from "@/pages/quick-session/WorkflowTimeline.vue";
import { useQuickRuns } from "@/pages/quick-session/lib/submitRun.js";
import { const_Jt, fn_ho, fn_quickSessions } from "@/pages/quick-session/lib/quickSessionActions.js";
import EcomPanel from "@/pages/quick-session/EcomPanel.vue";
import EcomFooter from "@/pages/quick-session/EcomFooter.vue";

function fn_ys(arg) {
  const map = new Map(),
    list = [];
  for (const tile of arg.tiles) {
    if (!map.has(tile.slotKey)) {
      list.push(tile.slotKey);
    }
    map.set(tile.slotKey, tile);
  }
  const jobs = [];
  let anchorNote = '',
    resolution = null,
    quality = null;
  for (const slot_key of list) {
    const {
        msg,
        slotLabel
      } = map.get(slot_key),
      params = msg.params || {},
      prompt = typeof params.prompt == 'string' ? params.prompt.trim() : '';
    if (!prompt) continue;
    const anchor = params.anchor === 'source' || params.anchor === 'dependent' ? params.anchor : null;
    if (typeof params.anchor_note == 'string' && params.anchor_note) {
      anchorNote = params.anchor_note;
    }
    if (typeof params.resolution == 'string' && params.resolution) {
      resolution = params.resolution;
    }
    if (typeof params.quality == 'string' && params.quality) {
      quality = params.quality;
    }
    jobs.push({
      slot_key,
      slot_label: slotLabel,
      prompt,
      reference_images: Array.isArray(params.reference_images) ? params.reference_images.filter(reference_image => typeof reference_image == 'string' && reference_image.length > 0) : [],
      ratio: typeof params.ratio == 'string' ? params.ratio : '',
      anchor
    });
  }
  if (jobs.length === 0) return null;
  const value = jobs.some(job => job.anchor === 'source'),
    value2 = jobs.some(job => job.anchor === 'dependent');
  if (!value || !value2) for (const job of jobs) {
    job.anchor = null;
  }
  return {
    workflow: arg.workflow,
    model: arg.model,
    configId: arg.configId,
    resolution,
    quality,
    anchorNote,
    jobs
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  initialDraft: {
    default: null
  },
  messages: {}
});
const {
  t
} = useI18n();
const quickRuns = useQuickRuns();
const value = fn_quickSessions({
  sessionId: props.sessionId,
  initialDraft: props.initialDraft,
  messages: toRef(props, 'messages'),
  t: (arg, arg2) => t(arg, arg2 ?? {})
});
provide(const_Jt, value);
const frameRef = ref(null);
const panelOpen = ref(false);
function handleNarrowChange(arg) {
  panelOpen.value = arg && value.runs.value.length === 0;
}
function handleSubmitted() {
  panelOpen.value = false;
  frameRef.value?.scrollResultsToTop();
}
const state = ref(null);
function handleRerunAll(arg) {
  state.value = value.runs.value.find(run => run.runId === arg.runIds[0]) ?? null;
}
const computedValue = computed(() => state.value ? fn_ys(state.value)?.jobs.length ?? 0 : 0);
function fn(arg) {
  if (arg.key === 'Escape' && state.value) {
    state.value = null;
  }
}
onMounted(() => window.addEventListener('keydown', fn));
onBeforeUnmount(() => window.removeEventListener('keydown', fn));
async function handleClick() {
  const value2 = state.value;
  if (state.value = null, !value2) return;
  const value3 = fn_ys(value2);
  if (value3 && (await quickRuns.submitRun(props.sessionId, {
    workflow: 'ecom',
    runId: fn_ho(),
    configId: value3.configId,
    model: value3.model,
    resolution: value3.resolution,
    quality: value3.quality,
    anchorNote: value3.anchorNote,
    jobs: value3.jobs
  }))) {
    handleSubmitted();
  }
}
</script>

<template>
  <WorkflowSessionFrame
    ref_key="frameRef"
    ref="frameRef"
    :panel-open="panelOpen"
    @update:panelOpen="panelOpen = $event"
    :panel-label="t('workflow.config')"
    :close-label="t('workflow.closeConfig')"
    data-workflow="ecom"
    @narrow-change="handleNarrowChange"
  >
    <template #config>
      <EcomPanel />
    </template>
    <template #footer>
      <EcomFooter @submitted="handleSubmitted" />
    </template>
    <template #results>
      <WorkflowTimeline
        :session-id="sessionId"
        :messages="messages"
        :busy="value.isSubmitting.value"
        rerun-all=""
        @rerun-all="handleRerunAll"
      />
    </template>
  </WorkflowSessionFrame>
  <Teleport to="body">
    <div v-if="state !== null" class="sh-overlay" data-testid="workflow-rerun-dialog" @click.self="state = null">
      <section
        class="sh-dialog es-dialog"
        role="alertdialog"
        aria-modal="true"
        :aria-label="t('workflow.rerunAllTitle')"
      >
        <header class="sh-dialog-head">
          <h2 class="sh-dialog-title">{{ t('workflow.rerunAllTitle') }}</h2>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="state = null"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </header>
        <div class="sh-dialog-body">
          <p class="es-dialog-text">{{ t('workflow.rerunAllConfirm', { n: computedValue }) }}</p>
        </div>
        <footer class="sh-dialog-foot">
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            data-testid="workflow-rerun-cancel"
            @click="state = null"
          >{{ t('common.cancel') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-primary"
            data-testid="workflow-rerun-confirm"
            @click="handleClick"
          >{{ t('workflow.rerunAllAction') }}</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.es-dialog {
  width: min(440px,calc(100vw - 48px));
}

.es-dialog-text {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  line-height: 1.65;
  margin: 0;
}
</style>
