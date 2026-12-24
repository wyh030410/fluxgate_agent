<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbFrame from "@/shared/WbFrame.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { useSettingValue } from "@/shared/lib/usageApi.js";

const {
  t
} = useI18n();
const options3 = computed(() => [{
  value: 0,
  label: t('wbSettings.wellbeing.off')
}, {
  value: 30,
  label: t('wbSettings.wellbeing.min30')
}, {
  value: 60,
  label: t('wbSettings.wellbeing.min60')
}, {
  value: 90,
  label: t('wbSettings.wellbeing.min90')
}, {
  value: 120,
  label: t('wbSettings.wellbeing.min120')
}]);
const {
  value,
  setValue
} = useSettingValue('wellbeing.breakReminderMinutes');
function handleUpdateModelValue(arg) {
  setValue(Number(arg));
}
const {
  value: modelValue2,
  setValue: setValue2
} = useSettingValue('wellbeing.lateNightReminder');
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-wellbeing">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.wellbeing.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.wellbeing.desc') }}</p>
    </div>
    <WbFrame
      :title="t('wbSettings.wellbeing.section')"
      :description="t('wbSettings.wellbeing.sectionDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row" data-testid="wb-wellbeing-session-reminder-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.wellbeing.breakReminder') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.wellbeing.breakReminderDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="String(value)"
            :options="options3"
            :aria-label="t('wbSettings.wellbeing.breakReminder')"
            data-testid="wb-wellbeing-session-reminder-select"
            @update:modelValue="handleUpdateModelValue"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-wellbeing-late-night-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.wellbeing.lateNightReminder') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.wellbeing.lateNightReminderDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue2"
            :aria-label="t('wbSettings.wellbeing.lateNightReminder')"
            data-testid="wb-wellbeing-late-night-toggle"
            @update:modelValue="setValue2"
          />
        </div>
      </div>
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
  font-size: 20px;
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
</style>
