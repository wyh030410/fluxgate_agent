<script lang="ts">
import { CalendarClockIcon, CheckIcon, ChevronRightIcon, ChevronsUpDownIcon, ClapperboardIcon, CodeIcon, EllipsisIcon, LogInIcon, PanelLeftIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon, XIcon } from "lucide-vue-next";
import { computed, isRef, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Ud as fn_Ud2, fn_bn } from "@/vendor/nuxt.js";
import { fn_AP2, fn_y2e } from "@/shared/lib/theme.js";
import { request } from "@/shared/lib/api.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_ixe } from "@/shared/lib/dialogStack.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { fn_Aoe, fn_Eoe } from "@/shared/lib/settingsText.js";
import { useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import { fn_i } from "@/ui/greeting/lib/greeting.js";
import { fn_Ge, fn_Me, fn_Ye, fn_copilotStageWithEpisode, fn_qe, threadPath } from "@/ui/app-menu/lib/assistantThreads.js";
import ProjectTypeIcon from "@/projects/icon/ProjectTypeIcon.vue";
import { fn_quick } from "@/projects/session-status/lib/quickSessionStatus.js";
import AccountMenu from "@/account/menu/AccountMenu.vue";
import SidebarThreadBranches from "@/sidebar/SidebarThreadBranches.vue";
import NewMenu from "@/sidebar/NewMenu.vue";
import { ariaValuemax, ariaValuemin, const_ia, fn_It, fn_Wa, fn_Ws, fn_Xl2, fn_os, previewWidth } from "@/sidebar/lib/projectCards.js";
import WorkbenchSidebarPanel from "@/sidebar/WorkbenchSidebarPanel.vue";
import WorkbenchSearchPalette from "@/sidebar/WorkbenchSearchPalette.vue";
import ShellModeSwitch from "@/sidebar/ShellModeSwitch.vue";

function fn_Ml(arg) {
  const value = fn_Ws(arg);
  return value === 'media' ? 'image' : value === 'project' ? 'project' : 'chat';
}
const const_Pl2 = 8 * 3600000;
const const_Tl = 86400000;
const const_gs = ['today', 'yesterday', 'week', 'older'];
function fn_qs(arg) {
  if (!arg) return 0;
  const value = String(arg).trim();
  if (!value) return 0;
  const value2 = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(value) ? `${value.replace(' ', 'T')}Z` : value,
    value3 = Date.parse(value2);
  return Number.isFinite(value3) ? value3 : 0;
}
function fn_Gs(arg) {
  return Math.floor((arg + const_Pl2) / const_Tl);
}
function fn_El(arg, arg2 = Date.now(), arg3 = fn_Gs) {
  const value = typeof arg == 'number' ? arg : fn_qs(arg);
  if (!value || value <= 0) return 'older';
  const value2 = arg3(arg2) - arg3(value);
  return value2 <= 0 ? 'today' : value2 === 1 ? 'yesterday' : value2 <= 7 ? 'week' : 'older';
}
async function fn_Rl(arg, arg2) {
  const value = (await Promise.all(arg.map(async item => {
    try {
      const value2 = await item.list();
      return Array.isArray(value2) ? value2.map(item2 => ({
        ...item2,
        uid: `${item.id}:${item2.id}`,
        moduleId: item.id,
        category: item2.category || item.category || '',
        iconType: item2.iconType || item.id,
        title: String(item2.title ?? ''),
        updated_at: String(item2.updated_at ?? ''),
        updatedMs: fn_qs(item2.updated_at)
      })) : [];
    } catch {
      return [];
    }
  }))).flat();
  return value.sort((value2, value3) => value3.updatedMs !== value2.updatedMs ? value3.updatedMs - value2.updatedMs : value2.moduleId !== value3.moduleId ? value2.moduleId.localeCompare(value3.moduleId) : value3.id - value2.id), value;
}
function fn_Ql(arg, arg2 = {}) {
  const value = (arg2.moduleId || '').trim(),
    value2 = (arg2.category || '').trim(),
    lowerCase = (arg2.keyword || '').trim().toLowerCase();
  return !value && !value2 && !lowerCase ? arg : arg.filter(item => !(value && item.moduleId !== value || value2 && item.category !== value2 || lowerCase && !String(item.title || '').toLowerCase().includes(lowerCase) && !arg2.keywordExtraMatch?.(item, lowerCase)));
}
function fn_Dl(arg, arg2 = {}) {
  const value = arg2.limit && arg2.limit > 0 ? arg2.limit : 200,
    nowMs = arg2.nowMs ?? Date.now(),
    dayIndexFn = arg2.dayIndexFn ?? fn_Gs,
    value2 = arg.slice(0, value),
    map2 = new Map();
  for (const const_g of const_gs) {
    map2.set(const_g, []);
  }
  for (const item of value2) {
    const value3 = fn_El(item.updatedMs, nowMs, dayIndexFn);
    map2.get(value3).push(item);
  }
  const groups = [];
  for (const const_g of const_gs) {
    const items = map2.get(const_g);
    if (items.length > 0) {
      groups.push({
        key: const_g,
        items
      });
    }
  }
  return {
    groups,
    totalFiltered: arg.length,
    visibleCount: value2.length,
    hasMore: arg.length > value2.length
  };
}
function fn_ys(arg) {
  const value = String(arg || '').split('?')[0].split('#')[0].trim();
  return !value || value === '/' ? '/' : value.replace(/\/+$/, '');
}
function fn_Kl(arg, arg2) {
  const value = fn_ys(arg),
    value2 = fn_ys(arg2);
  return !value2 || value2 === '/' ? false : value === value2 || value.startsWith(`${value2}/`);
}
function fn_Bl() {
  return const_ia.filter(item => !!item.recent);
}
const const_sidebarFilterChat = [{
  id: 'chat',
  labelKey: 'shell.sidebar.filter.chat'
}, {
  id: 'media',
  labelKey: 'shell.sidebar.filter.media'
}, {
  id: 'project',
  labelKey: 'shell.sidebar.filter.project'
}];
const const_Vs = 180;
const const_ks = 8;
function fn_Fl(arg, arg2) {
  if (!Number.isFinite(arg)) return {
    previewWidth,
    willCollapse: false
  };
  const willCollapse = arg < const_Vs,
    value = Math.max(ariaValuemin, fn_os(arg2, false));
  return {
    previewWidth: Math.min(value, Math.max(ariaValuemin, Math.round(arg))),
    willCollapse
  };
}
function fn_Ul(arg, arg2, arg3) {
  const nextStoredWidth = fn_It(arg2);
  if (!Number.isFinite(arg)) return {
    shouldCollapse: false,
    nextStoredWidth
  };
  if (arg < const_Vs) return {
    shouldCollapse: true,
    nextStoredWidth
  };
  const value = Math.max(ariaValuemin, fn_os(arg3, false)),
    value2 = Math.min(value, fn_It(arg));
  return {
    shouldCollapse: false,
    nextStoredWidth: fn_It(value2)
  };
}
function fn_Nl(arg, arg2, arg3) {
  if (arg2 === 'Home') return previewWidth;
  const value = fn_Wa(arg, arg3, false);
  return arg2 === 'ArrowLeft' ? fn_It(value - const_ks) : arg2 === 'ArrowRight' ? fn_Wa(fn_It(value + const_ks), arg3, false) : null;
}
</script>

<script setup lang="ts">
const {
  mode
} = fn_AP2();
const computedValue = computed(() => mode.value === 'code');
const transcriptViewMode = useTranscriptViewMode(useWorkbenchHost());
const sessionMarks = useSessionMarks();
const value = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const shortcut = value ? ['⌘', 'B'] : ['Ctrl', 'B'];
const shortcut2 = value ? ['⌘', 'N'] : ['Ctrl', 'N'];
const shortcut3 = value ? ['⌘', 'K'] : ['Ctrl', 'K'];
const value2 = value ? '⌘ B' : 'Ctrl B';
const value3 = value ? '⌘ N' : 'Ctrl N';
const value4 = value ? '⌘ K' : 'Ctrl K';
function fn() {
  ariaExpanded.value = false;
  closeOverlay();
  transcriptViewMode.openDraft();
  if (value6.path !== '/workbench') {
    value7.push('/workbench');
  }
}
function fn2() {
  transcriptViewMode.openSearch();
}
function fn3() {
  ariaExpanded.value = false;
  closeOverlay();
  sessionMarks.openSchedules(null);
  if (!value6.path.startsWith('/workbench')) {
    value7.push('/workbench');
  }
}
function fn4() {
  ariaExpanded.value = false;
  closeOverlay();
  fn_y2e(value7, 'create');
}
function fn5() {
  ariaExpanded.value = false;
  closeOverlay();
  fn_y2e(value7, 'code');
}
const value5 = fluxgate;
const {
  t,
  locale
} = useI18n();
const value6 = fn_Ud2();
const value7 = fn_bn();
const {
  overlayOpen: overlayOpen2,
  viewportWidth: viewportWidth2,
  isOverlayMode,
  isRailCollapsed,
  isExpandedVisible,
  sidebarWidth: sidebarWidth2,
  effectiveSidebarWidth,
  typeFilter: typeFilter2,
  searchActive: searchActive2,
  searchQuery: searchQuery2,
  searchFocusTick: searchFocusTick2,
  setCollapsed,
  setSidebarWidth,
  resetSidebarWidth,
  toggle,
  expand,
  collapse,
  closeOverlay,
  setTypeFilter,
  focusSearch,
  exitSearch
} = fn_Xl2();
const {
  loggedIn,
  account,
  activePlanName,
  subscriptionCyclePct,
  openUrl
} = useDesktopStatus();
const value8 = fn_quick();
function handleClick() {
  handleMouseleave();
  openUrl(value5);
}
const resizeHandleRef = ref(null);
const isResizing = ref(false);
const state2 = ref(effectiveSidebarWidth.value);
const isWillCollapse = ref(false);
let pointerId = null;
let clientX = 0;
let value9 = previewWidth;
let count = previewWidth;
let value10 = false;
const ariaValuenow = computed(() => isResizing.value ? state2.value : effectiveSidebarWidth.value);
const computedValue2 = computed(() => {
  if (!isRailCollapsed.value) return {
    '--sh-sidebar-cur-w': `${ariaValuenow.value}px`
  };
});
function fn6(arg) {
  if (!(typeof document > 'u')) {
    document.documentElement.classList.toggle('is-resizing-sidebar', arg);
  }
}
function fn7() {
  isResizing.value = false;
  isWillCollapse.value = false;
  pointerId = null;
  fn6(false);
}
function handlePointerdown(arg) {
  if (arg.button !== 0 || isRailCollapsed.value || isOverlayMode.value) return;
  arg.preventDefault();
  handleMouseleave();
  const currentTarget = arg.currentTarget;
  pointerId = arg.pointerId;
  clientX = arg.clientX;
  value9 = effectiveSidebarWidth.value;
  count = sidebarWidth2.value;
  state2.value = value9;
  isWillCollapse.value = false;
  value10 = false;
  isResizing.value = true;
  fn6(true);
  try {
    currentTarget?.setPointerCapture(arg.pointerId);
  } catch {}
}
function handlePointermove(arg) {
  if (!isResizing.value || pointerId != null && arg.pointerId !== pointerId) return;
  const value19 = value9 + (arg.clientX - clientX),
    {
      previewWidth: previewWidth2,
      willCollapse
    } = fn_Fl(value19, viewportWidth2.value);
  state2.value = previewWidth2;
  isWillCollapse.value = willCollapse;
}
function handlePointerup(arg) {
  if (!isResizing.value || pointerId != null && arg.pointerId !== pointerId) return;
  const currentTarget = arg.currentTarget;
  try {
    if (currentTarget?.hasPointerCapture?.(arg.pointerId)) {
      currentTarget.releasePointerCapture(arg.pointerId);
    }
  } catch {}
  if (value10) {
    fn7();
    return;
  }
  const value19 = value9 + (arg.clientX - clientX),
    {
      shouldCollapse,
      nextStoredWidth
    } = fn_Ul(value19, count, viewportWidth2.value);
  fn7();
  if (shouldCollapse) {
    setSidebarWidth(count);
    setCollapsed(true);
  } else {
    setSidebarWidth(nextStoredWidth);
  }
  nextTick(handleScroll);
}
function handlePointercancel(arg) {
  if (!isResizing.value) return;
  const currentTarget = arg.currentTarget;
  try {
    if (currentTarget?.hasPointerCapture?.(arg.pointerId)) {
      currentTarget.releasePointerCapture(arg.pointerId);
    }
  } catch {}
  setSidebarWidth(count);
  fn7();
}
function fn8() {
  if (!isResizing.value) return;
  value10 = true;
  const value19 = pointerId;
  if (setSidebarWidth(count), fn7(), value19 != null) try {
    if (resizeHandleRef.value?.hasPointerCapture?.(value19)) {
      resizeHandleRef.value.releasePointerCapture(value19);
    }
  } catch {}
  nextTick(handleScroll);
}
function fn9() {
  resetSidebarWidth();
  nextTick(handleScroll);
}
function handleKeydown(arg) {
  const value19 = fn_Nl(sidebarWidth2.value, arg.key, viewportWidth2.value);
  if (value19 != null) {
    arg.preventDefault();
    setSidebarWidth(value19);
    nextTick(handleScroll);
  }
}
watch(ariaValuenow, () => {
  nextTick(handleScroll);
});
const state3 = ref({
  drama: [],
  director: []
});
const computedValue3 = computed(() => new Set(state3.value.drama));
const computedValue4 = computed(() => new Set(state3.value.director));
const state4 = ref(false);
watch(() => account.value?.avatar_url, () => {
  state4.value = false;
});
const computedValue5 = computed(() => fn_Eoe(account.value, 'Fluxgate'));
const computedValue6 = computed(() => fn_Aoe(computedValue5.value));
const state5 = reactive({
  visible: false,
  label: '',
  shortcut: '',
  iconType: '',
  top: 0,
  left: 0,
  placement: 'right'
});
const computedValue7 = computed(() => ({
  position: 'fixed',
  top: `${state5.top}px`,
  left: `${state5.left}px`,
  transform: state5.placement === 'right' ? 'translateY(-50%)' : 'none',
  zIndex: 'var(--wb-z-tooltip, 400)'
}));
function fn10(arg, label, shortcut4 = '', placement = 'right', iconType = '') {
  const currentTarget = arg.currentTarget;
  if (!currentTarget) return;
  const boundingClientRect = currentTarget.getBoundingClientRect();
  state5.label = label;
  state5.shortcut = shortcut4;
  state5.iconType = iconType;
  state5.placement = placement;
  if (placement === 'bottom') {
    state5.top = Math.round(boundingClientRect.bottom + 6);
    state5.left = Math.max(8, Math.round(boundingClientRect.left));
  } else {
    state5.top = Math.round(boundingClientRect.top + boundingClientRect.height / 2);
    state5.left = Math.round(boundingClientRect.right + 10);
  }
  state5.visible = true;
}
function handleMouseleave() {
  state5.visible = false;
}
watch(isRailCollapsed, () => {
  handleMouseleave();
});
const computedValue8 = computed(() => fn_Bl());
const value11 = const_sidebarFilterChat;
const computedValue9 = computed(() => {
  const map3 = new Map();
  for (const item of computedValue8.value) {
    map3.set(item.id, item);
  }
  return map3;
});
function fn11(arg) {
  return computedValue9.value.get(arg);
}
function fn12(arg) {
  const value19 = fn11(arg);
  return !!(value19?.recent?.rename || value19?.recent?.setStatus || value19?.recent?.remove);
}
const filterTrackRef = ref(null);
const map2 = new Map();
const state6 = reactive({
  left: 2,
  width: 0,
  ready: false
});
let resizeObserver = null;
function fn13(arg, arg2) {
  if (arg2 instanceof HTMLElement) {
    map2.set(arg, arg2);
  } else {
    map2.delete(arg);
  }
}
const computedValue10 = computed(() => ({
  width: `${state6.width}px`,
  transform: `translateX(${state6.left}px)`,
  opacity: state6.ready ? 1 : 0
}));
function handleScroll() {
  const value19 = filterTrackRef.value,
    value20 = map2.get(typeFilter2.value);
  if (!value19 || !value20) {
    state6.ready = false;
    return;
  }
  state6.left = value20.offsetLeft;
  state6.width = value20.offsetWidth;
  state6.ready = value20.offsetWidth > 0;
}
watch([typeFilter2, locale, isExpandedVisible], () => {
  nextTick(handleScroll);
});
const searchInputRef = ref(null);
function handleClick2() {
  searchActive2.value = true;
  nextTick(() => {
    searchInputRef.value?.focus();
    searchInputRef.value?.select();
  });
}
watch(searchFocusTick2, () => {
  nextTick(() => {
    searchInputRef.value?.focus();
    searchInputRef.value?.select();
  });
});
function fn14() {
  searchQuery2.value = '';
  searchInputRef.value?.focus();
}
function fn15() {
  exitSearch();
}
function handleBlur() {
  if (!searchQuery2.value.trim()) {
    searchActive2.value = false;
  }
}
const listScrollRef = ref(null);
const fadeTop = ref(false);
const fadeBottom = ref(false);
let resizeObserver2 = null;
function fn16() {
  const value19 = listScrollRef.value;
  if (!value19) {
    fadeTop.value = false;
    fadeBottom.value = false;
    return;
  }
  fadeTop.value = value19.scrollTop > 2;
  fadeBottom.value = value19.scrollTop + value19.clientHeight < value19.scrollHeight - 2;
}
function handleScroll2() {
  fn36();
  fn16();
}
function fn17() {
  const value19 = listScrollRef.value;
  return value19 ? Array.from(value19.querySelectorAll('.sh-item-row[tabindex="0"]')) : [];
}
function fn18() {
  const value19 = fn17();
  if (value19.length > 0) {
    value19[0].focus();
    value19[0].scrollIntoView({
      block: 'nearest'
    });
  }
}
function fn19(arg, arg2) {
  const value19 = fn17();
  if (!value19.length) return;
  const currentTarget = arg.currentTarget,
    value20 = currentTarget ? value19.indexOf(currentTarget) : -1,
    value21 = value20 === -1 ? 0 : Math.min(value19.length - 1, Math.max(0, value20 + arg2)),
    value22 = value19[value21];
  if (value22) {
    value22.focus();
    value22.scrollIntoView({
      block: 'nearest'
    });
  }
}
const state7 = ref([]);
const state8 = ref(false);
const limit = ref(200);
watch([typeFilter2, searchQuery2], () => {
  limit.value = 200;
});
const value12 = fn_qe();
const state9 = reactive({});
const titleOf = arg => fn_copilotStageWithEpisode(arg, t);
function fn20(arg) {
  return arg.moduleId === 'drama' ? value12.byProject.value.get(arg.uid) ?? [] : [];
}
function fn21(arg) {
  const lowerCase = searchQuery2.value.trim().toLowerCase();
  return !!lowerCase && String(arg.title || '').toLowerCase().includes(lowerCase);
}
function fn22(arg) {
  const value19 = fn20(arg);
  if (!value19.length) return null;
  const value20 = fn_Ye(value19, {
    keyword: searchQuery2.value,
    projectMatches: fn21(arg),
    showAll: !!state9[arg.uid],
    titleOf
  });
  return value20.rows.length ? value20 : null;
}
function fn23(arg) {
  return fn_Ge(value12.remembered.value, arg.uid, {
    isActive: fn27(arg),
    forced: !!searchQuery2.value.trim() && !fn21(arg)
  });
}
function fn24(arg) {
  value12.setExpanded(arg.uid, !fn23(arg));
}
function handleOpen(arg) {
  fn36();
  closeOverlay();
  value7.push(threadPath(arg));
}
const computedValue11 = computed(() => fn_Ql(state7.value, {
  category: typeFilter2.value,
  keyword: searchQuery2.value,
  keywordExtraMatch: (arg, arg2) => fn20(arg).some(item => fn_Me(item, arg2, titleOf(item)))
}));
const computedValue12 = computed(() => fn_Dl(computedValue11.value, {
  limit: limit.value,
  dayIndexFn: fn_i
}));
watch(() => computedValue12.value.groups.length, () => {
  nextTick(fn16);
});
let value13 = false;
let value14 = false;
let value15 = null;
let value16 = null;
let value17 = false;
async function fn25() {
  if (value13) {
    value14 = true;
    return;
  }
  value13 = true;
  try {
    const value19 = computedValue8.value.filter(item => !!item.recent).map(item => ({
        id: item.id,
        category: item.recent.category,
        list: () => item.recent.list()
      })),
      [value20, value21] = await Promise.all([fn_Rl(value19), request('GET', '/activity').catch(() => null), value12.refresh()]);
    state7.value = value20;
    if (value21) {
      state3.value = {
        drama: Array.isArray(value21.drama) ? value21.drama : [],
        director: Array.isArray(value21.director) ? value21.director : []
      };
    }
    state8.value = true;
    nextTick(fn16);
  } finally {
    value13 = false;
    if (value14) {
      value14 = false;
      fn25();
    }
  }
}
function fn26(arg = 100) {
  if (value15) {
    clearTimeout(value15);
  }
  value15 = setTimeout(() => {
    value15 = null;
    fn25();
  }, arg);
}
function fn27(arg) {
  return fn_Kl(value6.path, arg.route);
}
const computedValue13 = computed(() => state7.value.find(item => fn27(item)) ?? null);
function fn28(arg) {
  return arg.moduleId === 'quick' ? value8.isGenerating(arg.id) : arg.moduleId === 'drama' ? computedValue3.value.has(arg.id) || value12.streamingProjectIds.value.has(arg.id) : arg.moduleId === 'director' ? computedValue4.value.has(arg.id) : false;
}
function fn29(arg) {
  return arg.moduleId === 'quick' && !fn28(arg) && !fn27(arg) && value8.unread.has(arg.id);
}
const computedValue14 = computed(() => value8.runs.size > 0 || value8.mediaPending.size > 0 || state3.value.drama.length > 0 || state3.value.director.length > 0 || value12.streamingProjectIds.value.size > 0);
function fn30() {
  if (value16 && (clearInterval(value16), value16 = null), !value17) return;
  const value19 = computedValue14.value ? 5000 : 60000;
  value16 = setInterval2(() => {
    typeof document < 'u' && document.hidden || fn26(0);
  }, value19);
}
watch(computedValue14, () => {
  fn30();
});
function fn31(arg) {
  fn36();
  closeOverlay();
  value7.push(arg.route);
}
const ariaExpanded = ref(false);
const anchorEl = ref(null);
function fn32(arg) {
  isActive.value = false;
  fn36();
  const currentTarget = arg.currentTarget;
  if (ariaExpanded.value && anchorEl.value === currentTarget) {
    ariaExpanded.value = false;
    return;
  }
  anchorEl.value = currentTarget;
  ariaExpanded.value = true;
}
const newMenuRef = ref(null);
const computedValue15 = computed(() => fn_Ml(typeFilter2.value));
const ariaLabel = computed(() => t(`shell.sidebar.quickCreate.${computedValue15.value}`));
function fn33() {
  ariaExpanded.value = false;
  isActive.value = false;
  fn36();
  const value19 = computedValue15.value;
  if (value19 === 'chat') {
    closeOverlay();
    newMenuRef.value?.handleNewSession(value19);
  }
}
function fn34() {
  ariaExpanded.value = false;
  fn36();
  closeOverlay();
  value7.push('/');
  if (typeof window < 'u') {
    window.dispatchEvent(new Event('studio:new-chat'));
  }
}
const isActive = ref(false);
const anchorEl2 = ref(null);
function fn35(arg) {
  ariaExpanded.value = false;
  fn36();
  const currentTarget = arg.currentTarget;
  if (isActive.value && anchorEl2.value === currentTarget) {
    isActive.value = false;
    return;
  }
  anchorEl2.value = currentTarget;
  isActive.value = true;
}
const uid = ref(null);
const rowMenuEl = ref(null);
const state10 = ref({});
const computedValue16 = computed(() => uid.value ? state7.value.find(item => item.uid === uid.value) ?? null : null);
const computedValue17 = computed(() => computedValue16.value ? fn11(computedValue16.value.moduleId) ?? null : null);
const computedValue18 = computed(() => [{
  label: t('index.status.draft'),
  value: 'draft'
}, {
  label: t('index.status.active'),
  value: 'active'
}, {
  label: t('index.status.completed'),
  value: 'completed'
}]);
function fn36() {
  uid.value = null;
}
async function fn37(arg, arg2) {
  if (uid.value === arg2.uid) {
    fn36();
    return;
  }
  const currentTarget = arg.currentTarget;
  if (!currentTarget) return;
  const boundingClientRect = currentTarget.getBoundingClientRect();
  uid.value = arg2.uid;
  state10.value = {
    position: 'fixed',
    top: `${boundingClientRect.bottom + 4}px`,
    left: `${Math.min(boundingClientRect.left, window.innerWidth - 180)}px`,
    minWidth: '156px',
    zIndex: 'var(--z-menu)'
  };
  await nextTick();
  const value19 = rowMenuEl.value;
  if (value19) {
    const boundingClientRect2 = value19.getBoundingClientRect(),
      value20 = boundingClientRect.bottom + 4 + boundingClientRect2.height > window.innerHeight - 8 ? Math.max(8, boundingClientRect.top - boundingClientRect2.height - 4) : boundingClientRect.bottom + 4,
      value21 = Math.max(8, Math.min(boundingClientRect.right - boundingClientRect2.width, window.innerWidth - boundingClientRect2.width - 8));
    state10.value = {
      position: 'fixed',
      top: `${value20}px`,
      left: `${value21}px`,
      minWidth: '156px',
      zIndex: 'var(--z-menu)'
    };
  }
}
const uid2 = ref(null);
const title = ref('');
const renameInputRef = ref(null);
let value18 = false;
function fn38(arg) {
  fn36();
  uid2.value = arg.uid;
  title.value = arg.title;
  nextTick(() => {
    const value19 = Array.isArray(renameInputRef.value) ? renameInputRef.value[0] : renameInputRef.value;
    value19?.focus();
    value19?.select();
  });
}
function fn39() {
  uid2.value = null;
  title.value = '';
}
async function fn40(arg) {
  if (value18 || uid2.value !== arg.uid) return;
  const value19 = fn11(arg.moduleId),
    title2 = title.value.trim();
  if (uid2.value = null, !value19?.recent?.rename || !title2 || title2 === arg.title) return;
  value18 = true;
  const title3 = arg.title;
  arg.title = title2;
  try {
    await value19.recent.rename(arg.id, title2);
    window.dispatchEvent(new Event('studio:recent-changed'));
  } catch (error) {
    arg.title = title3;
    showError(error);
  } finally {
    value18 = false;
  }
}
async function fn41(arg, arg2, status) {
  if (fn36(), !arg.recent?.setStatus || (arg2.status || 'draft') === status) return;
  const status2 = arg2.status;
  arg2.status = status;
  try {
    await arg.recent.setStatus(arg2, status);
    window.dispatchEvent(new Event('studio:recent-changed'));
  } catch (error) {
    arg2.status = status2;
    showError(error);
  }
}
const state11 = ref(null);
const loading = ref(false);
const message = computed(() => {
  if (!state11.value) return '';
  const removeConfirmKey = state11.value.mod.recent?.removeConfirmKey || 'index.deleteDialog.message';
  return t(removeConfirmKey, {
    title: state11.value.item.title
  });
});
function fn42(mod, item) {
  fn36();
  state11.value = {
    mod,
    item
  };
}
async function handleConfirm() {
  if (!state11.value || loading.value) return;
  const {
    mod,
    item
  } = state11.value;
  if (!mod.recent?.remove) {
    state11.value = null;
    return;
  }
  const value19 = fn27(item);
  loading.value = true;
  try {
    if (item.moduleId === 'quick') {
      value8.stop(item.id);
      value8.completeMediaForeground(item.id);
      value8.markRead(item.id);
    }
    await mod.recent.remove(item.id);
    state11.value = null;
    state7.value = state7.value.filter(item2 => item2.uid !== item.uid);
    toast2.success(t('index.deleted'));
    window.dispatchEvent(new Event('studio:recent-changed'));
    if (value19) {
      closeOverlay();
      await value7.push('/');
    }
  } catch (error) {
    showError(error);
  } finally {
    loading.value = false;
  }
}
function fn43(arg) {
  if (!uid.value) return;
  const target = arg.target;
  if (target) {
    rowMenuEl.value?.contains(target) || target.closest('.sh-row-more-btn') || fn36();
  }
}
function fn44() {
  return fn_ixe() ? true : typeof document > 'u' ? false : !!document.querySelector('[data-testid="startup-splash"], .startup-splash, [aria-modal="true"]');
}
function fn45(arg) {
  if (!(arg.isComposing || arg.keyCode === 229)) {
    if (arg.key === 'Escape' && isResizing.value) {
      arg.preventDefault();
      arg.stopPropagation();
      fn8();
      return;
    }
    if ((arg.ctrlKey || arg.metaKey) && !arg.altKey && !arg.shiftKey) {
      if (fn44()) return;
      const lowerCase = arg.key.toLowerCase();
      if (lowerCase === 'b') {
        arg.preventDefault();
        toggle();
        return;
      }
      if (lowerCase === 'k') {
        arg.preventDefault();
        if (computedValue.value) {
          fn2();
        } else {
          focusSearch();
        }
        return;
      }
      if (lowerCase === 'n' && computedValue.value) {
        arg.preventDefault();
        fn();
        return;
      }
      if (lowerCase === 'n') {
        arg.preventDefault();
        fn34();
        return;
      }
      if (arg.key === ',') {
        arg.preventDefault();
        ariaExpanded.value = false;
        isActive.value = false;
        fn36();
        closeOverlay();
        if (computedValue.value) {
          openSettings('wb-code');
        } else {
          openSettings();
        }
        return;
      }
    }
    if (arg.key === 'Escape') {
      if (uid.value) {
        arg.stopPropagation();
        fn36();
        return;
      }
      if (isOverlayMode.value && overlayOpen2.value && !state11.value) {
        closeOverlay();
      }
    }
  }
}
function fn46() {
  fn26(60);
}
function fn47() {
  fn26(150);
}
function fn48() {
  if (typeof document < 'u' && !document.hidden) {
    fn26(100);
  }
}
function fn49() {
  if (!(typeof ResizeObserver > 'u')) {
    resizeObserver?.disconnect();
    resizeObserver2?.disconnect();
    if (filterTrackRef.value) {
      resizeObserver = new ResizeObserver(() => handleScroll());
      resizeObserver.observe(filterTrackRef.value);
    }
    if (listScrollRef.value) {
      resizeObserver2 = new ResizeObserver(() => fn16());
      resizeObserver2.observe(listScrollRef.value);
    }
  }
}
watch(isExpandedVisible, arg => {
  if (arg) {
    nextTick(() => {
      handleScroll();
      fn16();
      fn49();
    });
  }
});
watch([transcriptViewMode.revealSession, () => value6.params.sessionId], ([arg, arg2]) => {
  if (arg && arg.id === arg2) {
    expand();
  }
}, {
  flush: 'post'
});
watch(() => value6.fullPath, () => {
  ariaExpanded.value = false;
  isActive.value = false;
  handleMouseleave();
  fn36();
  closeOverlay();
  fn26(120);
});
onMounted(() => {
  value17 = true;
  fn25();
  fn30();
  nextTick(() => {
    handleScroll();
    fn16();
    fn49();
  });
  window.addEventListener('pointerdown', fn43);
  window.addEventListener('keydown', fn45, true);
  window.addEventListener('studio:recent-changed', fn46);
  window.addEventListener('focus', fn47);
  document.addEventListener('visibilitychange', fn48);
});
onBeforeUnmount(() => {
  value17 = false;
  fn6(false);
  if (value15) {
    clearTimeout(value15);
  }
  if (value16) {
    clearInterval(value16);
  }
  resizeObserver?.disconnect();
  resizeObserver2?.disconnect();
  window.removeEventListener('pointerdown', fn43);
  window.removeEventListener('keydown', fn45, true);
  window.removeEventListener('studio:recent-changed', fn46);
  window.removeEventListener('focus', fn47);
  document.removeEventListener('visibilitychange', fn48);
});
</script>

<template>
  <aside
    class="sh-sidebar sh-no-lite-anim"
    :class="{ 'is-collapsed': isRailCollapsed, 'is-overlay-mode': isOverlayMode, 'is-resizing': isResizing, 'is-will-collapse': isWillCollapse }"
    :style="computedValue2"
    data-testid="app-sidebar"
  >
    <svg class="sh-grain-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <filter id="sh-sidebar-paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </svg>
    <div class="sh-grain" aria-hidden="true" />
    <div v-if="isRailCollapsed" class="sh-rail" data-testid="sidebar-rail">
      <div class="sh-rail-top app-drag">
        <button
          type="button"
          class="sh-rail-brand-btn app-no-drag"
          :aria-label="t('shell.sidebar.openWebsite')"
          data-testid="sidebar-rail-brand"
          @mouseenter="fn10($event, t('shell.sidebar.openWebsite'), '', 'right')"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, t('shell.sidebar.openWebsite'), '', 'right')"
          @blur="handleMouseleave"
          @keydown.enter.prevent="handleClick"
          @click="handleClick"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            width="22"
            height="22"
            aria-hidden="true"
            focusable="false"
            class="sh-brand-logo"
          >
            <rect width="512" height="512" rx="112" fill="#faf9f5" />
            <rect
              x="2"
              y="2"
              width="508"
              height="508"
              rx="110"
              fill="none"
              stroke="#141413"
              stroke-opacity=".12"
              stroke-width="4"
            />
            <g transform="scale(2)">
              <path
                d="M50 210 V110 A78 78 0 0 1 206 110 V210 H166 V112 A38 38 0 0 0 90 112 V210 Z"
                fill="#141413"
              />
              <rect x="113" y="118" width="30" height="92" rx="15" fill="#c96442" />
            </g>
          </svg>
        </button>
      </div>
      <div class="sh-rail-actions">
        <WbTooltip v-if="computedValue" :text="t('shell.sidebar.expand')" :shortcut="shortcut" side="right">
          <button
            type="button"
            class="sh-icon-btn"
            :aria-label="t('shell.sidebar.expand')"
            data-testid="sidebar-expand-btn"
            @click="toggle()"
          >
            <PanelLeftIcon :size="16" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <button
          v-else
          type="button"
          class="sh-icon-btn"
          :aria-label="t('shell.sidebar.expand')"
          data-testid="sidebar-expand-btn"
          @mouseenter="fn10($event, t('shell.sidebar.expand'), value2, 'right')"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, t('shell.sidebar.expand'), value2, 'right')"
          @blur="handleMouseleave"
          @click="handleMouseleave(), toggle();"
        >
          <PanelLeftIcon :size="16" :stroke-width="1.75" />
        </button>
        <ShellModeSwitch vertical="" class="sh-rail-mode" />
        <WbTooltip v-if="computedValue" :text="t('shell.sidebar.new')" :shortcut="shortcut2" side="right">
          <button
            type="button"
            class="sh-rail-new-btn sh-no-lite-anim"
            :aria-label="t('shell.sidebar.new')"
            data-testid="sidebar-rail-new"
            @click="fn()"
          >
            <span class="sh-new-circle sh-no-lite-anim">
              <PlusIcon :size="13" :stroke-width="2.2" />
            </span>
          </button>
        </WbTooltip>
        <button
          v-else
          type="button"
          class="sh-rail-new-btn sh-no-lite-anim"
          :class="{ 'is-active': ariaExpanded }"
          :aria-label="t('shell.sidebar.new')"
          :aria-expanded="ariaExpanded"
          data-testid="sidebar-rail-new"
          @mouseenter="fn10($event, t('shell.sidebar.new'), value3, 'right')"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, t('shell.sidebar.new'), value3, 'right')"
          @blur="handleMouseleave"
          @click="handleMouseleave(), fn32($event);"
        >
          <span class="sh-new-circle sh-no-lite-anim">
            <PlusIcon :size="13" :stroke-width="2.2" />
          </span>
        </button>
        <WbTooltip v-if="computedValue" :text="t('shell.sidebar.search')" :shortcut="shortcut3" side="right">
          <button
            type="button"
            class="sh-icon-btn"
            :aria-label="t('shell.sidebar.search')"
            data-testid="sidebar-rail-search"
            @click="fn2()"
          >
            <SearchIcon :size="16" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <button
          v-else
          type="button"
          class="sh-icon-btn"
          :aria-label="t('shell.sidebar.search')"
          data-testid="sidebar-rail-search"
          @mouseenter="fn10($event, t('shell.sidebar.search'), value4, 'right')"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, t('shell.sidebar.search'), value4, 'right')"
          @blur="handleMouseleave"
          @click="handleMouseleave(), focusSearch();"
        >
          <SearchIcon :size="16" :stroke-width="1.75" />
        </button>
        <WbTooltip v-if="computedValue" :text="t('workbenchLead.project.schedules')" side="right">
          <button
            type="button"
            class="sh-icon-btn"
            :aria-label="t('workbenchLead.project.schedules')"
            data-testid="sidebar-rail-schedules"
            @click="fn3()"
          >
            <CalendarClockIcon :size="16" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <WbTooltip v-if="computedValue" :text="t('workbenchShell.mode.enterCreate')" side="right">
          <button
            type="button"
            class="sh-icon-btn"
            :aria-label="t('workbenchShell.mode.enterCreate')"
            data-testid="sidebar-rail-switch-create"
            data-legacy-studio-entry=""
            @click="fn4()"
          >
            <ClapperboardIcon :size="16" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <button
          v-else
          type="button"
          class="sh-icon-btn"
          :aria-label="t('workbenchShell.mode.backToCode')"
          data-testid="sidebar-rail-switch-code"
          @mouseenter="fn10($event, t('workbenchShell.mode.backToCode'), '', 'right')"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, t('workbenchShell.mode.backToCode'), '', 'right')"
          @blur="handleMouseleave"
          @click="handleMouseleave(), fn5();"
        >
          <CodeIcon :size="16" :stroke-width="1.75" />
        </button>
        <button
          v-if="computedValue13 &amp;&amp; !computedValue"
          type="button"
          class="sh-rail-item-btn sh-no-lite-anim"
          :aria-label="computedValue13.title || t('shell.sidebar.untitled')"
          data-testid="sidebar-rail-active-item"
          @mouseenter="fn10($event, computedValue13.title || t('shell.sidebar.untitled'), '', 'right', computedValue13.iconType || computedValue13.moduleId)"
          @mouseleave="handleMouseleave"
          @focus="fn10($event, computedValue13.title || t('shell.sidebar.untitled'), '', 'right', computedValue13.iconType || computedValue13.moduleId)"
          @blur="handleMouseleave"
          @click="handleMouseleave(), fn31(computedValue13);"
        >
          <ProjectTypeIcon :type="computedValue13.iconType || computedValue13.moduleId" :size="22" active="" />
        </button>
      </div>
      <div class="sh-rail-spacer" />
      <div class="sh-rail-bottom">
        <AccountMenu
          v-if="computedValue"
          v-model:open="isActive"
          :rail-collapsed="true"
          @navigated="closeOverlay"
        >
          <template #trigger>
            <WbTooltip :text="loggedIn ? computedValue5 : t('shell.sidebar.accountMenu')" side="right">
              <button
                v-if="loggedIn"
                type="button"
                class="sh-rail-avatar-btn"
                :class="{ 'is-active': isActive }"
                :aria-label="t('shell.sidebar.accountMenu')"
                data-testid="sidebar-rail-account"
              >
                <img
                  v-if="account?.avatar_url &amp;&amp; !state4"
                  :src="account.avatar_url"
                  alt=""
                  class="sh-avatar-img"
                  @error="state4 = true"
                >
                <span v-else class="sh-avatar-initial">{{ computedValue6 }}</span>
              </button>
              <button
                v-else
                type="button"
                class="sh-icon-btn"
                :class="{ 'is-active': isActive }"
                :aria-label="t('shell.sidebar.accountMenu')"
                data-testid="sidebar-rail-login"
              >
                <LogInIcon :size="16" :stroke-width="1.75" />
              </button>
            </WbTooltip>
          </template>
        </AccountMenu>
        <template v-else>
          <button
            v-if="loggedIn"
            type="button"
            class="sh-rail-avatar-btn"
            :class="{ 'is-active': isActive }"
            :aria-label="t('shell.sidebar.accountMenu')"
            :aria-expanded="isActive"
            data-testid="sidebar-rail-account"
            @mouseenter="fn10($event, computedValue5, '', 'right')"
            @mouseleave="handleMouseleave"
            @focus="fn10($event, computedValue5, '', 'right')"
            @blur="handleMouseleave"
            @click="handleMouseleave(), fn35($event);"
          >
            <img
              v-if="account?.avatar_url &amp;&amp; !state4"
              :src="account.avatar_url"
              alt=""
              class="sh-avatar-img"
              @error="state4 = true"
            >
            <span v-else class="sh-avatar-initial">{{ computedValue6 }}</span>
          </button>
          <button
            v-else
            type="button"
            class="sh-icon-btn"
            :class="{ 'is-active': isActive }"
            :aria-label="t('shell.sidebar.accountMenu')"
            :aria-expanded="isActive"
            data-testid="sidebar-rail-login"
            @mouseenter="fn10($event, t('shell.sidebar.accountMenu'), '', 'right')"
            @mouseleave="handleMouseleave"
            @focus="fn10($event, t('shell.sidebar.accountMenu'), '', 'right')"
            @blur="handleMouseleave"
            @click="handleMouseleave(), fn35($event);"
          >
            <LogInIcon :size="16" :stroke-width="1.75" />
          </button>
        </template>
      </div>
    </div>
    <Transition name="sh-scrim">
      <div
        v-if="isOverlayMode &amp;&amp; overlayOpen2"
        class="sh-sidebar-scrim sh-no-lite-anim"
        data-testid="sidebar-overlay-scrim"
        @click="closeOverlay"
      />
    </Transition>
    <Transition :name="isOverlayMode ? 'sh-drawer' : ''">
      <div
        v-if="isExpandedVisible"
        class="sh-sidebar-panel sh-no-lite-anim"
        :class="{ 'is-floating sh-float': isOverlayMode }"
        :style="isOverlayMode ? { width: `${effectiveSidebarWidth}px` } : undefined"
        :role="isOverlayMode ? 'dialog' : undefined"
        :aria-modal="isOverlayMode ? 'true' : undefined"
        data-testid="sidebar-panel"
      >
        <div v-if="isOverlayMode" class="sh-grain" aria-hidden="true" />
        <div class="sh-sidebar-head app-drag">
          <button
            type="button"
            class="sh-brand app-no-drag"
            :aria-label="t('shell.sidebar.openWebsite')"
            data-testid="sidebar-brand"
            @mouseenter="fn10($event, t('shell.sidebar.openWebsite'), '', 'right')"
            @mouseleave="handleMouseleave"
            @focus="fn10($event, t('shell.sidebar.openWebsite'), '', 'right')"
            @blur="handleMouseleave"
            @keydown.enter.prevent="handleClick"
            @click="handleClick"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 512 512"
              width="22"
              height="22"
              aria-hidden="true"
              focusable="false"
              class="sh-brand-logo"
            >
              <rect width="512" height="512" rx="112" fill="#faf9f5" />
              <rect
                x="2"
                y="2"
                width="508"
                height="508"
                rx="110"
                fill="none"
                stroke="#141413"
                stroke-opacity=".12"
                stroke-width="4"
              />
              <g transform="scale(2)">
                <path
                  d="M50 210 V110 A78 78 0 0 1 206 110 V210 H166 V112 A38 38 0 0 0 90 112 V210 Z"
                  fill="#141413"
                />
                <rect x="113" y="118" width="30" height="92" rx="15" fill="#c96442" />
              </g>
            </svg>
            <span class="sh-brand-name serif">{{ t('shell.sidebar.brand') }}</span>
          </button>
          <div class="sh-sidebar-head-end">
            <ShellModeSwitch />
            <WbTooltip
              v-if="computedValue"
              :text="t('shell.sidebar.collapse')"
              :shortcut="shortcut"
              side="bottom"
            >
              <button
                type="button"
                class="sh-icon-btn sh-collapse-btn app-no-drag"
                :aria-label="t('shell.sidebar.collapse')"
                data-testid="sidebar-collapse-btn"
                @click="collapse"
              >
                <PanelLeftIcon :size="16" :stroke-width="1.75" />
              </button>
            </WbTooltip>
            <button
              v-else
              type="button"
              class="sh-icon-btn sh-collapse-btn app-no-drag"
              :title="`${t('shell.sidebar.collapse')} (${value2})`"
              :aria-label="t('shell.sidebar.collapse')"
              data-testid="sidebar-collapse-btn"
              @click="collapse"
            >
              <PanelLeftIcon :size="16" :stroke-width="1.75" />
            </button>
          </div>
        </div>
        <WorkbenchSidebarPanel v-if="computedValue" @navigated="closeOverlay" />
        <template v-else>
          <div class="sh-sidebar-nav sh-list">
            <button
              type="button"
              class="sh-row sh-nav-row sh-new-row"
              :class="{ 'is-active': ariaExpanded }"
              :aria-expanded="ariaExpanded"
              data-testid="sidebar-new-btn"
              @click="fn32($event)"
            >
              <span class="sh-new-circle sh-no-lite-anim" aria-hidden="true">
                <PlusIcon :size="13" :stroke-width="2.2" />
              </span>
              <span class="sh-row-title">{{ t('shell.sidebar.new') }}</span>
            </button>
            <div v-if="searchActive2 || searchQuery2" class="sh-search-box" data-testid="sidebar-search-box">
              <SearchIcon :size="15" :stroke-width="1.75" class="sh-search-icon" />
              <input
                ref_key="searchInputRef"
                ref="searchInputRef"
                v-model="searchQuery2"
                type="text"
                class="sh-search-input"
                :placeholder="t('shell.sidebar.searchPlaceholder')"
                data-testid="sidebar-search-input"
                @keydown.esc.stop.prevent="fn15"
                v-on:keydown.down.prevent="fn18"
                @blur="handleBlur"
              >
              <button
                v-if="searchQuery2"
                type="button"
                class="sh-search-clear"
                :title="t('shell.sidebar.clearSearch')"
                :aria-label="t('shell.sidebar.clearSearch')"
                @mousedown.prevent="fn14"
              >
                <XIcon :size="13" :stroke-width="1.75" />
              </button>
            </div>
            <button
              v-else
              type="button"
              class="sh-row sh-nav-row sh-search-row"
              data-testid="sidebar-search-trigger"
              @click="handleClick2"
            >
              <span class="sh-row-icon">
                <SearchIcon :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('shell.sidebar.search') }}</span>
              <kbd class="sh-kbd" aria-hidden="true">Ctrl K</kbd>
            </button>
            <button type="button" class="sh-row sh-nav-row" data-testid="sidebar-switch-code" @click="fn5()">
              <span class="sh-row-icon">
                <CodeIcon :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('workbenchShell.mode.backToCode') }}</span>
            </button>
          </div>
          <div class="sh-filter-wrap">
            <div
              ref_key="filterTrackRef"
              ref="filterTrackRef"
              class="sh-filter-track"
              role="tablist"
              data-testid="sidebar-filters"
              @scroll="handleScroll"
            >
              <span
                class="sh-filter-pill sh-no-lite-anim"
                :style="computedValue10"
                aria-hidden="true"
                data-testid="sidebar-filter-pill"
              />
              <button
                :ref="arg => fn13('', arg)"
                type="button"
                role="tab"
                class="sh-filter-chip"
                :class="{ 'is-active': typeFilter2 === '' }"
                :aria-selected="typeFilter2 === ''"
                data-testid="sidebar-filter-all"
                @click="setTypeFilter('')"
              >{{ t('home.allTypes') }}</button>
              <button
                v-for="item in value11"
                :key="item.id"
                :ref="arg => fn13(item.id, arg)"
                type="button"
                role="tab"
                class="sh-filter-chip"
                :class="{ 'is-active': typeFilter2 === item.id }"
                :aria-selected="typeFilter2 === item.id"
                :data-testid="`sidebar-filter-${item.id}`"
                @click="setTypeFilter(item.id)"
              >{{ t(item.labelKey) }}</button>
            </div>
            <button
              type="button"
              class="sh-filter-plus"
              :aria-label="ariaLabel"
              :data-media-retired="computedValue15 === 'chat' ? undefined : ''"
              data-testid="sidebar-quick-create"
              @mouseenter="fn10($event, ariaLabel, '', 'bottom')"
              @mouseleave="handleMouseleave"
              @focus="fn10($event, ariaLabel, '', 'bottom')"
              @blur="handleMouseleave"
              @click="handleMouseleave(), fn33();"
            >
              <PlusIcon :size="15" :stroke-width="1.9" />
            </button>
          </div>
          <div
            ref_key="listScrollRef"
            ref="listScrollRef"
            class="sh-sidebar-scroll sh-scroll"
            :class="{ 'fade-top': fadeTop, 'fade-bottom': fadeBottom }"
            data-testid="sidebar-list"
            @scroll="handleScroll2"
          >
            <template v-if="computedValue12.groups.length > 0">
              <div
                v-for="group in computedValue12.groups"
                :key="group.key"
                class="sh-group"
                :data-testid="`sidebar-group-${group.key}`"
              >
                <div class="sh-group-label sh-sticky-group">{{ t(`shell.sidebar.group.${group.key}`) }}</div>
                <div class="sh-list">
                  <template v-for="item in group.items" :key="item.uid">
                    <div v-if="uid2 === item.uid" class="sh-row sh-item-row is-renaming" @click.stop>
                      <ProjectTypeIcon :type="item.iconType || item.moduleId" :size="22" :active="fn27(item)" />
                      <input
                        ref_key="renameInputRef"
                        ref="renameInputRef"
                        v-model="title"
                        type="text"
                        class="sh-rename-input"
                        data-testid="sidebar-rename-input"
                        @keydown.enter.prevent="fn40(item)"
                        v-on:keydown.esc.stop.prevent="fn39"
                        @blur="fn40(item)"
                      >
                    </div>
                    <div
                      v-else
                      role="button"
                      tabindex="0"
                      class="sh-row sh-item-row"
                      :class="{ 'is-active': fn27(item), 'is-menu-open': uid === item.uid }"
                      :data-testid="`sidebar-item-${item.uid}`"
                      @click="fn31(item)"
                      @keydown.enter.prevent="fn31(item)"
                      v-on:keydown.space.prevent="fn31(item)"
                      v-on:keydown.down.prevent="fn19($event, 1)"
                      v-on:keydown.up.prevent="fn19($event, -1)"
                    >
                      <ProjectTypeIcon :type="item.iconType || item.moduleId" :size="22" :active="fn27(item)" />
                      <span class="sh-row-title">{{ item.title || t('shell.sidebar.untitled') }}</span>
                      <button
                        v-if="fn22(item)"
                        type="button"
                        class="sh-branch-toggle"
                        :class="{ 'is-open': fn23(item) }"
                        :title="fn23(item) ? t('copilot.sidebar.collapse') : t('copilot.sidebar.expand')"
                        :aria-label="fn23(item) ? t('copilot.sidebar.collapse') : t('copilot.sidebar.expand')"
                        :aria-expanded="fn23(item)"
                        :data-testid="`sidebar-branch-toggle-${item.uid}`"
                        @click.stop="fn24(item)"
                        @keydown.enter.stop
                        v-on:keydown.space.stop
                      >
                        <ChevronRightIcon :size="14" :stroke-width="1.75" />
                      </button>
                      <span class="sh-row-tail" @click.stop>
                        <span
                          v-if="fn28(item)"
                          class="sh-row-status sh-row-spinner"
                          :data-testid="`sidebar-spinner-${item.uid}`"
                          aria-hidden="true"
                        >
                          <span class="sh-thin-spinner sh-no-lite-anim" />
                        </span>
                        <span
                          v-else-if="fn29(item)"
                          class="sh-row-status sh-unread-dot"
                          :data-testid="`sidebar-unread-${item.uid}`"
                          aria-hidden="true"
                        />
                        <button
                          v-if="fn12(item.moduleId)"
                          type="button"
                          class="sh-row-more-btn"
                          :title="t('shell.sidebar.more')"
                          :aria-label="t('shell.sidebar.more')"
                          :data-testid="`sidebar-more-${item.uid}`"
                          @click.stop="fn37($event, item)"
                        >
                          <EllipsisIcon :size="15" :stroke-width="1.75" />
                        </button>
                      </span>
                    </div>
                    <SidebarThreadBranches
                      v-if="uid2 !== item.uid &amp;&amp; fn22(item) &amp;&amp; fn23(item)"
                      :project-key="item.uid"
                      :view="fn22(item)"
                      :show-all="!!state9[item.uid]"
                      @open="handleOpen"
                      @toggle-all="state9[item.uid] = !state9[item.uid]"
                    />
                  </template>
                </div>
              </div>
              <button
                v-if="computedValue12.hasMore"
                type="button"
                class="sh-show-more-btn"
                data-testid="sidebar-show-more"
                @click="limit += 200"
              >{{ t('shell.sidebar.showMore') }}</button>
            </template>
            <div v-else-if="state8" class="sh-empty-text" data-testid="sidebar-empty">{{ searchQuery2.trim() || typeFilter2 ? t('shell.sidebar.noMatch') : t('shell.sidebar.empty') }}</div>
          </div>
        </template>
        <div class="sh-sidebar-foot">
          <AccountMenu
            v-if="computedValue"
            v-model:open="isActive"
            :rail-collapsed="false"
            @navigated="closeOverlay"
          >
            <template #trigger>
              <button
                v-if="loggedIn"
                type="button"
                class="sh-account-btn"
                :class="{ 'is-active': isActive }"
                data-testid="sidebar-account-btn"
              >
                <span class="sh-avatar">
                  <img
                    v-if="account?.avatar_url &amp;&amp; !state4"
                    :src="account.avatar_url"
                    alt=""
                    class="sh-avatar-img"
                    @error="state4 = true"
                  >
                  <span v-else class="sh-avatar-initial">{{ computedValue6 }}</span>
                </span>
                <span class="sh-account-meta">
                  <span class="sh-account-line">
                    <span class="sh-account-name">{{ computedValue5 }}</span>
                    <template v-if="activePlanName">
                      <span class="sh-account-dot" aria-hidden="true">·</span>
                      <span class="sh-account-plan is-pro" data-testid="sidebar-account-plan">{{ activePlanName }}</span>
                    </template>
                  </span>
                  <span
                    v-if="subscriptionCyclePct != null"
                    class="sh-account-cycle-track"
                    data-testid="sidebar-account-cycle-bar"
                    aria-hidden="true"
                  >
                    <span
                      class="sh-account-cycle-fill sh-no-lite-anim"
                      :style="{ width: `${subscriptionCyclePct}%` }"
                    />
                  </span>
                </span>
                <ChevronsUpDownIcon :size="15" :stroke-width="1.75" class="sh-account-chevron" />
              </button>
              <button
                v-else
                type="button"
                class="sh-row sh-nav-row sh-login-btn"
                :class="{ 'is-active': isActive }"
                data-testid="sidebar-login-btn"
              >
                <span class="sh-row-icon">
                  <LogInIcon :size="16" :stroke-width="1.75" />
                </span>
                <span class="sh-row-title">{{ t('shell.sidebar.login') }}</span>
                <ChevronsUpDownIcon :size="15" :stroke-width="1.75" class="sh-account-chevron" />
              </button>
            </template>
          </AccountMenu>
          <template v-else>
            <button
              v-if="loggedIn"
              type="button"
              class="sh-account-btn"
              :class="{ 'is-active': isActive }"
              :aria-expanded="isActive"
              data-testid="sidebar-account-btn"
              @click="fn35($event)"
            >
              <span class="sh-avatar">
                <img
                  v-if="account?.avatar_url &amp;&amp; !state4"
                  :src="account.avatar_url"
                  alt=""
                  class="sh-avatar-img"
                  @error="state4 = true"
                >
                <span v-else class="sh-avatar-initial">{{ computedValue6 }}</span>
              </span>
              <span class="sh-account-meta">
                <span class="sh-account-line">
                  <span class="sh-account-name">{{ computedValue5 }}</span>
                  <template v-if="activePlanName">
                    <span class="sh-account-dot" aria-hidden="true">·</span>
                    <span class="sh-account-plan is-pro" data-testid="sidebar-account-plan">{{ activePlanName }}</span>
                  </template>
                </span>
                <span
                  v-if="subscriptionCyclePct != null"
                  class="sh-account-cycle-track"
                  data-testid="sidebar-account-cycle-bar"
                  aria-hidden="true"
                >
                  <span
                    class="sh-account-cycle-fill sh-no-lite-anim"
                    :style="{ width: `${subscriptionCyclePct}%` }"
                  />
                </span>
              </span>
              <ChevronsUpDownIcon :size="15" :stroke-width="1.75" class="sh-account-chevron" />
            </button>
            <button
              v-else
              type="button"
              class="sh-row sh-nav-row sh-login-btn"
              :class="{ 'is-active': isActive }"
              :aria-expanded="isActive"
              data-testid="sidebar-login-btn"
              @click="fn35($event)"
            >
              <span class="sh-row-icon">
                <LogInIcon :size="16" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('shell.sidebar.login') }}</span>
              <ChevronsUpDownIcon :size="15" :stroke-width="1.75" class="sh-account-chevron" />
            </button>
          </template>
        </div>
      </div>
    </Transition>
    <div
      v-if="!isRailCollapsed &amp;&amp; !isOverlayMode"
      ref_key="resizeHandleRef"
      ref="resizeHandleRef"
      class="sh-resize-handle app-no-drag"
      :class="{ 'is-dragging': isResizing }"
      role="separator"
      aria-orientation="vertical"
      tabindex="0"
      :aria-valuemin="ariaValuemin"
      :aria-valuemax="ariaValuemax"
      :aria-valuenow="ariaValuenow"
      :aria-label="t('shell.sidebar.resizeHandle')"
      data-testid="sidebar-resize-handle"
      @pointerdown="handlePointerdown"
      @pointermove="handlePointermove"
      @pointerup="handlePointerup"
      @pointercancel="handlePointercancel"
      @dblclick.prevent="fn9"
      @keydown="handleKeydown"
    >
      <span class="sh-resize-line sh-no-lite-anim" aria-hidden="true" />
    </div>
    <Teleport to="body">
      <Transition name="sh-tip-fade">
        <div
          v-if="state5.visible"
          class="sh-rail-tooltip sh-float sh-no-lite-anim"
          :style="computedValue7"
          role="tooltip"
          data-testid="sidebar-rail-tooltip"
        >
          <ProjectTypeIcon v-if="state5.iconType" :type="state5.iconType" :size="18" active="" />
          <span class="sh-rail-tip-label">{{ state5.label }}</span>
          <kbd v-if="state5.shortcut" class="sh-kbd">{{ state5.shortcut }}</kbd>
        </div>
      </Transition>
    </Teleport>
    <Teleport to="body">
      <div
        v-if="uid &amp;&amp; computedValue16 &amp;&amp; computedValue17"
        ref_key="rowMenuEl"
        ref="rowMenuEl"
        class="sh-row-menu sh-float"
        :style="state10"
        role="menu"
        data-testid="sidebar-row-menu"
        @click.stop
      >
        <button
          v-if="computedValue17.recent?.rename"
          type="button"
          role="menuitem"
          class="sh-row sh-menu-item"
          data-testid="sidebar-menu-rename"
          @click="fn38(computedValue16)"
        >
          <span class="sh-row-icon">
            <PencilIcon :size="15" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.sidebar.rename') }}</span>
        </button>
        <template v-if="computedValue17.recent?.setStatus">
          <div class="sh-menu-label">{{ t('shell.sidebar.status') }}</div>
          <button
            v-for="item in computedValue18"
            :key="item.value"
            type="button"
            role="menuitem"
            class="sh-row sh-menu-item"
            :class="{ 'is-selected': (computedValue16.status || 'draft') === item.value }"
            :data-testid="`sidebar-menu-status-${item.value}`"
            @click="fn41(computedValue17, computedValue16, item.value)"
          >
            <span class="sh-row-icon">
              <CheckIcon v-if="(computedValue16.status || 'draft') === item.value" :size="14" :stroke-width="2" />
            </span>
            <span class="sh-row-title">{{ item.label }}</span>
          </button>
          <div v-if="computedValue17.recent?.remove" class="sh-sep" />
        </template>
        <button
          v-if="computedValue17.recent?.remove"
          type="button"
          role="menuitem"
          class="sh-row sh-menu-item is-danger"
          data-testid="sidebar-menu-delete"
          @click="fn42(computedValue17, computedValue16)"
        >
          <span class="sh-row-icon">
            <Trash2Icon :size="15" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.sidebar.delete') }}</span>
        </button>
      </div>
    </Teleport>
    <NewMenu
      ref_key="newMenuRef"
      ref="newMenuRef"
      v-model:open="ariaExpanded"
      :anchor-el="anchorEl"
      :rail-collapsed="isRailCollapsed"
      @navigated="closeOverlay"
    />
    <AccountMenu
      v-if="!computedValue"
      v-model:open="isActive"
      :anchor-el="anchorEl2"
      :rail-collapsed="isRailCollapsed"
      @navigated="closeOverlay"
    />
    <WorkbenchSearchPalette v-if="computedValue" />
    <ConfirmDialog
      :open="!!state11"
      :title="t('index.deleteDialog.title')"
      :message="message"
      :loading="loading"
      @confirm="handleConfirm"
      @cancel="state11 = null"
    />
  </aside>
</template>

<style scoped>
.sh-sidebar {
  background: var(--sh-bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100vh;
  min-width: var(--sh-sidebar-cur-w,var(--sh-sidebar-w));
  position: relative;
  transition: width var(--sh-dur-panel) var(--sh-ease),min-width var(--sh-dur-panel) var(--sh-ease),opacity var(--sh-dur-hover) var(--sh-ease);
  width: var(--sh-sidebar-cur-w,var(--sh-sidebar-w));
}

.sh-sidebar.is-resizing {
  transition: none !important;
}

.sh-sidebar.is-will-collapse .sh-sidebar-panel {
  opacity: .56;
}

.sh-sidebar.is-collapsed {
  min-width: var(--sh-sidebar-collapsed-w);
  width: var(--sh-sidebar-collapsed-w);
}

.sh-grain-defs {
  height: 0;
  width: 0;
}

.sh-grain,
.sh-grain-defs {
  pointer-events: none;
  position: absolute;
}

.sh-grain {
  background: gray;
  filter: url(#sh-sidebar-paper-grain);
  inset: 0;
  opacity: .024;
  overflow: hidden;
  z-index: 0;
}

.sh-resize-handle {
  bottom: 0;
  cursor: col-resize;
  display: flex;
  justify-content: center;
  outline: none;
  position: absolute;
  right: -3px;
  top: 0;
  touch-action: none;
  width: 6px;
  z-index: 32;
}

.sh-resize-line {
  background: transparent;
  border-radius: 1px;
  height: 100%;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 2px;
}

.sh-resize-handle.is-dragging .sh-resize-line,
.sh-resize-handle:focus-visible .sh-resize-line,
.sh-resize-handle:hover .sh-resize-line {
  background: var(--border-hover);
}

.sh-rail {
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.sh-rail,
.sh-rail-top {
  align-items: center;
  display: flex;
  width: 100%;
}

.sh-rail-top {
  flex-shrink: 0;
  height: var(--titlebar-h,48px);
  justify-content: center;
  min-height: var(--titlebar-h,48px);
}

.sh-rail-brand-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  display: inline-flex;
  height: 32px;
  justify-content: center;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 32px;
}

.sh-rail-brand-btn:hover {
  background: var(--sh-sidebar-hover);
}

.sh-rail-brand-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-rail-actions {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--sp-1) 0;
}

.sh-rail-new-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  display: inline-flex;
  height: 32px;
  justify-content: center;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 32px;
}

.sh-rail-new-btn.is-active,
.sh-rail-new-btn:hover {
  background: var(--sh-sidebar-hover);
}

.sh-rail-new-btn:hover .sh-new-circle {
  transform: scale(1.06);
}

.sh-rail-new-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-rail-item-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  display: inline-flex;
  height: 32px;
  justify-content: center;
  margin-top: 4px;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 32px;
}

.sh-rail-item-btn:hover {
  background: var(--sh-sidebar-hover);
}

.sh-rail-item-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-rail-spacer {
  flex: 1;
}

.sh-rail-bottom {
  display: flex;
  padding: var(--sp-2) 0 var(--sp-3);
}

.sh-rail-avatar-btn,
.sh-rail-bottom {
  align-items: center;
  justify-content: center;
}

.sh-rail-avatar-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-bg-page);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  color: var(--text-0);
  cursor: pointer;
  display: inline-flex;
  height: 30px;
  overflow: hidden;
  padding: 0;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),transform var(--sh-dur-hover) var(--sh-ease);
  width: 30px;
}

.sh-rail-avatar-btn:hover {
  background: var(--sh-sidebar-hover);
  border-color: var(--border-hover);
}

.sh-rail-avatar-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-rail-tooltip {
  align-items: center;
  border-radius: var(--sh-radius-sm);
  color: var(--text-0);
  display: inline-flex;
  font: 500 12px/1.2 var(--font-body);
  gap: 8px;
  max-width: 280px;
  min-height: 28px;
  padding: 4px 10px;
  pointer-events: none;
  white-space: nowrap;
}

.sh-rail-tip-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sh-tip-fade-enter-active,
.sh-tip-fade-leave-active {
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
}

.sh-tip-fade-enter-from,
.sh-tip-fade-leave-to {
  opacity: 0;
}

.sh-sidebar-panel {
  background: transparent;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  position: relative;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
  z-index: 1;
}

.sh-sidebar-panel.is-floating {
  background: var(--sh-bg-sidebar-float);
  border-radius: 0;
  border-right: 1px solid var(--border);
  bottom: 0;
  left: 0;
  position: fixed;
  top: 0;
  z-index: calc(var(--wb-z-panel-drawer, 120) + 1);
}

:global(html[data-wb-mode=code]) {
  background: var(--wb-bg-sidebar);
  border-right-color: var(--wb-border);
}

.sh-sidebar-scrim {
  background: var(--scrim);
  inset: 0;
  position: fixed;
  z-index: var(--wb-z-panel-drawer,120);
}

.sh-scrim-enter-active,
.sh-scrim-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease);
}

.sh-scrim-enter-from,
.sh-scrim-leave-to {
  opacity: 0;
}

.sh-drawer-enter-active,
.sh-drawer-leave-active {
  transition: transform var(--sh-dur-panel) var(--sh-ease),opacity var(--sh-dur-panel) var(--sh-ease);
}

.sh-drawer-enter-from,
.sh-drawer-leave-to {
  opacity: 0;
  transform: translate(-16px);
}

.sh-sidebar-head {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  height: var(--titlebar-h,48px);
  justify-content: space-between;
  min-height: var(--titlebar-h,48px);
  padding: 0 10px 0 12px;
  position: relative;
  z-index: 1;
}

:global(html.os-darwin) {
  height: calc(var(--titlebar-h, 48px) + 24px);
  padding-top: 28px;
}

.sh-brand {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-0);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  gap: 8px;
  height: 30px;
  margin-left: -4px;
  padding: 0 7px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.sh-brand:hover {
  background: var(--sh-sidebar-hover);
}

.sh-brand:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-brand-logo {
  display: block;
  flex-shrink: 0;
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.sh-brand-name {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0;
}

.sh-sidebar-head-end {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 4px;
}

.sh-rail-mode {
  margin: 2px 0;
}

.sh-collapse-btn {
  opacity: .36;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.sh-sidebar:hover .sh-collapse-btn {
  opacity: .72;
}

.sh-collapse-btn:focus-visible,
.sh-collapse-btn:hover {
  background: var(--sh-sidebar-hover);
  color: var(--text-0);
  opacity: 1 !important;
}

.sh-sidebar-nav {
  flex-shrink: 0;
  gap: 2px;
  padding: 2px 10px 0;
  position: relative;
  z-index: 1;
}

.sh-nav-row {
  border-radius: 8px;
  font-size: 13.5px;
  height: 34px;
  min-height: 34px;
  padding: 0 8px;
}

.sh-nav-row:hover {
  background: var(--sh-sidebar-hover);
}

.sh-nav-row.is-active {
  background: var(--sh-sidebar-active);
}

.sh-nav-row:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-new-row {
  color: var(--text-0);
  font-weight: 500;
  gap: 9px;
}

.sh-new-circle {
  align-items: center;
  background: var(--action-primary);
  border-radius: 50%;
  color: var(--action-primary-text);
  display: inline-flex;
  flex-shrink: 0;
  height: 20px;
  justify-content: center;
  transition: transform var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 20px;
}

.sh-new-row:hover .sh-new-circle {
  background: var(--action-primary-hover);
  transform: scale(1.06);
}

.sh-search-row {
  color: var(--text-2);
}

.sh-search-row .sh-row-icon {
  color: var(--text-2);
  width: 20px;
}

.sh-search-row:hover .sh-row-icon {
  color: var(--text-0);
}

.sh-search-box {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border-focus);
  border-radius: 8px;
  box-shadow: 0 0 0 2px var(--button-focus);
  display: flex;
  gap: 7px;
  height: 34px;
  padding: 0 8px 0 10px;
}

.sh-search-icon {
  color: var(--text-2);
  flex-shrink: 0;
}

.sh-search-input {
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font: 400 var(--sh-font-sub)/1 var(--font-body);
  height: 100%;
  min-width: 0;
  outline: none;
}

.sh-search-input::-moz-placeholder {
  color: var(--text-3);
}

.sh-search-input::placeholder {
  color: var(--text-3);
}

.sh-search-clear {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  height: 20px;
  justify-content: center;
  padding: 0;
  width: 20px;
}

.sh-search-clear:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.sh-filter-wrap {
  flex-shrink: 0;
  gap: 4px;
  padding: 10px 8px 4px 10px;
  z-index: 1;
}

.sh-filter-track,
.sh-filter-wrap {
  align-items: center;
  display: flex;
  position: relative;
}

.sh-filter-track {
  background: var(--sh-sidebar-seg-track);
  border-radius: 8px;
  flex: 1 1 auto;
  flex-wrap: nowrap;
  height: 28px;
  min-width: 0;
  overflow-x: auto;
  padding: 2px;
  scrollbar-width: none;
}

.sh-filter-plus {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 28px;
  height: 28px;
  justify-content: center;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 28px;
}

.sh-filter-plus:hover {
  background: var(--sh-sidebar-hover,var(--bg-hover));
  color: var(--text-0);
}

.sh-filter-plus:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-filter-track::-webkit-scrollbar {
  display: none;
}

.sh-filter-pill {
  background: var(--sh-sidebar-seg-pill);
  border-radius: 6px;
  bottom: 2px;
  box-shadow: 0 0 0 1px var(--border);
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 2px;
  transition: transform var(--sh-dur-panel) var(--sh-ease),width var(--sh-dur-panel) var(--sh-ease),opacity var(--sh-dur-hover) var(--sh-ease);
  z-index: 0;
}

.sh-sidebar.is-resizing .sh-filter-pill {
  transition: none !important;
}

.sh-filter-chip {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  flex: 1 0 auto;
  font: 500 12px/1 var(--font-body);
  height: 24px;
  padding: 0 4px;
  position: relative;
  transition: color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
  z-index: 1;
}

.sh-filter-chip:hover {
  color: var(--text-0);
}

.sh-filter-chip.is-active {
  color: var(--text-0);
  font-weight: 600;
}

.sh-filter-chip:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-sidebar-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 10px 10px;
  position: relative;
  z-index: 1;
}

.sh-sidebar:hover .sh-sidebar-scroll::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
}

.sh-sidebar-scroll.fade-top.fade-bottom {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent);
  mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent);
}

.sh-sidebar-scroll.fade-top:not(.fade-bottom) {
  -webkit-mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000);
  mask-image: linear-gradient(180deg,transparent 0,#000 16px,#000);
}

.sh-sidebar-scroll.fade-bottom:not(.fade-top) {
  -webkit-mask-image: linear-gradient(180deg,#000 0,#000 calc(100% - 16px),transparent);
  mask-image: linear-gradient(180deg,#000 0,#000 calc(100% - 16px),transparent);
}

.sh-sticky-group {
  background: linear-gradient(to bottom,var(--sh-bg-sidebar) 76%,transparent 100%);
  color: var(--text-3);
  font-family: var(--font-content);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: .04em;
  padding: 12px 8px 6px;
  position: sticky;
  top: -4px;
  z-index: 3;
}

.sh-sidebar-panel.is-floating .sh-sticky-group {
  background: linear-gradient(to bottom,var(--sh-bg-sidebar-float) 76%,transparent 100%);
}

.sh-group:first-child .sh-sticky-group {
  padding-top: 6px;
}

.sh-item-row {
  border-radius: 8px;
  font-size: 14px;
  gap: 9px;
  height: 34px;
  min-height: 34px;
  padding: 0 6px 0 8px;
  position: relative;
}

.sh-item-row:hover {
  background: var(--sh-sidebar-hover);
  color: var(--text-0);
}

.sh-item-row .sh-row-title {
  font-family: var(--font-content);
  font-weight: 400;
}

.sh-item-row.is-active {
  background: var(--sh-sidebar-active);
  color: var(--text-0);
}

.sh-item-row.is-active .sh-row-title {
  font-weight: 500;
}

.sh-item-row.is-active:before {
  background: var(--text-0);
  border-radius: 2px;
  content: "";
  height: 16px;
  left: 2px;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
}

.sh-item-row:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-item-row .sh-row-tail {
  height: 24px;
  min-width: 24px;
  position: relative;
  width: 24px;
}

.sh-row-status {
  align-items: center;
  display: inline-flex;
  justify-content: center;
  pointer-events: none;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
}

.sh-thin-spinner {
  animation: sh-spin .85s linear infinite;
  border: 1.5px solid var(--border-strong);
  border-radius: 50%;
  border-top-color: var(--brand);
  height: 12px;
  width: 12px;
}

@keyframes sh-spin {
  to {
    transform: rotate(1turn);
  }
}

.sh-unread-dot {
  background: var(--brand);
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--brand-bg);
  height: 6px;
  width: 6px;
}

.sh-item-row.is-menu-open .sh-row-status,
.sh-item-row:focus-within .sh-row-status,
.sh-item-row:hover .sh-row-status {
  opacity: 0;
}

.sh-branch-toggle {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 20px;
  justify-content: center;
  padding: 0;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 20px;
}

.sh-branch-toggle:hover {
  background: var(--sh-sidebar-active);
  color: var(--text-0);
}

.sh-branch-toggle svg {
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.sh-branch-toggle.is-open svg {
  transform: rotate(90deg);
}

:global(html.lite) {
  transition: none;
}

.sh-row-more-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  inset: 0;
  justify-content: center;
  opacity: 0;
  padding: 0;
  pointer-events: none;
  position: absolute;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 24px;
}

.sh-item-row.is-menu-open .sh-row-more-btn,
.sh-item-row:focus-within .sh-row-more-btn,
.sh-item-row:hover .sh-row-more-btn {
  opacity: 1;
  pointer-events: auto;
}

.sh-row-more-btn:hover {
  background: var(--sh-sidebar-active);
  color: var(--text-0);
}

.sh-row-more-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-row.is-renaming {
  background: var(--sh-bg-page);
  box-shadow: inset 0 0 0 1px var(--border-focus);
  cursor: default;
}

.sh-rename-input {
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font: 500 14px/1 var(--font-content);
  height: 24px;
  min-width: 0;
  outline: none;
}

.sh-show-more-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  height: var(--sh-btn-h-sm);
  margin-top: var(--sp-2);
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.sh-show-more-btn:hover {
  background: var(--sh-sidebar-hover);
  color: var(--text-0);
}

.sh-empty-text {
  color: var(--text-3);
  font-family: var(--font-content);
  font-size: 14px;
  font-weight: 400;
  line-height: var(--sh-leading);
  padding: var(--sp-5) var(--sp-2);
}

.sh-sidebar-foot {
  border-top: 1px solid var(--border);
  flex-shrink: 0;
  padding: 8px 10px 10px;
  position: relative;
  z-index: 1;
}

.sh-account-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-0);
  cursor: pointer;
  display: flex;
  gap: 8px;
  min-height: 40px;
  padding: 6px 8px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.sh-account-btn.is-active,
.sh-account-btn:hover {
  background: var(--sh-sidebar-hover);
}

.sh-account-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sh-avatar {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  display: inline-flex;
  flex-shrink: 0;
  height: 30px;
  justify-content: center;
  overflow: hidden;
  width: 30px;
}

.sh-avatar-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.sh-avatar-initial {
  color: var(--text-0);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
}

.sh-account-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.sh-account-line {
  align-items: center;
  display: flex;
  gap: 5px;
  min-width: 0;
}

.sh-account-name {
  color: var(--text-0);
  flex: 0 1 auto;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.3;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sh-account-dot {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  line-height: 1;
}

.sh-account-plan {
  background: var(--brand-bg);
  border: 1px solid var(--brand);
  border-radius: var(--sh-radius-pill);
  color: var(--brand);
  flex-shrink: 0;
  font: 500 11px/1.35 var(--font-body);
  padding: 1px 6px;
}

:global(html[data-wb-mode=code]) {
  font-size: var(--wb-text-xs,12px);
}

.sh-account-plan.is-pro {
  background: var(--brand-bg);
  border-color: var(--brand);
  color: var(--brand);
}

.sh-account-cycle-track {
  background: var(--border);
  border-radius: 99px;
  display: block;
  height: 2px;
  overflow: hidden;
  width: 100%;
}

.sh-account-cycle-fill {
  background: var(--brand);
  border-radius: 99px;
  display: block;
  height: 100%;
  transition: width var(--sh-dur-panel) var(--sh-ease);
}

.sh-account-chevron {
  color: var(--text-3);
  flex-shrink: 0;
  transition: color var(--sh-dur-hover) var(--sh-ease);
}

.sh-account-btn:hover .sh-account-chevron {
  color: var(--text-1);
}

.sh-login-btn {
  font-size: 15px;
  font-weight: 500;
}

.sh-row-menu {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: var(--sp-1);
}

.sh-menu-item {
  font-size: var(--sh-font-sub);
}

.sh-menu-item.is-selected {
  color: var(--text-0);
  font-weight: 600;
}

.sh-menu-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
  padding: 6px var(--sp-2) 2px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}
</style>
