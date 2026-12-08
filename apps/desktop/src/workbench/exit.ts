// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_child_process5 from "node:child_process";
import * as import_node_path14 from "node:path";
import { ProcessSnapshotter } from "../../../backend/src/workbench/runners/process-snapshot";
import { appRestartDecision, UPDATE_MAX_WAIT_MS } from "../../../backend/src/workbench/ssh/remote/lifecycle";
/* ---- */
var LIFECYCLE_CHANNEL = "fluxgate.lifecycle";
var LIFECYCLE_VERSION = 1;
var EXIT_BUDGET_MS = 5e3;
var BACKEND_SHUTDOWN_BUDGET_MS = 3300;
var seq = 0;
var newId = (prefix) => `${prefix}-${process.pid}-${++seq}-${Date.now().toString(36)}`;
function isLifecycleReply(m, id) {
  return !!m && typeof m === "object" && m.channel === LIFECYCLE_CHANNEL && m.v === LIFECYCLE_VERSION && m.id === id;
}
var sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
function createExitCoordinator(opts) {
  const now = opts.now ?? Date.now;
  const log = opts.log ?? (() => {
  });
  const budget = opts.budgetMs ?? EXIT_BUDGET_MS;
  const backendBudget = opts.backendBudgetMs ?? BACKEND_SHUTDOWN_BUDGET_MS;
  const killTree = opts.killTree ?? defaultKillTree;
  let ownHelper = null;
  const snapshotter = opts.snapshotter ?? (() => process.platform === "win32" ? ownHelper ??= new ProcessSnapshotter({ startTimeoutMs: 3e3, requestTimeoutMs: 2e3, log }) : null);
  const releaseSnapshotter = () => {
    if (!ownHelper) return;
    try {
      ownHelper.stop();
    } catch {
    }
    ownHelper = null;
  };
  const queryProcesses = async (pids) => {
    const snap = snapshotter();
    if (!snap) return null;
    const rows = await snap.tree(pids);
    if (!rows) return null;
    const wanted = new Set(pids);
    const out = /* @__PURE__ */ new Map();
    for (const r of rows) if (wanted.has(r.pid)) out.set(r.pid, { pid: r.pid, name: r.name, createdMs: r.createdMs });
    return out;
  };
  const killVerified = async (targets) => {
    const snap = snapshotter();
    if (!snap) return null;
    const outcomes = await snap.killIdentified(targets);
    if (!outcomes) {
      log("exit: identity-checked kill unavailable (snapshot helper down or in CIM fallback); orphans reported, not killed");
      return null;
    }
    const notKilled = outcomes.filter((o) => o.status !== "killed" && o.status !== "gone" && o.status !== "exited");
    if (notKilled.length) log(`exit: orphans left alone: ${notKilled.map((o) => `${o.pid}:${o.status}`).join(", ")}`);
    return new Set(outcomes.filter((o) => o.status === "killed").map((o) => o.pid));
  };
  const running = /* @__PURE__ */ new WeakMap();
  function waitExit(child, exited, ms) {
    if (exited.v) return Promise.resolve(true);
    return new Promise((resolve4) => {
      const done = (v) => {
        clearTimeout(t);
        child.removeListener("exit", onExit);
        resolve4(v);
      };
      const onExit = () => done(true);
      const t = setTimeout(() => done(exited.v), Math.max(0, ms));
      child.on("exit", onExit);
    });
  }
  async function runOnce(reason, alongside) {
    const t0 = now();
    const left = () => budget - (now() - t0);
    const child = opts.getBackend();
    const base = { reason, graceful: false, backendExited: true, forced: false, backend: null, leftovers: [] };
    if (!child || !child.pid) {
      await alongside?.catch(() => void 0);
      return { ...base, ok: true, durationMs: now() - t0 };
    }
    const pid = child.pid;
    const exited = { v: false };
    const onExit = () => {
      exited.v = true;
    };
    child.on("exit", onExit);
    let roster = null;
    let report = null;
    const id = newId(reason);
    const done = new Promise((resolve4) => {
      const onMessage = (m) => {
        if (!isLifecycleReply(m, id)) return;
        if (m.type === "shutdown.started" && Array.isArray(m.owned)) roster = m.owned;
        if (m.type === "shutdown.done" && m.report && typeof m.report === "object") {
          report = m.report;
          finish();
        }
      };
      const onGone = () => finish();
      const t = setTimeout(() => finish(), Math.max(0, Math.min(backendBudget + 400, budget - 1300)));
      function finish() {
        clearTimeout(t);
        child.removeListener("message", onMessage);
        child.removeListener("exit", onGone);
        resolve4();
      }
      child.on("message", onMessage);
      child.on("exit", onGone);
      try {
        child.postMessage({ channel: LIFECYCLE_CHANNEL, v: LIFECYCLE_VERSION, type: "shutdown", id, reason, budgetMs: backendBudget });
      } catch {
        finish();
      }
    });
    await Promise.all([done, alongside?.catch(() => void 0)]);
    const graceful = report !== null;
    if (!exited.v && graceful) {
      try {
        child.postMessage({ channel: LIFECYCLE_CHANNEL, v: LIFECYCLE_VERSION, type: "exit", id: `${id}-x` });
      } catch {
      }
      await waitExit(child, exited, Math.max(300, left() - 900));
    }
    let forced = false;
    if (!exited.v) {
      forced = true;
      log(`exit: backend did not leave in time (graceful=${graceful}); killing its tree`);
      await Promise.race([killTree(pid), sleep(Math.max(300, left() - 700))]);
      try {
        child.kill();
      } catch {
      }
      await waitExit(child, exited, Math.max(200, Math.min(800, left() - 500)));
    }
    child.removeListener("exit", onExit);
    const leftoversIn = report?.leftovers ?? [];
    const candidates = /* @__PURE__ */ new Map();
    if (!graceful && roster) for (const p of roster) candidates.set(p.pid, p);
    for (const p of leftoversIn) candidates.set(p.pid, p);
    let leftovers = [];
    if (candidates.size) {
      const check = async () => {
        const live = await Promise.race([queryProcesses([...candidates.keys()]).catch(() => null), sleep(Math.max(500, left())).then(() => null)]);
        if (!live) return { alive: [...candidates.values()].filter((p) => isAlive(p.pid)), verified: [], live: null };
        const sameName = (p) => {
          const cur = live.get(p.pid);
          return !!cur && cur.name.toLowerCase() === p.name.toLowerCase();
        };
        const startKnown = (p) => {
          const cur = live.get(p.pid);
          return !!cur && p.createdMs > 0 && cur.createdMs > 0;
        };
        const sameStart = (p) => Math.abs(live.get(p.pid).createdMs - p.createdMs) < 1e3;
        const all = [...candidates.values()];
        return {
          alive: all.filter((p) => sameName(p) && (!startKnown(p) || sameStart(p))),
          verified: all.filter((p) => sameName(p) && startKnown(p) && sameStart(p)),
          live
        };
      };
      let state2 = await check();
      if (state2.verified.length) {
        const targets = state2.verified.map((p) => ({ pid: p.pid, createdMs: state2.live?.get(p.pid)?.createdMs ?? p.createdMs }));
        const killed = await Promise.race([killVerified(targets).catch(() => null), sleep(Math.max(300, left())).then(() => null)]);
        if (killed) {
          state2 = await check();
          for (let i = 0; i < 4 && state2.alive.some((p) => killed.has(p.pid)) && left() > 250; i++) {
            await sleep(150);
            state2 = await check();
          }
        }
      }
      leftovers = state2.alive.map((p) => ({ pid: p.pid, name: p.name }));
    }
    releaseSnapshotter();
    if (!exited.v) leftovers.unshift({ pid, name: "backend" });
    const out = {
      reason,
      ok: exited.v && leftovers.length === 0,
      durationMs: now() - t0,
      graceful,
      backendExited: exited.v,
      forced,
      backend: report,
      leftovers
    };
    log(`exit: ${reason} ${out.ok ? "clean" : "incomplete"} in ${out.durationMs} ms (graceful=${graceful}, forced=${forced}, leftovers=${leftovers.length})`);
    return out;
  }
  return {
    status(timeoutMs = 800) {
      const child = opts.getBackend();
      if (!child) return Promise.resolve(null);
      const id = newId("status");
      return new Promise((resolve4) => {
        const onMessage = (m) => {
          if (!isLifecycleReply(m, id) || m.type !== "status") return;
          const a = m.activity;
          if (!a || !Number.isInteger(a.local) || !Number.isInteger(a.remote)) {
            finish(null);
            return;
          }
          finish(Number.isInteger(a.wsl) && a.wsl > 0 ? { local: a.local, remote: a.remote, wsl: Math.min(a.wsl, a.local) } : { local: a.local, remote: a.remote });
        };
        const t = setTimeout(() => finish(null), timeoutMs);
        function finish(v) {
          clearTimeout(t);
          child.removeListener("message", onMessage);
          resolve4(v);
        }
        child.on("message", onMessage);
        try {
          child.postMessage({ channel: LIFECYCLE_CHANNEL, v: LIFECYCLE_VERSION, type: "status", id });
        } catch {
          finish(null);
        }
      });
    },
    run(reason, o = {}) {
      const child = opts.getBackend();
      if (!child) return runOnce(reason, o.alongside);
      let r = running.get(child);
      if (!r) {
        r = runOnce(reason, o.alongside);
        running.set(child, r);
      }
      return r;
    }
  };
}
function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
}
var system32 = (exe) => import_node_path14.default.win32.join(process.env.SystemRoot || process.env.windir || "C:\\Windows", "System32", exe);
function defaultKillTree(pid) {
  if (process.platform !== "win32") {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
    }
    return Promise.resolve();
  }
  return new Promise((resolve4) => (0, import_node_child_process5.execFile)(system32("taskkill.exe"), ["/PID", String(pid), "/T", "/F"], { windowsHide: true, timeout: 3e3, encoding: "buffer" }, () => resolve4()));
}
function openTaskManager() {
  if (process.platform !== "win32") return;
  try {
    (0, import_node_child_process5.spawn)(system32("Taskmgr.exe"), [], { detached: true, stdio: "ignore", windowsHide: false }).unref();
  } catch {
  }
}
var EXIT_TEXT = {
  zh: {
    quitTitle: "\u9000\u51FA Fluxgate\uFF1F",
    quitStillRunning: "\u4F1A\u8BDD\u4ECD\u5728\u8FD0\u884C",
    quitLocal: "\u6709 {n} \u4E2A\u7F16\u7A0B\u4F1A\u8BDD\u6B63\u5728\u8FD0\u884C\uFF0C\u9000\u51FA\u4F1A\u505C\u6B62\u5B83\u4EEC\uFF08\u53EF\u4EE5\u4E4B\u540E\u91CD\u5F00\u7EE7\u7EED\uFF09\u3002",
    quitLocalWsl: "\u6709 {n} \u4E2A\u7F16\u7A0B\u4F1A\u8BDD\u6B63\u5728\u8FD0\u884C\uFF08\u5176\u4E2D {w} \u4E2A\u5728 WSL \u91CC\uFF09\uFF0C\u9000\u51FA\u4F1A\u505C\u6B62\u5B83\u4EEC\uFF08\u53EF\u4EE5\u4E4B\u540E\u91CD\u5F00\u7EE7\u7EED\uFF09\u3002",
    quitRemote: "\u6709 {n} \u4E2A\u4F1A\u8BDD\u5728\u8FDC\u7AEF\u8FD0\u884C\uFF0C\u9000\u51FA\u540E\u5B83\u4EEC\u4F1A\u7EE7\u7EED\u8FD0\u884C\uFF0C\u672C\u673A\u4E0D\u4F1A\u7ED3\u675F\u5B83\u4EEC\uFF1B\u91CD\u65B0\u6253\u5F00 Fluxgate \u540E\u4F1A\u81EA\u52A8\u63A5\u4E0A\u3002",
    quitNoRemote: "\u6CA1\u6709\u5728\u8FDC\u7AEF\u8FD0\u884C\u7684\u4EFB\u52A1\u3002",
    quitConfirm: "\u9000\u51FA",
    quitWait: "\u672C\u8F6E\u7ED3\u675F\u540E\u9000\u51FA",
    quitStop: "\u505C\u6B62\u5E76\u9000\u51FA",
    quitCancel: "\u53D6\u6D88",
    stuckTitle: "Fluxgate \u6CA1\u80FD\u7ED3\u675F\u6240\u6709\u540E\u53F0\u8FDB\u7A0B",
    stuckMessage: "\u4E0B\u9762\u7684\u8FDB\u7A0B\u6CA1\u6709\u968F\u5E94\u7528\u9000\u51FA\u3002\u53EF\u4EE5\u5728 Windows \u4EFB\u52A1\u7BA1\u7406\u5668\u91CC\u624B\u52A8\u7ED3\u675F\u5B83\u4EEC\u3002",
    stuckSteps: "\u6309 Ctrl+Shift+Esc \u6253\u5F00\u4EFB\u52A1\u7BA1\u7406\u5668 \u2192 \u300C\u8BE6\u7EC6\u4FE1\u606F\u300D\u9875 \u2192 \u6309 PID \u627E\u5230\u4E0B\u5217\u8FDB\u7A0B \u2192 \u53F3\u952E\u300C\u7ED3\u675F\u4EFB\u52A1\u300D\u3002\u5982\u679C\u4EFB\u52A1\u7BA1\u7406\u5668\u91CC\u4E5F\u7ED3\u675F\u4E0D\u4E86\uFF0C\u91CD\u542F\u7535\u8111\u5373\u53EF\u3002",
    stuckProcess: "{name}\uFF08PID {pid}\uFF09",
    openTaskManager: "\u6253\u5F00\u4EFB\u52A1\u7BA1\u7406\u5668",
    close: "\u5173\u95ED"
  },
  en: {
    quitTitle: "Quit Fluxgate?",
    quitStillRunning: "Sessions are still running",
    quitLocal: "{n} coding session(s) are running. Quitting stops them (you can reopen and continue later).",
    quitLocalWsl: "{n} coding session(s) are running ({w} in WSL). Quitting stops them (you can reopen and continue later).",
    quitRemote: "{n} session(s) run on a remote machine. They keep running after you quit; this computer does not end them. Fluxgate reconnects to them when you open it again.",
    quitNoRemote: "No tasks are running on a remote machine.",
    quitConfirm: "Quit",
    quitWait: "Quit when finished",
    quitStop: "Stop and quit",
    quitCancel: "Cancel",
    stuckTitle: "Fluxgate could not end all background processes",
    stuckMessage: "The processes below did not exit with the app. You can end them in Windows Task Manager.",
    stuckSteps: "Press Ctrl+Shift+Esc to open Task Manager \u2192 Details tab \u2192 find the processes below by PID \u2192 right-click \u2192 End task. If Task Manager cannot end them either, restart the computer.",
    stuckProcess: "{name} (PID {pid})",
    openTaskManager: "Open Task Manager",
    close: "Close"
  }
};
var fill2 = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
function quitDecision(activity, locale, opts = {}) {
  if (!activity || activity.local <= 0 && activity.remote <= 0) return null;
  const t = EXIT_TEXT[locale];
  const title = opts.again ? t.quitStillRunning : t.quitTitle;
  const remote = activity.remote > 0 ? fill2(t.quitRemote, { n: activity.remote }) : t.quitNoRemote;
  if (activity.local > 0) {
    const wsl = activity.wsl ?? 0;
    const message = wsl > 0 ? fill2(t.quitLocalWsl, { n: activity.local, w: Math.min(wsl, activity.local) }) : fill2(t.quitLocal, { n: activity.local });
    return { title, message, detail: remote, buttons: [t.quitWait, t.quitStop, t.quitCancel], actions: ["wait", "quit", "cancel"], defaultId: 0, cancelId: 2 };
  }
  return { title, message: remote, detail: "", buttons: [t.quitConfirm, t.quitCancel], actions: ["quit", "cancel"], defaultId: 0, cancelId: 1 };
}
async function decideQuit(deps) {
  const now = deps.now ?? Date.now;
  const pollMs = deps.pollMs ?? 2e3;
  let waitingSince = null;
  let askNow = true;
  const waiting = (on) => {
    try {
      deps.onWaiting?.(on);
    } catch {
    }
  };
  try {
    for (; ; ) {
      const activity = await deps.status();
      if (waitingSince !== null) {
        const decision = appRestartDecision({ runningRemoteTasks: Math.max(activity?.local ?? 0, 0), waitingSinceMs: waitingSince, nowMs: now(), canRejoinAfterRestart: false, maxWaitMs: deps.maxWaitMs ?? UPDATE_MAX_WAIT_MS });
        if (decision === "restart_now") {
          deps.log?.("quit: the running turns ended; quitting");
          return "quit";
        }
        if (decision === "wait_and_ask") askNow = true;
        if (!askNow) {
          const woke = await deps.wait(pollMs);
          if (woke === "cancelled") {
            deps.log?.("quit: the pending quit was cancelled");
            return "cancel";
          }
          askNow = woke === "woken";
          continue;
        }
      }
      const dialog2 = quitDecision(activity, deps.locale, { again: waitingSince !== null });
      if (!dialog2) return "quit";
      const action = dialog2.actions[await deps.ask(dialog2)] ?? "cancel";
      if (action !== "wait") return action;
      deps.log?.(`quit: waiting for ${activity?.local ?? 0} running session(s) to finish their turn`);
      if (waitingSince === null) waiting(true);
      waitingSince = now();
      askNow = false;
    }
  } finally {
    if (waitingSince !== null) waiting(false);
  }
}
var QUIT_PENDING_CHANNEL = "studio:quit-pending";
var QUIT_PENDING_GET_CHANNEL = "studio:quit-pending:get";
var QUIT_CANCEL_CHANNEL = "studio:quit-cancel";
function exitGuidance(report, locale) {
  if (report.ok) return null;
  const t = EXIT_TEXT[locale];
  const list = report.leftovers.slice(0, 12).map((p) => fill2(t.stuckProcess, { name: p.name, pid: p.pid })).join("\n");
  return { title: t.stuckTitle, message: t.stuckMessage, detail: `${list}

${t.stuckSteps}`, buttons: [t.openTaskManager, t.close] };
}

export { BACKEND_SHUTDOWN_BUDGET_MS, EXIT_BUDGET_MS, EXIT_TEXT, LIFECYCLE_CHANNEL, LIFECYCLE_VERSION, QUIT_CANCEL_CHANNEL, QUIT_PENDING_CHANNEL, QUIT_PENDING_GET_CHANNEL, createExitCoordinator, decideQuit, defaultKillTree, exitGuidance, fill2, isAlive, isLifecycleReply, newId, openTaskManager, quitDecision, seq, sleep, system32 };
