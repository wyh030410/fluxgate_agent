<script lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ApiError, api, errorReason } from "@/shared/lib/api.js";
import { fn_fs2, isAbortError } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { fn_errorsLocalAuth } from "@/shared/lib/diagnostics.js";
import { createDramaNavigator } from "@/copilot/lib/studioJobs.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import { const_dramas6, fn_As } from "@/pages/drama-detail/lib/dramaMeta.js";
import SourceEditor from "@/pages/drama-detail/SourceEditor.vue";
import SplitModeSelector from "@/pages/drama-detail/SplitModeSelector.vue";
import PlanTree from "@/pages/drama-detail/PlanTree.vue";
import StyleRecs from "@/pages/drama-detail/StyleRecs.vue";
import StoryBible from "@/pages/drama-detail/StoryBible.vue";

const const_dramas3 = {
  save: (arg, plan_mode, plan_params) => api.put(`/dramas/${arg}/plan/settings`, {
    plan_mode,
    plan_params
  })
};
const const_dramas4 = {
  get: (arg, plan_mode, plan_params) => api.post(`/dramas/${arg}/plan/preview-impact`, {
    ...(plan_mode ? {
      plan_mode
    } : {}),
    ...(plan_params ? {
      plan_params
    } : {})
  })
};
const const_dramas5 = {
  run: (arg, arg2 = {}) => api.post(`/dramas/${arg}/plan/run`, arg2),
  streamRun: (arg, body = {}, arg2, signal) => fn_fs2(`/dramas/${arg}/plan/run`, {
    method: 'POST',
    body,
    signal,
    ...(arg2 || {})
  }),
  single: arg => api.post(`/dramas/${arg}/plan/single`, {})
};
const const_dramas7 = {
  get: arg => api.get(`/dramas/${arg}/style-recommendations`)
};
const const_dramas10 = {
  preview: (arg, instruction, arg2 = {}) => api.post(`/dramas/${arg}/global-revision`, {
    instruction,
    ...(arg2.model ? {
      model: arg2.model
    } : {}),
    ...(arg2.config_id ? {
      config_id: arg2.config_id
    } : {})
  }),
  streamPreview: (arg, instruction, arg2 = {}, arg3, signal) => fn_fs2(`/dramas/${arg}/global-revision`, {
    method: 'POST',
    body: {
      instruction,
      ...(arg2.model ? {
        model: arg2.model
      } : {}),
      ...(arg2.config_id ? {
        config_id: arg2.config_id
      } : {})
    },
    signal,
    ...(arg3 || {})
  }),
  apply: (arg, arg2, arg3 = {}) => api.post(`/dramas/${arg}/global-revision/${arg2}/apply`, arg3)
};
</script>

<script setup lang="ts">
const props = defineProps({
  drama: {},
  appendMode: {
    type: Boolean
  }
});
const emit = defineEmits(['changed', 'goto', 'update:appendMode']);
const {
  t,
  te
} = useI18n();
const dramaNavigator = createDramaNavigator({
  dramaId: () => props.drama.id,
  goto: arg => emit('goto', arg)
});
const dramaId = computed(() => props.drama.id);
const state = ref(false);
const modelValue = ref(props.drama.plan_mode ?? 'auto');
const plan_params = ref(fn_As(props.drama.plan_params));
const phases = ref([]);
const totalEpisodes = ref(0);
const state2 = ref(null);
const loading = ref(false);
const notGenerated = ref(false);
const replanDisabled = ref(false);
const step = ref('starting');
const hintCount = ref(0);
const state3 = ref(0);
let value = null;
const progressText = computed(() => state3.value > 0 ? t('streaming.planSavedProgress', {
  done: Math.min(4, state3.value)
}) : '');
const state4 = ref(false);
const state5 = ref([]);
const use_target_shares = ref(false);
const storyBibleRef = ref(null);
const state6 = ref(false);
const state7 = ref('');
const disabled = ref(false);
const step2 = ref('starting');
const hintCount2 = ref(0);
let value2 = null;
const disabled2 = ref(false);
const state8 = ref(null);
const episode_ids = ref([]);
const include_user_authored = ref(false);
function handleCancel() {
  if (value) {
    value.abort();
    value = null;
  }
  replanDisabled.value = false;
  toast2.info(t('streaming.cancelledTask'));
}
function handleCancel2() {
  if (value2) {
    value2.abort();
    value2 = null;
  }
  disabled.value = false;
  toast2.info(t('streaming.cancelledTask'));
}
onBeforeUnmount(() => {
  if (value) {
    value.abort();
    value = null;
  }
  if (value2) {
    value2.abort();
    value2 = null;
  }
});
function fn(arg, arg2 = 'plan.errors') {
  const value3 = errorReason(arg);
  return value3 && te(`${arg2}.${value3}`) ? t(`${arg2}.${value3}`) : fn_errorsLocalAuth(arg);
}
function fn2(arg, arg2 = 'plan.errors') {
  if (dramaNavigator.handle(arg)) return;
  const value3 = arg instanceof ApiError ? arg.details.map(detail => typeof detail == 'string' ? detail : String(detail?.message || '')).filter(Boolean).slice(0, 3) : [];
  if (value3.length) {
    toast2.error(fn(arg, arg2), {
      description: value3.join(' / '),
      duration: 6000
    });
  } else {
    toast2.error(fn(arg, arg2), {
      duration: 5000
    });
  }
}
function handleUpdated(arg) {
  const value3 = state.value;
  state.value = arg.effective_chars > 0;
  if (value3 !== state.value) {
    emit('changed');
  }
}
function handleAppended() {
  emit('update:appendMode', false);
  emit('changed');
}
function handleUpdateParams(value3) {
  plan_params.value = value3;
  const_dramas3.save(dramaId.value, modelValue.value, value3).catch(() => {});
}
watch(modelValue, arg => {
  const_dramas3.save(dramaId.value, arg, plan_params.value).catch(() => {});
});
async function handleTargetsUpdated() {
  try {
    const value3 = await const_dramas6.get(dramaId.value);
    phases.value = value3.phases;
    totalEpisodes.value = value3.total_episodes;
  } catch {}
}
async function fn3() {
  loading.value = true;
  try {
    state2.value = await const_dramas7.get(dramaId.value);
  } catch {} finally {
    loading.value = false;
  }
}
onMounted(async () => {
  await handleTargetsUpdated();
  if (phases.value.length > 0) {
    await fn3();
  }
});
watch(() => props.drama.id, async () => {
  if (value) {
    value.abort();
    value = null;
    replanDisabled.value = false;
  }
  if (value2) {
    value2.abort();
    value2 = null;
    disabled.value = false;
  }
  notGenerated.value = false;
  await handleTargetsUpdated();
  await fn3();
});
async function fn4(value3) {
  if (!state.value) {
    toast2.error(t('plan.errors.no_source'));
    return;
  }
  if (!replanDisabled.value) {
    use_target_shares.value = value3;
    try {
      const value4 = value3 ? await const_dramas4.get(dramaId.value) : await const_dramas4.get(dramaId.value, modelValue.value, plan_params.value);
      state5.value = (value4.will_clear ?? []).filter(item => item.has_script || item.storyboard_count > 0);
    } catch (error) {
      fn2(error);
      return;
    }
    if (state5.value.length > 0) {
      state4.value = true;
    } else {
      await handleClick2();
    }
  }
}
function handleClick() {
  return fn4(false);
}
function handleReplan() {
  return fn4(true);
}
async function handleClick2() {
  state4.value = false;
  const value3 = dramaId.value,
    abortController = new AbortController();
  value = abortController;
  replanDisabled.value = true;
  step.value = 'starting';
  hintCount.value = 0;
  state3.value = 0;
  try {
    const value4 = await const_dramas5.streamRun(value3, {
      plan_mode: modelValue.value,
      plan_params: plan_params.value,
      use_target_shares: use_target_shares.value
    }, {
      onStep: (arg, arg2) => {
        step.value = arg || 'starting';
        hintCount.value = Number(arg2?.hintCount || 0);
      },
      onItemSaved: arg => {
        abortController.signal.aborted || dramaId.value !== value3 || (state3.value++, arg?.kind === 'episode_plan' ? handleTargetsUpdated().then(() => emit('changed')) : arg?.kind === 'story_bible' ? (storyBibleRef.value?.load(), emit('changed')) : (arg?.kind === 'style_recommendations' || arg?.kind === 'video_model_recommendations') && fn3());
      }
    }, abortController.signal);
    if (abortController.signal.aborted || dramaId.value !== value3) return;
    notGenerated.value = Array.isArray(value4?.missing) && value4.missing.includes('story_bible');
    await fn5();
    toast2.success(t('common.saved'));
  } catch (error) {
    if (isAbortError(error) || abortController.signal.aborted) {
      if (state3.value > 0 && dramaId.value === value3) {
        await fn5();
      }
      return;
    }
    fn2(error);
  } finally {
    if (value === abortController) {
      value = null;
      replanDisabled.value = false;
      use_target_shares.value = false;
    }
  }
}
async function handleClick3() {
  if (!state.value) {
    toast2.error(t('plan.errors.no_source'));
    return;
  }
  if (!replanDisabled.value) {
    replanDisabled.value = true;
    try {
      await const_dramas5.single(dramaId.value);
      notGenerated.value = false;
      await fn5();
      toast2.success(t('common.saved'));
    } catch (error) {
      fn2(error);
    } finally {
      replanDisabled.value = false;
    }
  }
}
async function fn5() {
  await handleTargetsUpdated();
  await fn3();
  storyBibleRef.value?.load();
  emit('changed');
}
function handleStyleAdopted(current_style) {
  if (state2.value) {
    state2.value = {
      ...state2.value,
      current_style,
      styles: state2.value.styles.map(style => ({
        ...style,
        is_current: style.style_value === current_style
      }))
    };
  }
  emit('changed');
}
function handleVideoModelSet(arg) {
  emit('changed');
}
async function handleClick4() {
  if (!state7.value.trim() || disabled.value) return;
  const value3 = dramaId.value,
    abortController = new AbortController();
  value2 = abortController;
  disabled.value = true;
  step2.value = 'starting';
  hintCount2.value = 0;
  state8.value = null;
  try {
    const value4 = await const_dramas10.streamPreview(value3, state7.value.trim(), {}, {
      onStep: (arg, arg2) => {
        step2.value = arg || 'starting';
        hintCount2.value = Number(arg2?.hintCount || 0);
      }
    }, abortController.signal);
    if (abortController.signal.aborted || dramaId.value !== value3) return;
    state8.value = value4;
    episode_ids.value = value4.revision.affected_episodes.filter(affected_episode => !affected_episode.locked).map(item => item.episode_id);
  } catch (error) {
    if (isAbortError(error) || abortController.signal.aborted) return;
    fn2(error, 'plan.revision.errors');
  } finally {
    if (value2 === abortController) {
      value2 = null;
      disabled.value = false;
    }
  }
}
async function handleClick5() {
  if (!(!state8.value || disabled2.value)) {
    disabled2.value = true;
    try {
      const value3 = await const_dramas10.apply(dramaId.value, state8.value.revision.id, {
        episode_ids: episode_ids.value,
        include_user_authored: include_user_authored.value
      });
      state6.value = false;
      state8.value = null;
      state7.value = '';
      storyBibleRef.value?.load();
      const value4 = !!value3.job;
      toast2.success(t(value4 ? 'plan.revision.applyOk' : 'plan.revision.applyOkNoop'));
      emit('changed');
    } catch (error) {
      fn2(error, 'plan.revision.errors');
    } finally {
      disabled2.value = false;
    }
  }
}
function handleClick6() {
  if (state8.value) {
    episode_ids.value = state8.value.revision.affected_episodes.filter(affected_episode => !affected_episode.locked).map(item => item.episode_id);
  }
}
</script>

<template>
  <div class="plan-stage">
    <div class="plan-stage-top card">
      <SourceEditor
        :drama-id="dramaId"
        :append-mode="appendMode"
        @updated="handleUpdated"
        @appended="handleAppended"
      />
      <div class="plan-divider" />
      <div class="plan-split-row">
        <SplitModeSelector
          v-model="modelValue"
          :params="plan_params"
          :inline="true"
          @update:params="handleUpdateParams"
        />
        <div class="plan-action-btns">
          <button
            type="button"
            class="btn btn-primary plan-run-btn"
            :disabled="replanDisabled || !state"
            :title="state ? '' : t('plan.errors.no_source')"
            @click="handleClick"
          ><span v-if="replanDisabled" class="ring-spinner sm" /> {{ replanDisabled ? t('plan.running') : t('plan.run') }}</button>
          <button
            type="button"
            class="btn plan-single-btn"
            :disabled="replanDisabled || !state"
            @click="handleClick3"
          >{{ t('plan.single') }}</button>
        </div>
      </div>
      <Transition name="plan-progress">
        <div v-if="replanDisabled" class="plan-running-banner">
          <LiveStatusLine
            :step="step"
            :hint-count="hintCount"
            :progress-text="progressText"
            cancellable=""
            @cancel="handleCancel"
          />
        </div>
      </Transition>
    </div>
    <div v-if="state4" class="sh-overlay" @click.self="state4 = false">
      <div
        class="sh-dialog plan-confirm-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="t('plan.confirmClear.title')"
      >
        <div class="sh-dialog-head">
          <h2 class="sh-dialog-title">{{ t('plan.confirmClear.title') }}</h2>
          <button
            type="button"
            class="sh-icon-btn dialog-close"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="state4 = false"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="sh-dialog-body">
          <p v-if="state5.length === 0" class="plan-confirm-noop">{{ t('plan.confirmClear.noClear') }}</p>
          <template v-else>
            <p class="plan-confirm-count">{{ t('plan.confirmClear.clearCount', { n: state5.length }) }}</p>
            <ul class="plan-confirm-list">
              <li v-for="item in state5" :key="item.episode_id">
                <template v-if="item.storyboard_count > 0">{{ t('plan.confirmClear.clearItem', { n: item.episode_number, title: item.title, storyboards: item.storyboard_count }) }}</template>
                <template v-else>{{ t('plan.confirmClear.clearItemNoSb', { n: item.episode_number, title: item.title }) }}</template>
              </li>
            </ul>
          </template>
        </div>
        <div class="sh-dialog-foot dialog-foot">
          <button type="button" class="sh-btn sh-btn-secondary btn" @click="state4 = false">{{ t('plan.confirmClear.cancel') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-primary btn btn-primary"
            :disabled="replanDisabled"
            @click="handleClick2"
          >{{ t('plan.confirmClear.confirm') }}</button>
        </div>
      </div>
    </div>
    <div v-if="phases.length > 0 || state2" class="plan-stage-results">
      <div class="plan-section card">
        <PlanTree
          :drama-id="dramaId"
          :phases="phases"
          :total-episodes="totalEpisodes"
          :drama-title="drama.title"
          :replan-disabled="replanDisabled"
          @replan="handleReplan"
          @targets-updated="handleTargetsUpdated"
        />
      </div>
      <div class="plan-section card">
        <StyleRecs
          :drama-id="dramaId"
          :styles="state2?.styles"
          :video-models="state2?.video_models"
          :loading="loading"
          @style-adopted="handleStyleAdopted"
          @video-model-set="handleVideoModelSet"
        />
      </div>
      <div class="plan-section card">
        <StoryBible
          ref_key="storyBibleRef"
          ref="storyBibleRef"
          :drama-id="dramaId"
          :planned="totalEpisodes > 0"
          :not-generated="notGenerated"
          :retry-disabled="replanDisabled"
          :episodes="drama.episodes || []"
          @retry="handleClick"
          @saved="emit('changed')"
        />
        <div class="revision-entry">
          <button type="button" class="btn btn-sm btn-ghost revision-open-btn" @click="state6 = !state6">{{ t('plan.revision.button') }}</button>
        </div>
        <Transition name="plan-progress">
          <div v-if="state6" class="revision-panel">
            <div class="revision-panel-head">
              <span class="revision-panel-title">{{ t('plan.revision.title') }}</span>
            </div>
            <label class="field">
              <span class="field-label">{{ t('plan.revision.instruction') }}</span>
              <textarea
                v-model="state7"
                class="textarea revision-textarea"
                rows="3"
                :placeholder="t('plan.revision.instructionPlaceholder')"
                :disabled="disabled"
              ></textarea>
            </label>
            <div class="revision-actions">
              <button class="btn btn-sm" @click="state6 = false">{{ t('plan.revision.cancel') }}</button>
              <button
                class="btn btn-sm btn-primary"
                :disabled="!state7.trim() || disabled"
                @click="handleClick4"
              ><span v-if="disabled" class="ring-spinner sm" /> {{ disabled ? t('plan.revision.previewing') : t('plan.revision.preview') }}</button>
            </div>
            <div v-if="disabled" class="plan-running-banner">
              <LiveStatusLine :step="step2" :hint-count="hintCount2" cancellable="" @cancel="handleCancel2" />
            </div>
            <div v-if="state8" class="revision-result">
              <div class="revision-bible-patch">
                <span v-if="state8.revision.bible_patch_keys?.length" class="revision-bible-label">{{ t('plan.revision.bibleChanged') }}：{{ state8.revision.bible_patch_keys.join('、') }}</span>
                <span v-else class="revision-bible-label muted">{{ t('plan.revision.noBiblePatch') }}</span>
              </div>
              <div class="revision-episodes">
                <div class="revision-episodes-head">
                  <span class="revision-episodes-label">{{ t('plan.revision.episodesLabel') }}</span>
                  <span class="revision-ep-count">{{ t('plan.revision.affectedEpisodes', { n: episode_ids.length }) }}</span>
                  <button class="btn btn-sm btn-ghost" @click="handleClick6">{{ t('plan.revision.selectAll') }}</button>
                  <button class="btn btn-sm btn-ghost" @click="episode_ids = []">{{ t('plan.revision.selectNone') }}</button>
                </div>
                <div v-if="state8.revision.affected_episodes.length === 0" class="revision-ep-empty">{{ t('plan.revision.noEpisodes') }}</div>
                <div v-else class="revision-ep-list">
                  <label
                    v-for="affected_episode in state8.revision.affected_episodes"
                    :key="affected_episode.episode_id"
                    class="revision-ep-row"
                    :class="{ locked: affected_episode.locked }"
                  >
                    <input
                      v-if="!affected_episode.locked"
                      type="checkbox"
                      :value="affected_episode.episode_id"
                      v-model="episode_ids"
                      class="revision-ep-check"
                    >
                    <span v-else class="revision-ep-check-placeholder">
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <span class="revision-ep-num">EP{{ String(affected_episode.episode_number).padStart(2, '0') }}</span>
                    <span class="revision-ep-title">{{ affected_episode.title }}</span>
                    <span v-if="affected_episode.user_authored" class="revision-ep-badge">{{ t('plan.revision.userAuthoredBadge') }}</span>
                    <span v-if="affected_episode.locked" class="revision-ep-badge locked-badge">{{ t('plan.revision.lockedBadge') }}</span>
                    <span class="revision-ep-change">{{ affected_episode.change }}</span>
                  </label>
                </div>
              </div>
              <div class="revision-apply-row">
                <label class="rewrite-toggle">
                  <input v-model="include_user_authored" type="checkbox" class="sr-only">
                  <span class="toggle-track" :class="{ on: include_user_authored }">
                    <span class="toggle-thumb" />
                  </span>
                  <span class="toggle-label">{{ t('plan.revision.includeUserAuthored') }}</span>
                </label>
                <button class="btn btn-sm btn-primary" :disabled="disabled2" @click="handleClick5"><span v-if="disabled2" class="ring-spinner sm" /> {{ disabled2 ? t('plan.revision.applying') : t('plan.revision.apply') }}</button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.plan-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0;
}

.plan-stage .card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
}

.plan-stage-top {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 20px;
}

.plan-divider {
  background: var(--border);
  height: 1px;
  margin: 0 -20px;
}

.plan-split-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.plan-action-btns {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  margin-left: auto;
}

.plan-run-btn {
  min-width: 90px;
}

.plan-single-btn {
  flex-shrink: 0;
}

.plan-running-banner {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  box-shadow: none;
  color: var(--text-2);
  display: flex;
  font-size: 12.5px;
  gap: 8px;
  padding: 8px 12px;
}

.plan-progress-enter-active {
  transition: opacity .2s var(--ease-out);
}

.plan-progress-leave-active {
  transition: opacity .15s var(--ease-out);
}

.plan-progress-enter-from,
.plan-progress-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion:reduce) {
  .plan-progress-enter-active,
  .plan-progress-leave-active {
    transition: none;
  }
}

.plan-confirm-dialog {
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-lg);
  box-shadow: var(--sh-shadow-float);
  width: min(500px,100%);
}

.plan-confirm-dialog .dialog-foot {
  justify-content: flex-end;
}

.plan-confirm-noop {
  color: var(--text-2);
  font-size: 13px;
}

.plan-confirm-count {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
}

.plan-confirm-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  max-height: 240px;
  overflow-y: auto;
  padding: 0 0 0 16px;
}

.plan-confirm-list li {
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.5;
}

.plan-stage-results {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.plan-section {
  padding: 16px;
}

.revision-entry {
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  padding-top: 10px;
}

.revision-open-btn {
  font-size: 12.5px;
}

.revision-panel {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
  padding-top: 12px;
}

.revision-panel-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.revision-panel-title {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.revision-textarea {
  font-size: 13px;
  resize: vertical;
}

.revision-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.revision-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.revision-bible-patch {
  font-size: 12.5px;
}

.revision-bible-label {
  color: var(--text-1);
  font-weight: 500;
}

.revision-bible-label.muted {
  color: var(--text-3);
}

.revision-episodes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.revision-episodes-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.revision-episodes-label {
  color: var(--text-1);
  font-size: 12.5px;
  font-weight: 600;
}

.revision-ep-count {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11.5px;
}

.revision-ep-empty {
  color: var(--text-3);
  font-size: 12px;
  font-style: italic;
}

.revision-ep-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 240px;
  overflow-y: auto;
}

.revision-ep-row {
  align-items: flex-start;
  border-radius: var(--radius);
  cursor: pointer;
  display: flex;
  gap: 8px;
  padding: 6px 8px;
  transition: background .15s;
}

.revision-ep-row:hover {
  background: var(--bg-hover);
}

.revision-ep-row.locked {
  cursor: default;
  opacity: .55;
}

.revision-ep-check {
  accent-color: var(--accent);
  flex-shrink: 0;
  margin-top: 2px;
}

.revision-ep-check-placeholder {
  flex-shrink: 0;
  width: 12px;
}

.revision-ep-num {
  color: var(--text-3);
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 11.5px;
}

.revision-ep-title {
  color: var(--text-0);
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 500;
  min-width: 60px;
}

.revision-ep-badge {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 10px;
  padding: 1px 7px;
}

.revision-ep-badge,
.revision-ep-badge.locked-badge {
  background: var(--sh-bg-panel);
}

.revision-ep-change {
  color: var(--text-2);
  flex: 1;
  font-size: 11.5px;
  line-height: 1.4;
  min-width: 0;
}

.revision-apply-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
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
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: 8px;
  flex-shrink: 0;
  height: 16px;
  position: relative;
  transition: background .2s,border-color .2s;
  width: 28px;
}

.toggle-track.on {
  background: var(--accent);
  border-color: var(--accent);
}

.toggle-thumb {
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 2px #00000026;
  height: 10px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform .2s var(--ease-out);
  width: 10px;
}

.toggle-track.on .toggle-thumb {
  transform: translate(12px);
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

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  color: var(--text-1);
  font-size: 12.5px;
  font-weight: 600;
}
</style>
