<script setup lang="ts">
// While no panel is open: one button with a name, at the top right, and the list of all panels behind it.
import { ChevronDownIcon, PanelRightIcon } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import PanelMenu from "@/workbench/PanelMenu.vue";

defineProps({
  entries: {}
});
const emit = defineEmits(['select']);
const { t } = useI18n();
</script>

<template>
  <PanelMenu class="wb-panels-open app-no-drag" :label="t('workbenchPanels.openPanels')" :entries="entries" data-panels-open="" @select="emit('select', $event)">
    <PanelRightIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
    <span>{{ t('workbenchPanels.panels') }}</span>
    <ChevronDownIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
  </PanelMenu>
</template>

<style>
.wb-panels-open .wb-panel-menu-trigger {
  color: var(--wb-fg-1);
  font: 500 var(--wb-text-sm)/1 var(--font-body,system-ui,sans-serif);
  gap: 6px;
  padding: 0 8px;
  white-space: nowrap;
  width: auto;
}
</style>
