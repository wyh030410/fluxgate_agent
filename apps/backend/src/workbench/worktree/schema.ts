// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initWorktreeSchema(db3) {
  for (let ddl of WORKTREE_DDL) db3.exec(ddl);
}
let WORKTREE_TABLE, WORKTREE_DDL;

    WORKTREE_TABLE = "workbench_worktree_trees", WORKTREE_DDL = [
      `CREATE TABLE IF NOT EXISTS ${WORKTREE_TABLE} (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    repo_root TEXT NOT NULL,
    git_common_dir TEXT NOT NULL,
    path TEXT NOT NULL,
    cwd TEXT NOT NULL,
    location_root TEXT NOT NULL,
    location_kind TEXT NOT NULL,
    branch TEXT NOT NULL,
    base_ref TEXT NOT NULL,
    base_label TEXT,
    include_copied INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL,
    decision TEXT,
    decision_fingerprint TEXT,
    decision_state TEXT,
    decision_at TEXT,
    cleanup_note TEXT,
    cleanup_checked_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    removed_at TEXT,
    UNIQUE (account_id, session_id)
  )`,
      `CREATE INDEX IF NOT EXISTS idx_${WORKTREE_TABLE}_state ON ${WORKTREE_TABLE} (state)`,
      `CREATE INDEX IF NOT EXISTS idx_${WORKTREE_TABLE}_repo ON ${WORKTREE_TABLE} (git_common_dir)`
    ];

export { WORKTREE_DDL, WORKTREE_TABLE, initWorktreeSchema };
