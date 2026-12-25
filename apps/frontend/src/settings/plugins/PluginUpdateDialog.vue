<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { pluginError, versionOf } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";
import PluginPreview from "@/settings/plugins/PluginPreview.vue";

/** `update`: { plugin, check } with the answer of "check for update"; null when closed. */
const props = defineProps({
  update: { default: null }
});
const emit = defineEmits(['close', 'updated']);
const { t, te } = useI18n();
const busy = ref(false);
const error = ref(null);
watch(() => props.update, () => {
  error.value = null;
});
async function run() {
  if (busy.value) return;
  busy.value = true;
  error.value = null;
  try {
    const { plugin } = await const_pluginAdoptMcp.update(props.update.plugin.id, props.update.check.preview.contentHash);
    emit('updated', plugin);
  } catch (err) {
    error.value = pluginError(err, t, te);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="!!update"
    size="md"
    :title="t('workbenchPlugins.update.title')"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="busy"
    @update:open="$event || busy || emit('close')"
  >
    <div v-if="update" class="wb-plugin-update" data-testid="wb-plugin-update">
      <PluginPreview :preview="update.check.preview" :source="update.plugin.source" :keeps-hooks="update.check.hooksKept > 0">
        <WbAlert v-if="update.check.runsChanged" variant="warning" :description="t('workbenchPlugins.update.runs')" />
        <WbAlert v-if="update.check.setupChanged" variant="info" :description="t('workbenchPlugins.update.setup')" />
        <WbAlert v-if="update.check.renamed" variant="warning" data-testid="wb-plugin-renamed" :description="t('workbenchPlugins.update.renamed', update.check.renamed)" />
        <div class="wb-plugin-update-diff" data-testid="wb-plugin-update-diff">
          <div v-if="update.check.fromVersion !== update.check.preview.version" class="wb-mcp-note">{{ versionOf(update.check.fromVersion, update.plugin.commit) }} → {{ versionOf(update.check.preview.version, update.check.preview.commit) }}</div>
          <div v-if="!update.check.added.length && !update.check.removed.length && !update.check.renamed" class="wb-mcp-note">{{ t('workbenchPlugins.update.contentOnly') }}</div>
          <template v-for="side in ['added', 'removed']" :key="side">
            <div v-for="(item, index) in update.check[side]" :key="index" class="wb-plugin-update-line">
              <WbBadge :variant="side === 'added' ? 'success' : 'danger'" size="sm">{{ t(`workbenchPlugins.update.${side}`) }}</WbBadge>
              <span class="wb-mcp-note">{{ t(`workbenchPlugins.kind.${item.kind}`) }}</span>
              <span :class="['hook', 'mcp', 'lsp'].includes(item.kind) ? 'wb-mcp-mono' : ''">{{ item.label }}</span>
            </div>
          </template>
          <div v-if="update.check.hooksKept" class="wb-mcp-note">{{ t('workbenchPlugins.update.hooksKept', { n: update.check.hooksKept }, update.check.hooksKept) }}</div>
        </div>
      </PluginPreview>
      <WbAlert v-if="error" variant="danger" :description="error" />
    </div>
    <template #footer>
      <WbButton variant="outline" :disabled="busy" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbButton variant="default" data-testid="wb-plugin-update-confirm" :loading="busy" :disabled="busy" @click="run">{{ t('workbenchPlugins.update.confirm') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-plugin-update {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-plugin-update-diff {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-plugin-update-line > .wb-mcp-note {
  flex: none;
}

.wb-plugin-update-line {
  align-items: baseline;
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  overflow-wrap: anywhere;
}
</style>
