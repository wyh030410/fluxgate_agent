<script setup lang="ts">
// Where a dragged panel tab would land. It lies on the page body so that the browser panel's own view makes room for it.
import { useI18n } from "vue-i18n";

defineProps({
  drag: {},
  label: {}
});
const { t } = useI18n();
const box = rect => ({ left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
</script>

<template>
  <Teleport to="body">
    <div v-if="drag" class="wb-drop" data-wb-overlay="true" data-panel-drop="" aria-hidden="true">
      <div v-if="drag.group" class="wb-drop__zone" :data-panel-drop-zone="drag.group" :style="box(drag.rects[drag.group])"><span>{{ t('wbArrange.drop') }}</span></div>
      <span class="wb-drop__tab" :style="{ left: `${drag.x + 10}px`, top: `${drag.y + 8}px` }">{{ label }}</span>
    </div>
  </Teleport>
</template>

<style scoped>
.wb-drop {
  cursor: grabbing;
  inset: 0;
  position: fixed;
  z-index: 80;
}

.wb-drop__zone {
  align-items: center;
  background: color-mix(in srgb, var(--wb-bg-elevated,var(--wb-bg-surface)) 82%, transparent);
  border: 1px dashed var(--wb-ring-border,var(--wb-border-hover));
  border-radius: var(--wb-radius-md,8px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  justify-content: center;
  position: fixed;
}

.wb-drop__tab {
  background: var(--wb-bg-elevated,var(--wb-bg-surface));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm,6px);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  padding: 4px 10px;
  position: fixed;
  white-space: nowrap;
}
</style>
