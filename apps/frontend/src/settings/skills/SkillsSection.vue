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
import SkillImportDialog from "@/settings/skills/SkillImportDialog.vue";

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
  t
} = useI18n();
const projectId2 = computed(() => props.projectId ?? null);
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
onMounted(() => {
  refresh();
});
watch(projectId2, () => {
  refresh();
});
function handleImported(arg) {
  put(arg);
  emit('changed');
}
async function handleConfirm() {
  const value = state.value;
  if (value) {
    loading2.value = true;
    try {
      await const_skillImport.remove(value.id);
      drop(value.id);
      emit('changed');
    } finally {
      loading2.value = false;
      state.value = null;
    }
  }
}
</script>

<template>
  <section class="wb-skills-section" :aria-label="t('workbench.ext.skills.title')">
    <header class="wb-skills-head">
      <div class="wb-skills-head-text">
        <h3 class="wb-skills-title">{{ t('workbench.ext.skills.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbench.ext.skills.desc') }}</p>
      </div>
      <div class="wb-skills-head-actions">
        <WbButton variant="default" size="sm" @click="open = true">
          <DownloadIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.skills.import.title') }}</span>
        </WbButton>
      </div>
    </header>
    <div v-if="loading" class="wb-skills-skeleton-list" aria-busy="true">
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
      <WbButton variant="outline" size="sm" @click="open = true">{{ t('workbench.ext.skills.import.title') }}</WbButton>
    </div>
    <ul v-else class="wb-mcp-list">
      <li v-for="value in records" :key="value.id" class="wb-mcp-row">
        <span class="wb-mcp-dot is-done" aria-hidden="true" />
        <div class="wb-mcp-row-main">
          <div class="wb-mcp-row-title">
            <span class="wb-mcp-name">{{ t('workbench.ext.skills.recordTitle', { dir: value.sourceDir.split(/[\\/]/).pop() }) }}</span>
            <WbBadge variant="secondary" size="sm">{{ t(`workbench.ext.skills.scope.${value.scope}`) }}</WbBadge>
          </div>
          <div class="wb-mcp-note">{{ t('workbench.ext.skills.recordSummary', { skills: value.skills.length, agents: value.agents.length, hooks: value.enabledHookIds.length }) }}</div>
          <div class="wb-mcp-target wb-mcp-mono" :title="value.sourceDir">{{ value.sourceDir }}</div>
          <div
            v-if="value.enabledHookCommands.length > 0 || value.enabledHookIds.length > 0"
            class="wb-skills-hooks"
          >
            <span class="wb-mcp-note">{{ t('workbench.ext.skills.hooks') }}</span>
            <WbBadge
              v-for="enabledHookId in value.enabledHookIds"
              :key="enabledHookId"
              variant="warning"
              size="sm"
            >{{ enabledHookId }}</WbBadge>
          </div>
        </div>
        <div class="wb-mcp-row-actions">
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
      :project-id="projectId2"
      :default-scope="projectId2 ? 'project' : 'user'"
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

.wb-skills-empty {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  gap: 8px;
  padding: 14px 16px;
}

.wb-skills-empty,
.wb-skills-hooks {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.wb-skills-hooks {
  gap: 6px;
  margin-top: 2px;
}
</style>
