<script setup lang="ts">
import { FileSearchIcon } from "lucide-vue-next";
import { computed, reactive, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import ReviewFileGroup from "@/workbench/ReviewFileGroup.vue";
import ReviewWalkthroughBar from "@/workbench/ReviewWalkthroughBar.vue";
import { fn_codeReview2 } from "@/workbench/lib/codeReviewSession.js";

const props = defineProps({
  review: {},
  diffSnapshot: {},
  diffController: {},
  loading: {
    type: Boolean
  },
  archived: {
    type: Boolean
  }
});
const emit = defineEmits(['walkthrough-change', 'reopen-finding', 'fix-finding', 'dismiss-finding', 'apply-fixes']);
const {
  t
} = useI18n();
const controller = reactive(fn_codeReview2({
  sessionId: props.review?.sessionId ?? 'session-1',
  accountId: props.review?.accountId ?? 'local:default',
  archived: props.archived ?? false,
  diffController: props.diffController ?? null,
  onNavigateDiff: arg => {
    emit('walkthrough-change', arg);
  },
  onFixSingleFinding: async arg => {
    emit('fix-finding', arg);
  },
  onDismissFinding: async arg => {
    emit('dismiss-finding', arg);
  },
  onApplyFixes: async arg => {
    emit('apply-fixes', arg);
  }
}));
watch(() => props.diffController, arg => {
  controller.connectDiffController(arg ?? null);
}, {
  immediate: true
});
watch(() => [props.review, props.diffSnapshot], ([arg, arg2]) => {
  if (arg) {
    controller.loadReview(arg, arg2 ?? null);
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
const computedValue = computed(() => controller.state.review);
const computedValue2 = computed(() => computedValue.value?.counts.totalCount ?? 0);
const computedValue3 = computed(() => computedValue.value?.counts.openCount ?? 0);
const loading2 = computed(() => controller.state.applyingFixes);
const navigation = computed(() => controller.walkthroughState());
function handleClick() {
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
  controller.goToFinding(arg);
}
async function handleFixOne(arg) {
  await controller.fixFinding(arg);
}
async function handleDismiss(arg) {
  await controller.dismissFinding(arg);
}
function handleReopen(arg) {
  controller.reopenFinding(arg);
  emit('reopen-finding', arg);
}
async function handleClick2() {
  await controller.applyFixes();
}
defineExpose({
  controller
});
</script>

<template>
  <WbFrame
    class="wb-review-card"
    panel-padding="none"
    role="region"
    :aria-label="t('workbench.review.title')"
    data-testid="workbench-review-card"
  >
    <header class="wb-review-header">
      <div class="wb-review-header-left">
        <FileSearchIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
        <h3 class="wb-review-title">{{ t('workbench.review.title') }}</h3>
        <WbTooltip :text="t('workbench.review.localDistinctionHint')">
          <WbBadge variant="info" size="sm" data-testid="review-local-scope-badge">{{ t('workbench.review.localBadge') }}</WbBadge>
        </WbTooltip>
        <WbBadge
          v-if="computedValue"
          variant="neutral"
          size="sm"
          class="wb-review-version-tag"
          data-testid="review-diff-version-tag"
        > v:{{ computedValue.latestDiffVersion.slice(0, 7) }}</WbBadge>
      </div>
      <div
        v-if="computedValue &amp;&amp; !computedValue.isEmptyDiff &amp;&amp; computedValue2 > 0"
        class="wb-review-header-right"
      >
        <WbButton variant="outline" size="sm" data-testid="review-walkthrough-btn" @click="handleClick">{{ t('workbench.review.walkthroughInChanges') }}</WbButton>
        <WbButton
          v-if="!archived"
          variant="default"
          size="sm"
          :loading="loading2"
          :disabled="loading2 || computedValue3 === 0"
          data-testid="review-apply-fixes-btn"
          @click="handleClick2"
        >{{ loading2 ? t('workbench.review.applyingFixes') : computedValue3 > 0 ? t('workbench.review.applyFixes', { n: computedValue3 }) : t('workbench.review.allResolved') }}</WbButton>
      </div>
      <slot name="review-actions" />
    </header>
    <div class="wb-review-scope-note" data-testid="review-local-distinction-note">{{ t('workbench.review.localDistinctionHint') }}</div>
    <WbAlert
      v-if="archived"
      variant="default"
      compact=""
      class="wb-review-banner"
      data-testid="review-archived-banner"
    >{{ t('workbench.review.archivedReadonly') }}</WbAlert>
    <div
      v-if="loading"
      class="wb-review-loading"
      role="status"
      aria-busy="true"
      data-testid="review-loading-state"
    >
      <span class="wb-review-loading-text">{{ t('workbench.review.loading') }}</span>
      <WbSkeleton v-for="item in 3" :key="item" width="100%" height="36px" rounded="sm" />
    </div>
    <div
      v-else-if="computedValue &amp;&amp; (computedValue.isEmptyDiff || computedValue.status === 'no_changes')"
      class="wb-review-state is-no-changes"
      role="status"
      data-testid="review-no-changes-state"
    >
      <WbEmpty
        variant="compact"
        :title="t('workbench.review.noChangesTitle')"
        :description="computedValue.summary || t('workbench.review.noChangesDesc')"
      />
    </div>
    <div
      v-else-if="computedValue &amp;&amp; computedValue2 === 0"
      class="wb-review-state"
      role="status"
      data-testid="review-clean-state"
    >
      <WbEmpty
        variant="compact"
        :title="t('workbench.review.cleanTitle')"
        :description="computedValue.summary || t('workbench.review.cleanDesc')"
      />
    </div>
    <template v-else-if="computedValue">
      <div class="wb-review-summary-bar" data-testid="review-summary-bar">
        <span class="wb-review-summary-text">{{ computedValue.summary }}</span>
        <span class="wb-review-summary-counts" data-testid="review-summary-counts">{{ t('workbench.review.summaryCounts', { total: computedValue.counts.totalCount, open: computedValue.counts.openCount, fixed: computedValue.counts.fixedCount, dismissed: computedValue.counts.dismissedCount }) }}</span>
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
      <div class="wb-review-groups" data-testid="review-file-groups">
        <ReviewFileGroup
          v-for="group in computedValue.fileGroups"
          :key="group.filePath"
          :group="group"
          :active-finding-id="navigation.active ? navigation.currentFinding?.id ?? null : null"
          :fixing-id="controller.state.submittingSingleId"
          :readonly="archived"
          @locate="handleLocate"
          @fix-one="handleFixOne"
          @dismiss="handleDismiss"
          @reopen="handleReopen"
        />
      </div>
    </template>
  </WbFrame>
</template>

<style scoped>
.wb-review-card {
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  overflow: hidden;
  width: 100%;
}

.wb-review-header {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  padding: 10px 12px;
}

.wb-review-header-left {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-review-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
}

.wb-review-version-tag {
  font-family: var(--wb-font-mono);
}

.wb-review-header-right {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-review-scope-note {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  padding: 8px 12px;
}

.wb-review-banner {
  margin: 8px 12px 0;
}

.wb-review-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
}

.wb-review-loading-text {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.wb-review-state {
  padding: 12px;
}

.wb-review-summary-bar {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
}

.wb-review-summary-text {
  color: var(--wb-fg-1);
}

.wb-review-summary-counts {
  color: var(--wb-fg-2);
  font-family: var(--wb-font-mono);
  font-variant-numeric: tabular-nums;
}

.wb-review-groups {
  display: flex;
  flex-direction: column;
}
</style>
