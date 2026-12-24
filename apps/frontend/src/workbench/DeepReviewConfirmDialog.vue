<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import { DialogDescription, DialogTitle } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import { const_hd, plannedSubagentCount } from "@/workbench/lib/deepReviewModel.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  busy: {
    type: Boolean
  },
  plannedCount: {
    default: plannedSubagentCount
  }
});
const emit = defineEmits(['confirm', 'cancel']);
const {
  t
} = useI18n();
const value = const_hd;
function handleUpdateOpen(arg) {
  if (!arg && !props.busy) {
    emit('cancel');
  }
}
function fn(arg) {
  return t(arg === 'correctness' ? 'workbench.deepReview.directions.correctness' : arg === 'security' ? 'workbench.deepReview.directions.security' : 'workbench.deepReview.directions.maintainability');
}
function fn2(arg) {
  return t(arg === 'correctness' ? 'workbench.deepReview.directionDesc.correctness' : arg === 'security' ? 'workbench.deepReview.directionDesc.security' : 'workbench.deepReview.directionDesc.maintainability');
}
</script>

<template>
  <WbDialog
    :open="open"
    size="md"
    :close-on-escape="!busy"
    :close-on-overlay-click="!busy"
    :title="t('workbench.deepReview.confirmDialog.title')"
    :description="t('workbench.deepReview.confirmDialog.scopeLabel')"
    data-testid="deep-review-confirm-dialog"
    @update:open="handleUpdateOpen"
  >
    <template #header>
      <div class="wb-deep-confirm-head">
        <div class="wb-deep-confirm-head-main">
          <DialogTitle class="wb-dialog__title">{{ t('workbench.deepReview.confirmDialog.title') }}</DialogTitle>
          <WbBadge variant="info" size="sm" data-testid="deep-review-confirm-scope">{{ t('workbench.deepReview.confirmDialog.scopeLabel') }}</WbBadge>
        </div>
        <DialogDescription class="wb-dialog__desc">{{ t('workbench.deepReview.confirmDialog.plannedAgentsLabel', { count: plannedCount }) }}</DialogDescription>
      </div>
    </template>
    <template #footer>
      <WbButton
        variant="outline"
        size="sm"
        :disabled="busy"
        data-testid="deep-review-cancel-btn"
        @click="$emit('cancel')"
      >{{ t('workbench.deepReview.confirmDialog.cancelBtn') }}</WbButton>
      <WbButton
        variant="default"
        size="sm"
        :loading="busy"
        :disabled="busy"
        data-testid="deep-review-confirm-btn"
        @click="$emit('confirm')"
      >{{ t('workbench.deepReview.confirmDialog.confirmBtn', { count: plannedCount }) }}</WbButton>
    </template>
    <div class="wb-deep-confirm-body">
      <p class="wb-deep-confirm-notice" data-testid="deep-review-usage-notice">{{ t('workbench.deepReview.confirmDialog.usageNotice', { count: plannedCount }) }}</p>
      <div class="wb-deep-confirm-meta" data-testid="deep-review-planned-count">
        <strong>{{ t('workbench.deepReview.confirmDialog.plannedAgentsLabel', { count: plannedCount }) }}</strong>
      </div>
      <ul class="wb-deep-direction-list" data-testid="deep-review-direction-list">
        <li
          v-for="dataDirection in value"
          :key="dataDirection"
          class="wb-deep-direction-item"
          :data-direction="dataDirection"
        >
          <div class="wb-deep-direction-top">
            <span class="wb-deep-direction-name">{{ fn(dataDirection) }}</span>
            <WbBadge variant="neutral" size="sm">{{ t('workbench.deepReview.progress.readOnlyTag') }}</WbBadge>
          </div>
          <span class="wb-deep-direction-desc">{{ fn2(dataDirection) }}</span>
        </li>
      </ul>
      <WbAlert variant="info" compact="" data-testid="deep-review-permission-notice">{{ t('workbench.deepReview.confirmDialog.permissionNotice') }}</WbAlert>
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-deep-confirm-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding-right: 28px;
}

.wb-deep-confirm-head-main {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-deep-confirm-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-deep-confirm-notice {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-deep-confirm-meta {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
}

.wb-deep-direction-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-deep-direction-item {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
}

.wb-deep-direction-top {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-deep-direction-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
}

.wb-deep-direction-desc {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
}
</style>
