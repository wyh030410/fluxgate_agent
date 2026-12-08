// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorktreeError } from "./errors";
import { WorktreeService } from "./service";

function createWorktreeService(opts) {
  return new WorktreeService(opts);
}
function createWorktreeHooks(service2) {
  return {
    prepareSession: async (req2) => {
      let r = await service2.prepareSession({
        accountId: req2.accountId,
        sessionId: req2.sessionId,
        projectId: req2.project.id,
        projectRoot: req2.project.rootPath,
        title: req2.title || void 0,
        mode: req2.worktreeModeExplicit ? req2.worktreeMode : void 0
      });
      return { cwd: r.cwd, worktreePath: r.worktreePath, branch: r.branch, baseRef: r.baseRef, notice: r.notice };
    },
    beforeArchive: async (record4, ctx) => {
      let choice3 = ctx?.worktree;
      if (choice3)
        try {
          await service2.recordArchiveDecision(record4.accountId, record4.id, { decision: choice3.decision, fingerprint: choice3.fingerprint });
        } catch (err) {
          let stillDirty = isWorktreeError(err, "worktree_changes_changed") && (await service2.archiveCheck(record4.accountId, record4.id)).needsConfirmation;
          if (!isWorktreeError(err, "no_worktree") && (stillDirty || !isWorktreeError(err, "worktree_changes_changed"))) throw err;
        }
      await service2.beforeArchive(record4);
    }
  };
}
function createWorktreeCommandHandlers(service2) {
  return {
    initRepo: async (accountId, project2, confirm) => {
      let r = await service2.initRepository(accountId, project2.rootPath, { confirm });
      return { commit: r.commit, files: r.files, alreadyInitialized: r.alreadyInitialized };
    },
    remove: (accountId, session, fingerprint3) => service2.removeNow(accountId, session.id, { fingerprint: fingerprint3 }),
    recreate: async (accountId, session) => {
      let r = await service2.recreate(accountId, session.id);
      return { cwd: r.cwd, worktreePath: r.worktreePath, branch: r.branch };
    },
    trustRepo: (accountId, project2, input2) => service2.trustRepository(accountId, project2.rootPath, input2)
  };
}
function worktreeSettingsFromService(service2) {
  return (accountId) => {
    let s = service2.getSettings(accountId), root2 = s.machine["worktree.root"], prefix = s.account["worktree.branchPrefix"];
    return {
      enabledByDefault: s.account["worktree.enabledByDefault"] !== !1,
      branchPrefix: typeof prefix == "string" ? prefix : "fluxgate/",
      root: typeof root2 == "string" && root2.trim() ? root2 : null
    };
  };
}
function worktreeSessionsFromService(service2) {
  return {
    listByProject: (accountId, projectId) => service2.listSessions(accountId, { projectId, archived: void 0, limit: 2e3 }).map((s) => ({
      id: s.id,
      cwd: s.cwd,
      worktreePath: s.worktreePath ?? null,
      archivedAt: s.archivedAt ?? null,
      lastOpenedAt: s.lastOpenedAt ?? null
    }))
  };
}

export { createWorktreeCommandHandlers, createWorktreeHooks, createWorktreeService, worktreeSessionsFromService, worktreeSettingsFromService };
