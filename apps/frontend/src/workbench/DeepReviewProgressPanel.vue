<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbProgress from "@/shared/WbProgress.vue";
import WbBadge from "@/shared/WbBadge.vue";

const props = defineProps({
  subagents: {},
  concurrency: {}
});
const {
  t
} = useI18n();
const computedValue = computed(() => Math.max(props.subagents.length, 1));
const completed = computed(() => props.subagents.filter(subagent => subagent.status === 'completed').length);
const computedValue2 = computed(() => props.subagents.filter(subagent => subagent.status === 'completed' || subagent.status === 'failed' || subagent.status === 'stopped').length);
const value = computed(() => Math.round(computedValue2.value / computedValue.value * 100));
const ariaLabel = computed(() => t('workbench.deepReview.progress.header', {
  completed: completed.value,
  planned: props.subagents.length
}));
function fn(arg) {
  return t(arg === 'correctness' ? 'workbench.deepReview.directions.correctness' : arg === 'security' ? 'workbench.deepReview.directions.security' : 'workbench.deepReview.directions.maintainability');
}
function fn2(arg) {
  return t(arg === 'running' ? 'workbench.deepReview.subagentStatus.running' : arg === 'completed' ? 'workbench.deepReview.subagentStatus.completed' : arg === 'failed' ? 'workbench.deepReview.subagentStatus.failed' : arg === 'stopped' ? 'workbench.deepReview.subagentStatus.stopped' : 'workbench.deepReview.subagentStatus.pending');
}
function fn3(arg) {
  return arg === 'running' ? 'info' : arg === 'completed' ? 'success' : arg === 'failed' ? 'danger' : arg === 'stopped' ? 'warning' : 'neutral';
}
</script>

<template>
  <div class="wb-deep-progress" data-testid="deep-review-progress-panel">
    <div class="wb-deep-progress-header">
      <span class="wb-deep-progress-title" data-testid="deep-review-progress-title">{{ ariaLabel }}</span>
      <WbBadge
        v-if="concurrency.hasParallelOverlap"
        variant="info"
        size="sm"
        class="wb-deep-overlap-badge"
        data-testid="deep-review-overlap-badge"
      >{{ t('workbench.deepReview.progress.overlapVerified', { maxConcurrent: concurrency.maxConcurrentSubagents, pairs: concurrency.overlappingPairCount }) }}</WbBadge>
    </div>
    <WbProgress :value="value" size="sm" show-value="" :aria-label="ariaLabel" />
    <ul class="wb-deep-subagent-list" data-testid="deep-review-subagent-list">
      <li
        v-for="subagent in subagents"
        :key="subagent.id"
        class="wb-deep-subagent-row"
        :class="`is-${subagent.status}`"
        :data-direction="subagent.direction"
        data-testid="deep-review-subagent-item"
      >
        <WbSpinner v-if="subagent.status === 'running'" size="xs" aria-hidden="true" />
        <span v-else class="wb-deep-subagent-dot" :class="`st-${subagent.status}`" aria-hidden="true" />
        <span class="wb-deep-subagent-name">{{ fn(subagent.direction) }}</span>
        <WbBadge
          variant="neutral"
          size="sm"
          class="wb-deep-subagent-perm"
          data-testid="deep-review-subagent-perm"
        >{{ t('workbench.deepReview.progress.readOnlyTag') }} ({{ subagent.effectivePermissionMode }}) </WbBadge>
        <WbBadge
          :variant="fn3(subagent.status)"
          size="sm"
          class="wb-deep-subagent-status"
          data-testid="deep-review-subagent-status"
        >{{ fn2(subagent.status) }}</WbBadge>
        <span class="wb-deep-subagent-count" data-testid="deep-review-subagent-raw-count">{{ t('workbench.deepReview.progress.rawFindingsCount', { count: subagent.rawFindingCount }) }}</span>
        <span
          v-if="subagent.errorMessage"
          class="wb-deep-subagent-error"
          role="alert"
          data-testid="deep-review-subagent-error"
        >{{ subagent.errorMessage }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wb-deep-progress {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs);
  gap: 8px;
  padding: 10px 12px;
}

.wb-deep-progress-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.wb-deep-progress-title {
  color: var(--wb-fg-0);
  font-weight: 600;
}

.wb-deep-overlap-badge {
  font-family: var(--wb-font-mono);
}

.wb-deep-subagent-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-deep-subagent-row {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 10px;
}

.wb-deep-subagent-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.wb-deep-subagent-dot.st-completed {
  background: var(--wb-success);
}

.wb-deep-subagent-dot.st-failed {
  background: var(--wb-danger);
}

.wb-deep-subagent-dot.st-stopped {
  background: var(--wb-warning);
}

.wb-deep-subagent-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
  font-weight: 600;
}

.wb-deep-subagent-count,
.wb-deep-subagent-perm {
  font-family: var(--wb-font-mono);
}

.wb-deep-subagent-count {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.wb-deep-subagent-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  width: 100%;
}
</style>
