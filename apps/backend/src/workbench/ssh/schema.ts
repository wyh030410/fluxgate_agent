// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initSshSchema(db3) {
  for (let statement of SSH_TABLES) db3.exec(statement);
  db3.prepare("PRAGMA table_info(workbench_ssh_secrets)").all().some((c10) => c10.name === "needs_reconsent") || db3.exec("ALTER TABLE workbench_ssh_secrets ADD COLUMN needs_reconsent INTEGER NOT NULL DEFAULT 0");
}
let SSH_TABLES;

    SSH_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_ssh_connections (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    ssh_host TEXT NOT NULL,
    port INTEGER,
    identity_file TEXT,
    worktree_folder TEXT,
    max_sessions_one INTEGER NOT NULL DEFAULT 0,
    trusted_host_key TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_ssh_connections_account ON workbench_ssh_connections (account_id)",
      `CREATE TABLE IF NOT EXISTS workbench_ssh_environments (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    connection_id TEXT NOT NULL,
    name TEXT NOT NULL,
    remote_folder TEXT NOT NULL,
    folder_trusted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_ssh_environments_account ON workbench_ssh_environments (account_id, connection_id)",
      `CREATE TABLE IF NOT EXISTS workbench_ssh_secrets (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    connection_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind = 'password'),
    login TEXT NOT NULL,
    sealed TEXT NOT NULL,
    needs_reconsent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_ssh_secrets_slot ON workbench_ssh_secrets (account_id, connection_id, login)"
    ];

export { SSH_TABLES, initSshSchema };
