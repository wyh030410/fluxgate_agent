// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../../contracts/common";
import { buildComponents } from "./installer";
import { initPluginsSchema } from "./schema";

function fromRow3(row) {
  let manifest = JSON.parse(row.manifest_json);
  return {
    id: row.id,
    accountId: row.account_id,
    scope: row.scope,
    projectId: row.project_id,
    source: row.source,
    name: row.name,
    version: row.version,
    description: manifest.description,
    author: manifest.author,
    license: manifest.license,
    permissions: manifest.permissions ?? [],
    components: buildComponents(manifest),
    enabled: row.enabled === 1,
    enabledHookIds: JSON.parse(row.enabled_hook_ids_json),
    installedAt: row.installed_at,
    updatedAt: row.updated_at,
    installDir: row.install_dir,
    contentHash: row.content_hash
  };
}
let PluginsStore;



    PluginsStore = class {
      constructor(db3) {
        this.db = db3;
        initPluginsSchema(db3);
      }
      db;
      list(accountId, projectId) {
        return projectId != null ? this.db.prepare(
          "SELECT * FROM workbench_plugins WHERE account_id = ? AND (scope IN ('user', 'machine') OR (scope = 'project' AND project_id = ?)) ORDER BY installed_at DESC"
        ).all(accountId, projectId).map(fromRow3) : this.db.prepare(
          "SELECT * FROM workbench_plugins WHERE account_id = ? ORDER BY installed_at DESC"
        ).all(accountId).map(fromRow3);
      }
      get(accountId, pluginId) {
        let row = this.db.prepare(
          "SELECT * FROM workbench_plugins WHERE id = ? AND account_id = ?"
        ).get(pluginId, accountId);
        return row ? fromRow3(row) : null;
      }
      /** The stored normalized manifest (for the MCP hand-off; never sent to clients as-is). */
      manifest(accountId, pluginId) {
        let row = this.db.prepare(
          "SELECT manifest_json FROM workbench_plugins WHERE id = ? AND account_id = ?"
        ).get(pluginId, accountId);
        return row ? JSON.parse(row.manifest_json) : null;
      }
      findBySource(accountId, scope, projectId, source) {
        let row = this.db.prepare(
          "SELECT * FROM workbench_plugins WHERE account_id = ? AND scope = ? AND IFNULL(project_id, '') = ? AND source = ?"
        ).get(accountId, scope, projectId ?? "", source);
        return row ? fromRow3(row) : null;
      }
      save(accountId, fields) {
        let id = fields.id ?? newUuid(), now5 = nowIso();
        return this.db.prepare(
          `INSERT INTO workbench_plugins (id, account_id, scope, project_id, source, name, version, enabled, enabled_hook_ids_json, install_dir, content_hash, manifest_json, installed_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, '[]', ?, ?, ?, ?, ?)`
        ).run(id, accountId, fields.scope, fields.projectId ?? null, fields.source, fields.manifest.name, fields.version, fields.installDir, fields.contentHash, JSON.stringify(fields.manifest), now5, now5), this.get(accountId, id);
      }
      setEnabled(accountId, pluginId, enabled) {
        let now5 = nowIso();
        return this.db.prepare("UPDATE workbench_plugins SET enabled = ?, updated_at = ? WHERE id = ? AND account_id = ?").run(enabled ? 1 : 0, now5, pluginId, accountId), this.get(accountId, pluginId);
      }
      setHookEnabled(accountId, pluginId, hookId2, enabled) {
        let plugin = this.get(accountId, pluginId);
        if (!plugin) return null;
        let ids2 = enabled ? [.../* @__PURE__ */ new Set([...plugin.enabledHookIds, hookId2])] : plugin.enabledHookIds.filter((id) => id !== hookId2), now5 = nowIso();
        return this.db.prepare("UPDATE workbench_plugins SET enabled_hook_ids_json = ?, updated_at = ? WHERE id = ? AND account_id = ?").run(JSON.stringify(ids2), now5, pluginId, accountId), this.get(accountId, pluginId);
      }
      remove(accountId, pluginId) {
        return this.db.prepare("DELETE FROM workbench_plugins WHERE id = ? AND account_id = ?").run(pluginId, accountId).changes > 0;
      }
    };

export { PluginsStore, fromRow3 };
