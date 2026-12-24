<script lang="ts">
import { PanelRightCloseIcon, XIcon } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, onBeforeUpdate, onMounted, reactive, ref, shallowReactive, shallowRef, unref, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_kK } from "@/shared/lib/dialogStack.js";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbTabs from "@/shared/WbTabs.vue";
import WbSheet from "@/ui/combobox/WbSheet.vue";
import { const_Ko } from "@/workbench/lib/newSessionDraft.js";
import { SPLIT_MAX, SPLIT_MIN, canMove, groupOf, isShown, movePanel, panelsIn, settle, splitRatio } from "@/workbench/lib/paneGroups.js";
import { usePaneTabDrag } from "@/workbench/lib/usePaneTabDrag.js";
import PaneDropZone from "@/workbench/PaneDropZone.vue";
import { loadPanes, savePanes } from "@/workbench/lib/paneLayoutStore.js";
import WorkbenchPanelToolbar from "@/workbench/WorkbenchPanelToolbar.vue";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";
import WorkbenchDetailsRail from "@/workbench/WorkbenchDetailsRail.vue";

function fn_yo() {
  return {
    opened: [],
    active: null,
    panelsVisible: false,
    detailsVisible: true,
    asideVisible: true,
    drawer: null
  };
}
function fn_panelsToggle(arg, arg2, arg3) {
  switch (arg2.type) {
    case 'open':
      return arg3.includes(arg2.panel) ? {
        ...arg,
        opened: arg.opened.includes(arg2.panel) ? arg.opened : [...arg.opened, arg2.panel],
        active: arg2.panel,
        panelsVisible: true,
        drawer: 'panels'
      } : arg;
    case 'close':
      {
        const opened = arg.opened.filter(item => item !== arg2.panel),
          active = arg.active === arg2.panel ? opened[Math.max(0, arg.opened.indexOf(arg2.panel) - 1)] ?? null : arg.active;
        return {
          ...arg,
          opened,
          active,
          panelsVisible: opened.length > 0 && arg.panelsVisible,
          drawer: opened.length ? arg.drawer : null
        };
      }
    case 'move':
      return movePanel(arg, arg2.panel, arg2.group);
    case 'panels.toggle':
      return {
        ...arg,
        panelsVisible: !arg.panelsVisible,
        drawer: arg.panelsVisible ? null : 'panels'
      };
    case 'details.toggle':
      return {
        ...arg,
        detailsVisible: !arg2.currentlyVisible,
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
  centerMin: 360,
  rail: 360,
  panelMin: 280,
  panelDefault: 420,
  panelMax: 1200,
  aside: 440,
  asideMin: 300,
  asideDefault: 440,
  asideCenterMin: 360
};
const const_ow = 0.6;
const fluxgateAgentWorkbenchPanelWidthKey = 'fluxgate-agent:workbench-panel-width';
const PANEL_SPLIT_KEY = 'fluxgate-agent:workbench-panel-split';
const fluxgateAgentWorkbenchAsideWidthKey = 'fluxgate-agent:workbench-aside-width';
const const_Fl = {
  railInline: 1016,
  asideFloat: 660,
  overflow: 520
};
function fn_Go2(arg) {
  return arg < const_Fl.railInline;
}
function fn_Wr(arg) {
  return arg > 0 && arg < const_Fl.asideFloat;
}
function fn_lw(arg, arg2, arg3, arg4 = false, arg5 = const_xt.asideDefault) {
  const narrow = fn_Go2(arg2),
    aside = arg4 && arg.asideVisible,
    asideFloating = arg4 && fn_Wr(arg2),
    panelsVisible = arg.panelsVisible && (!narrow || arg.drawer === 'panels');
  let details = arg3 && arg.detailsVisible && (!narrow || arg.drawer === 'details');
  if (!narrow && aside && details) {
    const value = panelsVisible ? const_xt.panelMin : 0,
      value2 = fn_Qo(arg5, arg2, value);
    if (arg2 - const_xt.asideCenterMin - value - value2 < const_xt.rail) {
      details = false;
    }
  }
  return {
    narrow,
    details,
    panels: panelsVisible,
    aside,
    asideFloating,
    overflow: arg2 < const_Fl.overflow
  };
}
function fn__o(arg, arg2, arg3 = 0, arg4 = const_xt.centerMin) {
  const {
      panelMin,
      panelMax
    } = const_xt,
    value = arg2 > 0 ? arg2 - arg3 - arg4 : panelMax,
    value2 = Math.max(panelMin, Math.min(panelMax, value)),
    value3 = Number.isFinite(arg) ? arg : const_xt.panelDefault;
  return Math.round(Math.min(value2, Math.max(panelMin, value3)));
}
function fn_Hr(arg, arg2 = 0) {
  const {
    asideMin,
    asideCenterMin,
    panelMax
  } = const_xt;
  if (!(arg > 0)) return {
    min: asideMin,
    max: panelMax
  };
  if (fn_Wr(arg)) {
    const value = Math.max(200, arg - 24),
      min = Math.min(asideMin, value);
    return {
      min,
      max: Math.max(min, Math.min(panelMax, value))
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
function fn_iw(arg) {
  return Math.max(const_xt.panelDefault, Math.round((arg > 0 ? arg : 0) * 0.36));
}
function fn_rw(arg) {
  const value = arg == null || arg === '' ? Number.NaN : Number(arg);
  return Number.isFinite(value) ? Math.round(Math.min(const_xt.panelMax, Math.max(const_xt.panelMin, value))) : const_xt.panelDefault;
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
const emit = defineEmits(['layoutChange', 'openContext', 'openPath', 'openMemory', 'initMemory', 'release']);
const {
  t
} = useI18n();
const slots = useSlots();
const root = shallowRef();
const workspaceEl = shallowRef(null);
const sheetBodyEl = shallowRef(null);
const composer = shallowRef();
const toolsEl = shallowRef(null);
const state2 = ref(0);
const height = ref(80);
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
    opened = layout.opened.filter(panel => available.value.includes(panel));
  // A restored panel may not be there yet (the plan, before the conversation has loaded).
  return opened.length === layout.opened.length ? layout : settle({
    ...layout,
    opened,
    active: opened.includes(layout.active) ? layout.active : opened[0] ?? null,
    panelsVisible: layout.panelsVisible && opened.length > 0
  });
});
const detailsEnabled = computed(() => props.session.transcript.some(item => item.type === 'user'));
const state6 = ref(!!slots.aside);
onBeforeUpdate(() => {
  state6.value = !!slots.aside;
});
const computedValue2 = computed(() => fn_lw(computedValue.value, state2.value, detailsEnabled.value, state6.value, widthRef2.value ?? props.asideWidth));
const available = computed(() => props.availablePanels.filter(availablePanel => const_Ko.includes(availablePanel) && !!slots[availablePanel]));
const fn = (arg, arg2) => value2.owner(arg, arg2) === hostId;
const split = computed(() => !!computedValue.value.lower?.length);
// Panels another window of the app shows.
const elsewhere = computed(() => computedValue.value.opened.filter(panel => isShown(computedValue.value, panel) && !fn(props.session.id, panel)));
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
const widthRef = ref(fn2(fluxgateAgentWorkbenchPanelWidthKey, fn_rw));
const widthRef2 = ref(fn2(fluxgateAgentWorkbenchAsideWidthKey, fn_dw));
const target = ref(null);
const resizing = computed(() => target.value !== null);
const floating = computed(() => computedValue2.value.aside && computedValue2.value.asideFloating);
const computedValue4 = computed(() => computedValue2.value.aside && !computedValue2.value.asideFloating);
const computedValue5 = computed(() => computedValue2.value.panels && !computedValue2.value.narrow ? const_xt.panelMin : 0);
const computedValue6 = computed(() => fn_Hr(state2.value, computedValue5.value));
const ariaValuenow = computed(() => fn_Qo(widthRef2.value ?? props.asideWidth, state2.value, computedValue5.value));
const ariaValuemin = computed(() => computedValue6.value.min);
const ariaValuemax = computed(() => computedValue6.value.max);
const computedValue7 = computed(() => computedValue4.value ? const_xt.asideCenterMin : const_xt.centerMin);
const computedValue8 = computed(() => (computedValue2.value.details && !computedValue2.value.narrow ? const_xt.rail : 0) + (computedValue4.value ? ariaValuenow.value : 0));
const ariaValuenow2 = computed(() => fn__o(widthRef.value ?? fn_iw(state2.value), state2.value, computedValue8.value, computedValue7.value));
const ariaValuemax2 = computed(() => fn__o(const_xt.panelMax, state2.value, computedValue8.value, computedValue7.value));
const width = computed(() => computedValue2.value.panels ? `min(${ariaValuenow2.value}px, calc(100% - 24px))` : `min(${const_xt.rail}px, calc(100% - 24px))`);
const description = computed(() => computedValue2.value.panels ? t('workbenchPanels.panels') : t('workbenchPanels.details'));
const tabsOf = group => panelsIn(computedValue.value, group).map(dataPanelTab => ({
  id: dataPanelTab,
  label: t(`workbenchPanels.${dataPanelTab}`),
  closable: true,
  closeLabel: t('workbenchPanels.closePanel', {
    panel: t(`workbenchPanels.${dataPanelTab}`)
  }),
  tabAttrs: {
    id: `wb-tab-${hostId}-${props.session.id}-${dataPanelTab}`,
    'data-panel-tab': dataPanelTab,
    title: canMove(computedValue.value, dataPanelTab, group === 'lower' ? 'upper' : 'lower') ? t('wbArrange.splitHint') : undefined,
    'data-pane-heading': computedValue.value.active === dataPanelTab ? '' : undefined,
    'aria-controls': `wb-panel-${hostId}-${props.session.id}-${dataPanelTab}`
  }
}));
const tabs = computed(() => tabsOf('upper'));
const lowerTabs = computed(() => tabsOf('lower'));
const lowerToolsEl = shallowRef(null);
const paneEl = shallowRef(null);
const dividerEl = shallowRef(null);
const ratio = ref(fn2(PANEL_SPLIT_KEY, splitRatio) ?? 0.5);
let splitDrag = null;
function saveRatio() {
  try {
    globalThis.localStorage?.setItem(PANEL_SPLIT_KEY, ratio.value.toFixed(3));
  } catch {}
}
function startSplit(event) {
  if (event.button !== 0) return;
  event.preventDefault();
  const bars = [...paneEl.value.querySelectorAll('.wb-tabbar')].reduce((total, bar) => total + bar.offsetHeight, 0);
  splitDrag = { pointerId: event.pointerId, y: event.clientY, ratio: ratio.value, height: Math.max(1, paneEl.value.clientHeight - bars) };
  target.value = 'split';
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function moveSplit(event) {
  if (splitDrag?.pointerId === event.pointerId) ratio.value = splitRatio(splitDrag.ratio + (event.clientY - splitDrag.y) / splitDrag.height);
}
function endSplit(event) {
  if (splitDrag?.pointerId !== event.pointerId) return;
  splitDrag = null;
  target.value = null;
  saveRatio();
}
function keySplit(event) {
  const step = event.shiftKey ? 0.1 : 0.03,
    next = { ArrowUp: ratio.value - step, ArrowDown: ratio.value + step, Home: SPLIT_MIN, End: SPLIT_MAX }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  ratio.value = splitRatio(next);
  saveRatio();
}
function resetSplit() {
  ratio.value = 0.5;
  saveRatio();
}
function moveTab(panel, group) {
  return fn12({
    type: 'move',
    panel,
    group
  }, false);
}
const { drag, start: startTabDrag } = usePaneTabDrag({
  area: () => paneEl.value,
  divider: () => split.value ? dividerEl.value : null,
  target: (panel, group) => canMove(computedValue.value, panel, group),
  drop: moveTab
});
/** Alt+Up and Alt+Down on a tab. */
async function handleTabKey(event) {
  const panel = event.altKey && ['ArrowUp', 'ArrowDown'].includes(event.key) && event.target.closest?.('[data-panel-tab]')?.dataset.panelTab,
    group = event.key === 'ArrowUp' ? 'upper' : 'lower';
  if (!panel || !canMove(computedValue.value, panel, group)) return;
  event.preventDefault();
  event.stopPropagation();
  await moveTab(panel, group);
  root.value?.querySelector('[data-pane-heading]')?.focus();
}
/** With two groups the one in use is the one that closes, or is left, with the shortcuts. */
function usePanel(panel) {
  if (split.value && computedValue.value.active !== panel && isShown(computedValue.value, panel)) {
    fn12({
      type: 'open',
      panel
    }, false);
  }
}
function fn5(arg) {
  let value9 = null;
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
      !value9 || arg2.pointerId !== value9.pointerId || (arg.widthRef.value = arg.clamp(value9.startWidth + (value9.startX - arg2.clientX)));
    },
    end(arg2) {
      if (!(!value9 || arg2.pointerId !== value9.pointerId)) {
        try {
          arg2.currentTarget?.releasePointerCapture?.(arg2.pointerId);
        } catch {}
        value9 = null;
        target.value = null;
        arg.widthRef.value = arg.shown();
        fn3(arg.key, arg.widthRef.value);
      }
    },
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
        fn3(arg.key, arg.widthRef.value);
      }
    },
    reset() {
      arg.widthRef.value = null;
      fn4(arg.key);
    }
  };
}
const value3 = fn5({
  target: 'panel',
  key: fluxgateAgentWorkbenchPanelWidthKey,
  widthRef,
  shown: () => ariaValuenow2.value,
  min: () => const_xt.panelMin,
  max: () => ariaValuemax2.value,
  clamp: arg => fn__o(arg, state2.value, computedValue8.value, computedValue7.value),
  disabled: () => computedValue2.value.narrow
});
const value4 = fn5({
  target: 'aside',
  key: fluxgateAgentWorkbenchAsideWidthKey,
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
    const saved = loadPanes(arg);
    state3[arg] = saved ? settle({
      ...fn_yo(),
      lower: saved.lower ?? [],
      shown: saved.shown ?? null,
      opened: saved.opened,
      active: saved.active,
      panelsVisible: saved.panelsVisible
    }) : fn_yo();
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
  const value10 = fn_Go2(state2.value);
  state2.value = value9;
  const value11 = fn_Go2(value9);
  if (value10 !== value11) for (const item of Object.keys(state3)) {
    state3[item] = fn_panelsToggle(state3[item], {
      type: 'resize'
    }, available.value);
  }
}
function fn10() {
  height.value = composer.value?.getBoundingClientRect().height || 80;
}
function fn11() {
  fn9(root.value?.getBoundingClientRect().width ?? 0);
  fn10();
}
onMounted(() => {
  fn9(root.value?.getBoundingClientRect().width ?? 0);
  fn10();
  if (typeof ResizeObserver == 'function') {
    resizeObserver = new ResizeObserver(arg => {
      for (const item of arg) {
        if (item.target === root.value) {
          fn9(item.contentRect.width);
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
    if (composer.value) {
      resizeObserver.observe(composer.value);
    }
  } else {
    window.addEventListener('resize', fn11);
  }
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener('resize', fn11);
  value8();
});
async function fn12(arg, arg2 = true) {
  const sessionId = props.session.id,
    activeElement = document.activeElement;
  if (!activeElement?.closest('.wb-pane') && (!activeElement?.closest('.wb-rail') || arg.type === 'open') && (value5 = activeElement), arg.type === 'close') {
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
  state3[sessionId] = settle(fn_panelsToggle(value9, arg, available.value), value9);
  if (arg.type === 'open') {
    fn6(sessionId, arg.panel);
    restored[sessionId] = restored[sessionId]?.filter(panel => panel !== arg.panel);
  }
  const value10 = state3[sessionId];
  savePanes(sessionId, {
    opened: value10.opened,
    active: value10.active,
    panelsVisible: value10.panelsVisible,
    lower: value10.lower ?? [],
    shown: value10.shown ?? null
  });
  emit('layoutChange', {
    sessionId,
    layout: {
      ...value10,
      opened: [...value10.opened]
    }
  });
  await nextTick();
  !(!arg2 || sessionId !== props.session.id) && (arg.type === 'open' || arg.type === 'panels.toggle' && computedValue2.value.panels ? root.value?.querySelector('[data-pane-heading]')?.focus() : arg.type === 'details.toggle' && computedValue2.value.details ? root.value?.querySelector('[data-details-heading]')?.focus() : value5?.isConnected && value5.focus());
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
/** For something Claude shows: beside the conversation, never over it, and the cursor stays where it is. */
function revealPanel(panel) {
  if (!computedValue2.value.narrow) {
    fn12({
      type: 'open',
      panel
    }, false);
  }
}
function toggleDetails() {
  fn12({
    type: 'details.toggle',
    currentlyVisible: computedValue2.value.details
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
const fn14 = (arg, arg2) => arg === props.session.id && computedValue2.value.panels && isShown(computedValue.value, arg2);
defineExpose({
  openPanel: handleOpen,
  revealPanel,
  toggleDetails,
  togglePanels,
  toggleAside,
  showAside,
  asideShown: () => computedValue2.value.aside,
  closeActivePanel,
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
    :style="{ '--composer-height': `${height}px`, '--wb-panel-w': `${ariaValuenow2}px`, '--wb-rail-w': `${const_xt.rail}px`, '--wb-aside-w': `${ariaValuenow}px` }"
    :data-layout-width="Math.round(state2)"
    @keydown="handleKeydown"
  >
    <Teleport v-if="showToolbar" defer="" :to="toolbarTarget || 'body'" :disabled="!toolbarTarget">
      <div class="wb-toolbar-row">
        <WorkbenchPanelToolbar
          :available="available"
          :active="computedValue.active"
          :panels-visible="computedValue2.panels"
          :details-visible="computedValue2.details"
          :details-enabled="detailsEnabled"
          :overflow="computedValue2.overflow"
          :diff-badge="diffBadge"
          :aside-label="state6 ? asideLabel ?? null : null"
          :aside-visible="computedValue2.aside"
          @open="handleOpen"
          @toggle-panels="togglePanels"
          @toggle-details="toggleDetails"
          @toggle-aside="toggleAside"
        />
      </div>
    </Teleport>
    <div
      ref_key="workspaceEl"
      ref="workspaceEl"
      class="wb-workspace"
      :class="{ narrow: computedValue2.narrow, resizing: resizing, 'resizing-rows': target === 'split' }"
      :data-panels-inline="computedValue2.panels &amp;&amp; !computedValue2.narrow ? '' : undefined"
      :data-aside-inline="computedValue4 ? '' : undefined"
    >
      <main class="wb-main">
        <div class="wb-conversation">
          <slot name="conversation" :session="session" />
        </div>
        <div ref_key="composer" ref="composer" class="wb-composer">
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
      <WbTooltip v-if="computedValue2.aside" :text="t('workbenchPanels.resizeAside')" side="left">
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
          <span class="wb-resizer-line" aria-hidden="true" />
          <span class="wb-resizer-grip" aria-hidden="true" />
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
      <WbTooltip
        v-if="computedValue2.panels &amp;&amp; !computedValue2.narrow"
        :text="t('workbenchPanels.resize')"
        side="left"
      >
        <div
          class="wb-resizer"
          :class="{ 'is-resizing': target === 'panel' }"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="t('workbenchPanels.resize')"
          :aria-valuemin="const_xt.panelMin"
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
          <span class="wb-resizer-line" aria-hidden="true" />
          <span class="wb-resizer-grip" aria-hidden="true" />
        </div>
      </WbTooltip>
      <Teleport
        :to="sheetBodyEl || 'body'"
        :disabled="!computedValue2.narrow || !computedValue2.panels || !sheetBodyEl"
      >
        <section
          ref_key="paneEl"
          ref="paneEl"
          class="wb-pane"
          :class="{ drawer: computedValue2.narrow, 'is-split': split }"
          :style="{ '--wb-split': ratio, '--wb-split-rest': 1 - ratio }"
          :aria-label="t('workbenchPanels.panels')"
          data-panel-area=""
          v-show="computedValue2.panels &amp;&amp; (!computedValue2.narrow || !!sheetBodyEl)"
        >
          <div class="wb-tabbar" @pointerdown="startTabDrag" @keydown.capture="handleTabKey">
            <WbTabs
              v-if="computedValue.opened.length"
              :model-value="(split ? computedValue.shown.upper : computedValue.active) ?? ''"
              :tabs="tabs"
              variant="underline"
              size="sm"
              closable=""
              :aria-label="t('workbenchPanels.panels')"
              class="wb-pane-tabs"
              @update:modelValue="fn12({ type: 'open', panel: $event }, false)"
              @close="fn12({ type: 'close', panel: $event })"
            />
            <div ref_key="toolsEl" ref="toolsEl" class="wb-pane-tools" data-pane-tools="" />
            <WbTooltip
              :text="computedValue2.narrow ? t('workbenchPanels.dismiss') : t('workbenchPanels.hidePanels')"
              side="bottom"
            >
              <button
                type="button"
                class="wb-pane-icon"
                :aria-label="t('workbenchPanels.hidePanels')"
                data-panels-hide=""
                @click="computedValue2.narrow ? fn13() : togglePanels()"
              >
                <XIcon v-if="computedValue2.narrow" :size="16" :stroke-width="1.75" aria-hidden="true" />
                <PanelRightCloseIcon v-else :size="16" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </div>
          <div v-if="!computedValue.opened.length" class="wb-pane-empty" tabindex="-1" data-pane-heading="">
            <WbEmpty
              variant="compact"
              :title="t(available.length ? 'workbenchPanels.choosePanel' : 'workbenchPanels.noPanels')"
            />
          </div>
          <template v-for="(item, sessionId) in state4" :key="sessionId">
            <template v-for="item2 in item" :key="item2">
              <div
                v-if="fn(sessionId, item2)"
                :id="`wb-panel-${hostId}-${sessionId}-${item2}`"
                class="wb-panel-body"
                :class="{ 'is-lower': sessionId === session.id &amp;&amp; groupOf(computedValue, item2) === 'lower' }"
                @focusin="usePanel(item2)"
                @pointerdown.capture="usePanel(item2)"
                role="tabpanel"
                :aria-labelledby="`wb-tab-${hostId}-${sessionId}-${item2}`"
                :aria-hidden="fn14(sessionId, item2) ? undefined : 'true'"
                :inert="!fn14(sessionId, item2) || undefined"
                :data-panel-instance="`${sessionId}:${item2}`"
                v-show="sessionId === session.id &amp;&amp; isShown(computedValue, item2)"
              >
                <slot
                  :name="item2"
                  :session="value[sessionId]"
                  :sessionId="sessionId"
                  :active="fn14(sessionId, item2)"
                  :restored="restored[sessionId]?.includes(item2) === true"
                  :toolsTarget="fn14(sessionId, item2) ? groupOf(computedValue, item2) === 'lower' ? lowerToolsEl : toolsEl : null"
                />
              </div>
            </template>
          </template>
          <div
            v-for="panel in elsewhere"
            :key="panel"
            class="wb-panel-elsewhere"
            :class="{ 'is-lower': groupOf(computedValue, panel) === 'lower' }"
            role="tabpanel"
            data-panel-elsewhere=""
          >
            <WbEmpty variant="compact" :title="t('workbenchPanels.elsewhere')">
              <template #action>
                <WbButton variant="outline" size="sm" @click="handleClick(panel)">{{ t('workbenchPanels.showHere') }}</WbButton>
              </template>
            </WbEmpty>
          </div>
          <template v-if="split">
            <div
              ref_key="dividerEl"
              ref="dividerEl"
              class="wb-split"
              :class="{ 'is-resizing': target === 'split' }"
              role="separator"
              aria-orientation="horizontal"
              tabindex="0"
              :aria-label="t('wbArrange.splitResize')"
              :aria-valuemin="SPLIT_MIN * 100"
              :aria-valuemax="SPLIT_MAX * 100"
              :aria-valuenow="Math.round(ratio * 100)"
              data-panel-split=""
              @pointerdown="startSplit"
              @pointermove="moveSplit"
              @pointerup="endSplit"
              @pointercancel="endSplit"
              @lostpointercapture="endSplit"
              @dblclick.prevent="resetSplit"
              @keydown="keySplit"
            />
            <div class="wb-tabbar is-lower" data-panel-lower="" @pointerdown="startTabDrag" @keydown.capture="handleTabKey">
              <WbTabs
                :model-value="computedValue.shown.lower"
                :tabs="lowerTabs"
                variant="underline"
                size="sm"
                closable=""
                :aria-label="t('workbenchPanels.panels')"
                class="wb-pane-tabs"
                @update:modelValue="fn12({ type: 'open', panel: $event }, false)"
                @close="fn12({ type: 'close', panel: $event })"
              />
              <div ref_key="lowerToolsEl" ref="lowerToolsEl" class="wb-pane-tools" data-pane-tools="" />
            </div>
          </template>
          <PaneDropZone :drag="drag" :label="drag ? t(`workbenchPanels.${drag.panel}`) : ''" />
        </section>
      </Teleport>
      <Teleport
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
    </div>
  </section>
</template>

<style>
.wb-composer {
  color: var(--wb-fg-1);
  container-type: inline-size;
  display: grid;
  gap: 6px;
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
  min-height: 40px;
  padding: 4px 12px;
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

.wb-composer {
  background: var(--wb-bg-canvas);
  flex-shrink: 0;
  min-width: 0;
  position: relative;
}

.wb-pane {
  animation: wb-pane-in var(--wb-dur-normal) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border-left: 1px solid var(--wb-border);
  display: flex;
  flex: 0 0 var(--wb-panel-w);
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  width: var(--wb-panel-w);
}

.wb-pane.drawer {
  animation: none;
  border-left: 0;
  flex: 1 1 auto;
  height: 100%;
  width: 100%;
}

.wb-resizer {
  cursor: col-resize;
  flex: 0 0 0;
  outline: none;
  position: relative;
  touch-action: none;
  width: 0;
  z-index: 3;
}

.wb-resizer:before {
  bottom: 0;
  content: "";
  left: -4px;
  position: absolute;
  top: 0;
  width: 8px;
}

.wb-resizer-line {
  background: var(--wb-border);
  bottom: 0;
  left: 0;
  top: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),width var(--wb-dur-fast) var(--wb-ease-out),left var(--wb-dur-fast) var(--wb-ease-out);
  width: 1px;
}

.wb-resizer-grip,
.wb-resizer-line {
  pointer-events: none;
  position: absolute;
}

.wb-resizer-grip {
  background: var(--wb-border-hover);
  border-radius: var(--wb-radius-pill);
  height: 24px;
  left: -1.5px;
  opacity: 0;
  top: 50%;
  transform: translateY(-50%) scaleY(.75);
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),transform var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 3px;
}

.wb-resizer:focus-visible .wb-resizer-line,
.wb-resizer:hover .wb-resizer-line {
  background: var(--wb-border-hover);
  left: -.5px;
  width: 2px;
}

.wb-resizer:focus-visible .wb-resizer-grip,
.wb-resizer:hover .wb-resizer-grip {
  opacity: 1;
  transform: translateY(-50%) scaleY(1);
}

.wb-resizer.is-resizing .wb-resizer-line {
  background: var(--wb-primary);
  left: -.5px;
  width: 2px;
}

.wb-resizer.is-resizing .wb-resizer-grip {
  background: var(--wb-primary);
  opacity: 1;
  transform: translateY(-50%) scaleY(1);
}

.wb-resizer:focus-visible .wb-resizer-grip {
  box-shadow: var(--wb-ring);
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

.wb-tabbar {
  align-items: center;
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  container: wb-tabbar/inline-size;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  min-height: 40px;
  padding: 0 6px 0 8px;
  position: relative;
  z-index: 2;
}

.wb-pane-tabs {
  flex: 0 1 auto;
  gap: 0;
  max-width: 55%;
  min-width: 0;
}

.wb-pane-tabs :deep(.wb-tabs__list--underline) {
  border-bottom: 0;
  min-height: 39px;
  padding-bottom: 0;
}

.wb-pane-tabs :deep(.wb-tabs__tab) {
  font-size: var(--wb-text-sm);
  height: 30px;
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

/* The layout sets the width; a panel with a minimum of its own would get a scrollbar in the narrowest one. */
.wb-panel-body {
  --wb-pane-min: 0px;
  animation: wb-fade-in .12s var(--wb-ease-out);
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: auto;
}

/* Two groups: the bodies stay where they are in the document, so that nothing in them starts again. */
.is-split > .wb-panel-body,
.is-split > .wb-panel-elsewhere {
  flex: var(--wb-split) 1 0;
  order: 1;
}

.is-split > .wb-panel-body :deep(.wb-diff-pane) {
  min-height: 0;
}

.is-split > .wb-split {
  order: 2;
}

.is-split > .wb-tabbar.is-lower {
  border-top: 1px solid var(--wb-border);
  order: 3;
}

.is-split > .wb-panel-body.is-lower,
.is-split > .wb-panel-elsewhere.is-lower {
  flex-grow: var(--wb-split-rest);
  order: 4;
}

.wb-split {
  cursor: row-resize;
  flex: 0 0 0;
  outline: none;
  position: relative;
  touch-action: none;
  z-index: 3;
}

.wb-split:before {
  content: "";
  height: 8px;
  left: 0;
  position: absolute;
  right: 0;
  top: -4px;
}

.wb-split:after {
  background: transparent;
  content: "";
  height: 2px;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
  top: -.5px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-split:focus-visible:after,
.wb-split:hover:after {
  background: var(--wb-border-hover);
}

.wb-split.is-resizing:after {
  background: var(--wb-primary);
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
  display: flex;
  flex: 0 0 var(--wb-aside-w);
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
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

html.lite .wb-pane-icon,
html.lite .wb-resizer-grip,
html.lite .wb-resizer-line {
  transition: none !important;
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
  .wb-pane-icon,
  .wb-resizer-grip,
  .wb-resizer-line {
    transition: none !important;
  }
}
</style>
