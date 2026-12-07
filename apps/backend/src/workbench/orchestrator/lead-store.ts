// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid, nowIso } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { initOrchestratorSchema } from "./schema";

function parseJson4(value, fallback) {
  if (typeof value != "string" || !value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
function roleFromRow(r) {
  let role2 = r.role === "lead" || r.role === "side" ? r.role : "normal";
  return {
    sessionId: r.session_id,
    accountId: r.account_id,
    projectId: r.project_id,
    role: role2,
    leadSessionId: role2 === "side" ? r.parent_session_id ?? null : null,
    resolved: parseJson4(r.resolved_json, null),
    updatedAt: r.updated_at
  };
}
function logFromRow(r) {
  let detail = parseJson4(r.detail_json, {});
  return "parentSessionId" in detail && (detail.leadSessionId ??= detail.parentSessionId, delete detail.parentSessionId), {
    id: r.id,
    accountId: r.account_id,
    sessionId: r.session_id,
    kind: r.kind,
    by: r.by_whom === "lead" || r.by_whom === "user" ? r.by_whom : "host",
    detail,
    createdAt: r.created_at
  };
}
let LeadStore;



    LeadStore = class {
      db;
      constructor(db3) {
        this.db = db3, initOrchestratorSchema(db3);
      }
      /** Run several writes atomically (role uniqueness). */
      transaction(fn) {
        return this.db.transaction(fn)();
      }
      // ── roles ─────────────────────────────────────────────────────────────────
      getRole(accountId, sessionId2) {
        let r = this.db.prepare("SELECT * FROM workbench_orchestrator_roles WHERE account_id = ? AND session_id = ?").get(accountId, sessionId2);
        return r ? roleFromRow(r) : null;
      }
      /** Insert or replace the role row of a session (resolved state kept unless given). */
      putRole(accountId, rec) {
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account");
        let current = this.getRole(accountId, rec.sessionId), resolved = rec.resolved !== void 0 ? rec.resolved : current?.resolved ?? null, now5 = nowIso();
        return this.db.prepare(`INSERT INTO workbench_orchestrator_roles (id, account_id, session_id, project_id, role, parent_session_id, resolved_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(session_id) DO UPDATE SET project_id = excluded.project_id, role = excluded.role, parent_session_id = excluded.parent_session_id,
        resolved_json = excluded.resolved_json, updated_at = excluded.updated_at WHERE account_id = excluded.account_id`).run(newUuid(), accountId, rec.sessionId, rec.projectId, rec.role, rec.role === "side" ? rec.leadSessionId : null, resolved ? JSON.stringify(resolved) : null, now5), this.getRole(accountId, rec.sessionId);
      }
      setResolved(accountId, sessionId2, resolved) {
        return this.db.prepare("UPDATE workbench_orchestrator_roles SET resolved_json = ?, updated_at = ? WHERE account_id = ? AND session_id = ?").run(resolved ? JSON.stringify(resolved) : null, nowIso(), accountId, sessionId2), this.getRole(accountId, sessionId2);
      }
      /** Lead sessions of a project (at most one by construction; a list so a broken state is visible). */
      leadsOf(accountId, projectId) {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_roles WHERE account_id = ? AND project_id = ? AND role = 'lead' ORDER BY updated_at, rowid").all(accountId, projectId).map(roleFromRow);
      }
      /** Side sessions of a lead, oldest first. */
      sidesOf(accountId, leadSessionId) {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_roles WHERE account_id = ? AND parent_session_id = ? AND role = 'side' ORDER BY rowid").all(accountId, leadSessionId).map(roleFromRow);
      }
      /** Every role row with a resolved state (auto-reopen watch after a restart). */
      listResolved() {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_roles WHERE resolved_json IS NOT NULL").all().map(roleFromRow);
      }
      // ── lifecycle log ─────────────────────────────────────────────────────────
      addLog(accountId, sessionId2, kind, by, detail) {
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account");
        let id = newUuid();
        return this.db.prepare("INSERT INTO workbench_orchestrator_lead_log (id, account_id, session_id, kind, by_whom, detail_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, accountId, sessionId2, kind, by, JSON.stringify(detail), nowIso()), logFromRow(this.db.prepare("SELECT * FROM workbench_orchestrator_lead_log WHERE id = ?").get(id));
      }
      listLog(accountId, sessionId2, limit = 200) {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_lead_log WHERE account_id = ? AND session_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?").all(accountId, sessionId2, Math.max(1, Math.min(limit, 1e3))).map(logFromRow).reverse();
      }
      // ── report ledger (at most one report per trigger) ────────────────────────
      /** Claim a trigger key; false = this trigger was already reported. */
      claimReport(accountId, rec) {
        return this.db.prepare(`INSERT OR IGNORE INTO workbench_orchestrator_reports (id, account_id, side_session_id, lead_session_id, trigger_key, message_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(newUuid(), accountId, rec.sideSessionId, rec.leadSessionId, rec.triggerKey, rec.messageId, nowIso()).changes === 1;
      }
    };

export { LeadStore, logFromRow, parseJson4, roleFromRow };
