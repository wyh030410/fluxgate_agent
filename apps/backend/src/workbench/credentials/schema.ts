// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initCredentialsSchema(db3) {
  for (let statement of CREDENTIALS_TABLES) db3.exec(statement);
}
let MACHINE_OWNER, CREDENTIALS_TABLES;

    MACHINE_OWNER = "machine", CREDENTIALS_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_credentials_secrets (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    sealed TEXT NOT NULL,
    label TEXT,
    verified_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_credentials_secrets_slot ON workbench_credentials_secrets (account_id, kind)",
      `CREATE TABLE IF NOT EXISTS workbench_credentials_state (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    key TEXT NOT NULL,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_credentials_state_key ON workbench_credentials_state (account_id, key)"
    ];

export { CREDENTIALS_TABLES, MACHINE_OWNER, initCredentialsSchema };
