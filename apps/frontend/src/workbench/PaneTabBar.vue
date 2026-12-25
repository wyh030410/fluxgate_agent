<script setup lang="ts">
// The bar of one group of panels: its tabs and the buttons that arrange it, and the tools of the open panel (they come from
// the panel itself) beside them or, without room, in a row below. The bars are placed by the layout.
import { ChevronDownIcon, ColumnsIcon, EllipsisIcon, Maximize2Icon, Minimize2Icon, PanelRightCloseIcon, PlusIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTabs from "@/shared/WbTabs.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";
import PanelMenu from "@/workbench/PanelMenu.vue";
import { toolsRoom } from "@/workbench/lib/paneRoom.js";
import { GAP, fitTabs } from "@/workbench/lib/tabFit.js";

const props = defineProps({
  /** The panel that is open in this group, or null when there is none at all. */
  shown: {},
  /** The id of the open tab: the panel, or one of its web pages. */
  current: {},
  tabs: {},
  label: {},
  /** (panel, page) => [{ id, label }] what can be done with it now. */
  entries: { type: Function },
  /** 2 when the tools stand in a row of their own. */
  rows: { default: 1 },
  /** The button for the width: false enlarges, true goes back, null is none. */
  wide: { default: null },
  /** The bar at the top right also hides the panels. */
  hides: { type: Boolean },
  drawer: { type: Boolean },
  /** What "+" offers; null for a bar without it. */
  adds: { default: null },
  /** The bar stands in the top row of the window. */
  top: { type: Boolean },
  /** Pixels at its right that belong to the buttons of the window. */
  reserve: { default: 0 },
  /** One menu instead of the single buttons. */
  tight: { type: Boolean }
});
const emit = defineEmits(['tools', 'filled', 'wide', 'open', 'close', 'arrange', 'hide', 'add']);
const { t } = useI18n();
const toolsEl = shallowRef(null);
const menuRef = shallowRef(null);
const asked = ref({ panel: null, items: [] });
const barEl = shallowRef(null);
// The first tab in sight when not all of them are.
let first = 0;
/** Shares the row out: see lib/tabFit.js. `turn`: tabs to move on, for the wheel. */
function fitNames(turn = 0) {
  const bar = barEl.value, el = bar?.querySelector('.wb-pane-tabs'), list = el?.querySelector('[role="tablist"]');
  if (!list || !bar.offsetWidth) return;
  const wraps = [...list.querySelectorAll('.wb-tabs__tab-wrap')], width = part => bar.querySelector(part)?.offsetWidth ?? 0;
  for (const wrap of wraps) {
    wrap.style.width = '';
    delete wrap.dataset.bare;
  }
  delete el.dataset.tight;
  const tabs = wraps.map(wrap => ({ named: Math.ceil(wrap.getBoundingClientRect().width), page: !!wrap.querySelector('[data-page-tab]') }));
  bar.dataset.more = '';
  const withList = width('.wb-pane-new');
  delete bar.dataset.more;
  const fresh = width('.wb-pane-new'), css = getComputedStyle(bar),
    taken = ['padding-left', 'padding-right', '--wb-tools-min'].reduce((all, name) => all + (Number.parseFloat(css.getPropertyValue(name)) || 0), 3 * Number.parseFloat(css.columnGap)),
    own = wraps.findIndex(wrap => wrap.classList.contains('is-active')),
    fit = fitTabs(tabs, own, Math.floor(bar.clientWidth - taken - fresh - width('.wb-pane-actions')), withList - fresh, first + turn, !turn);
  first = fit.first;
  if (fit.list) bar.dataset.more = '';
  wraps.forEach((wrap, i) => {
    wrap.style.width = `${fit.widths[i]}px`;
    if (fit.bare && i !== own && !tabs[i].page) wrap.dataset.bare = '';
  });
  // No room for a letter and the cross.
  if (own >= 0 && fit.widths[own] < 80) el.dataset.tight = '';
  list.style.maxWidth = `${fit.widths.slice(first, fit.last + 1).reduce((all, one) => all + one + GAP, -GAP)}px`;
  list.scrollLeft = wraps[first].offsetLeft - wraps[0].offsetLeft;
}
const allTabs = computed(() => props.tabs.map(({ id, label }) => ({ id, label, checked: id === props.current })));
const one = computed(() => [
  ...(props.shown ? props.entries(props.shown) : []),
  ...(props.wide === null ? [] : [{ id: 'wide', label: t(props.wide ? 'workbenchPanels.enlargeBack' : 'workbenchPanels.enlarge') }]),
  ...(props.adds ? [{ id: 'more', separator: true }, ...props.adds] : [])
]);
/** The one menu of a tight bar. */
function choose(id) {
  if (id === 'wide') emit('wide');
  else if (props.adds?.some(entry => entry.id === id)) emit('add', id);
  else emit('arrange', id, props.shown);
}
function handleWheel(event) {
  const way = Math.sign(event.deltaX || event.deltaY);
  if (way && barEl.value.dataset.more !== undefined) fitNames(way);
}
let resizeObserver, mutationObserver;
onMounted(() => {
  emit('tools', toolsEl.value);
  // A panel without tools gets no empty row.
  mutationObserver = new MutationObserver(() => {
    emit('filled', !!toolsEl.value?.querySelector('button, .wb-badge'));
    fitNames();
  });
  mutationObserver.observe(toolsEl.value, { childList: true, subtree: true });
  resizeObserver = new ResizeObserver(() => fitNames());
  resizeObserver.observe(barEl.value);
  fitNames();
});
watch(() => [props.tabs, props.shown, props.rows, props.wide, props.current, props.reserve, props.tight], () => nextTick(() => fitNames()), { flush: 'post' });
// Another page with a key of the browser: the focus goes with it.
watch(() => props.current, (now, before) => {
  const focused = document.activeElement;
  if (focused?.matches?.('[role="tab"]') && focused.dataset.value === before && barEl.value?.contains(focused)) barEl.value.querySelector('.wb-pane-tabs [aria-selected="true"]')?.focus({ preventScroll: true });
}, { flush: 'post' });
onBeforeUnmount(() => {
  mutationObserver?.disconnect();
  resizeObserver?.disconnect();
  emit('tools', null);
});
function handleContextMenu(event) {
  const tab = event.target.closest?.('[data-panel-tab]');
  if (!tab) return;
  event.preventDefault();
  const box = tab.getBoundingClientRect(), panel = tab.dataset.panelTab,
    // With the menu key there is no pointer position.
    x = event.clientX || box.left + 12, y = event.clientY || box.bottom;
  asked.value = { panel, items: props.entries(panel, tab.dataset.pageTab).map(entry => ({ kind: 'item', ...entry })) };
  menuRef.value?.openAt(x, y, tab);
}
</script>

<template>
  <div
    ref="barEl"
    class="wb-tabbar"
    :class="{ 'has-tools-row': rows > 1, 'is-top': top, 'app-drag': top }"
    :style="{ '--wb-tools-min': `${rows > 1 ? 0 : toolsRoom(shown)}px`, '--wb-bar-end': `${reserve}px` }"
    @contextmenu="handleContextMenu"
  >
    <WbTabs
      v-if="tabs.length"
      :model-value="current ?? ''"
      :tabs="tabs"
      variant="underline"
      size="sm"
      closable=""
      :aria-label="label"
      class="wb-pane-tabs"
      @update:model-value="emit('open', $event)"
      @close="emit('close', $event)"
      @wheel="handleWheel"
    />
    <div v-if="!tight || tabs.length" class="wb-pane-new">
      <span class="wb-pane-all">
        <PanelMenu :label="t('workbenchPanels.allTabs')" :entries="allTabs" data-panel-all-tabs="" @select="emit('open', $event)">
          <ChevronDownIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
        </PanelMenu>
      </span>
      <PanelMenu v-if="adds &amp;&amp; !tight" :label="t('workbenchPanels.addPanel')" :entries="adds" data-panel-add="" @select="emit('add', $event)">
        <PlusIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
      </PanelMenu>
    </div>
    <div ref="toolsEl" class="wb-pane-tools" data-pane-tools="" />
    <div class="wb-pane-actions">
      <span v-if="tight" class="wb-pane-arrange" :data-panel-arrange="shown" data-panel-add="">
        <PanelMenu :label="t('workbenchPanels.more')" :entries="one" @select="choose">
          <EllipsisIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
        </PanelMenu>
      </span>
      <WbTooltip v-if="wide !== null &amp;&amp; !tight" :text="t(wide ? 'workbenchPanels.enlargeBack' : 'workbenchPanels.enlarge')" side="bottom">
        <button
          type="button"
          class="wb-pane-icon"
          :aria-label="t(wide ? 'workbenchPanels.enlargeBack' : 'workbenchPanels.enlarge')"
          :data-panels-wide="wide ? 'back' : 'enlarge'"
          @click="emit('wide')"
        >
          <Minimize2Icon v-if="wide" :size="18" :stroke-width="1.75" aria-hidden="true" />
          <Maximize2Icon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
      <span v-if="shown &amp;&amp; !tight" class="wb-pane-arrange" :data-panel-arrange="shown">
        <PanelMenu :label="t('wbArrange.arrange')" :entries="entries(shown)" @select="emit('arrange', $event, shown)">
          <ColumnsIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
        </PanelMenu>
      </span>
      <WbTooltip v-if="hides" :text="t(drawer ? 'workbenchPanels.dismiss' : 'workbenchPanels.hidePanels')" side="bottom">
        <button
          type="button"
          class="wb-pane-icon"
          :aria-label="t('workbenchPanels.hidePanels')"
          data-panels-hide=""
          @click="emit('hide')"
        >
          <XIcon v-if="drawer" :size="18" :stroke-width="1.75" aria-hidden="true" />
          <PanelRightCloseIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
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
  box-shadow: inset 0 -1px var(--wb-border);
  box-sizing: border-box;
  column-gap: 6px;
  display: grid;
  grid-template: "tabs new tools actions" 40px / minmax(0,auto) auto minmax(var(--wb-tools-min,0px),1fr) auto;
  padding: 0 calc(8px + var(--wb-bar-end,0px)) 0 8px;
  z-index: 2;
}

/* Nothing to keep room for. */
.wb-tabbar:not(:has(> .wb-pane-tools button, > .wb-pane-tools .wb-badge)) {
  --wb-tools-min: 0px !important;
}

.wb-tabbar.has-tools-row {
  grid-template: "tabs new . actions" 40px "tools tools tools tools" 40px / minmax(0,auto) auto minmax(0,1fr) auto;
}

/* The top row of the window: as high as its buttons, with the line under it that goes through the whole window. */
.wb-tabbar.is-top {
  grid-template-rows: 49px;
}

.wb-tabbar.is-top.has-tools-row {
  grid-template-rows: 49px 40px;
}

.wb-tabbar.is-top:not(.has-tools-row) {
  box-shadow: none;
}

.wb-tabbar.is-top > :not(.wb-pane-tools) {
  padding-bottom: 1px;
}

.wb-pane-new {
  align-items: center;
  display: flex;
  gap: 2px;
  grid-area: new;
}

.wb-tabbar:not([data-more]) .wb-pane-all {
  display: none;
}

.wb-pane-tabs {
  gap: 0;
  grid-area: tabs;
}

.wb-pane-tabs :deep(.wb-tabs__list--underline) {
  border-bottom: 0;
  min-height: 40px;
  padding-bottom: 0;
}

/* Only whole tabs are shown, so none has to fade out. */
.wb-pane-tabs :deep(.wb-tabs__list.wb-tabs__list--underline) {
  -webkit-mask-image: none;
  mask-image: none;
}

/* Quiet: the open panel stands on a soft ground, without a line. */
.wb-pane-tabs :deep(.wb-tabs__indicator),
.wb-pane-tabs :deep(.wb-tabs__tab.is-fallback-surface:after) {
  display: none;
}

.wb-pane-tabs :deep(.wb-tabs__list .wb-tabs__tab) {
  border-radius: var(--wb-radius-sm);
  font-size: var(--wb-text-sm);
  gap: 7px;
  height: 32px;
  min-width: 36px;
  padding: 0 10px 0 8px;
}

.wb-pane-tabs :deep(.wb-tabs__tab:focus-visible) {
  box-shadow: inset 0 0 0 2px var(--wb-ring-border,var(--wb-primary));
}

.wb-pane-tabs :deep(.wb-tabs__tab.is-active),
.wb-pane-tabs :deep(.wb-tabs__tab:active) {
  background: var(--wb-bg-active);
}

.wb-pane-tabs :deep(.wb-tabs__tab.is-active) {
  padding-right: 32px;
}

.wb-pane-tabs :deep(.wb-tabs__tab:not(.is-active):not(:hover) .wb-panel-pixel) {
  opacity: .8;
}

/* A web page may have a long name. */
.wb-pane-tabs :deep(.wb-tabs__tab-wrap:has([data-page-tab])) {
  max-width: 180px;
}

/* fitNames gives each its width. */
.wb-pane-tabs :deep(.wb-tabs__tab) {
  justify-content: flex-start;
  width: 100%;
}

.wb-pane-tabs :deep(.wb-tabs__label) {
  /* Room for g, p and y, which hang below the line. */
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* The open panel has a cross; the others close with the middle button or their menu. */
.wb-pane-tabs :deep(.wb-tabs__close) {
  border-radius: 6px;
  height: 24px;
  width: 24px;
}

.wb-pane-tabs :deep(.wb-tabs__close svg) {
  height: 14px;
  width: 14px;
}

.wb-pane-tabs :deep(.wb-tabs__tab-wrap:not(.is-active) .wb-tabs__close) {
  display: none;
}

/* Without its name, which is in the tooltip and in the list of all tabs. */
.wb-pane-tabs :deep(.wb-tabs__tab-wrap[data-bare] .wb-tabs__label) {
  clip-path: inset(50%);
  overflow: hidden;
  position: absolute;
  width: 1px;
}

.wb-pane-tabs :deep(.wb-tabs__tab-wrap[data-bare] .wb-tabs__tab) {
  justify-content: center;
  padding: 0 8px;
}

.wb-pane-tabs[data-tight] :deep(.wb-tabs__close) {
  display: none;
}

.wb-pane-tabs[data-tight] :deep(.wb-tabs__tab.is-active) {
  padding-right: 10px;
}

/* The tools ask this row, not the panel, how much room they have. */
.wb-pane-tools {
  align-items: center;
  box-sizing: border-box;
  container: wb-tools/inline-size;
  display: flex;
  gap: 2px;
  grid-area: tools;
  height: 40px;
  min-width: 0;
}

.has-tools-row > .wb-pane-tools {
  border-top: 1px solid var(--wb-border);
  margin: 0 calc(-8px - var(--wb-bar-end,0px)) 0 -8px;
  padding: 0 8px;
}

.is-top > .wb-pane-tools {
  border-top: 0;
}

.wb-pane-tools > :deep([data-pane-tools-of]) {
  flex: 1 1 auto;
  min-width: 0;
}

.wb-tabbar:not(.has-tools-row) > .wb-pane-tools:has([data-pane-tools-of]):before {
  background: var(--wb-border);
  content: "";
  flex: none;
  height: 20px;
  margin-right: 6px;
  width: 1px;
}

.wb-pane-actions {
  align-items: center;
  display: flex;
  gap: 2px;
  grid-area: actions;
}

.wb-pane-arrange {
  display: inline-flex;
}

.wb-pane-arrange :deep(.wb-panel-menu-trigger) {
  height: var(--wb-h-md);
  width: var(--wb-h-md);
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
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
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

html.lite .wb-pane-icon {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-pane-icon {
    transition: none !important;
  }
}
</style>
