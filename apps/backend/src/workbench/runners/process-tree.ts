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
async function killProcessTree2(pid, opts = {}) {
  let log2 = (m) => {
    try {
      opts.log?.(m);
    } catch {
    }
  };
  if (!Number.isInteger(pid) || pid <= 0) return { mode: "skipped", killed: [], leftAlone: [], reason: "invalid pid" };
  if ((opts.platform ?? process.platform) !== "win32") {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
    }
    return { mode: "signal", killed: [], leftAlone: [], reason: null };
  }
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

export { isProcessAlive, killProcessTree2, nativePackageSpecifier, resolveClaudeExecutable, taskkillRoot, toAsarUnpackedPath, waitForExit, withTimeout2 };
