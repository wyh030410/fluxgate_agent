<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";

defineProps({
  group: {},
  activeFindingId: {},
  fixingId: {},
  readonly: {
    type: Boolean
  }
});
defineEmits(['locate', 'fix-one', 'dismiss', 'reopen']);
const {
  t
} = useI18n();
function fn(arg) {
  return t(arg === 'high' ? 'workbench.review.severity.high' : arg === 'low' ? 'workbench.review.severity.low' : arg === 'info' ? 'workbench.review.severity.info' : 'workbench.review.severity.medium');
}
function fn2(arg) {
  return t(arg === 'fixed' ? 'workbench.review.status.fixed' : arg === 'fix_requested' ? 'workbench.review.status.fix_requested' : arg === 'dismissed' ? 'workbench.review.status.dismissed' : 'workbench.review.status.open');
}
function fn3(arg) {
  return arg === 'fixed' ? 'success' : arg === 'fix_requested' ? 'info' : arg === 'dismissed' ? 'neutral' : 'warning';
}
function fn4(arg) {
  return t(arg === 'file_not_in_diff' ? 'workbench.review.unlocatable.file_not_in_diff' : arg === 'binary_file' ? 'workbench.review.unlocatable.binary_file' : arg === 'diff_outdated' ? 'workbench.review.unlocatable.diff_outdated' : 'workbench.review.unlocatable.line_not_in_diff');
}
</script>

<template>
  <WbCollapsible :default-open="true" class="wb-review-file-group" data-testid="review-file-group">
    <ul class="wb-review-finding-list">
      <li
        v-for="finding in group.findings"
        :key="finding.id"
        class="wb-review-finding-row"
        :class="[`is-${finding.status}`, { 'is-walkthrough-current': activeFindingId === finding.id }]"
        :data-finding-id="finding.id"
        data-testid="review-finding-item"
      >
        <div class="wb-review-finding-top">
          <span class="wb-review-finding-ordinal" data-testid="review-finding-ordinal"> #{{ finding.ordinal }}</span>
          <span class="wb-review-finding-dot" :class="`sev-${finding.severity}`" aria-hidden="true" />
          <span class="wb-review-finding-sev">{{ fn(finding.severity) }}</span>
          <span class="wb-review-finding-title" data-testid="review-finding-title">{{ finding.title }}</span>
          <WbTooltip
            v-if="finding.inCurrentDiff &amp;&amp; finding.lineNumber !== null"
            :text="t('workbench.review.locateInDiff')"
          >
            <WbButton
              variant="outline"
              size="xs"
              class="wb-review-line-btn"
              :aria-label="t('workbench.review.locateInDiff')"
              data-testid="review-finding-locate-btn"
              @click="$emit('locate', finding.id)"
            >{{ finding.side === 'old' ? t('workbench.review.oldLineLabel', { line: finding.lineNumber }) : t('workbench.review.lineLabel', { line: finding.lineNumber }) }}</WbButton>
          </WbTooltip>
          <WbBadge v-else variant="warning" size="sm" data-testid="review-finding-unlocatable-tag">{{ finding.lineNumber !== null ? `${t('workbench.review.lineLabel', { line: finding.lineNumber })} \xB7 ${t('workbench.review.unlocatable.badge')}` : `${t('workbench.review.fileLevelLabel')} \xB7 ${t('workbench.review.unlocatable.badge')}` }}</WbBadge>
          <WbBadge
            :variant="fn3(finding.status)"
            size="sm"
            class="wb-review-status-pill"
            data-testid="review-finding-status"
          >{{ fn2(finding.status) }}</WbBadge>
        </div>
        <p class="wb-review-finding-desc" data-testid="review-finding-description">{{ finding.description }}</p>
        <p v-if="finding.suggestion" class="wb-review-finding-suggestion">
          <strong>{{ t('workbench.review.suggestionLabel') }}</strong>
          <span>{{ finding.suggestion }}</span>
        </p>
        <p
          v-if="!finding.inCurrentDiff"
          class="wb-review-unlocatable-explain"
          role="status"
          data-testid="review-finding-unlocatable-explain"
        >{{ fn4(finding.unlocatableReason) }}</p>
        <div class="wb-review-finding-footer">
          <div class="wb-review-trace-meta" data-testid="review-finding-traceability">
            <span>{{ t('workbench.review.traceability.originVersion', { version: finding.originDiffVersion.slice(0, 7) }) }}</span>
            <span v-if="finding.resolvedDiffVersion"> · {{ t('workbench.review.traceability.resolvedVersion', { version: finding.resolvedDiffVersion.slice(0, 7) }) }}</span>
            <span v-if="finding.statusHistory &amp;&amp; finding.statusHistory.length > 0"> · {{ t('workbench.review.traceability.historyCount', { n: finding.statusHistory.length }) }}</span>
          </div>
          <div v-if="!readonly" class="wb-review-finding-actions">
            <WbButton
              v-if="finding.status !== 'fixed'"
              variant="default"
              size="xs"
              :loading="fixingId === finding.id"
              :disabled="fixingId === finding.id"
              data-testid="review-finding-fix-one-btn"
              @click="$emit('fix-one', finding.id)"
            >{{ fixingId === finding.id ? t('workbench.review.fixingThisOne') : t('workbench.review.fixThisOne') }}</WbButton>
            <WbButton
              v-if="finding.status === 'open'"
              variant="outline"
              size="xs"
              data-testid="review-finding-dismiss-btn"
              @click="$emit('dismiss', finding.id)"
            >{{ t('workbench.review.dismiss') }}</WbButton>
            <WbButton
              v-else-if="finding.status === 'dismissed'"
              variant="outline"
              size="xs"
              data-testid="review-finding-reopen-btn"
              @click="$emit('reopen', finding.id)"
            >{{ t('workbench.review.reopen') }}</WbButton>
          </div>
        </div>
      </li>
    </ul>
    <template #trigger="{ open }">
      <button type="button" class="wb-review-file-header">
        <ChevronRightIcon
          :size="14"
          :stroke-width="1.75"
          class="wb-review-file-chevron"
          :class="{ 'is-open': open }"
          aria-hidden="true"
        />
        <code class="wb-review-file-path" data-testid="review-group-file-path">{{ group.filePath }}</code>
        <WbBadge
          v-if="!group.inCurrentDiff"
          variant="warning"
          size="sm"
          data-testid="review-group-unlocatable-badge"
        >{{ t('workbench.review.unlocatable.badge') }}</WbBadge>
        <WbBadge variant="neutral" size="sm" class="wb-review-file-counts" data-testid="review-group-counts">{{ t('workbench.review.fileCounts', { open: group.openCount, total: group.totalCount }) }}</WbBadge>
      </button>
    </template>
  </WbCollapsible>
</template>

<style scoped>
.wb-review-file-group {
  border-top: 1px solid var(--wb-border);
}

.wb-review-file-header {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 0;
  color: var(--wb-fg-0);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: var(--wb-text-xs);
  gap: 8px;
  min-height: 36px;
  outline: none;
  padding: 6px 12px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-review-file-header:hover {
  background: var(--wb-bg-hover);
}

.wb-review-file-header:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-review-file-chevron {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-review-file-chevron.is-open {
  transform: rotate(90deg);
}

.wb-review-file-path {
  color: var(--wb-fg-0);
  font-family: var(--wb-font-mono);
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-review-file-counts {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.wb-review-finding-list {
  background: var(--wb-bg-surface);
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-review-finding-row {
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
}

.wb-review-finding-row.is-walkthrough-current {
  background: var(--wb-bg-active);
  box-shadow: inset 3px 0 0 var(--wb-primary);
}

.wb-review-finding-row.is-dismissed {
  opacity: .72;
}

.wb-review-finding-top {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-review-finding-ordinal {
  color: var(--wb-fg-3);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
}

.wb-review-finding-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.wb-review-finding-dot.sev-high {
  background: var(--wb-danger);
}

.wb-review-finding-dot.sev-medium {
  background: var(--wb-warning);
}

.wb-review-finding-dot.sev-low {
  background: var(--wb-info);
}

.wb-review-finding-dot.sev-info {
  background: var(--wb-fg-3);
}

.wb-review-finding-sev {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-review-finding-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
}

.wb-review-line-btn {
  font-family: var(--wb-font-mono);
}

.wb-review-status-pill {
  margin-left: auto;
}

.wb-review-finding-desc {
  line-height: 1.5;
}

.wb-review-finding-desc,
.wb-review-finding-suggestion {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.wb-review-finding-suggestion {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-sm);
  display: flex;
  gap: 6px;
  padding: 6px 8px;
}

.wb-review-unlocatable-explain {
  color: var(--wb-warning-fg);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.wb-review-finding-footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.wb-review-trace-meta {
  color: var(--wb-fg-3);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
}

.wb-review-finding-actions {
  align-items: center;
  display: flex;
  gap: 6px;
}

@media (prefers-reduced-motion:reduce) {
  .wb-review-file-chevron,
  .wb-review-file-header {
    transition: none !important;
  }
}
</style>
