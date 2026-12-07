// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initOrchestratorSchema(db3) {
  for (let statement of ORCHESTRATOR_TABLES) db3.exec(statement);
  for (let c10 of ADDED_COLUMNS)
    db3.prepare(`PRAGMA table_info(${c10.table})`).all().some((x2) => x2.name === c10.column) || db3.exec(`ALTER TABLE ${c10.table} ADD COLUMN ${c10.ddl}`);
  db3.exec("CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_messages_delivered ON workbench_orchestrator_messages (account_id, status, delivered_at)");
}
let ORCHESTRATOR_TABLES, ADDED_COLUMNS;

    ORCHESTRATOR_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_messages (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    from_session_id TEXT NOT NULL,
    from_title TEXT NOT NULL,
    to_session_id TEXT NOT NULL,
    to_title TEXT NOT NULL,
    kind TEXT NOT NULL,
    reply_to_id TEXT,
    body TEXT NOT NULL,
    status TEXT NOT NULL,
    reason TEXT,
    error_json TEXT,
    sender_class TEXT NOT NULL,
    sender_mode TEXT NOT NULL DEFAULT 'plan',
    hop INTEGER NOT NULL DEFAULT 1,
    released INTEGER NOT NULL DEFAULT 0,
    delivered_message_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    delivered_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_messages_to ON workbench_orchestrator_messages (account_id, to_session_id, created_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_messages_from ON workbench_orchestrator_messages (account_id, from_session_id, created_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_messages_status ON workbench_orchestrator_messages (status)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_proposals (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    origin_session_id TEXT NOT NULL,
    group_id TEXT NOT NULL,
    position INTEGER NOT NULL,
    title TEXT NOT NULL,
    prompt TEXT NOT NULL,
    background TEXT,
    initiation TEXT NOT NULL,
    status TEXT NOT NULL,
    options_json TEXT NOT NULL,
    options_source TEXT NOT NULL,
    hop INTEGER NOT NULL DEFAULT 0,
    child_session_id TEXT,
    error_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_proposals_origin ON workbench_orchestrator_proposals (account_id, origin_session_id, created_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_proposals_status ON workbench_orchestrator_proposals (status)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_links (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    child_session_id TEXT NOT NULL,
    parent_session_id TEXT NOT NULL,
    proposal_id TEXT,
    created_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_orchestrator_links_child ON workbench_orchestrator_links (child_session_id)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_links_parent ON workbench_orchestrator_links (account_id, parent_session_id)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_prefs (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    inbound TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_orchestrator_prefs_session ON workbench_orchestrator_prefs (session_id)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_roles (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    role TEXT NOT NULL,
    parent_session_id TEXT,
    resolved_json TEXT,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_orchestrator_roles_session ON workbench_orchestrator_roles (session_id)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_roles_project ON workbench_orchestrator_roles (account_id, project_id, role)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_roles_parent ON workbench_orchestrator_roles (account_id, parent_session_id)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_lead_log (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    by_whom TEXT NOT NULL,
    detail_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_orchestrator_lead_log_session ON workbench_orchestrator_lead_log (account_id, session_id, created_at)",
      `CREATE TABLE IF NOT EXISTS workbench_orchestrator_reports (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    side_session_id TEXT NOT NULL,
    lead_session_id TEXT NOT NULL,
    trigger_key TEXT NOT NULL,
    message_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_orchestrator_reports_key ON workbench_orchestrator_reports (account_id, trigger_key)"
    ], ADDED_COLUMNS = [
      { table: "workbench_orchestrator_messages", column: "sender_mode", ddl: "sender_mode TEXT NOT NULL DEFAULT 'plan'" },
      { table: "workbench_orchestrator_messages", column: "hop", ddl: "hop INTEGER NOT NULL DEFAULT 1" },
      { table: "workbench_orchestrator_messages", column: "released", ddl: "released INTEGER NOT NULL DEFAULT 0" },
      { table: "workbench_orchestrator_proposals", column: "hop", ddl: "hop INTEGER NOT NULL DEFAULT 0" },
      // W5-PROJECT-LEAD: structured side report (kind `report`), start notes (model / effort fallbacks).
      { table: "workbench_orchestrator_messages", column: "report_json", ddl: "report_json TEXT" },
      { table: "workbench_orchestrator_proposals", column: "notes_json", ddl: "notes_json TEXT" }
    ];

export { ADDED_COLUMNS, ORCHESTRATOR_TABLES, initOrchestratorSchema };
