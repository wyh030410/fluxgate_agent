<script setup>
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import StreamingText from "@/ui/streaming-text/StreamingText.vue";
import SaveIndicator from "@/copilot/SaveIndicator.vue";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import RewriteProgress from "@/pages/drama-detail/RewriteProgress.vue";
import ReviewPanel from "@/pages/drama-detail/ReviewPanel.vue";

const props = defineProps({
  ep: {
    type: Object,
    required: true
  },
  draft: {
    type: String,
    default: ''
  },
  flushDraft: {
    type: Function,
    default: undefined
  },
  draftLoaded: {
    type: Boolean,
    default: false
  },
  draftStatus: {
    type: String,
    default: 'idle'
  },
  draftSavedAt: {
    type: Date,
    default: null
  },
  sourceText: {
    type: String,
    default: ''
  },
  hasScript: {
    type: Boolean,
    default: false
  },
  hasSource: {
    type: Boolean,
    default: false
  },
  isBusy: {
    type: Boolean,
    default: false
  },
  streaming: {
    type: Boolean,
    default: false
  },
  streamingText: {
    type: String,
    default: ''
  },
  streamingStep: {
    type: String,
    default: 'writing_script'
  },
  canCancelStream: {
    type: Boolean,
    default: false
  },
  flowId: {
    type: String,
    default: 'ep-detail'
  },
  review: {
    type: Object,
    default: null
  },
  reviewRunning: {
    type: Boolean,
    default: false
  },
  reviewStep: {
    type: String,
    default: 'reviewing_script'
  },
  reviewHintCount: {
    type: Number,
    default: 0
  },
  reviewApplying: {
    type: Boolean,
    default: false
  },
  reviewQueued: {
    type: Boolean,
    default: false
  },
  rewriteProgress: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['rewrite', 'cancel-rewrite', 'upload', 'close', 'input', 'retry-save', 'review', 'apply-review', 'cancel-review', 'assistant-applied']);
const {
  t
} = useI18n();
const state = ref('script');
watch(() => props.ep?.episode_id, () => {
  state.value = 'script';
});
watch(() => props.reviewRunning, arg => {
  if (arg) {
    state.value = 'review';
  }
});
watch(() => !!props.review || props.reviewRunning, arg => {
  if (!arg && state.value === 'review') {
    state.value = 'script';
  }
});
watch(() => props.rewriteProgress?.done, arg => {
  if (arg) {
    state.value = 'script';
  }
});
const canRun = computed(() => props.hasScript && !props.reviewRunning && !props.reviewQueued);
const title = computed(() => {
  if (!props.hasScript) return t('review.noScriptTip');
  if (props.reviewQueued) return t('review.queuedTip');
});
const computedValue = computed(() => {
  const review2 = props.review;
  return review2 ? review2.stale ? '↻' : review2.result?.verdict === 'pass' && !review2.counts?.total ? '✓' : String(review2.counts?.total ?? 0) : '';
});
const computedValue2 = computed(() => {
  const review2 = props.review;
  return review2 ? review2.stale ? 'stale' : review2.result?.verdict === 'pass' ? 'pass' : review2.counts?.major ? 'major' : 'minor' : '';
});
function onRetry() {
  emit('retry-save');
}
const computedValue3 = computed(() => {
  const ep2 = props.ep;
  return ep2 ? ep2.locked ? 'locked' : ep2.has_script ? ep2.script_stale ? 'sourceChanged' : ep2.script_source === 'user' || ep2.script_source === 'import' ? 'userEdited' : 'rewritten' : 'unwritten' : 'unwritten';
});
function fn(arg) {
  const value = `rewrite.episodeList.status.${arg}`;
  return t(value);
}
</script>

<template>
  <div class="ep-detail-panel card" :data-flow-id="flowId">
    <div class="ep-panel-head">
      <div class="ep-panel-identity">
        <span class="ep-panel-num">
          <span class="ep-num-label">EP</span>
          <b>{{ String(ep.episode_number).padStart(2, '0') }}</b>
        </span>
        <span v-if="ep.phase_key" class="tone-dot" :class="`phase-${ep.phase_key}`" aria-hidden="true" />
        <span class="ep-panel-title">{{ ep.title }}</span>
        <span class="ep-panel-status ep-status-badge" :class="`badge-${computedValue3}`">{{ fn(computedValue3) }}</span>
      </div>
      <div class="ep-panel-actions">
        <button
          type="button"
          class="btn btn-sm btn-ghost ep-review-btn"
          :disabled="!canRun"
          :title="title"
          @click="$emit('review')"
        ><span v-if="reviewRunning" class="ring-spinner sm" /> {{ review ? t('review.rerun') : t('review.run') }}</button>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="ep.locked || isBusy"
          :title="ep.locked ? fn('locked') : isBusy ? t('rewrite.episode.busyTip') : ''"
          @click="$emit('rewrite')"
        >{{ t('rewrite.episode.rewrite') }}</button>
        <button type="button" class="btn btn-sm" :disabled="ep.locked || isBusy" @click="$emit('upload')">{{ t('rewrite.episode.upload') }}</button>
        <button
          type="button"
          class="btn btn-sm ep-close-btn"
          :title="t('rewrite.episode.close')"
          @click="$emit('close')"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
    <div class="ep-panel-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        class="ep-tab"
        :class="{ on: state === 'script' }"
        :aria-selected="state === 'script'"
        @click="state = 'script'"
      >{{ t('rewrite.episode.scriptLabel') }}</button>
      <button
        type="button"
        role="tab"
        class="ep-tab"
        :class="{ on: state === 'source' }"
        :aria-selected="state === 'source'"
        @click="state = 'source'"
      >{{ t('rewrite.episode.sourceLabel') }}</button>
      <button
        v-if="hasScript &amp;&amp; hasSource"
        type="button"
        role="tab"
        class="ep-tab"
        :class="{ on: state === 'compare' }"
        :aria-selected="state === 'compare'"
        @click="state = 'compare'"
      >{{ t('rewrite.episode.compare') }}</button>
      <button
        v-if="review || reviewRunning"
        type="button"
        role="tab"
        class="ep-tab ep-tab-review"
        :class="{ on: state === 'review' }"
        :aria-selected="state === 'review'"
        @click="state = 'review'"
      >{{ t('review.tab') }} <span v-if="reviewRunning" class="ep-tab-dot" aria-hidden="true" /><span v-else-if="review" class="ep-tab-badge" :class="computedValue2">{{ computedValue }}</span></button>
    </div>
    <RewriteProgress
      v-if="rewriteProgress"
      v-bind="rewriteProgress"
      :chars-generated="(streamingText || '').length"
      :cancellable="canCancelStream"
      @cancel="$emit('cancel-rewrite')"
    />
    <div class="ep-panel-body">
      <template v-if="state === 'script'">
        <div v-if="ep.script_stale &amp;&amp; !streaming" class="source-changed-banner" role="alert"><svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg> {{ t('rewrite.episode.sourceChangedBadge') }} <button type="button" class="btn btn-sm" @click="$emit('rewrite')">{{ t('rewrite.episode.regenHint') }}</button></div>
        <div class="ep-script-layout">
          <div v-if="hasSource" class="ep-script-source-col">
            <span class="ep-col-label">{{ t('rewrite.episode.sourceLabel') }}</span>
            <div class="ep-source-text ep-col-scroll">{{ sourceText || t('rewrite.episode.sourceEmpty') }}</div>
          </div>
          <div class="ep-script-editor-col">
            <div class="ep-col-label-row">
              <span class="ep-col-label">{{ t('rewrite.episode.scriptLabel') }}</span>
              <LiveStatusLine
                v-if="streaming"
                :step="streamingStep || 'writing_script'"
                :cancellable="canCancelStream &amp;&amp; !rewriteProgress"
                @cancel="$emit('cancel-rewrite')"
              />
            </div>
            <div v-if="streaming" class="ep-script-stream-box">
              <StreamingText
                :text="streamingText"
                :streaming="true"
                :placeholder="t('streaming.waitingScript')"
                max-height="340px"
              />
            </div>
            <div v-else-if="!draftLoaded" class="ep-script-loading">
              <span class="ring-spinner sm" />
            </div>
            <CopilotEditableField
              v-else
              :target="{ type: 'episode_script', id: ep.episode_id }"
              :text="draft"
              :label="t('copilot.target.script')"
              :flush="flushDraft"
              @applied="$emit('assistant-applied', $event)"
            >
              <textarea
                :value="draft"
                class="textarea ep-script-textarea"
                :placeholder="t('rewrite.episode.scriptPlaceholder')"
                :disabled="ep.locked || isBusy"
                :title="isBusy ? t('rewrite.episode.busyTip') : undefined"
                rows="14"
                @input="$emit('input', $event.target.value)"
              ></textarea>
            </CopilotEditableField>
            <div class="ep-script-foot">
              <span class="ep-char-count">{{ t('rewrite.episode.charCount', { n: streaming ? (streamingText ?? '').length : (draft ?? '').length }) }}</span>
              <SaveIndicator
                v-if="!streaming"
                :status="draftStatus"
                :saved-at="draftSavedAt"
                :on-retry="onRetry"
              />
            </div>
          </div>
        </div>
      </template>
      <div v-else-if="state === 'source'" class="ep-source-panel">
        <p class="ep-source-text ep-mono">{{ sourceText || t('rewrite.episode.sourceEmpty') }}</p>
      </div>
      <ReviewPanel
        v-else-if="state === 'review'"
        :review="review"
        :running="reviewRunning"
        :step="reviewStep"
        :hint-count="reviewHintCount"
        :cancellable="reviewRunning"
        :applying="reviewApplying"
        :locked="ep.locked"
        :busy="isBusy"
        :can-run="canRun"
        @run="$emit('review')"
        @cancel="$emit('cancel-review')"
        @apply="$emit('apply-review', $event)"
      />
      <div v-else-if="state === 'compare'" class="ep-compare-panel">
        <div class="ep-compare-col">
          <span class="ep-compare-label">{{ t('rewrite.episode.sourceLabel') }}</span>
          <pre class="ep-compare-text">{{ sourceText || t('rewrite.episode.sourceEmpty') }}</pre>
        </div>
        <div class="ep-compare-divider" aria-hidden="true" />
        <div class="ep-compare-col">
          <span class="ep-compare-label">{{ t('rewrite.episode.scriptLabel') }}</span>
          <pre class="ep-compare-text">{{ draft ?? '' }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ep-detail-panel {
  animation: panel-in .18s var(--ease-out);
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  overflow: hidden;
}

@keyframes panel-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion:reduce) {
  .ep-detail-panel {
    animation: none;
  }
}

.ep-panel-head {
  align-items: center;
  border-bottom: 1px solid color-mix(in srgb,var(--border) 60%,transparent);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
}

.ep-panel-identity {
  align-items: center;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.ep-panel-num {
  align-items: baseline;
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}

.ep-num-label {
  font-family: var(--font-mono);
  font-size: 7.5px;
  font-weight: 600;
  letter-spacing: .1em;
  opacity: .45;
}

.ep-panel-num b {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 700;
}

.tone-dot {
  background: var(--tone,var(--border));
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.phase-setup {
  --tone: var(--phase-setup);
}

.phase-rising {
  --tone: var(--phase-rising);
}

.phase-turn {
  --tone: var(--phase-turn);
}

.phase-climax {
  --tone: var(--phase-climax);
}

.phase-resolution {
  --tone: var(--phase-resolution);
}

.ep-panel-title {
  color: var(--text-0);
  flex: 1;
  font-family: var(--font-content);
  font-size: 14.5px;
  letter-spacing: 0;
  line-height: 1.4;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ep-panel-title,
.ep-status-badge {
  font-weight: 500;
  white-space: nowrap;
}

.ep-status-badge {
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-2);
  flex-shrink: 0;
  font-size: 11.5px;
  padding: 2px 8px;
}

.badge-rewritten {
  border-color: var(--border);
  color: var(--state-done);
}

.badge-userEdited {
  border-color: var(--border);
  color: var(--text-1);
}

.badge-sourceChanged {
  border-color: var(--border);
  color: var(--warning);
}

.badge-locked {
  color: var(--text-3);
}

.ep-panel-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
}

.ep-close-btn {
  color: var(--text-3);
  padding: 4px 8px;
}

.ep-close-btn:hover {
  color: var(--text-0);
}

.ep-panel-tabs {
  border-bottom: 1px solid var(--border);
  display: flex;
  padding: 0 16px;
}

.ep-tab {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--text-3);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
  margin-bottom: -1px;
  padding: 8px 14px;
  transition: color .15s,border-color .15s;
}

.ep-tab:hover {
  color: var(--text-1);
}

.ep-tab.on {
  border-bottom-color: var(--brand);
  color: var(--text-0);
  font-weight: 600;
}

.ep-tab-review {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.ep-tab-badge {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  height: 16px;
  line-height: 16px;
  min-width: 16px;
  padding: 0 4px;
  text-align: center;
}

.ep-tab-badge.pass {
  background: var(--success-bg);
  border-color: color-mix(in srgb,var(--success) 35%,var(--border));
  color: var(--success);
}

.ep-tab-badge.major {
  background: var(--warning-bg);
  border-color: color-mix(in srgb,var(--warning) 35%,var(--border));
  color: var(--warning);
}

.ep-tab-badge.stale {
  background: transparent;
  border-style: dashed;
  color: var(--text-3);
}

.ep-tab-dot {
  animation: ep-tab-pulse 1.2s ease-in-out infinite;
  background: var(--brand);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

@keyframes ep-tab-pulse {
  0%,
  to {
    opacity: .35;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .ep-tab-dot {
    animation: none;
  }
}

.ep-panel-body {
  padding: 0;
}

.source-changed-banner {
  align-items: center;
  background: var(--sh-bg-panel);
  border-bottom: 1px solid var(--border);
  color: var(--text-2);
  display: flex;
  font-size: 12px;
  gap: 8px;
  padding: 7px 16px;
}

.source-changed-banner svg {
  color: var(--warning);
  flex-shrink: 0;
}

.ep-script-layout {
  display: flex;
  gap: 0;
  min-height: 280px;
}

.ep-script-source-col {
  border-right: 1px solid var(--border);
  flex: 0 0 38%;
  flex-direction: column;
  max-width: 38%;
}

.ep-script-editor-col,
.ep-script-source-col {
  display: flex;
  gap: 6px;
  min-width: 0;
  padding: 12px 14px;
}

.ep-script-editor-col {
  flex: 1;
  flex-direction: column;
}

@media (max-width:860px) {
  .ep-script-source-col {
    display: none;
  }
}

.ep-col-label-row {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  min-height: 22px;
}

.ep-col-label {
  color: var(--text-3);
  display: block;
  font-size: 11.5px;
  font-weight: 600;
}

.ep-script-stream-box {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 200px;
  padding: 10px 12px;
}

.ep-col-scroll {
  flex: 1;
  max-height: 320px;
  overflow-y: auto;
}

.ep-script-loading {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100px;
  justify-content: center;
}

.ep-script-textarea {
  flex: 1;
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.75;
  min-height: 200px;
  resize: vertical;
}

.ep-script-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.ep-script-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.ep-script-foot {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ep-char-count {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11.5px;
  margin-right: auto;
}

.ep-source-panel {
  padding: 14px 16px;
}

.ep-source-text {
  color: var(--text-2);
  font-size: 13.5px;
  line-height: 1.75;
  margin: 0;
  white-space: pre-wrap;
}

.ep-mono,
.ep-source-text {
  font-family: var(--font-content);
}

.ep-compare-panel {
  display: flex;
  gap: 0;
  min-height: 240px;
  padding: 14px 16px;
}

.ep-compare-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.ep-compare-label {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
}

.ep-compare-text {
  color: var(--text-1);
  flex: 1;
  font-family: var(--font-mono,monospace);
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
  max-height: 280px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.ep-compare-divider {
  background: var(--border);
  flex-shrink: 0;
  margin: 0 14px;
  width: 1px;
}
</style>
