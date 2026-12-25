import { reactive } from "vue";

export function fn_planErrorAlreadyResolved(arg) {
  switch (arg) {
    case 'PERMISSION_ALREADY_RESOLVED':
      return 'workbench.plan.error.alreadyResolved';
    case 'PERMISSION_REQUEST_NOT_FOUND':
      return 'workbench.plan.error.notFound';
    case 'CAPABILITY_UNAVAILABLE':
      return 'workbench.plan.error.modeUnavailable';
    case 'INVALID_COMMAND':
      return 'workbench.plan.error.invalid';
    default:
      return 'workbench.plan.error.generic';
  }
}

export const const_eC = ['ask', 'builtin', 'system'];

const const_tC2 = Object.freeze({
  enabled: true,
  keepCookies: false,
  openLinksIn: 'ask'
});

const const_Nle = ['activate', 'back', 'clearData', 'close', 'closeSession', 'forward', 'getSettings', 'list', 'navigate', 'onEvent', 'open', 'openExternal', 'popup', 'reload', 'setBounds', 'setSettings', 'stop'];

function fn_Fle(arg) {
  return !arg || typeof arg != 'object' ? false : const_Nle.every(item => typeof arg[item] == 'function');
}

export function fn_jle(arg = typeof window > 'u' ? undefined : window) {
  const workbenchBrowser = arg?.studioDesktop?.workbenchBrowser;
  return fn_Fle(workbenchBrowser) ? workbenchBrowser : null;
}

export function fn_errorsLimit(arg) {
  switch (arg.error) {
    case 'URL_NOT_ALLOWED':
      return `errors.${arg.reason ?? 'invalid'}`;
    case 'LIMIT_REACHED':
      return 'errors.limit';
    case 'NOT_FOUND':
      return 'errors.notFound';
    case 'FORBIDDEN':
      return 'errors.forbidden';
    case 'INVALID_ARGUMENT':
      return 'errors.invalidRequest';
    case 'DISABLED':
      return 'errors.disabled';
    default:
      return 'errors.unavailable';
  }
}

export function isFailed(arg) {
  return !arg || arg.ok !== true;
}

function fn_nC2(arg) {
  if (typeof arg != 'string' || !arg.trim() || arg.length > 8192 || /[\u0000-\u001f\u007f]/.test(arg)) return null;
  try {
    const uRL = new URL(arg.trim());
    return uRL.protocol !== 'http:' && uRL.protocol !== 'https:' || uRL.username || uRL.password ? null : uRL.href;
  } catch {
    return null;
  }
}

function fn_Ule(arg) {
  return /^mac|darwin/i.test(arg ?? '');
}

function fn_Hle(arg) {
  if (!fn_nC2(arg.url)) return 'ignore';
  if (!arg.desktop) return 'system';
  const modifiers = arg.modifiers ?? {};
  return (fn_Ule(arg.platform) ? modifiers.metaKey : modifiers.ctrlKey) || modifiers.button === 1 || !arg.settings.enabled ? 'system' : arg.settings.openLinksIn === 'builtin' ? 'builtin' : arg.settings.openLinksIn === 'system' ? 'system' : 'ask';
}

function fn_qle() {
  return {
    sessions: {},
    settings: {
      ...const_tC2
    },
    settingsLoaded: false,
    profile: null,
    linkPrompt: null
  };
}

function fn_Vle() {
  return {
    tabs: [],
    activeTabId: null,
    notice: null,
    loaded: false,
    recent: [],
    popups: [],
    takeover: null
  };
}

function fn_qa2(arg, arg2) {
  return arg.sessions[arg2] || (arg.sessions[arg2] = fn_Vle()), arg.sessions[arg2];
}

const const_Wle2 = Object.freeze({
  tabs: Object.freeze([]),
  activeTabId: null,
  notice: null,
  loaded: false,
  recent: Object.freeze([]),
  popups: Object.freeze([]),
  takeover: null
});

function fn_oh2(arg, arg2) {
  return arg.sessions[arg2] ?? null;
}

export function fn_Lxe2(arg) {
  return arg?.activeTabId ? arg.tabs.find(tab => tab.tabId === arg.activeTabId) ?? null : null;
}

function fn_zle(arg, arg2, arg3, arg4, arg5) {
  const value = fn_qa2(arg, arg2);
  value.tabs = arg3.filter(item => item.sessionId === arg2).map(item => ({
    ...item
  }));
  value.activeTabId = arg4 && value.tabs.some(tab => tab.tabId === arg4) ? arg4 : value.tabs[0]?.tabId ?? null;
  if (Array.isArray(arg5)) {
    value.popups = arg5.filter(item => fn_oC(item) && item.sessionId === arg2).map(item => ({
      ...item
    }));
  }
  value.loaded = true;
}

const MAX_RECENT = 6;
/** The pages of a session, the last one first, for the start page of a new tab. Kept only while the app runs. */
function noteRecent(view, tab) {
  if (tab.loading || !fn_jxe(tab)) return;
  const site = url => url.split('#')[0],
    before = view.recent.find(page => site(page.url) === site(tab.url));
  if (before && view.recent[0] === before) Object.assign(before, { title: tab.title || before.title, favicon: tab.favicon ?? before.favicon });
  else view.recent = [{ url: tab.url, title: tab.title, favicon: tab.favicon ?? before?.favicon ?? null }, ...view.recent.filter(page => page !== before)].slice(0, MAX_RECENT);
}

function fn_sh(arg, arg2) {
  const value = fn_qa2(arg, arg2.sessionId),
    index = value.tabs.findIndex(tab => tab.tabId === arg2.tabId);
  noteRecent(value, arg2);
  if (index >= 0) {
    value.tabs.splice(index, 1, {
      ...arg2
    });
  } else {
    value.tabs.push({
      ...arg2
    });
  }
}

function fn_Kle(arg) {
  const value = arg;
  return !!value && typeof value == 'object' && typeof value.tabId == 'string' && typeof value.sessionId == 'string' && typeof value.url == 'string';
}

function fn_oC(arg) {
  const value = arg;
  return !!value && typeof value == 'object' && typeof value.popupId == 'string' && typeof value.sessionId == 'string' && typeof value.url == 'string';
}

function fn_sC2(arg, arg2 = const_tC2) {
  const value = arg && typeof arg == 'object' ? arg : {};
  return {
    enabled: typeof value.enabled == 'boolean' ? value.enabled : arg2.enabled,
    keepCookies: typeof value.keepCookies == 'boolean' ? value.keepCookies : arg2.keepCookies,
    openLinksIn: const_eC.includes(value.openLinksIn) ? value.openLinksIn : arg2.openLinksIn
  };
}

const const_browserEnabled = Object.freeze({
  enabled: 'browser.enabled',
  keepCookies: 'browser.keepCookies',
  openLinksIn: 'browser.openLinksIn'
});

export function fn_Gle(arg) {
  return Object.keys(const_browserEnabled).filter(item => arg[item] !== undefined).map(item => ({
    key: const_browserEnabled[item],
    value: arg[item]
  }));
}

function fn_Ac(arg, arg2, arg3) {
  arg.settings = fn_sC2(arg2, arg.settings);
  if (arg3 !== undefined) {
    arg.profile = arg3 === 'memory' || arg3 === 'persistent' ? arg3 : null;
  }
  arg.settingsLoaded = true;
}

function fn_Qle2(arg, arg2, at = Date.now()) {
  if (!arg2 || typeof arg2 != 'object') return null;
  switch (arg2.type) {
    case 'tab':
      return fn_Kle(arg2.tab) && arg2.tab.sessionId === arg2.sessionId && fn_sh(arg, arg2.tab), null;
    case 'tab-closed':
      {
        const value = fn_oh2(arg, arg2.sessionId);
        return value && (value.tabs = value.tabs.filter(tab => tab.tabId !== arg2.tabId), value.activeTabId === arg2.tabId && (value.activeTabId = value.tabs[0]?.tabId ?? null)), null;
      }
    case 'active':
      {
        const value = fn_qa2(arg, arg2.sessionId);
        return value.activeTabId = arg2.activeTabId, null;
      }
    case 'blocked':
      return arg2.sessionId && (fn_qa2(arg, arg2.sessionId).notice = {
        reason: arg2.reason,
        url: String(arg2.url ?? ''),
        tabId: arg2.tabId ?? null,
        at
      }), null;
    case 'shortcut':
      return typeof arg2.sessionId == 'string' ? {
        type: 'shortcut',
        sessionId: arg2.sessionId,
        action: arg2.action
      } : null;
    case 'reset':
      return {
        type: 'reset'
      };
    case 'popup':
      {
        if (!fn_oC(arg2.popup) || arg2.popup.sessionId !== arg2.sessionId) return null;
        const value = fn_qa2(arg, arg2.sessionId),
          index = value.popups.findIndex(popup => popup.popupId === arg2.popup.popupId);
        return index >= 0 ? value.popups.splice(index, 1, {
          ...arg2.popup
        }) : value.popups.push({
          ...arg2.popup
        }), null;
      }
    case 'popup-closed':
      {
        const value = fn_oh2(arg, arg2.sessionId);
        return value && (value.popups = value.popups.filter(popup => popup.popupId !== arg2.popupId)), null;
      }
    case 'settings':
      return fn_Ac(arg, arg2.settings), null;
    default:
      return null;
  }
}

function fn_Yle(arg, arg2) {
  const value = fn_oh2(arg, arg2);
  if (value) {
    value.notice = null;
  }
}

export function fn_Mxe2(arg, arg2) {
  if (arg.tabs.length === 0) return null;
  const index = arg.tabs.findIndex(tab => tab.tabId === arg.activeTabId),
    value = (Math.max(index, 0) + arg2 + arg.tabs.length) % arg.tabs.length;
  return arg.tabs[value].tabId;
}

export function fn_Nxe2(arg, arg2) {
  // What did not open goes by its address, not by the page before it.
  if (!arg.error && arg.title.trim()) return arg.title.trim();
  if (arg.url && arg.url !== 'about:blank') try {
    return new URL(arg.url).host || arg.url;
  } catch {
    return arg.url;
  }
  return arg2;
}

export function fn_Fxe(arg) {
  return !arg || arg.url === 'about:blank' ? '' : arg.url;
}

export function fn_jxe(arg) {
  return !!arg && arg.url !== 'about:blank' && !arg.error && !arg.crashed;
}

export function fn_Bxe2(arg) {
  try {
    const uRL = new URL(arg.url);
    return uRL.protocol === 'http:' || uRL.protocol === 'https:' ? uRL.host : '';
  } catch {
    return '';
  }
}

export function fn_Uxe2(arg) {
  if (!arg) return false;
  try {
    const uRL = new URL(arg.url);
    return uRL.protocol === 'http:' || uRL.protocol === 'https:';
  } catch {
    return false;
  }
}

const const_Fy3 = {
  ok: false,
  error: 'UNAVAILABLE'
};

export function fn_browserEnabled(arg, arg2 = {}) {
  const store = reactive(fn_qle()),
    set25 = new Set();
  let value = null,
    count = 0,
    value2 = null;
  const platform = arg2.platform ?? (typeof navigator > 'u' ? '' : navigator.platform),
    fn = arg3 => {
      for (const item of [...set25]) try {
        item(arg3);
      } catch {}
    },
    value3 = arg?.onEvent(arg3 => {
      const value4 = fn_Qle2(store, arg3);
      if (value4) {
        fn(value4);
      }
    }) ?? null,
    fn2 = async arg3 => {
      if (!arg) return const_Fy3;
      try {
        return await arg3();
      } catch {
        return const_Fy3;
      }
    },
    open2 = (sessionId3, url, arg3 = {}) => fn2(async () => {
      const value4 = await arg.open({
        sessionId: sessionId3,
        url,
        ...(arg3.reuse ? {
          reuse: true
        } : {}),
        ...(arg3.activate === false ? {
          activate: false
        } : {}),
        ...(arg3.remote ? {
          remote: true
        } : {})
      });
      return !isFailed(value4) && value4.tab.sessionId === sessionId3 && (fn_sh(store, value4.tab), arg3.activate !== false && (fn_qa2(store, sessionId3).activeTabId = value4.tab.tabId)), value4;
    }),
    openExternal = url => fn2(() => arg.openExternal({
      url
    })),
    updateSettings = arg3 => fn2(async () => {
      const value4 = await arg.setSettings(arg3);
      if (!isFailed(value4)) {
        fn_Ac(store, value4.settings);
        try {
          await value?.(arg3);
        } catch {}
      }
      return value4;
    });
  async function fn3(sessionId3, url) {
    value2?.resolve(null);
    const id = ++count;
    return store.linkPrompt = {
      id,
      sessionId: sessionId3,
      url
    }, new Promise(resolve => {
      value2 = {
        id,
        resolve: arg3 => {
          if (value2?.id === id) {
            value2 = null;
          }
          if (store.linkPrompt?.id === id) {
            store.linkPrompt = null;
          }
          resolve(arg3);
        }
      };
    });
  }
  async function fn4(arg3, sessionId3, arg4) {
    if (arg3 === 'system') return isFailed(await openExternal(arg4)) ? 'failed' : 'system';
    const value4 = await open2(sessionId3, arg4);
    return isFailed(value4) ? 'failed' : (fn({
      type: 'reveal',
      sessionId: sessionId3
    }), 'builtin');
  }
  return {
    available: !!arg,
    store,
    view: arg3 => store.sessions[arg3] ?? const_Wle2,
    refresh: sessionId3 => fn2(async () => {
      const value4 = await arg.list({
        sessionId: sessionId3
      });
      return isFailed(value4) || fn_zle(store, sessionId3, value4.tabs, value4.activeTabId, value4.popups), value4;
    }),
    open: open2,
    navigate: (sessionId3, tabId, url) => fn2(async () => {
      const value4 = await arg.navigate({
        sessionId: sessionId3,
        tabId,
        url
      });
      return !isFailed(value4) && value4.tab.sessionId === sessionId3 && fn_sh(store, value4.tab), value4;
    }),
    tab: (arg3, sessionId3, tabId) => fn2(() => arg[arg3]({
      sessionId: sessionId3,
      tabId
    })),
    /** `size`: "phone", "tablet", "desktop" or null for the width of the panel. */
    setSize: (sessionId3, tabId, size) => fn2(() => arg.setSize({
      sessionId: sessionId3,
      tabId,
      size
    })),
    setBounds: (sessionId3, bounds) => fn2(() => arg.setBounds({
      sessionId: sessionId3,
      bounds
    })),
    closeSession: sessionId3 => fn2(async () => {
      const value4 = await arg.closeSession({
        sessionId: sessionId3
      });
      return isFailed(value4) || delete store.sessions[sessionId3], value4;
    }),
    dismissNotice: arg3 => fn_Yle(store, arg3),
    onSignal: arg3 => (set25.add(arg3), () => {
      set25.delete(arg3);
    }),
    dispose: () => {
      value3?.();
      set25.clear();
      value2?.resolve(null);
    },
    loadSettings: () => fn2(async () => {
      const settings = await arg.getSettings();
      return isFailed(settings) || fn_Ac(store, settings.settings, settings.profile), settings;
    }),
    syncSettings: arg3 => fn2(async () => {
      const value4 = fn_sC2({
          enabled: arg3['browser.enabled'],
          keepCookies: arg3['browser.keepCookies'],
          openLinksIn: arg3['browser.openLinksIn']
        }, store.settings),
        value5 = {};
      for (const item of ['enabled', 'keepCookies', 'openLinksIn']) {
        if (arg3[`browser.${item}`] !== undefined && value4[item] !== store.settings[item]) {
          value5[item] = value4[item];
        }
      }
      if (!Object.keys(value5).length) return store.settingsLoaded = true, {
        ok: true
      };
      const value6 = await arg.setSettings(value5);
      return isFailed(value6) || fn_Ac(store, value6.settings), value6;
    }),
    updateSettings,
    setPersist: arg3 => {
      value = arg3;
    },
    openExternal,
    popup: (action, sessionId3, popupId) => fn2(() => arg.popup({
      sessionId: sessionId3,
      popupId,
      action
    })),
    clearData: () => fn2(async () => {
      const value4 = await arg.clearData();
      if (!isFailed(value4)) for (const view of Object.values(store.sessions)) view.recent = [];
      return value4;
    }),
    async openLink(arg3, url, modifiers = {}) {
      const value4 = fn_nC2(url),
        value5 = fn_Hle({
          url,
          modifiers,
          platform,
          settings: store.settings,
          desktop: !!arg
        });
      if (!value4 || value5 === 'ignore') return 'ignored';
      if (!arg) {
        try {
          window.open(value4, '_blank', 'noopener,noreferrer');
        } catch {
          return 'failed';
        }
        return 'system';
      }
      if (value5 !== 'ask') return fn4(value5, arg3, value4);
      const openLinksIn = await fn3(arg3, value4);
      return openLinksIn ? (await updateSettings({
        openLinksIn
      }), fn4(openLinksIn, arg3, value4)) : 'cancelled';
    },
    resolveLinkPrompt: arg3 => {
      value2?.resolve(arg3 === 'builtin' || arg3 === 'system' ? arg3 : null);
    },
    showTakeover: (arg3, arg4) => {
      fn_qa2(store, arg3).takeover = {
        kind: arg4.kind,
        site: arg4.site,
        at: Date.now()
      };
    },
    dismissTakeover: arg3 => {
      const value4 = store.sessions[arg3];
      if (value4) {
        value4.takeover = null;
      }
    }
  };
}
