<script lang="ts">
import { DownloadIcon, Trash2Icon } from "lucide-vue-next";
import { computed, onMounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import { const_skillImport } from "@/settings/skills/lib/skillsApi.js";
import { recordCounts } from "@/settings/skills/lib/importModel.js";
import SkillImportDialog from "@/settings/skills/SkillImportDialog.vue";
import LibrarySection from "@/settings/library/LibrarySection.vue";
import { useWithoutFolder } from "@/shared/lib/projectScope.js";
import { libraryVersion } from "@/settings/library/libraryApi.js";

function fn_ve(arg) {
  const records = shallowRef([]),
    loading = ref(false),
    loadError = ref(false);
  async function refresh() {
    loading.value = true;
    loadError.value = false;
    try {
      const imported = await const_skillImport.listImported(arg());
      records.value = imported.records;
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }
  function put(arg2) {
    const index = records.value.findIndex(record => record.id === arg2.id),
      value = [...records.value];
    if (index >= 0) {
      value.splice(index, 1, arg2);
    } else {
      value.unshift(arg2);
    }
    records.value = value;
  }
  function drop(arg2) {
    records.value = records.value.filter(record => record.id !== arg2);
  }
  return {
    records,
    loading,
    loadError,
    refresh,
    put,
    drop
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  projectId: {}
});
const emit = defineEmits(['changed']);
const {
  t,
  locale
} = useI18n();
const projectId2 = computed(() => props.projectId ?? null);
const withoutFolder = useWithoutFolder(() => props.projectId);
const {
  records,
  loading,
  loadError,
  refresh,
  put,
  drop
} = fn_ve(() => projectId2.value);
const open = ref(false);
const state = ref(null);
const loading2 = ref(false);
const removeFailed = ref(false);
// The user's own Claude Code folder, offered when it is there and was not copied yet.
const home = ref(null);
// Records whose folder has changed since it was copied.
const changed = ref(new Set());
const preset = ref(null);
async function load() {
  const [, homeState] = await Promise.all([refresh(), projectId2.value && !withoutFolder.value ? null : const_skillImport.home().catch(() => null)]);
  home.value = homeState;
  const states = await Promise.all(records.value.map(record => const_skillImport.sourceState(record.id).catch(() => null)));
  changed.value = new Set(records.value.filter((record, index) => states[index]?.available && states[index].changed).map(record => record.id));
}
onMounted(load);
watch(projectId2, load);
function openImport(value) {
  preset.value = value;
  open.value = true;
}
function handleImported(record, replaced) {
  if (replaced) drop(replaced);
  put(record);
  libraryVersion.value++;
  load();
  emit('changed');
}
const day = value => new Date(value).toLocaleDateString(locale.value);
const summary = record => recordCounts(record).map(([key, n]) => t(`workbench.ext.skills.count.${key}`, { n }, n)).join(' · ');
async function handleConfirm() {
  const value = state.value;
  if (value) {
    loading2.value = true;
    removeFailed.value = false;
    try {
      await const_skillImport.remove(value.id);
      drop(value.id);
      libraryVersion.value++;
      load();
      emit('changed');
    } catch {
      removeFailed.value = true;
    } finally {
      loading2.value = false;
      state.value = null;
    }
  }
}
</script>

<template>
  <!-- First, so that it is seen: below the lists nobody would find it. -->
  <div v-if="home?.available && !home.recordId" class="wb-skills-home" data-testid="wb-skills-home">
    <div class="wb-skills-head-text">
      <div class="wb-mcp-name">{{ t('workbench.ext.skills.home.title') }}</div>
      <p class="wb-mcp-note">{{ t('workbench.ext.skills.home.found', { dir: home.dir }) }}</p>
    </div>
    <WbButton
      variant="outline"
      size="sm"
      data-testid="wb-skills-home-use"
      @click="openImport({ source: { home: true }, dir: home.dir, record: null })"
    >{{ t('workbench.ext.skills.home.use') }}</WbButton>
  </div>
  <LibrarySection
    :key="records.length"
    class="wb-skills-library"
    kind="skill"
    :project-id="projectId2"
    @changed="emit('changed')"
  />
  <section class="wb-skills-section" :aria-label="t('workbench.ext.skills.title')">
    <header class="wb-skills-head">
      <div class="wb-skills-head-text">
        <h3 class="wb-skills-title">{{ t('workbench.ext.skills.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbench.ext.skills.desc') }}</p>
      </div>
      <div class="wb-skills-head-actions">
        <WbButton variant="outline" size="sm" @click="openImport(null)">
          <DownloadIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.skills.import.title') }}</span>
        </WbButton>
      </div>
    </header>
    <WbAlert v-if="removeFailed" variant="danger" :description="t('wbLibrary.actionFailed')" />
    <div v-if="loading && !records.length" class="wb-skills-skeleton-list" aria-busy="true">
      <WbSkeleton height="56px" />
      <WbSkeleton height="56px" />
    </div>
    <WbAlert v-else-if="loadError" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" @click="refresh">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <div v-else-if="records.length === 0" class="wb-skills-empty">
      <span class="wb-mcp-note">{{ t('workbench.ext.skills.empty') }}</span>
    </div>
    <ul v-else class="wb-mcp-list">
      <li v-for="value in records" :key="value.id" class="wb-mcp-row">
        <span class="wb-mcp-dot is-done" aria-hidden="true" />
        <div class="wb-mcp-row-main">
          <div class="wb-mcp-row-title">
            <span class="wb-mcp-name">{{ t('workbench.ext.skills.recordTitle', { dir: value.sourceDir.split(/[\\/]/).pop() }) }}</span>
            <WbBadge variant="secondary" size="sm">{{ t(value.scope === 'project' &amp;&amp; withoutFolder ? 'workbench.ext.withoutFolder' : `workbench.ext.skills.scope.${value.scope}`) }}</WbBadge>
          </div>
          <div class="wb-mcp-note" data-testid="wb-skills-summary">{{ summary(value) }}</div>
          <div class="wb-mcp-target wb-mcp-mono" :title="value.sourceDir">{{ value.sourceDir }}</div>
          <div class="wb-mcp-note">{{ t('workbench.ext.skills.importedAt', { date: day(value.importedAt) }) }}<template v-if="changed.has(value.id)"> · {{ t('workbench.ext.skills.changed') }}</template></div>
        </div>
        <div class="wb-mcp-row-actions">
          <WbButton
            v-if="changed.has(value.id)"
            variant="outline"
            size="sm"
            data-testid="wb-skills-update"
            @click="openImport({ source: { recordId: value.id }, dir: value.sourceDir, record: value })"
          >{{ t('workbench.ext.skills.update') }}</WbButton>
          <WbTooltip :text="t('workbench.ext.mcp.remove')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              :aria-label="`${t('workbench.ext.mcp.remove')} ${value.sourceDir}`"
              @click="state = value"
            >
              <Trash2Icon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
      </li>
    </ul>
    <SkillImportDialog
      :open="open"
      :preset="preset"
      :project-id="projectId2"
      :default-scope="projectId2 &amp;&amp; !withoutFolder ? 'project' : 'user'"
      @close="open = false"
      @imported="handleImported"
    />
    <ConfirmDialog
      :open="!!state"
      :title="t('workbench.ext.skills.removeTitle')"
      :message="state ? t('workbench.ext.skills.removeMessage', { dir: state.sourceDir.split(/[\\/]/).pop() }) : ''"
      :confirm-text="t('workbench.ext.mcp.remove')"
      :loading="loading2"
      @cancel="state = null"
      @confirm="handleConfirm"
    />
  </section>
</template>

<style scoped>
.wb-skills-library {
  margin-bottom: 28px;
}

.wb-skills-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.wb-skills-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-skills-head-text {
  flex: 1 1 280px;
  min-width: 0;
}

.wb-skills-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-skills-head-text .wb-mcp-note {
  margin: 0;
}

.wb-skills-head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-skills-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-skills-home {
  align-items: center;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 24px;
  padding: 12px 16px;
}

.wb-skills-home .wb-mcp-note {
  overflow-wrap: anywhere;
}

.wb-skills-empty {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  gap: 8px;
  padding: 14px 16px;
}

.wb-skills-empty {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}
</style>
