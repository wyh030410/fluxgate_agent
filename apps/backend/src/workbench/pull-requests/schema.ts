// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initPrSchema(db3) {
  for (let ddl of PR_DDL) db3.exec(ddl);
  let existing = new Set(db3.prepare(`PRAGMA table_info(${PR_TABLE})`).all().map((c10) => c10.name));
  for (let [name40, definition] of PR_ADDED_COLUMNS)
    existing.has(name40) || db3.exec(`ALTER TABLE ${PR_TABLE} ADD COLUMN ${name40} ${definition}`);
}
let PR_TABLE, PR_DDL, PR_ADDED_COLUMNS;

    PR_TABLE = "workbench_pr_items", PR_DDL = [
      `CREATE TABLE IF NOT EXISTS ${PR_TABLE} (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    pr_url TEXT NOT NULL,
    pr_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    head_branch TEXT NOT NULL,
    base_branch TEXT NOT NULL,
    -- 'open' | 'merged' | 'closed'
    pr_state TEXT NOT NULL DEFAULT 'open',
    -- 'pending' | 'failed' | 'success' | 'unknown' | null (not yet polled)
    ci_status TEXT,
    last_ci_check TEXT,
    -- JSON array of CiCheck objects from last successful poll
    checks_json TEXT,
    -- JSON array of check identifiers (name+runId) already dispatched for auto-fix
    fixed_check_ids_json TEXT NOT NULL DEFAULT '[]',
    -- JSON array of review comment IDs already processed for auto-fix
    processed_comment_ids_json TEXT NOT NULL DEFAULT '[]',
    -- latest ISO timestamp of review comment processed
    last_review_check TEXT,
    -- whether the CI was reachable on the last attempt
    is_offline INTEGER NOT NULL DEFAULT 0,
    -- feature flags (stored as 0/1 integers)
    auto_fix INTEGER NOT NULL DEFAULT 0,
    -- JSON array of lower-case GitHub logins allowed to start review fixes (S-25)
    allowed_reviewers_json TEXT NOT NULL DEFAULT '[]',
    auto_archive INTEGER NOT NULL DEFAULT 0,
    merge_when_ready INTEGER NOT NULL DEFAULT 0,
    -- 'squash' | 'merge' | 'rebase'
    merge_strategy TEXT NOT NULL DEFAULT 'squash',
    -- runner kind at creation time ('local' | 'ssh' | 'wsl'), from the session record (S-62)
    runner_kind TEXT NOT NULL DEFAULT 'local',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (account_id, session_id)
  )`,
      `CREATE INDEX IF NOT EXISTS idx_${PR_TABLE}_session ON ${PR_TABLE} (account_id, session_id)`,
      `CREATE INDEX IF NOT EXISTS idx_${PR_TABLE}_state ON ${PR_TABLE} (pr_state)`
    ], PR_ADDED_COLUMNS = [
      ["allowed_reviewers_json", "TEXT NOT NULL DEFAULT '[]'"]
    ];

export { PR_ADDED_COLUMNS, PR_DDL, PR_TABLE, initPrSchema };
