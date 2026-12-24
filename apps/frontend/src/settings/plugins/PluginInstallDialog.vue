<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  projectId: {}
});
const emit = defineEmits(['close', 'installed']);
const {
  t
} = useI18n();
const state = ref('source');
const modelValue = ref('');
const folderHandle = ref(null);
function fn() {
  return folderHandle.value ? {
    folderHandle: folderHandle.value
  } : {
    source: modelValue.value.trim()
  };
}
async function handleClick() {
  try {
    const value = await const_sessionAddDirectory.pick();
    if (value) {
      folderHandle.value = value.folderHandle;
      modelValue.value = value.displayPath;
    }
  } catch {
    description.value = t('workbench.env.folder_failed');
  }
}
const modelValue2 = ref('user');
const options = computed(() => [{
  value: 'user',
  label: t('workbench.ext.plugins.scopeUser')
}, {
  value: 'project',
  label: t('workbench.ext.plugins.scopeProject')
}, {
  value: 'machine',
  label: t('workbench.ext.plugins.scopeMachine')
}]);
const preview = ref(null);
const loading = ref(false);
const description = ref(null);
const disabled = ref(false);
const description2 = ref(null);
watch(() => props.open, arg => {
  if (arg) {
    state.value = 'source';
    modelValue.value = '';
    folderHandle.value = null;
    modelValue2.value = props.projectId ? 'project' : 'user';
    preview.value = null;
    description.value = null;
    description2.value = null;
  }
});
async function handleClick2() {
  if (!(!modelValue.value.trim() || loading.value)) {
    loading.value = true;
    description.value = null;
    try {
      const previewResult = await const_pluginAdoptMcp.preview(fn());
      preview.value = previewResult.preview;
      state.value = 'preview';
    } catch {
      description.value = t('workbench.ext.plugins.install.previewFailed');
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
      if (!preview.value) return;
      const value = await const_pluginAdoptMcp.install(fn(), preview.value.version, modelValue2.value, props.projectId, preview.value.contentHash);
      emit('installed', value.plugin);
      emit('close');
    } catch {
      description2.value = t('workbench.ext.plugins.install.failed');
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
    :title="t('workbench.ext.plugins.install.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || handleClick4();"
  >
    <div v-if="state === 'source'" class="wb-plugin-dialog-body">
      <WbField :label="t('workbench.ext.plugins.install.sourceLabel')">
        <div class="wb-plugin-source-row">
          <WbInput
            v-model="modelValue"
            type="text"
            :placeholder="t('workbench.ext.plugins.install.sourcePlaceholder')"
            @input="folderHandle = null"
            @keydown.enter="handleClick2"
          />
          <WbButton variant="outline" @click="handleClick">{{ t('workbenchSession.chooseFolder') }}</WbButton>
        </div>
      </WbField>
      <WbField :label="t('workbench.ext.mcp.editor.scope')">
        <WbSelect v-model="modelValue2" :options="options" />
      </WbField>
      <WbAlert v-if="description" variant="danger" :description="description" />
    </div>
    <div v-else-if="state === 'preview' &amp;&amp; preview" class="wb-plugin-dialog-body">
      <div class="wb-plugin-preview-meta">
        <span class="wb-mcp-name">{{ preview.name }}</span>
        <WbBadge variant="outline" size="sm">v{{ preview.version }}</WbBadge>
        <span v-if="preview.author" class="wb-mcp-note">{{ preview.author }}</span>
        <span v-if="preview.license" class="wb-mcp-note">({{ preview.license }})</span>
      </div>
      <p v-if="preview.description" class="wb-mcp-note">{{ preview.description }}</p>
      <div v-if="preview.warnings.length" class="wb-plugin-warnings">
        <WbAlert
          v-for="warning in preview.warnings"
          :key="warning"
          variant="warning"
          :description="t(`workbench.ext.plugins.install.warning.${warning}`)"
        />
      </div>
      <div v-if="preview.components.length" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.plugins.install.components') }}</div>
        <ul class="wb-mcp-list">
          <li v-for="(component, index) in preview.components" :key="index" class="wb-mcp-row">
            <WbBadge variant="secondary" size="sm">{{ component.kind }}</WbBadge>
            <div class="wb-mcp-row-main">
              <span class="wb-mcp-name">{{ component.kind === 'hook' ? `${component.event}${component.matcher ? ` \xB7 ${component.matcher}` : ''}` : component.name }}</span>
              <span v-if="component.kind === 'hook'" class="wb-mcp-mono wb-mcp-note">{{ component.command }}</span>
              <span v-if="component.kind === 'mcp'" class="wb-mcp-mono wb-mcp-note">{{ component.command || component.url }}</span>
              <span v-if="!component.supported" class="wb-mcp-err">{{ t('workbench.ext.plugins.install.unsupported') }}</span>
            </div>
          </li>
        </ul>
      </div>
      <div v-if="preview.permissions.length" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.plugins.install.permissions') }}</div>
        <ul class="wb-plugin-perm-list">
          <li v-for="permission in preview.permissions" :key="permission" class="wb-mcp-note">{{ permission }}</li>
        </ul>
      </div>
      <WbAlert v-if="description2" variant="danger" :description="description2" />
    </div>
    <template #footer>
      <template v-if="state === 'source'">
        <WbButton variant="outline" @click="handleClick4">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
        <WbButton
          variant="default"
          :loading="loading"
          :disabled="!modelValue.trim() || loading"
          @click="handleClick2"
        >{{ t('workbench.ext.plugins.install.preview') }}</WbButton>
      </template>
      <template v-else>
        <WbButton variant="outline" :disabled="disabled" @click="state = 'source'">{{ t('workbench.ext.skills.import.back') }}</WbButton>
        <WbButton variant="default" :loading="disabled" :disabled="disabled" @click="handleClick3">{{ t('workbench.ext.plugins.install.confirm') }}</WbButton>
      </template>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-plugin-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-plugin-dialog-body p {
  margin: 0;
}

.wb-plugin-source-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-plugin-source-row :deep(.wb-input) {
  flex: 1 1 auto;
}

.wb-plugin-preview-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-plugin-warnings {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-plugin-perm-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: disc;
  margin: 0;
  padding-inline-start: 20px;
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
</style>
