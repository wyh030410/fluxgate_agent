// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { WORKTREE_TABLE, initWorktreeSchema } from "./schema";

function fromRow4(r) {
  let s = (v10) => String(v10), n = (v10) => v10 == null ? null : String(v10);
  return {
    id: s(r.id),
    accountId: s(r.account_id),
    sessionId: s(r.session_id),
    projectId: s(r.project_id),
    repoRoot: s(r.repo_root),
    gitCommonDir: s(r.git_common_dir),
    path: s(r.path),
    cwd: s(r.cwd),
    locationRoot: s(r.location_root),
    locationKind: s(r.location_kind) === "custom" ? "custom" : "project",
    branch: s(r.branch),
    baseRef: s(r.base_ref),
    baseLabel: n(r.base_label),
    includeCopied: Number(r.include_copied ?? 0),
    state: s(r.state),
    decision: n(r.decision),
    decisionFingerprint: n(r.decision_fingerprint),
    decisionState: n(r.decision_state),
    decisionAt: n(r.decision_at),
    cleanupNote: n(r.cleanup_note),
    cleanupCheckedAt: n(r.cleanup_checked_at),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
    removedAt: n(r.removed_at)
  };
}
let COLS, WorktreeStore;


    COLS = {
      state: "state",
      decision: "decision",
      decisionFingerprint: "decision_fingerprint",
      decisionState: "decision_state",
      decisionAt: "decision_at",
      cleanupNote: "cleanup_note",
      cleanupCheckedAt: "cleanup_checked_at",
      removedAt: "removed_at",
      includeCopied: "include_copied"
    };
    WorktreeStore = class {
      db;
      constructor(db3) {
        this.db = db3, initWorktreeSchema(db3);
      }
      create(input2) {
        let id = newUuid(), at2 = input2.createdAt ?? nowIso();
        return this.db.prepare(`INSERT INTO ${WORKTREE_TABLE} (id, account_id, session_id, project_id, repo_root, git_common_dir, path, cwd,
      location_root, location_kind, branch, base_ref, base_label, include_copied, state, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`).run(
          id,
          input2.accountId,
          input2.sessionId,
          input2.projectId,
          input2.repoRoot,
          input2.gitCommonDir,
          input2.path,
          input2.cwd,
          input2.locationRoot,
          input2.locationKind,
          input2.branch,
          input2.baseRef,
          input2.baseLabel,
          input2.includeCopied,
          at2,
          at2
        ), this.getById(id);
      }
      getById(id) {
        let r = this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE id = ?`).get(id);
        return r ? fromRow4(r) : null;
      }
      getBySession(accountId, sessionId2) {
        let r = this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE account_id = ? AND session_id = ?`).get(accountId, sessionId2);
        return r ? fromRow4(r) : null;
      }
      listByAccount(accountId, opts = {}) {
        return (opts.projectId ? this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE account_id = ? AND project_id = ? ORDER BY created_at`).all(accountId, opts.projectId) : this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE account_id = ? ORDER BY created_at`).all(accountId)).map(fromRow4);
      }
      /** Background cleanup only: rows that still have a tree on disk (or a failed removal), any account. */
      listForCleanup() {
        return this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE state IN ('active', 'remove_failed') ORDER BY created_at`).all().map(fromRow4);
      }
      update(accountId, id, patch) {
        let sets = [], values2 = [];
        for (let [key, value] of Object.entries(patch))
          value !== void 0 && (sets.push(`${COLS[key]} = ?`), values2.push(value));
        sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE ${WORKTREE_TABLE} SET ${sets.join(", ")} WHERE account_id = ? AND id = ?`).run(...values2, accountId, id);
        let r = this.db.prepare(`SELECT * FROM ${WORKTREE_TABLE} WHERE account_id = ? AND id = ?`).get(accountId, id);
        return r ? fromRow4(r) : null;
      }
    };

export { COLS, WorktreeStore, fromRow4 };
