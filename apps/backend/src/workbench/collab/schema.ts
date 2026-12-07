// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initCollabSchema(db3) {
  for (let sql2 of COLLAB_TABLES) db3.exec(sql2);
  for (let c10 of COLLAB_ADDED_COLUMNS)
    db3.prepare(`PRAGMA table_info(${c10.table})`).all().some((x2) => x2.name === c10.column) || db3.exec(`ALTER TABLE ${c10.table} ADD COLUMN ${c10.ddl}`);
  db3.exec("CREATE INDEX IF NOT EXISTS idx_workbench_collab_calls_member ON workbench_collab_calls (account_id, session_id, member_id, kind, created_at)");
}
let COLLAB_TABLES, COLLAB_ADDED_COLUMNS;

    COLLAB_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_collab_calls (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    turn_id TEXT,
    tool_use_id TEXT,
    kind TEXT NOT NULL,
    role TEXT NOT NULL,
    member_id TEXT NOT NULL,
    member_name TEXT,
    model TEXT NOT NULL,
    model_label TEXT,
    provider TEXT NOT NULL,
    channel_id TEXT,
    channel_name TEXT,
    permission TEXT NOT NULL,
    effort TEXT,
    effort_adjusted_from TEXT,
    round INTEGER NOT NULL DEFAULT 1,
    topic TEXT,
    prompt TEXT NOT NULL,
    user_prompt TEXT,
    background TEXT,
    acceptance TEXT,
    files_json TEXT NOT NULL DEFAULT '[]',
    worktree_mode TEXT NOT NULL DEFAULT 'auto',
    child_session_id TEXT,
    child_href TEXT,
    status TEXT NOT NULL,
    queue_position INTEGER,
    retry_count INTEGER NOT NULL DEFAULT 0,
    max_retries INTEGER NOT NULL DEFAULT 2,
    next_retry_at TEXT,
    duration_ms REAL,
    usage_json TEXT,
    response_text TEXT,
    worker_result_json TEXT,
    error_json TEXT,
    can_retry INTEGER NOT NULL DEFAULT 0,
    needs_user_decision INTEGER NOT NULL DEFAULT 0,
    user_decision TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    started_at TEXT,
    completed_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_calls_session ON workbench_collab_calls (account_id, session_id, created_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_calls_status ON workbench_collab_calls (status)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_calls_child ON workbench_collab_calls (account_id, child_session_id)",
      `CREATE TABLE IF NOT EXISTS workbench_collab_decisions (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    turn_id TEXT,
    tool_use_id TEXT,
    title TEXT,
    consult_ids_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL,
    items_json TEXT NOT NULL DEFAULT '[]',
    markdown TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_decisions_session ON workbench_collab_decisions (account_id, session_id, created_at)",
      `CREATE TABLE IF NOT EXISTS workbench_collab_permission_grants (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    turn_id TEXT,
    tool_use_id TEXT,
    member_id TEXT NOT NULL,
    member_role TEXT NOT NULL,
    member_model TEXT NOT NULL,
    member_name TEXT,
    from_permission TEXT NOT NULL,
    to_permission TEXT NOT NULL,
    reason TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    auto_approved INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    approval_request_id TEXT,
    created_at TEXT NOT NULL,
    resolved_at TEXT,
    revoked_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_grants_session ON workbench_collab_permission_grants (account_id, session_id, created_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_collab_grants_status ON workbench_collab_permission_grants (account_id, session_id, status)"
    ], COLLAB_ADDED_COLUMNS = [
      { table: "workbench_collab_calls", column: "task_id", ddl: "task_id TEXT" },
      { table: "workbench_collab_calls", column: "reused_session", ddl: "reused_session INTEGER NOT NULL DEFAULT 0" },
      { table: "workbench_collab_calls", column: "resume_fallback_reason", ddl: "resume_fallback_reason TEXT" }
    ];

export { COLLAB_ADDED_COLUMNS, COLLAB_TABLES, initCollabSchema };
