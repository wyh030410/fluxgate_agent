// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function initEnvironmentSchema(db3) {
  db3.exec(`CREATE TABLE IF NOT EXISTS workbench_environments_saved (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    projects TEXT NOT NULL,
    worktree INTEGER NOT NULL,
    revision INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS workbench_environments_owner ON workbench_environments_saved(account_id)`);
}

export { initEnvironmentSchema };
