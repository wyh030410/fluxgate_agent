// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { current } from "./updater";
import { sanitizeUserAgent } from "./workbench/browser";

var LOGIN_PARTITION = "fluxgate-login";
var LOGIN_UA_MARK = "FluxgateAgentLogin";
var LOGIN_CLOSE_DELAY_MS = 1e3;
var LOGIN_SHOW_FALLBACK_MS = 800;
var LOGIN_STATUS_POLL_MS = 1e3;
var LOGIN_WINDOW_SIZE = { width: 460, height: 700 };
var LOGIN_IN_WINDOW_PATHS = ["/login", "/oauth/desktop/authorize"];
var LOGIN_CALLBACK_PATH = "/callback";
function normalizedPath(pathname) {
  let p = pathname.replace(/\/{2,}/g, "/").toLowerCase();
  while (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p || "/";
}
function classifyLoginNavigation(raw, ctx) {
  let u;
  let site;
  try {
    u = new URL(raw);
    site = new URL(ctx.siteOrigin);
  } catch {
    return "block";
  }
  if (u.username || u.password) return "block";
  if (u.protocol !== "https:" && u.protocol !== "http:") return "block";
  if (u.origin === ctx.callbackOrigin) return normalizedPath(u.pathname) === LOGIN_CALLBACK_PATH ? "allow" : "block";
  if (u.origin === site.origin) {
    const p = normalizedPath(u.pathname);
    if (LOGIN_IN_WINDOW_PATHS.includes(p)) return "allow";
    if (p === "/api" || p.startsWith("/api/")) return "block";
    return "external";
  }
  if (site.protocol === "https:" && u.protocol === "https:" && u.hostname.endsWith(`.${site.hostname}`) && !u.port) return "external";
  return "block";
}
function parseLoginAuthorizeUrl(raw, siteOrigin) {
  if (typeof raw !== "string" || raw.length > 4096) return null;
  try {
    const u = new URL(raw);
    const site = new URL(siteOrigin);
    if (u.origin !== site.origin || u.username || u.password) return null;
    if (normalizedPath(u.pathname) !== "/oauth/desktop/authorize") return null;
    const redirect = new URL(u.searchParams.get("redirect_uri") ?? "");
    if (redirect.protocol !== "http:" || redirect.hostname !== "127.0.0.1" || !redirect.port) return null;
    if (redirect.username || redirect.password || redirect.pathname !== LOGIN_CALLBACK_PATH) return null;
    return { url: u.toString(), callbackOrigin: redirect.origin };
  } catch {
    return null;
  }
}
function loginUserAgent(baseUserAgent, version) {
  const base = sanitizeUserAgent(baseUserAgent.replace(new RegExp(`\\s*${LOGIN_UA_MARK}/\\S*`, "g"), ""));
  const v = /^[0-9A-Za-z.+-]{1,40}$/.test(version) ? version : "0";
  return `${base} ${LOGIN_UA_MARK}/${v}`.trim();
}
var LOGIN_WINDOW_TITLE = { zh: "\u767B\u5F55", en: "Sign in" };
function createLoginWindowController(deps) {
  const later = deps.setTimeout ?? ((fn, ms) => setTimeout(fn, ms));
  const cancelLater = deps.clearTimeout ?? ((h) => clearTimeout(h));
  const log = (m) => {
    try {
      deps.log?.(`login window: ${m}`);
    } catch {
    }
  };
  const hardened = /* @__PURE__ */ new WeakSet();
  let current2 = null;
  function harden(ses) {
    if (hardened.has(ses)) return;
    hardened.add(ses);
    ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    ses.setPermissionCheckHandler?.(() => false);
    ses.on("will-download", (event, item) => {
      event.preventDefault();
      try {
        item.cancel?.();
      } catch {
      }
    });
  }
  async function wipe(ses) {
    await Promise.allSettled([ses.clearStorageData(), ses.clearCache?.(), ses.clearAuthCache?.()]);
  }
  async function open(rawUrl, o = {}) {
    const target = parseLoginAuthorizeUrl(rawUrl, deps.siteOrigin());
    if (!target) {
      log("refused an URL that is not the site authorize page");
      return { ok: false, error: "invalid_url" };
    }
    if (current2) {
      const previous = current2;
      current2 = null;
      previous.finish({ ok: true, outcome: "replaced" });
      try {
        if (!previous.win.isDestroyed()) previous.win.close();
      } catch {
      }
    }
    const ctx = { siteOrigin: new URL(deps.siteOrigin()).origin, callbackOrigin: target.callbackOrigin };
    const loginState = new URL(target.url).searchParams.get("state");
    let ses;
    let win;
    try {
      ses = deps.getSession(LOGIN_PARTITION);
      harden(ses);
      await wipe(ses);
      ses.setUserAgent(loginUserAgent(ses.getUserAgent(), deps.appVersion));
      const maxHeight = deps.maxHeight?.() ?? null;
      const height = maxHeight && maxHeight > 400 ? Math.min(LOGIN_WINDOW_SIZE.height, Math.floor(maxHeight)) : LOGIN_WINDOW_SIZE.height;
      win = deps.createWindow({
        ...o.parent ? { parent: o.parent, modal: true } : {},
        width: LOGIN_WINDOW_SIZE.width,
        height,
        minWidth: 380,
        minHeight: Math.min(520, height),
        maximizable: false,
        minimizable: false,
        fullscreenable: false,
        title: LOGIN_WINDOW_TITLE[o.locale === "en" ? "en" : "zh"],
        show: false,
        autoHideMenuBar: true,
        ...o.backgroundColor && /^#[0-9a-f]{6}$/i.test(o.backgroundColor) ? { backgroundColor: o.backgroundColor } : {},
        webPreferences: {
          partition: LOGIN_PARTITION,
          contextIsolation: true,
          sandbox: true,
          nodeIntegration: false,
          nodeIntegrationInSubFrames: false,
          nodeIntegrationInWorker: false,
          webviewTag: false,
          spellcheck: false,
          safeDialogs: true,
          navigateOnDragDrop: false,
          devTools: deps.devTools === true
        }
      });
    } catch (err) {
      log(`could not open: ${err?.message ?? err}`);
      return { ok: false, error: "unavailable" };
    }
    return new Promise((resolve4) => {
      let finished = false;
      let reachedCallback = false;
      let closeTimer = null;
      let showTimer = null;
      let loginStatusTimer = null;
      let lastAllowed = target.url;
      const wc = win.webContents;
      const entry = {
        win,
        finish: (r) => {
          if (finished) return;
          finished = true;
          if (current2 === entry) current2 = null;
          resolve4(r);
        }
      };
      current2 = entry;
      const closeWindow = () => {
        try {
          if (!win.isDestroyed()) win.close();
        } catch {
        }
      };
      const isCallback = (url) => {
        try {
          const u = new URL(url);
          return u.origin === ctx.callbackOrigin && normalizedPath(u.pathname) === LOGIN_CALLBACK_PATH;
        } catch {
          return false;
        }
      };
      const external = (url) => {
        log("opening a site page in the system browser");
        try {
          deps.openExternal(url);
        } catch (err) {
          log(`system browser failed: ${err?.message ?? err}`);
        }
      };
      const scheduleClose = () => {
        if (closeTimer !== null || finished) return;
        stopLoginStatusPolling();
        closeTimer = later(() => {
          closeTimer = null;
          entry.finish({ ok: true, outcome: "callback" });
          closeWindow();
        }, LOGIN_CLOSE_DELAY_MS);
      };
      const stopLoginStatusPolling = () => {
        if (loginStatusTimer !== null) {
          cancelLater(loginStatusTimer);
          loginStatusTimer = null;
        }
      };
      const scheduleLoginStatusPoll = () => {
        if (!deps.pollLogin || !loginState || finished || loginStatusTimer !== null) return;
        loginStatusTimer = later(async () => {
          loginStatusTimer = null;
          try {
            const result = await deps.pollLogin(loginState);
            if (result?.status === "done") {
              reachedCallback = true;
              entry.finish({ ok: true, outcome: "callback" });
              closeWindow();
              return;
            }
            // Failed and expired logins cannot become successful.  In particular, do
            // not treat an expired entry (including one already consumed and pruned by
            // the backend) as a successful callback.
            if (result?.status === "failed" || result?.status === "expired") return;
          } catch (err) {
            log(`login completion poll failed: ${err?.message ?? err}`);
          }
          scheduleLoginStatusPoll();
        }, LOGIN_STATUS_POLL_MS);
      };
      const showNow = () => {
        if (showTimer !== null) {
          cancelLater(showTimer);
          showTimer = null;
        }
        try {
          if (!win.isDestroyed() && !finished && win.isVisible?.() !== true) win.show();
        } catch {
        }
      };
      const guard = (event, url) => {
        const verdict = classifyLoginNavigation(url, ctx);
        if (verdict === "allow") return;
        event.preventDefault();
        if (verdict === "external") external(url);
        else log("refused a navigation outside the sign-in pages");
      };
      const stepBack = () => {
        try {
          const history = wc.navigationHistory;
          if (history?.canGoBack()) {
            history.goBack();
            return;
          }
          if (!history && wc.canGoBack?.()) {
            wc.goBack?.();
            return;
          }
          void wc.loadURL(lastAllowed).catch(() => {
          });
        } catch {
        }
      };
      try {
        win.setMenu?.(null);
      } catch {
      }
      win.on("page-title-updated", (event) => event.preventDefault());
      win.once("ready-to-show", showNow);
      showTimer = later(() => {
        showTimer = null;
        showNow();
      }, LOGIN_SHOW_FALLBACK_MS);
      wc.setWindowOpenHandler(({ url }) => {
        const verdict = classifyLoginNavigation(url, ctx);
        if (verdict === "allow") void wc.loadURL(url).catch(() => {
        });
        else if (verdict === "external") external(url);
        else log("refused a popup outside the sign-in pages");
        return { action: "deny" };
      });
      wc.on("will-navigate", guard);
      wc.on("will-redirect", (event, url, _inPlace, isMainFrame) => {
        if ((event?.isMainFrame ?? isMainFrame) === false) return;
        guard(event, url);
      });
      wc.on("did-navigate", (_event, url) => {
        if (classifyLoginNavigation(url, ctx) === "allow") lastAllowed = url;
        if (isCallback(url)) reachedCallback = true;
      });
      wc.on("did-navigate-in-page", (_event, url, isMainFrame) => {
        if (isMainFrame === false) return;
        const verdict = classifyLoginNavigation(url, ctx);
        if (verdict === "allow") {
          lastAllowed = url;
          return;
        }
        if (verdict === "external") external(url);
        stepBack();
      });
      wc.on("did-finish-load", () => {
        if (reachedCallback || isCallback(wc.getURL())) {
          reachedCallback = true;
          scheduleClose();
        }
      });
      wc.on("did-fail-load", (_event, code, description, validatedUrl, isMainFrame) => {
        if (isMainFrame === false || code === -3) return;
        if (reachedCallback || isCallback(validatedUrl)) {
          reachedCallback = true;
          scheduleClose();
          return;
        }
        log(`page failed to load (${code} ${description})`);
        entry.finish({ ok: false, error: "load_failed", detail: String(description || code).slice(0, 120) });
        closeWindow();
      });
      scheduleLoginStatusPoll();
      wc.on("render-process-gone", () => {
        entry.finish({ ok: false, error: "load_failed", detail: "render-process-gone" });
        closeWindow();
      });
      win.on("closed", () => {
        if (closeTimer !== null) {
          cancelLater(closeTimer);
          closeTimer = null;
        }
        if (showTimer !== null) {
          cancelLater(showTimer);
          showTimer = null;
        }
        stopLoginStatusPolling();
        entry.finish({ ok: true, outcome: reachedCallback ? "callback" : "closed" });
        if (!current2) void wipe(ses);
      });
      wc.loadURL(target.url).catch(() => {
      });
    });
  }
  return {
    open,
    close() {
      const c = current2;
      if (!c) return;
      try {
        if (!c.win.isDestroyed()) c.win.close();
      } catch {
      }
    },
    get current() {
      return current2?.win ?? null;
    }
  };
}

export { LOGIN_CALLBACK_PATH, LOGIN_CLOSE_DELAY_MS, LOGIN_IN_WINDOW_PATHS, LOGIN_SHOW_FALLBACK_MS, LOGIN_STATUS_POLL_MS, LOGIN_UA_MARK, LOGIN_WINDOW_SIZE, LOGIN_WINDOW_TITLE, classifyLoginNavigation, createLoginWindowController, loginUserAgent, normalizedPath, parseLoginAuthorizeUrl };
