<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { showError } from "@/shared/lib/diagnostics.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";

const props = defineProps({
  job: {},
  title: {},
  liveSummary: {},
  onCancel: {
    type: Function
  },
  onResume: {
    type: Function
  },
  onRetry: {
    type: Function
  }
});
const {
  t
} = useI18n();
const disabled = ref(false);
const disabled2 = ref(false);
const disabled3 = ref(false);
const computedValue = computed(() => props.job?.items.filter(arg => arg.status === 'failed') ?? []);
const computedValue2 = computed(() => props.job?.status === 'queued' || props.job?.status === 'running');
const computedValue3 = computed(() => (computedValue2.value || props.job?.status === 'interrupted') && !!props.onCancel);
const computedValue4 = computed(() => props.job?.status === 'interrupted' && !!props.onResume);
const computedValue5 = computed(() => {
  if (props.title) return props.title;
  switch (props.job?.type) {
    case 'rewrite':
      return t('jobs.panel.type.rewrite');
    case 'extract':
      return t('jobs.panel.type.extract');
    case 'storyboard':
      return t('jobs.panel.type.storyboard');
    case 'advisor':
      return t('jobs.panel.type.advisor');
    default:
      return t('jobs.panel.title');
  }
});
const ariaValuenow = computed(() => {
  const job2 = props.job;
  return !job2 || !job2.total ? 0 : Math.round((job2.done + job2.failed) / job2.total * 100);
});
const skipped = computed(() => props.job?.items.filter(arg => arg.status === 'skipped').length ?? 0);
const computedValue6 = computed(() => {
  const status = props.job?.status;
  if (!status) return '';
  const value = `jobs.panel.status.${status}`;
  return t(value);
});
const progressText = computed(() => {
  const liveSummary2 = props.liveSummary;
  if (!liveSummary2) return '';
  const list = [];
  return liveSummary2.episodeNumber != null && list.push(t('streaming.epLivePrefix', {
    ep: String(liveSummary2.episodeNumber).padStart(2, '0')
  })), liveSummary2.charsGenerated && liveSummary2.charsGenerated > 0 && list.push(t('streaming.charsGenerated', {
    n: liveSummary2.charsGenerated
  })), list.join(' · ');
});
function fn(arg) {
  const value = arg.episode_number != null ? t('jobs.panel.ep', {
      n: arg.episode_number
    }) : `#${arg.episode_id}`,
    value2 = `jobs.panel.epStatus.${arg.status}`,
    value3 = t(value2);
  return arg.error ? `${value}  ${value3} \u2014 ${arg.error}` : `${value}  ${value3}`;
}
async function handleClick() {
  if (!(!props.onCancel || disabled.value)) {
    disabled.value = true;
    try {
      await props.onCancel();
    } catch (error) {
      showError(error);
    } finally {
      disabled.value = false;
    }
  }
}
async function handleClick2() {
  if (!(!props.onResume || disabled2.value)) {
    disabled2.value = true;
    try {
      await props.onResume();
    } catch (error) {
      showError(error);
    } finally {
      disabled2.value = false;
    }
  }
}
async function fn2(arg) {
  if (!(!props.onRetry || disabled3.value)) {
    disabled3.value = true;
    try {
      await props.onRetry(arg);
    } catch (error) {
      showError(error);
    } finally {
      disabled3.value = false;
    }
  }
}
</script>

<template>
  <div
    v-if="job"
    class="job-panel"
    :class="`job-panel--${job.status}`"
    role="region"
    :aria-label="t('jobs.panel.title')"
  >
    <div class="job-panel-head">
      <div class="job-status-row">
        <span class="job-type-title">{{ computedValue5 }}</span>
        <span class="job-status-label">{{ computedValue6 }}</span>
        <span class="job-status-counts">
          <span class="job-count done">{{ job.done }} {{ t('jobs.panel.done') }}</span>
          <span v-if="job.failed" class="job-count failed">{{ job.failed }} {{ t('jobs.panel.failed') }}</span>
          <span class="job-count total">· {{ t('jobs.panel.total', { n: job.total }) }}</span>
        </span>
        <div class="job-actions">
          <button
            v-if="computedValue3"
            class="btn btn-sm"
            type="button"
            :disabled="disabled"
            @click="handleClick"
          ><span v-if="disabled" class="ring-spinner sm" /> {{ t('jobs.panel.cancel') }}</button>
          <button
            v-if="computedValue4"
            class="btn btn-sm btn-primary"
            type="button"
            :disabled="disabled2"
            @click="handleClick2"
          ><span v-if="disabled2" class="ring-spinner sm" /> {{ t('jobs.panel.resume') }}</button>
        </div>
      </div>
      <div
        class="job-progress-track"
        role="progressbar"
        :aria-valuenow="ariaValuenow"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="job-progress-fill"
          :class="{ 'fill-error': job.failed > 0 &amp;&amp; !computedValue2 }"
          :style="{ width: ariaValuenow + '%' }"
        />
      </div>
      <LiveStatusLine
        v-if="computedValue2 &amp;&amp; liveSummary"
        :step="liveSummary.step || 'starting'"
        :hint-count="liveSummary.hintCount || 0"
        :progress-text="progressText"
      />
    </div>
    <div class="job-dots-row" :aria-label="t('jobs.panel.dotsAria')">
      <div
        v-for="item in job.items"
        :key="item.id"
        class="job-dot"
        :class="[`dot-${item.status}`, { 'dot-retryable': item.status === 'failed' &amp;&amp; !!onRetry }]"
        :title="fn(item)"
        :aria-label="fn(item)"
        @click="$event => item.status === 'failed' &amp;&amp; onRetry ? fn2([item.episode_id]) : undefined"
      >
        <span v-if="item.status === 'running'" class="dot-pulse" />
      </div>
    </div>
    <div v-if="computedValue.length &amp;&amp; !computedValue2 &amp;&amp; onRetry" class="job-retry-row">
      <button
        class="btn btn-sm"
        type="button"
        :disabled="disabled3"
        @click="fn2(computedValue.map(item => item.episode_id))"
      ><span v-if="disabled3" class="ring-spinner sm" /> {{ disabled3 ? t('jobs.panel.retrying') : t('jobs.panel.retryAll') }}</button>
    </div>
    <div v-if="!computedValue2 &amp;&amp; job.status !== 'queued'" class="job-summary">{{ t('jobs.panel.summary', { done: job.done, failed: job.failed, skipped: skipped }) }}</div>
    <div v-if="job.status === 'interrupted'" class="job-interrupted-hint">{{ t('jobs.panel.status.interrupted_hint') }}</div>
  </div>
</template>

<style scoped>
.job-panel {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  transition: border-color .2s var(--ease-out);
}

.job-panel--running {
  border-color: var(--border-strong);
}

.job-panel--completed {
  border-color: var(--success);
}

.job-panel--failed {
  border-color: var(--error);
}

.job-panel--interrupted {
  border-color: var(--warning);
}

.job-panel-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.job-status-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.job-type-title {
  color: var(--text-0);
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 650;
}

.job-status-label {
  color: var(--text-2);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
}

.job-status-counts {
  align-items: center;
  color: var(--text-3);
  display: flex;
  flex: 1;
  font-size: 11.5px;
  gap: 6px;
  min-width: 0;
}

.job-count {
  white-space: nowrap;
}

.job-count.done {
  color: var(--success);
}

.job-count.failed {
  color: var(--error);
}

.job-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  margin-left: auto;
}

.job-progress-track {
  background: var(--bg-3);
  border-radius: 2px;
  height: 3px;
  overflow: hidden;
}

.job-progress-fill {
  background: var(--accent);
  border-radius: 2px;
  height: 100%;
  transition: width .4s var(--ease-out);
}

.job-progress-fill.fill-error {
  background: var(--error);
}

.job-dots-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 10px;
}

.job-dot {
  background: var(--bg-3);
  border-radius: 50%;
  cursor: default;
  height: 10px;
  position: relative;
  transition: background .2s var(--ease-out),transform .15s var(--ease-out);
  width: 10px;
}

.job-dot:hover {
  transform: scale(1.4);
}

.job-dot.dot-queued {
  background: var(--bg-3);
}

.job-dot.dot-running {
  background: var(--accent);
}

.job-dot.dot-done {
  background: var(--success);
}

.job-dot.dot-failed {
  background: var(--error);
}

.job-dot.dot-skipped {
  background: var(--border-strong);
  opacity: .5;
}

.job-dot.dot-cancelled {
  background: var(--border-strong);
  opacity: .4;
}

.dot-pulse {
  animation: dot-pulse 1.6s ease-out infinite;
  border: 2px solid var(--accent);
  border-radius: 50%;
  inset: -3px;
  opacity: 0;
  position: absolute;
}

@keyframes dot-pulse {
  0% {
    opacity: .7;
    transform: scale(.9);
  }
  to {
    opacity: 0;
    transform: scale(1.8);
  }
}

@media (prefers-reduced-motion:reduce) {
  .dot-pulse {
    animation: none;
  }
  .job-progress-fill {
    transition: none;
  }
}

.job-summary {
  color: var(--text-3);
  font-size: 11.5px;
}

.job-interrupted-hint {
  color: var(--warning);
  font-size: 11.5px;
  font-weight: 500;
}

.job-dot.dot-retryable {
  cursor: pointer;
}

.job-dot.dot-retryable:hover {
  filter: brightness(1.2);
  transform: scale(1.5);
}

.job-retry-row {
  align-items: center;
  display: flex;
  gap: 8px;
}
</style>
