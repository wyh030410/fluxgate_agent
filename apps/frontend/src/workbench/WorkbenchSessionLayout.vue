<script lang="ts">
import { GlobeIcon, TerminalIcon } from "lucide-vue-next";
import { computed, h, inject, nextTick, onBeforeUnmount, onBeforeUpdate, onMounted, reactive, ref, shallowReactive, shallowRef, unref, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_kK } from "@/shared/lib/dialogStack.js";
import { windowButtonsWidth } from "@/shared/lib/windowButtons.js";
import { topbarOpenId } from "@/ui/topbar-slot/lib/topbarPanels.js";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbSheet from "@/ui/combobox/WbSheet.vue";
import { const_Ko } from "@/workbench/lib/newSessionDraft.js";
import { COLUMN_MIN, LAST_EXTRA, MAX_COLUMNS, MAX_ROWS, MINIMIZABLE, ROW_MIN, closePanel, fit, locate, minimizePanel, movePanel, noPanes, openPanel, place, rects, resizeShares, settle, shownIn, stepTarget, takeSizes, visible } from "@/workbench/lib/paneGroups.js";
import { readPaneStatus } from "@/workbench/lib/paneStatus.js";
import { paneOffer } from "@/workbench/lib/paneTabs.js";
import { takeTopRow } from "@/workbench/lib/topRow.js";
import { usePaneTabDrag } from "@/workbench/lib/usePaneTabDrag.js";
import PaneCard from "@/workbench/PaneCard.vue";
import PaneDropZone from "@/workbench/PaneDropZone.vue";
import PaneGrip from "@/workbench/PaneGrip.vue";
import PaneTabBar from "@/workbench/PaneTabBar.vue";
import PanelsOpenButton from "@/workbench/PanelsOpenButton.vue";
import { loadPanes, savePanes } from "@/workbench/lib/paneLayoutStore.js";
import { BAR_ROW, CHAT_MIN, GUTTER, RAIL, TITLE_ROW, TOP_BAR, barRows, drawerWidth, insetOf, isNarrow, isTight, loadPaneWidth, needOf, paneMin, paneWidth, paneWidthKey, railFits, topRowNeeds, widthClass } from "@/workbench/lib/paneRoom.js";
import { offerNoticeDock, reserveToastPlace } from "@/workbench/lib/toastPlace.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";
import PixelPanelIcon from "@/workbench/PixelPanelIcon.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WorkbenchPanelToolbar from "@/workbench/WorkbenchPanelToolbar.vue";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";
import WorkbenchDetailsRail from "@/workbench/WorkbenchDetailsRail.vue";

function fn_yo() {
  return {
    ...noPanes(),
    panelsVisible: false,
    detailsVisible: true,
    // Panels take the place of the details, until the user asks for both.
    detailsBeside: false,
    asideVisible: true,
    drawer: null
  };
}
function fn_panelsToggle(arg, arg2, arg3) {
  switch (arg2.type) {
    case 'open':
      return arg3.includes(arg2.panel) ? {
        ...openPanel(arg, arg2.panel),
        detailsBeside: arg.detailsBeside && arg.panelsVisible,
        panelsVisible: true,
        drawer: 'panels'
      } : arg;
    case 'close':
    case 'minimize':
      {
        const next = (arg2.type === 'close' ? closePanel : minimizePanel)(arg, arg2.panel, arg3),
          left = next.opened.some(panel => arg3.includes(panel) && !next.minimized.includes(panel));
        return {
          ...next,
          panelsVisible: left && arg.panelsVisible,
          drawer: left ? arg.drawer : null
        };
      }
    case 'arrange':
      return {
        ...arg2.layout
      };
    case 'panels.toggle':
      return {
        // There would be nothing to see with minimised panels only: the last one comes back.
        ...(!arg.panelsVisible && !arg.active && arg.minimized.length ? openPanel(arg, arg.minimized.at(-1)) : arg),
        detailsBeside: false,
        panelsVisible: !arg.panelsVisible,
        drawer: arg.panelsVisible ? null : 'panels'
      };
    case 'details.toggle':
      return {
        ...arg,
        // Closing the drawer says nothing about the details beside the conversation.
        detailsVisible: arg2.narrow || !arg2.currentlyVisible,
        detailsBeside: !arg2.narrow && !arg2.currentlyVisible,
        // Where there is no room for both, the details asked for take the turn of the panels.
        panelsVisible: arg.panelsVisible && (arg2.currentlyVisible || !arg2.instead),
        drawer: arg2.currentlyVisible ? null : 'details'
      };
    case 'aside.toggle':
      {
        const asideVisible = !arg2.currentlyVisible;
        return {
          ...arg,
          asideVisible,
          drawer: asideVisible ? null : arg.drawer
        };
      }
    case 'drawer.dismiss':
      return {
        ...arg,
        drawer: null
      };
    case 'resize':
      return {
        ...arg,
        drawer: null
      };
  }
}
const const_xt = {
  centerMin: CHAT_MIN,
  rail: RAIL,
  asideMax: 1200,
  aside: 440,
  asideMin: 300,
  asideDefault: 440,
  asideCenterMin: 360
};
const const_ow = 0.6;
const fluxgateAgentWorkbenchAsideWidthKey = 'fluxgate-agent:workbench-aside-width';
const const_Fl = {
  asideFloat: 660
};
function fn_Wr(arg) {
  return arg > 0 && arg < const_Fl.asideFloat;
}
function fn_lw(arg, arg2, arg3, arg4 = false, arg5 = const_xt.asideDefault) {
  const aside = arg4 && arg.asideVisible,
    asideFloating = arg4 && fn_Wr(arg2),
    narrow = isNarrow(arg2, arg.panelsVisible && !aside),
    panelsVisible = arg.panelsVisible && (!narrow || arg.drawer === 'panels');
  let details = arg3 && arg.detailsVisible && (!narrow || arg.drawer === 'details');
  // How many columns of panels could stand there without the details.
  const taken = aside && !asideFloating ? fn_Qo(arg5, arg2, panelsVisible ? needOf(1) : 0) : 0,
    columns = panelsVisible ? Math.max(1, Math.min(arg.grid.length, MAX_COLUMNS, Math.floor((arg2 - CHAT_MIN - taken) / COLUMN_MIN))) : 0,
    detailsFit = narrow || railFits(arg2, columns, taken);
  details &&= detailsFit && (narrow || !panelsVisible || !!arg.detailsBeside);
  return {
    narrow,
    detailsFit,
    details,
    panels: panelsVisible,
    aside,
    asideFloating
  };
}
function fn_Hr(arg, arg2 = 0) {
  const {
    asideMin,
    asideCenterMin,
    asideMax
  } = const_xt;
  if (!(arg > 0)) return {
    min: asideMin,
    max: asideMax
  };
  if (fn_Wr(arg)) {
    const value = Math.max(200, arg - 24),
      min = Math.min(asideMin, value);
    return {
      min,
      max: Math.max(min, Math.min(asideMax, value))
    };
  }
  const max = Math.max(asideMin, Math.min(Math.floor(arg * const_ow), arg - arg2 - asideCenterMin));
  return {
    min: asideMin,
    max
  };
}
function fn_Qo(arg, arg2, arg3 = 0) {
  const {
      asideDefault
    } = const_xt,
    {
      min,
      max
    } = fn_Hr(arg2, arg3),
    value = Number.isFinite(arg) ? arg : asideDefault;
  return Math.round(Math.min(max, Math.max(min, value)));
}
function fn_dw(arg) {
  const value = arg == null || arg === '' ? Number.NaN : Number(arg);
  return Number.isFinite(value) ? Math.round(Math.max(const_xt.asideMin, value)) : const_xt.asideDefault;
}
function fn_qk(arg, arg2) {
  return [...arg.filter(item => item !== arg2), arg2];
}
function fn_Wk(arg, arg2, arg3, arg4 = null) {
  const list = [],
    list2 = [];
  for (const item of arg) {
    if (item !== arg2) {
      if (arg4 && !arg4.has(item)) {
        list.push(item);
      } else {
        list2.push(item);
      }
    }
  }
  const value = Math.max(0, Math.max(1, arg3) - 1);
  return [...list, ...list2.slice(0, Math.max(0, list2.length - value))];
}
const fn_Ca = (arg, arg2) => `${arg}\0${arg2}`;
function fn_Hk() {
  const state2 = reactive({}),
    map2 = new Map();
  return {
    owner: (arg, arg2) => state2[fn_Ca(arg, arg2)] ?? null,
    claim(arg, arg2, arg3) {
      const value = fn_Ca(arg2, arg3),
        value2 = state2[value];
      return value2 && value2 !== arg && map2.has(value2) ? false : (state2[value] = arg, true);
    },
    async take(arg, arg2, arg3) {
      const value = fn_Ca(arg2, arg3),
        value2 = state2[value];
      if (!value2 || value2 === arg || !map2.has(value2)) return state2[value] = arg, true;
      const value3 = map2.get(value2);
      return value3.guard && !(await value3.guard(arg2, [arg3], 'moved')) ? false : state2[value] !== value2 ? state2[value] === arg : (state2[value] = arg, value3.onLost?.(arg2, arg3), true);
    },
    release(arg, arg2, arg3) {
      const value = `${arg2}\0`;
      for (const item of Object.keys(state2)) {
        if (state2[item] === arg && (arg3 ? item === fn_Ca(arg2, arg3) : item.startsWith(value))) {
          delete state2[item];
        }
      }
    },
    registerHost(arg, arg2) {
      return map2.set(arg, arg2), () => {
        map2.delete(arg);
        for (const item of Object.keys(state2)) {
          if (state2[item] === arg) {
            delete state2[item];
          }
        }
      };
    }
  };
}
const const_Kk2 = Symbol('workbench-panel-ownership');
const const_Gk2 = fn_Hk();
</script>

<script setup lang="ts">
const props = defineProps({
  session: {},
  changes: {},
  availablePanels: {
    default: () => [...const_Ko]
  },
  loading: {
    type: Boolean
  },
  toolbarTarget: {},
  showToolbar: {
    type: Boolean,
    default: true
  },
  maxCachedSessions: {
    default: 4
  },
  retainSessionIds: {
    default: null
  },
  canRelease: {
    type: [Function, null],
    default: null
  },
  diffBadge: {
    default: null
  },
  asideWidth: {
    default: const_xt.aside
  },
  asideLabel: {},
  environmentName: {
    default: null
  }
});
const emit = defineEmits(['layoutChange', 'openContext', 'openPath', 'openMemory', 'initMemory', 'memory', 'release']);
const {
  t
} = useI18n();
const slots = useSlots();
const root = shallowRef();
const workspaceEl = shallowRef(null);
const sheetBodyEl = shallowRef(null);
const composer = shallowRef();
const dock = shallowRef();
const dockHeight = ref(0);
// While the page is still loading (a pending Suspense) Vue puts off what a Teleport shows, and loses track of it when it
// changes meanwhile: a restored session with several panels then broke. So they come once this is on the page.
const mounted = ref(false);
// Where the tools of the open panel of each group go, by the place of the group.
const toolsEls = shallowReactive({});
const state2 = ref(0);
const height = ref(80);
// The height of the space the panels are in.
const workspaceHeight = ref(0);
const state3 = reactive({});
const state4 = reactive({});
const value = shallowReactive({});
const state5 = ref([]);
const hostId = `wb-layout-${Math.random().toString(36).slice(2, 10)}`;
const value2 = inject(const_Kk2, const_Gk2);
// Panels of an earlier run, until the user opens them himself.
const restored = reactive({});
const computedValue = computed(() => {
  const layout = state3[props.session.id] ?? fn_yo(),
    seen = visible(layout, available.value);
  return {
    ...seen,
    panelsVisible: layout.panelsVisible && (seen.opened.length > 0 || !layout.opened.length)
  };
});
const detailsEnabled = computed(() => props.session.transcript.some(item => item.type === 'user'));
const state6 = ref(!!slots.aside);
onBeforeUpdate(() => {
  state6.value = !!slots.aside;
});
const computedValue2 = computed(() => fn_lw(computedValue.value, state2.value, detailsEnabled.value, state6.value, widthRef2.value ?? props.asideWidth));
const available = computed(() => props.availablePanels.filter(availablePanel => const_Ko.includes(availablePanel) && !!slots[availablePanel]));
const fn = (arg, arg2) => value2.owner(arg, arg2) === hostId;
// The panels reach up into the top row of the window: their tabs stand there, beside the title of the session. Not in a
// drawer, in two sessions side by side, below a banner, or where their last column is too narrow for the window's buttons.
const topFree = ref(false);
const paired = ref(false);
const inTopRow = computed(() => topFree.value && computedValue2.value.panels && !computedValue2.value.narrow && ariaValuenow2.value >= topRowNeeds(columns.value));
// The room for groups: what there is now, and what there would be without the details.
const areaHeight = computed(() => Math.max(0, workspaceHeight.value - (computedValue2.value.narrow ? height.value : 0)));
// A notice above the message box makes the panels of a drawer a little lower; it does not put them together.
const rows = computed(() => workspaceHeight.value ? Math.max(1, Math.min(MAX_ROWS, Math.floor((areaHeight.value + (computedValue2.value.narrow ? dockHeight.value : 0)) / ROW_MIN))) : MAX_ROWS);
const columnsIn = width2 => computedValue2.value.narrow ? 1 : Math.max(1, Math.min(MAX_COLUMNS, Math.floor(width2 / COLUMN_MIN)));
const room = computed(() => ({
  columns: columnsIn(widest(computedValue4.value ? ariaValuenow.value : 0)),
  rows: rows.value
}));
// Sizes chosen while the arrangement is folded hold only as long as it is.
const foldedSizes = shallowRef(null);
const folded = computed(() => fit(computedValue.value.grid, columnsIn(ariaValuemaxAll.value), rows.value));
const signature = grid2 => grid2.map(column => column.groups.map(group => group.panels.join()).join('|')).join('/');
const grid = computed(() => foldedSizes.value && folded.value !== computedValue.value.grid && signature(foldedSizes.value) === signature(folded.value) ? foldedSizes.value : folded.value);
const columns = computed(() => Math.max(1, grid.value.length));
const groups = computed(() => rects(grid.value, computedValue2.value.narrow ? 0 : ariaValuenow2.value, areaHeight.value + (inTopRow.value ? TITLE_ROW : 0)).map(group => ({
  ...group,
  key: `${group.c}:${group.r}`,
  shown: shownIn(group, computedValue.value.recent)
})));
const groupOf = panel => groups.value.find(group => group.panels.includes(panel));
const isShown = panel => groupOf(panel)?.shown === panel;
// The groups whose open panel has tools for the bar.
const filled = shallowReactive({});
const cardWidth = ({ left, width: share }) => {
  const { l, r } = insetOf({ left, top: 0, width: share, height: 1 }, computedValue2.value.narrow);
  return share * (computedValue2.value.narrow ? drawerWidth(state2.value) : ariaValuenow2.value) - l - r;
};
const hides = group => group.r === 0 && group.c === columns.value - 1;
const atTop = group => inTopRow.value && group.r === 0;
/** The buttons of a bar: "+", arrange, enlarge, hide. */
const buttonsOf = group => 1 + (group.r === 0 ? 1 : 0) + (hides(group) ? wide.value === null ? 1 : 2 : 0);
/** Room at the end of the last bar: for the buttons of the window, or for the one that closes a session beside another. */
const reserveOf = group => !hides(group) || computedValue2.value.narrow ? 0 : atTop(group) ? windowButtonsWidth.value : paired.value ? 36 : 0;
const tightAt = group => group.r === 0 && isTight(cardWidth(group) - reserveOf(group), buttonsOf(group));
/** In the top row are only tabs; the tools of the open one stand below it, as the address of a web page does. */
const rowsOf = group => filled[group.key] ? atTop(group) ? 2 : barRows(group.shown, cardWidth(group) - reserveOf(group), tabsOf(group).length, buttonsOf(group)) : 1;
const barOf = group => atTop(group) ? TOP_BAR + BAR_ROW * (rowsOf(group) - 1) : BAR_ROW * rowsOf(group);
const percent = share => `${(share * 100).toFixed(4)}%`;
/** The place of a card, of its bar or of the panel in it. */
const boxOf = (share, part) => {
  const { l, r, t: t2, b } = insetOf(share, computedValue2.value.narrow), bar = part === 'body' ? barOf(share) : 0;
  return {
    left: `calc(${percent(share.left)} + ${l}px)`,
    width: `calc(${percent(share.width)} - ${l + r}px)`,
    top: `calc(${percent(share.top)} + ${t2 + bar}px)`,
    ...(part === 'bar' ? {} : { height: `calc(${percent(share.height)} - ${t2 + b + bar}px)` })
  };
};
// Panels another window of the app shows.
const elsewhere = computed(() => computedValue.value.opened.filter(panel => isShown(panel) && !fn(props.session.id, panel)));
const open = computed(() => computedValue2.value.narrow && (computedValue2.value.panels || computedValue2.value.details));
function fn2(arg, arg2) {
  try {
    const value9 = globalThis.localStorage?.getItem(arg);
    return value9 == null || value9 === '' ? null : arg2(value9);
  } catch {
    return null;
  }
}
function fn3(arg, arg2) {
  try {
    globalThis.localStorage?.setItem(arg, String(Math.round(arg2)));
  } catch {}
}
function fn4(arg) {
  try {
    globalThis.localStorage?.removeItem(arg);
  } catch {}
}
// The width is remembered for each number of columns.
const widths = reactive(Array.from({ length: MAX_COLUMNS + 1 }, (_, count) => count ? loadPaneWidth(count) : null));
// As wide as the window allows until the user goes back; the width he chose is kept.
const enlarged = ref(false);
const widthRef = computed({
  get: () => enlarged.value ? Infinity : widths[columns.value],
  set: value9 => {
    enlarged.value = value9 === Infinity;
    if (!enlarged.value) widths[columns.value] = value9;
  }
});
const widthRef2 = ref(fn2(fluxgateAgentWorkbenchAsideWidthKey, fn_dw));
const target = ref(null);
// What a line can do is told while the pointer rests on it, never while it is dragged.
const hint = ref(null);
function setHint(key, open) {
  if (open && !target.value) hint.value = key;
  else if (hint.value === key) hint.value = null;
}
watch(target, now => {
  if (now) hint.value = null;
});
const resizing = computed(() => target.value !== null);
const floating = computed(() => computedValue2.value.aside && computedValue2.value.asideFloating);
const computedValue4 = computed(() => computedValue2.value.aside && !computedValue2.value.asideFloating);
const widest = taken => state2.value - taken - computedValue7.value;
const computedValue5 = computed(() => computedValue2.value.panels && !computedValue2.value.narrow ? needOf(1) : 0);
const computedValue6 = computed(() => fn_Hr(state2.value, computedValue5.value));
const ariaValuenow = computed(() => fn_Qo(widthRef2.value ?? props.asideWidth, state2.value, computedValue5.value));
const ariaValuemin = computed(() => computedValue6.value.min);
const ariaValuemax = computed(() => computedValue6.value.max);
const computedValue7 = computed(() => computedValue4.value ? const_xt.asideCenterMin : const_xt.centerMin);
const computedValue8 = computed(() => (computedValue2.value.details && !computedValue2.value.narrow ? const_xt.rail : 0) + (computedValue4.value ? ariaValuenow.value : 0));
const ariaValuenow2 = computed(() => computedValue2.value.narrow ? drawerWidth(state2.value) : paneWidth(widthRef.value, state2.value, columns.value, computedValue8.value, computedValue7.value));
const leastWidth = computed(() => paneMin(columns.value, ariaValuemax2.value));
const ariaValuemax2 = computed(() => paneWidth(Infinity, state2.value, columns.value, computedValue8.value, computedValue7.value));
/** What the button for the width does now: false enlarges, true goes back, null is no button where it would change nothing. */
const wide = computed(() => {
  if (computedValue2.value.narrow) return null;
  const now = ariaValuenow2.value, most = ariaValuemax2.value,
    widthFor = chosen => paneWidth(chosen, state2.value, columns.value, computedValue8.value, computedValue7.value),
    worth = pixels => pixels >= 40;
  if (enlarged.value) return worth(now - widthFor(widths[columns.value])) || null;
  return worth(most - now) ? false : worth(now - widthFor(null)) || null;
});
function toggleWide() {
  if (wide.value && !enlarged.value) value3.reset();else enlarged.value = !wide.value;
}
// The widest the panels can get now, for any number of columns.
const ariaValuemaxAll = computed(() => widest(computedValue8.value));
const width = computed(() => computedValue2.value.panels ? `min(${ariaValuenow2.value}px, calc(100% - 24px))` : `min(${const_xt.rail}px, calc(100% - 24px))`);
const description = computed(() => computedValue2.value.panels ? t('workbenchPanels.panels') : t('workbenchPanels.details'));
const panelIcons = {};
const panelIcon = name => panelIcons[name] ??= () => h(PixelPanelIcon, { name });
const pagesOf = panel => paneOffer(props.session.id, panel)?.tabs?.() ?? [];
/** The open tab of a group: its panel, or the open one of the pages in it. */
const currentOf = group => group.shown && pagesOf(group.shown).length ? `${group.shown}:${paneOffer(props.session.id, group.shown).active()}` : group.shown;
/** The web pages are tabs like the other panels. */
const tabsOf = group => group.panels.flatMap(panel => {
  const pages = pagesOf(panel), own = tabOf(panel), current = pages.length ? paneOffer(props.session.id, panel).active() : null;
  return pages.length ? pages.map(page => ({
    ...own,
    id: `${panel}:${page.id}`,
    icon: page.icon,
    label: page.label,
    closeLabel: t('workbench.browser.closeTab'),
    tabAttrs: {
      ...own.tabAttrs,
      ...(page.id === current ? {} : { id: `${own.tabAttrs.id}-${page.id}`, 'data-pane-heading': undefined }),
      'data-page-tab': page.id,
      title: page.title
    }
  })) : [own];
});
const tabOf = dataPanelTab => ({
  id: dataPanelTab,
  icon: panelIcon(dataPanelTab),
  label: t(`workbenchPanels.${dataPanelTab}`),
  closable: true,
  closeLabel: t('workbenchPanels.closePanel', {
    panel: t(`workbenchPanels.${dataPanelTab}`)
  }),
  tabAttrs: {
    id: `wb-tab-${hostId}-${props.session.id}-${dataPanelTab}`,
    'data-panel-tab': dataPanelTab,
    title: [t(`workbenchPanels.${dataPanelTab}`), DIRECTIONS.some(direction => canArrange(dataPanelTab, direction)) ? t('wbArrange.splitHint', { alt: isMac() ? 'Option' : 'Alt' }) : ''].filter(Boolean).join('\n'),
    'data-pane-heading': computedValue.value.active === dataPanelTab ? '' : undefined,
    'aria-controls': `wb-panel-${hostId}-${props.session.id}-${dataPanelTab}`
  }
});
const DIRECTIONS = ['left', 'right', 'up', 'down'];
const paneEl = shallowRef(null);
const moved = (panel, target2) => movePanel(state3[props.session.id] ?? fn_yo(), computedValue.value, grid.value, panel, target2, room.value);
const canArrange = (panel, direction) => !!place(grid.value, panel, stepTarget(grid.value, panel, direction) ?? {}, room.value);
/** What the menu of a panel offers: only what is possible now. */
const entriesOf = (panel, page) => [
  ...(page ? [{ id: `page:${page}`, label: t('workbench.browser.closeTab') }] : []),
  ...DIRECTIONS.filter(direction => canArrange(panel, direction)).map(direction => ({ id: direction, label: t(`wbArrange.move.${direction}`) })),
  ...(MINIMIZABLE.includes(panel) ? [{ id: 'minimize', label: t('wbArrange.minimize') }] : []),
  { id: 'close', label: t('workbenchPanels.closePanel', { panel: t(`workbenchPanels.${panel}`) }) }
];
async function moveTab(panel, target2) {
  const layout = moved(panel, target2);
  if (!layout) return;
  await fn12({
    type: 'arrange',
    layout
  }, false);
  root.value?.querySelector('[data-pane-heading]')?.focus();
}
/** A tab is a panel, or `panel:page`. */
function splitTab(id) {
  const at = id.indexOf(':');
  return at < 0 ? { panel: id } : { panel: id.slice(0, at), page: id.slice(at + 1) };
}
function openTab(id) {
  const { panel, page } = splitTab(id);
  if (page) paneOffer(props.session.id, panel)?.open(page);
  return fn12({
    type: 'open',
    panel
  }, false);
}
/** The panel goes with its last page. */
async function closeTab(id) {
  const { panel, page } = splitTab(id), last = pagesOf(panel).length < 2;
  if (page) await paneOffer(props.session.id, panel)?.close(page);
  if (!page || last) await fn12({
    type: 'close',
    panel
  });
}
// All panels, for "+" and the button that opens them.
const panelEntries = computed(() => available.value.map(id => ({
  id,
  icon: id,
  label: t(`workbenchPanels.${id}`),
  counts: id === 'diff' ? props.diffBadge : null
})));
/** "New terminal", or why there can be none now. */
function newTerminal() {
  const blocked = paneOffer(props.session.id, 'terminal').blocked?.();
  return { id: 'new:terminal', icon: 'terminal', label: [t('workbenchPanels.newTerminal'), blocked].filter(Boolean).join(' · '), disabled: !!blocked };
}
const makes = computed(() => [
  ...(pagesOf('browser').length ? [{ id: 'new:browser', icon: 'browser', label: t('workbenchPanels.newPage') }] : []),
  ...(computedValue.value.opened.includes('terminal') && paneOffer(props.session.id, 'terminal') ? [newTerminal()] : [])
]);
const addEntries = computed(() => [...makes.value, ...(makes.value.length ? [{ id: 'panels', separator: true }] : []), ...panelEntries.value]);
const openEntries = computed(() => [
  ...(computedValue.value.active ? [{ id: 'again', label: t('workbenchPanels.showPanels') }, { id: 'panels', separator: true }] : []),
  ...panelEntries.value
]);
/** "+" of a group opens there what is not open yet. */
async function add(id, group) {
  if (group.shown && computedValue.value.active !== group.shown) await fn12({
    type: 'open',
    panel: group.shown
  }, false);
  if (!id.startsWith('new:')) return handleOpen(id);
  const panel = id.slice(4);
  await fn12({
    type: 'open',
    panel
  }, false);
  paneOffer(props.session.id, panel)?.create();
}
function arrange(id, panel) {
  if (id.startsWith('page:')) return closeTab(`${panel}:${id.slice(5)}`);
  if (DIRECTIONS.includes(id)) return moveTab(panel, stepTarget(grid.value, panel, id));
  return fn12({
    type: id,
    panel
  });
}
const { drag, start: startTabDrag } = usePaneTabDrag({
  groups() {
    const box = paneEl.value.getBoundingClientRect();
    return groups.value.map(group => ({ c: group.c, r: group.r, bar: barOf(group), rect: onScreen(group, box) }));
  },
  target: (panel, target2) => !!place(grid.value, panel, target2, room.value),
  preview(panel, target2) {
    const next = place(grid.value, panel, target2, room.value),
      { c, r } = locate(next, panel);
    return onScreen(rects(next, computedValue2.value.narrow ? 0 : ariaValuenow2.value, areaHeight.value + (inTopRow.value ? TITLE_ROW : 0)).find(group => group.c === c && group.r === r), paneEl.value.getBoundingClientRect());
  },
  drop: moveTab
});
const onScreen = (share, box) => {
  const { l, r, t: t2, b } = insetOf(share, computedValue2.value.narrow);
  return { left: box.left + share.left * box.width + l, top: box.top + share.top * box.height + t2, width: share.width * box.width - l - r, height: share.height * box.height - t2 - b };
};
/** Alt and an arrow on a tab moves it. */
function handleTabKey(event) {
  const direction = event.altKey && { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[event.key],
    panel = direction && event.target.closest?.('[data-panel-tab]')?.dataset.panelTab;
  if (!panel) {
    // The tab of a web page also has the keys of the browser: the next page, load again, the address.
    const page = event.target.closest?.('[data-page-tab]');
    if (page) paneOffer(props.session.id, page.dataset.panelTab)?.key?.(event);
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  moveTab(panel, stepTarget(grid.value, panel, direction));
}
/** With several groups the one in use is the one that closes, or is left, with the shortcuts. */
function usePanel(panel) {
  if (groups.value.length > 1 && computedValue.value.active !== panel && isShown(panel)) {
    fn12({
      type: 'open',
      panel
    }, false);
  }
}
const insetLine = group => {
  const { l, r } = insetOf(group, computedValue2.value.narrow);
  return { left: `calc(${percent(group.left)} + ${l}px)`, width: `calc(${percent(group.width)} - ${l + r}px)` };
};
// The lines between groups: { c } between two columns, { c, r } between two groups of a column.
const dividers = computed(() => groups.value.flatMap(group => [
  ...(group.r === 0 && group.c + 1 < grid.value.length ? [{ key: `c${group.c}`, c: group.c, at: group.left + group.width, style: { left: percent(group.left + group.width), top: 0, height: '100%' } }] : []),
  ...(group.r + 1 < grid.value[group.c].groups.length ? [{ key: `r${group.key}`, c: group.c, r: group.r, at: group.top + group.height, style: { ...insetLine(group), top: percent(group.top + group.height) } }] : [])
]));
const sharesAt = ({ c, r }) => groups.value.filter(group => r === undefined ? group.r === 0 : group.c === c).map(group => r === undefined ? group.width : group.height);
const lengthAt = ({ r }) => Math.max(1, r === undefined ? paneEl.value.clientWidth : paneEl.value.clientHeight);
/** Of the two parts beside a line, the share of the first in percent. */
function dividerValue(line) {
  const shares = sharesAt(line), i = line.r ?? line.c;
  return Math.round(shares[i] / (shares[i] + shares[i + 1]) * 100);
}
let dividerDrag = null;
function setSizes({ c, r }, shares) {
  const next = grid.value.map((column, i) => r === undefined ? { ...column, w: shares[i] } : i !== c ? column : { ...column, groups: column.groups.map((group, j) => ({ ...group, h: shares[j] })) }),
    layout = state3[props.session.id];
  if (folded.value !== computedValue.value.grid) foldedSizes.value = next;else state3[props.session.id] = { ...layout, grid: takeSizes(layout.grid, next) };
}
function resized(line, shares, pixels) {
  const least = line.r === undefined ? COLUMN_MIN : ROW_MIN, last = line.c + 2 === columns.value && ariaValuenow2.value >= topRowNeeds(columns.value);
  return resizeShares(shares, line.r ?? line.c, pixels / lengthAt(line), least / lengthAt(line), (least + (line.r === undefined && last ? LAST_EXTRA : 0)) / lengthAt(line));
}
const saveSizes = () => savePanes(props.session.id, {
  grid: state3[props.session.id].grid
});
function startDivider(event, line) {
  if (event.button !== 0) return;
  event.preventDefault();
  dividerDrag = { pointerId: event.pointerId, line, from: line.r === undefined ? event.clientX : event.clientY, shares: sharesAt(line) };
  target.value = line.key;
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function moveDivider(event) {
  if (dividerDrag?.pointerId !== event.pointerId) return;
  // The button was let go where nobody told us.
  if (event.buttons === 0) return endDivider(event);
  const { line, from, shares } = dividerDrag;
  setSizes(line, resized(line, shares, (line.r === undefined ? event.clientX : event.clientY) - from));
}
function endDivider(event) {
  if (dividerDrag?.pointerId !== event.pointerId) return;
  dividerDrag = null;
  target.value = null;
  saveSizes();
}
function keyDivider(event, line) {
  const step = event.shiftKey ? 64 : 16, all = lengthAt(line),
    change = { [line.r === undefined ? 'ArrowLeft' : 'ArrowUp']: -step, [line.r === undefined ? 'ArrowRight' : 'ArrowDown']: step, Home: -all, End: all }[event.key];
  if (change === undefined) return;
  event.preventDefault();
  setSizes(line, resized(line, sharesAt(line), change));
  saveSizes();
}
function evenDivider(line) {
  const shares = sharesAt(line), i = line.r ?? line.c, half = (shares[i] + shares[i + 1]) / 2;
  setSizes(line, shares.map((share, at) => at === i || at === i + 1 ? half : share));
  saveSizes();
}
function fn5(arg) {
  let value9 = null;
  function finish(arg2) {
    if (!(!value9 || arg2.pointerId !== value9.pointerId)) {
      try {
        arg2.currentTarget?.releasePointerCapture?.(arg2.pointerId);
      } catch {}
      const { moved: dragged } = value9;
      value9 = null;
      target.value = null;
      // A click alone chooses no width.
      if (!dragged) return;
      arg.widthRef.value = arg.shown();
      fn3(arg.key(), arg.widthRef.value);
    }
  }
  return {
    start(arg2) {
      if (!(arg2.button !== 0 || arg.disabled())) {
        arg2.preventDefault();
        value9 = {
          pointerId: arg2.pointerId,
          startX: arg2.clientX,
          startWidth: arg.shown(),
          stored: arg.widthRef.value
        };
        target.value = arg.target;
        try {
          arg2.currentTarget?.setPointerCapture?.(arg2.pointerId);
        } catch {}
      }
    },
    move(arg2) {
      if (!value9 || arg2.pointerId !== value9.pointerId) return;
      // The button was let go where nobody told us.
      if (arg2.buttons === 0) return finish(arg2);
      if (!value9.moved && arg2.clientX === value9.startX) return;
      value9.moved = true;
      arg.widthRef.value = arg.clamp(value9.startWidth + (value9.startX - arg2.clientX));
    },
    end: finish,
    cancel(arg2) {
      !value9 || arg2.pointerId !== value9.pointerId || (arg.widthRef.value = value9.stored, value9 = null, target.value = null);
    },
    key(arg2) {
      const value10 = arg2.shiftKey ? 64 : 16;
      let value11 = null;
      if (arg2.key === 'ArrowLeft') {
        value11 = arg.shown() + value10;
      } else {
        if (arg2.key === 'ArrowRight') {
          value11 = arg.shown() - value10;
        } else {
          if (arg2.key === 'Home') {
            value11 = arg.min();
          } else {
            if (arg2.key === 'End') {
              value11 = arg.max();
            }
          }
        }
      }
      if (value11 != null) {
        arg2.preventDefault();
        arg.widthRef.value = arg.clamp(value11);
        fn3(arg.key(), arg.widthRef.value);
      }
    },
    reset() {
      arg.widthRef.value = null;
      fn4(arg.key());
    }
  };
}
const value3 = fn5({
  target: 'panel',
  key: () => paneWidthKey(columns.value),
  widthRef,
  shown: () => ariaValuenow2.value,
  min: () => leastWidth.value,
  max: () => ariaValuemax2.value,
  clamp: arg => paneWidth(arg, state2.value, columns.value, computedValue8.value, computedValue7.value),
  disabled: () => computedValue2.value.narrow
});
const value4 = fn5({
  target: 'aside',
  key: () => fluxgateAgentWorkbenchAsideWidthKey,
  widthRef: widthRef2,
  shown: () => ariaValuenow.value,
  min: () => ariaValuemin.value,
  max: () => ariaValuemax.value,
  clamp: arg => fn_Qo(arg, state2.value, computedValue5.value),
  disabled: () => false
});
let value5 = null;
let resizeObserver;
let value6 = false;
let value7 = false;
const value8 = value2.registerHost(hostId, {
  guard: (arg, arg2, arg3) => props.canRelease ? props.canRelease(arg, arg2, arg3) : true,
  onLost(sessionId, arg) {
    if (state4[sessionId]?.includes(arg)) {
      state4[sessionId] = state4[sessionId].filter(item => item !== arg);
      emit('release', {
        sessionId,
        panels: [arg],
        reason: 'moved'
      });
    }
  }
});
function fn6(arg, arg2) {
  if (!available.value.includes(arg2) || !value2.claim(hostId, arg, arg2)) return;
  const value9 = state4[arg] ?? (state4[arg] = []);
  if (!value9.includes(arg2)) {
    value9.push(arg2);
  }
}
async function fn7(sessionId, reason) {
  const panels = [...(state4[sessionId] ?? [])];
  return panels.length && props.canRelease && !(await props.canRelease(sessionId, panels, reason)) ? false : (delete state4[sessionId], sessionId !== props.session.id && delete value[sessionId], reason === 'removed' && delete state3[sessionId], state5.value = state5.value.filter(item => item !== sessionId), value2.release(hostId, sessionId), panels.length && emit('release', {
    sessionId,
    panels,
    reason
  }), true);
}
async function fn8() {
  if (value6) {
    value7 = true;
    return;
  }
  value6 = true;
  try {
    do {
      value7 = false;
      const value9 = props.retainSessionIds ? new Set(props.retainSessionIds) : null;
      for (const item of fn_Wk(state5.value, props.session.id, props.maxCachedSessions, value9)) {
        await fn7(item, value9 && !value9.has(item) ? 'removed' : 'evicted');
      }
    } while (value7);
  } finally {
    value6 = false;
  }
}
watch(() => props.session.id, arg => {
  if (!state3[arg]) {
    const saved = loadPanes(arg),
      layout = saved && settle({
        ...fn_yo(),
        ...saved,
        detailsVisible: saved.details !== false,
        detailsBeside: saved.beside === true
      });
    state3[arg] = layout ? { ...layout, panelsVisible: saved.panelsVisible && !!layout.active } : fn_yo();
    restored[arg] = saved?.opened ?? [];
  }
  state4[arg] ??= [];
  for (const item of state3[arg].opened) {
    fn6(arg, item);
  }
  state5.value = fn_qk(state5.value, arg);
  fn8();
}, {
  immediate: true
});
watch(available, () => {
  for (const panel of state3[props.session.id]?.opened ?? []) {
    fn6(props.session.id, panel);
  }
});
watch(() => props.session, arg => {
  value[arg.id] = arg;
}, {
  immediate: true
});
watch(() => [props.retainSessionIds, props.maxCachedSessions], () => {
  fn8();
}, {
  deep: true
});
function fn9(value9) {
  if (!(value9 > 0)) return;
  const value10 = widthClass(state2.value);
  state2.value = value9;
  const value11 = widthClass(value9);
  if (value10 !== value11) for (const item of Object.keys(state3)) {
    state3[item] = fn_panelsToggle(state3[item], {
      type: 'resize'
    }, available.value);
  }
}
function fn10() {
  height.value = composer.value?.getBoundingClientRect().height || 80;
  dockHeight.value = dock.value?.offsetHeight ? dock.value.offsetHeight + 6 : 0;
}
/** Whether the row above the panels is that of the window. */
function lookUp() {
  const box = workspaceEl.value?.getBoundingClientRect();
  paired.value = !!workspaceEl.value?.closest('.paired');
  topFree.value = !!box?.width && Math.abs(box.top - TITLE_ROW) < 1.5 && Math.abs(box.right - window.innerWidth) < 1.5 && !paired.value;
}
function fn11() {
  lookUp();
  workspaceHeight.value = workspaceEl.value?.clientHeight ?? 0;
  fn9(root.value?.getBoundingClientRect().width ?? 0);
  fn10();
}
onMounted(() => {
  mounted.value = true;
  fn11();
  if (typeof ResizeObserver == 'function') {
    resizeObserver = new ResizeObserver(arg => {
      lookUp();
      for (const item of arg) {
        if (item.target === root.value) {
          fn9(item.contentRect.width);
        } else if (item.target === workspaceEl.value) {
          workspaceHeight.value = item.contentRect.height;
        } else {
          if (item.target === composer.value) {
            fn10();
          }
        }
      }
    });
    if (root.value) {
      resizeObserver.observe(root.value);
    }
    if (workspaceEl.value) {
      resizeObserver.observe(workspaceEl.value);
    }
    if (composer.value) {
      resizeObserver.observe(composer.value);
    }
  } else {
    window.addEventListener('resize', fn11);
  }
});
watch(() => inTopRow.value ? ariaValuenow2.value : null, width2 => takeTopRow(hostId, width2), {
  immediate: true
});
// Notices keep away from the panels.
watch(() => computedValue2.value.panels && !computedValue2.value.narrow ? [ariaValuenow2.value + computedValue8.value, height.value, state2.value] : null, room2 => {
  const right = root.value?.getBoundingClientRect().right;
  reserveToastPlace(hostId, room2 && right > 0 ? { right: window.innerWidth - right + room2[0], bottom: room2[1], width: room2[2] - room2[0] } : null);
}, {
  flush: 'post'
});
// In a session they are a line above the message box: a card in the corner lay over the stop button in smaller windows.
watch(() => floating.value ? null : dock.value, el => offerNoticeDock(hostId, el), {
  flush: 'post'
});
onBeforeUnmount(() => {
  takeTopRow(hostId, null);
  reserveToastPlace(hostId, null);
  offerNoticeDock(hostId, null);
  resizeObserver?.disconnect();
  window.removeEventListener('resize', fn11);
  value8();
});
async function fn12(arg, arg2 = true) {
  const sessionId = props.session.id,
    activeElement = document.activeElement,
    fromCard = !!activeElement?.closest('[data-pane-card]');
  if (!activeElement?.closest('.wb-pane') && (!activeElement?.closest('.wb-rail') || arg.type === 'open') && !activeElement?.closest('[data-pane-card]') && (value5 = activeElement), arg.type === 'close') {
    const value11 = state4[sessionId]?.includes(arg.panel) ?? false;
    if (value11 && props.canRelease && !(await props.canRelease(sessionId, [arg.panel], 'closed'))) return;
    if (value11) {
      state4[sessionId] = state4[sessionId].filter(item => item !== arg.panel);
      value2.release(hostId, sessionId, arg.panel);
      emit('release', {
        sessionId,
        panels: [arg.panel],
        reason: 'closed'
      });
    }
  }
  const value9 = state3[sessionId] ?? fn_yo();
  state3[sessionId] = fn_panelsToggle(value9, arg, available.value);
  if (arg.type === 'open') {
    fn6(sessionId, arg.panel);
    restored[sessionId] = restored[sessionId]?.filter(panel => panel !== arg.panel);
  }
  const value10 = state3[sessionId];
  savePanes(sessionId, {
    opened: value10.opened,
    active: value10.active,
    panelsVisible: value10.panelsVisible,
    grid: value10.grid,
    recent: value10.recent,
    minimized: value10.minimized,
    details: value10.detailsVisible,
    beside: value10.detailsBeside
  });
  emit('layoutChange', {
    sessionId,
    layout: {
      ...value10,
      opened: value10.opened.filter(panel => !value10.minimized.includes(panel))
    }
  });
  await nextTick();
  !(!arg2 || sessionId !== props.session.id) && (arg.type === 'open' || arg.type === 'panels.toggle' && computedValue2.value.panels ? root.value?.querySelector('[data-pane-heading]')?.focus() : arg.type === 'details.toggle' && computedValue2.value.details ? root.value?.querySelector('[data-details-heading]')?.focus() : arg.type === 'close' && (fromCard || !value5?.isConnected) ? (fromCard && root.value?.querySelector('[data-pane-card] button') || root.value?.querySelector('[data-testid="workbench-composer-input"]'))?.focus() : value5?.isConnected ? value5.focus() : arg.type === 'minimize' ? root.value?.querySelector(`[data-pane-card="${arg.panel}"] button`)?.focus() : (arg.type === 'panels.toggle' || arg.type === 'drawer.dismiss') && document.querySelector('[data-panels-open] button')?.focus());
}
async function handleClick(active) {
  const id = props.session.id;
  if (await value2.take(hostId, id, active)) {
    fn6(id, active);
  }
}
function handleOpen(panel) {
  fn12({
    type: 'open',
    panel
  });
}
/** For something Claude shows: beside the conversation, never over it, and the cursor stays where it is. What the user minimised stays small. */
function revealPanel(panel) {
  if (!computedValue2.value.narrow && !minimized.value.includes(panel)) {
    fn12({
      type: 'open',
      panel
    }, false);
  }
}
function toggleDetails() {
  fn12({
    type: 'details.toggle',
    currentlyVisible: computedValue2.value.details,
    narrow: computedValue2.value.narrow,
    instead: !computedValue2.value.narrow && !computedValue2.value.detailsFit
  });
}
function togglePanels() {
  fn12({
    type: 'panels.toggle'
  });
}
function toggleAside() {
  fn12({
    type: 'aside.toggle',
    currentlyVisible: computedValue2.value.aside
  }, false);
}
function showAside() {
  if (state6.value && !computedValue2.value.aside) {
    toggleAside();
  }
}
function fn13() {
  fn12({
    type: 'drawer.dismiss'
  });
}
async function closeActivePanel() {
  const active = computedValue.value.active;
  return !active || !computedValue.value.opened.includes(active) ? false : (await fn12({
    type: 'close',
    panel: active
  }), !computedValue.value.opened.includes(active));
}
function focusPane(arg) {
  const value9 = arg === 'panels' ? computedValue2.value.panels ? '[data-pane-heading]' : null : computedValue2.value.details ? '[data-details-heading]' : null,
    value10 = value9 ? root.value?.querySelector(value9) : null;
  return value10?.focus(), !!value10;
}
function removeSession(arg) {
  return fn7(arg, 'removed');
}
function handleKeydown(arg) {
  if (arg.key !== 'Escape' || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || fn_kK(arg)) return;
  const target2 = arg.target;
  if (!target2?.closest?.('[role="menu"],[role="listbox"],[role="dialog"],[role="alertdialog"],[aria-modal="true"],.cm-panels,.cm-tooltip')) {
    if (open.value) {
      arg.preventDefault();
      arg.stopPropagation();
      fn13();
      return;
    }
    if (floating.value && target2?.closest?.('[data-layout-aside]')) {
      arg.preventDefault();
      arg.stopPropagation();
      toggleAside();
    }
  }
}
const fn14 = (arg, arg2) => arg === props.session.id && computedValue2.value.panels && isShown(arg2);
const minimized = computed(() => (state3[props.session.id]?.minimized ?? []).filter(panel => available.value.includes(panel)));
const cards = computed(() => minimized.value.map(panel => ({ panel, icon: panel === 'browser' ? GlobeIcon : TerminalIcon, read: () => readPaneStatus(props.session.id, panel) })));
const setTools = (key, el) => {
  if (el) toolsEls[key] = el;else {
    delete toolsEls[key];
    delete filled[key];
  }
};
defineExpose({
  openPanel: handleOpen,
  revealPanel,
  toggleDetails,
  togglePanels,
  toggleAside,
  showAside,
  asideShown: () => computedValue2.value.aside,
  closeActivePanel,
  /** Whether this panel is the one in use, and in sight. */
  inUse: panel => computedValue2.value.panels && computedValue.value.active === panel,
  focusPane,
  removeSession,
  hostId
});
</script>

<template>
  <section
    ref_key="root"
    ref="root"
    class="wb-layout"
    :style="{ '--composer-height': `${height}px`, '--wb-panel-w': `${ariaValuenow2}px`, '--wb-rail-w': `${const_xt.rail}px`, '--wb-aside-w': `${ariaValuenow}px`, '--wb-gutter': `${GUTTER}px` }"
    :data-layout-width="Math.round(state2)"
    @keydown="handleKeydown"
  >
    <Teleport v-if="mounted &amp;&amp; showToolbar" defer="" :to="toolbarTarget || 'body'" :disabled="!toolbarTarget">
      <div class="wb-toolbar-row">
        <WorkbenchPanelToolbar
          :details-visible="computedValue2.details"
          :details-enabled="detailsEnabled"
          :aside-label="state6 ? asideLabel ?? null : null"
          :aside-visible="computedValue2.aside"
          @toggle-details="toggleDetails"
          @toggle-aside="toggleAside"
        />
      </div>
    </Teleport>
    <Teleport v-if="mounted &amp;&amp; showToolbar &amp;&amp; !computedValue2.panels &amp;&amp; available.length" defer="" :to="toolbarTarget ? `#${topbarOpenId}` : 'body'" :disabled="!toolbarTarget">
      <PanelsOpenButton :entries="openEntries" @select="$event === 'again' ? handleOpen(computedValue.active) : handleOpen($event)" />
    </Teleport>
    <div
      ref_key="workspaceEl"
      ref="workspaceEl"
      class="wb-workspace"
      :class="{ narrow: computedValue2.narrow, resizing: resizing, 'resizing-rows': target?.startsWith('r') }"
      :data-panels-inline="computedValue2.panels &amp;&amp; !computedValue2.narrow ? '' : undefined"
      :data-aside-inline="computedValue4 ? '' : undefined"
    >
      <main class="wb-main">
        <div class="wb-conversation">
          <slot name="conversation" :session="session" />
        </div>
        <div ref_key="composer" ref="composer" class="wb-composer">
          <div ref_key="dock" ref="dock" class="wb-notice-dock" data-notice-dock="" />
          <div v-if="cards.length || slots.cards" class="wb-pane-cards">
            <slot name="cards" :session="session" />
            <PaneCard
              v-for="card in cards"
              :key="`${session.id}:${card.panel}`"
              :kind="card.panel"
              :icon="card.icon"
              :name="t(`workbenchPanels.${card.panel}`)"
              :read="card.read"
              @expand="handleOpen(card.panel)"
              @close="fn12({ type: 'close', panel: card.panel })"
            />
          </div>
          <slot name="composer" :session="session" />
        </div>
      </main>
      <WbSheet
        v-if="computedValue2.narrow"
        :open="open"
        :modal="false"
        :contained="true"
        :portal-to="workspaceEl || 'body'"
        :bottom-offset="`${height}px`"
        :width="width"
        :headless="true"
        :show-close-button="false"
        :title="description"
        :description="description"
        :close-label="t('workbenchPanels.dismiss')"
        content-class="wb-layout-sheet-popup"
        data-drawer-sheet=""
        @update:open="$event || fn13();"
      >
        <div ref_key="sheetBodyEl" ref="sheetBodyEl" class="wb-sheet-drawer-host" />
      </WbSheet>
      <WbTooltip
        v-if="computedValue2.aside"
        :text="t('workbenchPanels.resizeHint')"
        side="left"
        :open="hint === 'aside' &amp;&amp; !target"
        @update:open="setHint('aside', $event)"
      >
        <div
          class="wb-resizer"
          :class="{ 'wb-resizer--floating': floating, 'is-resizing': target === 'aside' }"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="t('workbenchPanels.resizeAside')"
          :aria-valuemin="ariaValuemin"
          :aria-valuemax="ariaValuemax"
          :aria-valuenow="ariaValuenow"
          data-aside-resizer=""
          @pointerdown="value4.start"
          @pointermove="value4.move"
          @pointerup="value4.end"
          @pointercancel="value4.cancel"
          @lostpointercapture="value4.end"
          @dblclick.prevent="value4.reset"
          @keydown="value4.key"
        >
          <PaneGrip />
        </div>
      </WbTooltip>
      <aside
        v-if="state6"
        class="wb-aside"
        :class="{ floating: floating }"
        :data-aside-floating="floating ? '' : undefined"
        data-layout-aside=""
        v-show="computedValue2.aside"
      >
        <slot name="aside" :session="session" :floating="floating" :toggle="toggleAside" />
      </aside>
      <Teleport
        v-if="mounted"
        :to="sheetBodyEl || 'body'"
        :disabled="!computedValue2.narrow || !computedValue2.details || !sheetBodyEl"
      >
        <aside
          class="wb-rail"
          :class="{ drawer: computedValue2.narrow }"
          v-show="computedValue2.details &amp;&amp; (!computedValue2.narrow || !!sheetBodyEl)"
        >
          <WorkbenchDetailsRail
            :key="session.id"
            :session="session"
            :environment-name="environmentName"
            :changes="changes"
            :loading="loading"
            :available="available"
            :drawer="computedValue2.narrow"
            @close="computedValue2.narrow ? fn13() : toggleDetails()"
            @open="handleOpen"
            @context="emit('openContext', session.id)"
            @open-path="emit('openPath', $event)"
            @open-memory="emit('openMemory', $event)"
            @init-memory="emit('initMemory')"
            @memory="emit('memory')"
          >
            <template #environment>
              <slot name="details-environment" :session="session" />
            </template>
            <template #tasks>
              <slot name="details-tasks" :session="session">
                <WorkbenchBackgroundTasks
                  :session-id="session.id"
                  :subagents="session.subagents"
                  :background-tasks="session.backgroundTasks"
                  :readonly="session.state === 'archived'"
                />
              </slot>
            </template>
            <template #extra>
              <slot name="details-extra" :session="session" />
            </template>
          </WorkbenchDetailsRail>
        </aside>
      </Teleport>
      <WbTooltip
        v-if="computedValue2.panels &amp;&amp; !computedValue2.narrow"
        :text="t('workbenchPanels.resizeHint')"
        side="left"
        :open="hint === 'panel' &amp;&amp; !target"
        @update:open="setHint('panel', $event)"
      >
        <div
          class="wb-resizer"
          :class="{ 'is-resizing': target === 'panel', 'beside-top': inTopRow }"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="t('workbenchPanels.resize')"
          :aria-valuemin="leastWidth"
          :aria-valuemax="ariaValuemax2"
          :aria-valuenow="ariaValuenow2"
          data-panel-resizer=""
          @pointerdown="value3.start"
          @pointermove="value3.move"
          @pointerup="value3.end"
          @pointercancel="value3.cancel"
          @lostpointercapture="value3.end"
          @dblclick.prevent="value3.reset"
          @keydown="value3.key"
        >
          <PaneGrip />
        </div>
      </WbTooltip>
      <div v-if="inTopRow" class="wb-pane-room" />
      <Teleport
        v-if="mounted"
        :to="sheetBodyEl || 'body'"
        :disabled="!computedValue2.narrow || !computedValue2.panels || !sheetBodyEl"
      >
        <section
          ref_key="paneEl"
          ref="paneEl"
          class="wb-pane"
          :class="{ drawer: computedValue2.narrow, 'is-top': inTopRow }"
          :aria-label="t('workbenchPanels.panels')"
          data-panel-area=""
          v-show="computedValue2.panels &amp;&amp; (!computedValue2.narrow || !!sheetBodyEl)"
        >
          <div class="wb-pane-ground" :class="{ 'is-top': inTopRow }" aria-hidden="true" />
          <div
            v-for="group in groups.length ? groups : [{ key: '0:0', left: 0, top: 0, width: 1, height: 1 }]"
            :key="`card-${group.key}`"
            class="wb-card"
            :style="boxOf(group, 'card')"
            aria-hidden="true"
          />
          <PaneTabBar
            v-for="(group, i) in groups.length ? groups : [{ key: '0:0', c: 0, r: 0, panels: [], shown: null, left: 0, top: 0, width: 1, height: 1 }]"
            :key="group.key"
            class="wb-group-bar"
            :class="{ 'is-other': groups.length > 1 &amp;&amp; !group.panels.includes(computedValue.active) }"
            :style="boxOf(group, 'bar')"
            :shown="group.shown"
            :current="currentOf(group)"
            :top="atTop(group)"
            :reserve="reserveOf(group)"
            :tight="tightAt(group)"
            :adds="group.r === 0 ? addEntries : null"
            :tabs="tabsOf(group)"
            :label="groups.length > 1 ? t('wbArrange.group', { n: i + 1, total: groups.length }) : t('workbenchPanels.panels')"
            :entries="entriesOf"
            :rows="rowsOf(group)"
            :hides="hides(group)"
            :wide="hides(group) ? wide : null"
            :drawer="computedValue2.narrow"
            :data-panel-group="group.key"
            @pointerdown="startTabDrag"
            @keydown.capture="handleTabKey"
            @tools="setTools(group.key, $event)"
            @filled="filled[group.key] = $event"
            @wide="toggleWide"
            @open="openTab"
            @close="closeTab"
            @add="add($event, group)"
            @arrange="arrange"
            @hide="computedValue2.narrow ? fn13() : togglePanels()"
          />
          <div v-if="!computedValue.opened.length" class="wb-pane-empty" tabindex="-1" data-pane-heading="">
            <PaneEmpty
              art="window"
              :title="t(available.length ? 'workbenchPanels.choosePanel' : 'workbenchPanels.noPanels')"
            />
          </div>
          <template v-for="(item, sessionId) in state4" :key="sessionId">
            <template v-for="item2 in item" :key="item2">
              <div
                v-if="fn(sessionId, item2)"
                :id="`wb-panel-${hostId}-${sessionId}-${item2}`"
                class="wb-panel-body"
                :style="sessionId === session.id &amp;&amp; isShown(item2) ? boxOf(groupOf(item2), 'body') : undefined"
                @focusin="usePanel(item2)"
                @pointerdown.capture="usePanel(item2)"
                role="tabpanel"
                :aria-labelledby="`wb-tab-${hostId}-${sessionId}-${item2}`"
                :aria-hidden="fn14(sessionId, item2) ? undefined : 'true'"
                :inert="!fn14(sessionId, item2) || undefined"
                :data-panel-instance="`${sessionId}:${item2}`"
                v-show="sessionId === session.id &amp;&amp; isShown(item2)"
              >
                <slot
                  :name="item2"
                  :session="value[sessionId]"
                  :sessionId="sessionId"
                  :active="fn14(sessionId, item2)"
                  :restored="restored[sessionId]?.includes(item2) === true"
                  :toolsTarget="fn14(sessionId, item2) ? toolsEls[groupOf(item2).key] ?? null : null"
                />
              </div>
            </template>
          </template>
          <div
            v-for="panel in elsewhere"
            :key="panel"
            class="wb-panel-elsewhere"
            :style="boxOf(groupOf(panel), 'body')"
            role="tabpanel"
            data-panel-elsewhere=""
          >
            <WbEmpty variant="compact" :title="t('workbenchPanels.elsewhere')">
              <template #action>
                <WbButton variant="outline" size="sm" @click="handleClick(panel)">{{ t('workbenchPanels.showHere') }}</WbButton>
              </template>
            </WbEmpty>
          </div>
          <WbTooltip
            v-for="line in dividers"
            :key="line.key"
            :text="t('wbArrange.resizeHint')"
            :side="line.r === undefined ? 'top' : 'left'"
            :open="hint === line.key &amp;&amp; !target"
            @update:open="setHint(line.key, $event)"
          >
            <div
              class="wb-split"
              :class="{ 'is-column': line.r === undefined, 'is-resizing': target === line.key }"
              :style="line.style"
              role="separator"
              :aria-orientation="line.r === undefined ? 'vertical' : 'horizontal'"
              tabindex="0"
              :aria-label="t(line.r === undefined ? 'wbArrange.columnResize' : 'wbArrange.splitResize')"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="dividerValue(line)"
              :data-panel-split="line.r === undefined ? undefined : ''"
              :data-panel-column-split="line.r === undefined ? '' : undefined"
              @pointerdown="startDivider($event, line)"
              @pointermove="moveDivider"
              @pointerup="endDivider"
              @pointercancel="endDivider"
              @lostpointercapture="endDivider"
              @dblclick.prevent="evenDivider(line)"
              @keydown="keyDivider($event, line)"
            >
              <PaneGrip :lying="line.r !== undefined" />
            </div>
          </WbTooltip>
          <PaneDropZone :drag="drag" :label="drag ? t(`workbenchPanels.${drag.panel}`) : ''" />
        </section>
      </Teleport>
    </div>
  </section>
</template>

<style>
html[data-panes-open] [data-sonner-toaster][data-x-position=right] {
  right: calc(var(--wb-toast-right,0px) + 16px);
}

html[data-panes-open] [data-sonner-toaster][data-y-position=bottom] {
  bottom: calc(var(--wb-toast-bottom,0px) + 16px);
}

/* The side chat stands over the conversation: then the only place that covers no field of a panel is below it. */
html[data-panes-open]:has([data-testid=workbench-side-panel]) {
  --wb-toast-bottom: 0px !important;
}

.wb-composer {
  color: var(--wb-fg-1);
  container-type: inline-size;
  display: grid;
  gap: 6px;
  grid-template-columns: minmax(0,1fr);
  min-width: 0;
  position: relative;
}

.wb-composer.is-dragging .wb-composer__box {
  border-color: var(--wb-ring-border);
  border-style: dashed;
  box-shadow: var(--wb-ring-soft);
}

.wb-composer.is-locked .wb-composer__box {
  opacity: .72;
}
</style>

<style scoped>
.wb-layout {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

.wb-toolbar-row {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
}

.wb-workspace {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  position: relative;
}

.wb-main,
.wb-workspace {
  display: flex;
  min-height: 0;
}

.wb-main {
  flex: 1 1 0;
  flex-direction: column;
  min-width: var(--wb-center-min,360px);
}

.wb-workspace[data-aside-inline] .wb-main {
  min-width: var(--wb-aside-center-min,360px);
}

.narrow .wb-main {
  min-width: 0;
}

.wb-conversation {
  flex: 1;
  min-height: 60px;
  min-width: 0;
  overflow: auto;
}

/* A waiting question takes the room that is left; what is longer scrolls inside its card (styles/permission.css). */
.wb-composer:has(.wb-approval-dock) {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  min-height: 0;
}

.wb-composer:not(:has(.wb-approval-dock)) {
  flex-shrink: 0;
}

.wb-pane-cards {
  flex-shrink: 0;
}

.wb-composer {
  background: var(--wb-bg-canvas);
  min-width: 0;
  position: relative;
}

.wb-pane {
  animation: wb-pane-in var(--wb-dur-normal) var(--wb-ease-out);
  background: transparent;
  display: flex;
  flex: 0 0 var(--wb-panel-w);
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  position: relative;
  width: var(--wb-panel-w);
}

.wb-pane.drawer {
  animation: none;
  flex: 1 1 auto;
  height: 100%;
  width: 100%;
}

/* Up to the top edge of the window: the tabs stand in its top row. The room below that row is kept by .wb-pane-room. */
.wb-pane.is-top {
  bottom: 0;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 11;
}

.wb-pane-room {
  flex: 0 0 var(--wb-panel-w);
}

/* One ground for all panels, up to the edges of the window; lines part it from the conversation and the groups. */
.wb-pane-ground {
  background: var(--wb-bg-surface);
  border-left: 1px solid var(--wb-border-control);
  box-sizing: border-box;
  /* Its line lies beside the panels, not under them. */
  inset: 0 0 0 calc(var(--wb-gutter) - 1px);
  pointer-events: none;
  position: absolute;
}

.wb-pane.drawer > .wb-pane-ground {
  left: 0;
}

.wb-pane-ground.is-top:before {
  background: var(--wb-bg-canvas);
  border-bottom: 1px solid var(--wb-border);
  content: "";
  /* With its line, which goes on from that under the title. */
  height: 49px;
  inset: 0 0 auto;
  position: absolute;
}

/* Not a WbCard, whose styles have the same name. */
.wb-card:before {
  content: none;
}

/* The place of a group; its bar and its panel stand on it. */
.wb-card {
  background: none;
  border-radius: 0;
  border: 0;
  box-shadow: none;
  pointer-events: none;
  position: absolute;
}

/* Of several open tabs the one in use is the brighter one. */
.wb-group-bar.is-other :deep(.wb-tabs__tab.is-active) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-2);
}

:deep(.wb-layout-sheet-popup) {
  background: var(--wb-bg-canvas);
}

/* It lies in the strip that the panels leave free at their left: beside the scrollbar of the conversation, not on it, and
   never on a web page, which is a view of its own above the app. */
.wb-resizer {
  cursor: col-resize;
  flex: 0 0 auto;
  margin-right: calc(-1 * var(--wb-gutter));
  outline: none;
  position: relative;
  touch-action: none;
  width: var(--wb-gutter);
  z-index: 3;
}

/* Above the panels, which reach into the top row. */
.wb-resizer.beside-top {
  z-index: 12;
}

.resizing,
.resizing :deep(*) {
  cursor: col-resize !important;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.resizing-rows,
.resizing-rows :deep(*) {
  cursor: row-resize !important;
}

.resizing .wb-conversation,
.resizing .wb-panel-body {
  pointer-events: none;
}

.resizing .wb-aside,
.resizing .wb-pane {
  animation: none;
  transition: none;
}

.wb-group-bar {
  position: absolute;
}

/* The layout sets the width; a panel with a minimum of its own would get a scrollbar in the narrowest one. The bodies
   are only placed, never moved in the document, so that nothing in them starts again. */
.wb-panel-body {
  --wb-pane-min: 0px;
  animation: wb-fade-in .12s var(--wb-ease-out);
  overflow: auto;
}

.wb-panel-body,
.wb-panel-elsewhere {
  box-sizing: border-box;
  position: absolute;
}

.wb-panel-body :deep(.wb-diff-pane) {
  min-height: 0;
}

.wb-split {
  cursor: row-resize;
  height: 12px;
  margin-top: -6px;
  outline: none;
  position: absolute;
  touch-action: none;
  z-index: 3;
}

.wb-split.is-column {
  cursor: col-resize;
  margin: 0 0 0 -6px;
  width: 12px;
}

/* In the top row of the window everything that is not to move the window has to say so. */
.wb-split.is-column {
  -webkit-app-region: no-drag;
}

.wb-split:before {
  background: var(--wb-border-control);
  content: "";
  height: 1px;
  left: 0;
  position: absolute;
  right: 0;
  top: 5px;
}

.wb-split.is-column:before {
  bottom: 0;
  height: auto;
  left: 5px;
  right: auto;
  top: 0;
  width: 1px;
}

.wb-pane-cards {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 auto;
  max-width: 880px;
  min-width: 0;
  padding: 6px 24px 0;
  width: 100%;
}

@media (max-width:899px) {
  .wb-pane-cards {
    padding-inline: 12px;
  }
}

.wb-notice-dock {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 880px;
  min-width: 0;
  padding: 6px 24px 0;
  width: 100%;
}

/* Without a notice it takes no row. */
.wb-notice-dock:not(:has(.wb-notice)) {
  padding: 0;
  position: absolute;
}

@media (max-width:899px) {
  .wb-notice-dock {
    padding-inline: 12px;
  }
}

.wb-pane-cards:empty {
  display: none;
}

.wb-pane-empty,
.wb-panel-elsewhere {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  outline: none;
  padding: 20px;
}

.wb-aside {
  animation: wb-pane-in var(--wb-dur-normal) var(--wb-ease-out);
  background: var(--wb-bg-sidebar);
  border-left: 1px solid var(--wb-border);
  box-sizing: border-box;
  display: flex;
  flex: 0 0 var(--wb-aside-w);
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  padding-left: var(--wb-gutter);
  width: var(--wb-aside-w);
}

.wb-aside.floating {
  box-shadow: var(--wb-shadow-md);
  flex: none;
  right: 0;
  width: min(var(--wb-aside-w),calc(100% - 24px));
  z-index: var(--wb-z-floating-aside);
}

.wb-aside.floating,
.wb-resizer--floating {
  bottom: var(--composer-height);
  position: absolute;
  top: 0;
}

.wb-resizer--floating {
  right: min(var(--wb-aside-w),calc(100% - 24px));
  z-index: calc(var(--wb-z-floating-aside) + 1);
}

.wb-aside > :deep(*) {
  flex: 1 1 0%;
  min-height: 0;
}

.wb-rail {
  background: var(--wb-bg-canvas);
  border-left: 1px solid var(--wb-border);
  flex: 0 0 var(--wb-rail-w);
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  width: var(--wb-rail-w);
}

.wb-rail.drawer {
  border-left: 0;
  flex: 1 1 auto;
  height: 100%;
  width: 100%;
}

.wb-sheet-drawer-host {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

@keyframes wb-pane-in {
  0% {
    opacity: 0;
    transform: translate(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes wb-fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .wb-aside.floating {
  box-shadow: var(--wb-shadow-md);
}

html.lite .wb-aside,
html.lite .wb-pane,
html.lite .wb-panel-body {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  * {
    scroll-behavior: auto;
  }
  .wb-aside,
  .wb-pane,
  .wb-panel-body {
    animation: none !important;
  }
}
</style>
