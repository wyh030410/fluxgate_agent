// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "./errors";

import path from "node:path";
function localAbsolute(p, platform2) {
  return typeof p != "string" || !p || p.length > 4096 || /[\x00-\x1f]/.test(p) ? !1 : platform2 === "win32" ? /^[a-z]:[\\/]/i.test(p) : p.startsWith("/");
}
function storedUserFolders(db3, platform2 = process.platform) {
  let P2 = platform2 === "win32" ? path.win32 : path.posix, seen = /* @__PURE__ */ new Map(), add2 = (p) => {
    if (!localAbsolute(p, platform2)) return;
    let resolved = P2.resolve(p), key = platform2 === "win32" ? resolved.toLowerCase() : resolved;
    seen.has(key) || seen.set(key, resolved);
  }, rows = (sql2) => {
    try {
      return db3.prepare(sql2).all();
    } catch {
      return [];
    }
  };
  for (let r of rows("SELECT root_path FROM workbench_projects")) add2(r.root_path);
  for (let r of rows("SELECT cwd, worktree_path, additional_directories_json FROM workbench_sessions")) {
    add2(r.cwd), add2(r.worktree_path);
    try {
      let extra = JSON.parse(String(r.additional_directories_json ?? "[]"));
      if (Array.isArray(extra)) for (let d of extra) add2(d);
    } catch {
    }
  }
  for (let r of rows("SELECT path, repo_root, location_root FROM workbench_worktree_trees WHERE state != 'removed'"))
    add2(r.path), add2(r.repo_root), add2(r.location_root);
  return [...seen.values()];
}
function count2(db3, table) {
  try {
    return Number(db3.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n ?? 0) || 0;
  } catch {
    return 0;
  }
}
// deps.worktrees(): { trees, others } (current account's trees named, other accounts' counted);
// a plain array (older wiring) is taken as the current account's trees.
function treesOf(value) {
  return Array.isArray(value) ? { trees: value, others: 0 } : { trees: Array.isArray(value?.trees) ? value.trees : [], others: Number.isSafeInteger(value?.others) ? value.others : 0 };
}
function createLocalDataService(deps) {
  let platform2 = deps.platform ?? process.platform, log2 = (line) => {
    try {
      deps.log?.(`[workbench-local-data] ${line}`);
    } catch {
    }
  }, preparing = null;
  return {
    async plan() {
      let trees = treesOf(await deps.worktrees());
      return {
        running: deps.running(),
        // The clear wipes the workbench tables of every account on this machine, so the totals are
        // machine-wide (counts only, no titles).
        projects: count2(deps.db, "workbench_projects"),
        sessions: count2(deps.db, "workbench_sessions"),
        worktrees: trees.trees,
        otherAccountWorktrees: trees.others
      };
    },
    async stopAll() {
      return await deps.stopAll(), deps.running();
    },
    prepare(confirm) {
      return confirm !== LOCAL_DATA_CONFIRM ? Promise.reject(new WorkbenchError("INVALID_COMMAND", "confirmation missing", { hint: "clear_confirmation" })) : preparing || (preparing = (async () => {
        let running = deps.running();
        if (anyRunning(running))
          throw new WorkbenchError("SESSION_BUSY", "stop running sessions, terminals and dev servers first", { hint: "clear_running", detail: JSON.stringify(running) });
        let protectedPaths = storedUserFolders(deps.db, platform2), signedOut = await deps.signOut(), worktrees2 = { kept: treesOf(await deps.worktrees()).trees.map((t2) => ({ path: t2.path, branch: t2.branch, reason: "kept" })) };
        return log2(`prepared: signed out ${signedOut.join(", ") || "nothing"}; ${worktrees2.kept.length} worktree(s) kept, none removed`), { worktrees: worktrees2, protectedPaths, signedOut };
      })().finally(() => {
        preparing = null;
      }), preparing);
    }
  };
}
function wipeWorkbenchTables(db3) {
  let tables = db3.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'workbench\\_%' ESCAPE '\\'").all().map((r) => r.name).filter((name40) => /^workbench_[a-z0-9_]+$/.test(name40)), rows = 0, previous = db3.pragma("secure_delete", { simple: !0 });
  db3.pragma("secure_delete = ON");
  try {
    db3.transaction(() => {
      for (let name40 of tables) rows += db3.prepare(`DELETE FROM "${name40}"`).run().changes;
    })();
  } finally {
    db3.pragma(`secure_delete = ${previous ? "ON" : "OFF"}`);
  }
  try {
    db3.pragma("wal_checkpoint(TRUNCATE)");
  } catch {
  }
  return { tables: tables.length, rows };
}
function clearRequestFromEnv(env2 = process.env) {
  let v10 = env2[CLEAR_DATA_ENV];
  return typeof v10 == "string" && /^[0-9a-f-]{16,64}$/i.test(v10) ? v10 : null;
}
let LOCAL_DATA_CONFIRM, anyRunning, CLEAR_DATA_ENV;

    LOCAL_DATA_CONFIRM = "CLEAR_LOCAL_DATA", anyRunning = (r) => r.sessions > 0 || r.terminals > 0 || r.previews > 0;
    CLEAR_DATA_ENV = "FLUXGATE_WORKBENCH_CLEAR_DATA";

export { CLEAR_DATA_ENV, LOCAL_DATA_CONFIRM, anyRunning, clearRequestFromEnv, count2, createLocalDataService, localAbsolute, storedUserFolders, wipeWorkbenchTables };
