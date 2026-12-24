<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_lC2, fn_usage } from "@/shared/lib/usageApi.js";
import AccountUsagePanel from "@/shared/AccountUsagePanel.vue";
import CollabRoleUsageView from "@/shared/CollabRoleUsageView.vue";
import WbTabs from "@/shared/WbTabs.vue";

const props = defineProps({
  roleUsage: {
    default: undefined
  },
  initialTab: {
    default: 'account'
  }
});
const workbenchHost = useWorkbenchHost();
const {
  t
} = useI18n();
const {
  context,
  loadUsage
} = fn_usage(workbenchHost);
const snapshot = ref(null);
const loading = ref(false);
const error2 = ref(false);
const value = fn_lC2(loadUsage);
const modelValue2 = ref(props.initialTab);
const tabs = computed(() => [{
  id: 'account',
  label: t('workbenchCollab.usage.tabAccount'),
  testId: 'usage-tab-account'
}, {
  id: 'role',
  label: t('workbenchCollab.usage.tabByRole'),
  testId: 'usage-tab-by-role'
}]);
const usage3 = computed(() => {
  if (props.roleUsage !== undefined) return props.roleUsage;
  const activeSessionId = workbenchHost.activeSessionId.value;
  return activeSessionId ? workbenchHost.session(activeSessionId).value?.collabUsage ?? null : null;
});
async function handleRefresh() {
  const value2 = context.value;
  if (!value2) return;
  loading.value = true;
  error2.value = false;
  const loadResult = await value.load(value2);
  if (loadResult.state !== 'obsolete') {
    loading.value = false;
    if (loadResult.state === 'ready') {
      snapshot.value = loadResult.snapshot;
    } else {
      snapshot.value = null;
      error2.value = true;
    }
  }
}
watch(context, () => {
  snapshot.value = null;
  handleRefresh();
});
onBeforeUnmount(() => value.cancel());
onMounted(async () => {
  if (!workbenchHost.accountId.value) {
    await Promise.allSettled([workbenchHost.refreshLists(), workbenchHost.refreshSettings()]);
  }
  if (!context.value) {
    await workbenchHost.refreshSettings();
  }
});
</script>

<template>
  <div class="wb-usage-panel card" data-testid="wb-usage-panel">
    <div class="wb-usage-panel__tabs">
      <WbTabs
        :model-value="modelValue2"
        :tabs="tabs"
        variant="pill"
        size="sm"
        :aria-label="t('workbench.usage.accountTitle')"
        @update:modelValue="modelValue2 = $event === 'role' ? 'role' : 'account'"
      />
    </div>
    <template v-if="modelValue2 === 'account'">
      <AccountUsagePanel
        v-if="context"
        :context="context"
        :snapshot="snapshot"
        :loading="loading"
        :error="error2"
        @refresh="handleRefresh"
      />
      <p v-else role="status">{{ t('workbench.usage.noPlatformData') }}</p>
    </template>
    <CollabRoleUsageView v-else :usage="usage3" />
  </div>
</template>

<style scoped>
.wb-usage-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
}

.wb-usage-panel__tabs {
  align-items: center;
  display: flex;
}
</style>
