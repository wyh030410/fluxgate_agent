// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initMcpSchema(db3) {
  for (let statement of MCP_TABLES) db3.exec(statement);
  let columns = db3.prepare("PRAGMA table_info(workbench_mcp_project_decisions)").all().map((c10) => c10.name);
  columns.includes("allowed_variables") || db3.exec("ALTER TABLE workbench_mcp_project_decisions ADD COLUMN allowed_variables TEXT NOT NULL DEFAULT '[]'");
  columns.includes("parts_json") || db3.exec("ALTER TABLE workbench_mcp_project_decisions ADD COLUMN parts_json TEXT");
}
let MCP_TABLES;

    MCP_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_mcp_servers (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    scope TEXT NOT NULL,
    project_id TEXT,
    name TEXT NOT NULL,
    transport TEXT NOT NULL,
    config_json TEXT NOT NULL,
    secrets_json TEXT NOT NULL DEFAULT '{}',
    enabled INTEGER NOT NULL DEFAULT 1,
    source TEXT NOT NULL,
    source_ref TEXT,
    install_json TEXT,
    last_test_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_mcp_servers_name ON workbench_mcp_servers (account_id, scope, IFNULL(project_id, ''), name)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_mcp_servers_account ON workbench_mcp_servers (account_id, project_id)",
      `CREATE TABLE IF NOT EXISTS workbench_mcp_project_decisions (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    decision TEXT NOT NULL,
    decided_at TEXT NOT NULL,
    allowed_variables TEXT NOT NULL DEFAULT '[]',
    parts_json TEXT
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_mcp_project_decisions_name ON workbench_mcp_project_decisions (account_id, project_id, name)"
    ];

export { MCP_TABLES, initMcpSchema };
