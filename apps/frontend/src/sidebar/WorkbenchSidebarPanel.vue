<script lang="ts">
import { BookOpenIcon, CalendarClockIcon, ChevronDownIcon, ClapperboardIcon, CodeIcon, EllipsisIcon, FolderIcon, FolderPlusIcon, Layers3Icon, ListFilterIcon, PinIcon, PlusIcon, SearchIcon, SquareTerminalIcon, StarIcon, Undo2Icon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { fn_y2e } from "@/shared/lib/theme.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_am } from "@/shared/lib/workbenchHost.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { openResume } from "@/workbench/lib/sessionJumps.js";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import ProjectSettingsDialog from "@/ssh/ProjectSettingsDialog.vue";
import { buildSessionTree, fn_Cd2, fn_Je, fn_Sd, fn_Sd2, fn_Wt, fn__d, fn_bd, fn_cd, fn_dd, fn_fd, fn_gd, fn_hd, fn_kd, fn_md, fn_pd, fn_ud, fn_vd, fn_wd, fn_yd, isLeadEnabled, noFolderText, projectTitle, scheduledText, sessionsText } from "@/ssh/lib/sessionSidebarState.js";
import { fn_Ed2, fn_Id, fn_Mi, fn_Nd as fn_Nd2, fn_Pd2, fn_assistantMessage, fn_xd } from "@/ssh/lib/sessionsStore.js";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";
import { appMode, modeOfSession, sessionsOfMode } from "@/sidebar/lib/appMode.js";
import { STATUSES, environmentsOf, sessionFilter } from "@/sidebar/lib/sessionFilter.js";
import SessionPrBadge from "@/sidebar/SessionPrBadge.vue";
import { watchSessionPullRequests } from "@/sidebar/lib/sessionPullRequests.js";
import SessionDelete from "@/sidebar/SessionDelete.vue";
import WorkbenchSessionMenu from "@/sidebar/WorkbenchSessionMenu.vue";
import ExportDialog from "@/workbench/ExportDialog.vue";
import { visibleHistory } from "@/shared/lib/conversationHistory.js";
import WorkbenchSidebarChildren from "@/sidebar/WorkbenchSidebarChildren.vue";
import { fn_Kd, fn_collabSessions } from "@/sidebar/lib/collabSessions.js";

const fluxgateWorkbenchSidebarCollabV2Text = 'fluxgate.workbench.sidebar-collab.v2';
function fn_Ad(arg) {
  try {
    const value = JSON.parse(arg?.getItem(fluxgateWorkbenchSidebarCollabV2Text) ?? '{}'),
      fn = arg2 => Array.isArray(arg2) ? [...new Set(arg2.filter(item => typeof item == 'string' && item.length > 0))] : [];
    return {
      expandedCollabParents: fn(value?.expandedCollabParents),
      expandedMembers: fn(value?.expandedMembers)
    };
  } catch {
    return {
      expandedCollabParents: [],
      expandedMembers: []
    };
  }
}
function fn_Bd(arg, arg2) {
  try {
    return arg?.setItem(fluxgateWorkbenchSidebarCollabV2Text, JSON.stringify(arg2)), !!arg;
  } catch {
    return false;
  }
}
function fn_ls(arg, arg2) {
  return `${arg}:${arg2}`;
}
function fn_zd(arg, arg2) {
  return !arg.expandedCollabParents.includes(arg2);
}
function fn_Od(arg, arg2) {
  const value = arg.expandedCollabParents.includes(arg2);
  return {
    ...arg,
    expandedCollabParents: value ? arg.expandedCollabParents.filter(expandedCollabParent => expandedCollabParent !== arg2) : [...arg.expandedCollabParents, arg2]
  };
}
function fn_jd(arg, arg2, arg3) {
  return arg.expandedCollabParents.includes(arg2) === true ? arg : {
    ...arg,
    expandedCollabParents: [...arg.expandedCollabParents, arg2]
  };
}
function fn_Fd(arg, arg2, arg3) {
  return arg.expandedMembers.includes(fn_ls(arg2, arg3));
}
function fn_Ud(arg, arg2, arg3) {
  const value = fn_ls(arg2, arg3),
    value2 = arg.expandedMembers.includes(value);
  return {
    ...arg,
    expandedMembers: value2 ? arg.expandedMembers.filter(expandedMember => expandedMember !== value) : [...arg.expandedMembers, value]
  };
}
function fn_Nd(arg, arg2, arg3, arg4) {
  const value = fn_ls(arg2, arg3);
  return arg.expandedMembers.includes(value) === arg4 ? arg : {
    ...arg,
    expandedMembers: arg4 ? [...arg.expandedMembers, value] : arg.expandedMembers.filter(expandedMember => expandedMember !== value)
  };
}
function fn_xs(arg, arg2, arg3) {
  const length = arg.length;
  for (let count = 1; count <= length; count += 1) {
    const value = ((arg2 + arg3 * count) % length + length) % length;
    if (!arg[value]) return value;
  }
  return arg2;
}
function fn_Is2(arg) {
  const index = arg.findIndex(item => !item);
  return index < 0 ? 0 : index;
}
function fn_qd2(arg, arg2, index) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) return null;
  if (arg.key === 'Escape' && arg.repeat) return {
    type: 'ignore'
  };
  if (arg.key === 'Escape') return {
    type: 'close'
  };
  if (!arg2.length) return null;
  switch (arg.key) {
    case 'ArrowDown':
      return {
        type: 'move',
        index: fn_xs(arg2, index, 1)
      };
    case 'ArrowUp':
      return {
        type: 'move',
        index: fn_xs(arg2, index, -1)
      };
    case 'Home':
      return {
        type: 'move',
        index: fn_Is2(arg2)
      };
    case 'End':
      {
        const value = [...arg2].reverse();
        return {
          type: 'move',
          index: arg2.length - 1 - fn_Is2(value)
        };
      }
    case 'Enter':
      return arg2[index] === false ? {
        type: 'select',
        index
      } : {
        type: 'ignore'
      };
  }
  if (/^[1-9]$/.test(arg.key) && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    const index2 = Number(arg.key) - 1;
    return index2 < arg2.length && !arg2[index2] ? {
      type: 'select',
      index: index2
    } : {
      type: 'ignore'
    };
  }
  return null;
}
const const_blockedReasonNeedsInput = {
  needs_input: 'wbInteg.blockedReason.needs_input',
  error: 'wbInteg.blockedReason.error',
  limit: 'wbInteg.blockedReason.limit',
  refusal: 'wbInteg.blockedReason.refusal'
};
function fn_wbIntegBlocked(arg) {
  return arg?.status ? arg.status !== 'blocked' ? `wbInteg.${arg.status}` : arg.reason && const_blockedReasonNeedsInput[arg.reason] || 'wbInteg.blocked' : null;
}
</script>

<script setup lang="ts">
const emit = defineEmits(['navigated', 'relocate']);
const {
  t
} = useI18n();
const route = useRoute();
const router = useRouter();
const workbenchHost = useWorkbenchHost();
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const sessionMarks = useSessionMarks();
const value = fn_collabSessions();
const root = ref(null);
const archived = ref(false);
const disabled = ref(false);
const id = ref(null);
const state2 = ref(null);
const editingId = ref(null);
const renameText = ref('');
const state3 = ref(200);
const ariaBusy = ref(false);
const state4 = reactive(new Set());
const prefs = ref(fn_dd(fn16()));
const state5 = ref(null);
const state6 = ref(null);
const state7 = ref(false);
let value2 = null;
let value3 = null;
const value4 = typeof navigator < 'u' && /Mac/i.test(navigator.platform ?? '') ? '⌘ K' : 'Ctrl K';
const org = ref(null);
const org2 = computed(() => org.value ? org.value : fn_hd(workbenchHost.settings.value?.account?.['sidebar.organization']));
watch(() => workbenchHost.settings.value?.account?.['sidebar.organization'], () => {
  org.value = null;
});
async function fn(value10) {
  const value11 = org2.value;
  org.value = value10;
  if (await workbenchHost.setSetting('sidebar.organization', value10)) {
    if (workbenchHost.settings.value) {
      org.value = value11;
    }
  } else {
    if (workbenchHost.settings.value) {
      org.value = null;
    }
  }
}
const computedValue = computed(() => new Set(org2.value.pinnedIds));
const unreadIds = computed(() => new Set(org2.value.unreadIds));
const computedValue2 = computed(() => new Set(org2.value.collapsedParents ?? []));
const isCollapsed = computed(() => org2.value.projectsCollapsed === true);
const modelValue = computed(() => org2.value.sortOverrides?.[sessionsText] ?? prefs.value.sortBy);
const order = computed(() => org2.value.sessionOrder.length ? org2.value.sessionOrder : prefs.value.order ?? []);
const state8 = ref([]);
const computedValue3 = computed(() => state8.value.filter(item => !item.archived && isLeadEnabled(item)).sort((value10, value11) => (Date.parse(value11.lastActiveAt ?? '') || 0) - (Date.parse(value10.lastActiveAt ?? '') || 0) || projectTitle(value10).localeCompare(projectTitle(value11), 'zh-Hans', {
  numeric: true
})));
const computedValue4 = computed(() => appMode.value === 'chat' ? [] : state8.value.filter(item => item.archived && isLeadEnabled(item)).sort((value10, value11) => (Date.parse(value11.lastActiveAt ?? '') || 0) - (Date.parse(value10.lastActiveAt ?? '') || 0)));
const value5 = {
  folder: FolderIcon,
  book: BookOpenIcon,
  code: CodeIcon,
  layers: Layers3Icon,
  star: StarIcon
};
function fn2(arg) {
  return value5[arg ?? 'folder'] ?? FolderIcon;
}
async function fn3() {
  try {
    state8.value = await sessionMarks.client().projects();
  } catch {}
}
function handleClick() {
  fn(fn_Cd2(org2.value));
}
function handleClick2() {
  emit('navigated');
  transcriptViewMode.openNewProject();
  if (!route.path.startsWith('/workbench')) {
    router.push('/workbench');
  }
}
function fn4(arg) {
  if (arg.leadSessionId) {
    fn26(arg.leadSessionId);
  } else {
    // Its lead session was deleted, or there never was one: the row starts a new session there.
    fn55(arg.id);
  }
}
const activeId = computed(() => typeof route.params.sessionId == 'string' && route.params.sessionId !== 'projects' ? route.params.sessionId : null);
const computedValue5 = computed(() => workbenchHost.listError.value);
const computedValue6 = computed(() => buildSessionTree(workbenchHost.sessions.value, org2.value.manualParents));
const state9 = ref(fn_Ad(fn16()));
function fn5(value10) {
  state9.value = value10;
  fn_Bd(fn16(), value10);
}
function fn6(arg) {
  return fn_zd(state9.value, arg);
}
function fn7(arg) {
  fn5(fn_Od(state9.value, arg));
}
function fn8(arg, arg2) {
  return fn_Fd(state9.value, arg, arg2);
}
function fn9(arg, arg2) {
  fn5(fn_Ud(state9.value, arg, arg2));
}
function fn10(arg) {
  return arg ? computedValue6.value.childrenByParent.get(arg) ?? [] : [];
}
const models = computed(() => workbenchHost.models.value?.models ? workbenchHost.models.value.models.map(model => ({
  id: model.id,
  label: model.label || model.id,
  provider: model.provider,
  efforts: model.efforts,
  defaultEffort: model.defaultEffort,
  available: model.available,
  reason: null,
  baseModel: model.baseModel ?? null,
  channelId: model.channelId ?? null,
  icon: model.icon ?? null
})) : []);
const computedValue7 = computed(() => {
  const map2 = new Map(),
    set2 = new Set(computedValue6.value.childrenByParent.keys());
  for (const item of Object.keys(value.state.snapshots)) {
    if (computedValue6.value.activeById.has(item)) {
      set2.add(item);
    }
  }
  for (const item of set2) {
    const directChildren = fn10(item);
    map2.set(item, fn_Kd({
      directChildren,
      snapshot: value.snapshotOf(item),
      models: models.value,
      unreadIds: unreadIds.value,
      activeId: activeId.value
    }));
  }
  return map2;
});
function fn11(arg) {
  return computedValue7.value.get(arg)?.collabMembers ?? [];
}
function fn12(arg) {
  if (!arg) return false;
  const value10 = computedValue7.value.get(arg);
  return value10 ? value10.ordinary.length > 0 || value10.collabMembers.length > 0 : fn10(arg).length > 0;
}
function fn13(arg) {
  const list = [],
    value10 = computedValue7.value.get(arg),
    value11 = value10 ? value10.ordinary : fn10(arg);
  function fn57(arg2, parentId, depth) {
    for (const child of arg2) {
      list.push({
        child,
        parentId,
        depth
      });
      if (!isParentCollapsed(child.id)) {
        fn57(fn10(child.id), child.id, depth + 1);
      }
    }
  }
  return fn57(value11, arg, 0), list;
}
function isParentCollapsed(arg) {
  return computedValue2.value.has(arg);
}
function handleToggleParentCollapsed(arg) {
  fn(fn_Sd2(org2.value, arg));
}
const computedValue8 = computed(() => {
  const set2 = new Set();
  for (const section of org2.value.sections) for (const sessionId of section.sessionIds) {
    if (computedValue6.value.activeById.has(sessionId) && !computedValue6.value.parentOf.has(sessionId)) {
      set2.add(sessionId);
    }
  }
  return set2;
});
// Kinds of environment exist only in the code mode; a chat has none.
const filterStatus = computed(() => prefs.value.status ?? 'all');
const filterEnvironment = computed(() => appMode.value === 'chat' ? 'all' : prefs.value.environment ?? 'all');
const environments = computed(() => appMode.value === 'chat' ? [] : environmentsOf(sessionsOfMode(workbenchHost.sessions.value, 'code').filter(item => !item.archivedAt), filterEnvironment.value));
const listFilter = computed(() => archived.value ? null : sessionFilter({ status: filterStatus.value, environment: filterEnvironment.value }, computedValue6.value.childrenByParent));
const computedValue9 = computed(() => org2.value.sections.map(section => {
  const value10 = section.sessionIds.map(sessionId => computedValue6.value.activeById.get(sessionId)).filter(item => !!item && !computedValue6.value.parentOf.has(item.id) && modeOfSession(item) === appMode.value && (listFilter.value?.(item) ?? true)),
    sortBy = section.sortBy ?? org2.value.sortOverrides?.[section.id] ?? 'updated',
    items = fn_Mi(value10, {
      sortBy,
      order: section.sessionIds,
      pinnedIds: org2.value.pinnedIds
    });
  return {
    section,
    items
  };
  // A section whose sessions all belong to the other mode, or do not fit the filter, would look empty here.
}).filter(({ section, items }) => items.length > 0 || !section.sessionIds.some(sessionId => computedValue8.value.has(sessionId))));
const computedValue10 = computed(() => {
  const set2 = new Set();
  for (const item of computedValue3.value) {
    if (item.leadSessionId) {
      set2.add(item.leadSessionId);
    }
  }
  return set2;
});
const computedValue11 = computed(() => {
  const set2 = new Set(computedValue8.value);
  for (const item of computedValue10.value) {
    set2.add(item);
  }
  return set2;
});
// Chats have no folder to group by.
const groupBy2 = computed(() => appMode.value === 'chat' ? 'date' : prefs.value.groupBy);
const computedValue12 = computed(() => fn_xd(sessionsOfMode(workbenchHost.sessions.value, appMode.value), workbenchHost.projects.value, {
  ...prefs.value,
  groupBy: groupBy2.value,
  sortBy: modelValue.value,
  order: order.value,
  archived: archived.value,
  pinnedIds: org2.value.pinnedIds,
  excludeIds: archived.value ? undefined : computedValue11.value,
  filter: listFilter.value,
  manualParents: org2.value.manualParents
}));
const value6 = computed(() => computedValue12.value.reduce((total, item) => total + item.items.length, 0));
const computedValue13 = computed(() => {
  let length = state3.value;
  return computedValue12.value.map(item => {
    const items = item.items.slice(0, Math.max(length, 0));
    return length -= items.length, {
      ...item,
      items
    };
  }).filter(item => item.items.length);
});
function isSpinning(arg) {
  return arg.state === 'running' || arg.state === 'starting' || arg.state === 'stopping';
}
function isSessionUnread(arg) {
  return unreadIds.value.has(arg.id) || arg.unread && arg.id !== activeId.value;
}
function fn14(arg) {
  return isSpinning(arg) ? 'running' : arg.state === 'waiting_approval' ? 'warn' : arg.state === 'error' ? 'error' : isSessionUnread(arg) ? 'unread' : isParentCollapsed(arg.id) ? fn_Id(arg.id, computedValue6.value.childrenByParent, unreadIds.value, activeId.value) : null;
}
function fn15(arg) {
  if (!arg.leadSessionId) return null;
  const value10 = computedValue6.value.activeById.get(arg.leadSessionId);
  return value10 ? fn14(value10) : isParentCollapsed(arg.leadSessionId) ? fn_Id(arg.leadSessionId, computedValue6.value.childrenByParent, unreadIds.value, activeId.value) : null;
}
function fn16() {
  try {
    return typeof window < 'u' ? window.localStorage : null;
  } catch {
    return null;
  }
}
function fn17(arg) {
  return arg.id === scheduledText ? t('workbenchLead.project.schedules') : arg.id === noFolderText ? t('workbenchShell.sidebar.noFolder') : groupBy2.value === 'date' ? t(`workbenchSession.groups.${arg.id}`) : arg.label || t('workbenchSession.folderGroup');
}
// The list can be up to 15 seconds old: a session that waits since then must not be missing.
function choose(filter) {
  fn18(filter);
  workbenchHost.refreshLists().catch(() => {});
}
function fn18(arg) {
  value2 ??= {
    prefs: prefs.value,
    org: org2.value
  };
  prefs.value = {
    ...prefs.value,
    ...arg
  };
  handleClick3();
}
function fn19(sortBy) {
  fn18({
    sortBy
  });
  fn(fn_Sd(org2.value, sessionsText, sortBy));
}
function handleClick3() {
  if (state7.value = !fn_cd(fn16(), prefs.value), !state7.value && (value2 = null, value3)) {
    const value10 = value3;
    value3 = null;
    fn(value10);
  }
}
function handleClick4() {
  if (value2) {
    prefs.value = value2.prefs;
    org.value = value2.org;
  }
  value2 = null;
  value3 = null;
  state7.value = false;
}
function fn20(arg, arg2) {
  const value10 = computedValue12.value.find(item => item.items.some(item2 => item2.id === arg));
  if (!value10?.items.some(arg3 => arg3.id === arg2) || arg === arg2) return;
  value2 ??= {
    prefs: prefs.value,
    org: org2.value
  };
  const value11 = value10.items.map(item => item.id),
    value12 = fn_Nd2(value11, arg, arg2),
    value13 = workbenchHost.sessions.value.map(session => session.id).filter(item => !value12.includes(item)),
    value14 = [...new Set([...(order.value ?? []), ...value13])].filter(item => !value12.includes(item)),
    order2 = [...value12, ...value14],
    value15 = fn_gd(org2.value, sessionsText, order2);
  prefs.value = {
    ...prefs.value,
    sortBy: 'manual',
    order: order2
  };
  org.value = value15;
  value3 = value15;
  handleClick3();
}
function fn21(arg, value10) {
  if (editingId.value || transcriptViewMode.actionPending.value) {
    arg.preventDefault();
    return;
  }
  state5.value = value10;
  state10.value = null;
  if (arg.dataTransfer) {
    arg.dataTransfer.effectAllowed = 'move';
    arg.dataTransfer.setData('text/plain', value10);
  }
}
function fn22(value10) {
  if (state5.value && computedValue12.value.some(item => item.items.some(item2 => item2.id === value10) && item.items.some(item2 => item2.id === state5.value))) {
    state6.value = value10;
  }
}
function handleDragend() {
  state5.value = null;
  state6.value = null;
}
function fn23(arg) {
  if (state5.value) {
    fn20(state5.value, arg);
  }
  handleDragend();
}
function fn24(arg, arg2) {
  if (!arg.altKey || !['ArrowUp', 'ArrowDown'].includes(arg.key) || arg.isComposing) return;
  const items = computedValue12.value.find(item => item.items.some(item2 => item2.id === arg2))?.items ?? [],
    value10 = items[items.findIndex(item => item.id === arg2) + (arg.key === 'ArrowUp' ? -1 : 1)];
  arg.preventDefault();
  arg.stopPropagation();
  if (value10) {
    fn20(arg2, value10.id);
  }
}
function fn25(arg) {
  if (state4.has(arg)) {
    state4.delete(arg);
  } else {
    state4.add(arg);
  }
}
async function handleClick5() {
  ariaBusy.value = true;
  try {
    await Promise.all([workbenchHost.refreshLists(), fn3()]);
  } catch {} finally {
    ariaBusy.value = false;
  }
}
function handleClick6() {
  emit('navigated');
  transcriptViewMode.openDraft();
  if (route.path !== '/workbench') {
    router.push('/workbench');
  }
}
function handleClick7() {
  transcriptViewMode.openSearch();
}
function fn26(value10) {
  state10.value = null;
  if (unreadIds.value.has(value10)) {
    fn(fn_pd(org2.value, value10));
  }
  !(value10 === activeId.value && route.path === `/workbench/${value10}`) && (workbenchHost.activeSessionId.value = value10, emit('navigated'), router.push({
    path: `/workbench/${value10}`
  }));
}
// Alt+click opens the session beside the current one, Ctrl+click (Cmd on a Mac) in its own window; both are also in the menu.
const modified = event => event.altKey || event.ctrlKey || event.metaKey;
function handleSelect(event, session) {
  if (modified(event) && !fn52(session)) {
    state2.value = null;
    event.altKey ? fn27(session) : openWindowFromRow(session);
  } else fn26(session.id);
}
async function openWindowFromRow(session) {
  await fn28(session);
  if (id.value === session.id) {
    id.value = null;
    state2.value = t('workbenchSplit.windowFailed');
  }
}
function handleSelectChild(arg, arg2, arg3 = false, event) {
  if (event && modified(event)) return handleSelect(event, arg2);
  if (state10.value = null, unreadIds.value.has(arg2.id) && fn(fn_pd(org2.value, arg2.id)), arg3 || value.isCollabSession(arg2)) {
    fn26(arg2.id);
    return;
  }
  const value10 = computedValue6.value.activeById.get(arg);
  if (value10 && (value10.role === 'lead' || arg2.parentSessionId === value10.id)) {
    sessionMarks.requestOpenSide(value10.id, arg2.id);
    workbenchHost.activeSessionId.value = value10.id;
    emit('navigated');
    router.push({
      path: `/workbench/${value10.id}`
    });
    return;
  }
  fn26(arg2.id);
}
function fn27(arg) {
  if (state10.value = null, !activeId.value || arg.id === activeId.value) return fn26(arg.id);
  emit('navigated');
  router.push({
    path: `/workbench/${activeId.value}`,
    query: {
      splitSession: arg.id
    }
  });
}
async function fn28(arg) {
  id.value = null;
  const openSessionWindow = fn_am()?.openSessionWindow;
  if (!openSessionWindow) {
    id.value = arg.id;
    return;
  }
  try {
    if (!(await openSessionWindow(arg.id)).ok) {
      id.value = arg.id;
      return;
    }
    state10.value = null;
  } catch {
    id.value = arg.id;
  }
}
const state10 = ref(null);
function fn29(arg, session, containerKey, siblingIds) {
  disabled.value = false;
  state11.value = null;
  state13.value = null;
  id.value = null;
  state10.value = {
    session,
    x: arg.clientX,
    y: arg.clientY,
    containerKey,
    siblingIds,
    triggerEl: arg.currentTarget,
    focusLast: false
  };
}
let value7 = null;
function fn30(arg, arg2) {
  value7 = arg2 ? arg.currentTarget : null;
}
function fn31(arg, session, containerKey, siblingIds, focusLast = false) {
  const currentTarget = arg.currentTarget;
  if (currentTarget && value7 === currentTarget && !focusLast) {
    value7 = null;
    return;
  }
  if (value7 = null, disabled.value = false, state11.value = null, state13.value = null, id.value = null, state10.value?.session.id === session.id && !focusLast) {
    state10.value = null;
    return;
  }
  const value10 = currentTarget?.getBoundingClientRect();
  state10.value = {
    session,
    x: value10 ? value10.right + 4 : 200,
    y: value10 ? value10.top : 120,
    containerKey,
    siblingIds,
    triggerEl: currentTarget,
    focusLast
  };
}
function handleClose(arg = false) {
  const triggerEl = state10.value?.triggerEl;
  state10.value = null;
  id.value = null;
  if (arg && triggerEl?.isConnected) {
    triggerEl.focus();
  }
}
const computedValue14 = computed(() => state10.value ? state10.value.siblingIds.indexOf(state10.value.session.id) : -1);
const canMoveUp = computed(() => !!state10.value?.containerKey && computedValue14.value > 0);
const canMoveDown = computed(() => !!state10.value?.containerKey && computedValue14.value >= 0 && computedValue14.value < (state10.value?.siblingIds.length ?? 0) - 1);
const exportSessionId = ref(null);
const currentSectionId = computed(() => {
  const id4 = state10.value?.session.id;
  return id4 ? org2.value.sections.find(section => section.sessionIds.includes(id4))?.id ?? null : null;
});
const parentCandidates = computed(() => state10.value ? fn_Ed2(state10.value.session.id, workbenchHost.sessions.value, org2.value, 10) : []);
async function fn32(arg) {
  state2.value = null;
  try {
    const value10 = await workbenchHost.api.events(arg.id, 0),
      fromMessageId = fn_assistantMessage(visibleHistory(value10));
    if (!fromMessageId) {
      state2.value = t('workbenchSession.forkFailed');
      return;
    }
    const value11 = await workbenchHost.command({
        type: 'session.fork',
        sessionId: arg.id,
        fromMessageId,
        ...(arg.title ? {
          title: t('workbenchSession.forkName', {
            title: arg.title
          })
        } : {})
      }),
      value12 = value11.ok && value11.data && typeof value11.data.sessionId == 'string' ? value11.data.sessionId : null;
    if (value12) {
      await workbenchHost.refreshLists().catch(() => {});
      fn26(value12);
    } else {
      state2.value = t('workbenchSession.forkFailed');
    }
  } catch {
    state2.value = t('workbenchSession.forkFailed');
  }
}
function fn33(arg) {
  const value10 = state10.value;
  if (!value10 || !value10.containerKey) return;
  const value11 = fn_Pd2(value10.siblingIds, value10.session.id, arg);
  if (value11) if (value10.containerKey === sessionsText) {
    const value12 = workbenchHost.sessions.value.map(session => session.id).filter(item => !value11.includes(item)),
      value13 = [...new Set([...order.value, ...value12])].filter(item => !value11.includes(item)),
      order2 = [...value11, ...value13];
    prefs.value = {
      ...prefs.value,
      sortBy: 'manual',
      order: order2
    };
    handleClick3();
    fn(fn_gd(org2.value, sessionsText, order2));
  } else {
    fn(fn_gd(org2.value, value10.containerKey, value11));
  }
}
function handleAction(arg) {
  const value10 = state10.value;
  if (!value10) return;
  const session = value10.session;
  if (arg === 'openWindow') {
    fn28(session);
    return;
  }
  state10.value = null;
  if (arg === 'openSplit') {
    fn27(session);
  } else {
    if (arg === 'pin') {
      fn(fn_md(org2.value, session.id));
    } else {
      if (arg === 'unread') {
        fn(fn_vd(org2.value, session.id));
      } else {
        if (arg === 'rename') {
          handleBeginRename(session);
        } else {
          if (arg === 'export') {
            exportSessionId.value = session.id;
          } else if (arg === 'fork') {
            fn32(session);
          } else {
            if (arg === 'relocate') {
              emit('relocate', session);
              transcriptViewMode.requestRelocate(session);
            } else {
              if (arg === 'moveUp') {
                state10.value = value10;
                fn33('up');
                state10.value = null;
              } else {
                if (arg === 'moveDown') {
                  state10.value = value10;
                  fn33('down');
                  state10.value = null;
                } else {
                  if (arg === 'archive' || arg === 'restore') {
                    fn53(session);
                  } else {
                    if (arg === 'delete') {
                      fn56(session);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
function handleMoveToSection(arg) {
  const id4 = state10.value?.session.id;
  state10.value = null;
  if (id4) {
    fn(fn_wd(org2.value, id4, arg));
  }
}
function handleCreateSection(arg) {
  const id4 = state10.value?.session.id;
  state10.value = null;
  const value10 = fn_fd(org2.value, arg, id4);
  if (value10) {
    fn(value10.org);
  }
}
function handleMoveUnder(arg) {
  const id4 = state10.value?.session.id;
  state10.value = null;
  if (id4) {
    fn(fn_kd(org2.value, id4, arg));
  }
}
const state11 = ref(null);
const id2 = ref(null);
const state12 = ref('');
const projectId = ref(null);
const projectTitle2 = computed(() => {
  const value10 = state8.value.find(item => item.id === projectId.value);
  return value10 ? projectTitle(value10) : workbenchHost.projects.value.find(project => project.id === projectId.value)?.title ?? '';
});
const models2 = computed(() => workbenchHost.models.value?.models ? workbenchHost.models.value.models.map(model => ({
  id: model.id,
  label: model.label || model.id,
  provider: model.provider,
  efforts: model.efforts,
  defaultEffort: model.defaultEffort,
  available: model.available,
  reason: null
})) : null);
const runnerEfforts = computed(() => workbenchHost.models.value?.runnerEfforts ?? workbenchHost.runnerInfo.value?.efforts ?? []);
function fn34(arg, project) {
  state10.value = null;
  state13.value = null;
  disabled.value = false;
  state11.value = {
    project,
    x: arg.clientX,
    y: arg.clientY,
    triggerEl: arg.currentTarget
  };
}
function fn35(arg, project) {
  const currentTarget = arg.currentTarget;
  if (currentTarget && value7 === currentTarget) {
    value7 = null;
    return;
  }
  if (value7 = null, state10.value = null, state13.value = null, disabled.value = false, state11.value?.project.id === project.id) {
    state11.value = null;
    return;
  }
  const value10 = currentTarget?.getBoundingClientRect(),
    value11 = value10 ? value10.right + 4 : 200,
    value12 = value10 ? value10.top : 120;
  state11.value = {
    project,
    x: value11,
    y: value12,
    triggerEl: currentTarget
  };
}
function fn36(arg = true) {
  const triggerEl = state11.value?.triggerEl;
  state11.value = null;
  if (arg && triggerEl?.isConnected) {
    nextTick(() => triggerEl.focus());
  }
}
function fn37(arg) {
  state11.value = null;
  projectId.value = arg.id;
}
async function fn38(arg) {
  state11.value = null;
  id2.value = arg.id;
  state12.value = projectTitle(arg);
  await nextTick();
  const value10 = root.value?.querySelector('[data-project-rename-input]');
  value10?.focus();
  value10?.select();
}
async function fn39(arg) {
  if (id2.value !== arg.id) return;
  const title = fn_Wt(state12.value);
  id2.value = null;
  if (!(!title || title === projectTitle(arg)) && (await workbenchHost.command({
    type: 'project.rename',
    projectId: arg.id,
    title
  })).ok) {
    await sessionMarks.projectChanged(arg.id);
    await handleClick5();
  }
}
async function fn40(arg) {
  state11.value = null;
  try {
    await sessionMarks.client().projectCommand(arg.id, 'project.archive');
    await sessionMarks.projectChanged(arg.id);
    await handleClick5();
  } catch {}
}
async function fn41(arg) {
  try {
    await sessionMarks.client().projectCommand(arg.id, 'project.unarchive');
    await sessionMarks.projectChanged(arg.id);
    await handleClick5();
  } catch {}
}
function handleChanged() {
  sessionMarks.projectChanged(projectId.value);
  handleClick5();
}
const state13 = ref(null);
const id3 = ref(null);
const name = ref('');
function fn42(arg) {
  fn(fn_yd(org2.value, arg));
}
function fn43(arg, section) {
  state10.value = null;
  state11.value = null;
  disabled.value = false;
  state13.value = {
    section,
    x: arg.clientX,
    y: arg.clientY,
    triggerEl: arg.currentTarget
  };
}
function fn44(arg, section) {
  const currentTarget = arg.currentTarget;
  if (currentTarget && value7 === currentTarget) {
    value7 = null;
    return;
  }
  if (value7 = null, state10.value = null, state11.value = null, disabled.value = false, state13.value?.section.id === section.id) {
    state13.value = null;
    return;
  }
  const value10 = currentTarget?.getBoundingClientRect(),
    value11 = value10 ? value10.right + 4 : 200,
    value12 = value10 ? value10.top : 120;
  state13.value = {
    section,
    x: value11,
    y: value12,
    triggerEl: currentTarget
  };
}
function fn45(arg = true) {
  const triggerEl = state13.value?.triggerEl;
  state13.value = null;
  if (arg && triggerEl?.isConnected) {
    nextTick(() => triggerEl.focus());
  }
}
async function fn46(arg) {
  state13.value = null;
  id3.value = arg.id;
  name.value = arg.name;
  await nextTick();
  const value10 = root.value?.querySelector('[data-section-rename-input]');
  value10?.focus();
  value10?.select();
}
function fn47(arg) {
  if (id3.value !== arg.id) return;
  const value10 = fn_Wt(name.value);
  id3.value = null;
  if (value10 && value10 !== arg.name) {
    fn(fn__d(org2.value, arg.id, value10));
  }
}
function fn48(arg) {
  state13.value = null;
  fn(fn_Sd(org2.value, arg, 'updated'));
}
function fn49(arg) {
  state13.value = null;
  fn(fn_bd(org2.value, arg));
}
function fn50() {
  disabled.value = false;
  nextTick(() => root.value?.querySelector('[data-testid="workbench-sidebar-organize"]')?.focus());
}
async function fn51(arg = false) {
  state10.value = null;
  state11.value = null;
  state13.value = null;
  disabled.value = true;
  await nextTick();
  await nextTick();
  const element = document.querySelector('[data-testid="workbench-sidebar-organize-menu"]'),
    value10 = Array.from(element?.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]') ?? []);
  (arg ? value10.at(-1) : value10[0])?.focus();
}
function handleKeydown(arg) {
  const currentTarget = arg.currentTarget,
    value10 = Array.from(currentTarget.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]')).filter(item => item.getAttribute('aria-disabled') !== 'true'),
    value11 = fn_qd2(arg, value10.map(() => false), value10.indexOf(document.activeElement));
  if (arg.key === 'Tab' && !arg.isComposing) {
    arg.preventDefault();
    arg.stopPropagation();
    fn50();
    return;
  }
  if (value11) {
    arg.preventDefault();
    arg.stopPropagation();
    if (value11.type === 'close') {
      fn50();
    } else {
      if (value11.type === 'move') {
        value10[value11.index]?.focus();
      } else {
        if (value11.type === 'select') {
          value10[value11.index]?.click();
        }
      }
    }
  }
}
async function handleBeginRename(arg) {
  state10.value = null;
  editingId.value = arg.id;
  renameText.value = arg.title;
  await nextTick();
  const value10 = root.value?.querySelector('[data-rename-input]');
  value10?.focus();
  value10?.select();
}
async function handleFinishRename(arg) {
  if (editingId.value !== arg.id) return;
  const value10 = fn_ud(renameText.value);
  editingId.value = null;
  if (value10 && value10 !== arg.title) {
    await transcriptViewMode.rename(arg.id, value10);
  }
}
function fn52(arg) {
  return fn_Je(arg);
}
async function fn53(arg) {
  state10.value = null;
  if (fn52(arg)) {
    if (await transcriptViewMode.restore(arg)) {
      fn26(arg.id);
    }
  } else {
    if (await transcriptViewMode.archive(arg)) {
      workbenchHost.refreshSettings();
    }
  }
}
const computedValue15 = computed(() => groupBy2.value === 'project' && !archived.value);
function fn54(arg) {
  emit('navigated');
  sessionMarks.openSchedules(arg);
  if (!route.path.startsWith('/workbench')) {
    router.push('/workbench');
  }
}
function handleClick8() {
  emit('navigated');
  state10.value = null;
  fn_y2e(router, 'create');
}
const state14 = ref(null);
function fn55(arg) {
  emit('navigated');
  state10.value = null;
  const value10 = workbenchHost.sessions.value.some(session => session.projectId === arg && session.noFolder) ? null : workbenchHost.projects.value.find(project => project.id === arg);
  transcriptViewMode.openDraft(value10 ? {
    displayPath: value10.rootPath,
    projectId: value10.id
  } : null);
  if (route.path !== '/workbench') {
    router.push('/workbench');
  }
}
const state15 = ref(null);
const deleteRef = ref(null);
async function fn56(arg) {
  state10.value = null;
  state15.value = {
    id: arg.id,
    title: arg.title
  };
  await nextTick();
  await nextTick();
  deleteRef.value?.ask();
}
async function deleteRecord(sessionId) {
  const value10 = await workbenchHost.command({
    type: 'session.delete',
    sessionId
  });
  if (!value10.ok) {
    if (value10.error.code === 'CONFIRMATION_REQUIRED' && value10.error.hint === 'confirm_delete_files') {
      const value11 = value10.error.detail ? Number.parseInt(value10.error.detail, 10) : Number.NaN,
        title = state15.value?.title ?? workbenchHost.sessions.value.find(session => session.id === sessionId)?.title ?? '';
      transcriptViewMode.requestScratchDeleteConfirm({
        id: sessionId,
        title
      }, Number.isFinite(value11) && value11 > 0 ? value11 : null);
      return;
    }
    throw new Error(value10.error.code);
  }
  if (activeId.value === sessionId) {
    router.push('/workbench');
  }
  await Promise.all([handleClick5(), workbenchHost.refreshSettings()]);
}
watch([transcriptViewMode.revealSession, activeId, computedValue6], async ([arg, arg2, arg3]) => {
  if (!arg || arg.id !== arg2 || !arg3.activeById.has(arg2)) return;
  const set2 = new Set();
  let value10 = arg2;
  for (; arg3.parentOf.has(value10);) {
    value10 = arg3.parentOf.get(value10);
    set2.add(value10);
  }
  archived.value = false;
  const value11 = org2.value,
    collapsedParents = (value11.collapsedParents ?? []).filter(collapsedParent => !set2.has(collapsedParent)),
    sections = value11.sections.map(section => section.collapsed && section.sessionIds.includes(value10) ? {
      ...section,
      collapsed: false
    } : section),
    projectsCollapsed = value11.projectsCollapsed && !computedValue10.value.has(value10);
  if (collapsedParents.length !== (value11.collapsedParents?.length ?? 0) || sections.some((section, index) => section !== value11.sections[index]) || projectsCollapsed !== value11.projectsCollapsed) {
    fn({
      ...value11,
      collapsedParents,
      sections,
      projectsCollapsed
    });
  }
  const value12 = computedValue7.value.get(value10);
  if (value12?.collabSessionIds.has(arg2)) {
    let value14 = fn_jd(state9.value, value10);
    const value15 = value12.collabMembers.find(collabMember => collabMember.tasks.some(task => task.session.id === arg2));
    if (value15 && value15.tasks.length >= 2) {
      value14 = fn_Nd(value14, value10, value15.memberKey, true);
    }
    if (value14 !== state9.value) {
      fn5(value14);
    }
  }
  await nextTick();
  const value13 = computedValue12.value.find(item => item.items.some(item2 => item2.id === value10));
  if (value13) {
    state4.delete(value13.id);
  }
  if (!computedValue13.value.some(item => item.items.some(item2 => item2.id === value10)) && value13) {
    state3.value = value6.value;
  }
  await nextTick();
  root.value?.querySelector(`[data-session-row="${arg2}"], [data-project-open][aria-current="page"]`)?.scrollIntoView?.({
    block: 'nearest'
  });
  if (transcriptViewMode.revealSession.value === arg) {
    transcriptViewMode.revealSession.value = null;
  }
}, {
  flush: 'post'
});
watch(activeId, arg => {
  if (arg && unreadIds.value.has(arg)) {
    fn(fn_pd(org2.value, arg));
  }
});
watch([archived, groupBy2, modelValue, listFilter], () => {
  state3.value = 200;
  state10.value = null;
});
watch(() => sessionMarks.state.projectTick, () => {
  fn3();
});
watch(() => workbenchHost.projects.value.length, () => {
  fn3();
});
watch([() => [...computedValue6.value.childrenByParent.keys()], activeId], ([arg, arg2]) => {
  const set2 = new Set(arg);
  if (arg2) {
    set2.add(arg2);
    const value10 = computedValue6.value.parentOf.get(arg2);
    if (value10) {
      set2.add(value10);
    }
  }
  for (const item of set2) {
    value.ensureLoaded(workbenchHost.api, item);
  }
}, {
  immediate: true
});
let value8 = null;
const value9 = workbenchHost.onEvents((arg, arg2) => {
  const {
    sawCallUpdate,
    needsListRefresh
  } = value.applyEvents(arg, arg2);
  if (needsListRefresh) {
    workbenchHost.refreshLists().catch(() => {});
    if ((value.snapshotOf(arg)?.calls ?? []).some(call => (call.status === 'running' || call.status === 'retrying') && !call.childSessionId) && !value8) {
      value8 = setTimeout(() => {
        value8 = null;
        workbenchHost.refreshLists().catch(() => {});
      }, 600);
    }
  }
  if (sawCallUpdate && !value.snapshotOf(arg)) {
    value.ensureLoaded(workbenchHost.api, arg, {
      force: true
    });
  }
});
let pullRequestWatch = null;
watch(() => workbenchHost.accountId.value, (accountId, previous) => {
  if (previous && accountId !== previous) pullRequestWatch?.reset();
});
onBeforeUnmount(() => pullRequestWatch?.stop());
onMounted(() => {
  pullRequestWatch = watchSessionPullRequests(workbenchHost);
  handleClick5();
  workbenchHost.refreshSettings();
});
onBeforeUnmount(() => {
  if (value8) {
    clearTimeout(value8);
    value8 = null;
  }
  value9();
});
</script>

<template>
  <div ref_key="root" ref="root" class="wb-side" data-testid="workbench-sidebar" :aria-busy="ariaBusy">
    <div class="wb-side__nav sh-list">
      <button
        type="button"
        class="sh-row sh-nav-row wb-side__new"
        data-testid="workbench-sidebar-new"
        @click="handleClick6"
      >
        <span class="sh-new-circle sh-no-lite-anim" aria-hidden="true">
          <PlusIcon :size="16" :stroke-width="1.75" />
        </span>
        <span class="sh-row-title">{{ t('workbenchSession.new') }}</span>
      </button>
      <WbTooltip :text="t('workbenchResume.entry')">
        <button
          type="button"
          class="wb-side__resume"
          data-testid="workbench-sidebar-resume"
          :aria-label="t('workbenchResume.entry')"
          @click="openResume()"
        >
          <SquareTerminalIcon :size="15" :stroke-width="1.75" />
        </button>
      </WbTooltip>
      <button
        type="button"
        class="sh-row sh-nav-row"
        data-testid="workbench-sidebar-search-trigger"
        @click="handleClick7"
      >
        <span class="sh-row-icon">
          <SearchIcon :size="16" :stroke-width="1.75" />
        </span>
        <span class="sh-row-title">{{ t('workbenchShell.sidebar.search') }}</span>
        <WbKbd class="wb-side__kbd" aria-hidden="true">{{ value4 }}</WbKbd>
      </button>
      <button
        type="button"
        class="sh-row sh-nav-row"
        data-testid="workbench-sidebar-schedules"
        @click="fn54(null)"
      >
        <span class="sh-row-icon">
          <CalendarClockIcon :size="16" :stroke-width="1.75" />
        </span>
        <span class="sh-row-title">{{ t('workbenchLead.project.schedules') }}</span>
      </button>
      <button
        type="button"
        class="sh-row sh-nav-row"
        data-testid="workbench-sidebar-switch-create"
        data-legacy-studio-entry=""
        @click="handleClick8"
      >
        <span class="sh-row-icon">
          <ClapperboardIcon :size="16" :stroke-width="1.75" />
        </span>
        <span class="sh-row-title">{{ t('workbenchShell.mode.enterCreate') }}</span>
      </button>
    </div>
    <WbScrollArea scroll-fade="" class="wb-side__list" data-testid="workbench-sidebar-list">
      <section v-if="!archived &amp;&amp; appMode === 'code'" class="wb-side__section" data-testid="workbench-sidebar-projects-section">
        <WbCollapsible :open="!isCollapsed">
          <div class="sh-list">
            <button
              v-if="!computedValue3.length"
              type="button"
              class="sh-row wb-side__empty-project-btn"
              data-testid="workbench-sidebar-projects-empty-new"
              @click="handleClick2"
            >
              <span class="sh-row-icon">
                <FolderPlusIcon :size="15" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ t('workbenchShell.sidebar.newProject') }}</span>
            </button>
            <template v-for="item in computedValue3" :key="item.id">
              <div
                class="wb-side__row wb-side__project-row"
                :class="{ 'is-active': !!item.leadSessionId &amp;&amp; item.leadSessionId === activeId, 'is-menu-open': state11?.project.id === item.id, 'is-renaming': id2 === item.id }"
                :data-project-row="item.id"
                @contextmenu.prevent.stop="fn34($event, item)"
              >
                <form v-if="id2 === item.id" class="wb-side__rename" @submit.prevent="fn39(item)">
                  <input
                    v-model="state12"
                    data-project-rename-input=""
                    maxlength="60"
                    class="sh-rename-input wb-side__rename-input"
                    :aria-label="t('workbenchSession.rename')"
                    @keydown.esc.stop.prevent="id2 = null"
                    @blur="fn39(item)"
                  >
                </form>
                <template v-else>
                  <button
                    v-if="item.leadSessionId &amp;&amp; fn12(item.leadSessionId)"
                    type="button"
                    class="wb-side__tree-toggle"
                    :aria-expanded="!isParentCollapsed(item.leadSessionId)"
                    :aria-label="t(isParentCollapsed(item.leadSessionId) ? 'workbenchSession.expandChildren' : 'workbenchSession.collapseChildren')"
                    :data-parent-toggle="item.leadSessionId"
                    @click.stop="$event => item.leadSessionId &amp;&amp; handleToggleParentCollapsed(item.leadSessionId)"
                  >
                    <ChevronDownIcon
                      :size="12"
                      :stroke-width="1.85"
                      class="wb-side__chev"
                      :class="{ 'is-collapsed': isParentCollapsed(item.leadSessionId) }"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    class="sh-row wb-side__select"
                    :class="{ 'has-tree-toggle': !!(item.leadSessionId &amp;&amp; fn12(item.leadSessionId)) }"
                    :aria-current="item.leadSessionId &amp;&amp; item.leadSessionId === activeId ? 'page' : undefined"
                    :title="projectTitle(item)"
                    :data-project-open="item.id"
                    :data-testid="`workbench-project-${item.id}`"
                    @click="fn4(item)"
                  >
                    <span class="wb-side__proj-icon" aria-hidden="true">
                      <component :is="fn2(item.icon)" :size="15" :stroke-width="1.75" />
                    </span>
                    <span class="sh-row-title">{{ projectTitle(item) }}</span>
                    <span v-if="item.paused" class="wb-side__badge">{{ t('workbenchLead.project.paused') }}</span>
                  </button>
                  <SessionPrBadge v-if="item.leadSessionId" :session-id="item.leadSessionId" />
                  <span class="wb-side__tail">
                    <span class="wb-side__status-slot" aria-hidden="true">
                      <span v-if="fn15(item) === 'running'" class="wb-side__spinner sh-no-lite-anim" />
                      <span v-else-if="fn15(item) === 'warn'" class="wb-side__dot is-warn" />
                      <span v-else-if="fn15(item) === 'error'" class="wb-side__dot is-error" />
                      <span v-else-if="fn15(item) === 'unread'" class="wb-side__dot" />
                    </span>
                    <button
                      type="button"
                      class="wb-side__more"
                      :data-project-menu="item.id"
                      :aria-label="t('workbenchSession.more', { title: projectTitle(item) })"
                      aria-haspopup="menu"
                      :aria-expanded="state11?.project.id === item.id"
                      @pointerdown="fn30($event, state11?.project.id === item.id)"
                      @click.stop="fn35($event, item)"
                    >
                      <EllipsisIcon :size="15" :stroke-width="1.75" />
                    </button>
                  </span>
                </template>
              </div>
              <WbCollapsible
                v-if="item.leadSessionId &amp;&amp; fn12(item.leadSessionId)"
                :open="!isParentCollapsed(item.leadSessionId)"
              >
                <WorkbenchSidebarChildren
                  :parent-id="item.leadSessionId"
                  :parent-collapsed="isParentCollapsed(item.leadSessionId)"
                  :ordinary-rows="fn13(item.leadSessionId)"
                  :collab-members="fn11(item.leadSessionId)"
                  :collab-collapsed="fn6(item.leadSessionId)"
                  :is-member-expanded="arg => fn8(item.leadSessionId, arg)"
                  :children-count-of="arg => fn10(arg).length"
                  :is-parent-collapsed="isParentCollapsed"
                  :active-id="activeId"
                  :editing-id="editingId"
                  :rename-text="renameText"
                  @update:renameText="renameText = $event"
                  :session-menu-session-id="state10?.session.id ?? null"
                  :action-pending="transcriptViewMode.actionPending.value"
                  :is-spinning="isSpinning"
                  :is-session-unread="isSessionUnread"
                  @toggle-parent-collapsed="handleToggleParentCollapsed"
                  @toggle-collab-group="fn7(item.leadSessionId)"
                  @toggle-collab-member="fn9(item.leadSessionId, $event)"
                  @select-child="handleSelectChild"
                  @open-menu-at="(arg, arg2) => fn29(arg, arg2, null, [])"
                  @open-menu-from-button="(arg, arg2) => fn31(arg, arg2, null, [])"
                  @begin-rename="handleBeginRename"
                  @finish-rename="handleFinishRename"
                  @cancel-rename="editingId = null"
                />
                <template #trigger>
                  <span class="wb-side__hidden-trigger" />
                </template>
              </WbCollapsible>
            </template>
          </div>
          <template #trigger>
            <div class="wb-side__sec-head">
              <button
                type="button"
                class="wb-side__sec-toggle"
                :aria-expanded="!isCollapsed"
                :aria-label="t(isCollapsed ? 'workbenchShell.sidebar.expandProjects' : 'workbenchShell.sidebar.collapseProjects')"
                data-testid="workbench-sidebar-projects-toggle"
                @click="handleClick"
              >
                <span class="wb-side__head-title">{{ t('workbenchShell.sidebar.projects') }}</span>
                <ChevronDownIcon
                  :size="13"
                  :stroke-width="1.75"
                  class="wb-side__chev"
                  :class="{ 'is-collapsed': isCollapsed }"
                  aria-hidden="true"
                />
              </button>
              <WbTooltip :text="t('workbenchShell.sidebar.newProject')" side="top">
                <button
                  type="button"
                  class="wb-side__icon wb-side__sec-plus"
                  :aria-label="t('workbenchShell.sidebar.newProject')"
                  data-testid="workbench-sidebar-projects-new"
                  @click="handleClick2"
                >
                  <PlusIcon :size="14" :stroke-width="1.85" />
                </button>
              </WbTooltip>
            </div>
          </template>
        </WbCollapsible>
      </section>
      <template v-if="!archived">
        <section
          v-for="item in computedValue9"
          :key="item.section.id"
          class="wb-side__section"
          :data-user-section="item.section.id"
        >
          <WbCollapsible :open="!item.section.collapsed">
            <template #trigger>
              <div
                class="wb-side__sec-head"
                :class="{ 'is-renaming': id3 === item.section.id }"
                @contextmenu.prevent.stop="fn43($event, item.section)"
              >
                <form
                  v-if="id3 === item.section.id"
                  class="wb-side__rename"
                  @submit.prevent="fn47(item.section)"
                >
                  <input
                    v-model="name"
                    data-section-rename-input=""
                    maxlength="60"
                    class="sh-rename-input wb-side__rename-input"
                    :aria-label="t('workbenchSession.renameSection')"
                    @keydown.esc.stop.prevent="id3 = null"
                    @blur="fn47(item.section)"
                  >
                </form>
                <template v-else>
                  <button
                    type="button"
                    class="wb-side__sec-toggle"
                    :aria-expanded="!item.section.collapsed"
                    :data-section-toggle="item.section.id"
                    @click="fn42(item.section.id)"
                  >
                    <span class="wb-side__head-title">{{ item.section.name }}</span>
                    <ChevronDownIcon
                      :size="13"
                      :stroke-width="1.75"
                      class="wb-side__chev"
                      :class="{ 'is-collapsed': !!item.section.collapsed }"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    class="wb-side__icon wb-side__sec-plus"
                    :aria-label="t('workbenchSession.sectionActions', { name: item.section.name })"
                    :data-section-menu="item.section.id"
                    aria-haspopup="menu"
                    :aria-expanded="state13?.section.id === item.section.id"
                    @pointerdown="fn30($event, state13?.section.id === item.section.id)"
                    @click.stop="fn44($event, item.section)"
                  >
                    <EllipsisIcon :size="14" :stroke-width="1.75" />
                  </button>
                </template>
              </div>
            </template>
            <div class="sh-list">
              <template v-for="item2 in item.items" :key="item2.id">
                <div
                  class="wb-side__row"
                  :class="{ 'is-active': item2.id === activeId, 'is-menu-open': state10?.session.id === item2.id, 'is-renaming': editingId === item2.id }"
                  :data-session-row="item2.id"
                  @contextmenu.prevent.stop="fn29($event, item2, item.section.id, item.items.map(item3 => item3.id))"
                >
                  <form
                    v-if="editingId === item2.id"
                    class="wb-side__rename"
                    @submit.prevent="handleFinishRename(item2)"
                  >
                    <input
                      v-model="renameText"
                      data-rename-input=""
                      maxlength="200"
                      class="sh-rename-input wb-side__rename-input"
                      :aria-label="t('workbenchSession.rename')"
                      @keydown.esc.stop.prevent="editingId = null"
                      @blur="handleFinishRename(item2)"
                    >
                  </form>
                  <template v-else>
                    <button
                      v-if="fn12(item2.id)"
                      type="button"
                      class="wb-side__tree-toggle"
                      :aria-expanded="!isParentCollapsed(item2.id)"
                      :aria-label="t(isParentCollapsed(item2.id) ? 'workbenchSession.expandChildren' : 'workbenchSession.collapseChildren')"
                      :data-parent-toggle="item2.id"
                      @click.stop="handleToggleParentCollapsed(item2.id)"
                    >
                      <ChevronDownIcon
                        :size="12"
                        :stroke-width="1.85"
                        class="wb-side__chev"
                        :class="{ 'is-collapsed': isParentCollapsed(item2.id) }"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      class="sh-row wb-side__select"
                      :class="{ 'has-tree-toggle': fn12(item2.id) }"
                      :aria-current="item2.id === activeId ? 'page' : undefined"
                      :title="item2.title"
                      :data-testid="`workbench-session-${item2.id}`"
                      @click="handleSelect($event, item2)"
                      @dblclick="$event => !modified($event) &amp;&amp; item2.id === activeId &amp;&amp; handleBeginRename(item2)"
                      @keydown.f2.prevent="handleBeginRename(item2)"
                    >
                      <PinIcon
                        v-if="computedValue.has(item2.id)"
                        :size="12"
                        :stroke-width="1.85"
                        class="wb-side__pin"
                        aria-hidden="true"
                      />
                      <span class="sh-row-title">{{ item2.title || t('workbenchShell.title.empty') }}</span>
                      <span
                        v-if="item2.statusLabel?.status &amp;&amp; workbenchHost.settings.value?.account?.['sessionStatus.enabled'] !== false"
                        class="wb-side__status-label"
                        data-testid="workbench-session-status"
                      >{{ t(fn_wbIntegBlocked(item2.statusLabel) ?? 'wbInteg.blocked') }}</span>
                      <span class="wb-sr">{{ t(`workbenchSession.state.${item2.state}`) }}</span>
                      <span v-if="isSessionUnread(item2)" class="wb-sr">{{ t('workbenchSession.unread') }}</span>
                    </button>
                    <SessionPrBadge :session-id="item2.id" :no-folder="!!item2.noFolder" />
                    <span class="wb-side__tail">
                      <span class="wb-side__status-slot" aria-hidden="true">
                        <span v-if="fn14(item2) === 'running'" class="wb-side__spinner sh-no-lite-anim" />
                        <span v-else-if="fn14(item2) === 'warn'" class="wb-side__dot is-warn" />
                        <span v-else-if="fn14(item2) === 'error'" class="wb-side__dot is-error" />
                        <span v-else-if="fn14(item2) === 'unread'" class="wb-side__dot" />
                      </span>
                      <button
                        type="button"
                        class="wb-side__more"
                        :data-session-menu="item2.id"
                        :aria-label="t('workbenchSession.more', { title: item2.title })"
                        aria-haspopup="menu"
                        :aria-expanded="state10?.session.id === item2.id"
                        :disabled="transcriptViewMode.actionPending.value"
                        @pointerdown="fn30($event, state10?.session.id === item2.id)"
                        @click.stop="fn31($event, item2, item.section.id, item.items.map(item3 => item3.id))"
                        @keydown.down.prevent.stop="fn31($event, item2, item.section.id, item.items.map(item3 => item3.id), false)"
                        v-on:keydown.up.prevent.stop="fn31($event, item2, item.section.id, item.items.map(item3 => item3.id), true)"
                      >
                        <EllipsisIcon :size="15" :stroke-width="1.75" />
                      </button>
                    </span>
                  </template>
                </div>
                <WbCollapsible v-if="fn12(item2.id)" :open="!isParentCollapsed(item2.id)">
                  <WorkbenchSidebarChildren
                    :parent-id="item2.id"
                    :parent-collapsed="isParentCollapsed(item2.id)"
                    :ordinary-rows="fn13(item2.id)"
                    :collab-members="fn11(item2.id)"
                    :collab-collapsed="fn6(item2.id)"
                    :is-member-expanded="arg => fn8(item2.id, arg)"
                    :children-count-of="arg => fn10(arg).length"
                    :is-parent-collapsed="isParentCollapsed"
                    :active-id="activeId"
                    :editing-id="editingId"
                    :rename-text="renameText"
                    @update:renameText="renameText = $event"
                    :session-menu-session-id="state10?.session.id ?? null"
                    :action-pending="transcriptViewMode.actionPending.value"
                    :is-spinning="isSpinning"
                    :is-session-unread="isSessionUnread"
                    @toggle-parent-collapsed="handleToggleParentCollapsed"
                    @toggle-collab-group="fn7(item2.id)"
                    @toggle-collab-member="fn9(item2.id, $event)"
                    @select-child="handleSelectChild"
                    @open-menu-at="(arg, arg2) => fn29(arg, arg2, null, [])"
                    @open-menu-from-button="(arg, arg2) => fn31(arg, arg2, null, [])"
                    @begin-rename="handleBeginRename"
                    @finish-rename="handleFinishRename"
                    @cancel-rename="editingId = null"
                  />
                  <template #trigger>
                    <span class="wb-side__hidden-trigger" />
                  </template>
                </WbCollapsible>
              </template>
            </div>
          </WbCollapsible>
        </section>
      </template>
      <div class="wb-side__head" data-testid="workbench-sidebar-sessions-head">
        <span class="wb-side__head-title">{{ archived ? t('workbenchSession.archived') : t('workbenchShell.sidebar.sessions') }}</span>
        <WbTooltip v-if="archived" :text="t('workbenchShell.sidebar.backToActive')" side="top">
          <button
            type="button"
            class="wb-side__icon"
            :aria-label="t('workbenchShell.sidebar.backToActive')"
            data-testid="workbench-sidebar-active"
            @click="archived = false"
          >
            <Undo2Icon :size="15" :stroke-width="1.75" />
          </button>
        </WbTooltip>
        <div class="wb-side__organize">
          <WbMenu
            v-model:open="disabled"
            side="bottom"
            align="end"
            :side-offset="4"
            content-class="wb-side__organize-menu"
            data-testid="workbench-sidebar-organize-menu"
            @keydown="handleKeydown"
          >
            <template #trigger>
              <WbTooltip :text="t('workbenchSession.organize')" :disabled="disabled" side="top">
                <button
                  type="button"
                  class="wb-side__icon"
                  :class="{ 'is-filtering': !!listFilter }"
                  :aria-label="t('workbenchSession.organize')"
                  data-testid="workbench-sidebar-organize"
                  @keydown.down.prevent="$event => !disabled &amp;&amp; fn51(false)"
                  v-on:keydown.up.prevent="$event => !disabled &amp;&amp; fn51(true)"
                >
                  <ListFilterIcon :size="15" :stroke-width="1.75" />
                </button>
              </WbTooltip>
            </template>
            <WbMenuLabel v-if="appMode === 'code'">{{ t('workbenchSession.groupBy') }}</WbMenuLabel>
            <WbMenuRadioGroup v-if="appMode === 'code'" :model-value="prefs.groupBy">
              <WbMenuRadioItem
                v-for="groupBy in ['project', 'date']"
                :key="groupBy"
                :value="groupBy"
                @select="fn18({ groupBy })"
              >{{ groupBy === 'project' ? t('workbenchSession.folderGroup') : t('workbenchSession.date') }}</WbMenuRadioItem>
            </WbMenuRadioGroup>
            <WbMenuSeparator v-if="appMode === 'code'" />
            <WbMenuLabel>{{ t('workbenchSession.sortBy') }}</WbMenuLabel>
            <WbMenuRadioGroup :model-value="modelValue">
              <WbMenuRadioItem
                v-for="value10 in ['updated', 'title', 'manual']"
                :key="value10"
                :value="value10"
                :data-testid="`workbench-sort-${value10}`"
                @select="fn19(value10)"
              >{{ t(`workbenchSession.${value10}`) }}</WbMenuRadioItem>
            </WbMenuRadioGroup>
            <template v-if="!archived">
              <WbMenuSeparator />
              <WbMenuLabel>{{ t('workbenchSession.filter.status') }}</WbMenuLabel>
              <WbMenuRadioGroup :model-value="filterStatus">
                <WbMenuRadioItem
                  v-for="status in STATUSES"
                  :key="status"
                  :value="status"
                  :data-testid="`workbench-filter-${status}`"
                  @select="choose({ status })"
                >{{ t(`workbenchSession.filter.${status}`) }}</WbMenuRadioItem>
              </WbMenuRadioGroup>
              <template v-if="environments.length">
                <WbMenuSeparator />
                <WbMenuLabel>{{ t('workbenchSession.environment') }}</WbMenuLabel>
                <WbMenuRadioGroup :model-value="filterEnvironment">
                  <WbMenuRadioItem
                    v-for="environment in environments"
                    :key="environment"
                    :value="environment"
                    :data-testid="`workbench-filter-env-${environment}`"
                    @select="choose({ environment })"
                  >{{ t(`workbenchSession.filter.${environment}`) }}</WbMenuRadioItem>
                </WbMenuRadioGroup>
              </template>
            </template>
            <WbMenuSeparator />
            <WbMenuCheckboxItem
              variant="switch"
              :checked="archived"
              :keep-open="false"
              data-testid="workbench-sidebar-archived"
              @update:checked="archived = $event"
            >{{ t('workbenchShell.sidebar.showArchived') }}</WbMenuCheckboxItem>
          </WbMenu>
        </div>
      </div>
      <div
        v-if="state7"
        class="wb-side__notice is-error"
        role="alert"
        data-testid="workbench-session-order-error"
      >{{ t('workbenchSession.orderFailed') }} <button type="button" class="wb-side__link" @click="handleClick3">{{ t('workbenchSession.retry') }}</button><button type="button" class="wb-side__link" @click="handleClick4">{{ t('workbenchSession.undoOrder') }}</button></div>
      <div v-if="state2" class="wb-side__notice is-error" role="alert">{{ state2 }}</div>
      <div
        v-if="ariaBusy &amp;&amp; !value6"
        class="wb-side__skeletons"
        role="status"
        :aria-label="t('workbenchSession.loading')"
      >
        <span class="wb-sr">{{ t('workbenchSession.loading') }}</span>
        <div v-for="item in 6" :key="item" class="wb-side__skeleton-row">
          <WbSkeleton width="16px" height="16px" rounded="full" />
          <WbSkeleton height="14px" :width="`${56 + item * 13 % 30}%`" />
        </div>
      </div>
      <div v-if="computedValue5" class="wb-side__notice is-error" role="alert">{{ t('workbenchShell.sidebar.loadFailed') }} <button type="button" class="wb-side__link" :disabled="ariaBusy" @click="handleClick5">{{ t('workbenchSession.retry') }}</button></div>
      <div
        v-if="listFilter"
        class="wb-side__notice"
        role="status"
        data-testid="workbench-sidebar-filtered"
      >{{ t(value6 || computedValue9.length ? 'workbenchSession.filter.active' : 'workbenchSession.filter.none') }} <button type="button" class="wb-side__link" data-testid="workbench-filter-clear" @click="fn18({ status: 'all', environment: 'all' })">{{ t('workbenchSession.filter.clear') }}</button></div>
      <div
        v-else-if="!ariaBusy &amp;&amp; !computedValue5 &amp;&amp; !value6 &amp;&amp; (!archived || !computedValue4.length)"
        class="wb-side__notice"
        data-testid="workbench-sidebar-empty"
      >{{ archived ? t('workbenchSession.noArchived') : String(workbenchHost.accountId?.value ?? '').startsWith('pending:') ? t('workbenchSession.empty') === '还没有会话' ? '登录恢复后会显示你之前的会话，数据没有丢失。现在写的内容也会归你。' : 'Your earlier sessions appear once sign-in is restored; nothing is lost. What you write now stays yours.' : t('workbenchSession.empty') }}</div>
      <section
        v-for="item in computedValue13"
        :key="item.id"
        class="wb-side__group"
        :data-testid="item.id === scheduledText ? 'workbench-sidebar-scheduled-group' : item.id === noFolderText ? 'workbench-sidebar-no-folder-group' : undefined"
      >
        <WbCollapsible :open="!state4.has(item.id)">
          <div class="sh-list">
            <template v-for="item2 in item.items" :key="item2.id">
              <div
                class="wb-side__row"
                :class="{ 'is-active': item2.id === activeId, 'is-menu-open': state10?.session.id === item2.id, 'is-dragging': state5 === item2.id, 'is-drop-target': state6 === item2.id, 'is-renaming': editingId === item2.id }"
                :draggable="!editingId &amp;&amp; !transcriptViewMode.actionPending.value &amp;&amp; !archived"
                :data-session-row="item2.id"
                @dragstart="fn21($event, item2.id)"
                @dragover.prevent="fn22(item2.id)"
                @drop.prevent="fn23(item2.id)"
                @dragend="handleDragend"
                @contextmenu.prevent.stop="fn29($event, item2, sessionsText, item.items.map(item3 => item3.id))"
              >
                <form
                  v-if="editingId === item2.id"
                  class="wb-side__rename"
                  @submit.prevent="handleFinishRename(item2)"
                >
                  <input
                    v-model="renameText"
                    data-rename-input=""
                    maxlength="200"
                    class="sh-rename-input wb-side__rename-input"
                    :aria-label="t('workbenchSession.rename')"
                    @keydown.esc.stop.prevent="editingId = null"
                    @blur="handleFinishRename(item2)"
                  >
                </form>
                <template v-else>
                  <button
                    v-if="!archived &amp;&amp; fn12(item2.id)"
                    type="button"
                    class="wb-side__tree-toggle"
                    :aria-expanded="!isParentCollapsed(item2.id)"
                    :aria-label="t(isParentCollapsed(item2.id) ? 'workbenchSession.expandChildren' : 'workbenchSession.collapseChildren')"
                    :data-parent-toggle="item2.id"
                    @click.stop="handleToggleParentCollapsed(item2.id)"
                  >
                    <ChevronDownIcon
                      :size="12"
                      :stroke-width="1.85"
                      class="wb-side__chev"
                      :class="{ 'is-collapsed': isParentCollapsed(item2.id) }"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    class="sh-row wb-side__select"
                    :class="{ 'has-tree-toggle': !archived &amp;&amp; fn12(item2.id) }"
                    :aria-current="item2.id === activeId ? 'page' : undefined"
                    :title="item2.title"
                    :data-testid="`workbench-session-${item2.id}`"
                    aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown F2"
                    @keydown="fn24($event, item2.id)"
                    v-on:keydown.f2.prevent="$event => !archived &amp;&amp; handleBeginRename(item2)"
                    @click="handleSelect($event, item2)"
                    @dblclick="$event => !modified($event) &amp;&amp; item2.id === activeId &amp;&amp; !archived &amp;&amp; handleBeginRename(item2)"
                  >
                    <PinIcon
                      v-if="!archived &amp;&amp; computedValue.has(item2.id)"
                      :size="12"
                      :stroke-width="1.85"
                      class="wb-side__pin"
                      aria-hidden="true"
                    />
                    <span class="sh-row-title">{{ item2.title || t('workbenchShell.title.empty') }}</span>
                    <span
                      v-if="item2.statusLabel?.status &amp;&amp; workbenchHost.settings.value?.account?.['sessionStatus.enabled'] !== false"
                      class="wb-side__status-label"
                      data-testid="workbench-session-status"
                    >{{ t(fn_wbIntegBlocked(item2.statusLabel) ?? 'wbInteg.blocked') }}</span>
                    <span class="wb-sr">{{ t(`workbenchSession.state.${item2.state}`) }}</span>
                    <span v-if="isSessionUnread(item2)" class="wb-sr">{{ t('workbenchSession.unread') }}</span>
                  </button>
                  <SessionPrBadge :session-id="item2.id" :no-folder="!!item2.noFolder" />
                  <span class="wb-side__tail">
                    <span class="wb-side__status-slot" aria-hidden="true">
                      <span v-if="fn14(item2) === 'running'" class="wb-side__spinner sh-no-lite-anim" />
                      <span v-else-if="fn14(item2) === 'warn'" class="wb-side__dot is-warn" />
                      <span v-else-if="fn14(item2) === 'error'" class="wb-side__dot is-error" />
                      <span v-else-if="fn14(item2) === 'unread'" class="wb-side__dot" />
                    </span>
                    <button
                      type="button"
                      class="wb-side__more"
                      :data-session-menu="item2.id"
                      :aria-label="t('workbenchSession.more', { title: item2.title })"
                      aria-haspopup="menu"
                      :aria-expanded="state10?.session.id === item2.id"
                      :disabled="transcriptViewMode.actionPending.value"
                      @pointerdown="fn30($event, state10?.session.id === item2.id)"
                      @click.stop="fn31($event, item2, sessionsText, item.items.map(item3 => item3.id))"
                      @keydown.down.prevent.stop="fn31($event, item2, sessionsText, item.items.map(item3 => item3.id), false)"
                      v-on:keydown.up.prevent.stop="fn31($event, item2, sessionsText, item.items.map(item3 => item3.id), true)"
                    >
                      <EllipsisIcon :size="15" :stroke-width="1.75" />
                    </button>
                  </span>
                </template>
              </div>
              <WbCollapsible v-if="!archived &amp;&amp; fn12(item2.id)" :open="!isParentCollapsed(item2.id)">
                <WorkbenchSidebarChildren
                  :parent-id="item2.id"
                  :parent-collapsed="isParentCollapsed(item2.id)"
                  :ordinary-rows="fn13(item2.id)"
                  :collab-members="fn11(item2.id)"
                  :collab-collapsed="fn6(item2.id)"
                  :is-member-expanded="arg => fn8(item2.id, arg)"
                  :children-count-of="arg => fn10(arg).length"
                  :is-parent-collapsed="isParentCollapsed"
                  :active-id="activeId"
                  :editing-id="editingId"
                  :rename-text="renameText"
                  @update:renameText="renameText = $event"
                  :session-menu-session-id="state10?.session.id ?? null"
                  :action-pending="transcriptViewMode.actionPending.value"
                  :is-spinning="isSpinning"
                  :is-session-unread="isSessionUnread"
                  @toggle-parent-collapsed="handleToggleParentCollapsed"
                  @toggle-collab-group="fn7(item2.id)"
                  @toggle-collab-member="fn9(item2.id, $event)"
                  @select-child="handleSelectChild"
                  @open-menu-at="(arg, arg2) => fn29(arg, arg2, null, [])"
                  @open-menu-from-button="(arg, arg2) => fn31(arg, arg2, null, [])"
                  @begin-rename="handleBeginRename"
                  @finish-rename="handleFinishRename"
                  @cancel-rename="editingId = null"
                />
                <template #trigger>
                  <span class="wb-side__hidden-trigger" />
                </template>
              </WbCollapsible>
            </template>
          </div>
          <template #trigger>
            <div
              v-if="computedValue15 &amp;&amp; item.id &amp;&amp; item.id !== noFolderText &amp;&amp; item.id !== scheduledText"
              class="wb-side__folder"
            >
              <button
                type="button"
                class="wb-side__group-head"
                :aria-expanded="!state4.has(item.id)"
                @click="fn25(item.id)"
              >
                <span class="wb-side__group-title" :title="fn17(item)">{{ fn17(item) }}</span>
                <ChevronDownIcon
                  :size="13"
                  :stroke-width="1.75"
                  class="wb-side__chev"
                  :class="{ 'is-collapsed': state4.has(item.id) }"
                  aria-hidden="true"
                />
              </button>
              <WbTooltip :text="t('workbenchW5.sidebar.newInProject')" side="top">
                <button
                  type="button"
                  class="wb-side__icon wb-side__project-new"
                  :aria-label="t('workbenchW5.sidebar.newInProject')"
                  :disabled="state14 === item.id"
                  :data-project-new="item.id"
                  @click="fn55(item.id)"
                >
                  <PlusIcon :size="14" :stroke-width="1.75" />
                </button>
              </WbTooltip>
            </div>
            <button
              v-else
              type="button"
              class="wb-side__group-head"
              :aria-expanded="!state4.has(item.id)"
              :data-testid="item.id === scheduledText ? 'workbench-sidebar-scheduled-toggle' : item.id === noFolderText ? 'workbench-sidebar-no-folder-toggle' : undefined"
              @click="fn25(item.id)"
            >
              <span class="wb-side__group-title" :title="fn17(item)">{{ fn17(item) }}</span>
              <ChevronDownIcon
                :size="13"
                :stroke-width="1.75"
                class="wb-side__chev"
                :class="{ 'is-collapsed': state4.has(item.id) }"
                aria-hidden="true"
              />
            </button>
          </template>
        </WbCollapsible>
      </section>
      <section
        v-if="archived &amp;&amp; computedValue4.length"
        class="wb-side__group"
        data-testid="workbench-sidebar-archived-projects"
      >
        <div class="wb-side__group-head is-static">
          <span class="wb-side__group-title">{{ t('workbenchLead.project.archivedProjects') }}</span>
        </div>
        <div class="sh-list">
          <div
            v-for="item in computedValue4"
            :key="item.id"
            class="wb-side__row"
            :data-project-archived-row="item.id"
          >
            <span class="sh-row wb-side__select is-static">
              <span class="wb-side__proj-icon" aria-hidden="true">
                <component :is="fn2(item.icon)" :size="15" :stroke-width="1.75" />
              </span>
              <span class="sh-row-title">{{ projectTitle(item) }}</span>
            </span>
            <button
              type="button"
              class="wb-side__unarchive"
              data-testid="workbench-project-unarchive"
              @click="fn41(item)"
            >{{ t('workbenchLead.project.unarchive') }}</button>
          </div>
        </div>
      </section>
      <button v-if="value6 > state3" type="button" class="wb-side__more-rows" @click="state3 += 200">{{ t('workbenchSession.showMore') }}</button>
    </WbScrollArea>
    <WorkbenchSessionMenu
      :open="!!state10"
      :session="state10?.session ?? null"
      :x="state10?.x ?? 0"
      :y="state10?.y ?? 0"
      :archived="archived || (state10 ? fn52(state10.session) : false)"
      :pinned="state10 ? computedValue.has(state10.session.id) : false"
      :manual-unread="state10 ? unreadIds.has(state10.session.id) : false"
      :can-open-split="state10 ? state10.session.id !== activeId : false"
      :can-move-up="canMoveUp"
      :can-move-down="canMoveDown"
      :sections="org2.sections"
      :current-section-id="currentSectionId"
      :parent-candidates="parentCandidates"
      :current-manual-parent-id="state10 ? org2.manualParents[state10.session.id] ?? null : null"
      :error-text="id &amp;&amp; state10?.session.id === id ? t('workbenchSplit.windowFailed') : null"
      :focus-last="state10?.focusLast ?? false"
      @close="handleClose"
      @action="handleAction"
      @move-to-section="handleMoveToSection"
      @create-section="handleCreateSection"
      @move-under="handleMoveUnder"
    />
    <ExportDialog
      :open="!!exportSessionId"
      :session-id="exportSessionId ?? ''"
      :api="workbenchHost.api"
      @close="exportSessionId = null"
    />
    <WbContextMenu
      :open="!!state11"
      :position="state11 ? { x: state11.x, y: state11.y } : null"
      :aria-label="state11 ? t('workbenchSession.more', { title: projectTitle(state11.project) }) : undefined"
      data-testid="workbench-project-context-menu"
      @update:open="$event || fn36(false);"
    >
      <template v-if="state11">
        <WbMenuItem
          data-testid="workbench-project-menu-settings"
          @select="$event => state11 &amp;&amp; fn37(state11.project)"
        >{{ t('workbenchLead.defaults.title') }}</WbMenuItem>
        <WbMenuItem
          data-testid="workbench-project-menu-rename"
          @select="$event => state11 &amp;&amp; fn38(state11.project)"
        >{{ t('workbenchSession.rename') }}</WbMenuItem>
        <WbMenuSeparator />
        <WbMenuItem
          data-testid="workbench-project-menu-archive"
          @select="$event => state11 &amp;&amp; fn40(state11.project)"
        >{{ t('workbenchLead.project.archive') }}</WbMenuItem>
      </template>
    </WbContextMenu>
    <WbContextMenu
      :open="!!state13"
      :position="state13 ? { x: state13.x, y: state13.y } : null"
      :aria-label="state13 ? t('workbenchSession.sectionActions', { name: state13.section.name }) : undefined"
      data-testid="workbench-section-context-menu"
      @update:open="$event || fn45(false);"
    >
      <template v-if="state13">
        <WbMenuItem
          data-testid="workbench-section-menu-rename"
          @select="$event => state13 &amp;&amp; fn46(state13.section)"
        >{{ t('workbenchSession.renameSection') }}</WbMenuItem>
        <WbMenuItem
          v-if="(state13.section.sortBy ?? org2.sortOverrides?.[state13.section.id]) === 'manual'"
          data-testid="workbench-section-menu-sort-updated"
          @select="$event => state13 &amp;&amp; fn48(state13.section.id)"
        >{{ t('workbenchSession.sortByUpdated') }}</WbMenuItem>
        <WbMenuSeparator />
        <WbMenuItem
          variant="destructive"
          data-testid="workbench-section-menu-delete"
          @select="$event => state13 &amp;&amp; fn49(state13.section.id)"
        >{{ t('workbenchSession.deleteSection') }}</WbMenuItem>
      </template>
    </WbContextMenu>
    <ProjectSettingsDialog
      v-if="projectId"
      :key="projectId"
      :project-id="projectId"
      :project-title="projectTitle2"
      :models="models2"
      :runner-efforts="runnerEfforts"
      @changed="handleChanged"
      @close="projectId = null"
    />
    <SessionDelete
      v-if="state15"
      ref_key="deleteRef"
      ref="deleteRef"
      hide-trigger=""
      :session-id="state15.id"
      :title="state15.title"
      :delete-record="deleteRecord"
    />
  </div>
</template>

<style scoped>
:global(.wb-side__organize-menu .wb-menu-scroll) {
  max-height: var(--reka-dropdown-menu-content-available-height,380px);
}

.wb-side {
  /* The size of the whole sidebar: titles, row height, group labels, small print. */
  --sh-font-body: 16px;
  --wb-h-md: 40px;
  --wb-h-sm: 34px;
  --wb-text-sm: 15px;
  --wb-text-xs: 14px;
  display: flex;
  flex: 1;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  min-height: 0;
}

.wb-side__nav {
  flex-shrink: 0;
  padding: 0 12px;
}

.wb-side__nav {
  position: relative;
}

/* On the "New session" row, at its right end. */
.wb-side__resume {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-grid;
  height: 28px;
  place-items: center;
  position: absolute;
  right: 18px;
  top: 6px;
  width: 28px;
}

.wb-side__resume:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-side__resume:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-side__nav .sh-nav-row {
  font-size: var(--sh-font-body);
  gap: 8px;
  height: var(--wb-h-md);
  min-height: var(--wb-h-md);
}

.wb-side__nav .sh-new-circle,
.wb-side__nav .sh-row-icon {
  display: inline-grid;
  flex-shrink: 0;
  place-items: center;
  width: 20px;
}

.wb-side__nav svg {
  height: 18px;
  width: 18px;
}

.wb-side__empty-project-btn svg,
.wb-side__proj-icon svg {
  height: 17px;
  width: 17px;
}

.wb-side__section {
  margin-top: 22px;
}

.wb-side__sec-head {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 2px;
  min-height: var(--wb-h-sm);
  padding: 0 0 0 6px;
}

.wb-side__sec-head.is-renaming {
  padding-left: 0;
}

.wb-side__sec-toggle {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: flex;
  flex: 1;
  font: 400 var(--wb-text-xs)/1.3 var(--font-body,system-ui,sans-serif);
  gap: 4px;
  min-height: var(--wb-h-sm);
  min-width: 0;
  padding: 0 2px;
  text-align: left;
  transition: color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-side__sec-toggle .wb-side__head-title {
  flex: 0 1 auto;
}

.wb-side__sec-toggle:hover {
  color: var(--wb-fg-0);
}

.wb-side__sec-plus {
  height: 24px;
  opacity: 0;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
  width: 24px;
}

.wb-side__sec-head:focus-within .wb-side__sec-plus,
.wb-side__sec-head:hover .wb-side__sec-plus,
.wb-side__sec-plus[aria-expanded=true] {
  opacity: 1;
}

.wb-side__empty-project-btn {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  height: var(--wb-h-md);
  min-height: var(--wb-h-md);
  padding: 0 8px;
  text-align: left;
  width: 100%;
}

.wb-side__empty-project-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side__head {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  font-weight: 400;
  gap: 4px;
  margin-top: 22px;
  min-height: 30px;
  padding: 0 0 0 8px;
}

.wb-side__head-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side__organize {
  position: relative;
}

.wb-side__icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: grid;
  height: 26px;
  place-items: center;
  transition: background var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 26px;
}

.wb-side__icon.is-filtering {
  color: var(--wb-primary);
}

.wb-side__icon:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side__list {
  flex: 1;
  min-height: 0;
  padding: 0 12px 14px;
}

.wb-side__skeletons {
  display: grid;
  gap: 6px;
  padding: 6px 4px;
}

.wb-side__skeleton-row {
  align-items: center;
  display: flex;
  gap: 8px;
  height: var(--wb-h-md);
  padding: 0 6px;
}

.wb-side__notice {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  overflow-wrap: anywhere;
  padding: 6px 8px;
}

.wb-side__notice.is-error {
  color: var(--wb-danger);
}

.wb-side__link {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  cursor: pointer;
  font: inherit;
  padding: 0 4px;
  text-decoration: underline;
}

.wb-side__group {
  margin-top: 2px;
}

.wb-side__group + .wb-side__group {
  margin-top: 20px;
}

.wb-side__group-head {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: flex;
  font: 400 var(--wb-text-xs)/1.3 var(--font-body,system-ui,sans-serif);
  gap: 4px;
  min-height: var(--wb-h-sm);
  padding: 0 8px;
  text-align: left;
  transition: background var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-side__group-head:hover:not(.is-static) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side__group-head.is-static {
  cursor: default;
}

.wb-side__group-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side__chev {
  flex-shrink: 0;
  transition: transform var(--wb-dur-normal) var(--wb-ease-out);
}

.wb-side__chev.is-collapsed {
  transform: rotate(-90deg);
}

.wb-side__row {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  display: flex;
  position: relative;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-side__row.is-menu-open,
.wb-side__row:hover {
  background: var(--wb-bg-hover);
}

.wb-side__row.is-active {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs),inset 0 0 0 1px var(--wb-border);
}

:global([data-theme=dark] .wb-side__row.is-active) {
  background: #ffffff16;
  box-shadow: inset 0 1px #ffffff0f,inset 0 0 0 1px #ffffff17;
}

.wb-side__row.is-renaming,
.wb-side__row.is-renaming.is-active,
.wb-side__row.is-renaming:hover {
  background: transparent;
  box-shadow: none;
}

.wb-side__row.is-dragging {
  opacity: .5;
}

.wb-side__row.is-drop-target {
  box-shadow: inset 0 2px 0 var(--wb-ring-border);
}

.wb-side__tree-toggle {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: grid;
  flex-shrink: 0;
  height: 24px;
  margin-right: -2px;
  padding: 0;
  place-items: center;
  width: 24px;
}

.wb-side__tree-toggle:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-side__select {
  background: transparent !important;
  border: 0;
  color: var(--wb-fg-1);
  cursor: pointer;
  flex: 1;
  height: var(--wb-h-md);
  min-height: var(--wb-h-md);
  min-width: 0;
  padding: 0 8px;
  text-align: left;
}

.wb-side__select.has-tree-toggle {
  padding-left: 2px;
}

.wb-side__select.is-static {
  cursor: default;
}

.wb-side__row:hover .wb-side__select {
  color: var(--wb-fg-0);
}

.wb-side__row.is-active .wb-side__select {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-side__proj-icon {
  color: var(--wb-fg-2);
  display: inline-grid;
  flex-shrink: 0;
  place-items: center;
}

.wb-side__row.is-active .wb-side__proj-icon {
  color: var(--wb-fg-0);
}

.wb-side__pin {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-side__kbd {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs);
  flex-shrink: 0;
  margin-left: auto;
}

.wb-side__hidden-trigger {
  display: none;
}

.wb-side__children {
  border-left: 1px solid var(--wb-border-control);
  display: grid;
  gap: 1px;
  margin: 1px 0 3px 16px;
  padding-left: 6px;
}

.wb-side__child-row .wb-side__select {
  font-size: var(--wb-text-sm);
  height: 36px;
  min-height: 36px;
}

.wb-side__status-slot {
  align-items: center;
  display: inline-flex;
  flex: none;
  gap: 4px;
  margin-right: 2px;
  min-width: 0;
}

.wb-side__status-label {
  color: var(--wb-fg-3);
  flex: none;
  font-size: var(--wb-text-xs);
}

.wb-side__badge {
  flex: none;
}

.wb-side__tail {
  display: grid;
  flex-shrink: 0;
  height: 26px;
  margin-right: 3px;
  place-items: center;
  position: relative;
  width: 26px;
}

.wb-side__tail>.wb-side__status-slot {
  grid-area: 1/1;
  justify-content: center;
  margin-right: 0;
}

.wb-side__tail>.wb-side__dot,
.wb-side__tail>.wb-side__spinner {
  grid-area: 1/1;
}

.wb-side__more {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: grid;
  grid-area: 1/1;
  height: 26px;
  opacity: 0;
  place-items: center;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
  width: 26px;
}

.wb-side__more[aria-expanded=true],
.wb-side__row:focus-within .wb-side__more,
.wb-side__row:hover .wb-side__more {
  opacity: 1;
}

.wb-side__row.is-menu-open .wb-side__tail>span,
.wb-side__row:focus-within .wb-side__tail>span,
.wb-side__row:hover .wb-side__tail>span {
  opacity: 0;
}

.wb-side__more:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-side__dot {
  background: var(--wb-unread);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.wb-side__dot.is-warn {
  background: var(--wb-warning);
}

.wb-side__dot.is-error {
  background: var(--wb-danger);
}

.wb-side__spinner {
  animation: wb-side-spin .9s linear infinite;
  border: 1.5px solid var(--wb-border);
  border-radius: 50%;
  border-top-color: var(--wb-primary);
  height: 12px;
  width: 12px;
}

.wb-side__rename {
  align-items: center;
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-sm);
  box-shadow: inset 0 0 0 1px var(--wb-border-control);
  display: flex;
  flex: 1;
  height: var(--wb-h-md);
  min-width: 0;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-side__child-row .wb-side__rename {
  height: 36px;
}

.wb-side__sec-head.is-renaming .wb-side__rename {
  height: var(--wb-h-sm);
}

.wb-side__rename:focus-within {
  background: var(--wb-bg-surface);
  box-shadow: inset 0 0 0 1px var(--wb-border-hover),var(--wb-ring-soft);
}

:global([data-theme=dark] .wb-side__rename) {
  background: #ffffff13;
  box-shadow: inset 0 0 0 1px var(--wb-border-control);
}

:global([data-theme=dark] .wb-side__rename:focus-within) {
  background: #ffffff1a;
  box-shadow: inset 0 0 0 1px var(--wb-border-hover),var(--wb-ring-soft);
}

.wb-side__rename-input {
  background: transparent;
  border: 0;
  box-shadow: none !important;
  color: var(--wb-fg-0);
  font-family: inherit;
  font-size: var(--wb-text-sm);
  font-weight: 500;
  height: 100%;
  line-height: 1.35;
  margin: 0;
  min-width: 0;
  outline: none;
  padding: 0;
  width: 100%;
}

.wb-side__unarchive {
  background: transparent;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  flex: none;
  font-size: var(--wb-text-xs);
  height: 24px;
  margin-right: 4px;
  padding: 0 8px;
}

.wb-side__unarchive:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side__more-rows {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  font-size: var(--wb-text-xs);
  margin-top: 6px;
  padding: 6px;
  width: 100%;
}

.wb-side__more-rows:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side button:focus-visible {
  box-shadow: var(--wb-ring-inset);
  outline: none;
}

.wb-sr {
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

.wb-side__folder {
  align-items: center;
  display: flex;
  gap: 2px;
  min-width: 0;
}

.wb-side__folder .wb-side__group-head {
  flex: 1;
  min-width: 0;
  width: auto;
}

.wb-side__project-new {
  height: 24px;
  opacity: 0;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background var(--wb-dur-fast) var(--wb-ease-out);
  width: 24px;
}

.wb-side__folder:focus-within .wb-side__project-new,
.wb-side__folder:hover .wb-side__project-new {
  opacity: 1;
}

@media (hover:none) {
  .wb-side__more,
  .wb-side__project-new,
  .wb-side__sec-plus {
    opacity: 1;
  }
}

@keyframes wb-side-spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-side__spinner {
    animation: none;
  }
  .wb-side__chev,
  .wb-side__more,
  .wb-side__project-new,
  .wb-side__rename,
  .wb-side__row,
  .wb-side__sec-plus {
    transition: none;
  }
}

html.lite .wb-side__spinner {
  animation: none;
}

html.lite .wb-side__chev,
html.lite .wb-side__more,
html.lite .wb-side__project-new,
html.lite .wb-side__rename,
html.lite .wb-side__row,
html.lite .wb-side__sec-plus {
  transition: none;
}
</style>
