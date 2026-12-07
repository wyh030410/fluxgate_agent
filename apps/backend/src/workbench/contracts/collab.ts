// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3, isPlainObject5 } from "./common";
import { WORKBENCH_ERROR_CODES } from "./errors";
import { CATALOG_COLLAB_RUNTIME_CONFIG_CHECK, FALLBACK_COLLAB_DEFAULTS, MODEL_PROVIDERS } from "./models";
import { EFFORT_LEVELS } from "./permissions";

function collabPermissionRank(level) {
  return PERMISSION_RANK[level] ?? 0;
}
function validateCollabMembers(members, opts = {}) {
  let maxCollaborators = opts.maxCollaborators ?? DEFAULT_MAX_COLLABORATORS, maxWorkers = opts.maxWorkers ?? DEFAULT_MAX_WORKERS, issues = [];
  opts.leaderCount !== void 0 && opts.leaderCount !== 1 && issues.push({ field: "leader", reason: "invalid_leader_count", message: "Exactly 1 leader is required." });
  let collaborators = 0, workers = 0, seenIds = /* @__PURE__ */ new Set();
  for (let i = 0; i < members.length; i++) {
    let m = members[i];
    m.role === "collaborator" ? collaborators++ : m.role === "worker" ? workers++ : issues.push({ field: `members[${i}].role`, reason: "invalid_role", message: "Member role must be collaborator or worker." }), (!m.id || seenIds.has(m.id)) && issues.push({ field: `members[${i}].id`, reason: "duplicate_member_id", message: "Each member must have a unique id." }), m.id && seenIds.add(m.id), (typeof m.model != "string" || !m.model.trim()) && issues.push({ field: `members[${i}].model`, reason: "empty_model", message: "Member model is required." }), COLLAB_PERMISSION_LEVELS.includes(m.permission) || issues.push({ field: `members[${i}].permission`, reason: "invalid_permission", message: "Invalid permission level." });
  }
  return collaborators > maxCollaborators && issues.push({ field: "members", reason: "too_many_collaborators", message: `At most ${maxCollaborators} collaborators are allowed.` }), workers > maxWorkers && issues.push({ field: "members", reason: "too_many_workers", message: `At most ${maxWorkers} workers are allowed.` }), opts.discussionRounds !== void 0 && opts.discussionRounds !== null && (!Number.isInteger(opts.discussionRounds) || opts.discussionRounds < 1 || opts.discussionRounds > 10) && issues.push({ field: "discussionRounds", reason: "invalid_discussion_rounds", message: "discussionRounds must be an integer between 1 and 10." }), issues;
}
function resolveCollabDefaultModel(role2, models, preferences, channels) {
  let candidates = preferences && Array.isArray(preferences[role2]) && preferences[role2].length > 0 ? preferences[role2] : FALLBACK_COLLAB_DEFAULTS[role2];
  if (!models || models.length === 0) {
    let first2 = candidates[0];
    return first2 ? { model: first2, channelId: null } : null;
  }
  let availableModels = models.filter((m) => m.available !== !1), channelSort = /* @__PURE__ */ new Map();
  for (let ch2 of channels ?? []) channelSort.set(ch2.id, ch2.sort);
  for (let rawCandidate of candidates) {
    let cand = rawCandidate.trim();
    if (!cand) continue;
    let exact = availableModels.find((m) => m.id === cand);
    if (exact) return { model: exact.id, channelId: exact.channelId ?? null };
    let byBase = availableModels.map((m, idx) => ({ m, idx })).filter(({ m }) => (m.baseModel ?? m.id) === cand);
    if (byBase.length > 0) {
      byBase.sort((a, b) => {
        let ca2 = a.m.channelId && channelSort.has(a.m.channelId) ? channelSort.get(a.m.channelId) : Number.POSITIVE_INFINITY, cb3 = b.m.channelId && channelSort.has(b.m.channelId) ? channelSort.get(b.m.channelId) : Number.POSITIVE_INFINITY;
        if (ca2 !== cb3) return ca2 - cb3;
        let sa2 = typeof a.m.sort == "number" ? a.m.sort : Number.POSITIVE_INFINITY, sb2 = typeof b.m.sort == "number" ? b.m.sort : Number.POSITIVE_INFINITY;
        return sa2 !== sb2 ? sa2 - sb2 : a.idx - b.idx;
      });
      let picked = byBase[0].m;
      return { model: picked.id, channelId: picked.channelId ?? null };
    }
  }
  return null;
}
function buildDefaultCollabMembers(models, preferences, channels) {
  let members = [], collab = resolveCollabDefaultModel("collaborator", models, preferences, channels);
  collab && members.push({
    id: "collaborator-1",
    role: "collaborator",
    model: collab.model,
    channelId: collab.channelId,
    permission: DEFAULT_COLLABORATOR_PERMISSION,
    name: null,
    identity: null
  });
  let worker = resolveCollabDefaultModel("worker", models, preferences, channels);
  return worker && members.push({
    id: "worker-1",
    role: "worker",
    model: worker.model,
    channelId: worker.channelId,
    permission: DEFAULT_WORKER_PERMISSION,
    name: null,
    identity: null
  }), members;
}
function resolveClosestEffort(requested, supportedEfforts) {
  if (!requested) return { effort: null, effortAdjustedFrom: null };
  let supported = supportedEfforts == null ? [...EFFORT_LEVELS] : supportedEfforts.filter((e10) => EFFORT_LEVELS.includes(e10));
  if (supported.length === 0)
    return { effort: null, effortAdjustedFrom: requested };
  if (supported.includes(requested))
    return { effort: requested, effortAdjustedFrom: null };
  let reqIdx = EFFORT_LEVELS.indexOf(requested), best = supported[0], bestDist = Math.abs(EFFORT_LEVELS.indexOf(best) - reqIdx);
  for (let cand of supported) {
    let dist = Math.abs(EFFORT_LEVELS.indexOf(cand) - reqIdx);
    (dist < bestDist || dist === bestDist && EFFORT_LEVELS.indexOf(cand) > EFFORT_LEVELS.indexOf(best)) && (best = cand, bestDist = dist);
  }
  return { effort: best, effortAdjustedFrom: requested };
}
function highestEffortOf(supportedEfforts) {
  let list = supportedEfforts ?? EFFORT_LEVELS, best = null;
  for (let level of EFFORT_LEVELS)
    list.includes(level) && (best = level);
  return best;
}
function escapeMdCell(text9) {
  return text9.replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim();
}
function sortDecisionItems(items) {
  let pending = items.filter((i) => i.status === "pending_user"), rest2 = items.filter((i) => i.status !== "pending_user");
  return [...pending, ...rest2];
}
function formatDecisionLeaderView(value) {
  let trimmed = (value ?? "").trim();
  return !trimmed || trimmed === LEGACY_LEADER_VIEW_PLACEHOLDER ? "\u2014" : trimmed;
}
function renderDecisionReportMarkdown(items, title2) {
  let ordered = sortDecisionItems(items), lines = [];
  title2 && title2.trim() && lines.push(`### ${title2.trim()}`, ""), lines.push("| \u4E8B\u9879 | \u9886\u5BFC\u8005\u89C2\u70B9 | \u534F\u4F5C\u8005\u89C2\u70B9 | \u7ED3\u8BBA | \u7406\u7531 / \u4F9D\u636E | \u72B6\u6001 |"), lines.push("|---|---|---|---|---|---|");
  for (let item of ordered) {
    let statusLabel = DECISION_STATUS_LABELS_ZH[item.status] ?? item.status;
    lines.push(`| ${escapeMdCell(item.topic)} | ${escapeMdCell(formatDecisionLeaderView(item.leaderView))} | ${escapeMdCell(item.collaboratorView)} | ${escapeMdCell(item.conclusion)} | ${escapeMdCell(item.reason)} | ${escapeMdCell(statusLabel)} |`);
  }
  return lines.join(`
`);
}
let COLLAB_ROLES, COLLAB_MEMBER_ROLES, DEFAULT_MAX_COLLABORATORS, DEFAULT_MAX_WORKERS, COLLAB_PERMISSION_LEVELS, PERMISSION_RANK, DEFAULT_COLLABORATOR_PERMISSION, DEFAULT_WORKER_PERMISSION, DEFAULT_AUTO_GRANT_CEILING, DEFAULT_COLLAB_BILLING_FOOTER_ZH, DEFAULT_COLLAB_SCENARIO_TIP_ZH, DEFAULT_COLLAB_SCENARIO_TIP_EN, DEFAULT_COLLAB_ACCOUNT_DEFAULTS, COLLAB_CALL_KINDS, COLLAB_CALL_STATUSES, COLLAB_DECISION_ITEM_STATUSES, COLLAB_DECISION_REPORT_STATUSES, DECISION_STATUS_LABELS_ZH, LEGACY_LEADER_VIEW_PLACEHOLDER, COLLAB_GRANT_STATUSES, str5, nstr, nnum, sid2, COLLAB_MEMBER_CONFIG_CHECK, membersArrayCheck, COLLAB_LEADER_CONFIG_CHECK, COLLAB_LEADER_CONFIG_PATCH_CHECK, COLLAB_ACCOUNT_DEFAULTS_CHECK, COLLAB_ACCOUNT_DEFAULTS_PATCH_CHECK, SESSION_COLLAB_CONFIG_CHECK, SESSION_COLLAB_CONFIG_PATCH_CHECK, errorBodyCheck, collabMemberViewCheck, collabLeaderViewCheck, SESSION_COLLAB_CONFIG_VIEW_CHECK, callUsageCheck, workerResultCheck, COLLAB_CALL_RECORD_CHECK, decisionItemCheck, COLLAB_DECISION_REPORT_CHECK, COLLAB_PERMISSION_GRANT_RECORD_CHECK, roleUsageEntryCheck, COLLAB_SESSION_USAGE_SUMMARY_CHECK, COLLAB_COMMAND_CHECKS, COLLAB_COMMAND_TYPES, COLLAB_EVENT_CHECKS, COLLAB_EVENT_META;




    COLLAB_ROLES = ["leader", "collaborator", "worker"], COLLAB_MEMBER_ROLES = ["collaborator", "worker"], DEFAULT_MAX_COLLABORATORS = 3, DEFAULT_MAX_WORKERS = 10, COLLAB_PERMISSION_LEVELS = ["read_only", "edit_worktree", "edit_and_command", "follow_leader"], PERMISSION_RANK = {
      read_only: 0,
      edit_worktree: 1,
      edit_and_command: 2,
      follow_leader: 3
    };
    DEFAULT_COLLABORATOR_PERMISSION = "read_only", DEFAULT_WORKER_PERMISSION = "edit_worktree", DEFAULT_AUTO_GRANT_CEILING = "edit_worktree", DEFAULT_COLLAB_BILLING_FOOTER_ZH = "\u5DE5\u4F5C\u53F0\u76EE\u524D\u53EA\u6309\u8D26\u6237\u4F59\u989D\u8BA1\u8D39\uFF0C\u4E0D\u6263\u8BA2\u9605\u989D\u5EA6", DEFAULT_COLLAB_SCENARIO_TIP_ZH = [
      "\u9002\u5408\u5927\u578B\u3001\u590D\u6742\u7684\u4EFB\u52A1\uFF1A\u8DE8\u591A\u4E2A\u6A21\u5757\u7684\u529F\u80FD\u3001\u67B6\u6784\u8BBE\u8BA1\u3001\u91CD\u6784\uFF0C\u6216\u9700\u8981\u72EC\u7ACB\u590D\u6838\u7684\u6539\u52A8\u2014\u2014\u591A\u4E2A\u6A21\u578B\u5206\u5934\u8BA8\u8BBA\u3001\u5E76\u884C\u5E72\u6D3B\uFF0C\u80FD\u5C11\u9057\u6F0F\u3001\u63D0\u8D28\u91CF\u3002",
      "\u7B80\u5355\u6216\u666E\u901A\u7684\u5C0F\u4EFB\u52A1\u4E0D\u5EFA\u8BAE\u5F00\u542F\uFF1A\u4F1A\u989D\u5916\u8C03\u7528\u591A\u4E2A\u6A21\u578B\uFF0C\u82B1\u8D39\u66F4\u9AD8\u3001\u7B49\u5F85\u66F4\u4E45\uFF0C\u8BA8\u8BBA\u548C\u6D3E\u6D3B\u672C\u8EAB\u4E5F\u6709\u6C9F\u901A\u6210\u672C\uFF0C\u5F80\u5F80\u4E0D\u5982\u5355\u4E2A\u6A21\u578B\u76F4\u63A5\u5B8C\u6210\u3002"
    ].join(`
`), DEFAULT_COLLAB_SCENARIO_TIP_EN = [
      "Best for large, complex tasks: multi-module features, architecture design, refactors, or changes needing independent review \u2014 multiple models discuss and work in parallel for higher quality and fewer blind spots.",
      "Not recommended for simple or routine tasks: calling multiple models costs more and takes longer, and coordination overhead often makes a single model faster and better."
    ].join(`
`), DEFAULT_COLLAB_ACCOUNT_DEFAULTS = {
      enabled: !1,
      members: [],
      autoGrantCeiling: DEFAULT_AUTO_GRANT_CEILING,
      discussionRounds: null,
      customized: !1,
      dismissedRecommendations: []
    };
    COLLAB_CALL_KINDS = ["consult", "dispatch", "review"], COLLAB_CALL_STATUSES = ["queued", "waiting_confirm", "running", "retrying", "completed", "failed", "cancelled", "timed_out"], COLLAB_DECISION_ITEM_STATUSES = [
      "pending_user",
      "agreed",
      "adopted_collaborator",
      "verified",
      "rejected"
    ], COLLAB_DECISION_REPORT_STATUSES = ["reported", "missing_report", "user_decided"], DECISION_STATUS_LABELS_ZH = {
      pending_user: "\u5F85\u4F60\u62CD\u677F",
      agreed: "\u4E00\u81F4",
      adopted_collaborator: "\u91C7\u7EB3\u534F\u4F5C\u8005",
      verified: "\u5DF2\u6838\u5B9E",
      rejected: "\u4E0D\u91C7\u7EB3"
    };
    LEGACY_LEADER_VIEW_PLACEHOLDER = "\u8D1F\u8D23\u4EBA\u65B9\u6848";
    COLLAB_GRANT_STATUSES = ["pending_approval", "active", "denied", "revoked", "superseded"], str5 = c3.string(), nstr = c3.nullable(c3.string()), nnum = c3.nullable(c3.number()), sid2 = c3.uuid(), COLLAB_MEMBER_CONFIG_CHECK = c3.object({
      id: c3.string({ min: 1, max: 100 }),
      role: c3.oneOf(COLLAB_MEMBER_ROLES),
      model: c3.string({ min: 1, max: 200 }),
      channelId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      permission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      name: c3.optional(c3.nullable(c3.string({ max: 100 }))),
      identity: c3.optional(c3.nullable(c3.string({ max: 2e3 })))
    }), membersArrayCheck = (value, path107) => {
      let arrErr = c3.array(COLLAB_MEMBER_CONFIG_CHECK, { max: 200 })(value, path107);
      if (arrErr) return arrErr;
      let issues = validateCollabMembers(value, { maxCollaborators: 100, maxWorkers: 100 });
      return issues.length > 0 ? `${path107}: ${issues[0].message}` : null;
    }, COLLAB_LEADER_CONFIG_CHECK = c3.object({
      model: c3.nullable(c3.string({ min: 1, max: 200 })),
      channelId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      effort: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
      name: c3.optional(c3.nullable(c3.string({ max: 100 }))),
      identity: c3.optional(c3.nullable(c3.string({ max: 2e3 })))
    }), COLLAB_LEADER_CONFIG_PATCH_CHECK = c3.object({
      model: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      channelId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))),
      name: c3.optional(c3.nullable(c3.string({ max: 100 }))),
      identity: c3.optional(c3.nullable(c3.string({ max: 2e3 })))
    }), COLLAB_ACCOUNT_DEFAULTS_CHECK = c3.object({
      enabled: c3.boolean(),
      members: membersArrayCheck,
      autoGrantCeiling: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      discussionRounds: c3.optional(c3.nullable(c3.number({ int: !0, min: 1, max: 10 }))),
      customized: c3.optional(c3.boolean()),
      dismissedRecommendations: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 50 }))
    }), COLLAB_ACCOUNT_DEFAULTS_PATCH_CHECK = (value, path107) => isPlainObject5(value) ? c3.object({
      enabled: c3.optional(c3.boolean()),
      members: c3.optional(membersArrayCheck),
      autoGrantCeiling: c3.optional(c3.oneOf(COLLAB_PERMISSION_LEVELS)),
      discussionRounds: c3.optional(c3.nullable(c3.number({ int: !0, min: 1, max: 10 }))),
      customized: c3.optional(c3.boolean()),
      dismissedRecommendations: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 50 }))
    })(value, path107) : `${path107}: expected object`, SESSION_COLLAB_CONFIG_CHECK = c3.object({
      enabled: c3.boolean(),
      leader: c3.optional(COLLAB_LEADER_CONFIG_CHECK),
      members: membersArrayCheck,
      autoGrantCeiling: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      discussionRounds: c3.optional(c3.nullable(c3.number({ int: !0, min: 1, max: 10 })))
    }), SESSION_COLLAB_CONFIG_PATCH_CHECK = (value, path107) => isPlainObject5(value) ? c3.object({
      enabled: c3.optional(c3.boolean()),
      leader: c3.optional(COLLAB_LEADER_CONFIG_PATCH_CHECK),
      members: c3.optional(membersArrayCheck),
      autoGrantCeiling: c3.optional(c3.oneOf(COLLAB_PERMISSION_LEVELS)),
      discussionRounds: c3.optional(c3.nullable(c3.number({ int: !0, min: 1, max: 10 })))
    })(value, path107) : `${path107}: expected object`, errorBodyCheck = c3.object({
      code: c3.oneOf(WORKBENCH_ERROR_CODES),
      message: str5,
      detail: nstr,
      retryable: c3.boolean(),
      hint: nstr,
      fields: c3.optional(c3.array(c3.object({ field: str5, reason: str5 }), { max: 100 }))
    }), collabMemberViewCheck = c3.object({
      id: c3.string({ min: 1, max: 100 }),
      role: c3.oneOf(COLLAB_MEMBER_ROLES),
      model: c3.string({ min: 1, max: 200 }),
      channelId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      permission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      name: c3.optional(c3.nullable(c3.string({ max: 100 }))),
      identity: c3.optional(c3.nullable(c3.string({ max: 2e3 }))),
      label: str5,
      baseModel: str5,
      provider: c3.oneOf(MODEL_PROVIDERS),
      channelName: nstr,
      priceLabel: nstr,
      icon: nstr,
      efforts: c3.array(c3.oneOf(EFFORT_LEVELS)),
      available: c3.boolean(),
      unavailableReason: nstr,
      effectivePermission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      elevatedFrom: c3.nullable(c3.oneOf(COLLAB_PERMISSION_LEVELS)),
      activeGrantId: c3.nullable(sid2)
    }), collabLeaderViewCheck = c3.object({
      model: nstr,
      label: str5,
      baseModel: nstr,
      provider: c3.oneOf(MODEL_PROVIDERS),
      channelId: nstr,
      channelName: nstr,
      priceLabel: nstr,
      icon: nstr,
      effort: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
      efforts: c3.array(c3.oneOf(EFFORT_LEVELS)),
      available: c3.boolean(),
      unavailableReason: nstr,
      name: nstr,
      identity: nstr
    }), SESSION_COLLAB_CONFIG_VIEW_CHECK = c3.object({
      sessionId: sid2,
      enabled: c3.boolean(),
      leader: collabLeaderViewCheck,
      members: c3.array(collabMemberViewCheck, { max: 200 }),
      autoGrantCeiling: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      discussionRounds: c3.number({ int: !0, min: 1, max: 10 }),
      hasUnavailableModels: c3.boolean(),
      recommendedCollaborator: c3.nullable(c3.object({
        modelId: c3.string({ min: 1, max: 200 }),
        label: str5,
        provider: c3.oneOf(MODEL_PROVIDERS)
      })),
      billingFooterText: str5,
      runtimeConfig: CATALOG_COLLAB_RUNTIME_CONFIG_CHECK
    }), callUsageCheck = c3.object({
      inputTokens: c3.number({ min: 0 }),
      outputTokens: c3.number({ min: 0 }),
      cacheReadTokens: c3.number({ min: 0 }),
      cacheWriteTokens: c3.number({ min: 0 }),
      totalTokens: c3.number({ min: 0 }),
      costUsd: nnum
    }), workerResultCheck = c3.object({
      summary: str5,
      worktreePath: nstr,
      branch: nstr,
      changedFiles: c3.array(c3.object({
        path: str5,
        status: str5,
        additions: c3.nullable(c3.number({ int: !0, min: 0 })),
        deletions: c3.nullable(c3.number({ int: !0, min: 0 }))
      })),
      testSummary: nstr,
      reviewFindings: c3.optional(c3.array(c3.object({
        severity: c3.literal("must_fix", "suggestion"),
        title: str5,
        detail: str5,
        file: c3.optional(nstr)
      }))),
      reviewPassed: c3.optional(c3.nullable(c3.boolean()))
    }), COLLAB_CALL_RECORD_CHECK = c3.object({
      id: sid2,
      accountId: c3.account(),
      sessionId: sid2,
      turnId: c3.nullable(sid2),
      toolUseId: nstr,
      kind: c3.oneOf(COLLAB_CALL_KINDS),
      role: c3.oneOf(COLLAB_MEMBER_ROLES),
      memberId: c3.string({ min: 1, max: 100 }),
      memberName: nstr,
      model: c3.string({ min: 1, max: 200 }),
      modelLabel: nstr,
      provider: c3.oneOf(MODEL_PROVIDERS),
      channelId: nstr,
      channelName: nstr,
      permission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      effort: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
      effortAdjustedFrom: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
      round: c3.number({ int: !0, min: 1 }),
      topic: nstr,
      prompt: str5,
      userPrompt: nstr,
      background: nstr,
      acceptance: nstr,
      files: c3.array(str5),
      worktreeMode: c3.literal("auto", "project_dir"),
      childSessionId: c3.nullable(sid2),
      childHref: nstr,
      status: c3.oneOf(COLLAB_CALL_STATUSES),
      queuePosition: c3.nullable(c3.number({ int: !0, min: 1 })),
      retryCount: c3.number({ int: !0, min: 0 }),
      maxRetries: c3.number({ int: !0, min: 0 }),
      nextRetryAt: c3.nullable(c3.iso()),
      durationMs: nnum,
      usage: c3.nullable(callUsageCheck),
      responseText: nstr,
      workerResult: c3.nullable(workerResultCheck),
      error: c3.nullable(errorBodyCheck),
      canRetry: c3.boolean(),
      needsUserDecision: c3.optional(c3.boolean()),
      userDecision: c3.optional(c3.nullable(c3.literal("accept_anyway", "continue_fix", "stop"))),
      taskId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      reusedSession: c3.optional(c3.boolean()),
      resumeFallbackReason: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
      awaitingApproval: c3.optional(c3.nullable(c3.object({
        count: c3.number({ int: !0, min: 1 }),
        toolName: c3.string({ min: 1, max: 200 }),
        risk: c3.nullable(c3.literal("dangerous", "outside_workspace")),
        since: c3.iso()
      }))),
      createdAt: c3.iso(),
      updatedAt: c3.iso(),
      startedAt: c3.nullable(c3.iso()),
      completedAt: c3.nullable(c3.iso())
    }), decisionItemCheck = c3.object({
      id: c3.string({ min: 1, max: 100 }),
      topic: c3.string({ min: 1, max: 2e3 }),
      leaderView: c3.string({ max: 1e4 }),
      collaboratorView: c3.string({ max: 1e4 }),
      conclusion: c3.string({ max: 1e4 }),
      reason: c3.string({ max: 1e4 }),
      status: c3.oneOf(COLLAB_DECISION_ITEM_STATUSES),
      optionALabel: c3.optional(nstr),
      optionBLabel: c3.optional(nstr),
      userChoice: c3.optional(c3.nullable(c3.object({
        choice: c3.literal("A", "B", "custom"),
        customText: nstr,
        decidedAt: c3.iso(),
        messageId: c3.nullable(sid2)
      })))
    }), COLLAB_DECISION_REPORT_CHECK = c3.object({
      id: sid2,
      accountId: c3.account(),
      sessionId: sid2,
      turnId: c3.nullable(sid2),
      toolUseId: nstr,
      title: nstr,
      consultIds: c3.array(sid2),
      status: c3.oneOf(COLLAB_DECISION_REPORT_STATUSES),
      items: c3.array(decisionItemCheck, { max: 100 }),
      markdown: str5,
      createdAt: c3.iso(),
      updatedAt: c3.iso()
    }), COLLAB_PERMISSION_GRANT_RECORD_CHECK = c3.object({
      id: sid2,
      accountId: c3.account(),
      sessionId: sid2,
      turnId: c3.nullable(sid2),
      toolUseId: nstr,
      memberId: c3.string({ min: 1, max: 100 }),
      memberRole: c3.oneOf(COLLAB_MEMBER_ROLES),
      memberModel: c3.string({ min: 1, max: 200 }),
      memberName: nstr,
      fromPermission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      toPermission: c3.oneOf(COLLAB_PERMISSION_LEVELS),
      reason: str5,
      requestedBy: c3.literal("user", "leader"),
      autoApproved: c3.boolean(),
      status: c3.oneOf(COLLAB_GRANT_STATUSES),
      approvalRequestId: c3.nullable(sid2),
      createdAt: c3.iso(),
      resolvedAt: c3.nullable(c3.iso()),
      revokedAt: c3.nullable(c3.iso())
    }), roleUsageEntryCheck = c3.object({
      role: c3.oneOf(COLLAB_ROLES),
      memberId: c3.string({ min: 1, max: 100 }),
      memberName: nstr,
      model: nstr,
      modelLabel: nstr,
      provider: c3.oneOf(MODEL_PROVIDERS),
      channelId: nstr,
      channelName: nstr,
      callCount: c3.number({ int: !0, min: 0 }),
      inputTokens: c3.number({ min: 0 }),
      outputTokens: c3.number({ min: 0 }),
      cacheReadTokens: c3.number({ min: 0 }),
      cacheWriteTokens: c3.number({ min: 0 }),
      totalTokens: c3.number({ min: 0 }),
      costUsd: nnum,
      durationMs: c3.number({ min: 0 })
    }), COLLAB_SESSION_USAGE_SUMMARY_CHECK = c3.object({
      sessionId: sid2,
      byRole: c3.array(roleUsageEntryCheck),
      totals: c3.object({
        inputTokens: c3.number({ min: 0 }),
        outputTokens: c3.number({ min: 0 }),
        cacheReadTokens: c3.number({ min: 0 }),
        cacheWriteTokens: c3.number({ min: 0 }),
        totalTokens: c3.number({ min: 0 }),
        costUsd: nnum
      }),
      updatedAt: c3.iso()
    }), COLLAB_COMMAND_CHECKS = {
      "session.set_collab_config": c3.object({
        sessionId: sid2,
        config: SESSION_COLLAB_CONFIG_PATCH_CHECK,
        updateDefaults: c3.optional(c3.boolean())
      }),
      "collab.defaults.set": c3.object({
        defaults: COLLAB_ACCOUNT_DEFAULTS_PATCH_CHECK
      }),
      "collab.defaults.reset": c3.object({}),
      "collab.recommendation.respond": c3.object({
        targetSessionId: c3.optional(sid2),
        modelId: c3.string({ min: 1, max: 200 }),
        action: c3.literal("apply", "dismiss")
      }),
      "collab.permission.respond": c3.object({
        sessionId: sid2,
        grantId: sid2,
        decision: c3.literal("allow", "deny")
      }),
      "collab.permission.revoke": c3.object({
        sessionId: sid2,
        grantId: sid2
      }),
      "collab.decision.choose": c3.object({
        sessionId: sid2,
        reportId: sid2,
        itemId: c3.string({ min: 1, max: 100 }),
        choice: c3.literal("A", "B", "custom"),
        customText: c3.optional(c3.string({ max: 5e3 }))
      }),
      "collab.call.retry": c3.object({ sessionId: sid2, callId: sid2 }),
      "collab.call.cancel": c3.object({ sessionId: sid2, callId: sid2 }),
      "collab.call.confirm": c3.object({ sessionId: sid2, callId: sid2, decision: c3.literal("allow", "deny") }),
      "collab.review.decide": c3.object({
        sessionId: sid2,
        callId: sid2,
        decision: c3.literal("accept_anyway", "continue_fix", "stop")
      })
    }, COLLAB_COMMAND_TYPES = Object.keys(COLLAB_COMMAND_CHECKS), COLLAB_EVENT_CHECKS = {
      "collab.config.updated": c3.object({ config: SESSION_COLLAB_CONFIG_VIEW_CHECK }),
      "collab.call.updated": c3.object({ call: COLLAB_CALL_RECORD_CHECK }),
      "collab.decisions.updated": c3.object({ report: COLLAB_DECISION_REPORT_CHECK }),
      "collab.permission.updated": c3.object({ grant: COLLAB_PERMISSION_GRANT_RECORD_CHECK }),
      "collab.usage.updated": c3.object({ usage: COLLAB_SESSION_USAGE_SUMMARY_CHECK })
    }, COLLAB_EVENT_META = {
      "collab.config.updated": { durable: !0, fromRunner: !1 },
      "collab.call.updated": { durable: !0, fromRunner: !1 },
      "collab.decisions.updated": { durable: !0, fromRunner: !1 },
      "collab.permission.updated": { durable: !0, fromRunner: !1 },
      "collab.usage.updated": { durable: !0, fromRunner: !1 }
    };

export { COLLAB_ACCOUNT_DEFAULTS_CHECK, COLLAB_ACCOUNT_DEFAULTS_PATCH_CHECK, COLLAB_CALL_KINDS, COLLAB_CALL_RECORD_CHECK, COLLAB_CALL_STATUSES, COLLAB_COMMAND_CHECKS, COLLAB_COMMAND_TYPES, COLLAB_DECISION_ITEM_STATUSES, COLLAB_DECISION_REPORT_CHECK, COLLAB_DECISION_REPORT_STATUSES, COLLAB_EVENT_CHECKS, COLLAB_EVENT_META, COLLAB_GRANT_STATUSES, COLLAB_LEADER_CONFIG_CHECK, COLLAB_LEADER_CONFIG_PATCH_CHECK, COLLAB_MEMBER_CONFIG_CHECK, COLLAB_MEMBER_ROLES, COLLAB_PERMISSION_GRANT_RECORD_CHECK, COLLAB_PERMISSION_LEVELS, COLLAB_ROLES, COLLAB_SESSION_USAGE_SUMMARY_CHECK, DECISION_STATUS_LABELS_ZH, DEFAULT_AUTO_GRANT_CEILING, DEFAULT_COLLABORATOR_PERMISSION, DEFAULT_COLLAB_ACCOUNT_DEFAULTS, DEFAULT_COLLAB_BILLING_FOOTER_ZH, DEFAULT_COLLAB_SCENARIO_TIP_EN, DEFAULT_COLLAB_SCENARIO_TIP_ZH, DEFAULT_MAX_COLLABORATORS, DEFAULT_MAX_WORKERS, DEFAULT_WORKER_PERMISSION, LEGACY_LEADER_VIEW_PLACEHOLDER, PERMISSION_RANK, SESSION_COLLAB_CONFIG_CHECK, SESSION_COLLAB_CONFIG_PATCH_CHECK, SESSION_COLLAB_CONFIG_VIEW_CHECK, buildDefaultCollabMembers, callUsageCheck, collabLeaderViewCheck, collabMemberViewCheck, collabPermissionRank, decisionItemCheck, errorBodyCheck, escapeMdCell, formatDecisionLeaderView, highestEffortOf, membersArrayCheck, nnum, nstr, renderDecisionReportMarkdown, resolveClosestEffort, resolveCollabDefaultModel, roleUsageEntryCheck, sid2, sortDecisionItems, str5, validateCollabMembers, workerResultCheck };
