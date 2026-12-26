// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid, nowIso } from "../contracts/common";
import { isOutputStyleChoice } from "./engine-options";
import { SETTINGS_BEHAVIORS_DDL } from "./schema";

function assertAccount3(accountId) {
  if (!isAccountId(accountId)) throw new Error("invalid account id");
}
function spawnRow(row) {
  let payload = JSON.parse(String(row.payload_json)), id = String(row.id);
  return {
    ...payload,
    taskId: payload.taskId ?? id,
    permissionMode: payload.permissionMode ?? null,
    id,
    sessionId: String(row.session_id),
    createdAt: String(row.created_at)
  };
}
function statusRow(row) {
  return {
    sessionId: String(row.session_id),
    status: row.status ?? null,
    reason: row.reason,
    source: row.source,
    changedFiles: row.changed_files === null || row.changed_files === void 0 ? null : Number(row.changed_files),
    updatedAt: String(row.updated_at)
  };
}
let SettingsBehaviorsStore;



    SettingsBehaviorsStore = class {
      db;
      constructor(db3) {
        this.db = db3;
        for (let ddl of SETTINGS_BEHAVIORS_DDL) db3.exec(ddl);
      }
      // ── status labels ───────────────────────────────────────────────────────
      setStatus(accountId, sessionId2, s, at2 = nowIso()) {
        assertAccount3(accountId), this.db.prepare(`INSERT INTO workbench_settings_behaviors_status (session_id, account_id, status, reason, source, changed_files, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(session_id) DO UPDATE SET status = excluded.status, reason = excluded.reason, source = excluded.source,
        changed_files = excluded.changed_files, updated_at = excluded.updated_at
      WHERE workbench_settings_behaviors_status.account_id = excluded.account_id`).run(sessionId2, accountId, s.status, s.reason, s.source, s.changedFiles, at2);
      }
      getStatus(accountId, sessionId2) {
        let row = this.db.prepare("SELECT * FROM workbench_settings_behaviors_status WHERE account_id = ? AND session_id = ?").get(accountId, sessionId2);
        return row ? statusRow(row) : null;
      }
      listStatuses(accountId) {
        return this.db.prepare("SELECT * FROM workbench_settings_behaviors_status WHERE account_id = ? ORDER BY updated_at DESC").all(accountId).map(statusRow);
      }
      // ── summaries ───────────────────────────────────────────────────────────
      addSummary(accountId, sessionId2, s, at2 = nowIso()) {
        assertAccount3(accountId);
        let id = newUuid();
        return this.db.prepare("INSERT INTO workbench_settings_behaviors_summaries (id, account_id, session_id, user_message_id, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(id, accountId, sessionId2, s.userMessageId, JSON.stringify(s), at2), { ...s, id, sessionId: sessionId2, createdAt: at2 };
      }
      listSummaries(accountId, sessionId2, limit = 200) {
        return this.db.prepare("SELECT * FROM workbench_settings_behaviors_summaries WHERE account_id = ? AND session_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?").all(accountId, sessionId2, limit).reverse().map((r) => ({ ...JSON.parse(String(r.payload_json)), id: String(r.id), sessionId: String(r.session_id), createdAt: String(r.created_at) }));
      }
      // ── spawned tasks ───────────────────────────────────────────────────────
      /**
       * One row per task card, keyed by `taskId`: the first write inserts, later status changes of the
       * same card replace the payload (only for the same account and session; another account's row
       * with the same id is never touched).
       */
      upsertSpawn(accountId, sessionId2, s, at2 = nowIso()) {
        assertAccount3(accountId);
        let id = s.taskId;
        return this.db.prepare(`INSERT INTO workbench_settings_behaviors_spawned (id, account_id, session_id, payload_json, created_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json
      WHERE workbench_settings_behaviors_spawned.account_id = excluded.account_id AND workbench_settings_behaviors_spawned.session_id = excluded.session_id`).run(id, accountId, sessionId2, JSON.stringify(s), at2), this.getSpawn(accountId, sessionId2, id) ?? { ...s, id, sessionId: sessionId2, createdAt: at2 };
      }
      getSpawn(accountId, sessionId2, taskId) {
        let row = this.db.prepare("SELECT * FROM workbench_settings_behaviors_spawned WHERE account_id = ? AND session_id = ? AND id = ?").get(accountId, sessionId2, taskId);
        return row ? spawnRow(row) : null;
      }
      listSpawns(accountId, sessionId2) {
        return this.db.prepare("SELECT * FROM workbench_settings_behaviors_spawned WHERE account_id = ? AND session_id = ? ORDER BY created_at, rowid").all(accountId, sessionId2).map(spawnRow);
      }
      // ── per-session snapshots ───────────────────────────────────────────────
      /** First writer wins: a later start of the same session reads what the first start stored. */
      snapshotOutputStyle(accountId, sessionId2, style) {
        return assertAccount3(accountId), this.db.prepare("INSERT OR IGNORE INTO workbench_settings_behaviors_snapshots (session_id, account_id, output_style, custom_text, created_at) VALUES (?, ?, ?, ?, ?)").run(sessionId2, accountId, style.choice, style.customText, nowIso()), this.getOutputStyle(accountId, sessionId2) ?? style;
      }
      /** The user chose another style for a running session. */
      setOutputStyle(accountId, sessionId2, style) {
        this.snapshotOutputStyle(accountId, sessionId2, style), this.db.prepare("UPDATE workbench_settings_behaviors_snapshots SET output_style = ?, custom_text = ? WHERE account_id = ? AND session_id = ?").run(style.choice, style.customText, accountId, sessionId2);
      }
      getOutputStyle(accountId, sessionId2) {
        let row = this.db.prepare("SELECT output_style, custom_text FROM workbench_settings_behaviors_snapshots WHERE account_id = ? AND session_id = ?").get(accountId, sessionId2);
        return row ? { choice: isOutputStyleChoice(row.output_style) ? row.output_style : "default", customText: row.custom_text } : null;
      }
      // ── folder preferences ──────────────────────────────────────────────────
      folderPrefs(accountId) {
        return this.db.prepare("SELECT path_key, path, pinned_at, hidden_at FROM workbench_settings_behaviors_folders WHERE account_id = ?").all(accountId).map((r) => ({ pathKey: String(r.path_key), path: String(r.path), pinnedAt: r.pinned_at ?? null, hiddenAt: r.hidden_at ?? null }));
      }
      setFolderPref(accountId, pathKey2, folderPath, patch) {
        assertAccount3(accountId);
        let now5 = nowIso(), existing = this.db.prepare("SELECT pinned_at, hidden_at FROM workbench_settings_behaviors_folders WHERE account_id = ? AND path_key = ?").get(accountId, pathKey2), pinnedAt = patch.pinnedAt !== void 0 ? patch.pinnedAt : existing?.pinned_at ?? null, hiddenAt = patch.hiddenAt !== void 0 ? patch.hiddenAt : existing?.hidden_at ?? null;
        this.db.prepare(`INSERT INTO workbench_settings_behaviors_folders (id, account_id, path_key, path, pinned_at, hidden_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(account_id, path_key) DO UPDATE SET path = excluded.path, pinned_at = excluded.pinned_at, hidden_at = excluded.hidden_at, updated_at = excluded.updated_at`).run(newUuid(), accountId, pathKey2, folderPath, pinnedAt, hiddenAt, now5);
      }
      // Local -> Fluxgate account migration (DECISIONS 19) needs nothing here: LocalAccountMigrator moves
      // every `workbench_*` table with an account_id column, these domain tables included.
    };

export { SettingsBehaviorsStore, assertAccount3, spawnRow, statusRow };
