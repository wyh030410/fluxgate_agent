<script setup lang="ts">
import { Layers3Icon } from "lucide-vue-next";
import { computed, reactive, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import ReviewFileGroup from "@/workbench/ReviewFileGroup.vue";
import ReviewWalkthroughBar from "@/workbench/ReviewWalkthroughBar.vue";
import { fn_deepReview } from "@/workbench/lib/deepReviewSession.js";
import DeepReviewConfirmDialog from "@/workbench/DeepReviewConfirmDialog.vue";
import DeepReviewProgressPanel from "@/workbench/DeepReviewProgressPanel.vue";

const props = defineProps({
  deepReview: {},
  diffSnapshot: {},
  diffController: {},
  busy: {
    type: Boolean
  },
  archived: {
    type: Boolean
  }
});
const emit = defineEmits(['prepare', 'reopen', 'fix', 'dismiss', 'apply', 'confirm-start', 'cancel-confirm', 'stop-deep-review', 'walkthrough-change']);
const {
  t
} = useI18n();
const controller = reactive(fn_deepReview({
  wrapState: arg => reactive(arg),
  sessionId: props.deepReview?.sessionId,
  accountId: props.deepReview?.accountId ?? 'local:default',
  archived: props.archived ?? false,
  diffController: props.diffController ?? null,
  onNavigateDiff: arg => {
    emit('walkthrough-change', arg);
  }
}));
watch(() => props.diffController, arg => {
  controller.connectDiffController(arg ?? null);
}, {
  immediate: true
});
watch(() => [props.deepReview, props.diffSnapshot], ([arg, arg2]) => {
  if (arg) {
    controller.loadDeepReview(arg, arg2 ?? null);
  } else {
    if (arg2) {
      controller.updateDiffSnapshot(arg2);
    }
  }
}, {
  immediate: true
});
watch(() => props.archived, arg => {
  controller.state.archived = !!arg;
});
const computedValue = computed(() => controller.state.deepReview);
const computedValue2 = computed(() => computedValue.value?.counts.totalCount ?? 0);
const computedValue3 = computed(() => computedValue.value?.counts.openCount ?? 0);
const loading = computed(() => controller.state.applyingFixes);
const navigation = computed(() => controller.walkthroughState());
function fn(arg) {
  return t(arg === 'correctness' ? 'workbench.deepReview.directions.correctness' : arg === 'security' ? 'workbench.deepReview.directions.security' : 'workbench.deepReview.directions.maintainability');
}
function fn2(arg) {
  return !arg || !computedValue.value ? 0 : computedValue.value.findings.find(finding => finding.id === arg)?.ordinal ?? 0;
}
function handleClick() {
  emit('prepare');
}
async function handleConfirm() {
  if (computedValue.value) {
    emit('confirm-start', {
      sessionId: computedValue.value.sessionId,
      deepReviewId: computedValue.value.id,
      args: ''
    });
  }
}
async function handleCancel() {
  if (computedValue.value) {
    emit('cancel-confirm', {
      sessionId: computedValue.value.sessionId,
      deepReviewId: computedValue.value.id
    });
  }
}
async function handleClick2() {
  if (computedValue.value) {
    emit('stop-deep-review', {
      sessionId: computedValue.value.sessionId,
      deepReviewId: computedValue.value.id
    });
  }
}
function handleClick3() {
  controller.toggleRawFindings();
}
function handleClick4() {
  controller.startWalkthrough();
}
function handlePrev() {
  controller.prevFinding();
}
function handleNext() {
  controller.nextFinding();
}
function handleClose() {
  controller.stopWalkthrough();
}
function handleLocate(arg) {
  controller.startWalkthrough(arg);
}
async function handleFixOne(arg) {
  emit('fix', arg);
}
async function handleDismiss(arg) {
  emit('dismiss', arg);
}
function handleReopen(arg) {
  emit('reopen', arg);
}
async function handleClick5() {
  emit('apply');
}
defineExpose({
  controller
});
</script>

<template>
  <WbFrame
    class="wb-deep-review-card"
    panel-padding="none"
    role="region"
    :aria-busy="busy"
    :aria-label="t('workbench.deepReview.title')"
    data-testid="workbench-deep-review-card"
  >
    <header class="wb-deep-header">
      <div class="wb-deep-header-left">
        <Layers3Icon :size="16" :stroke-width="1.75" aria-hidden="true" />
        <h3 class="wb-deep-title">{{ t('workbench.deepReview.title') }}</h3>
        <WbTooltip :text="t('workbench.deepReview.localDistinctionHint')">
          <WbBadge variant="info" size="sm" data-testid="deep-review-local-scope-badge">{{ t('workbench.deepReview.localDeepBadge') }}</WbBadge>
        </WbTooltip>
        <WbBadge
          v-if="computedValue"
          variant="neutral"
          size="sm"
          class="wb-deep-version-tag"
          data-testid="deep-review-diff-version-tag"
        > v:{{ computedValue.latestDiffVersion.slice(0, 7) }}</WbBadge>
      </div>
      <div class="wb-deep-header-right">
        <WbButton
          v-if="!archived &amp;&amp; computedValue &amp;&amp; !['pending_confirmation', 'running'].includes(computedValue.status)"
          variant="default"
          size="sm"
          :disabled="busy"
          data-testid="deep-review-open-confirm-btn"
          @click="handleClick"
        >{{ t('workbench.deepReview.entryButton') }}</WbButton>
        <WbButton
          v-if="!archived &amp;&amp; computedValue &amp;&amp; computedValue.status === 'running'"
          variant="destructive"
          size="sm"
          :loading="controller.state.stopping"
          :disabled="busy || controller.state.stopping"
          data-testid="deep-review-stop-btn"
          @click="handleClick2"
        >{{ controller.state.stopping ? t('workbench.deepReview.stoppingButton') : t('workbench.deepReview.stopButton') }}</WbButton>
        <WbButton
          v-if="computedValue &amp;&amp; !computedValue.isEmptyDiff &amp;&amp; computedValue2 > 0"
          variant="outline"
          size="sm"
          data-testid="deep-review-walkthrough-btn"
          @click="handleClick4"
        >{{ t('workbench.review.walkthroughInChanges') }}</WbButton>
        <WbButton
          v-if="!archived &amp;&amp; computedValue &amp;&amp; !computedValue.isEmptyDiff &amp;&amp; computedValue2 > 0"
          variant="default"
          size="sm"
          :loading="loading"
          :disabled="busy || loading || computedValue3 === 0"
          data-testid="deep-review-apply-fixes-btn"
          @click="handleClick5"
        >{{ loading ? t('workbench.review.applyingFixes') : computedValue3 > 0 ? t('workbench.review.applyFixes', { n: computedValue3 }) : t('workbench.review.allResolved') }}</WbButton>
      </div>
    </header>
    <div class="wb-deep-scope-note" data-testid="deep-review-local-distinction-note">{{ t('workbench.deepReview.localDistinctionHint') }}</div>
    <DeepReviewConfirmDialog
      :open="controller.state.confirmDialogOpen &amp;&amp; !archived"
      :busy="busy"
      :planned-count="computedValue?.plannedSubagentCount ?? 3"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
    <div
      v-if="computedValue &amp;&amp; computedValue.status === 'cancelled'"
      class="wb-deep-state"
      role="status"
      data-testid="deep-review-cancelled-state"
    >
      <WbEmpty
        variant="compact"
        :title="t('workbench.deepReview.cancelledTitle')"
        :description="t('workbench.deepReview.cancelledDesc')"
      />
    </div>
    <div
      v-else-if="computedValue &amp;&amp; (computedValue.isEmptyDiff || computedValue.status === 'no_changes')"
      class="wb-deep-state"
      role="status"
      data-testid="deep-review-no-changes-state"
    >
      <WbEmpty
        variant="compact"
        :title="t('workbench.deepReview.noChangesTitle')"
        :description="computedValue.summary || t('workbench.deepReview.noChangesDesc')"
      />
    </div>
    <template v-else-if="computedValue &amp;&amp; computedValue.status !== 'pending_confirmation'">
      <WbAlert
        v-if="computedValue.status === 'incomplete'"
        variant="warning"
        compact=""
        class="wb-deep-banner"
        data-testid="deep-review-incomplete-banner"
      >{{ t('workbench.deepReview.incompleteBanner', { completed: computedValue.concurrency.completedSubagentCount, planned: computedValue.plannedSubagentCount, failed: computedValue.concurrency.failedSubagentCount }) }}</WbAlert>
      <WbAlert
        v-if="computedValue.status === 'stopped'"
        variant="default"
        compact=""
        class="wb-deep-banner"
        data-testid="deep-review-stopped-banner"
      >{{ t('workbench.deepReview.stoppedBanner', { ms: computedValue.stopElapsedMs ?? 0 }) }}</WbAlert>
      <DeepReviewProgressPanel :subagents="computedValue.subagents" :concurrency="computedValue.concurrency" />
      <div class="wb-deep-summary-bar" data-testid="deep-review-summary-bar">
        <span class="wb-deep-summary-text">{{ computedValue.summary }}</span>
        <WbBadge variant="info" size="sm" data-testid="deep-review-dedup-badge">{{ t('workbench.deepReview.dedup.summaryBadge', { raw: computedValue.counts.rawTotalCount, merged: computedValue.counts.totalCount, deduped: computedValue.counts.dedupedCount }) }}</WbBadge>
        <WbButton
          v-if="computedValue.rawFindings.length > 0"
          variant="outline"
          size="xs"
          :aria-expanded="controller.state.showRawFindings"
          data-testid="deep-review-toggle-raw-btn"
          @click="handleClick3"
        >{{ controller.state.showRawFindings ? t('workbench.deepReview.dedup.toggleRawHide', { count: computedValue.rawFindings.length }) : t('workbench.deepReview.dedup.toggleRawShow', { count: computedValue.rawFindings.length }) }}</WbButton>
      </div>
      <div class="wb-deep-no-autofix-note" data-testid="deep-review-no-autofix-note">{{ t('workbench.deepReview.noAutoFixNotice') }}</div>
      <div
        v-if="controller.state.showRawFindings &amp;&amp; computedValue.rawFindings.length > 0"
        class="wb-deep-raw-drawer"
        data-testid="deep-review-raw-findings-drawer"
      >
        <div class="wb-deep-raw-title">{{ t('workbench.deepReview.dedup.rawTableTitle', { count: computedValue.rawFindings.length }) }}</div>
        <ul class="wb-deep-raw-list">
          <li
            v-for="rawFinding in computedValue.rawFindings"
            :key="rawFinding.id"
            class="wb-deep-raw-item"
            :class="{ 'is-duplicate': rawFinding.isDuplicate }"
            data-testid="deep-review-raw-finding-item"
          >
            <span class="wb-deep-raw-ord">#R{{ rawFinding.ordinal }}</span>
            <span class="wb-deep-raw-dir">[{{ fn(rawFinding.direction) }}]</span>
            <code class="wb-deep-raw-loc">{{ rawFinding.filePath }}{{ rawFinding.lineNumber ? `:${rawFinding.lineNumber}` : '' }}</code>
            <span class="wb-deep-raw-text">{{ rawFinding.title }}</span>
            <WbBadge
              :variant="rawFinding.isDuplicate ? 'warning' : 'neutral'"
              size="sm"
              class="wb-deep-raw-merge-tag"
              data-testid="deep-review-raw-merge-tag"
            >{{ rawFinding.isDuplicate ? t('workbench.deepReview.dedup.rawDuplicateTag', { ordinal: fn2(rawFinding.mergedIntoFindingId) }) : t('workbench.deepReview.dedup.rawCanonicalTag', { ordinal: fn2(rawFinding.mergedIntoFindingId) }) }}</WbBadge>
          </li>
        </ul>
      </div>
      <ReviewWalkthroughBar
        :navigation="navigation"
        :fixing-id="controller.state.submittingSingleId"
        :readonly="archived"
        @prev="handlePrev"
        @next="handleNext"
        @close="handleClose"
        @fix-one="handleFixOne"
        @dismiss="handleDismiss"
        @reopen="handleReopen"
      />
      <div class="wb-deep-groups" data-testid="deep-review-file-groups">
        <div v-for="group in computedValue.fileGroups" :key="group.filePath" class="wb-deep-group-wrapper">
          <ReviewFileGroup
            :group="group"
            :active-finding-id="navigation.active ? navigation.currentFinding?.id ?? null : null"
            :fixing-id="controller.state.submittingSingleId"
            :readonly="archived"
            @locate="handleLocate"
            @fix-one="handleFixOne"
            @dismiss="handleDismiss"
            @reopen="handleReopen"
          />
          <div class="wb-deep-sources-strip">
            <div
              v-for="finding in group.findings"
              :key="`src-${finding.id}`"
              class="wb-deep-finding-source-row"
              :data-finding-id="finding.id"
              data-testid="deep-review-finding-sources"
            >
              <span class="wb-deep-source-ord">#{{ finding.ordinal }}</span>
              <span class="wb-deep-source-label">{{ t('workbench.deepReview.dedup.sourcesLabel') }}</span>
              <WbBadge
                v-for="source in finding.sources"
                :key="source.rawFindingId"
                variant="neutral"
                size="sm"
                data-testid="deep-review-source-chip"
              >{{ fn(source.direction) }} ({{ source.rawTitle }}) </WbBadge>
              <WbBadge
                v-if="finding.mergedRawCount > 1"
                variant="info"
                size="sm"
                data-testid="deep-review-merged-count-pill"
              >{{ t('workbench.deepReview.dedup.mergedFromCount', { count: finding.mergedRawCount }) }}</WbBadge>
            </div>
          </div>
        </div>
      </div>
    </template>
  </WbFrame>
</template>

<style scoped>
.wb-deep-review-card {
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  overflow: hidden;
  width: 100%;
}

.wb-deep-header {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  justify-content: space-between;
  padding: 10px 12px;
}

.wb-deep-header,
.wb-deep-header-left {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-deep-header-left {
  color: var(--wb-fg-0);
  min-width: 0;
}

.wb-deep-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
}

.wb-deep-version-tag {
  font-family: var(--wb-font-mono);
}

.wb-deep-header-right {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-deep-scope-note {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  padding: 8px 12px;
}

.wb-deep-state {
  padding: 12px;
}

.wb-deep-banner {
  margin: 8px 12px 0;
}

.wb-deep-summary-bar {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
}

.wb-deep-summary-text {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
}

.wb-deep-no-autofix-note {
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  padding: 6px 12px;
}

.wb-deep-raw-drawer {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
}

.wb-deep-raw-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
  font-weight: 600;
}

.wb-deep-raw-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-deep-raw-item {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 8px;
  padding: 6px 8px;
}

.wb-deep-raw-item.is-duplicate {
  opacity: .78;
}

.wb-deep-raw-ord {
  color: var(--wb-fg-3);
  font-family: var(--wb-font-mono);
}

.wb-deep-raw-dir {
  color: var(--wb-info-fg);
  font-weight: 500;
}

.wb-deep-raw-loc {
  color: var(--wb-fg-2);
  font-family: var(--wb-font-mono);
}

.wb-deep-raw-text {
  color: var(--wb-fg-0);
  flex: 1;
  min-width: 140px;
}

.wb-deep-raw-merge-tag {
  font-family: var(--wb-font-mono);
}

.wb-deep-group-wrapper,
.wb-deep-groups,
.wb-deep-sources-strip {
  display: flex;
  flex-direction: column;
}

.wb-deep-sources-strip {
  background: var(--wb-bg-subtle);
  border-top: 1px solid var(--wb-border);
  gap: 6px;
  padding: 8px 12px;
}

.wb-deep-finding-source-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 6px;
}

.wb-deep-source-ord {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-weight: 600;
}

.wb-deep-source-label {
  color: var(--wb-fg-3);
}
</style>
