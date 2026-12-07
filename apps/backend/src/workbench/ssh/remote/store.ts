// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../../contracts/common";

import { randomBytes as randomBytes14 } from "node:crypto";
function toRow(r) {
  return {
    id: String(r.id),
    accountId: String(r.account_id),
    sessionId: String(r.session_id),
    connectionId: r.connection_id ?? null,
    environmentId: r.environment_id ?? null,
    helperSession: String(r.helper_session),
    nonce: r.nonce ?? null,
    cursor: Number(r.cursor ?? 0),
    state: r.state,
    stopReason: r.stop_reason ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}
let SSH_REMOTE_TABLES, AUDIT_KEEP, RemoteSessionStore;

    SSH_REMOTE_TABLES = `
CREATE TABLE IF NOT EXISTS workbench_ssh_remote_sessions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  connection_id TEXT,
  environment_id TEXT,
  helper_session TEXT NOT NULL,
  nonce TEXT,
  cursor INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL CHECK (state IN ('live', 'gone', 'closed', 'cleanup_pending')),
  stop_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (account_id, session_id)
);
CREATE INDEX IF NOT EXISTS idx_wb_ssh_remote_sessions_conn ON workbench_ssh_remote_sessions (account_id, connection_id, state);
CREATE TABLE IF NOT EXISTS workbench_ssh_remote_audit (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  connection_id TEXT,
  session_id TEXT,
  kind TEXT NOT NULL,
  detail TEXT,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_wb_ssh_remote_audit ON workbench_ssh_remote_audit (account_id, connection_id, at);
CREATE TABLE IF NOT EXISTS workbench_ssh_remote_meta (
  account_id TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (account_id, key)
);
`, AUDIT_KEEP = 2e3, RemoteSessionStore = class {
      constructor(db3) {
        this.db = db3;
        db3.exec(SSH_REMOTE_TABLES);
      }
      db;
      /** This computer's id towards remote helpers (16 hex chars; one run folder per computer). Machine-wide. */
      clientId() {
        let row = this.db.prepare("SELECT value FROM workbench_ssh_remote_meta WHERE account_id = ? AND key = ?").get("machine", "client_id");
        if (row && /^[0-9a-f]{16}$/.test(row.value)) return row.value;
        let id = randomBytes14(8).toString("hex");
        return this.db.prepare("INSERT OR REPLACE INTO workbench_ssh_remote_meta (account_id, key, value) VALUES (?, ?, ?)").run("machine", "client_id", id), id;
      }
      liveSessions(accountId) {
        return this.db.prepare("SELECT * FROM workbench_ssh_remote_sessions WHERE account_id = ? AND state = 'live'").all(accountId).map(toRow);
      }
      get(accountId, sessionId2) {
        let r = this.db.prepare("SELECT * FROM workbench_ssh_remote_sessions WHERE account_id = ? AND session_id = ?").get(accountId, sessionId2);
        return r ? toRow(r) : null;
      }
      upsert(accountId, sessionId2, v10) {
        let now5 = (/* @__PURE__ */ new Date()).toISOString(), existing = this.get(accountId, sessionId2);
        if (existing) {
          this.db.prepare(`UPDATE workbench_ssh_remote_sessions SET helper_session = ?, nonce = ?, cursor = ?, state = ?, stop_reason = ?,
        connection_id = COALESCE(?, connection_id), environment_id = COALESCE(?, environment_id), updated_at = ? WHERE id = ?`).run(v10.helperSession, v10.nonce, v10.cursor, v10.state, v10.stopReason ?? null, v10.connectionId ?? null, v10.environmentId ?? null, now5, existing.id);
          return;
        }
        this.db.prepare(`INSERT INTO workbench_ssh_remote_sessions (id, account_id, session_id, connection_id, environment_id, helper_session, nonce, cursor, state, stop_reason, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(newUuid(), accountId, sessionId2, v10.connectionId ?? null, v10.environmentId ?? null, v10.helperSession, v10.nonce, v10.cursor, v10.state, v10.stopReason ?? null, now5, now5);
      }
      setCursor(accountId, sessionId2, cursor2) {
        this.db.prepare("UPDATE workbench_ssh_remote_sessions SET cursor = ?, updated_at = ? WHERE account_id = ? AND session_id = ? AND cursor < ?").run(cursor2, (/* @__PURE__ */ new Date()).toISOString(), accountId, sessionId2, cursor2);
      }
      setState(accountId, sessionId2, state2, stopReason = null) {
        this.db.prepare("UPDATE workbench_ssh_remote_sessions SET state = ?, stop_reason = COALESCE(?, stop_reason), updated_at = ? WHERE account_id = ? AND session_id = ?").run(state2, stopReason, (/* @__PURE__ */ new Date()).toISOString(), accountId, sessionId2);
      }
      /** Archived while offline: the remote process still has to be ended (SSH-41). */
      cleanupPending(accountId, connectionId) {
        return (connectionId ? this.db.prepare("SELECT * FROM workbench_ssh_remote_sessions WHERE account_id = ? AND connection_id = ? AND state = ?").all(accountId, connectionId, "cleanup_pending") : this.db.prepare("SELECT * FROM workbench_ssh_remote_sessions WHERE account_id = ? AND state = ?").all(accountId, "cleanup_pending")).map(toRow);
      }
      audit(accountId, kind, v10 = {}) {
        this.db.prepare("INSERT INTO workbench_ssh_remote_audit (id, account_id, connection_id, session_id, kind, detail, at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(newUuid(), accountId, v10.connectionId ?? null, v10.sessionId ?? null, kind, v10.detail ? v10.detail.slice(0, 500) : null, (/* @__PURE__ */ new Date()).toISOString()), this.db.prepare(`DELETE FROM workbench_ssh_remote_audit WHERE account_id = ? AND id NOT IN (
      SELECT id FROM workbench_ssh_remote_audit WHERE account_id = ? ORDER BY at DESC, rowid DESC LIMIT ?)`).run(accountId, accountId, AUDIT_KEEP);
      }
      auditTrail(accountId, connectionId, limit = 200) {
        return (connectionId ? this.db.prepare("SELECT * FROM workbench_ssh_remote_audit WHERE account_id = ? AND connection_id = ? ORDER BY at DESC, rowid DESC LIMIT ?").all(accountId, connectionId, limit) : this.db.prepare("SELECT * FROM workbench_ssh_remote_audit WHERE account_id = ? ORDER BY at DESC, rowid DESC LIMIT ?").all(accountId, limit)).map((r) => ({
          id: String(r.id),
          accountId: String(r.account_id),
          connectionId: r.connection_id ?? null,
          sessionId: r.session_id ?? null,
          kind: r.kind,
          detail: r.detail ?? null,
          at: String(r.at)
        }));
      }
    };

export { AUDIT_KEEP, RemoteSessionStore, SSH_REMOTE_TABLES, toRow };
