<script setup lang="ts">
import { inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbSettingsNetworkFrame from "@/shared/WbSettingsNetworkFrame.vue";
import { const_Nm, useSettingValue } from "@/shared/lib/usageApi.js";

defineEmits(['action']);
const {
  t
} = useI18n();
const {
  value: modelValue2
} = useSettingValue('desktop.launchOnStartup');
const {
  value: modelValue3
} = useSettingValue('desktop.minimizeToTray');
const value = inject(const_Nm, null);
async function fn(arg, arg2) {
  await value?.(arg, arg2);
  try {
    globalThis.window?.studioDesktop?.workbench?.desktopPrefsChanged?.();
  } catch {}
}
const {
  value: modelValue4,
  setValue
} = useSettingValue('desktop.autoUpdate');
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-desktop">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.desktop.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.desktop.desc') }}</p>
    </div>
    <WbFrame :title="t('wbSettings.desktop.startupSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-desktop-launch-on-startup-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.desktop.launchOnStartup') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.desktop.launchOnStartupDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue2"
            :aria-label="t('wbSettings.desktop.launchOnStartup')"
            data-testid="wb-desktop-launch-on-startup-toggle"
            @update:modelValue="fn('desktop.launchOnStartup', $event)"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-desktop-minimize-to-tray-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.desktop.minimizeToTray') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.desktop.minimizeToTrayDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue3"
            :aria-label="t('wbSettings.desktop.minimizeToTray')"
            data-testid="wb-desktop-minimize-to-tray-toggle"
            @update:modelValue="fn('desktop.minimizeToTray', $event)"
          />
        </div>
      </div>
    </WbFrame>
    <WbSettingsNetworkFrame />
    <WbFrame :title="t('wbSettings.desktop.updateSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-desktop-auto-update-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name is-disabled">{{ t('wbSettings.desktop.autoUpdate') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.desktop.autoUpdateDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="modelValue4"
            disabled=""
            :aria-label="t('wbSettings.desktop.autoUpdate')"
            data-testid="wb-desktop-auto-update-toggle"
            @update:modelValue="setValue"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-desktop-check-update-row">
        <div class="wb-settings-row-main">
          <span class="wb-settings-row-name">{{ t('wbSettings.desktop.checkNow') }}</span>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-desktop-check-update-btn"
            @click="$emit('action', 'check-update')"
          >{{ t('wbSettings.desktop.checkNow') }}</WbButton>
        </div>
      </div>
      <template #header-action>
        <WbBadge variant="secondary" size="sm" data-testid="wb-desktop-auto-update-note">{{ t('wbSettings.desktop.preferencesUnavailable') }}</WbBadge>
      </template>
    </WbFrame>
    <WbFrame :title="t('wbSettings.desktop.dataDirSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-desktop-data-dir-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub">{{ t('wbSettings.desktop.dataDirDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-desktop-open-data-dir-btn"
            @click="$emit('action', 'open-data-dir')"
          >{{ t('wbSettings.desktop.openDataDir') }}</WbButton>
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.desktop.shortcutsSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-desktop-shortcuts-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub">{{ t('wbSettings.desktop.shortcutsDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-desktop-open-shortcuts-btn"
            @click="$emit('action', 'open-shortcuts')"
          >{{ t('wbSettings.desktop.openShortcuts') }}</WbButton>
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
</style>
