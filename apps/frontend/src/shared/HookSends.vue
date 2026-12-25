<script setup lang="ts">
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";

// What a web request hook sends besides the event: its headers, and variables of the user's environment (GITHUB_TOKEN).
defineProps({ hook: { type: Object, required: true } });
const { t } = useI18n();
</script>

<template>
  <span v-if="hook.headers?.length" class="wb-hook-sends" data-testid="wb-hook-sends">
    <span class="wb-hook-sends__headers">{{ t('workbench.ext.hooks.headers', { names: hook.headers.join(', ') }) }}</span>
    <WbBadge v-if="hook.sends?.length" variant="warning" size="sm">{{ t('workbench.ext.hooks.sends', { names: hook.sends.join(', ') }) }}</WbBadge>
  </span>
</template>

<style scoped>
.wb-hook-sends {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  min-width: 0;
}

.wb-hook-sends__headers {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
