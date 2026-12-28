// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { claudeBinOverride } from "../dev-switches";
import { WorkbenchError } from "../errors";
import { sharedProcessSnapshotter, verifiedDescendants } from "./process-snapshot";

import { execFile as execFile4 } from "node:child_process";
import { createRequire as createRequire4 } from "node:module";
import fs31 from "node:fs";
import path36 from "node:path";
function toAsarUnpackedPath(p) {
  return p.replace(/([\\/])app\.asar(?=[\\/])/g, "$1app.asar.unpacked");
}
function nativePackageSpecifier(platform2 = process.platform, arch = process.arch) {
  return `@anthropic-ai/claude-agent-sdk-${platform2}-${arch}/claude${platform2 === "win32" ? ".exe" : ""}`;
}
function resolveClaudeExecutable(env2 = process.env, opts = {}) {
  let override = claudeBinOverride(env2, opts);
  if (override) {
    if (!fs31.existsSync(override)) throw new WorkbenchError("ENGINE_BINARY_MISSING", "engine binary override not found", { detail: override });
    return { path: override, source: "env" };
  }
  let resolved;
  try {
    resolved = createRequire4(import.meta.url).resolve(nativePackageSpecifier());
  } catch (err) {
    throw new WorkbenchError("ENGINE_BINARY_MISSING", "engine package not installed", { detail: nativePackageSpecifier(), cause: err });
  }
  let real2 = toAsarUnpackedPath(resolved);
  if (!fs31.existsSync(real2)) throw new WorkbenchError("ENGINE_BINARY_MISSING", "engine binary missing on disk", { detail: real2 });
  return { path: real2, source: real2 === resolved ? "node_modules" : "asar-unpacked" };
}
function taskkillRoot(pid) {
  let root2 = process.env.SystemRoot || process.env.SYSTEMROOT || process.env.windir || "C:\\Windows", exe2 = path36.win32.join(root2, "System32", "taskkill.exe");
  return new Promise((resolve10) => {
    execFile4(exe2, ["/PID", String(pid), "/F"], { windowsHide: !0, timeout: 5e3, encoding: "buffer", env: { SystemRoot: root2 } }, () => resolve10());
  });
}
/** The processes of this computer (macOS, Linux), or null. One `-o` per column: BSD reads "pid=,ppid=" as one heading. */
function posixProcesses() {
  return new Promise((resolve10) => {
    execFile4("/bin/ps", ["-ax", "-o", "pid=", "-o", "ppid=", "-o", "pgid=", "-o", "stat=", "-o", "lstart="], { timeout: 2e3, encoding: "utf8", maxBuffer: 8 * 1024 * 1024, env: { LC_ALL: "C", TZ: "UTC" } }, (err, stdout) => resolve10(err ? null : parsePosixProcesses(String(stdout))));
  });
}
/** Processes that ended and only wait to be collected (state Z) are left out. */
function parsePosixProcesses(text9) {
  let out2 = [];
  for (let line of text9.split("\n")) {
    let m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(\S.*?)\s*$/.exec(line);
    m && !m[4].startsWith("Z") && out2.push({ pid: Number(m[1]), ppid: Number(m[2]), pgid: Number(m[3]), start: m[5] });
  }
  return out2;
}
/** `roots` and everything below them. */
function posixTree(procs, roots) {
  let out2 = [...roots], seen = new Set(roots.map((p) => p.pid));
  for (let parent of out2)
    for (let p of procs) p.ppid === parent.pid && !seen.has(p.pid) && (seen.add(p.pid), out2.push(p));
  return out2;
}
/**
 * End a process we started and everything below it. The root goes first: an engine that lives on would answer the end
 * of its command with another step. The others get SIGTERM and, after a short wait, SIGKILL. A process is signalled
 * only straight after a list that shows it below the root, or shows the same pid with the same start time.
 */
async function killPosixTree(pid, opts, log2) {
  let list = opts.processes ?? posixProcesses, child = opts.child ?? null, left = [], tree = [], signal = (target, name40) => {
    try {
      opts.signal ? opts.signal(target, name40) : process.kill(target, name40);
    } catch {
    }
  }, signalAll = (procs2, name40) => {
    // The engine gives every command a process group; a group is signalled once, and only when its leader is in the tree.
    for (let target of new Set(procs2.map((p) => procs2.some((q) => q.pid === p.pgid) ? -p.pgid : p.pid))) signal(target, name40);
  }, exited = () => child !== null && (child.exitCode !== null || child.signalCode !== null), skipped = (reason) => (log2(`process tree ${pid}: ${reason}; nothing killed`), { mode: "skipped", killed: [], leftAlone: [], reason });
  if (exited()) return skipped("root exited");
  let procs = await list();
  if (exited()) return skipped("root exited");
  if (!procs) return log2(`process tree ${pid}: no process list; ending the root only`), signal(pid, "SIGKILL"), { mode: "root_only", killed: [], leftAlone: [], reason: "no process list" };
  // Not our child (any more): the pid may belong to someone else by now.
  let root2 = procs.find((p) => p.pid === pid && p.ppid === (opts.ownPid ?? process.pid));
  if (!root2) return skipped("root gone");
  left = tree = posixTree(procs, [root2]).slice(1), signal(pid, "SIGKILL"), signalAll(left, "SIGTERM");
  for (let i = 0; i < 5 && left.length > 0; i++) {
    await new Promise((resolve10) => setTimeout(resolve10, opts.waitMs ?? 100));
    let now5 = await list();
    if (!now5) return log2(`process tree ${pid}: no second process list; ${left.length} process(es) got SIGTERM only`), { mode: "verified", killed: [pid], leftAlone: left.map((p) => p.pid), reason: null };
    left = posixTree(now5, now5.filter((p) => left.some((q) => q.pid === p.pid && q.start === p.start)));
  }
  return signalAll(left, "SIGKILL"), { mode: "verified", killed: [...tree.map((p) => p.pid), pid], leftAlone: [], reason: null };
}
async function killProcessTree2(pid, opts = {}) {
  let log2 = (m) => {
    try {
      opts.log?.(m);
    } catch {
    }
  };
  if (!Number.isInteger(pid) || pid <= 0) return { mode: "skipped", killed: [], leftAlone: [], reason: "invalid pid" };
  if ((opts.platform ?? process.platform) !== "win32") return killPosixTree(pid, opts, log2);
  let child = opts.child ?? null;
  if (child && (child.exitCode !== null || child.signalCode !== null))
    return log2(`process tree ${pid}: root already exited; nothing killed by pid (its orphans, if any, are left alone)`), { mode: "skipped", killed: [], leftAlone: [], reason: "root exited" };
  let killRoot = opts.killRoot ?? taskkillRoot, rootOnly = async (reason, leftAlone = []) => (log2(`process tree ${pid}: ${reason}; ending the root only${leftAlone.length ? `, left alone: ${leftAlone.join(",")}` : ""}`), await killRoot(pid), { mode: "root_only", killed: [], leftAlone, reason }), snap = opts.snapshotter === void 0 ? sharedProcessSnapshotter() : opts.snapshotter;
  if (!snap) return rootOnly("no process snapshots");
  snap.acquire?.();
  try {
    let budget = opts.timeoutMs ?? 5e3, t02 = Date.now(), tree = await withTimeout2(snap.tree(pid), budget, null);
    if (!tree) return await rootOnly("process snapshot unavailable");
    let rootEntry = tree.find((p) => p.pid === pid);
    if (!rootEntry)
      return log2(`process tree ${pid}: root not running any more; nothing killed`), { mode: "skipped", killed: [], leftAlone: [], reason: "root gone" };
    if (!(rootEntry.createdMs > 0)) return await rootOnly("root creation time unknown, descendants cannot be verified", tree.filter((p) => p.pid !== pid).map((p) => p.pid));
    let { descendants, rejected } = verifiedDescendants(tree, rootEntry);
    if (rejected.length > 0 && log2(`process tree ${pid}: ${rejected.length} process(es) with an unverified parent link left alone (${rejected.map((r) => `${r.proc.pid}:${r.reason}`).join(", ")})`), !snap.killIdentified) return await rootOnly("identity-checked kill unavailable", descendants.map((d) => d.pid));
    let targets = [...descendants].reverse().map((d) => ({ pid: d.pid, createdMs: d.createdMs }));
    targets.push({ pid: rootEntry.pid, createdMs: rootEntry.createdMs });
    let outcomes = await withTimeout2(snap.killIdentified(targets), Math.max(500, budget - (Date.now() - t02)), null);
    if (!outcomes) return await rootOnly("identity-checked kill unavailable (helper in CIM mode or not answering)", descendants.map((d) => d.pid));
    let killed = outcomes.filter((o) => o.status === "killed").map((o) => o.pid), notKilled = outcomes.filter((o) => o.status === "denied" || o.status === "unverified" || o.status === "failed");
    notKilled.length && log2(`process tree ${pid}: could not end ${notKilled.map((o) => `${o.pid}:${o.status}`).join(", ")}`);
    let rootOutcome = outcomes.find((o) => o.pid === pid);
    return rootOutcome && (rootOutcome.status === "denied" || rootOutcome.status === "unverified" || rootOutcome.status === "failed") && await killRoot(pid), { mode: "verified", killed, leftAlone: rejected.map((r) => r.proc.pid), reason: null };
  } catch (err) {
    return await rootOnly(`tree kill failed: ${String(err?.message ?? err).slice(0, 200)}`);
  } finally {
    snap.release?.();
  }
}
function isProcessAlive(pid) {
  try {
    return process.kill(pid, 0), !0;
  } catch (err) {
    return err.code === "EPERM";
  }
}
function waitForExit(child, timeoutMs) {
  return !child || child.exitCode !== null || child.signalCode !== null ? Promise.resolve(!0) : new Promise((resolve10) => {
    let timer = setTimeout(() => {
      child.off("exit", onExit), resolve10(!1);
    }, timeoutMs), onExit = () => {
      clearTimeout(timer), resolve10(!0);
    };
    child.once("exit", onExit);
  });
}
let withTimeout2;



    withTimeout2 = (p, ms2, fallback) => new Promise((resolve10) => {
      let t2 = setTimeout(() => resolve10(fallback), Math.max(0, ms2));
      t2.unref?.(), p.then((v10) => {
        clearTimeout(t2), resolve10(v10);
      }, () => {
        clearTimeout(t2), resolve10(fallback);
      });
    });

export { isProcessAlive, killProcessTree2, nativePackageSpecifier, parsePosixProcesses, resolveClaudeExecutable, taskkillRoot, toAsarUnpackedPath, waitForExit, withTimeout2 };
