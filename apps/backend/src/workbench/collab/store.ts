// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { initCollabSchema } from "./schema";
import { nowIso } from "../contracts/common";
import { assertAccountId } from "../store";

function parseJson8(raw2, fallback) {
  if (typeof raw2 != "string" || !raw2) return fallback;
  try {
    return JSON.parse(raw2);
  } catch {
    return fallback;
  }
}
function callFromRow(r) {
  return {
    id: str13(r.id),
    accountId: str13(r.account_id),
    sessionId: str13(r.session_id),
    turnId: nstr5(r.turn_id),
    toolUseId: nstr5(r.tool_use_id),
    kind: str13(r.kind),
    role: str13(r.role),
    memberId: str13(r.member_id),
    memberName: nstr5(r.member_name),
    model: str13(r.model),
    modelLabel: nstr5(r.model_label),
    provider: str13(r.provider),
    channelId: nstr5(r.channel_id),
    channelName: nstr5(r.channel_name),
    permission: str13(r.permission),
    effort: nstr5(r.effort),
    effortAdjustedFrom: nstr5(r.effort_adjusted_from),
    round: Number(r.round ?? 1),
    topic: nstr5(r.topic),
    prompt: str13(r.prompt),
    userPrompt: nstr5(r.user_prompt),
    background: nstr5(r.background),
    acceptance: nstr5(r.acceptance),
    files: parseJson8(r.files_json, []),
    worktreeMode: r.worktree_mode === "project_dir" ? "project_dir" : "auto",
    childSessionId: nstr5(r.child_session_id),
    childHref: nstr5(r.child_href),
    status: str13(r.status),
    queuePosition: nnum4(r.queue_position),
    retryCount: Number(r.retry_count ?? 0),
    maxRetries: Number(r.max_retries ?? 2),
    nextRetryAt: nstr5(r.next_retry_at),
    durationMs: nnum4(r.duration_ms),
    usage: parseJson8(r.usage_json, null),
    responseText: nstr5(r.response_text),
    workerResult: parseJson8(r.worker_result_json, null),
    error: parseJson8(r.error_json, null),
    canRetry: Number(r.can_retry) === 1,
    ...Number(r.needs_user_decision) === 1 ? { needsUserDecision: !0 } : {},
    ...r.user_decision ? { userDecision: str13(r.user_decision) } : {},
    ...r.task_id ? { taskId: str13(r.task_id) } : {},
    ...Number(r.reused_session) === 1 ? { reusedSession: !0 } : {},
    ...r.resume_fallback_reason ? { resumeFallbackReason: str13(r.resume_fallback_reason) } : {},
    createdAt: str13(r.created_at),
    updatedAt: str13(r.updated_at),
    startedAt: nstr5(r.started_at),
    completedAt: nstr5(r.completed_at)
  };
}
function decisionFromRow(r) {
  return {
    id: str13(r.id),
    accountId: str13(r.account_id),
    sessionId: str13(r.session_id),
    turnId: nstr5(r.turn_id),
    toolUseId: nstr5(r.tool_use_id),
    title: nstr5(r.title),
    consultIds: parseJson8(r.consult_ids_json, []),
    status: str13(r.status),
    items: parseJson8(r.items_json, []),
    markdown: str13(r.markdown),
    createdAt: str13(r.created_at),
    updatedAt: str13(r.updated_at)
  };
}
function grantFromRow(r) {
  return {
    id: str13(r.id),
    accountId: str13(r.account_id),
    sessionId: str13(r.session_id),
    turnId: nstr5(r.turn_id),
    toolUseId: nstr5(r.tool_use_id),
    memberId: str13(r.member_id),
    memberRole: str13(r.member_role),
    memberModel: str13(r.member_model),
    memberName: nstr5(r.member_name),
    fromPermission: str13(r.from_permission),
    toPermission: str13(r.to_permission),
    reason: str13(r.reason),
    requestedBy: r.requested_by === "user" ? "user" : "leader",
    autoApproved: Number(r.auto_approved) === 1,
    status: str13(r.status),
    approvalRequestId: nstr5(r.approval_request_id),
    createdAt: str13(r.created_at),
    resolvedAt: nstr5(r.resolved_at),
    revokedAt: nstr5(r.revoked_at)
  };
}
let str13, nstr5, nnum4, CollabStore;



    str13 = (v10) => String(v10), nstr5 = (v10) => v10 == null ? null : String(v10), nnum4 = (v10) => v10 == null ? null : Number(v10);
    CollabStore = class {
      db;
      constructor(db3) {
        this.db = db3, initCollabSchema(db3);
      }
      // ── calls ─────────────────────────────────────────────────────────────────
      insertCall(record4) {
        return assertAccountId(record4.accountId), this.db.prepare(`INSERT INTO workbench_collab_calls (
      id, account_id, session_id, turn_id, tool_use_id, kind, role, member_id, member_name,
      model, model_label, provider, channel_id, channel_name, permission, effort, effort_adjusted_from,
      round, topic, prompt, user_prompt, background, acceptance, files_json, worktree_mode,
      child_session_id, child_href, status, queue_position, retry_count, max_retries, next_retry_at,
      duration_ms, usage_json, response_text, worker_result_json, error_json, can_retry,
      needs_user_decision, user_decision, created_at, updated_at, started_at, completed_at,
      task_id, reused_session, resume_fallback_reason
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          record4.id,
          record4.accountId,
          record4.sessionId,
          record4.turnId,
          record4.toolUseId,
          record4.kind,
          record4.role,
          record4.memberId,
          record4.memberName,
          record4.model,
          record4.modelLabel,
          record4.provider,
          record4.channelId,
          record4.channelName,
          record4.permission,
          record4.effort,
          record4.effortAdjustedFrom,
          record4.round,
          record4.topic,
          record4.prompt,
          record4.userPrompt,
          record4.background,
          record4.acceptance,
          JSON.stringify(record4.files),
          record4.worktreeMode,
          record4.childSessionId,
          record4.childHref,
          record4.status,
          record4.queuePosition,
          record4.retryCount,
          record4.maxRetries,
          record4.nextRetryAt,
          record4.durationMs,
          record4.usage ? JSON.stringify(record4.usage) : null,
          record4.responseText,
          record4.workerResult ? JSON.stringify(record4.workerResult) : null,
          record4.error ? JSON.stringify(record4.error) : null,
          record4.canRetry ? 1 : 0,
          record4.needsUserDecision ? 1 : 0,
          record4.userDecision ?? null,
          record4.createdAt,
          record4.updatedAt,
          record4.startedAt,
          record4.completedAt,
          record4.taskId ?? null,
          record4.reusedSession ? 1 : 0,
          record4.resumeFallbackReason ?? null
        ), this.getCall(record4.accountId, record4.id);
      }
      getCall(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_calls WHERE id = ? AND account_id = ?").get(id, accountId);
        return row ? callFromRow(row) : null;
      }
      findCallById(id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_calls WHERE id = ?").get(id);
        return row ? callFromRow(row) : null;
      }
      listCallsOfSession(accountId, sessionId2) {
        return this.db.prepare("SELECT * FROM workbench_collab_calls WHERE account_id = ? AND session_id = ? ORDER BY created_at ASC, rowid ASC").all(accountId, sessionId2).map(callFromRow);
      }
      /** 0.6.1 (D4 / D2): the newest call linked to this child session (its member id and role). */
      latestCallForChild(accountId, childSessionId) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_calls WHERE account_id = ? AND child_session_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1").get(accountId, childSessionId);
        return row ? callFromRow(row) : null;
      }
      /** 0.6.1 (D6, review L1): every role permission a call linked to this child session used. */
      permissionsUsedInChild(accountId, childSessionId) {
        return this.db.prepare("SELECT DISTINCT permission FROM workbench_collab_calls WHERE account_id = ? AND child_session_id = ?").all(accountId, childSessionId).map((r) => str13(r.permission));
      }
      /**
       * 0.6.1 (D4): the newest earlier call of this parent session whose child session a new call of
       * the same member and kind may continue (same task when `taskId` is given), excluding `exceptId`.
       */
      latestReusableCall(accountId, sessionId2, memberId, kinds, taskId, exceptId) {
        if (kinds.length === 0) return null;
        let row = this.db.prepare(`SELECT * FROM workbench_collab_calls WHERE account_id = ? AND session_id = ? AND member_id = ? AND kind IN (${kinds.map(() => "?").join(", ")})
      AND child_session_id IS NOT NULL AND id <> ? ${taskId === null ? "" : "AND task_id = ?"} ORDER BY created_at DESC, rowid DESC LIMIT 1`).get(accountId, sessionId2, memberId, ...kinds, exceptId, ...taskId === null ? [] : [taskId]);
        return row ? callFromRow(row) : null;
      }
      listCallsInStatuses(statuses) {
        return statuses.length === 0 ? [] : this.db.prepare(`SELECT * FROM workbench_collab_calls WHERE status IN (${statuses.map(() => "?").join(", ")}) ORDER BY created_at ASC, rowid ASC`).all(...statuses).map(callFromRow);
      }
      updateCall(accountId, id, patch) {
        let sets = [], values2 = [], map3 = {
          turnId: "turn_id",
          childSessionId: "child_session_id",
          childHref: "child_href",
          status: "status",
          queuePosition: "queue_position",
          retryCount: "retry_count",
          maxRetries: "max_retries",
          nextRetryAt: "next_retry_at",
          durationMs: "duration_ms",
          usage: "usage_json",
          responseText: "response_text",
          workerResult: "worker_result_json",
          error: "error_json",
          canRetry: "can_retry",
          needsUserDecision: "needs_user_decision",
          userDecision: "user_decision",
          startedAt: "started_at",
          completedAt: "completed_at",
          reusedSession: "reused_session",
          resumeFallbackReason: "resume_fallback_reason"
        }, jsonFields = /* @__PURE__ */ new Set(["usage", "workerResult", "error"]), boolFields = /* @__PURE__ */ new Set(["canRetry", "needsUserDecision", "reusedSession"]);
        for (let [k2, col] of Object.entries(map3))
          patch[k2] !== void 0 && (sets.push(`${col} = ?`), jsonFields.has(k2) ? values2.push(patch[k2] === null ? null : JSON.stringify(patch[k2])) : boolFields.has(k2) ? values2.push(patch[k2] ? 1 : 0) : values2.push(patch[k2]));
        return sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_collab_calls SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).run(...values2, id, accountId), this.getCall(accountId, id);
      }
      // ── decision reports ──────────────────────────────────────────────────────
      insertDecisionReport(report) {
        return assertAccountId(report.accountId), this.db.prepare(`INSERT INTO workbench_collab_decisions (
      id, account_id, session_id, turn_id, tool_use_id, title, consult_ids_json,
      status, items_json, markdown, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          report.id,
          report.accountId,
          report.sessionId,
          report.turnId,
          report.toolUseId,
          report.title,
          JSON.stringify(report.consultIds),
          report.status,
          JSON.stringify(report.items),
          report.markdown,
          report.createdAt,
          report.updatedAt
        ), this.getDecisionReport(report.accountId, report.id);
      }
      getDecisionReport(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_decisions WHERE id = ? AND account_id = ?").get(id, accountId);
        return row ? decisionFromRow(row) : null;
      }
      findDecisionReportById(id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_decisions WHERE id = ?").get(id);
        return row ? decisionFromRow(row) : null;
      }
      listDecisionReportsOfSession(accountId, sessionId2) {
        return this.db.prepare("SELECT * FROM workbench_collab_decisions WHERE account_id = ? AND session_id = ? ORDER BY created_at ASC, rowid ASC").all(accountId, sessionId2).map(decisionFromRow);
      }
      updateDecisionReport(accountId, id, patch) {
        let sets = [], values2 = [];
        return patch.title !== void 0 && (sets.push("title = ?"), values2.push(patch.title)), patch.consultIds !== void 0 && (sets.push("consult_ids_json = ?"), values2.push(JSON.stringify(patch.consultIds))), patch.status !== void 0 && (sets.push("status = ?"), values2.push(patch.status)), patch.items !== void 0 && (sets.push("items_json = ?"), values2.push(JSON.stringify(patch.items))), patch.markdown !== void 0 && (sets.push("markdown = ?"), values2.push(patch.markdown)), sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_collab_decisions SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).run(...values2, id, accountId), this.getDecisionReport(accountId, id);
      }
      // ── permission elevation grants ───────────────────────────────────────────
      insertGrant(grant) {
        return assertAccountId(grant.accountId), this.db.prepare(`INSERT INTO workbench_collab_permission_grants (
      id, account_id, session_id, turn_id, tool_use_id, member_id, member_role,
      member_model, member_name, from_permission, to_permission, reason, requested_by,
      auto_approved, status, approval_request_id, created_at, resolved_at, revoked_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          grant.id,
          grant.accountId,
          grant.sessionId,
          grant.turnId,
          grant.toolUseId,
          grant.memberId,
          grant.memberRole,
          grant.memberModel,
          grant.memberName,
          grant.fromPermission,
          grant.toPermission,
          grant.reason,
          grant.requestedBy,
          grant.autoApproved ? 1 : 0,
          grant.status,
          grant.approvalRequestId,
          grant.createdAt,
          grant.resolvedAt,
          grant.revokedAt
        ), this.getGrant(grant.accountId, grant.id);
      }
      getGrant(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_permission_grants WHERE id = ? AND account_id = ?").get(id, accountId);
        return row ? grantFromRow(row) : null;
      }
      findGrantById(id) {
        let row = this.db.prepare("SELECT * FROM workbench_collab_permission_grants WHERE id = ?").get(id);
        return row ? grantFromRow(row) : null;
      }
      listGrantsOfSession(accountId, sessionId2) {
        return this.db.prepare("SELECT * FROM workbench_collab_permission_grants WHERE account_id = ? AND session_id = ? ORDER BY created_at ASC, rowid ASC").all(accountId, sessionId2).map(grantFromRow);
      }
      updateGrant(accountId, id, patch) {
        let sets = [], values2 = [];
        return patch.status !== void 0 && (sets.push("status = ?"), values2.push(patch.status)), patch.approvalRequestId !== void 0 && (sets.push("approval_request_id = ?"), values2.push(patch.approvalRequestId)), patch.resolvedAt !== void 0 && (sets.push("resolved_at = ?"), values2.push(patch.resolvedAt)), patch.revokedAt !== void 0 && (sets.push("revoked_at = ?"), values2.push(patch.revokedAt)), sets.length === 0 ? this.getGrant(accountId, id) : (this.db.prepare(`UPDATE workbench_collab_permission_grants SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).run(...values2, id, accountId), this.getGrant(accountId, id));
      }
    };

export { CollabStore, callFromRow, decisionFromRow, grantFromRow, nnum4, nstr5, parseJson8, str13 };
