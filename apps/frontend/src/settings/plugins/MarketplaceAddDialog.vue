<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";
import { OFFICIAL_MARKETPLACE, pluginError } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";

const props = defineProps({
  open: { type: Boolean },
  /** The official marketplace is offered while the user does not have it. */
  suggest: { type: Boolean }
});
const emit = defineEmits(['close', 'added']);
const { t, te } = useI18n();
const source = ref('');
const folder = ref(null);
const busy = ref(false);
const error = ref(null);
watch(() => props.open, open => {
  if (!open) return;
  source.value = '';
  folder.value = null;
  error.value = null;
});
async function pick() {
  error.value = null;
  try {
    const picked = await const_sessionAddDirectory.pick();
    if (!picked) return;
    folder.value = picked.folderHandle;
    source.value = picked.displayPath;
  } catch {
    error.value = t('workbench.env.folder_failed');
  }
}
async function add() {
  if (!source.value.trim() || busy.value) return;
  busy.value = true;
  error.value = null;
  try {
    const { marketplace } = await const_pluginAdoptMcp.addMarketplace(folder.value ? { folderHandle: folder.value } : { source: source.value.trim() });
    emit('added', marketplace);
    emit('close');
  } catch (err) {
    error.value = pluginError(err, t, te);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="md"
    :title="t('workbenchPlugins.market.addTitle')"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="busy"
    @update:open="$event || busy || emit('close')"
  >
    <div class="wb-market-add">
      <WbField :label="t('workbenchPlugins.market.sourceLabel')" :description="t('workbenchPlugins.market.hint')">
        <div class="wb-market-add-row">
          <WbInput
            v-model="source"
            type="text"
            spellcheck="false"
            data-testid="wb-market-source"
            :disabled="busy"
            :placeholder="t('workbenchPlugins.market.placeholder')"
            @input="folder = null"
            @keydown.enter="add"
          />
          <WbButton variant="outline" data-testid="wb-market-folder" :disabled="busy" @click="pick">{{ t('workbenchPlugins.market.folder') }}</WbButton>
        </div>
      </WbField>
      <button
        v-if="suggest"
        type="button"
        class="wb-market-suggest"
        data-testid="wb-market-suggest"
        :disabled="busy"
        @click="folder = null; source = OFFICIAL_MARKETPLACE;"
      >
        <span class="wb-mcp-name">{{ t('workbenchPlugins.market.suggest') }}</span>
        <span class="wb-mcp-note">{{ t('workbenchPlugins.market.suggestDesc') }} · <span class="wb-mcp-mono">{{ OFFICIAL_MARKETPLACE }}</span></span>
      </button>
      <WbAlert v-if="error" variant="danger" data-testid="wb-market-error" :description="error" />
    </div>
    <template #footer>
      <WbButton variant="outline" :disabled="busy" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbBlocked :reason="source.trim() ? '' : t('workbenchPlugins.market.blocked')">
        <WbButton variant="default" data-testid="wb-market-confirm" :loading="busy" :disabled="busy || !source.trim()" @click="add">{{ busy ? t('workbenchPlugins.market.adding') : t('workbenchPlugins.market.confirm') }}</WbButton>
      </WbBlocked>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-market-add {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-market-add-row {
  align-items: center;
  display: flex;
  gap: 8px;
  width: 100%;
}

.wb-market-add-row :deep(.wb-input) {
  flex: 1 1 auto;
}

.wb-market-suggest {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  color: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font: inherit;
  gap: 2px;
  padding: 10px 14px;
  text-align: start;
}

.wb-market-suggest:hover:not(:disabled) {
  background: var(--wb-bg-hover);
}

.wb-market-suggest:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}
</style>
