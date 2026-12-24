<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  ep: {
    type: Object,
    required: true
  },
  jobStatus: {
    type: String,
    default: null
  },
  review: {
    type: Object,
    default: null
  }
});
const {
  t
} = useI18n();
const list = ['queued', 'running'];
const computedValue = computed(() => !!props.jobStatus && list.includes(props.jobStatus));
const computedValue2 = computed(() => props.jobStatus === 'failed');
const computedValue3 = computed(() => {
  const ep2 = props.ep;
  return ep2.locked ? 'locked' : ep2.has_script ? ep2.script_stale ? 'sourceChanged' : ep2.script_source === 'user' || ep2.script_source === 'import' ? 'userEdited' : 'rewritten' : 'unwritten';
});
function fn(arg) {
  const value2 = `rewrite.episodeList.status.${arg}`;
  return t(value2);
}
const computedValue4 = computed(() => computedValue.value ? fn('running') : fn(computedValue3.value));
const computedValue5 = computed(() => {
  const review2 = props.review;
  if (!review2) return null;
  if (review2.stale) return {
    tone: 'stale',
    label: t('review.node.stale')
  };
  if (review2.verdict === 'pass') return {
    tone: 'pass',
    label: t('review.node.pass')
  };
  const count = Number(review2.issue_count) || 0;
  return {
    tone: review2.major_count ? 'major' : 'minor',
    count,
    label: t('review.node.issues', {
      n: count
    })
  };
});
const computedValue6 = computed(() => {
  const phase_key = props.ep.phase_key;
  return phase_key ? `phase-${phase_key}` : '';
});
const value = {
  setup: 'plan.tree.phaseKey.setup',
  rising: 'plan.tree.phaseKey.rising',
  turn: 'plan.tree.phaseKey.turn',
  climax: 'plan.tree.phaseKey.climax',
  resolution: 'plan.tree.phaseKey.resolution'
};
const title = computed(() => {
  const phase_key = props.ep.phase_key;
  return phase_key && value[phase_key] ? t(value[phase_key]) : '';
});
</script>

<template>
  <div class="ep-node-inner">
    <div class="ep-node-phase-bar" :class="computedValue6" :title="title" aria-hidden="true" />
    <div class="ep-node-main">
      <span class="ep-node-ep-num">{{ String(ep.episode_number).padStart(2, '0') }}</span>
      <span class="ep-node-title" :title="ep.title">{{ ep.title }}</span>
      <span
        v-if="computedValue5"
        class="ep-node-review"
        :class="`rv-${computedValue5.tone}`"
        :title="computedValue5.label"
        :aria-label="computedValue5.label"
      >
        <svg
          v-if="computedValue5.tone === 'pass'"
          width="8"
          height="8"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="2,6 5,9 10,3" />
        </svg>
        <svg
          v-else-if="computedValue5.tone === 'stale'"
          width="8"
          height="8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <polyline points="21 3 21 9 15 9" />
        </svg>
        <template v-else>{{ computedValue5.count }}</template>
      </span>
    </div>
    <div class="ep-node-footer">
      <span v-if="computedValue" class="ep-node-job-dot dot-running">
        <span class="dot-pulse" aria-hidden="true" />
      </span>
      <span v-else-if="computedValue2" class="ep-node-job-dot dot-failed" />
      <span v-else-if="computedValue3 === 'rewritten'" class="ep-node-check" aria-hidden="true">
        <svg
          width="8"
          height="8"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="2,6 5,9 10,3" />
        </svg>
      </span>
      <span class="ep-node-status-badge" :class="`badge-${computedValue3}`">{{ computedValue4 }}</span>
    </div>
  </div>
</template>

<style scoped>
.ep-node-inner {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 64px;
  width: 100%;
}

.ep-node-phase-bar {
  background: transparent;
  flex-shrink: 0;
  height: 3px;
  width: 100%;
}

.ep-node-phase-bar.phase-setup {
  background: var(--phase-setup);
}

.ep-node-phase-bar.phase-rising {
  background: var(--phase-rising);
}

.ep-node-phase-bar.phase-turn {
  background: var(--phase-turn);
}

.ep-node-phase-bar.phase-climax {
  background: var(--phase-climax);
}

.ep-node-phase-bar.phase-resolution {
  background: var(--phase-resolution);
}

.ep-node-main {
  align-items: baseline;
  display: flex;
  flex: 1;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
  padding: 6px 8px 2px;
}

.ep-node-ep-num {
  color: var(--text-3);
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  opacity: .7;
}

.ep-node-title {
  color: var(--text-0);
  flex: 1;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.35;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ep-node-review {
  align-items: center;
  align-self: center;
  animation: ep-node-review-in .2s var(--ease-out);
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-2);
  display: inline-flex;
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
  height: 15px;
  justify-content: center;
  line-height: 1;
  min-width: 15px;
  padding: 0 3px;
}

.ep-node-review.rv-pass {
  background: var(--success-bg);
  border-color: color-mix(in srgb,var(--success) 35%,var(--border));
  color: var(--success);
}

.ep-node-review.rv-major {
  background: var(--warning-bg);
  border-color: color-mix(in srgb,var(--warning) 40%,var(--border));
  color: var(--warning);
}

.ep-node-review.rv-stale {
  background: transparent;
  border-style: dashed;
  color: var(--text-3);
}

@keyframes ep-node-review-in {
  0% {
    opacity: 0;
    transform: scale(.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.ep-node-footer {
  align-items: center;
  display: flex;
  flex-wrap: nowrap;
  gap: 3px;
  overflow: hidden;
  padding: 2px 8px 5px;
}

.ep-node-job-dot {
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
  height: 6px;
  position: relative;
  width: 6px;
}

.dot-queued,
.dot-running {
  background: var(--brand);
}

.dot-done {
  background: var(--state-done);
}

.dot-failed {
  background: var(--error);
}

.dot-pulse {
  animation: dot-pulse 1.6s ease-out infinite;
  border: 2px solid var(--brand);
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
    transform: scale(2);
  }
}

.ep-node-check {
  align-items: center;
  color: var(--state-done);
  display: inline-flex;
  flex-shrink: 0;
}

.ep-node-status-badge {
  background: transparent;
  border: none;
  color: var(--text-3);
  flex-shrink: 1;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
  overflow: hidden;
  padding: 0 2px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge-rewritten {
  color: var(--state-done);
}

.badge-userEdited {
  color: var(--text-2);
}

.badge-sourceChanged {
  color: var(--warning);
}

.badge-locked {
  color: var(--text-3);
}

.badge-running {
  color: var(--brand-text);
}

.badge-unwritten {
  color: var(--text-3);
}

@media (prefers-reduced-motion:reduce) {
  .dot-pulse,
  .ep-node-review {
    animation: none;
  }
}
</style>
