// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid, nowIso } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { initOrchestratorSchema } from "./schema";

function assertAccount(accountId) {
  if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account");
}
function parseJson5(value, fallback) {
  if (typeof value != "string" || !value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
function messageFromRow(r) {
  return {
    id: r.id,
    accountId: r.account_id,
    fromSessionId: r.from_session_id,
    fromTitle: r.from_title,
    toSessionId: r.to_session_id,
    toTitle: r.to_title,
    kind: r.kind,
    replyToId: r.reply_to_id ?? null,
    body: r.body,
    status: r.status,
    reason: r.reason ?? null,
    error: parseJson5(r.error_json, null),
    senderClass: r.sender_class,
    senderMode: r.sender_mode ?? "plan",
    hop: Number(r.hop ?? 1),
    releasedByUser: Number(r.released ?? 0) === 1,
    deliveredMessageId: r.delivered_message_id ?? null,
    report: parseJson5(r.report_json, null),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deliveredAt: r.delivered_at ?? null
  };
}
function proposalFromRow(r) {
  return {
    id: r.id,
    accountId: r.account_id,
    originSessionId: r.origin_session_id,
    groupId: r.group_id,
    position: Number(r.position),
    title: r.title,
    prompt: r.prompt,
    background: r.background ?? null,
    initiation: r.initiation,
    status: r.status,
    options: parseJson5(r.options_json, {}),
    optionsSource: r.options_source,
    hop: Number(r.hop ?? 0),
    childSessionId: r.child_session_id ?? null,
    error: parseJson5(r.error_json, null),
    notes: parseJson5(r.notes_json, []),
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}
let OrchestratorStore;



    OrchestratorStore = class {
      db;
      constructor(db3) {
        this.db = db3, initOrchestratorSchema(db3);
      }
      // ── messages ──────────────────────────────────────────────────────────────
      insertMessage(m) {
        return assertAccount(m.accountId), this.db.prepare(`INSERT INTO workbench_orchestrator_messages
      (id, account_id, from_session_id, from_title, to_session_id, to_title, kind, reply_to_id, body, status, reason, error_json,
       sender_class, sender_mode, hop, released, delivered_message_id, report_json, created_at, updated_at, delivered_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          m.id,
          m.accountId,
          m.fromSessionId,
          m.fromTitle,
          m.toSessionId,
          m.toTitle,
          m.kind,
          m.replyToId,
          m.body,
          m.status,
          m.reason,
          m.error ? JSON.stringify(m.error) : null,
          m.senderClass,
          m.senderMode,
          m.hop,
          m.releasedByUser ? 1 : 0,
          m.deliveredMessageId,
          m.report ? JSON.stringify(m.report) : null,
          m.createdAt,
          m.updatedAt,
          m.deliveredAt
        ), m;
      }
      /** Any account (dedupe by deterministic id must not cross accounts: callers compare accountId). */
      findMessage(id) {
        let r = this.db.prepare("SELECT * FROM workbench_orchestrator_messages WHERE id = ?").get(id);
        return r ? messageFromRow(r) : null;
      }
      getMessage(accountId, id) {
        let r = this.db.prepare("SELECT * FROM workbench_orchestrator_messages WHERE account_id = ? AND id = ?").get(accountId, id);
        return r ? messageFromRow(r) : null;
      }
      updateMessage(accountId, id, patch) {
        let columns = {
          status: "status",
          reason: "reason",
          deliveredMessageId: "delivered_message_id",
          deliveredAt: "delivered_at",
          toTitle: "to_title"
        }, sets = [], values2 = [];
        for (let [key, column] of Object.entries(columns)) {
          let v10 = patch[key];
          v10 !== void 0 && (sets.push(`${column} = ?`), values2.push(v10));
        }
        return patch.error !== void 0 && (sets.push("error_json = ?"), values2.push(patch.error ? JSON.stringify(patch.error) : null)), patch.releasedByUser !== void 0 && (sets.push("released = ?"), values2.push(patch.releasedByUser ? 1 : 0)), sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_orchestrator_messages SET ${sets.join(", ")} WHERE account_id = ? AND id = ?`).run(...values2, accountId, id), this.getMessage(accountId, id);
      }
      /** Messages a session sent or received, oldest first. */
      listMessagesOfSession(accountId, sessionId2, limit = 200) {
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_messages WHERE account_id = ? AND (from_session_id = ? OR to_session_id = ?)
      ORDER BY created_at DESC, rowid DESC LIMIT ?`).all(accountId, sessionId2, sessionId2, Math.max(1, Math.min(limit, 1e3))).map(messageFromRow).reverse();
      }
      /** Waiting messages for one receiver in arrival order. */
      listWaitingFor(accountId, toSessionId, statuses) {
        let marks = statuses.map(() => "?").join(", ");
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_messages WHERE account_id = ? AND to_session_id = ? AND status IN (${marks})
      ORDER BY created_at, rowid`).all(accountId, toSessionId, ...statuses).map(messageFromRow);
      }
      /** S-23: deliveries of the account since `sinceIso` that started a turn without the receiving user's Deliver. */
      countAutoDeliveredSince(accountId, sinceIso) {
        let r = this.db.prepare(`SELECT COUNT(*) AS n FROM workbench_orchestrator_messages
      WHERE account_id = ? AND status = 'delivered' AND released = 0 AND delivered_at >= ?`).get(accountId, sinceIso);
        return Number(r.n ?? 0);
      }
      /** W5-PROJECT-LEAD: waiting reports from one side session to one lead (superseded by a newer report). */
      listWaitingReports(accountId, fromSessionId, toSessionId) {
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_messages WHERE account_id = ? AND from_session_id = ? AND to_session_id = ?
      AND kind = 'report' AND status IN ('queued', 'held') ORDER BY created_at, rowid`).all(accountId, fromSessionId, toSessionId).map(messageFromRow);
      }
      /** W5-PROJECT-LEAD: the newest report addressed to a lead (pause banner). */
      latestReportTo(accountId, toSessionId) {
        let r = this.db.prepare(`SELECT * FROM workbench_orchestrator_messages WHERE account_id = ? AND to_session_id = ? AND kind = 'report'
      AND status <> 'discarded' ORDER BY created_at DESC, rowid DESC LIMIT 1`).get(accountId, toSessionId);
        return r ? messageFromRow(r) : null;
      }
      /** All accounts: messages in the given states (start-up resume of queued deliveries). */
      listMessagesInStatus(statuses) {
        let marks = statuses.map(() => "?").join(", ");
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_messages WHERE status IN (${marks}) ORDER BY created_at, rowid`).all(...statuses).map(messageFromRow);
      }
      // ── proposals ─────────────────────────────────────────────────────────────
      insertProposal(p) {
        return assertAccount(p.accountId), this.db.prepare(`INSERT INTO workbench_orchestrator_proposals
      (id, account_id, origin_session_id, group_id, position, title, prompt, background, initiation, status, options_json, options_source,
       hop, child_session_id, error_json, notes_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          p.id,
          p.accountId,
          p.originSessionId,
          p.groupId,
          p.position,
          p.title,
          p.prompt,
          p.background,
          p.initiation,
          p.status,
          JSON.stringify(p.options),
          p.optionsSource,
          p.hop,
          p.childSessionId,
          p.error ? JSON.stringify(p.error) : null,
          p.notes && p.notes.length ? JSON.stringify(p.notes) : null,
          p.createdAt,
          p.updatedAt
        ), p;
      }
      getProposal(accountId, id) {
        let r = this.db.prepare("SELECT * FROM workbench_orchestrator_proposals WHERE account_id = ? AND id = ?").get(accountId, id);
        return r ? proposalFromRow(r) : null;
      }
      updateProposal(accountId, id, patch) {
        let sets = [], values2 = [];
        return patch.status !== void 0 && (sets.push("status = ?"), values2.push(patch.status)), patch.options !== void 0 && (sets.push("options_json = ?"), values2.push(JSON.stringify(patch.options))), patch.optionsSource !== void 0 && (sets.push("options_source = ?"), values2.push(patch.optionsSource)), patch.childSessionId !== void 0 && (sets.push("child_session_id = ?"), values2.push(patch.childSessionId)), patch.hop !== void 0 && (sets.push("hop = ?"), values2.push(patch.hop)), patch.error !== void 0 && (sets.push("error_json = ?"), values2.push(patch.error ? JSON.stringify(patch.error) : null)), patch.notes !== void 0 && (sets.push("notes_json = ?"), values2.push(patch.notes.length ? JSON.stringify(patch.notes) : null)), sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_orchestrator_proposals SET ${sets.join(", ")} WHERE account_id = ? AND id = ?`).run(...values2, accountId, id), this.getProposal(accountId, id);
      }
      listProposalsOfSession(accountId, originSessionId) {
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_proposals WHERE account_id = ? AND origin_session_id = ?
      ORDER BY created_at, position, rowid`).all(accountId, originSessionId).map(proposalFromRow);
      }
      listGroup(accountId, groupId) {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_proposals WHERE account_id = ? AND group_id = ? ORDER BY position, rowid").all(accountId, groupId).map(proposalFromRow);
      }
      listProposalsInStatus(statuses) {
        let marks = statuses.map(() => "?").join(", ");
        return this.db.prepare(`SELECT * FROM workbench_orchestrator_proposals WHERE status IN (${marks}) ORDER BY updated_at, rowid`).all(...statuses).map(proposalFromRow);
      }
      // ── links ─────────────────────────────────────────────────────────────────
      addLink(accountId, link) {
        assertAccount(accountId);
        let createdAt = nowIso();
        return this.db.prepare(`INSERT OR IGNORE INTO workbench_orchestrator_links (id, account_id, child_session_id, parent_session_id, proposal_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`).run(newUuid(), accountId, link.childSessionId, link.parentSessionId, link.proposalId, createdAt), this.getLink(accountId, link.childSessionId) ?? { ...link, createdAt };
      }
      getLink(accountId, childSessionId) {
        let r = this.db.prepare("SELECT * FROM workbench_orchestrator_links WHERE account_id = ? AND child_session_id = ?").get(accountId, childSessionId);
        return r ? { childSessionId: r.child_session_id, parentSessionId: r.parent_session_id, proposalId: r.proposal_id ?? null, createdAt: r.created_at } : null;
      }
      listChildren(accountId, parentSessionId) {
        return this.db.prepare("SELECT * FROM workbench_orchestrator_links WHERE account_id = ? AND parent_session_id = ? ORDER BY created_at, rowid").all(accountId, parentSessionId).map((r) => ({ childSessionId: r.child_session_id, parentSessionId: r.parent_session_id, proposalId: r.proposal_id ?? null, createdAt: r.created_at }));
      }
      // ── prefs ─────────────────────────────────────────────────────────────────
      /** Raw stored value; the service ignores values that are no longer policies (e.g. the removed `accept`). */
      getInbound(accountId, sessionId2) {
        let r = this.db.prepare("SELECT inbound FROM workbench_orchestrator_prefs WHERE account_id = ? AND session_id = ?").get(accountId, sessionId2);
        return r ? String(r.inbound) : null;
      }
      setInbound(accountId, sessionId2, policy) {
        if (assertAccount(accountId), policy === null) {
          this.db.prepare("DELETE FROM workbench_orchestrator_prefs WHERE account_id = ? AND session_id = ?").run(accountId, sessionId2);
          return;
        }
        this.db.prepare(`INSERT INTO workbench_orchestrator_prefs (id, account_id, session_id, inbound, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(session_id) DO UPDATE SET inbound = excluded.inbound, updated_at = excluded.updated_at WHERE account_id = excluded.account_id`).run(newUuid(), accountId, sessionId2, policy, nowIso());
      }
    };

export { OrchestratorStore, assertAccount, messageFromRow, parseJson5, proposalFromRow };
