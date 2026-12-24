// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { state } from "../updater";

import * as import_node_child_process6 from "node:child_process";
import * as import_node_path15 from "node:path";
var STARTUP_DEADLINE_MS = 3e4;
// The Intel (x64) build on Apple Silicon runs under Rosetta 2: the backend, the renderer and the
// SPA's JavaScript are all translated, and the first launch of a new binary also pays for the
// ahead-of-time translation. Measured on an M-series Mac: the watchdog window took ~24 s warm and
// did not finish within 30 s cold (arm64 native: ~2 s), so translated processes get a longer budget.
var TRANSLATED_DEADLINE_FACTOR = 4;
function launchDeadlineMs(o = {}) {
  const platform = o.platform ?? process.platform;
  return platform === "darwin" && o.translated === true ? STARTUP_DEADLINE_MS * TRANSLATED_DEADLINE_FACTOR : STARTUP_DEADLINE_MS;
}
var RENDER_POLL_MS = 500;
var RECOVERY_SCHEME = "fluxgate-recovery:";
function createLaunchWatchdog(o) {
  const now = o.now ?? Date.now;
  const setTimer = o.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = o.clearTimer ?? ((t) => clearTimeout(t));
  const deadline = o.deadlineMs ?? STARTUP_DEADLINE_MS;
  let state2 = "idle";
  let problem = null;
  let timer = null;
  let endsAt = 0;
  const disarm = () => {
    if (timer !== null) clearTimer(timer);
    timer = null;
  };
  const failWith = (p, detail) => {
    if (state2 === "ok" || state2 === "failed" || state2 === "idle") return;
    disarm();
    state2 = "failed";
    problem = p;
    o.onProblem(p, detail);
  };
  return {
    get state() {
      return state2;
    },
    get problem() {
      return problem;
    },
    remainingMs: () => timer === null ? 0 : Math.max(0, endsAt - now()),
    start() {
      disarm();
      state2 = "waiting_backend";
      problem = null;
      endsAt = now() + deadline;
      timer = setTimer(() => {
        timer = null;
        failWith(state2 === "waiting_page" ? "page_stuck" : "backend_timeout", `no ${state2 === "waiting_page" ? "render" : "healthy backend"} within ${Math.round(deadline / 1e3)} s`);
      }, deadline);
    },
    backendHealthy() {
      if (state2 === "waiting_backend") state2 = "waiting_page";
    },
    rendered() {
      if (state2 === "waiting_page" || state2 === "waiting_backend") {
        disarm();
        state2 = "ok";
      }
    },
    fail(p, detail = "") {
      failWith(p, detail);
    },
    dispose() {
      disarm();
      state2 = "idle";
    }
  };
}
var RENDER_PROBE_SCRIPT = `(() => {
  const root = document.getElementById('__nuxt');
  const loading = document.getElementById('__nuxt-loading');
  const body = document.body;
  return {
    root: !!root,
    children: root ? root.childElementCount : 0,
    loading: !!loading,
    bodyChildren: body ? body.childElementCount : 0,
    text: body ? (body.innerText || '').trim().length : 0,
  };
})()`;
function isRendered(p) {
  if (!p || typeof p !== "object") return false;
  if (p.loading) return false;
  if (p.root) return p.children > 0;
  return p.bodyChildren > 0 && p.text > 0;
}
function watchRenderer(wc, o) {
  let poll = null;
  let disposed = false;
  const isApp = (url) => {
    try {
      return new URL(url).origin === o.appOrigin();
    } catch {
      return false;
    }
  };
  const stopPoll = () => {
    if (poll) clearTimeout(poll);
    poll = null;
  };
  const tick = async () => {
    poll = null;
    if (disposed || wc.isDestroyed() || o.watchdog.state !== "waiting_page") return;
    if (!isApp(wc.getURL())) return;
    let probe = null;
    try {
      probe = await wc.executeJavaScript(RENDER_PROBE_SCRIPT);
    } catch {
      probe = null;
    }
    if (disposed || o.watchdog.state !== "waiting_page") return;
    if (isRendered(probe)) {
      o.watchdog.rendered();
      o.log?.("launch: application rendered");
      return;
    }
    poll = setTimeout(() => void tick(), o.intervalMs ?? RENDER_POLL_MS);
  };
  const onFinish = () => {
    if (isApp(wc.getURL())) {
      stopPoll();
      void tick();
    }
  };
  const onFail = (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3 || !isApp(url)) return;
    stopPoll();
    o.watchdog.fail("page_load_failed", `${code} ${desc}`);
  };
  const onGone = (_e, details = {}) => {
    stopPoll();
    o.watchdog.fail("renderer_gone", `${details.reason ?? "gone"} (${details.exitCode ?? "?"})`);
  };
  wc.on("did-finish-load", onFinish);
  wc.on("did-fail-load", onFail);
  wc.on("render-process-gone", onGone);
  return () => {
    disposed = true;
    stopPoll();
    wc.removeListener("did-finish-load", onFinish);
    wc.removeListener("did-fail-load", onFail);
    wc.removeListener("render-process-gone", onGone);
  };
}
var RECOVERY_TEXT = {
  zh: {
    title: "Fluxgate \u6CA1\u80FD\u6B63\u5E38\u6253\u5F00",
    problems: {
      backend_timeout: "\u540E\u53F0\u670D\u52A1\u5728 {seconds} \u79D2\u5185\u6CA1\u6709\u5C31\u7EEA\u3002",
      backend_exited: "\u540E\u53F0\u670D\u52A1\u542F\u52A8\u65F6\u610F\u5916\u9000\u51FA\u3002",
      resources_missing: "\u5B89\u88C5\u6587\u4EF6\u4E0D\u5B8C\u6574\uFF08\u754C\u9762\u6216\u540E\u53F0\u8D44\u6E90\u7F3A\u5931\uFF09\u3002\u91CD\u8BD5\u65E0\u6548\u65F6\u8BF7\u91CD\u65B0\u8FD0\u884C\u5B89\u88C5\u5305\u4FEE\u590D\uFF0C\u9879\u76EE\u6570\u636E\u4E0D\u4F1A\u4E22\u5931\u3002",
      resources_tampered: "\u5B89\u88C5\u6587\u4EF6\u5DF2\u635F\u574F\uFF0C\u8BF7\u91CD\u65B0\u5B89\u88C5 Fluxgate Agent\u3002\u9879\u76EE\u6570\u636E\u4E0D\u4F1A\u4E22\u5931\u3002",
      page_load_failed: "\u754C\u9762\u52A0\u8F7D\u5931\u8D25\u3002",
      page_stuck: "\u754C\u9762\u5728 {seconds} \u79D2\u5185\u6CA1\u6709\u663E\u793A\u51FA\u6765\uFF08\u53EF\u80FD\u662F\u754C\u9762\u6587\u4EF6\u7F3A\u5931\u6216\u635F\u574F\uFF09\u3002",
      renderer_gone: "\u754C\u9762\u8FDB\u7A0B\u610F\u5916\u9000\u51FA\u3002"
    },
    detail: "\u6280\u672F\u4FE1\u606F\uFF1A{detail}",
    log: "\u542F\u52A8\u65E5\u5FD7\uFF1A{log}",
    crash: "Windows \u5D29\u6E83\u8BB0\u5F55\uFF1A\u6253\u5F00\u300C\u4E8B\u4EF6\u67E5\u770B\u5668\u300D\u2192\u300CWindows \u65E5\u5FD7\u300D\u2192\u300C\u5E94\u7528\u7A0B\u5E8F\u300D\uFF0C\u67E5\u627E\u6765\u6E90\u4E3A Application Error\u3001\u7A0B\u5E8F\u540D\u4E3A Fluxgate.exe \u7684\u9519\u8BEF\uFF0C\u628A\u5185\u5BB9\u548C\u542F\u52A8\u65E5\u5FD7\u4E00\u8D77\u53D1\u7ED9\u6280\u672F\u652F\u6301\u3002",
    retry: "\u91CD\u8BD5",
    openLogs: "\u6253\u5F00\u65E5\u5FD7\u6587\u4EF6\u5939",
    eventViewer: "\u6253\u5F00\u4E8B\u4EF6\u67E5\u770B\u5668",
    quit: "\u9000\u51FA"
  },
  en: {
    title: "Fluxgate did not open properly",
    problems: {
      backend_timeout: "The background service was not ready within {seconds} seconds.",
      backend_exited: "The background service exited while starting.",
      resources_missing: "The installation is incomplete (interface or service files are missing). If Retry does not help, run the installer again to repair it; your project data stays.",
      resources_tampered: "The installation files have been modified. Please reinstall Fluxgate Agent. Your project data will not be lost.",
      page_load_failed: "The interface failed to load.",
      page_stuck: "The interface did not appear within {seconds} seconds (its files may be missing or damaged).",
      renderer_gone: "The interface process exited unexpectedly."
    },
    detail: "Technical details: {detail}",
    log: "Start-up log: {log}",
    crash: 'Windows crash records: open Event Viewer \u2192 Windows Logs \u2192 Application and look for errors from source "Application Error" for Fluxgate.exe. Send them to support together with the start-up log.',
    retry: "Retry",
    openLogs: "Open log folder",
    eventViewer: "Open Event Viewer",
    quit: "Quit"
  }
};
var esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var fill3 = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
function recoveryPageHtml(o) {
  const t = RECOVERY_TEXT[o.locale];
  const win = (o.platform ?? process.platform) === "win32";
  const detail = (o.detail ?? "").slice(0, 600);
  const btn = (action, label, primary = false) => `<a class="btn${primary ? " primary" : ""}" href="${RECOVERY_SCHEME}//${action}" data-action="${action}">${esc(label)}</a>`;
  return `<!doctype html>
<html lang="${o.locale === "zh" ? "zh-CN" : "en"}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${esc(t.title)}</title>
<style>
  html, body { margin: 0; background: #ffffff; color: #171717; -webkit-app-region: drag; user-select: none; }
  body { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; font: 14px/1.6 system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; }
  main { max-width: 560px; width: 100%; -webkit-app-region: no-drag; user-select: text; }
  h1 { font-size: 20px; font-weight: 600; margin: 0 0 12px; }
  p { margin: 0 0 10px; }
  .muted { color: #52525b; font-size: 12px; overflow-wrap: anywhere; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
  .btn { display: inline-block; padding: 7px 14px; border: 1px solid #d4d4d4; border-radius: 8px; color: #171717; text-decoration: none; transition: background-color .15s ease, border-color .15s ease; }
  .btn:hover { background: #f5f5f5; }
  .btn.primary { background: #171717; border-color: #171717; color: #ffffff; }
  .btn.primary:hover { background: #333333; }
  @media (prefers-color-scheme: dark) {
    html, body { background: #171412; color: #fafafa; }
    .muted { color: #a1a1aa; }
    .btn { border-color: rgba(255, 255, 255, 0.16); color: #fafafa; background: #1c1c1f; }
    .btn:hover { background: #27272a; }
    .btn.primary { background: #f4f4f5; border-color: #f4f4f5; color: #09090b; }
    .btn.primary:hover { background: #e4e4e7; }
  }
</style>
<main role="alert" data-problem="${esc(o.problem)}">
  <h1>${esc(t.title)}</h1>
  <p>${esc(fill3(t.problems[o.problem], { seconds: String(Math.round((o.deadlineMs ?? STARTUP_DEADLINE_MS) / 1e3)) }))}</p>
  ${detail ? `<p class="muted">${esc(fill3(t.detail, { detail }))}</p>` : ""}
  <p class="muted">${esc(fill3(t.log, { log: o.logFile }))}</p>
  ${win ? `<p class="muted">${esc(t.crash)}</p>` : ""}
  <div class="actions">
    ${btn("retry", t.retry, true)}
    ${btn("open-logs", t.openLogs)}
    ${win ? btn("event-viewer", t.eventViewer) : ""}
    ${btn("quit", t.quit)}
  </div>
</main>
</html>`;
}
function recoveryPageUrl(html) {
  return `data:text/html;charset=utf-8;base64,${Buffer.from(html, "utf8").toString("base64")}`;
}
function parseRecoveryAction(url) {
  const m = /^fluxgate-recovery:\/\/(retry|open-logs|event-viewer|quit)\/?$/i.exec(url.trim());
  return m ? m[1].toLowerCase() : null;
}
function openEventViewer() {
  if (process.platform !== "win32") return;
  const exe = import_node_path15.default.win32.join(process.env.SystemRoot || process.env.windir || "C:\\Windows", "System32", "eventvwr.exe");
  try {
    (0, import_node_child_process6.spawn)(exe, [], { detached: true, stdio: "ignore" }).unref();
  } catch {
  }
}
function createLaunchRecovery(ctx) {
  let showing = null;
  let detach = null;
  let busy = false;
  const act = async (action) => {
    const problem = showing;
    ctx.log?.(`launch recovery: ${action} (${problem ?? "none"})`);
    if (action === "open-logs") {
      try {
        ctx.showItemInFolder(ctx.startupLogFile);
      } catch {
      }
      return;
    }
    if (action === "event-viewer") {
      (ctx.openEventViewer ?? openEventViewer)();
      return;
    }
    if (action === "quit") {
      ctx.quit();
      return;
    }
    if (busy || !problem) return;
    busy = true;
    try {
      showing = null;
      await ctx.retry(problem);
    } finally {
      busy = false;
    }
  };
  return {
    get showing() {
      return showing;
    },
    async show(problem, detail = "") {
      const wc = ctx.getWebContents();
      if (!wc || wc.isDestroyed()) return;
      showing = problem;
      ctx.log?.(`launch recovery: ${problem} ${detail}`);
      if (!detach) {
        const onNav = (e, url) => {
          const action = parseRecoveryAction(url);
          if (!action) return;
          e.preventDefault();
          void act(action);
        };
        wc.on("will-navigate", onNav);
        detach = () => wc.removeListener("will-navigate", onNav);
      }
      ctx.showWindow();
      const html = recoveryPageHtml({ problem, detail, logFile: ctx.startupLogFile, locale: ctx.locale(), platform: ctx.platform, deadlineMs: ctx.deadlineMs });
      try {
        await wc.loadURL(recoveryPageUrl(html));
      } catch (e) {
        ctx.log?.(`launch recovery: page load failed: ${e.message}`);
      }
    },
    dispose() {
      detach?.();
      detach = null;
      showing = null;
    }
  };
}

export { RECOVERY_SCHEME, RECOVERY_TEXT, RENDER_POLL_MS, RENDER_PROBE_SCRIPT, STARTUP_DEADLINE_MS, TRANSLATED_DEADLINE_FACTOR, createLaunchRecovery, createLaunchWatchdog, launchDeadlineMs, esc, fill3, isRendered, openEventViewer, parseRecoveryAction, recoveryPageHtml, recoveryPageUrl, watchRenderer };
