<script setup lang="ts">
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTable from "@/shared/WbTable.vue";

const props = defineProps({
  fetch: {}
});
const {
  t,
  te
} = useI18n();
const state4 = ref(true);
const description = ref(null);
const state5 = ref(null);
onMounted(async () => {
  try {
    state5.value = await props.fetch();
  } catch (error2) {
    description.value = error2.message ?? 'Failed to load policy diagnostics';
  } finally {
    state4.value = false;
  }
});
const computedValue = computed(() => state5.value ? Object.entries(state5.value.effective) : []);
const rows = computed(() => computedValue.value.map(([arg, entry2]) => ({
  key: arg,
  entry: entry2
})));
const columns = computed(() => [{
  key: 'name',
  label: t('workbench.policies.diagnostic.colPolicy')
}, {
  key: 'value',
  label: t('workbench.policies.diagnostic.colValue')
}, {
  key: 'source',
  label: t('workbench.policies.diagnostic.colSource')
}, {
  key: 'status',
  label: t('workbench.policies.diagnostic.colStatus'),
  align: 'right'
}]);
const count = computed(() => computedValue.value.length);
const computedValue2 = computed(() => state5.value?.rejected ?? []);
const computedValue3 = computed(() => state5.value?.failClosed ?? []);
const value = {
  'machine-high': 'workbench.policies.source.machine-high',
  machine: 'workbench.policies.source.machine',
  user: 'workbench.policies.source.user',
  project: 'workbench.policies.source.project',
  default: 'workbench.policies.source.default'
};
const value2 = {
  'permissions.disableBypassPermissionsMode': 'workbench.policies.keys.permissions.disableBypassPermissionsMode',
  'permissions.disableAutoMode': 'workbench.policies.keys.permissions.disableAutoMode',
  'permissions.defaultMode': 'workbench.policies.keys.permissions.defaultMode',
  availableModels: 'workbench.policies.keys.availableModels',
  disableSshSavedPasswords: 'workbench.policies.keys.disableSshSavedPasswords',
  managedMcpServers: 'workbench.policies.keys.managedMcpServers',
  allowManagedPermissionRulesOnly: 'workbench.policies.keys.allowManagedPermissionRulesOnly',
  allowManagedHooksOnly: 'workbench.policies.keys.allowManagedHooksOnly',
  sshHostAllowlist: 'workbench.policies.keys.sshHostAllowlist',
  sshFolderAllowlist: 'workbench.policies.keys.sshFolderAllowlist',
  sshConfigs: 'workbench.policies.keys.sshConfigs',
  sshHostCommands: 'workbench.policies.keys.sshHostCommands',
  strictPluginOnlyCustomization: 'workbench.policies.keys.strictPluginOnlyCustomization',
  disableAllHooks: 'workbench.policies.keys.disableAllHooks',
  browserAllowList: 'workbench.policies.keys.browserAllowList',
  browserBlockList: 'workbench.policies.keys.browserBlockList',
  browserExternalPageTools: 'workbench.policies.keys.browserExternalPageTools',
  disableBrowserExternalNavigation: 'workbench.policies.keys.disableBrowserExternalNavigation',
  disableRemotePreviewScripts: 'workbench.policies.keys.disableRemotePreviewScripts',
  disableSideload: 'workbench.policies.keys.disableSideload',
  managedPlugins: 'workbench.policies.keys.managedPlugins',
  disableDesktopLocalSessions: 'workbench.policies.keys.disableDesktopLocalSessions',
  requiredMaximumVersion: 'workbench.policies.keys.requiredMaximumVersion',
  otelEnabled: 'workbench.policies.keys.otelEnabled',
  otelEndpoint: 'workbench.policies.keys.otelEndpoint',
  disableDesktopCodeMode: 'workbench.policies.keys.disableDesktopCodeMode'
};
const value3 = {
  machine_only: 'workbench.policies.rejected.reason.machine_only',
  not_tightening: 'workbench.policies.rejected.reason.not_tightening',
  empty_result: 'workbench.policies.rejected.reason.empty_result',
  invalid: 'workbench.policies.rejected.reason.invalid'
};
function fn(arg) {
  return value[arg] ?? 'workbench.policies.source.default';
}
function fn2(arg) {
  return value2[arg] ?? '';
}
function fn3(arg) {
  const value4 = fn2(arg);
  return value4 && te(value4) ? t(value4) : arg;
}
function fn4(arg) {
  return value3[arg];
}
function fn5(arg) {
  return Array.isArray(arg) ? `[${arg.length} item(s)]` : typeof arg == 'object' && arg !== null ? JSON.stringify(arg) : String(arg);
}
</script>

<template>
  <div class="policy-diagnostics">
    <div v-if="state4" class="policy-diagnostics__loading" aria-busy="true">
      <WbSkeleton height="20px" width="42%" />
      <WbSkeleton height="56px" />
    </div>
    <WbAlert v-else-if="description" variant="danger" :description="description" />
    <template v-else-if="state5">
      <WbFrame v-if="state5.noPolicy" class="policy-diagnostics__no-policy">
        <p class="policy-diagnostics__no-policy-title">{{ t('workbench.policies.noPolicy') }}</p>
        <p class="policy-diagnostics__no-policy-desc">{{ t('workbench.policies.noPolicyDescription') }}</p>
      </WbFrame>
      <template v-else>
        <div class="policy-diagnostics__summary">
          <WbBadge variant="secondary">{{ t('workbench.policies.diagnostic.sourcesFound', { count: state5.sources.length }) }}</WbBadge>
          <WbBadge variant="outline">{{ t('workbench.policies.diagnostic.keysConfigured', { count: count }) }}</WbBadge>
        </div>
        <WbAlert
          v-if="state5.sources.some(source => source.parseError)"
          variant="danger"
          :title="t('workbench.policies.parseError')"
          class="policy-diagnostics__block"
        >
          <p class="policy-diagnostics__desc">{{ t('workbench.policies.parseErrorDescription') }}</p>
          <ul class="policy-diagnostics__list">
            <li v-for="item in state5.sources.filter(source => source.parseError)" :key="item.label">
              <code class="policy-diagnostics__code">{{ item.label }}</code>
              <ul v-if="item.warnings.length" class="policy-diagnostics__sublist">
                <li v-for="(warning, index) in item.warnings" :key="index" class="policy-diagnostics__warning">{{ warning }}</li>
              </ul>
            </li>
          </ul>
        </WbAlert>
        <WbAlert
          v-if="computedValue3.length > 0"
          variant="danger"
          :title="t('workbench.policies.failClosed.title')"
          class="policy-diagnostics__block"
        >
          <p class="policy-diagnostics__desc">{{ t('workbench.policies.failClosed.description') }}</p>
          <ul class="policy-diagnostics__list">
            <li v-for="(item, index) in computedValue3" :key="index" class="policy-diagnostics__inline-item">
              <code class="policy-diagnostics__code">{{ item.key }}</code>
              <code class="policy-diagnostics__code policy-diagnostics__source-label">{{ item.label }}</code>
            </li>
          </ul>
        </WbAlert>
        <WbFrame v-if="state5.sources.length" class="policy-diagnostics__sources">
          <div v-for="source in state5.sources" :key="source.label" class="policy-diagnostics__source">
            <WbBadge variant="secondary" size="sm">{{ t(fn(source.source)) }}</WbBadge>
            <code class="policy-diagnostics__code policy-diagnostics__source-label">{{ source.label }}</code>
            <span class="policy-diagnostics__source-count">{{ t('workbench.policies.diagnostic.keysConfigured', { count: source.keyCount }) }}</span>
          </div>
        </WbFrame>
        <WbTable
          v-if="rows.length > 0"
          variant="card"
          compact=""
          :columns="columns"
          :rows="rows"
          row-key="key"
          class="policy-diagnostics__effective"
        >
          <template #cell-name="{ row }">
            <span class="policy-diagnostics__key-name">{{ fn3(String(row.key)) }}</span>
          </template>
          <template #cell-value="{ row }">
            <code class="policy-diagnostics__code">{{ fn5(row.entry.value) }}</code>
          </template>
          <template #cell-source="{ row }">
            <div class="policy-diagnostics__key-source">
              <span>{{ t(fn(row.entry.source)) }}</span>
              <span v-if="row.entry.tightenedBy" class="policy-diagnostics__tightened"> · {{ t('workbench.policies.tightenedBy', { source: t(fn(row.entry.tightenedBy)) }) }}</span>
              <WbBadge v-if="row.entry.failClosed" variant="danger" size="sm">{{ t('workbench.policies.failClosed.badge') }}</WbBadge>
            </div>
          </template>
          <template #cell-status="{ row }">
            <WbBadge :variant="row.entry.editable ? 'outline' : 'warning'" size="sm">{{ row.entry.editable ? t('workbench.policies.editable') : t('workbench.policies.notEditable') }}</WbBadge>
          </template>
        </WbTable>
        <WbAlert
          v-if="state5.awareOnlyKeysPresent.length > 0"
          variant="info"
          :title="t('workbench.policies.awareOnlyKeys')"
          class="policy-diagnostics__block"
        >
          <ul class="policy-diagnostics__list">
            <li v-for="item in state5.awareOnlyKeysPresent" :key="item">
              <code class="policy-diagnostics__code">{{ item }}</code>
              <span v-if="fn2(item)"> — {{ fn3(item) }}</span>
            </li>
          </ul>
        </WbAlert>
        <WbAlert
          v-if="state5.unknownKeysPresent.length > 0"
          variant="warning"
          :title="t('workbench.policies.unknownKeys')"
          class="policy-diagnostics__block"
        >
          <ul class="policy-diagnostics__list">
            <li v-for="item in state5.unknownKeysPresent" :key="item">
              <code class="policy-diagnostics__code">{{ item }}</code>
            </li>
          </ul>
        </WbAlert>
        <WbAlert
          v-if="state5.warnings.length > 0"
          variant="warning"
          :title="t('workbench.policies.diagnostic.warnings')"
          class="policy-diagnostics__block"
        >
          <ul class="policy-diagnostics__list">
            <li v-for="(warning, index) in state5.warnings" :key="index" class="policy-diagnostics__warning">{{ warning }}</li>
          </ul>
        </WbAlert>
      </template>
      <WbAlert
        v-if="computedValue2.length > 0"
        variant="warning"
        :title="t('workbench.policies.rejected.title')"
        class="policy-diagnostics__block"
      >
        <p class="policy-diagnostics__desc">{{ t('workbench.policies.rejected.description') }}</p>
        <ul class="policy-diagnostics__list">
          <li v-for="(item, index) in computedValue2" :key="index" class="policy-diagnostics__rejected-row">
            <code class="policy-diagnostics__code">{{ item.key }}</code>
            <WbBadge variant="outline" size="sm">{{ t(fn(item.source)) }}</WbBadge>
            <code class="policy-diagnostics__code policy-diagnostics__source-label">{{ item.label }}</code>
            <span class="policy-diagnostics__rejected-reason">{{ t(fn4(item.reason)) }}</span>
          </li>
        </ul>
      </WbAlert>
    </template>
  </div>
</template>

<style scoped>
.policy-diagnostics {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  gap: 12px;
}

.policy-diagnostics__loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.policy-diagnostics__no-policy {
  padding: 14px 16px;
}

.policy-diagnostics__no-policy-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  margin: 0 0 4px;
}

.policy-diagnostics__no-policy-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.policy-diagnostics__summary {
  display: flex;
  flex-wrap: wrap;
  font-variant-numeric: tabular-nums;
  gap: 8px;
}

.policy-diagnostics__desc {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0 0 6px;
}

.policy-diagnostics__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 4px 0 0;
  padding-inline-start: 18px;
}

.policy-diagnostics__sublist {
  margin: 4px 0 0;
  padding-inline-start: 16px;
}

.policy-diagnostics__inline-item {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.policy-diagnostics__sources {
  overflow: hidden;
  padding: 0;
}

.policy-diagnostics__source {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 14px;
}

.policy-diagnostics__source:first-child {
  border-top: 0;
}

.policy-diagnostics__source-label {
  overflow-wrap: anywhere;
}

.policy-diagnostics__source-count {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  margin-inline-start: auto;
}

.policy-diagnostics__key-name {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.policy-diagnostics__key-source {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 6px;
}

.policy-diagnostics__tightened {
  color: var(--wb-fg-3);
}

.policy-diagnostics__rejected-reason,
.policy-diagnostics__warning {
  color: var(--wb-warning-fg);
  font-size: var(--wb-text-xs);
}

.policy-diagnostics__rejected-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.policy-diagnostics__code {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-code-fg);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  padding: 2px 6px;
}
</style>
