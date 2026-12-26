// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ProcessSnapshotter } from "./runners/process-snapshot";
import { killProcessTree2 } from "./runners/process-tree";

var LIFECYCLE_CHANNEL = "fluxgate.lifecycle", LIFECYCLE_VERSION = 1, BACKEND_SHUTDOWN_BUDGET_MS = 3300, REASONS = /* @__PURE__ */ new Set(["quit", "migrate", "restart", "signal"]), ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
function parseLifecycleRequest(raw2) {
  if (!raw2 || typeof raw2 != "object") return null;
  let m = raw2;
  if (m.channel !== LIFECYCLE_CHANNEL || m.v !== LIFECYCLE_VERSION || typeof m.id != "string" || !ID_RE.test(m.id)) return null;
  if (m.type === "exit" || m.type === "status") return { channel: LIFECYCLE_CHANNEL, v: 1, type: m.type, id: m.id };
  if (m.type !== "shutdown" || typeof m.reason != "string" || !REASONS.has(m.reason)) return null;
  let budget = typeof m.budgetMs == "number" && Number.isFinite(m.budgetMs) ? Math.min(Math.max(Math.round(m.budgetMs), 500), 3e4) : BACKEND_SHUTDOWN_BUDGET_MS;
  return { channel: LIFECYCLE_CHANNEL, v: 1, type: "shutdown", id: m.id, reason: m.reason, budgetMs: budget };
}
var sameProcess = (a, b) => a.pid === b.pid && a.createdMs > 0 && b.createdMs > 0 && a.createdMs === b.createdMs, createdAfter = (child, parent) => child.createdMs > 0 && parent.createdMs > 0 && child.createdMs > parent.createdMs;
function ownedProcesses(tree, roots, protectedPids = /* @__PURE__ */ new Set()) {
  let rootSet = new Set(roots), byParent = /* @__PURE__ */ new Map();
  for (let p of tree) {
    if (p.pid === p.ppid) continue;
    let list = byParent.get(p.ppid) ?? [];
    list.push(p), byParent.set(p.ppid, list);
  }
  let out2 = [], seen = new Set(rootSet), queue = [...rootSet];
  for (; queue.length; ) {
    let parent = queue.shift(), parentEntry = tree.find((p) => p.pid === parent);
    for (let child of byParent.get(parent) ?? [])
      seen.has(child.pid) || protectedPids.has(child.pid) || child.createdMs > 0 && (parentEntry && !createdAfter(child, parentEntry) || (seen.add(child.pid), out2.push(child), queue.push(child.pid)));
  }
  return out2;
}
function stillOwned(roster, later, roots, protectedPids = /* @__PURE__ */ new Set()) {
  let rootSet = new Set(roots), liveByPid = new Map(later.map((p) => [p.pid, p])), ours = /* @__PURE__ */ new Map();
  for (let p of later)
    rootSet.has(p.pid) || protectedPids.has(p.pid) || roster.some((r) => sameProcess(r, p)) && ours.set(p.pid, p);
  let parentMakesOurs = (p) => {
    if (rootSet.has(p.ppid)) {
      let rootEntry = liveByPid.get(p.ppid);
      return rootEntry ? createdAfter(p, rootEntry) : p.createdMs > 0;
    }
    let live = liveByPid.get(p.ppid);
    if (live && ours.has(live.pid)) return createdAfter(p, live);
    let r = roster.find((x2) => x2.pid === p.ppid);
    return !r || !createdAfter(p, r) ? !1 : live && !sameProcess(live, r) ? !!(p.createdMs && live.createdMs && p.createdMs < live.createdMs) : !0;
  }, grew = !0;
  for (; grew; ) {
    grew = !1;
    for (let p of later)
      ours.has(p.pid) || rootSet.has(p.pid) || protectedPids.has(p.pid) || p.pid === p.ppid || p.createdMs > 0 && (roster.some((r) => r.pid === p.pid && !sameProcess(r, p)) || parentMakesOurs(p) && (ours.set(p.pid, p), grew = !0));
  }
  return [...ours.values()];
}
function topmost(entries) {
  let pids = new Set(entries.map((e10) => e10.pid));
  return entries.filter((e10) => !pids.has(e10.ppid));
}
var lite = (p) => ({ pid: p.pid, ppid: p.ppid, name: p.name, createdMs: p.createdMs }), withTimeout3 = (p, ms2, fallback) => new Promise((resolve10) => {
  let t2 = setTimeout(() => resolve10(fallback), Math.max(0, ms2));
  p.then((v10) => {
    clearTimeout(t2), resolve10(v10);
  }, () => {
    clearTimeout(t2), resolve10(fallback);
  });
});
function createBackendLifecycle(opts) {
  let now5 = opts.now ?? Date.now, log2 = opts.log ?? (() => {
  }), roots = opts.roots ?? [process.pid], snapshotter = null, ownSnapshotter = () => snapshotter ??= new ProcessSnapshotter({ startTimeoutMs: 3e3, requestTimeoutMs: 2e3, log: log2 }), snapshot = opts.snapshot !== void 0 ? opts.snapshot : process.platform === "win32" ? (r) => ownSnapshotter().tree(r) : null, prewarm = () => {
    opts.snapshot === void 0 && process.platform === "win32" && running === null && ownSnapshotter().start();
  }, killSurvivors = async (list) => {
    if (!opts.killTree && opts.snapshot === void 0 && process.platform === "win32") {
      let targets = list.filter((p) => p.createdMs > 0).map((p) => ({ pid: p.pid, createdMs: p.createdMs }));
      targets.length > 0 && await ownSnapshotter().killIdentified(targets);
      return;
    }
    let killTree2 = opts.killTree ?? killProcessTree2;
    await Promise.all(topmost(list).map((p) => killTree2(p.pid)));
  }, protectedPids = () => /* @__PURE__ */ new Set([...opts.protectedPids?.() ?? [], ...snapshotter?.pid ? [snapshotter.pid] : []]), dispose = () => {
    try {
      opts.disposeSnapshot?.();
    } catch {
    }
    try {
      snapshotter?.stop();
    } catch {
    }
    snapshotter = null;
  }, running = null, lastReport = null, startedListeners = [];
  async function run3(reason, budgetMs, id) {
    let t02 = now5(), left = () => budgetMs - (now5() - t02), roster = null;
    if (snapshot) {
      let tree = await withTimeout3(snapshot(roots), Math.min(1500, Math.max(300, budgetMs * 0.3)), null);
      roster = tree ? ownedProcesses(tree, roots, protectedPids()) : null;
    }
    for (let l2 of startedListeners)
      try {
        l2(roster ? roster.map(lite) : null, id);
      } catch {
      }
    log2(`lifecycle: shutdown (${reason}) owned=${roster ? roster.length : "unknown"}`);
    let engineBudget = Math.max(300, left() - 1e3), e02 = now5(), timedOut = !1;
    await withTimeout3(opts.shutdownWorkbench(engineBudget).then(() => !1), engineBudget + 200, !0).then((v10) => {
      timedOut = v10;
    });
    let engineMs = now5() - e02, reclaimed = 0, leftovers = [], snapState = roster ? "ok" : "unavailable";
    if (snapshot) {
      let known = roster ?? [], scanRoots = [.../* @__PURE__ */ new Set([...roots, ...known.map((p) => p.pid)])], later = await withTimeout3(snapshot(scanRoots), Math.max(300, Math.min(1500, left() - 300)), null);
      if (later) {
        snapState = "ok";
        let survivors = roster ? stillOwned(roster, later, roots, protectedPids()) : ownedProcesses(later, roots, protectedPids());
        if (survivors.length) {
          await withTimeout3(killSurvivors(survivors), Math.max(300, left() - 200), void 0);
          let verify2 = async () => {
            let check3 = await withTimeout3(snapshot([.../* @__PURE__ */ new Set([...scanRoots, ...survivors.map((p) => p.pid)])]), Math.max(200, Math.min(1e3, left())), null);
            return check3 ? stillOwned([...known, ...survivors], check3, roots, protectedPids()).filter((p) => survivors.some((s) => sameProcess(s, p)) || known.some((k2) => sameProcess(k2, p))) : survivors;
          };
          leftovers = await verify2(), leftovers.length && left() > 400 && (await withTimeout3(killSurvivors(leftovers), Math.max(200, left() - 300), void 0), await new Promise((resolve10) => setTimeout(resolve10, Math.min(250, Math.max(0, left() - 300)))), leftovers = await verify2()), reclaimed = survivors.length - leftovers.length;
        }
      } else
        snapState = "unavailable";
    }
    let report = {
      id,
      reason,
      ok: leftovers.length === 0,
      durationMs: now5() - t02,
      engineMs,
      enginesTimedOut: timedOut,
      snapshot: snapState,
      owned: roster ? roster.length : 0,
      reclaimed,
      leftovers: leftovers.map(lite)
    };
    return log2(`lifecycle: shutdown done in ${report.durationMs} ms (engines ${engineMs} ms${timedOut ? ", timed out" : ""}; reclaimed ${reclaimed}; leftovers ${leftovers.length})`), lastReport = report, report;
  }
  let lifecycle = {
    get shuttingDown() {
      return running !== null;
    },
    dispose,
    shutdown(reason, budgetMs = BACKEND_SHUTDOWN_BUDGET_MS, id = `sd-${now5()}`) {
      return running ??= run3(reason, budgetMs, id).catch((err) => {
        log2(`lifecycle: shutdown failed: ${String(err?.message ?? err)}`);
        let report = { id, reason, ok: !1, durationMs: 0, engineMs: 0, enginesTimedOut: !0, snapshot: "unavailable", owned: 0, reclaimed: 0, leftovers: [] };
        return lastReport = report, report;
      }), running;
    },
    handle(raw2, reply, exit) {
      let req2 = parseLifecycleRequest(raw2);
      if (!req2) return !1;
      if (req2.type === "status") {
        prewarm();
        let activity = { local: 0, remote: 0 };
        try {
          activity = opts.activity?.() ?? activity;
        } catch {
        }
        return reply({ channel: LIFECYCLE_CHANNEL, v: 1, type: "status", id: req2.id, activity }), !0;
      }
      return req2.type === "shutdown" ? (running === null && startedListeners.push((owned, id) => reply({ channel: LIFECYCLE_CHANNEL, v: 1, type: "shutdown.started", id, owned })), lifecycle.shutdown(req2.reason, req2.budgetMs, req2.id).then((report) => {
        reply({ channel: LIFECYCLE_CHANNEL, v: 1, type: "shutdown.done", id: req2.id, report: { ...report, id: req2.id } });
      }), !0) : ((async () => {
        lastReport || await lifecycle.shutdown("quit"), dispose();
        try {
          await withTimeout3(Promise.resolve(opts.beforeExit?.()), 800, void 0);
        } catch {
        }
        reply({ channel: LIFECYCLE_CHANNEL, v: 1, type: "exit.ack", id: req2.id }), setTimeout(() => exit(0), 20);
      })(), !0);
    }
  };
  return lifecycle;
}
function installBackendLifecycle(opts) {
  let lifecycle = createBackendLifecycle(opts), exit = opts.exit ?? ((code) => process.exit(code)), port3 = opts.parentPort !== void 0 ? opts.parentPort : process.parentPort ?? null;
  if (port3 && port3.on("message", (e10) => {
    let message = e10?.data;
    if (message?.channel === "workbench.remote" && message.action === "user-active") {
      opts.onUserActive?.();
      return;
    }
    if (message?.channel === "workbench.proxy") {
      opts.onSystemProxy?.(message.proxy);
      return;
    }
    lifecycle.handle(e10?.data, (m) => {
      try {
        port3.postMessage(m);
      } catch {
      }
    }, exit);
  }), opts.signals !== !1) {
    let onSignal = () => {
      lifecycle.shutdown("signal").finally(async () => {
        lifecycle.dispose();
        try {
          await withTimeout3(Promise.resolve(opts.beforeExit?.()), 800, void 0);
        } catch {
        }
        exit(0);
      });
    };
    process.on("SIGTERM", onSignal), process.on("SIGINT", onSignal);
  }
  return lifecycle;
}
function countActivity(sessions, place) {
  let busy = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), local = 0, remote2 = 0, wsl = 0;
  for (let s of sessions) {
    if (!busy.has(s.live.state)) continue;
    let where2 = place(s.runnerKind);
    where2 === !0 || where2 === "remote" ? remote2++ : (local++, where2 === "wsl" && wsl++);
  }
  return { local, remote: remote2, wsl };
}

export { BACKEND_SHUTDOWN_BUDGET_MS, ID_RE, LIFECYCLE_CHANNEL, LIFECYCLE_VERSION, REASONS, countActivity, createBackendLifecycle, createdAfter, installBackendLifecycle, lite, ownedProcesses, parseLifecycleRequest, sameProcess, stillOwned, topmost, withTimeout3 };
