<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import WbToolbar from "@/ui/toolbar/WbToolbar.vue";

defineProps({
  navigation: {},
  fixingId: {},
  readonly: {
    type: Boolean
  }
});
defineEmits(['prev', 'next', 'close', 'fix-one', 'dismiss', 'reopen']);
const {
  t
} = useI18n();
function fn(arg) {
  return t(arg === 'file_not_in_diff' ? 'workbench.review.unlocatable.file_not_in_diff' : arg === 'binary_file' ? 'workbench.review.unlocatable.binary_file' : arg === 'diff_outdated' ? 'workbench.review.unlocatable.diff_outdated' : 'workbench.review.unlocatable.line_not_in_diff');
}
</script>

<template>
  <div
    v-if="navigation.active &amp;&amp; navigation.currentFinding"
    class="wb-review-walkthrough"
    role="region"
    :aria-label="t('workbench.review.walkthroughInChanges')"
    data-testid="review-walkthrough-bar"
  >
    <div class="wb-review-walkthrough-top">
      <div class="wb-review-walkthrough-step">
        <WbBadge variant="info" size="sm" data-testid="review-walkthrough-step-index">{{ navigation.stepLabel }}</WbBadge>
        <span class="wb-review-step-text">{{ t('workbench.review.walkthroughStep', { current: navigation.currentStep, total: navigation.totalSteps }) }}</span>
      </div>
      <div class="wb-review-walkthrough-location">
        <code class="wb-review-file-code" data-testid="review-walkthrough-current-file">{{ navigation.currentFinding.filePath }}</code>
        <WbBadge
          v-if="navigation.currentFinding.lineNumber !== null"
          variant="neutral"
          size="sm"
          data-testid="review-walkthrough-current-line"
        >{{ navigation.currentFinding.side === 'old' ? t('workbench.review.oldLineLabel', { line: navigation.currentFinding.lineNumber }) : t('workbench.review.lineLabel', { line: navigation.currentFinding.lineNumber }) }}</WbBadge>
        <WbBadge
          v-if="!navigation.locatedInDiff"
          variant="warning"
          size="sm"
          data-testid="review-walkthrough-unlocatable-badge"
        >{{ t('workbench.review.unlocatable.badge') }}</WbBadge>
      </div>
      <WbToolbar :aria-label="t('workbench.review.walkthroughInChanges')" class="wb-review-walkthrough-nav">
        <WbGroup>
          <WbTooltip :text="t('workbench.review.prevFinding')">
            <WbButton
              variant="outline"
              size="xs"
              icon-only=""
              :disabled="!navigation.hasPrev"
              :aria-label="t('workbench.review.prevFinding')"
              data-testid="review-walkthrough-prev-btn"
              @click="$emit('prev')"
            >
              <ChevronLeftIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbench.review.nextFinding')">
            <WbButton
              variant="outline"
              size="xs"
              icon-only=""
              :disabled="!navigation.hasNext"
              :aria-label="t('workbench.review.nextFinding')"
              data-testid="review-walkthrough-next-btn"
              @click="$emit('next')"
            >
              <ChevronRightIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbench.review.exitWalkthrough')">
            <WbButton
              variant="outline"
              size="xs"
              icon-only=""
              :aria-label="t('workbench.review.exitWalkthrough')"
              data-testid="review-walkthrough-close-btn"
              @click="$emit('close')"
            >
              <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
        </WbGroup>
      </WbToolbar>
    </div>
    <div class="wb-review-walkthrough-body">
      <div class="wb-review-walkthrough-text">
        <span class="wb-review-finding-title" data-testid="review-walkthrough-finding-title">{{ navigation.currentFinding.title }}</span>
        <p class="wb-review-finding-desc">{{ navigation.currentFinding.description }}</p>
        <p
          v-if="!navigation.locatedInDiff"
          class="wb-review-unlocatable-desc"
          role="status"
          data-testid="review-walkthrough-unlocatable-reason"
        >{{ fn(navigation.unlocatableReason) }}</p>
      </div>
      <div v-if="!readonly" class="wb-review-walkthrough-actions">
        <WbButton
          v-if="navigation.currentFinding.status !== 'fixed'"
          variant="default"
          size="xs"
          :loading="fixingId === navigation.currentFinding.id"
          :disabled="fixingId === navigation.currentFinding.id"
          data-testid="review-walkthrough-fix-one-btn"
          @click="$emit('fix-one', navigation.currentFinding.id)"
        >{{ fixingId === navigation.currentFinding.id ? t('workbench.review.fixingThisOne') : t('workbench.review.fixThisOne') }}</WbButton>
        <WbButton
          v-if="navigation.currentFinding.status === 'open'"
          variant="outline"
          size="xs"
          data-testid="review-walkthrough-dismiss-btn"
          @click="$emit('dismiss', navigation.currentFinding.id)"
        >{{ t('workbench.review.dismiss') }}</WbButton>
        <WbButton
          v-else-if="navigation.currentFinding.status === 'dismissed'"
          variant="outline"
          size="xs"
          data-testid="review-walkthrough-reopen-btn"
          @click="$emit('reopen', navigation.currentFinding.id)"
        >{{ t('workbench.review.reopen') }}</WbButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wb-review-walkthrough {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs);
  gap: 8px;
  padding: 10px 12px;
}

.wb-review-walkthrough-top {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-review-walkthrough-step {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-review-step-text {
  color: var(--wb-fg-2);
}

.wb-review-walkthrough-location {
  align-items: center;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.wb-review-file-code {
  color: var(--wb-fg-0);
  font-family: var(--wb-font-mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-review-walkthrough-nav {
  align-items: center;
  display: flex;
  margin-left: auto;
}

.wb-review-walkthrough-body {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: space-between;
}

.wb-review-walkthrough-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 180px;
}

.wb-review-finding-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
}

.wb-review-finding-desc {
  color: var(--wb-fg-2);
  line-height: 1.45;
  margin: 0;
}

.wb-review-unlocatable-desc {
  color: var(--wb-warning-fg);
  margin: 2px 0 0;
}

.wb-review-walkthrough-actions {
  align-items: center;
  display: flex;
  gap: 6px;
}
</style>
