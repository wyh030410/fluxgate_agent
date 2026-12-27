import { computed, readonly, ref, watch } from "vue";
import { i18n } from "@/shared/lib/i18n.js";
import { api } from "@/shared/lib/api.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { spaced } from "@/shared/lib/lowBalance.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";

function fn_hW(arg) {
  return arg == null || !Number.isFinite(arg) || arg <= 0;
}

export function fn_kS(arg, arg2) {
  if (fn_hW(arg2)) return null;
  const value = Number(arg2),
    value2 = Number.isFinite(arg) ? Math.max(0, Number(arg)) : 0;
  if (value2 >= value) return {
    exactPct: 100,
    displayPct: 100,
    tone: 'danger'
  };
  const value3 = value2 / value * 100,
    exactPct = Math.min(99.9, Math.max(0, value3)),
    displayPct = value2 <= 0 ? 0 : Math.min(99, Math.max(0, Math.round(exactPct))),
    tone = exactPct >= 80 ? 'warning' : 'normal';
  return {
    exactPct,
    displayPct,
    tone
  };
}

export function fn_SS2(arg, arg2 = {}) {
  return (Array.isArray(arg) ? arg : []).map(item => ({
    plan_name: item.plan_name,
    expires_at: item.expires_at,
    meters: item.meters.map(meter => ({
      key: meter.key,
      label: arg2[meter.key] || meter.key,
      used: meter.used_usd,
      limit: meter.limit_usd,
      resets_at: meter.resets_at
    }))
  }));
}

export async function fn_SW(value) {
  try {
    return await navigator.clipboard.writeText(value), true;
  } catch {
    if (typeof document > 'u' || !document.body) return false;
  }
  const activeElement = document.activeElement,
    element = document.createElement('textarea');
  element.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  element.value = value;
  document.body.appendChild(element);
  try {
    return element.select(), document.execCommand('copy');
  } catch {
    return false;
  } finally {
    element.remove();
    if (activeElement instanceof HTMLElement) {
      activeElement.focus({
        preventScroll: true
      });
    }
  }
}

const const_pa = ref(false);

const const_Tm2 = ref(null);

const const_Xa = ref(null);

const const_Yi = ref([]);

const const_TS = ref({});

const const__o = ref(false);

const const_qf = ref(false);

const const_Vf2 = ref(false);

const const_ud = ref(false);

/** The gateway cannot be reached because its certificate is not known here: a company network's own one. */
const gatewayCertificate = ref(false);

const const_Wf = ref(false);

const const_pd = ref(false);

const const_zf = ref(false);

const supportOpen = ref(false);

let const_Kf = false;

let const___fgLost = false;

let const___fgSeen = 0;

let status2 = {};

watch(() => [const_pa.value, const_Tm2.value?.id ?? null], (arg, arg2) => {
  if (arg2 && (arg[0] !== arg2[0] || arg[1] !== arg2[1])) {
    // The amounts on the page are those of the account before.
    const_Xa.value = null;
    const_Yi.value = [];
    useWorkbenchHost().accountChanged?.()?.catch?.(() => {});
  }
});

async function openUrl(arg) {
  const studioDesktop2 = window.studioDesktop;
  if (typeof studioDesktop2?.openExternal == 'function') try {
    const value = await studioDesktop2.openExternal(arg);
    if (value && typeof value == 'object' && value.ok === false) {
      const error2 = typeof value.error == 'string' && value.error ? value.error : 'openExternal returned false';
      return console.warn('[FluxgateAccount] openExternal failed:', error2), {
        ok: false,
        error: error2
      };
    }
    return {
      ok: true
    };
  } catch (error2) {
    const message = error2?.message || String(error2);
    return console.warn('[FluxgateAccount] openExternal threw:', message), {
      ok: false,
      error: message
    };
  }
  try {
    return window.open(arg, '_blank', 'noopener,noreferrer'), {
      ok: true
    };
  } catch (error2) {
    const message = error2?.message || String(error2);
    return console.warn('[FluxgateAccount] window.open threw:', message), {
      ok: false,
      error: message
    };
  }
}

async function refreshStatus() {
  const___fgSeen = Date.now();
  try {
    const value = await api.get('/integration/status'),
      value2 = !!value.reconnect;
    if (value2 && !const___fgLost && const_pa.value) {
      const_pd.value = true;
    }
    const___fgLost = value2;
    status2 = value;
    const_pa.value = value.logged_in;
    const_Tm2.value = value.account;
    const_Vf2.value = false;
    if (value.logged_in) {
      const_ud.value = false;
      gatewayCertificate.value = false;
      const_pd.value = false;
    } else {
      const_Xa.value = null;
      const_Yi.value = [];
    }
  } catch {
    const_Vf2.value = true;
  }
  const_qf.value = true;
}

typeof window < 'u' && window.addEventListener('focus', () => {
  if (const_sy && Date.now() - const___fgSeen > 5000) {
    refreshStatus();
  }
  if (const_sy) balanceRefresh.ask();
});

async function checkGatewayReachability() {
  try {
    const answer = await api.get('/integration/reachability'),
      value = !!answer?.reachable;
    gatewayCertificate.value = !!answer?.certificate;
    return const_ud.value = !value, value;
  } catch {
    return const_ud.value = true, false;
  }
}

async function fn_integrationOverview(arg = false) {
  if (const_pa.value) try {
    balanceRefresh.note();
    const id = const_Tm2.value?.id,
      value = arg ? '/integration/overview?fresh=1' : '/integration/overview',
      value2 = await api.get(value);
    if (value2 && const_pa.value && const_Tm2.value?.id === id) {
      const_Xa.value = value2;
    }
  } catch {}
}

/** After a turn and when the window gets the focus: once a minute at most. */
const balanceRefresh = spaced(() => fn_integrationOverview(true));

async function loadSubscriptions() {
  if (!const_pa.value) {
    const_Yi.value = [];
    return;
  }
  try {
    const value = await api.get('/integration/subscription');
    const_Yi.value = Array.isArray(value) ? value : [];
  } catch {}
}

async function loadSupport() {
  if (!const_Kf) try {
    const value = await api.get('/integration/support');
    const_TS.value = value || {};
    const_Kf = true;
  } catch {}
}

async function showSupport() {
  await loadSupport();
  supportOpen.value = true;
}

async function startLogin() {
  if (!const__o.value) {
    const__o.value = true;
    try {
      await refreshStatus();
      const_pd.value = false;
      const connected = await window.__fluxgateConnect({
        locale: i18n.global.locale.value,
        site: fluxgate,
        status: status2,
        openUrl,
        get: arg => api.get(arg),
        post: async (arg, arg2) => {
          const answer = await api.post(arg, arg2, {
            timeoutMs: 60000
          });
          if (answer?.code === 'UNREACHABLE') checkGatewayReachability();
          return answer;
        }
      });
      if (connected) const_Kf = false;
      // Also after a cancelled sign-in: it may have been completed a moment before.
      await refreshStatus();
      if (!connected) return;
      await Promise.all([fn_integrationOverview(true), loadSubscriptions()]);
    } finally {
      const__o.value = false;
    }
  }
}

export async function logout() {
  try {
    await api.post('/integration/logout');
  } catch {}
  useWorkbenchHost().accountChanged?.()?.catch?.(() => {});
  const_pa.value = false;
  const_Tm2.value = null;
  const_Xa.value = null;
  const_Yi.value = [];
  const_Kf = false;
  const___fgLost = false;
}

function showInsufficientBalance() {
  const_Wf.value = true;
}

function showSessionExpired() {
  const_pd.value = true;
}

async function showLoginRequired() {
  await refreshStatus();
  if (!const_pd.value) {
    const_zf.value = true;
  }
}

function notifyUsageChanged() {
  refreshStatus().then(() => {
    fn_integrationOverview(true);
    loadSubscriptions();
  });
}

const balanceUsd = computed(() => const_Xa.value?.balance?.available ?? null);

const const_IS2 = computed(() => !const_pa.value || !const_Yi.value.length ? null : fn_SS2(const_Yi.value)[0] ?? null);

const activePlanName = computed(() => {
  const value = const_IS2.value;
  return value && (value.plan_name || '').trim() || null;
});

const subscriptionCyclePct = computed(() => {
  const value = const_IS2.value;
  if (!value || !value.meters.length) return null;
  for (const meter of value.meters) {
    const value2 = fn_kS(meter.used, meter.limit);
    if (value2) return value2.exactPct;
  }
  return null;
});

let const_sy = false;

async function fn_KW2() {
  if (!const_sy) {
    const_sy = true;
    await refreshStatus();
    await Promise.all([const_pa.value ? fn_integrationOverview() : Promise.resolve(), const_pa.value ? loadSubscriptions() : Promise.resolve()]);
  }
}

export function useDesktopStatus() {
  return fn_KW2(), {
    loggedIn: readonly(const_pa),
    account: readonly(const_Tm2),
    overview: readonly(const_Xa),
    subscriptions: readonly(const_Yi),
    support: readonly(const_TS),
    loggingIn: readonly(const__o),
    statusLoaded: readonly(const_qf),
    statusFetchFailed: readonly(const_Vf2),
    gatewayUnreachable: readonly(const_ud),
    gatewayCertificate: readonly(gatewayCertificate),
    balanceUsd,
    activePlanName,
    subscriptionCyclePct,
    loadSubscriptions,
    showInsufficientBalanceDialog: readonly(const_Wf),
    showSessionExpiredDialog: readonly(const_pd),
    showLoginRequiredDialog: readonly(const_zf),
    showSupportDialog: readonly(supportOpen),
    startLogin,
    logout,
    refreshStatus,
    checkGatewayReachability,
    loadSupport,
    refreshOverview: notifyUsageChanged,
    refreshBalance: balanceRefresh.ask,
    notifyUsageChanged,
    openUrl,
    showInsufficientBalance,
    showSessionExpired,
    showLoginRequired,
    showSupport,
    closeSupport: () => {
      supportOpen.value = false;
    },
    closeInsufficientBalance: () => {
      const_Wf.value = false;
    },
    closeSessionExpired: () => {
      const_pd.value = false;
    },
    closeLoginRequired: () => {
      const_zf.value = false;
    }
  };
}

const set20 = new Set(['INSUFFICIENT_BALANCE']);

const set21 = new Set(['AUTH_REQUIRED']);

const const_YW = /余额不足|可用余额不足|insufficient[_\s-]*balance|billing_error/i;

const const_XW2 = /AUTH_REQUIRED|请先登录 ?Fluxgate/i;

function fn_ay(arg) {
  if (typeof arg != 'string' || !arg) return null;
  const upperCase = arg.toUpperCase();
  return set20.has(upperCase) ? 'insufficient_balance' : set21.has(upperCase) ? 'login_required' : null;
}

function fn_fp(arg) {
  return typeof arg != 'string' || !arg ? null : const_YW.test(arg) ? 'insufficient_balance' : const_XW2.test(arg) ? 'login_required' : null;
}

function fn_PS2(arg) {
  if (arg == null) return null;
  if (typeof arg == 'string') {
    const value = arg.trim();
    if (value.startsWith('{')) try {
      const value2 = JSON.parse(value),
        value3 = fn_PS2(value2);
      if (value3) return value3;
    } catch {}
    return fn_fp(value);
  }
  if (typeof arg == 'object') {
    const value = arg;
    return (fn_ay(value.reason) ?? fn_ay(value.data?.reason)) || (value.status === 402 ? 'insufficient_balance' : fn_fp(value.message) ?? fn_fp(value.error));
  }
  return null;
}

export function fn_SS3(arg) {
  const value = fn_PS2(arg);
  if (!value) return null;
  const desktopStatus = useDesktopStatus();
  return value === 'insufficient_balance' ? (desktopStatus.showInsufficientBalance(), desktopStatus.refreshOverview()) : value === 'login_required' && desktopStatus.showLoginRequired(), value;
}

export const fn_yn = (arg, arg2) => i18n.global.t(arg, arg2);

export const const_JW2 = /sensitive|moderation|真人|人脸|real[\s_-]?person|审核|内容.*(违规|不合规|未通过)|content[\s_-]?policy|risk[\s_-]?control|violation|blocked/i;

export const const_ZW = /failed to fetch|network ?error|load failed|network request failed|fetch failed/i;

export const const_ez = /unexpected token|not valid json|failed to parse/i;

export const const_tz = /(^|\D)5\d{2}(\D|$)|internal server error|服务器内部错误/i;

export const const_nz = /(^|\D)40[13](\D|$)|unauthorized|forbidden|invalid[\s_-]?api[\s_-]?key|authentication|鉴权/i;
