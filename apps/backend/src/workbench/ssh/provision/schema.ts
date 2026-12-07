// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initSshProvisionSchema(db3) {
  for (let statement of SSH_PROVISION_TABLES)
    db3.exec(statement);
}
let SSH_PROVISION_TABLES;

    SSH_PROVISION_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_ssh_provision_entries (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    entry_id TEXT NOT NULL,
    current_connection_id TEXT,
    earlier_connection_ids_json TEXT NOT NULL DEFAULT '[]',
    last_saved_at_ms INTEGER,
    retry_deadline_ms INTEGER,
    updated_at TEXT NOT NULL
  )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_ssh_provision_entries_slot
    ON workbench_ssh_provision_entries (account_id, entry_id)`,
      `CREATE TABLE IF NOT EXISTS workbench_ssh_provision_runs (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    entry_id TEXT NOT NULL,
    started_at_ms INTEGER NOT NULL,
    finished_at_ms INTEGER,
    status TEXT NOT NULL,
    printed_host TEXT,
    connection_id TEXT
  )`,
      `CREATE INDEX IF NOT EXISTS idx_workbench_ssh_provision_runs_window
    ON workbench_ssh_provision_runs (account_id, entry_id, started_at_ms)`,
      `CREATE TABLE IF NOT EXISTS workbench_ssh_provision_overrides (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    config_id TEXT NOT NULL,
    worktree_folder TEXT,
    updated_at TEXT NOT NULL
  )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_ssh_provision_overrides_slot
    ON workbench_ssh_provision_overrides (account_id, config_id)`
    ];

export { SSH_PROVISION_TABLES, initSshProvisionSchema };
