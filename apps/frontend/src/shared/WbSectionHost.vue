<script lang="ts">
import { computed, nextTick, provide, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { studioDesktop } from "@/shared/lib/theme.js";
import { const_promptAdditionsEnabled } from "@/shared/lib/environmentContracts.js";
import { fn_Af } from "@/shared/lib/commandContracts.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { closeSettings, openSettings } from "@/shared/lib/settingsDialogState.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import { useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import { const_Fm, const_Nm } from "@/shared/lib/usageApi.js";
import WbSettingsAccountSection from "@/shared/WbSettingsAccountSection.vue";
import WbSettingsBillingSection from "@/shared/WbSettingsBillingSection.vue";
import WbSettingsUsageSection from "@/shared/WbSettingsUsageSection.vue";
import WbSettingsAppearanceSection from "@/shared/WbSettingsAppearanceSection.vue";
import WbSettingsAssistantSection from "@/shared/WbSettingsAssistantSection.vue";
import { fn_pC } from "@/shared/lib/mcpApi.js";
import WbSettingsFeaturesSection from "@/shared/WbSettingsFeaturesSection.vue";
import WbSettingsNotificationsSection from "@/shared/WbSettingsNotificationsSection.vue";
import WbSettingsPrivacySection from "@/shared/WbSettingsPrivacySection.vue";
import WbSettingsWellbeingSection from "@/shared/WbSettingsWellbeingSection.vue";
import WbSettingsPluginsSection from "@/shared/WbSettingsPluginsSection.vue";
import WbSettingsCodeSection from "@/shared/WbSettingsCodeSection.vue";
import WbSettingsDesktopSection from "@/shared/WbSettingsDesktopSection.vue";
import WorkbenchHelpEntry from "@/shared/WorkbenchHelpEntry.vue";

function fn_G8(arg) {
  return typeof arg == 'string' && Object.hasOwn(const_promptAdditionsEnabled, arg);
}
</script>

<script setup lang="ts">
const props = defineProps({
  section: {}
});
const emit = defineEmits(['navigate', 'contentReady']);
const value = {
  'wb-account': WbSettingsAccountSection,
  'wb-billing': WbSettingsBillingSection,
  'wb-usage': WbSettingsUsageSection,
  'wb-appearance': WbSettingsAppearanceSection,
  'wb-assistant': WbSettingsAssistantSection,
  'wb-features': WbSettingsFeaturesSection,
  'wb-notifications': WbSettingsNotificationsSection,
  'wb-privacy': WbSettingsPrivacySection,
  'wb-wellbeing': WbSettingsWellbeingSection,
  'wb-plugins': WbSettingsPluginsSection,
  'wb-code': WbSettingsCodeSection,
  'wb-desktop': WbSettingsDesktopSection
};
const workbenchHost = useWorkbenchHost();
const router = useRouter();
const value2 = studioDesktop();
const {
  t
} = useI18n();
const value3 = fn_settingsAboutCheckFailedToast();
const projectId2 = computed(() => workbenchHost.sessions.value.find(session => session.id === workbenchHost.activeSessionId.value)?.projectId);
const state4 = ref({});
const description = ref('');
const state5 = ref(false);
const description2 = ref('');
const state6 = ref(false);
let count = 0;
async function handleClick() {
  const value4 = ++count;
  state5.value = false;
  description.value = '';
  state4.value = {};
  try {
    const settingsResult = await workbenchHost.api.settings(undefined, projectId2.value);
    if (value4 !== count) return;
    state4.value = {
      ...settingsResult.machine,
      ...settingsResult.account,
      ...settingsResult.project
    };
    state5.value = true;
    await nextTick();
    emit('contentReady');
  } catch {
    if (value4 === count) {
      description.value = t('workbenchSession.requestFailed');
    }
  }
}
watch(projectId2, handleClick, {
  immediate: true
});
watch(() => props.section, async () => {
  description2.value = '';
  if (state5.value) {
    await nextTick();
    emit('contentReady');
  }
});
provide(const_Fm, state4);
provide(const_Nm, async (arg, value4) => {
  if (!state5.value || !fn_G8(arg)) return;
  const value5 = count,
    projectId3 = fn_Af(arg) === 'project' ? projectId2.value : undefined,
    value6 = await workbenchHost.command({
      type: 'settings.set',
      scope: fn_Af(arg),
      key: arg,
      value: value4,
      ...(projectId3 ? {
        projectId: projectId3
      } : {})
    });
  if (value5 === count) {
    if (!value6.ok) {
      description.value = value6.error.message;
      return;
    }
    description.value = '';
    state4.value = {
      ...state4.value,
      [arg]: value4
    };
    await workbenchHost.refreshSettings();
  }
});
async function handleAction(arg) {
  description2.value = '';
  try {
    if (arg === 'open-schedules') {
      if (!/^\/workbench(?:\/|$)/.test(router.currentRoute.value.path)) {
        await router.push('/workbench');
      }
      closeSettings();
      await nextTick();
      useSessionMarks().openSchedules(null);
      return;
    }
    if (arg === 'check-update') {
      const value4 = value3.holdInline();
      try {
        if (!(await value2?.checkUpdate())) throw new Error('unavailable');
        openSettings('about');
        await nextTick();
      } finally {
        value4();
      }
      return;
    }
    if (arg === 'open-data-dir') {
      if (!value2?.showItemInFolder) throw new Error('unavailable');
      const appInfo = await value2.getAppInfo();
      value2.showItemInFolder(appInfo.dataDir);
      return;
    }
    if (arg === 'open-shortcuts') {
      if (router.currentRoute.value.path !== '/workbench' && !router.currentRoute.value.path.startsWith('/workbench/')) {
        await router.push('/workbench');
      }
      await nextTick();
      window.dispatchEvent(new Event('workbench:open-shortcuts'));
      return;
    }
    if (arg === 'export-logs') {
      state6.value = true;
      return;
    }
    throw arg === 'clear-local-data' ? new Error('unsupported') : new Error('unsupported');
  } catch {
    description2.value = t(arg === 'clear-local-data' ? 'wbSettings.privacy.clearUnavailable' : 'wbSettings.actionFailed');
  }
}
</script>

<template>
  <div class="wb-section-host">
    <WbAlert v-if="description2" variant="danger" class="wb-settings-action-error" :description="description2" />
    <WbAlert v-if="description" variant="danger" class="wb-settings-load-error" :description="description">
      <template #action>
        <WbButton variant="outline" size="xs" @click="handleClick">{{ t('workbench.env.retry') }}</WbButton>
      </template>
    </WbAlert>
    <div
      v-if="!state5 &amp;&amp; !description"
      class="wb-section-host__skeleton"
      data-testid="wb-settings-skeleton"
      aria-busy="true"
    >
      <div class="wb-section-host__skeleton-head">
        <WbSkeleton width="160px" height="24px" />
        <WbSkeleton width="320px" height="14px" />
      </div>
      <WbSkeleton width="100%" height="128px" />
      <WbSkeleton width="100%" height="104px" />
    </div>
    <div v-if="state5" :key="props.section" class="wb-sd-section-fade">
      <component
        :is="value[props.section]"
        :project-id="projectId2"
        @navigate="emit('navigate', $event)"
        @action="handleAction"
      />
      <component
        v-for="item in fn_pC(props.section)"
        :is="item.component"
        :key="item.id"
        :project-id="projectId2"
        :data-wb-settings-block="item.id"
      />
    </div>
    <WorkbenchHelpEntry v-if="state6" initial-page="troubleshoot" :menu="false" @close="state6 = false" />
  </div>
</template>

<style>
.wb-section-host {
  margin: 0 auto;
  max-width: 760px;
  min-width: 0;
}

.wb-section-host,
.wb-section-host__skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.wb-section-host__skeleton-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 4px;
}
</style>
