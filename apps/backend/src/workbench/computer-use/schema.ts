// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { appIdentityKey, isPathIdentityKey } from "./apps";
import { nowIso } from "../contracts/common";

function initComputerUseSchema(db3) {
  for (let statement of COMPUTER_USE_TABLES) db3.exec(statement);
  let columns = new Set(db3.prepare("PRAGMA table_info(workbench_computer_use_apps)").all().map((c10) => c10.name));
  columns.has("signer") || db3.exec("ALTER TABLE workbench_computer_use_apps ADD COLUMN signer TEXT"), columns.has("original_name") || db3.exec("ALTER TABLE workbench_computer_use_apps ADD COLUMN original_name TEXT"), migrateBaseNameRules(db3);
}
function migrateBaseNameRules(db3) {
  let rows = db3.prepare("SELECT id, app_id, exe_path, access FROM workbench_computer_use_apps WHERE account_id = ?").all(CU_MACHINE_OWNER), legacy = rows.filter((r) => !isPathIdentityKey(r.app_id) && typeof r.exe_path == "string" && r.exe_path.length > 0);
  if (legacy.length === 0) return 0;
  let taken = new Set(rows.map((r) => r.app_id)), update = db3.prepare("UPDATE workbench_computer_use_apps SET app_id = ?, access = ?, signer = NULL, updated_at = ? WHERE id = ?"), remove = db3.prepare("DELETE FROM workbench_computer_use_apps WHERE id = ?");
  return db3.transaction(() => {
    for (let r of legacy) {
      let key = appIdentityKey(r.exe_path, null);
      if (taken.has(key)) {
        remove.run(r.id);
        continue;
      }
      taken.add(key), update.run(key, r.access === "allow" ? "ask" : r.access, nowIso(), r.id);
    }
  })(), legacy.length;
}
let CU_MACHINE_OWNER, COMPUTER_USE_TABLES;


    CU_MACHINE_OWNER = "machine", COMPUTER_USE_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_computer_use_apps (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    app_id TEXT NOT NULL,
    display_name TEXT NOT NULL,
    exe_path TEXT,
    signer TEXT,
    original_name TEXT,
    access TEXT NOT NULL,
    level_override TEXT,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_computer_use_apps_app ON workbench_computer_use_apps (account_id, app_id)",
      `CREATE TABLE IF NOT EXISTS workbench_computer_use_state (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    key TEXT NOT NULL,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_computer_use_state_key ON workbench_computer_use_state (account_id, key)"
    ];

export { COMPUTER_USE_TABLES, CU_MACHINE_OWNER, initComputerUseSchema, migrateBaseNameRules };
