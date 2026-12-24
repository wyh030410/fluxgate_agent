<script lang="ts">
import { FolderOpenIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";
import { const_skillImport } from "@/settings/skills/lib/skillsApi.js";

function fn_ke(arg) {
  return arg === 'high' ? 'is-err' : arg === 'medium' ? 'is-warn' : '';
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  projectId: {},
  defaultScope: {}
});
const emit = defineEmits(['close', 'imported']);
const {
  t
} = useI18n();
const state = ref('source');
const folderHandle = ref('');
const displayPath = ref('');
async function handleClick() {
  try {
    const value = await const_sessionAddDirectory.pick();
    if (value) {
      folderHandle.value = value.folderHandle;
      displayPath.value = value.displayPath;
    }
  } catch {
    description.value = t('workbench.env.folder_failed');
  }
}
const scan = ref(null);
const loading = ref(false);
const description = ref(null);
const skills = ref([]);
const agents = ref([]);
const includeMemory = ref(false);
const includePermissions = ref(false);
const confirmedHookIds = ref([]);
const disabled = ref(false);
const description2 = ref(null);
function fn(arg) {
  return arg === 'high' ? 'danger' : arg === 'medium' ? 'warning' : 'secondary';
}
function fn2(arg, arg2, arg3) {
  const value = arg === 'skills' ? skills : arg === 'agents' ? agents : confirmedHookIds;
  if (arg3) {
    if (!value.value.includes(arg2)) {
      value.value = [...value.value, arg2];
    }
  } else {
    value.value = value.value.filter(item => item !== arg2);
  }
}
const computedValue = computed(() => skills.value.length === 0 && agents.value.length === 0 && !includeMemory.value && !includePermissions.value && confirmedHookIds.value.length === 0);
watch(() => props.open, arg => {
  if (arg) {
    state.value = 'source';
    displayPath.value = '';
    scan.value = null;
    description.value = null;
    description2.value = null;
  }
});
async function handleClick2() {
  if (!(!displayPath.value.trim() || loading.value)) {
    loading.value = true;
    description.value = null;
    try {
      const value = await const_skillImport.scan(folderHandle.value);
      scan.value = value.scan;
      skills.value = value.scan.skills.map(skill => skill.name);
      agents.value = value.scan.agents.map(agent => agent.name);
      includeMemory.value = !!value.scan.memory;
      includePermissions.value = !!value.scan.permissions;
      confirmedHookIds.value = [];
      state.value = 'preview';
    } catch {
      description.value = t('workbench.ext.skills.import.scanFailed');
    } finally {
      loading.value = false;
    }
  }
}
async function handleClick3() {
  if (!disabled.value) {
    disabled.value = true;
    description2.value = null;
    try {
      const value = await const_skillImport.import({
        folderHandle: folderHandle.value,
        skills: skills.value,
        agents: agents.value,
        includeMemory: includeMemory.value,
        includePermissions: includePermissions.value,
        confirmedHookIds: confirmedHookIds.value,
        scope: props.defaultScope ?? 'user',
        projectId: props.projectId
      });
      emit('imported', value.record);
      emit('close');
    } catch {
      description2.value = t('workbench.ext.skills.import.failed');
    } finally {
      disabled.value = false;
    }
  }
}
function handleClick4() {
  emit('close');
}
</script>

<template>
  <WbDialog
    :open="open"
    size="md"
    :title="t('workbench.ext.skills.import.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || handleClick4();"
  >
    <div v-if="state === 'source'" class="wb-skill-dialog-body">
      <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.note') }}</p>
      <WbField :label="t('workbench.ext.skills.import.sourceDirLabel')">
        <WbButton variant="outline" class="wb-skill-folder-btn" @click="handleClick">
          <FolderOpenIcon :size="14" :stroke-width="1.75" />
          <span class="wb-skill-folder-text">{{ displayPath || t('workbenchSession.chooseFolder') }}</span>
        </WbButton>
      </WbField>
      <WbAlert v-if="description" variant="danger" :description="description" />
    </div>
    <div v-else-if="state === 'preview' &amp;&amp; scan" class="wb-skill-dialog-body">
      <WbAlert v-if="scan.warnings.length" variant="warning" :description="scan.warnings.join(' · ')" />
      <div v-if="scan.skills.length" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.skillsLabel') }} ({{ scan.skills.length }})</div>
        <ul class="wb-mcp-list">
          <li v-for="skill in scan.skills" :key="skill.name" class="wb-skill-row">
            <WbCheckbox
              :id="`sk-${skill.name}`"
              :model-value="skills.includes(skill.name)"
              @update:modelValue="fn2('skills', skill.name, $event)"
            />
            <label :for="`sk-${skill.name}`" class="wb-skill-row-label">
              <span class="wb-skill-name">{{ skill.name }}</span>
              <span class="wb-skill-preview wb-mcp-note">{{ skill.contentPreview }}</span>
            </label>
          </li>
        </ul>
      </div>
      <div v-if="scan.agents.length" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.agentsLabel') }} ({{ scan.agents.length }})</div>
        <ul class="wb-mcp-list">
          <li v-for="agent in scan.agents" :key="agent.name" class="wb-skill-row">
            <WbCheckbox
              :id="`ag-${agent.name}`"
              :model-value="agents.includes(agent.name)"
              @update:modelValue="fn2('agents', agent.name, $event)"
            />
            <label :for="`ag-${agent.name}`" class="wb-skill-row-label">
              <span class="wb-skill-name">{{ agent.name }}</span>
              <span class="wb-skill-preview wb-mcp-note">{{ agent.contentPreview }}</span>
            </label>
          </li>
        </ul>
      </div>
      <div v-if="scan.memory" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.memoryLabel') }}</div>
        <div class="wb-mcp-list">
          <label class="wb-skill-row">
            <WbCheckbox v-model="includeMemory" />
            <span class="wb-skill-row-label">
              <span class="wb-skill-name">CLAUDE.md</span>
              <span class="wb-skill-preview wb-mcp-note">{{ scan.memory.contentPreview }}</span>
            </span>
          </label>
        </div>
      </div>
      <div v-if="scan.permissions" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.permissionsLabel') }}</div>
        <div class="wb-mcp-list">
          <label class="wb-skill-row">
            <WbCheckbox v-model="includePermissions" />
            <span class="wb-skill-row-label">
              <span class="wb-skill-name">{{ t('workbench.ext.skills.import.allowedBlocked', { a: scan.permissions.allowedTools.length, b: scan.permissions.blockedTools.length }) }}</span>
            </span>
          </label>
        </div>
      </div>
      <div v-if="scan.hooks.length" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.hooksLabel') }}</div>
        <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.hooksNote') }}</p>
        <ul class="wb-mcp-list">
          <li v-for="hook in scan.hooks" :key="hook.id" class="wb-skill-row">
            <WbCheckbox
              :id="`hk-${hook.id}`"
              :model-value="confirmedHookIds.includes(hook.id)"
              @update:modelValue="fn2('hooks', hook.id, $event)"
            />
            <label :for="`hk-${hook.id}`" class="wb-skill-row-label">
              <span class="wb-skill-hook-head">
                <span class="wb-skill-name">{{ hook.event }}</span>
                <WbBadge :variant="fn(hook.riskLevel)" size="sm" :class="fn_ke(hook.riskLevel)">{{ t(`workbench.ext.skills.hook.risk.${hook.riskLevel}`) }}</WbBadge>
              </span>
              <span class="wb-skill-preview wb-mcp-mono wb-mcp-note">{{ hook.command }}</span>
            </label>
          </li>
        </ul>
      </div>
      <div
        v-if="scan.skills.length === 0 &amp;&amp; scan.agents.length === 0 &amp;&amp; !scan.memory &amp;&amp; !scan.permissions &amp;&amp; scan.hooks.length === 0"
        class="wb-mcp-note"
      >{{ t('workbench.ext.skills.import.empty') }}</div>
      <WbAlert v-if="description2" variant="danger" :description="description2" />
    </div>
    <template #footer>
      <template v-if="state === 'source'">
        <WbButton variant="outline" @click="handleClick4">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
        <WbButton
          variant="default"
          :loading="loading"
          :disabled="!displayPath.trim() || loading"
          @click="handleClick2"
        >{{ t('workbench.ext.skills.import.scan') }}</WbButton>
      </template>
      <template v-else>
        <WbButton variant="outline" :disabled="disabled" @click="state = 'source'">{{ t('workbench.ext.skills.import.back') }}</WbButton>
        <WbButton
          variant="default"
          :loading="disabled"
          :disabled="disabled || computedValue"
          @click="handleClick3"
        >{{ t('workbench.ext.skills.import.run') }}</WbButton>
      </template>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-skill-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-skill-dialog-body p {
  margin: 0;
}

.wb-skill-folder-btn {
  justify-content: flex-start;
  max-width: 100%;
}

.wb-skill-folder-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-skill-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-skill-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.4;
}

.wb-skill-row {
  align-items: flex-start;
  border-top: 1px solid var(--wb-border);
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 10px 14px;
}

.wb-skill-row:first-child {
  border-top: 0;
}

.wb-skill-row :deep(.wb-checkbox) {
  margin-top: 2px;
}

.wb-skill-row-label {
  cursor: pointer;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-skill-hook-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-skill-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.4;
}

.wb-skill-preview {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
