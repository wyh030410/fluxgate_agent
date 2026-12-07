// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../../contracts/common";
import { initSkillsSchema } from "./schema";

function fromRow2(row) {
  let d = JSON.parse(row.data_json);
  return {
    id: row.id,
    accountId: row.account_id,
    scope: row.scope,
    projectId: row.project_id,
    importedAt: row.imported_at,
    sourceDir: row.source_dir,
    ...d
  };
}
let SkillsStore;


    SkillsStore = class {
      constructor(db3) {
        this.db = db3;
        initSkillsSchema(db3);
      }
      db;
      list(accountId, projectId) {
        return projectId != null ? this.db.prepare(
          "SELECT * FROM workbench_skills_imports WHERE account_id = ? AND (scope = 'user' OR (scope = 'project' AND project_id = ?)) ORDER BY imported_at DESC"
        ).all(accountId, projectId).map(fromRow2) : this.db.prepare(
          "SELECT * FROM workbench_skills_imports WHERE account_id = ? ORDER BY imported_at DESC"
        ).all(accountId).map(fromRow2);
      }
      get(accountId, recordId) {
        let row = this.db.prepare(
          "SELECT * FROM workbench_skills_imports WHERE id = ? AND account_id = ?"
        ).get(recordId, accountId);
        return row ? fromRow2(row) : null;
      }
      save(accountId, record4) {
        let id = newUuid(), importedAt = nowIso(), { scope, projectId, sourceDir, ...rest2 } = record4, dataJson = JSON.stringify(rest2);
        return this.db.prepare(
          `INSERT INTO workbench_skills_imports (id, account_id, scope, project_id, imported_at, source_dir, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(id, accountId, scope, projectId ?? null, importedAt, sourceDir, dataJson), this.get(accountId, id);
      }
      updateHooks(accountId, recordId, enabledHookIds, enabledHookCommands) {
        if (!this.get(accountId, recordId)) return null;
        let data = JSON.parse(
          this.db.prepare("SELECT data_json FROM workbench_skills_imports WHERE id = ?").get(recordId).data_json
        );
        return data.enabledHookIds = enabledHookIds, data.enabledHookCommands = enabledHookCommands, this.db.prepare("UPDATE workbench_skills_imports SET data_json = ? WHERE id = ?").run(JSON.stringify(data), recordId), this.get(accountId, recordId);
      }
      remove(accountId, recordId) {
        return this.db.prepare(
          "DELETE FROM workbench_skills_imports WHERE id = ? AND account_id = ?"
        ).run(recordId, accountId).changes > 0;
      }
    };

export { SkillsStore, fromRow2 };
