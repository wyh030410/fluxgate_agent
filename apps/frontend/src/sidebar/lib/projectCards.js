import { computed, defineComponent, h, markRaw, ref } from "vue";
import { fn_Ud as fn_Ud2 } from "@/vendor/nuxt.js";
import { ApiError, dramaAPI, request } from "@/shared/lib/api.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import ProjectTypeIcon from "@/projects/icon/ProjectTypeIcon.vue";
import VideoCreateDialog from "@/create/video-dialog/VideoCreateDialog.vue";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import DramaCreateDialog from "@/sidebar/DramaCreateDialog.vue";

function fn_as(type) {
  return markRaw(defineComponent({
    name: `ModuleTypeIcon_${type}`,
    props: {
      size: {
        type: Number,
        default: 22
      },
      active: {
        type: Boolean,
        default: false
      },
      hovered: {
        type: Boolean,
        default: false
      }
    },
    setup(arg) {
      return () => h(ProjectTypeIcon, {
        type,
        size: arg.size,
        active: arg.active,
        hovered: arg.hovered
      });
    }
  }));
}

const icon = fn_as('drama');

const icon2 = fn_as('director');

const icon3 = fn_as('quick');

const dialog = markRaw(DramaCreateDialog);

const const_drama = {
  id: 'drama',
  order: 1,
  titleKey: 'launcher.dramaCard.title',
  descKey: 'launcher.dramaCard.desc',
  stepsKey: 'home.module.drama.steps',
  icon,
  tone: 'kind-drama',
  entry: {
    create: async () => null,
    dialog
  },
  recent: {
    labelKey: 'launcher.tab.drama',
    filterOrder: 4,
    category: 'project',
    async list() {
      return ((await dramaAPI.list(500)).items || []).map(raw => ({
        id: raw.id,
        title: raw.title || '',
        updated_at: raw.updated_at || raw.updatedAt || '',
        route: `/drama/${raw.id}`,
        cover_url: raw.thumbnail || null,
        badge: raw.aspect_ratio && raw.aspect_ratio !== 'adaptive' ? raw.aspect_ratio : null,
        tag: raw.style || null,
        status: raw.status || 'draft',
        raw
      }));
    },
    remove: arg => dramaAPI.del(arg),
    removeConfirmKey: 'index.deleteDialog.message',
    async setStatus(arg, status) {
      await dramaAPI.update(arg.id, {
        status
      });
    }
  }
};

const dialog2 = markRaw(VideoCreateDialog);

const const_director = {
  id: 'director',
  order: 2,
  titleKey: 'launcher.videoCard.title',
  descKey: 'launcher.videoCard.desc',
  stepsKey: 'home.module.director.steps',
  icon: icon2,
  tone: 'kind-video',
  entry: {
    create: async () => null,
    dialog: dialog2
  },
  recent: {
    labelKey: 'launcher.tab.video',
    filterOrder: 3,
    category: 'project',
    async list() {
      return ((await directorAPI.listProjects()) || []).map(raw => ({
        id: raw.id,
        title: raw.title || '',
        updated_at: raw.updated_at || '',
        route: `/director/${raw.id}`,
        cover_url: raw.cover_url ?? null,
        badge: raw.aspect_ratio || null,
        raw
      }));
    },
    remove: async arg => {
      await directorAPI.deleteProject(arg);
    },
    removeConfirmKey: 'launcher.deleteVideo.message'
  }
};

const const_Cl2 = ['media', 'project'];

export function fn_Ws(arg) {
  const value = String(arg || '').trim();
  return const_Cl2.includes(value) ? value : '';
}

function fn_Il(arg) {
  return arg === 'image' ? 'imagegen' : arg === 'video' ? 'video' : arg === 'ecom' ? 'ecom' : arg === 'outfit' ? 'outfit' : 'quick';
}

const quickModule = {
  id: 'quick',
  order: 4,
  titleKey: 'home.module.quick.title',
  descKey: 'home.module.quick.desc',
  icon: icon3,
  tone: 'kind-quick',
  recent: {
    labelKey: 'home.module.quick.label',
    filterOrder: 1,
    category: 'media',
    async list() {
      try {
        return ((await request('GET', '/quick/sessions')) || []).map(raw => ({
          id: raw.id,
          title: raw.title || raw.preview || '',
          updated_at: raw.updated_at || '',
          route: `/quick/${raw.id}`,
          category: 'media',
          iconType: fn_Il(raw.kind),
          raw
        }));
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 501)) return [];
        throw error;
      }
    },
    rename: async (arg, arg2) => {
      await quickAPI.renameSession(arg, arg2);
    },
    remove: async arg => {
      await request('DELETE', `/quick/sessions/${arg}`);
    },
    removeConfirmKey: 'home.module.quick.deleteConfirm'
  }
};

export const const_ia = [];

function fn_ss(arg) {
  if (!const_ia.some(item => item.id === arg.id)) {
    const_ia.push(arg);
    const_ia.sort((value, value2) => value.order - value2.order);
  }
}

fn_ss(const_drama), fn_ss(const_director), fn_ss(quickModule);

const fluxgateAgentShellSidebarWidthKey = 'fluxgate-agent:shell-sidebar-width:v2';

// Widths saved before the text and the sidebar grew by a size.
const oldSidebarWidthKey = 'fluxgate-agent:shell-sidebar-width';

export const previewWidth = 340;

export const ariaValuemin = 260;

export const ariaValuemax = 480;

const const_Ol = 480;

export function fn_It(arg) {
  return Number.isFinite(arg) ? Math.min(ariaValuemax, Math.max(ariaValuemin, Math.round(arg))) : previewWidth;
}

function fn_jl(arg) {
  if (arg == null || String(arg).trim() === '') return previewWidth;
  const value = Number(arg);
  return Number.isFinite(value) ? fn_It(value) : previewWidth;
}

export function fn_os(arg, arg2 = false) {
  if (!Number.isFinite(arg) || arg <= 0) return ariaValuemax;
  if (arg2) return Math.min(ariaValuemax, Math.max(ariaValuemin, Math.floor(arg - 24)));
  const value = Math.floor(arg - const_Ol);
  return Math.min(ariaValuemax, Math.max(52, value));
}

export function fn_Wa(arg, arg2, arg3 = false) {
  const value = fn_It(arg),
    value2 = fn_os(arg2, arg3);
  return Math.min(value, value2);
}

const fluxgateAgentShellSidebarCollapsedKey = 'fluxgate-agent:shell-sidebar-collapsed';

const fluxgateAgentShellSidebarFilterKey = 'fluxgate-agent:shell-sidebar-filter';

const const_Zs = 900;

function fn_Js() {
  if (typeof window > 'u') return false;
  try {
    return localStorage.getItem(fluxgateAgentShellSidebarCollapsedKey) === '1';
  } catch {
    return false;
  }
}

function fn_Wl(arg) {
  if (!(typeof window > 'u')) try {
    localStorage.setItem(fluxgateAgentShellSidebarCollapsedKey, arg ? '1' : '0');
  } catch {}
}

function fn_eo() {
  if (typeof window > 'u') return '';
  try {
    return fn_Ws(localStorage.getItem(fluxgateAgentShellSidebarFilterKey));
  } catch {
    return '';
  }
}

function fn_ql2(arg) {
  if (!(typeof window > 'u')) try {
    localStorage.setItem(fluxgateAgentShellSidebarFilterKey, arg);
  } catch {}
}

function fn_to() {
  if (typeof window > 'u') return previewWidth;
  try {
    const saved = localStorage.getItem(fluxgateAgentShellSidebarWidthKey);
    const old = saved === null ? parseFloat(localStorage.getItem(oldSidebarWidthKey)) : NaN;
    return fn_jl(Number.isFinite(old) ? old + 40 : saved);
  } catch {
    return previewWidth;
  }
}

function fn_Gl(arg) {
  if (!(typeof window > 'u')) try {
    localStorage.setItem(fluxgateAgentShellSidebarWidthKey, String(fn_It(arg)));
  } catch {}
}

function fn_Hl(arg) {
  const value = String(arg || '').split('?')[0].split('#')[0];
  return /^\/drama\/[^/]+\/episode\/[^/]+(?:\/|$)/.test(value) || /^\/director\/[^/]+(?:\/|$)/.test(value);
}

const collapsed = ref(fn_Js());

const overlayOpen = ref(false);

const viewportWidth = ref(typeof window < 'u' ? window.innerWidth : 1280);

const isNarrowViewport = ref(typeof window < 'u' ? window.innerWidth < const_Zs : false);

const sidebarWidth = ref(fn_to());

const typeFilter = ref(fn_eo());

const searchActive = ref(false);

const searchQuery = ref('');

const searchFocusTick = ref(0);

let const_Ls = false;

function fn_Vl() {
  if (const_Ls || typeof window > 'u') return;
  const_Ls = true;
  collapsed.value = fn_Js();
  sidebarWidth.value = fn_to();
  typeFilter.value = fn_eo();
  const fn = () => {
    viewportWidth.value = window.innerWidth;
    const value = window.innerWidth < const_Zs;
    if (isNarrowViewport.value !== value) {
      isNarrowViewport.value = value;
      if (!value) {
        overlayOpen.value = false;
      }
    }
  };
  fn();
  window.addEventListener('resize', fn, {
    passive: true
  });
}

export function fn_Xl2() {
  fn_Vl();
  const value = fn_Ud2(),
    isWorkspaceRoute = computed(() => fn_Hl(value.path)),
    isOverlayMode = computed(() => isWorkspaceRoute.value || isNarrowViewport.value),
    isRailCollapsed = computed(() => isOverlayMode.value || collapsed.value),
    isExpandedVisible = computed(() => isOverlayMode.value ? overlayOpen.value : !collapsed.value),
    effectiveSidebarWidth = computed(() => fn_Wa(sidebarWidth.value, viewportWidth.value, isOverlayMode.value));
  function setCollapsed(value2) {
    collapsed.value = value2;
    fn_Wl(value2);
  }
  function setSidebarWidth(arg) {
    const value2 = fn_It(arg);
    sidebarWidth.value = value2;
    fn_Gl(value2);
  }
  function resetSidebarWidth() {
    setSidebarWidth(previewWidth);
  }
  function toggle() {
    if (isOverlayMode.value) {
      overlayOpen.value = !overlayOpen.value;
    } else {
      setCollapsed(!collapsed.value);
    }
  }
  function expand() {
    if (isOverlayMode.value) {
      overlayOpen.value = true;
    } else {
      if (collapsed.value) {
        setCollapsed(false);
      }
    }
  }
  function collapse() {
    if (isOverlayMode.value) {
      overlayOpen.value = false;
    } else {
      setCollapsed(true);
    }
  }
  function closeOverlay() {
    if (overlayOpen.value) {
      overlayOpen.value = false;
    }
  }
  function setTypeFilter(value2) {
    typeFilter.value = value2;
    fn_ql2(value2);
  }
  function focusSearch() {
    expand();
    searchActive.value = true;
    searchFocusTick.value += 1;
  }
  function exitSearch() {
    searchQuery.value = '';
    searchActive.value = false;
  }
  return {
    collapsed,
    overlayOpen,
    viewportWidth,
    isNarrowViewport,
    isWorkspaceRoute,
    isOverlayMode,
    isRailCollapsed,
    isExpandedVisible,
    sidebarWidth,
    effectiveSidebarWidth,
    typeFilter,
    searchActive,
    searchQuery,
    searchFocusTick,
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
  };
}
