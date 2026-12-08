// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { markerRefusal, readMarker } from "./data-dir";

import * as nodeFs2 from "node:fs";
import * as import_node_os2 from "node:os";
import * as import_node_path13 from "node:path";
import * as import_node_crypto10 from "node:crypto";
/* ---- */
var CLEAR_REQUEST_FILE = "workbench-clear-request.json";
var CLEAR_RESULT_FILE = "workbench-clear-result.json";
var CLEAR_CHANNELS = Object.freeze({
  plan: "studio:workbench:clear-data:plan",
  stopAll: "studio:workbench:clear-data:stop-all",
  run: "studio:workbench:clear-data:run"
});
var CLEAR_CONFIRM_WORDS = Object.freeze({ zh: "\u6E05\u9664", en: "CLEAR" });
var BACKEND_CLEAR_CONFIRM = "CLEAR_LOCAL_DATA";
function isClearConfirmation(value) {
  if (typeof value !== "string") return false;
  const v = value.trim();
  return v === CLEAR_CONFIRM_WORDS.zh || v === CLEAR_CONFIRM_WORDS.en;
}
function clearTargets(o) {
  const P = (o.platform ?? process.platform) === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix;
  return [
    { id: "data-workbench", root: "data", path: P.join(P.resolve(o.dataDir), "workbench"), kind: "dir" },
    { id: "user-workbench", root: "userData", path: P.join(P.resolve(o.userDataDir), "workbench"), kind: "dir" },
    { id: "browser-settings", root: "userData", path: P.join(P.resolve(o.userDataDir), "workbench-browser.json"), kind: "file" },
    { id: "browser-profile", root: "userData", path: P.join(P.resolve(o.userDataDir), "Partitions", "workbench-browser"), kind: "dir" }
  ];
}
function fold(p, platform) {
  const P = platform === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix;
  const r = P.resolve(p).replace(/[\\/]+$/, "") || P.resolve(p);
  return platform === "win32" ? r.toLowerCase() : r;
}
function within(a, b, platform = process.platform) {
  const na = fold(a, platform), nb = fold(b, platform);
  const sep3 = platform === "win32" ? "\\" : "/";
  return na === nb || na.startsWith(nb.endsWith(sep3) ? nb : nb + sep3);
}
function real(fs19, p) {
  try {
    return fs19.realpathSync.native?.(p) ?? fs19.realpathSync(p);
  } catch {
    return null;
  }
}
function isDriveRoot(p, platform) {
  const P = platform === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix;
  const abs = P.resolve(p);
  return P.parse(abs).root === abs || P.dirname(abs) === abs;
}
function defaultKnownFolders(o = {}) {
  const platform = o.platform ?? process.platform;
  const P = platform === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix;
  const home = o.homeDir ?? import_node_os2.default.homedir();
  const env = o.env ?? process.env;
  const list = [...o.extra ?? []];
  if (home) {
    list.push(home, P.join(home, ".claude"), P.join(home, ".ssh"), P.join(home, ".config"));
    for (const name of ["Desktop", "Documents", "Downloads", "Pictures", "Videos", "Music", "OneDrive", "Favorites", "Links", "Saved Games", "Contacts", "Searches", "AppData"]) list.push(P.join(home, name));
    if (platform === "win32") list.push(P.join(home, "AppData", "Roaming"), P.join(home, "AppData", "Local"), P.join(home, "AppData", "LocalLow"));
  }
  if (platform === "win32") {
    list.push(
      env.APPDATA ?? "",
      env.LOCALAPPDATA ?? "",
      env.SystemRoot ?? "",
      env.ProgramFiles ?? "",
      env["ProgramFiles(x86)"] ?? "",
      env.ProgramData ?? "",
      "C:\\Windows",
      "C:\\Program Files",
      "C:\\Program Files (x86)",
      "C:\\ProgramData",
      "C:\\Users"
    );
  } else {
    list.push("/etc", "/usr", "/bin", "/sbin", "/System", "/Library", "/Applications", "/home", "/Users");
  }
  return list.filter((p) => typeof p === "string" && P.isAbsolute(p));
}
var USER_WORKBENCH_ENTRY = /^(?:notify-ledger|content-read)\.json(?:\.[\w.-]+)?$/i;
function checkTargets(targets, ctx) {
  const platform = ctx.platform ?? process.platform;
  const fs19 = ctx.fs ?? nodeFs2;
  const known = ctx.knownFolders.map((p) => real(fs19, p) ?? p);
  const rootProblem = (root, which) => {
    const r = real(fs19, root);
    if (!r) return "root missing";
    if (isDriveRoot(r, platform)) return "root is a drive root";
    if (known.some((k) => fold(k, platform) === fold(r, platform))) return "root is a protected folder";
    if (known.some((k) => within(k, r, platform))) return "root contains a protected folder";
    if (which === "data") {
      if (!readMarker(r) && markerRefusal(r, { defaultDir: ctx.defaultDataDir ?? null, homeDir: ctx.homeDir, platform })) return "data dir is not the app's own";
    }
    return null;
  };
  const roots = {
    data: { problem: rootProblem(ctx.dataDir, "data"), real: real(fs19, ctx.dataDir) },
    userData: { problem: rootProblem(ctx.userDataDir, "userData"), real: real(fs19, ctx.userDataDir) }
  };
  return targets.map((target) => {
    const root = roots[target.root];
    if (root.problem || !root.real) return { target, action: "refuse", reason: root.problem ?? "root missing" };
    let st;
    try {
      st = fs19.lstatSync(target.path);
    } catch {
      return { target, action: "absent" };
    }
    if (st.isSymbolicLink()) return { target, action: "unlink" };
    if (target.kind === "dir" ? !st.isDirectory() : !st.isFile()) return { target, action: "refuse", reason: "unexpected file type" };
    const r = real(fs19, target.path);
    if (!r || !within(r, root.real, platform) || fold(r, platform) === fold(root.real, platform)) return { target, action: "refuse", reason: "resolves outside its root" };
    if (known.some((k) => within(k, r, platform) || within(r, k, platform) && isProtectedNest(k, platform))) return { target, action: "refuse", reason: "protected folder" };
    if (target.id === "user-workbench") {
      let entries = [];
      try {
        entries = fs19.readdirSync(r);
      } catch {
        return { target, action: "refuse", reason: "unreadable" };
      }
      if (entries.some((name) => !USER_WORKBENCH_ENTRY.test(name))) return { target, action: "refuse", reason: "holds files the app did not write" };
    }
    if (target.id === "browser-settings") {
      try {
        const parsed = JSON.parse(String(fs19.readFileSync(r, "utf8")));
        if (!parsed || parsed.v !== 1) return { target, action: "refuse", reason: "not the app's browser settings" };
      } catch {
        return { target, action: "refuse", reason: "not the app's browser settings" };
      }
    }
    return { target, action: "delete", real: r, rootReal: root.real };
  });
}
function isProtectedNest(k, platform) {
  const base = (platform === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix).basename(k).toLowerCase();
  return base === ".claude" || base === ".ssh";
}
function removeTree(target, o) {
  const platform = o.platform ?? process.platform;
  const fs19 = o.fs ?? nodeFs2;
  const P = platform === "win32" ? import_node_path13.default.win32 : import_node_path13.default.posix;
  const protectedReal = o.protectedPaths.map((p) => real(fs19, p) ?? P.resolve(p));
  const report = { files: 0, dirs: 0, links: 0, kept: [], failed: [] };
  const unlinkLink = (p) => {
    try {
      fs19.unlinkSync(p);
    } catch {
      fs19.rmdirSync(p);
    }
  };
  const visit = (p) => {
    if (protectedReal.some((x) => within(p, x, platform))) {
      report.kept.push(p);
      return false;
    }
    let st;
    try {
      st = fs19.lstatSync(p);
    } catch {
      return true;
    }
    try {
      if (st.isSymbolicLink()) {
        unlinkLink(p);
        report.links++;
        return true;
      }
      if (st.isDirectory()) {
        const r = real(fs19, p);
        if (!r || !within(r, o.rootReal, platform)) {
          report.kept.push(p);
          return false;
        }
        let all = true;
        for (const name of fs19.readdirSync(p)) if (!visit(P.join(p, name))) all = false;
        if (!all) return false;
        fs19.rmdirSync(p);
        report.dirs++;
        return true;
      }
      try {
        fs19.unlinkSync(p);
      } catch (err) {
        if (err?.code !== "EPERM") throw err;
        fs19.chmodSync(p, 438);
        fs19.unlinkSync(p);
      }
      report.files++;
      return true;
    } catch {
      report.failed.push(p);
      return false;
    }
  };
  visit(P.resolve(target));
  return report;
}
function writeJsonAtomic(fs19, file, value) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs19.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs19.renameSync(tmp, file);
}
function newClearRequest(o) {
  return { v: 1, kind: "fluxgate-workbench-clear", id: (0, import_node_crypto10.randomUUID)(), requestedAt: (/* @__PURE__ */ new Date()).toISOString(), ...o };
}
function writeClearRequest(userDataDir2, request3, fs19 = nodeFs2) {
  writeJsonAtomic(fs19, import_node_path13.default.join(userDataDir2, CLEAR_REQUEST_FILE), request3);
}
var UUID_RE2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function readClearRequest(userDataDir2, fs19 = nodeFs2) {
  let raw;
  try {
    raw = JSON.parse(String(fs19.readFileSync(import_node_path13.default.join(userDataDir2, CLEAR_REQUEST_FILE), "utf8")));
  } catch {
    return null;
  }
  const r = raw;
  if (!r || r.v !== 1 || r.kind !== "fluxgate-workbench-clear" || typeof r.id !== "string" || !UUID_RE2.test(r.id)) return null;
  if (typeof r.dataDir !== "string" || !import_node_path13.default.isAbsolute(r.dataDir)) return null;
  return {
    v: 1,
    kind: "fluxgate-workbench-clear",
    id: r.id,
    requestedAt: String(r.requestedAt ?? ""),
    dataDir: r.dataDir,
    protectedPaths: Array.isArray(r.protectedPaths) ? r.protectedPaths.filter((p) => typeof p === "string" && import_node_path13.default.isAbsolute(p)) : [],
    keptWorktrees: Array.isArray(r.keptWorktrees) ? r.keptWorktrees.filter((w) => w && typeof w.path === "string").map((w) => ({ path: w.path, branch: String(w.branch ?? ""), reason: String(w.reason ?? "") })) : [],
    signedOut: Array.isArray(r.signedOut) ? r.signedOut.filter((s) => typeof s === "string") : []
  };
}
function readClearResult(userDataDir2, fs19 = nodeFs2) {
  try {
    const r = JSON.parse(String(fs19.readFileSync(import_node_path13.default.join(userDataDir2, CLEAR_RESULT_FILE), "utf8")));
    if (!r || r.v !== 1 || typeof r.id !== "string") return null;
    return {
      v: 1,
      id: r.id,
      finishedAt: String(r.finishedAt ?? ""),
      ok: r.ok === true,
      problems: Array.isArray(r.problems) ? r.problems.map((p) => ({ id: String(p?.id ?? ""), reason: String(p?.reason ?? "") })) : [],
      keptWorktrees: Array.isArray(r.keptWorktrees) ? r.keptWorktrees.map((w) => ({ path: String(w?.path ?? ""), branch: String(w?.branch ?? ""), reason: String(w?.reason ?? "") })) : []
    };
  } catch {
    return null;
  }
}
function runPendingClear(o) {
  const fs19 = o.fs ?? nodeFs2;
  const platform = o.platform ?? process.platform;
  const request3 = readClearRequest(o.userDataDir, fs19);
  if (!request3) return null;
  const log = (m) => {
    try {
      o.log?.(`clear local data: ${m}`);
    } catch {
    }
  };
  if (fold(request3.dataDir, platform) !== fold(o.dataDir, platform)) {
    log("request was made for another data directory; nothing deleted");
    try {
      fs19.renameSync(import_node_path13.default.join(o.userDataDir, CLEAR_REQUEST_FILE), import_node_path13.default.join(o.userDataDir, `${CLEAR_REQUEST_FILE}.abandoned`));
    } catch {
    }
    try {
      writeJsonAtomic(fs19, import_node_path13.default.join(o.userDataDir, CLEAR_RESULT_FILE), { v: 1, id: request3.id, finishedAt: (/* @__PURE__ */ new Date()).toISOString(), ok: false, problems: [{ id: "data-dir", reason: "data directory changed" }], keptWorktrees: request3.keptWorktrees });
    } catch {
    }
    return null;
  }
  const problems = [];
  const verdicts = checkTargets(clearTargets({ dataDir: o.dataDir, userDataDir: o.userDataDir, platform }), { ...o, protectedPaths: request3.protectedPaths });
  for (const v of verdicts) {
    if (v.action === "absent") continue;
    if (v.action === "refuse") {
      problems.push({ id: v.target.id, reason: v.reason });
      log(`${v.target.id} kept: ${v.reason}`);
      continue;
    }
    if (v.action === "unlink") {
      try {
        try {
          fs19.unlinkSync(v.target.path);
        } catch {
          fs19.rmdirSync(v.target.path);
        }
      } catch {
        problems.push({ id: v.target.id, reason: "link not removed" });
      }
      continue;
    }
    const r = removeTree(v.real, { rootReal: v.rootReal, protectedPaths: request3.protectedPaths, platform, fs: fs19 });
    log(`${v.target.id}: ${r.files} files, ${r.dirs} folders, ${r.links} links removed${r.kept.length ? `, ${r.kept.length} protected entries kept` : ""}${r.failed.length ? `, ${r.failed.length} not removed` : ""}`);
    if (r.failed.length) problems.push({ id: v.target.id, reason: "some files could not be removed (in use)" });
    if (r.kept.length) problems.push({ id: v.target.id, reason: "protected folders inside were kept" });
  }
  return { request: request3, problems };
}
function finishPendingClear(userDataDir2, pending, fs19 = nodeFs2) {
  const result = {
    v: 1,
    id: pending.request.id,
    finishedAt: (/* @__PURE__ */ new Date()).toISOString(),
    ok: pending.problems.length === 0,
    problems: pending.problems,
    keptWorktrees: pending.request.keptWorktrees
  };
  try {
    writeJsonAtomic(fs19, import_node_path13.default.join(userDataDir2, CLEAR_RESULT_FILE), result);
  } catch {
  }
  const file = import_node_path13.default.join(userDataDir2, CLEAR_REQUEST_FILE);
  try {
    fs19.unlinkSync(file);
  } catch {
    try {
      fs19.writeFileSync(file, JSON.stringify({ v: 1, kind: "finished", id: pending.request.id }));
    } catch {
    }
  }
  return result;
}
function plainObject(v) {
  return !!v && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}
function registerClearData(ctx) {
  ctx.ipcMain.handle(CLEAR_CHANNELS.plan, async (event, ...args) => {
    if (!ctx.isTrustedSender(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length > 0) return { ok: false, error: "INVALID_ARGUMENT" };
    return ctx.plan();
  });
  ctx.ipcMain.handle(CLEAR_CHANNELS.stopAll, async (event, ...args) => {
    if (!ctx.isTrustedSender(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length > 0) return { ok: false, error: "INVALID_ARGUMENT" };
    return ctx.stopAll();
  });
  ctx.ipcMain.handle(CLEAR_CHANNELS.run, async (event, ...args) => {
    if (!ctx.isTrustedSender(event)) return { ok: false, error: "FORBIDDEN" };
    const arg = args[0];
    if (args.length !== 1 || !plainObject(arg) || Object.keys(arg).join() !== "confirm" || typeof arg.confirm !== "string" || arg.confirm.length > 64) return { ok: false, error: "INVALID_ARGUMENT" };
    if (!isClearConfirmation(arg.confirm)) return { ok: false, error: "CONFIRMATION" };
    return ctx.run(arg.confirm);
  });
  return () => {
    for (const ch of Object.values(CLEAR_CHANNELS)) {
      try {
        ctx.ipcMain.removeHandler(ch);
      } catch {
      }
    }
  };
}

export { BACKEND_CLEAR_CONFIRM, CLEAR_CHANNELS, CLEAR_CONFIRM_WORDS, CLEAR_REQUEST_FILE, CLEAR_RESULT_FILE, USER_WORKBENCH_ENTRY, UUID_RE2, checkTargets, clearTargets, defaultKnownFolders, finishPendingClear, fold, isClearConfirmation, isDriveRoot, isProtectedNest, newClearRequest, plainObject, readClearRequest, readClearResult, real, registerClearData, removeTree, runPendingClear, within, writeClearRequest, writeJsonAtomic };
