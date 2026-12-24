<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import ExtensionsPage from "@/shared/ExtensionsPage.vue";
import { requestedSection } from "@/settings/library/libraryApi.js";

const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const projectId2 = computed(() => workbenchHost.sessions.value.find(session => session.id === workbenchHost.activeSessionId.value)?.projectId ?? null);
// The page a typed /skills, /agents or /hooks asked for.
const section = ref(undefined);
watch(requestedSection, value => {
  if (!value) return;
  section.value = value;
  requestedSection.value = null;
}, {
  immediate: true
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-plugins">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.plugins.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.plugins.desc') }}</p>
    </div>
    <ExtensionsPage v-model:section="section" :project-id="projectId2" embedded="" />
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
