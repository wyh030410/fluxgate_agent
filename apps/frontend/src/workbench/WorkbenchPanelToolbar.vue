<script setup lang="ts">
// At the right end of the conversation: the details, and the list of helpers of a project.
import { ListIcon, UsersIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";

const props = defineProps({
  detailsVisible: { type: Boolean },
  detailsEnabled: { type: Boolean },
  asideLabel: {},
  asideVisible: { type: Boolean }
});
const emit = defineEmits(['toggleDetails', 'toggleAside']);
const { t } = useI18n();
const ariaLabel = computed(() => t(`workbenchPanels.${props.detailsVisible ? 'hideDetails' : 'showDetails'}`));
</script>

<template>
  <div class="wb-panel-toolbar app-no-drag" role="group" :aria-label="t('workbenchPanels.toolbar')">
    <WbTooltip :text="ariaLabel" side="bottom">
      <button
        type="button"
        class="wb-toolbar-btn wb-details-toggle"
        :aria-label="ariaLabel"
        :aria-pressed="detailsVisible"
        :disabled="!detailsEnabled"
        data-details-toggle=""
        @click="emit('toggleDetails')"
      >
        <ListIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </WbTooltip>
    <WbTooltip v-if="asideLabel" :text="asideLabel" side="bottom">
      <button
        type="button"
        class="wb-toolbar-btn"
        :aria-label="asideLabel"
        :aria-pressed="!!asideVisible"
        data-aside-toggle=""
        @click="emit('toggleAside')"
      >
        <UsersIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </WbTooltip>
  </div>
</template>

<style scoped>
.wb-panel-toolbar {
  align-items: center;
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.wb-toolbar-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
}

.wb-toolbar-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-toolbar-btn[aria-pressed=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-toolbar-btn:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-toolbar-btn:disabled:hover {
  background: transparent;
  color: var(--wb-fg-2);
}

.wb-toolbar-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

html.lite .wb-toolbar-btn {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-toolbar-btn {
    transition: none !important;
  }
}
</style>
