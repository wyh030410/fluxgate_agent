<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";
import { pluginError } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";
import PluginPreview from "@/settings/plugins/PluginPreview.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  projectId: {},
  /** The project is the one that chats without a folder share. */
  withoutFolder: {
    type: Boolean
  }
});
const emit = defineEmits(['close', 'installed']);
const {
  t,
  te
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
  label: t(props.withoutFolder ? 'workbench.ext.withoutFolder' : 'workbench.ext.plugins.scopeProject')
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
    modelValue2.value = props.projectId && !props.withoutFolder ? 'project' : 'user';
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
    } catch (err) {
      description.value = pluginError(err, t, te);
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
    } catch (err) {
      description2.value = pluginError(err, t, te);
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
            :placeholder="t(isMac() ? 'workbench.ext.plugins.install.sourcePlaceholderMac' : 'workbench.ext.plugins.install.sourcePlaceholder')"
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
      <PluginPreview :preview="preview" />
      <WbAlert v-if="description2" variant="danger" :description="description2" />
    </div>
    <template #footer>
      <template v-if="state === 'source'">
        <WbButton variant="outline" @click="handleClick4">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
        <WbBlocked :reason="modelValue.trim() ? '' : t('workbench.ext.plugins.install.previewBlocked')">
          <WbButton
            variant="default"
            :loading="loading"
            :disabled="!modelValue.trim() || loading"
            @click="handleClick2"
          >{{ t('workbench.ext.plugins.install.preview') }}</WbButton>
        </WbBlocked>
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
  width: 100%;
}

.wb-plugin-source-row :deep(.wb-input) {
  flex: 1 1 auto;
}
</style>
