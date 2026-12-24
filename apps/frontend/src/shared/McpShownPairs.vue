<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";

// The variables or headers a server would get, before the user allows it: every name, secrets masked by the backend.
const props = defineProps({
  pairs: { type: Array, default: () => [] },
  // Names it had when it was allowed and has no longer.
  removed: { type: Array, default: () => [] },
  remote: { type: Boolean, default: false }
});
const { t } = useI18n();
const rows = computed(() => [...props.pairs, ...props.removed.map(key => ({ key, change: 'removed' }))]);
</script>

<template>
  <div v-if="rows.length" class="wb-mcp-shown" data-testid="wb-mcp-shown-pairs">
    <span class="wb-mcp-shown__note">{{ t(`workbenchMcp.project.${remote ? 'headers' : 'env'}`) }}</span>
    <div v-for="row in rows" :key="row.key" class="wb-mcp-shown__row" :data-pair="row.key" :data-change="row.change">
      <span class="wb-mcp-shown__text" :class="{ 'is-gone': row.change === 'removed' }">{{ row.change === 'removed' ? row.key : `${row.key}=${row.value ?? row.masked}` }}</span>
      <WbBadge v-if="row.change" variant="warning" size="sm">{{ t(`workbenchMcp.project.${row.change}`) }}</WbBadge>
      <WbBadge v-if="row.runs" variant="warning" size="sm">{{ t('workbenchMcp.project.runs') }}</WbBadge>
    </div>
  </div>
</template>

<style scoped>
.wb-mcp-shown {
  display: grid;
  gap: 4px;
  margin-top: 4px;
  min-width: 0;
}

.wb-mcp-shown__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
}

.wb-mcp-shown__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.wb-mcp-shown__text {
  color: var(--wb-fg-2);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-mcp-shown__text.is-gone {
  text-decoration: line-through;
}
</style>
