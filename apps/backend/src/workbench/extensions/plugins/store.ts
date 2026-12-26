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
    contentHash: row.content_hash,
    commit: row.commit_sha ?? null,
    options: manifest.options ?? [],
    dependencies: manifest.dependencies ?? [],
    enabledLspIds: JSON.parse(row.enabled_lsp_ids_json ?? "[]"),
    // { available, version } from the last look at its marketplace, or { updatedAt } after an update that ran by itself.
    update: row.update_json ? JSON.parse(row.update_json) : null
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
          `INSERT INTO workbench_plugins (id, account_id, scope, project_id, source, name, version, enabled, enabled_hook_ids_json, install_dir, content_hash, manifest_json, installed_at, updated_at, commit_sha)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, '[]', ?, ?, ?, ?, ?, ?)`
        ).run(id, accountId, fields.scope, fields.projectId ?? null, fields.source, fields.manifest.name, fields.version, fields.installDir, fields.contentHash, JSON.stringify(fields.manifest), now5, now5, fields.commit ?? null), this.get(accountId, id);
      }
      /** A new version of an installed plugin: hooks stay on only where the very same command is still there. */
      replace(accountId, pluginId, fields) {
        let ids2 = buildComponents(fields.manifest).filter((c10) => c10.supported).map((c10) => c10.id), before2 = this.get(accountId, pluginId), kept = before2.enabledHookIds.filter((id) => ids2.includes(id)), lspKept = before2.enabledLspIds.filter((id) => ids2.includes(id));
        return this.db.prepare("UPDATE workbench_plugins SET name = ?, version = ?, install_dir = ?, content_hash = ?, manifest_json = ?, commit_sha = ?, enabled_hook_ids_json = ?, enabled_lsp_ids_json = ?, update_json = NULL, updated_at = ? WHERE id = ? AND account_id = ?").run(fields.manifest.name, fields.version, fields.installDir, fields.contentHash, JSON.stringify(fields.manifest), fields.commit ?? null, JSON.stringify(kept), JSON.stringify(lspKept), nowIso(), pluginId, accountId), this.get(accountId, pluginId);
      }
      /** The stored manifests of all accounts, and one written back. */
      manifests() {
        return this.db.prepare("SELECT id, account_id, source, install_dir, manifest_json FROM workbench_plugins").all().map((r) => ({ id: r.id, accountId: r.account_id, source: r.source, installDir: r.install_dir, manifest: JSON.parse(r.manifest_json) }));
      }
      setManifest(pluginId, manifest) {
        this.db.prepare("UPDATE workbench_plugins SET manifest_json = ? WHERE id = ?").run(JSON.stringify(manifest), pluginId);
      }
      /** Every folder a plugin of any account is loaded from. */
      installDirs() {
        return this.db.prepare("SELECT install_dir FROM workbench_plugins").all().map((r) => r.install_dir);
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
      setLspEnabled(accountId, pluginId, lspId, enabled) {
        let ids2 = this.get(accountId, pluginId).enabledLspIds.filter((id) => id !== lspId);
        return this.db.prepare("UPDATE workbench_plugins SET enabled_lsp_ids_json = ?, updated_at = ? WHERE id = ? AND account_id = ?").run(JSON.stringify(enabled ? [...ids2, lspId] : ids2), nowIso(), pluginId, accountId), this.get(accountId, pluginId);
      }
      setUpdate(pluginId, update) {
        this.db.prepare("UPDATE workbench_plugins SET update_json = ? WHERE id = ?").run(update ? JSON.stringify(update) : null, pluginId);
      }
      remove(accountId, pluginId) {
        return this.db.prepare("DELETE FROM workbench_plugins WHERE id = ? AND account_id = ?").run(pluginId, accountId).changes > 0;
      }
    };

export { PluginsStore, fromRow3 };
