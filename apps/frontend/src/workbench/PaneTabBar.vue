<script setup lang="ts">
// The bar of one group of panels: its tabs, the tools of the panel that is open (they come from the panel itself), and
// the menu that arranges it. The bars are placed by the layout.
import { ColumnsIcon, MinusIcon, PanelRightCloseIcon, XIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { useI18n } from "vue-i18n";
import WbTabs from "@/shared/WbTabs.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";
import PanelMenu from "@/workbench/PanelMenu.vue";

const props = defineProps({
  /** The panel that is open in this group, or null when there is none at all. */
  shown: {},
  tabs: {},
  label: {},
  /** (panel) => [{ id, label }] what can be done with it now. */
  entries: { type: Function },
  minimizable: { type: Boolean },
  /** The bar at the top right also hides the panels. */
  hides: { type: Boolean },
  drawer: { type: Boolean }
});
const emit = defineEmits(['tools', 'open', 'close', 'arrange', 'hide']);
const { t } = useI18n();
const toolsEl = shallowRef(null);
const menuRef = shallowRef(null);
const asked = ref({ panel: null, items: [] });
onMounted(() => emit('tools', toolsEl.value));
onBeforeUnmount(() => emit('tools', null));
function handleContextMenu(event) {
  const tab = event.target.closest?.('[data-panel-tab]');
  if (!tab) return;
  event.preventDefault();
  const box = tab.getBoundingClientRect(), panel = tab.dataset.panelTab,
    // With the menu key there is no pointer position.
    x = event.clientX || box.left + 12, y = event.clientY || box.bottom;
  asked.value = { panel, items: props.entries(panel).map(entry => ({ kind: 'item', ...entry })) };
  menuRef.value?.openAt(x, y, tab);
}
</script>

<template>
  <div class="wb-tabbar" @contextmenu="handleContextMenu">
    <WbTabs
      v-if="tabs.length"
      :model-value="shown ?? ''"
      :tabs="tabs"
      variant="underline"
      size="sm"
      closable=""
      :aria-label="label"
      class="wb-pane-tabs"
      :class="{ 'is-many': tabs.length > 3, 'is-full': tabs.length > 5 }"
      @update:model-value="emit('open', $event)"
      @close="emit('close', $event)"
    />
    <div ref="toolsEl" class="wb-pane-tools" data-pane-tools="" />
    <div class="wb-pane-actions">
      <span v-if="shown" class="wb-pane-arrange" :data-panel-arrange="shown">
        <PanelMenu :label="t('wbArrange.arrange')" :entries="entries(shown)" @select="emit('arrange', $event, shown)">
          <ColumnsIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </PanelMenu>
      </span>
      <WbTooltip v-if="shown && minimizable" :text="t('wbArrange.minimize')" side="bottom">
        <button
          type="button"
          class="wb-pane-icon is-minimize"
          :aria-label="t('wbArrange.minimizePane', { pane: t(`workbenchPanels.${shown}`) })"
          :data-panel-minimize="shown"
          @click="emit('arrange', 'minimize', shown)"
        >
          <MinusIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
      <WbTooltip v-if="hides" :text="t(drawer ? 'workbenchPanels.dismiss' : 'workbenchPanels.hidePanels')" side="bottom">
        <button
          type="button"
          class="wb-pane-icon"
          :aria-label="t('workbenchPanels.hidePanels')"
          data-panels-hide=""
          @click="emit('hide')"
        >
          <XIcon v-if="drawer" :size="16" :stroke-width="1.75" aria-hidden="true" />
          <PanelRightCloseIcon v-else :size="16" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
    </div>
    <WbContextMenu ref="menuRef" :items="asked.items" :aria-label="t('wbArrange.arrange')" @select="emit('arrange', $event, asked.panel)" />
  </div>
</template>

<style scoped>
.wb-tabbar {
  align-items: center;
  background: transparent;
  border-bottom: 1px solid var(--wb-border);
  box-sizing: border-box;
  container: wb-tabbar/inline-size;
  display: flex;
  gap: 6px;
  height: 40px;
  padding: 0 6px 0 8px;
  z-index: 2;
}

.wb-pane-tabs {
  flex: 0 1 auto;
  gap: 0;
  max-width: 55%;
  min-width: 76px;
}

.wb-pane-tabs :deep(.wb-tabs__list--underline) {
  border-bottom: 0;
  min-height: 39px;
  padding-bottom: 0;
}

/* Quiet: the open panel stands on a soft ground, without a line. */
.wb-pane-tabs :deep(.wb-tabs__indicator),
.wb-pane-tabs :deep(.wb-tabs__tab.is-fallback-surface:after) {
  display: none;
}

.wb-pane-tabs :deep(.wb-tabs__tab) {
  border-radius: 9px;
  font-size: var(--wb-text-sm);
  gap: 7px;
  height: 28px;
}

.wb-pane-tabs :deep(.wb-tabs__tab:focus-visible) {
  box-shadow: inset 0 0 0 2px var(--wb-ring-border,var(--wb-primary));
}

.wb-pane-tabs :deep(.wb-tabs__tab.is-active) {
  background: var(--wb-bg-active);
}

.wb-pane-tabs :deep(.wb-tabs__tab:not(.is-active) .wb-panel-pixel) {
  opacity: .72;
}

@media (hover:hover) {
  .wb-pane-tabs :deep(.wb-tabs__tab-wrap.is-active:not(:hover):not(:focus-within) .wb-tabs__close) {
    opacity: 0;
  }
}

.wb-pane-tools {
  align-items: center;
  display: flex;
  flex: 1 1 auto;
  gap: 4px;
  justify-content: flex-end;
  min-width: 0;
  overflow: visible;
}

/* The tools keep their size; the tabs give way. Only the name of a file may get shorter. */
.wb-pane-tools > :deep(:not([data-pane-tools-of=preview])) {
  flex-shrink: 0;
}

.wb-pane-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}

.wb-pane-arrange {
  display: inline-flex;
}

.wb-pane-icon {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: var(--wb-h-sm);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-pane-icon:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-pane-icon:active {
  background: var(--wb-bg-active);
}

.wb-pane-icon:focus-visible {
  box-shadow: var(--wb-ring);
}

/* Without room for all names only the open panel keeps its own; the others are named in the tooltip. */
@container wb-tabbar (max-width: 900px) {
  .wb-pane-tabs.is-many :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__label) {
    clip-path: inset(50%);
    position: absolute;
    width: 1px;
  }
  .wb-pane-tabs.is-many :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__tab) {
    padding: 0 7px;
  }
  .wb-pane-tabs.is-many :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__close) {
    display: none;
  }
}

/* All seven icons fit beside the tools of the browser and the terminal, also in the drawer of a 900 px window: closing and
   minimising the open panel are in the menu then. */
@container wb-tabbar (max-width: 560px) {
  .wb-pane-tabs.is-full {
    max-width: 62%;
  }
  .wb-pane-tabs.is-full :deep(.wb-tabs__tab-wrap.is-active .wb-tabs__close),
  .wb-tabbar:has(.is-full) .wb-pane-icon.is-minimize {
    display: none;
  }
  .wb-pane-tabs.is-full :deep(.wb-tabs__tab.is-active) {
    gap: 5px;
    padding: 0 8px;
  }
  .wb-tabbar:has(.is-full) .wb-pane-tools :deep(.wbt-head) {
    gap: 2px;
    margin-left: 0;
    padding-left: 4px;
  }
  .wb-pane-tabs.is-many :deep(.wb-tabs__list) {
    gap: 0;
  }
  .wb-pane-tabs.is-many :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__tab) {
    padding: 0 5px;
  }
  .wb-pane-tabs.is-full :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__tab) {
    padding: 0 4px;
  }
}

@container wb-tabbar (max-width: 530px) {
  .wb-pane-tabs.is-full :deep(.wb-tabs__tab.is-active .wb-panel-pixel) {
    display: none;
  }
}

/* In a narrow group it is in the menu. */
@container wb-tabbar (max-width: 440px) {
  .wb-pane-icon.is-minimize {
    display: none;
  }
}

/* Its name is enough there, and the menu closes it. */
@container wb-tabbar (max-width: 320px) {
  .wb-pane-tabs {
    min-width: 44px;
  }
  .wb-pane-tabs :deep(.wb-tabs__tab-wrap .wb-tabs__close),
  .wb-pane-tabs :deep(.wb-tabs__tab.is-active .wb-panel-pixel) {
    display: none;
  }
  .wb-pane-tabs :deep(.wb-tabs__tab.is-active) {
    padding: 0 8px;
  }
  .wb-pane-tools {
    gap: 2px;
  }
}

html.lite .wb-pane-icon {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-pane-icon {
    transition: none !important;
  }
}
</style>
