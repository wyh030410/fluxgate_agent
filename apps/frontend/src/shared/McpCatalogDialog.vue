<script setup lang="ts">
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { MCP_CATALOG } from "@/shared/lib/mcpCatalog.js";

defineProps({
  open: { type: Boolean },
  /** Names that are taken. */
  names: { type: Array, required: true }
});
const emit = defineEmits(['close', 'pick']);
const { t } = useI18n();
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="t('workbenchMcp.catalog.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || emit('close')"
  >
    <div class="wb-mcp-catalog" data-testid="wb-mcp-catalog">
      <p class="wb-mcp-note">{{ t('workbenchMcp.catalog.desc') }}</p>
      <ul class="wb-mcp-list">
        <li v-for="entry in MCP_CATALOG" :key="entry.id" class="wb-mcp-row" data-testid="wb-mcp-catalog-row" :data-server="entry.id">
          <div class="wb-mcp-row-main">
            <div class="wb-mcp-row-title">
              <span class="wb-mcp-name">{{ entry.title }}</span>
              <WbBadge variant="secondary" size="sm">{{ t(`workbenchMcp.catalog.access.${entry.access}`) }}</WbBadge>
              <WbBadge v-if="names.includes(entry.id)" variant="success" size="sm">{{ t('workbenchMcp.catalog.added') }}</WbBadge>
            </div>
            <div class="wb-mcp-note">{{ t(`workbenchMcp.catalog.about.${entry.id}`) }}</div>
            <div class="wb-mcp-target wb-mcp-mono">{{ entry.url ?? [entry.command, ...entry.args].join(' ') }}</div>
          </div>
          <div class="wb-mcp-row-actions">
            <WbButton v-if="!names.includes(entry.id)" variant="outline" size="sm" data-testid="wb-mcp-catalog-pick" :aria-label="`${t('workbenchMcp.catalog.pick')} ${entry.title}`" @click="emit('pick', entry)">{{ t('workbenchMcp.catalog.pick') }}</WbButton>
          </div>
        </li>
      </ul>
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-catalog {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.wb-mcp-catalog p {
  margin: 0;
}

.wb-mcp-target {
  overflow-wrap: anywhere;
}
</style>
