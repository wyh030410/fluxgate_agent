import { computed, readonly, ref, watch } from "vue";
import { fn_R0, fn_bn, fn_or, fn_zn } from "@/vendor/nuxt.js";
import { const_af, const_ea3 } from "@/shared/lib/router.js";

function fn_bP(arg) {
  if (arg?.__asyncLoader && !arg.__asyncResolved) return arg.__asyncLoader();
}

export async function fn_vP2(arg, arg2 = fn_bn()) {
  const {
    path: path3,
    matched
  } = arg2.resolve(arg);
  if (!matched.length || (arg2._routePreloaded ||= new Set(), arg2._routePreloaded.has(path3))) return;
  const value = arg2._preloadPromises ||= [];
  if (value.length > 4) return Promise.all(value).then(() => fn_vP2(arg, arg2));
  arg2._routePreloaded.add(path3);
  for (const item of matched) {
    const value2 = item.components?.default;
    if (typeof value2 != 'function') continue;
    const value3 = Promise.resolve(value2()).catch(() => {}).finally(() => value.splice(value.indexOf(value3), 1));
    value.push(value3);
  }
  await Promise.all(value);
}

export const const_yP = fn_zn({
  name: 'nuxt:prefetch',
  setup(arg) {
    const value = fn_bn();
    arg.hooks.hook('app:mounted', () => {
      value.beforeEach(async arg2 => {
        const layout = arg2?.meta?.layout;
        if (layout && typeof const_ea3[layout] == 'function') {
          await const_ea3[layout]();
        }
      });
    });
    arg.hooks.hook('link:prefetch', arg2 => {
      if (fn_or(arg2)) return;
      const value2 = value.resolve(arg2);
      if (!value2) return;
      const layout = value2.meta.layout;
      let value3 = fn_R0(value2.meta.middleware);
      value3 = value3.filter(item => typeof item == 'string');
      for (const item of value3) {
        if (typeof const_af[item] == 'function') {
          const_af[item]();
        }
      }
      if (typeof layout == 'string' && layout in const_ea3) {
        fn_bP(const_ea3[layout]);
      }
    });
  }
});

const fluxgateAgentThemeKey = 'fluxgate-agent:theme';

const const_mc = ['light', 'dark', 'system'];

function fn__P() {
  try {
    const item = localStorage.getItem(fluxgateAgentThemeKey);
    if (item && const_mc.includes(item)) return item;
  } catch {}
  return 'system';
}

function fn_wP2(arg) {
  try {
    localStorage.setItem(fluxgateAgentThemeKey, arg);
  } catch {}
}

const const_qi3 = ref(fn__P());

const matches = ref(false);

export const resolvedTheme = computed(() => const_qi3.value === 'system' ? matches.value ? 'dark' : 'light' : const_qi3.value);

function fn_Uu() {
  document.documentElement.dataset.theme = resolvedTheme.value;
}

if (typeof window < 'u') {
  const value = window.matchMedia('(prefers-color-scheme: dark)');
  matches.value = value.matches;
  fn_Uu();
  value.addEventListener('change', event => {
    matches.value = event.matches;
    fn_Uu();
  });
  watch(const_qi3, fn_Uu);
}

export function setThemeMode(value) {
  const_qi3.value = value;
  fn_wP2(value);
}

function cycleThemeMode() {
  const value = const_mc.indexOf(const_qi3.value);
  setThemeMode(const_mc[(value + 1) % const_mc.length]);
}

export function useTheme() {
  return {
    themeMode: readonly(const_qi3),
    resolvedTheme,
    setThemeMode,
    cycleThemeMode
  };
}

const fluxgateAgentShellModeKey = 'fluxgate-agent:shell-mode';

const codeText = 'code';

const code = '/workbench';

export const create = '/';

function fn_TP(arg) {
  return arg === 'code' || arg === 'create';
}

export function fn_xl(arg) {
  const value = String(arg || '').split('?')[0].split('#')[0];
  return value === code || value.startsWith(`${code}/`) ? 'code' : 'create';
}

function fn_j0() {
  try {
    return typeof window < 'u' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function fn_cb(arg, arg2 = fn_j0()) {
  try {
    arg2?.setItem(fluxgateAgentShellModeKey, arg);
  } catch {}
}

export function fn_B0(arg = fn_j0()) {
  return codeText;
}

export function fn_U02(arg, arg2, arg3 = '') {
  return /(?:^\?|&)workbenchSession=/.test(arg3) ? null : arg === create || arg === '' ? code : null;
}

export function fn_xP2(arg) {
  const value = fn_TP(arg.server) ? arg.server : null;
  return arg.coldHome ? value && value !== arg.current ? {
    action: 'push-local',
    mode: arg.current
  } : {
    action: 'none'
  } : arg.cached ? value && value !== arg.cached ? {
    action: 'push-local',
    mode: arg.cached
  } : {
    action: 'none'
  } : {
    action: 'adopt',
    mode: arg.current
  };
}

const const_H0 = {
  code,
  create
};

const path = ref(create);

export function fn_EP(value) {
  const value2 = fn_xl(value);
  return const_H0[value2] = value || (value2 === 'code' ? code : create), path.value = value, value2;
}

export function targetOf(arg) {
  return const_H0[arg];
}

export function fn_y2e(arg, arg2) {
  return arg2 === fn_xl(path.value) ? false : (arg.push(targetOf(arg2)), true);
}

export function fn_AP2() {
  return {
    mode: computed(() => fn_xl(path.value)),
    path,
    targetOf
  };
}

export function fn_q0(arg) {
  const value = String(arg.path || ''),
    value2 = String(arg.search || '');
  return fn_xl(value) === 'code' || /(?:^\?|&)workbenchSession=/.test(value2) || arg.isColdStart && fn_U02(value, fn_B0(), value2) !== null || arg.settingsOpen && typeof arg.settingsSection == 'string' && arg.settingsSection.startsWith('wb-') ? 'code' : 'create';
}

function fn_IP(arg, arg2) {
  if (arg) {
    if (arg2 === 'code') {
      arg.setAttribute('data-wb-mode', 'code');
    } else {
      arg.removeAttribute('data-wb-mode');
    }
  }
}

const const_V0 = ref('create');

export const const_Wd = readonly(const_V0);

export function fn_W0(value, arg) {
  const_V0.value = value;
  const value2 = arg ?? (typeof document < 'u' ? document.documentElement : null);
  return fn_IP(value2, value), value;
}

export function studioDesktop() {
  return typeof window > 'u' ? null : window.studioDesktop ?? null;
}

const fluxgateAgentUiZoomKey = 'fluxgate-agent:ui-zoom';

const const_PP = [0.75, 0.9, 1, 1.1, 1.25, 1.5];

export function fn_zd(arg) {
  const value = Number(arg);
  return const_PP.includes(value) ? value : 1;
}

function fn_SP2() {
  try {
    return typeof localStorage > 'u' ? 1 : fn_zd(localStorage.getItem(fluxgateAgentUiZoomKey));
  } catch {
    return 1;
  }
}

export const zoomLevel = ref(1);

let const_db = false;

function fn_ub(arg) {
  const value = fn_zd(arg);
  if (typeof document > 'u') return;
  const value2 = studioDesktop();
  if (typeof value2?.setZoomFactor == 'function') {
    document.documentElement.style.zoom = '';
    value2.setZoomFactor(value);
  } else {
    document.documentElement.style.zoom = value === 1 ? '' : String(value);
  }
}

export function fn_K0() {
  const value = fn_SP2();
  zoomLevel.value = value;
  fn_ub(value);
  if (!const_db) {
    const_db = true;
    watch(zoomLevel, arg => {
      const value2 = fn_zd(arg);
      fn_ub(value2);
      try {
        if (typeof localStorage < 'u') {
          localStorage.setItem(fluxgateAgentUiZoomKey, String(value2));
        }
      } catch {}
    });
  }
}

const fluxgateAgentLiteKey = 'fluxgate-agent:lite';

function fn_OP2() {
  try {
    const item = localStorage.getItem(fluxgateAgentLiteKey);
    if (item === '1') return 'on';
    if (item === '0') return 'off';
  } catch {}
  return 'auto';
}

function fn_DP2(arg = typeof navigator < 'u' ? navigator : {}) {
  const value = Number(arg.hardwareConcurrency) || 0,
    value2 = Number(arg.deviceMemory) || 0;
  return value > 0 && value <= 4 || value2 > 0 && value2 <= 4;
}

const const_Xc = ref(typeof window > 'u' ? 'auto' : fn_OP2());

const lowEnd = typeof window > 'u' ? false : fn_DP2();

const matches2 = ref(false);

export const lite = computed(() => const_Xc.value === 'on' || const_Xc.value === 'auto' && (lowEnd || matches2.value));

function fn_df() {
  if (!(typeof document > 'u')) {
    document.documentElement.classList.toggle('lite', lite.value);
  }
}

if (typeof window < 'u') {
  try {
    const value = window.matchMedia('(prefers-reduced-motion: reduce)');
    matches2.value = value.matches;
    value.addEventListener?.('change', arg => {
      matches2.value = arg.matches;
      fn_df();
    });
  } catch {}
  fn_df();
}

function setPreference(value) {
  const_Xc.value = value;
  try {
    if (value === 'auto') {
      localStorage.removeItem(fluxgateAgentLiteKey);
    } else {
      localStorage.setItem(fluxgateAgentLiteKey, value === 'on' ? '1' : '0');
    }
  } catch {}
  fn_df();
}

export function fn_MP() {
  return {
    lite,
    preference: readonly(const_Xc),
    lowEnd,
    setPreference
  };
}

const const_NP2 = 140;

export const const_FP2 = fn_zn(() => {
  fn_K0();
  const studioDesktop2 = window.studioDesktop;
  if (!studioDesktop2) return;
  const documentElement = document.documentElement;
  documentElement.classList.add('is-desktop');
  const platform = studioDesktop2.platform || '';
  if (platform) {
    documentElement.classList.add(`os-${platform}`);
  }
  const uRLSearchParams = new URLSearchParams(window.location.search);
  if (uRLSearchParams.has('workbenchSession') || uRLSearchParams.has('workbenchPanel')) {
    documentElement.classList.add('is-child-window');
  }
  if (uRLSearchParams.has('workbenchPanel')) {
    documentElement.classList.add('is-panel-window');
  }
  documentElement.style.setProperty('--titlebar-controls-w', platform === 'darwin' ? '0px' : `${const_NP2}px`);
  documentElement.style.setProperty('--titlebar-controls-left', platform === 'darwin' ? '78px' : '0px');
  watch([resolvedTheme, const_Wd], ([arg, arg2]) => {
    try {
      studioDesktop2.setTitleBarTheme?.(arg, arg2);
    } catch {}
  }, {
    immediate: true
  });
});

export { default as const_DM } from "@/locales/zh.json";
import const_DM from "@/locales/zh.json";

export { default as const_YM } from "@/locales/en.json";
import const_YM from "@/locales/en.json";

export const const_XM = import.meta.glob("../../locales/parts/*.zh.json", { eager: true, import: "default" });
