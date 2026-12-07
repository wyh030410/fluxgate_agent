// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let SETTINGS_BEHAVIORS_DDL;

    SETTINGS_BEHAVIORS_DDL = [
      // Latest status label per session (sidebar).
      `CREATE TABLE IF NOT EXISTS workbench_settings_behaviors_status (
    session_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    status TEXT,
    reason TEXT NOT NULL,
    source TEXT NOT NULL,
    changed_files INTEGER,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS workbench_settings_behaviors_status_account ON workbench_settings_behaviors_status (account_id)",
      // One row per turn summary (also emitted as a host event after the contract increment).
      `CREATE TABLE IF NOT EXISTS workbench_settings_behaviors_summaries (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    user_message_id TEXT,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS workbench_settings_behaviors_summaries_session ON workbench_settings_behaviors_summaries (account_id, session_id, created_at)",
      // Unrelated tasks moved to / offered as new sessions.
      `CREATE TABLE IF NOT EXISTS workbench_settings_behaviors_spawned (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS workbench_settings_behaviors_spawned_session ON workbench_settings_behaviors_spawned (account_id, session_id, created_at)",
      // Per-session snapshot taken at the session's first engine start ("applies to new sessions").
      `CREATE TABLE IF NOT EXISTS workbench_settings_behaviors_snapshots (
    session_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    output_style TEXT NOT NULL,
    custom_text TEXT,
    created_at TEXT NOT NULL
  )`,
      // Frequent folders: user pins / removals (ranking itself is computed from projects and sessions).
      `CREATE TABLE IF NOT EXISTS workbench_settings_behaviors_folders (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    path_key TEXT NOT NULL,
    path TEXT NOT NULL,
    pinned_at TEXT,
    hidden_at TEXT,
    updated_at TEXT NOT NULL,
    UNIQUE (account_id, path_key)
  )`
    ];

export { SETTINGS_BEHAVIORS_DDL };
