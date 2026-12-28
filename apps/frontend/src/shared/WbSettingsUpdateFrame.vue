<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { studioDesktop } from "@/shared/lib/theme.js";
import { useSettingValue } from "@/shared/lib/usageApi.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";

const emit = defineEmits(['check', 'changed']);
const { t } = useI18n();
const { value: autoUpdate, setValue } = useSettingValue('desktop.autoUpdate');
const desktop = studioDesktop();
// The website has no package for the Mac yet.
const mac = isMac();
const update = ref(null);
onMounted(async () => {
  update.value = await desktop?.getUpdateState?.().catch(() => null) ?? null;
});
async function toggle(value) {
  await setValue(value);
  emit('changed');
}
function openSite() {
  const open = () => desktop.openUpdateDownloadPage();
  return window.__fluxgateOpenOfficialSite ? window.__fluxgateOpenOfficialSite(open) : open();
}
</script>

<template>
  <WbFrame v-if="update" :title="t('wbSettings.desktop.updateSection')" panel-padding="none">
    <div v-if="update.disabled" class="wb-own-row" data-testid="wb-desktop-update-manual-row">
      <div class="wb-own-main">
        <span class="wb-own-name">{{ t('wbSettings.desktop.manualUpdate') }}</span>
        <p class="wb-own-sub">{{ t(mac ? 'wbSettings.desktop.manualUpdateDescMac' : 'wbSettings.desktop.manualUpdateDesc', { version: update.currentVersion }) }}</p>
      </div>
      <div v-if="!mac" class="wb-own-control">
        <WbButton variant="outline" size="sm" data-testid="wb-desktop-open-site-btn" @click="openSite">{{ t('wbSettings.desktop.openSite') }}</WbButton>
      </div>
    </div>
    <template v-else>
      <div class="wb-own-row" data-testid="wb-desktop-auto-update-row">
        <div class="wb-own-main">
          <span class="wb-own-name">{{ t('wbSettings.desktop.autoUpdate') }}</span>
          <p class="wb-own-sub">{{ t('wbSettings.desktop.autoUpdateDesc') }}</p>
        </div>
        <div class="wb-own-control">
          <WbSwitch :model-value="autoUpdate" :aria-label="t('wbSettings.desktop.autoUpdate')" data-testid="wb-desktop-auto-update-toggle" @update:modelValue="toggle" />
        </div>
      </div>
      <div class="wb-own-row is-ruled" data-testid="wb-desktop-check-update-row">
        <div class="wb-own-main">
          <span class="wb-own-name">{{ t('wbSettings.desktop.checkNow') }}</span>
        </div>
        <div class="wb-own-control">
          <WbButton variant="outline" size="sm" data-testid="wb-desktop-check-update-btn" @click="emit('check')">{{ t('wbSettings.desktop.checkNow') }}</WbButton>
        </div>
      </div>
    </template>
  </WbFrame>
</template>

<style scoped>
.wb-own-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-own-row.is-ruled {
  border-top: 1px solid var(--wb-border);
}

.wb-own-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-own-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-own-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-own-sub.is-error {
  color: var(--wb-danger-fg);
}

.wb-own-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

@media (max-width:639px) {
  .wb-own-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
