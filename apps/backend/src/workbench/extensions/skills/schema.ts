// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initSkillsSchema(db3) {
  for (let statement of SKILLS_TABLES) db3.exec(statement);
}
let SKILLS_TABLES;

    SKILLS_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_skills_imports (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    scope TEXT NOT NULL,
    project_id TEXT,
    imported_at TEXT NOT NULL,
    source_dir TEXT NOT NULL,
    data_json TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_skills_imports_account ON workbench_skills_imports (account_id, project_id)"
    ];

export { SKILLS_TABLES, initSkillsSchema };
