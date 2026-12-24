<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbFrame from "@/shared/WbFrame.vue";
import WorkbenchUsagePanel from "@/shared/WorkbenchUsagePanel.vue";

const {
  t
} = useI18n();
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-usage">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.usage.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.usage.desc') }}</p>
    </div>
    <WbFrame panel-padding="none" class="wb-usage-frame">
      <WorkbenchUsagePanel />
    </WbFrame>
  </div>
</template>

<style scoped>
.wb-settings-pane {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 20px;
  min-width: 0;
}

.wb-settings-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 2px;
}

.wb-settings-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,"Noto Serif SC",Georgia,serif);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.wb-settings-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-settings-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-cloud-wrap+.wb-cloud-wrap,
.wb-cloud-wrap+.wb-settings-row,
.wb-settings-row+.wb-cloud-wrap,
.wb-settings-row+.wb-settings-row {
  border-top: 1px solid var(--wb-border);
}

.wb-settings-row.is-sub {
  background: color-mix(in srgb,var(--wb-bg-subtle) 50%,var(--wb-bg-surface));
  padding-left: 36px;
}

.wb-settings-row.is-col {
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
}

.wb-settings-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-settings-row-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-settings-row-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-settings-row-name.is-disabled {
  opacity: var(--wb-disabled-opacity);
}

.wb-settings-row-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-settings-row-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.wb-settings-select {
  max-width: 100%;
  width: 200px;
}

.wb-settings-input {
  max-width: 100%;
  width: 220px;
}

@media (max-width:639px) {
  .wb-settings-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .wb-settings-row.is-sub {
    padding-left: 24px;
  }
  .wb-settings-input,
  .wb-settings-select {
    width: 100%;
  }
}

.wb-usage-frame :deep(.wb-usage-panel) {
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  color: var(--wb-fg-1);
  padding: 18px 20px;
}

.wb-usage-frame :deep(.wb-account-usage) {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
}

.wb-usage-frame :deep(.wb-account-usage h3) {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0 0 12px;
}

.wb-usage-frame :deep(.wb-account-usage p) {
  color: var(--wb-fg-2);
  margin: 6px 0;
}

.wb-usage-frame :deep(.wb-account-usage dd),
.wb-usage-frame :deep(.wb-account-usage strong) {
  color: var(--wb-fg-0);
  font-variant-numeric: tabular-nums;
}

.wb-usage-frame :deep(.wb-account-usage dl) {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  margin: 10px 0;
  padding: 10px 12px;
}

.wb-usage-frame :deep(.wb-account-usage .wb-quota-note) {
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin-top: 12px;
  padding-top: 12px;
}

.wb-usage-frame :deep(.wb-account-usage [role=alert]) {
  color: var(--wb-danger-fg);
}

.wb-usage-frame :deep(.wb-account-usage button) {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-size: var(--wb-text-xs);
  font-weight: 500;
  height: var(--wb-h-sm);
  margin-top: 8px;
  padding: 0 12px;
}

.wb-usage-frame :deep(.wb-account-usage button:hover:not(:disabled)) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-usage-frame :deep(.wb-account-usage button:focus-visible) {
  box-shadow: var(--wb-ring);
  outline: none;
}
</style>
