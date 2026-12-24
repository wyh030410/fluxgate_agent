// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initPluginsSchema(db3) {
  for (let statement of PLUGINS_TABLES) db3.exec(statement);
  db3.prepare("PRAGMA table_info(workbench_plugins)").all().some((c10) => c10.name === "content_hash") || db3.exec("ALTER TABLE workbench_plugins ADD COLUMN content_hash TEXT NOT NULL DEFAULT ''");
  db3.prepare("PRAGMA table_info(workbench_plugins)").all().some((c10) => c10.name === "commit_sha") || db3.exec("ALTER TABLE workbench_plugins ADD COLUMN commit_sha TEXT");
  for (let [table, column, type] of [["workbench_plugins", "enabled_lsp_ids_json", "TEXT NOT NULL DEFAULT '[]'"], ["workbench_plugins", "update_json", "TEXT"], ["workbench_plugin_marketplaces", "auto_update", "INTEGER NOT NULL DEFAULT 0"], ["workbench_plugin_marketplaces", "checked_at", "TEXT"]])
    db3.prepare(`PRAGMA table_info(${table})`).all().some((c10) => c10.name === column) || db3.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}
let PLUGINS_TABLES;

    PLUGINS_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_plugins (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    scope TEXT NOT NULL,
    project_id TEXT,
    source TEXT NOT NULL,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    enabled INTEGER NOT NULL DEFAULT 1,
    enabled_hook_ids_json TEXT NOT NULL DEFAULT '[]',
    install_dir TEXT NOT NULL,
    content_hash TEXT NOT NULL DEFAULT '',
    manifest_json TEXT NOT NULL,
    installed_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_plugins_account ON workbench_plugins (account_id, project_id)",
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_plugins_source ON workbench_plugins (account_id, scope, IFNULL(project_id, ''), source)",
      `CREATE TABLE IF NOT EXISTS workbench_plugin_marketplaces (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    kind TEXT NOT NULL,
    label TEXT NOT NULL,
    url TEXT,
    ref TEXT,
    commit_sha TEXT,
    root_dir TEXT NOT NULL,
    added_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_plugin_marketplaces_name ON workbench_plugin_marketplaces (account_id, name)",
      `CREATE TABLE IF NOT EXISTS workbench_plugin_options (
    plugin_id TEXT PRIMARY KEY,
    values_json TEXT NOT NULL DEFAULT '{}',
    secrets_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL
  )`
    ];

export { PLUGINS_TABLES, initPluginsSchema };
