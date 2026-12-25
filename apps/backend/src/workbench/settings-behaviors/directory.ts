// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { isWorkbenchErrorCode } from "../contracts/errors";
import { PERMISSION_MODES } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { GitClient } from "../worktree/git";
import { parsePorcelainZ2 } from "../worktree/status";

function toSession(s) {
  return {
    id: s.id,
    projectId: s.projectId,
    title: s.title ?? "",
    cwd: s.cwd,
    worktreePath: s.worktreePath ?? null,
    state: s.live?.state ?? s.state,
    pendingApprovals: Array.isArray(s.live?.pendingApprovals) ? s.live.pendingApprovals.length : 0,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    lastOpenedAt: s.lastOpenedAt ?? null,
    archivedAt: s.archivedAt ?? null,
    permissionMode: isPermissionMode2(s.permissionMode) ? s.permissionMode : null
  };
}
function isPermissionMode2(value) {
  return typeof value == "string" && PERMISSION_MODES.includes(value);
}
function lowerPermissionMode(...modes) {
  let out2 = null;
  for (let m of modes) isPermissionMode2(m) && (out2 === null || MODE_RANK2[m] < MODE_RANK2[out2]) && (out2 = m);
  return out2;
}
function clampSpawnPermissionMode(parentMode) {
  return isPermissionMode2(parentMode) ? MODE_RANK2[parentMode] <= MODE_RANK2[SPAWN_MODE_CEILING] ? parentMode : SPAWN_MODE_CEILING : "default";
}
function sessionDirectoryFromService(service2) {
  return {
    listSessions: (accountId, opts = {}) => service2().listSessions(accountId, { archived: opts.includeArchived ? void 0 : !1, limit: 2e3 }).map(toSession),
    getSession: (accountId, sessionId2) => {
      try {
        return toSession(service2().getSession(accountId, sessionId2));
      } catch {
        return null;
      }
    },
    listProjects: (accountId) => service2().listProjects(accountId).map((p) => ({
      id: p.id,
      title: p.title ?? "",
      rootPath: p.rootPath,
      createdAt: p.createdAt,
      archivedAt: p.archivedAt ?? null,
      ...p.noFolder === !0 ? { noFolder: !0 } : {}
    })),
    command: async (accountId, type, payload) => {
      let r = await service2().dispatch(accountId, { v: 1, commandId: newUuid(), clientId: SYSTEM_CLIENT_ID, clientKind: "system", type, ...payload });
      return r.ok ? { ok: !0, data: r.data ?? {} } : { ok: !1, code: r.error.code, hint: r.error.hint ?? null, message: r.error.message };
    }
  };
}
function gitChangesProbe(opts = {}) {
  let git2 = opts instanceof GitClient ? opts : new GitClient(opts);
  return {
    async changedFiles(cwd) {
      try {
        let r = await git2.run(["status", "--porcelain=v1", "-z", "--untracked-files=normal"], { cwd, timeoutMs: 15e3 }), parsed = parsePorcelainZ2(r.stdout);
        return parsed.tracked.length + parsed.untracked.length;
      } catch {
        return null;
      }
    }
  };
}
function trustGatedChangesProbe(inner, isTrusted) {
  return {
    async changedFiles(cwd, accountId) {
      if (!accountId) return null;
      let trusted = !1;
      try {
        trusted = await isTrusted(accountId, cwd);
      } catch {
        trusted = !1;
      }
      return trusted ? inner.changedFiles(cwd, accountId) : null;
    }
  };
}
function commandError(step, r) {
  let code = isWorkbenchErrorCode(r.code) ? r.code : "INTERNAL";
  return new WorkbenchError(code, `${step} failed: ${r.message}`, { hint: r.hint });
}
function spawnerFromDirectory(directory2) {
  return async (req2) => {
    let parent = directory2.getSession(req2.accountId, req2.fromSessionId);
    if (!parent) throw new WorkbenchError("SESSION_NOT_FOUND", "parent session not found");
    let permissionMode = clampSpawnPermissionMode(lowerPermissionMode(req2.permissionMode, parent.permissionMode) ?? req2.permissionMode), created3 = await directory2.command(req2.accountId, "session.create", { projectId: parent.projectId, title: req2.title.slice(0, 200), permissionMode, rememberMode: !1 });
    if (!created3.ok) throw commandError("session.create", created3);
    let sessionId2 = String(created3.data.sessionId), sent = await directory2.command(req2.accountId, "message.send", { sessionId: sessionId2, text: req2.prompt });
    if (!sent.ok) throw commandError("message.send", sent);
    return { sessionId: sessionId2 };
  };
}
let MODE_RANK2, SPAWN_MODE_CEILING, SYSTEM_CLIENT_ID;






    MODE_RANK2 = { plan: 0, dontAsk: 0.5, default: 1, acceptEdits: 2, auto: 3, bypassPermissions: 4 }, SPAWN_MODE_CEILING = "acceptEdits";
    SYSTEM_CLIENT_ID = "settings-behaviors";

export { MODE_RANK2, SPAWN_MODE_CEILING, SYSTEM_CLIENT_ID, clampSpawnPermissionMode, commandError, gitChangesProbe, isPermissionMode2, lowerPermissionMode, sessionDirectoryFromService, spawnerFromDirectory, toSession, trustGatedChangesProbe };
