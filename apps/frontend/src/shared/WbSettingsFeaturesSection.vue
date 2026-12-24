<script setup lang="ts">
import { computed, inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import { const_Fm, useSettingValue } from "@/shared/lib/usageApi.js";
import { fn_pC } from "@/shared/lib/mcpApi.js";

defineEmits(['action']);
const {
  t
} = useI18n();
const computedValue = computed(() => new Set(fn_pC('wb-features').map(item => item.id)));
const value = inject(const_Fm, null);
const computedValue2 = computed(() => !!value && Object.hasOwn(value.value, 'voice.enabled'));
const {
  value: value2,
  setValue
} = useSettingValue('voice.enabled', false);
const computedValue3 = computed(() => value2.value === true);
const {
  value: value3,
  setValue: setValue2
} = useSettingValue('voice.provider', 'fluxgate_gateway');
const computedValue4 = computed(() => value3.value === 'windows_offline' ? 'windows_offline' : 'fluxgate_gateway');
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-features">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.features.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.features.desc') }}</p>
    </div>
    <WbFrame v-if="!computedValue.has('scheduled')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-features-scheduled-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.features.scheduledSection') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.features.scheduledDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton variant="outline" size="sm" @click="$emit('action', 'open-schedules')">{{ t('wbSettings.features.openSchedules') }}</WbButton>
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

.wb-features-placeholder {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
}

.wb-voice-provider {
  display: block;
}

.wb-voice-provider :deep(.voice-provider-settings) {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
}

.wb-voice-provider :deep(.voice-provider-settings p) {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-voice-provider :deep(.voice-provider-settings input) {
  accent-color: var(--wb-primary);
}

.wb-reveal-enter-active,
.wb-reveal-leave-active {
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-reveal-enter-from,
.wb-reveal-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion:reduce) {
  .wb-reveal-enter-active,
  .wb-reveal-leave-active {
    transition: none;
  }
}
</style>
