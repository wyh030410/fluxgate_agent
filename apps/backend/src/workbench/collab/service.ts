// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildCollabRoster, collabMemberIdentity, renderCollabRoster } from "./roster";
import { COLLAB_DECISION_ITEM_STATUSES, COLLAB_PERMISSION_LEVELS, DEFAULT_AUTO_GRANT_CEILING, DEFAULT_COLLABORATOR_PERMISSION, DEFAULT_COLLAB_ACCOUNT_DEFAULTS, DEFAULT_COLLAB_BILLING_FOOTER_ZH, buildDefaultCollabMembers, collabPermissionRank, highestEffortOf, renderDecisionReportMarkdown, resolveClosestEffort, resolveCollabDefaultModel, sortDecisionItems, validateCollabMembers } from "../contracts/collab";
import { newUuid, nowIso } from "../contracts/common";
import { makeErrorBody } from "../contracts/errors";
import { DEFAULT_COLLAB_RUNTIME_CONFIG, FALLBACK_COLLAB_DEFAULTS, clampMaxParallelWorkers, modelProviderOf } from "../contracts/models";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { WorkbenchError, toErrorBody } from "../errors";
import { sessionHref, stableUuid } from "../orchestrator/types";
import { strictestToolPolicy, toolPolicyForPermission } from "../tool-policy";
import { GIT_NO_EXTERNAL_DIFF, GitClient } from "../worktree/git";

import fs78 from "node:fs";
import path95 from "node:path";
function fallbackReasonOf(call, info2) {
  return info2.resumeFallbackReason ?? (info2.reusedSession ? null : call.resumeFallbackReason ?? null);
}
function collabToolPolicy(level) {
  return toolPolicyForPermission(level);
}
function buildCallResultMessage(call, requested) {
  let who = `${call.role === "collaborator" ? "\u534F\u4F5C\u8005" : "\u5DE5\u4F5C\u8005"} ${call.memberId}\uFF08${call.modelLabel || call.model}\uFF09`, what = call.topic ? `\u300C${summarizeText(call.topic, 60)}\u300D` : "", verb = call.status === "completed" ? "\u5DF2\u5B8C\u6210" : call.status === "cancelled" ? "\u5DF2\u53D6\u6D88" : call.status === "timed_out" ? "\u5DF2\u8D85\u65F6" : "\u5931\u8D25", kindText = call.kind === "review" ? "\u5BA1\u6838\u4EFB\u52A1" : "\u4EFB\u52A1", result2 = call.workerResult, mustFix = result2?.reviewFindings ? result2.reviewFindings.filter((f) => f.severity === "must_fix").length : null, payload = {
    type: "collab_call_result",
    callId: call.id,
    taskId: call.taskId ?? call.id,
    kind: call.kind,
    status: call.status,
    title: call.topic,
    member: { id: call.memberId, role: call.role, name: call.memberName },
    requested: requested ?? { member: null, model: null, effort: null },
    actual: { model: call.model, modelLabel: call.modelLabel, provider: call.provider, channelName: call.channelName, effort: call.effort, effortAdjustedFrom: call.effortAdjustedFrom },
    changedFiles: (result2?.changedFiles ?? []).map((f) => ({ path: f.path, status: f.status, additions: f.additions, deletions: f.deletions })),
    testSummary: result2?.testSummary ?? null,
    summary: result2?.summary ?? (call.responseText ? summarizeText(call.responseText) : null),
    worktreePath: result2?.worktreePath ?? null,
    branch: result2?.branch ?? null,
    ...call.kind === "review" ? { reviewPassed: result2?.reviewPassed ?? null, mustFixCount: mustFix } : {},
    needsUserDecision: call.needsUserDecision === !0,
    error: call.error ? { code: call.error.code, message: call.error.message } : null,
    durationMs: call.durationMs
  }, next = call.status === "completed" ? "Inspect the diff and test results before integrating; send rework back to the same worker with this taskId." : "Tell the user what happened and decide whether to retry, reassign or continue yourself.", fence = "```";
  return `[\u534F\u4F5C\u4EFB\u52A1\u7ED3\u679C] ${who}\u7684${kindText}${what}${verb}\u3002
${fence}json
${JSON.stringify(payload, null, 2)}
${fence}
${next}`;
}
function summarizeText(text9, maxLen = 160) {
  let clean3 = text9.replace(/\s+/g, " ").trim();
  return clean3.length <= maxLen ? clean3 : `${clean3.slice(0, maxLen - 1)}\u2026`;
}
function defaultConclusionForStatus(status2) {
  switch (status2) {
    case "agreed":
      return "\u4E00\u81F4\u91C7\u7528";
    case "adopted_collaborator":
      return "\u91C7\u7EB3\u534F\u4F5C\u8005\u65B9\u6848";
    case "rejected":
      return "\u4E0D\u91C7\u7EB3\u534F\u4F5C\u8005\u5EFA\u8BAE";
    case "verified":
      return "\u5DF2\u67E5\u4EE3\u7801/\u6570\u636E\u6838\u5B9E";
    case "pending_user":
      return "\u5F85\u7528\u6237\u62CD\u677F";
  }
}
function roundUsd(n) {
  return Math.round(n * 1e6) / 1e6;
}
function sleep3(ms2) {
  return new Promise((resolve10) => setTimeout(resolve10, Math.max(1, ms2)));
}
function buildIsolatedCollaboratorPrompt(input2) {
  return [
    "# User Original Requirement",
    input2.originalUserPrompt.trim() || "(No direct user message recorded)",
    "",
    "# Objective Background Facts",
    input2.background?.trim() || "(None provided)",
    "",
    `# Question for Independent Assessment (Round ${input2.round}${input2.topic ? ` \xB7 ${input2.topic}` : ""})`,
    input2.question.trim(),
    "",
    "Provide your independent analysis, concrete proposal, trade-offs, and any risks or code facts that should be verified. Do not assume a pre-decided approach."
  ].join(`
`);
}
function buildWorkerPrompt(input2) {
  let parts = [
    `# ${input2.isReview ? `Code Review Task (Round ${input2.reviewRound ?? 1})` : "Implementation Task"}: ${input2.title}`,
    "",
    "## Task Specification",
    input2.task
  ];
  return input2.files && input2.files.length > 0 && parts.push("", "## Target Files / Scope", ...input2.files.map((f) => `- \`${f}\``)), input2.acceptance && input2.acceptance.trim() && parts.push("", "## Acceptance Criteria", input2.acceptance.trim()), input2.isReview && parts.push(
    "",
    "## Review Output Format",
    "Separate your findings clearly into:",
    "- `must_fix`: concrete bugs, contract mismatches, or failing tests (blocking)",
    "- `suggestion`: optional style or non-blocking improvements"
  ), parts.join(`
`);
}
async function childChangedFiles(git2, worktreeMode, worktreePath, cwd) {
  return worktreePath ? collectWorktreeChangedFiles(worktreePath, git2) : worktreeMode === "auto" ? collectWorktreeChangedFiles(cwd, git2) : [];
}
async function collectWorktreeChangedFiles(cwd, git2 = new GitClient()) {
  try {
    if (!fs78.existsSync(cwd)) return [];
    let out2 = (await git2.run(["diff", "--numstat", ...GIT_NO_EXTERNAL_DIFF, "HEAD"], { cwd, timeoutMs: 5e3 })).stdout.trim(), untrackedOut = (await git2.run(["ls-files", "--others", "--exclude-standard"], { cwd, timeoutMs: 5e3 })).stdout.trim(), files = [];
    if (out2)
      for (let line of out2.split(/\r?\n/)) {
        let parts = line.split("	");
        if (parts.length < 3) continue;
        let add2 = Number.parseInt(parts[0], 10), del = Number.parseInt(parts[1], 10), filePath = parts.slice(2).join("	").trim();
        filePath && files.push({
          path: filePath,
          status: "modified",
          additions: Number.isFinite(add2) ? add2 : null,
          deletions: Number.isFinite(del) ? del : null
        });
      }
    if (untrackedOut)
      for (let rel of untrackedOut.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) {
        if (files.some((f) => f.path === rel)) continue;
        let lineCount = null;
        try {
          let content = fs78.readFileSync(path95.join(cwd, rel), "utf8");
          lineCount = content ? content.split(/\r?\n/).length : 0;
        } catch {
        }
        files.push({ path: rel, status: "added", additions: lineCount, deletions: 0 });
      }
    return files;
  } catch {
    return [];
  }
}
function extractTestSummary(responseText) {
  let match2 = responseText.match(/(?:测试|验证|Tests?|Verification)[:：]\s*([^\r\n]+)/i);
  return match2 && match2[1] ? match2[1].trim().slice(0, 300) : null;
}
function parseReviewFindingsList(responseText) {
  let findings = [], jsonMatch = responseText.match(/\{[\s\S]*"must_fix"[\s\S]*\}/);
  if (jsonMatch)
    try {
      let parsed = JSON.parse(jsonMatch[0]);
      for (let item of parsed.must_fix ?? [])
        typeof item == "string" ? findings.push({ severity: "must_fix", title: item, detail: item }) : item && typeof item == "object" && findings.push({ severity: "must_fix", title: item.title || "\u5FC5\u6539\u95EE\u9898", detail: item.detail || item.title || "", file: item.file ?? null });
      for (let item of parsed.suggestion ?? parsed.suggestions ?? [])
        typeof item == "string" ? findings.push({ severity: "suggestion", title: item, detail: item }) : item && typeof item == "object" && findings.push({ severity: "suggestion", title: item.title || "\u5EFA\u8BAE\u4F18\u5316", detail: item.detail || item.title || "", file: item.file ?? null });
      return findings;
    } catch {
    }
  for (let line of responseText.split(/\r?\n/)) {
    let mustFix = line.match(/\[must_fix\]\s*(.+)/i) ?? line.match(/^[-*]?\s*must_fix\s*[:：]\s*(?!0\b|none\b|无\b)(.+)/i);
    if (mustFix && mustFix[1]) {
      let text9 = mustFix[1].trim();
      findings.push({ severity: "must_fix", title: text9.slice(0, 120), detail: text9 });
      continue;
    }
    let suggestion = line.match(/\[suggestion\]\s*(.+)/i) ?? line.match(/^[-*]?\s*suggestion\s*[:：]\s*(?!0\b|none\b|无\b)(.+)/i);
    if (suggestion && suggestion[1]) {
      let text9 = suggestion[1].trim();
      findings.push({ severity: "suggestion", title: text9.slice(0, 120), detail: text9 });
    }
  }
  return findings;
}
let TRANSIENT_ERROR_CODES, NON_RETRYABLE_ERROR_CODES, CollabService;










    TRANSIENT_ERROR_CODES = /* @__PURE__ */ new Set([
      "RATE_LIMITED",
      "UPSTREAM_OVERLOADED",
      "UPSTREAM_ERROR",
      "NETWORK_ERROR"
    ]), NON_RETRYABLE_ERROR_CODES = /* @__PURE__ */ new Set([
      "INSUFFICIENT_BALANCE",
      "AUTH_INVALID",
      "AUTH_REQUIRED",
      "MODEL_NOT_AVAILABLE",
      "GATEWAY_FORBIDDEN"
    ]), CollabService = class {
      store;
      workbenchStore;
      deps;
      retryBackoffUnitMs;
      logger;
      pendingGrantWaiters = /* @__PURE__ */ new Map();
      pendingConfirmWaiters = /* @__PURE__ */ new Map();
      turnCallCounts = /* @__PURE__ */ new Map();
      runningDispatches = /* @__PURE__ */ new Map();
      queuedDispatches = /* @__PURE__ */ new Map();
      callCompletionPromises = /* @__PURE__ */ new Map();
      callCompletionResolvers = /* @__PURE__ */ new Map();
      discussionBySession = /* @__PURE__ */ new Map();
      catalogCache = /* @__PURE__ */ new Map();
      /** 0.6.1 (D6): tool policy each child's running engine was started with (set at engine start). */
      appliedChildPolicies = /* @__PURE__ */ new Map();
      /** 0.6.1 (D4): child sessions a running call is using right now (never continued by a second call at the same time). */
      childrenInUse = /* @__PURE__ */ new Map();
      /** 0.6.1 (review L1): role permission of the call running in a child right now (set before its prompt is sent). */
      runningChildPermissions = /* @__PURE__ */ new Map();
      /** 0.6.2 (C2): one-shot `[协作配置已更新]` note per leader (`account:session`), prepended to its next message. */
      leaderNotes = /* @__PURE__ */ new Map();
      rosterListeners = /* @__PURE__ */ new Set();
      /** 0.6.2 (C3): dispatch / review calls nobody waits for: their outcome is delivered to the leader. */
      resultDeliveries = /* @__PURE__ */ new Set();
      /** 0.6.2 (C3): what the leader asked for (member / model / effort) per call, for the delivered result. */
      requestedByCall = /* @__PURE__ */ new Map();
      /** 0.6.2 (follow-up 2): role description per pending child `session.create` command id. */
      childRoles = /* @__PURE__ */ new Map();
      constructor(deps) {
        this.store = deps.store, this.workbenchStore = deps.workbenchStore, this.deps = deps, this.retryBackoffUnitMs = deps.retryBackoffUnitMs ?? 1e3, this.logger = deps.logger ?? console;
      }
      gitClient = null;
      git() {
        return this.gitClient ??= this.deps.git ?? new GitClient();
      }
      /** Crash recovery: the changed files of a dispatch / review whose child finished while the host was down. */
      async fillRecoveredChangedFiles(call, worktreePath, cwd) {
        try {
          let changedFiles = await childChangedFiles(this.git(), call.worktreeMode, worktreePath, cwd);
          if (changedFiles.length === 0) return;
          let current = this.store.getCall(call.accountId, call.id);
          if (!current || current.status !== "completed" || !current.workerResult || current.workerResult.changedFiles.length > 0) return;
          let updated = { ...current, workerResult: { ...current.workerResult, changedFiles }, updatedAt: nowIso() };
          this.saveCall(updated), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call: updated });
        } catch (err) {
          this.logger.warn("[collab] changed files of a recovered call", err);
        }
      }
      /**
       * 0.6.1 (D6, review L1): tool policy of a collaboration child session, read by SessionService at
       * every engine start (CollabServiceHook.childToolPolicy). While a call runs in the child: that
       * very call's role permission (not whichever call was created last - a retry or a queued call may
       * be older). Otherwise (the user writes in the child, an engine restarts between calls): the
       * strictest level any call used in it. null = not a collaboration child, or no restriction.
       * Every answer is remembered as the policy the engine started with (childToolPolicyStale).
       */
      childToolPolicy(accountId, sessionId2) {
        let running = this.runningChildPermissions.get(sessionId2), policy = running !== void 0 ? collabToolPolicy(running) : strictestToolPolicy(this.store.permissionsUsedInChild(accountId, sessionId2).map(collabToolPolicy));
        return this.appliedChildPolicies.set(sessionId2, policy), policy;
      }
      /** 0.6.1 (review L1): a call is about to run in this child with this role permission (until endChildTurn). */
      beginChildTurn(childSessionId, permission) {
        this.runningChildPermissions.set(childSessionId, permission);
      }
      endChildTurn(childSessionId) {
        this.runningChildPermissions.delete(childSessionId);
      }
      /** 0.6.1 (D4 / D2): member id and role of a collaboration child session (session list grouping); null for other sessions. */
      childMember(accountId, sessionId2) {
        let call = this.store.latestCallForChild(accountId, sessionId2);
        return call ? { collabMemberId: call.memberId, collabRole: call.role } : null;
      }
      /** 0.6.1 (D6): the child's running engine was started with another tool policy than `permission` needs (restart it). */
      childToolPolicyStale(sessionId2, permission) {
        return this.appliedChildPolicies.has(sessionId2) ? this.appliedChildPolicies.get(sessionId2) !== collabToolPolicy(permission) : !1;
      }
      /** 0.6.1: link a running call to its child session as soon as the child is known (card link, tool policy, D4 reuse outcome). */
      linkChild(call, childSessionId, info2) {
        let fallback = fallbackReasonOf(call, info2);
        if (call.childSessionId === childSessionId && (call.reusedSession ?? !1) === info2.reusedSession && (call.resumeFallbackReason ?? null) === fallback) return call;
        let linked = {
          ...call,
          childSessionId,
          childHref: sessionHref(childSessionId),
          reusedSession: info2.reusedSession,
          resumeFallbackReason: fallback,
          updatedAt: nowIso()
        };
        return this.saveCall(linked), this.safeEmit(linked.accountId, linked.sessionId, "collab.call.updated", { call: linked }), linked;
      }
      markChildInUse(childSessionId) {
        this.childrenInUse.set(childSessionId, (this.childrenInUse.get(childSessionId) ?? 0) + 1);
      }
      releaseChild(childSessionId) {
        if (!childSessionId) return;
        let n = (this.childrenInUse.get(childSessionId) ?? 0) - 1;
        n > 0 ? this.childrenInUse.set(childSessionId, n) : this.childrenInUse.delete(childSessionId);
      }
      /**
       * 0.6.1 (D4): the child session a new call continues: the newest earlier call of this parent
       * with the same member and kind (and the same task for workers / reviews). A child another call
       * is using right now is not shared (a new child is opened, reason `child_busy`).
       */
      reusableChild(call, kinds, taskId) {
        let earlier = this.store.latestReusableCall(call.accountId, call.sessionId, call.memberId, kinds, taskId, call.id);
        return earlier?.childSessionId ? this.childrenInUse.has(earlier.childSessionId) ? { childSessionId: null, fallback: "child_busy" } : { childSessionId: earlier.childSessionId, fallback: null } : { childSessionId: null, fallback: null };
      }
      /**
       * Startup crash recovery (C5):
       * - Incomplete `consult` or `waiting_confirm` calls are marked `'failed'` (`canRetry: true`).
       * - Incomplete `dispatch`/`review` calls check whether their child session already finished; otherwise mark `'failed'` (`canRetry: true`).
       */
      init() {
        let recovered = 0, activeCalls = this.store.listCallsInStatuses(["queued", "waiting_confirm", "running", "retrying"]);
        for (let call of activeCalls) {
          if ((call.kind === "dispatch" || call.kind === "review") && call.childSessionId) {
            let since = Date.parse(call.startedAt ?? call.createdAt), after2 = (e10) => e10 !== null && !(Date.parse(e10.ts) < since), lastCompleted = this.workbenchStore.lastEvent(call.accountId, call.childSessionId, ["turn.completed"]), lastAssistant = this.workbenchStore.lastEvent(call.accountId, call.childSessionId, ["assistant.message"], { mainThread: !0 });
            if (lastCompleted && lastCompleted.kind === "turn.completed" && after2(lastCompleted) && lastCompleted.payload.stopReason === "end_turn" && lastAssistant && lastAssistant.kind === "assistant.message" && after2(lastAssistant)) {
              let text9 = lastAssistant.payload.text, childSession = this.workbenchStore.getSession(call.accountId, call.childSessionId), updated2 = {
                ...call,
                status: "completed",
                queuePosition: null,
                responseText: text9,
                workerResult: call.workerResult ?? {
                  summary: summarizeText(text9),
                  worktreePath: childSession?.worktreePath ?? null,
                  branch: childSession?.branch ?? null,
                  changedFiles: [],
                  testSummary: extractTestSummary(text9)
                },
                completedAt: nowIso(),
                updatedAt: nowIso()
              };
              this.saveCall(updated2), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call: updated2 }), childSession && !call.workerResult && this.fillRecoveredChangedFiles(updated2, childSession.worktreePath, childSession.cwd), recovered++;
              continue;
            }
          }
          let errBody = makeErrorBody(
            "ENGINE_CRASHED",
            call.kind === "consult" ? "\u534F\u4F5C\u8005\u8C03\u7528\u5728\u8FDB\u7A0B\u91CD\u542F\u6216\u4E2D\u65AD\u65F6\u672A\u5B8C\u6210\uFF0C\u53EF\u70B9\u51FB\u91CD\u8BD5\u3002" : "\u5DE5\u4F5C\u8005\u4EFB\u52A1\u5728\u8FDB\u7A0B\u91CD\u542F\u6216\u4E2D\u65AD\u65F6\u672A\u5B8C\u6210\uFF0C\u53EF\u70B9\u51FB\u91CD\u8BD5\u3002"
          ), updated = {
            ...call,
            status: "failed",
            queuePosition: null,
            error: errBody,
            canRetry: !0,
            completedAt: nowIso(),
            updatedAt: nowIso()
          };
          this.saveCall(updated), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call: updated }), recovered++;
        }
        return recovered;
      }
      // ── Catalog & Account Defaults (B2, B3, E2, E3, M5) ─────────────────────────
      async refreshCatalogCache(accountId) {
        let snap = await this.deps.getCatalog(accountId);
        return this.catalogCache.set(accountId, snap), snap;
      }
      getCachedCatalog(accountId) {
        return this.catalogCache.get(accountId) ?? {
          models: null,
          channels: [],
          collabDefaults: FALLBACK_COLLAB_DEFAULTS,
          collabRuntimeConfig: DEFAULT_COLLAB_RUNTIME_CONFIG,
          billingFooterText: DEFAULT_COLLAB_BILLING_FOOTER_ZH
        };
      }
      getAccountDefaults(accountId) {
        let raw2 = this.workbenchStore.getSetting("account", accountId, "defaults.collab");
        if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2))
          return {
            ...DEFAULT_COLLAB_ACCOUNT_DEFAULTS,
            members: [],
            dismissedRecommendations: []
          };
        let obj2 = raw2, members = Array.isArray(obj2.members) ? obj2.members.filter((m) => !!(m && typeof m == "object" && (m.role === "collaborator" || m.role === "worker"))) : [];
        return {
          enabled: obj2.enabled === !0,
          members: members.map((m) => ({ ...m })),
          autoGrantCeiling: obj2.autoGrantCeiling && COLLAB_PERMISSION_LEVELS.includes(obj2.autoGrantCeiling) ? obj2.autoGrantCeiling : DEFAULT_AUTO_GRANT_CEILING,
          discussionRounds: typeof obj2.discussionRounds == "number" && obj2.discussionRounds >= 1 && obj2.discussionRounds <= 10 ? obj2.discussionRounds : null,
          customized: obj2.customized === !0,
          dismissedRecommendations: Array.isArray(obj2.dismissedRecommendations) ? obj2.dismissedRecommendations.filter((x2) => typeof x2 == "string") : []
        };
      }
      async setAccountDefaults(accountId, cmd) {
        let catalog = await this.refreshCatalogCache(accountId), current = this.getAccountDefaults(accountId), patch = cmd.defaults, nextMembers = patch.members !== void 0 ? patch.members.map((m) => ({ ...m })) : current.members, nextRounds = patch.discussionRounds !== void 0 ? patch.discussionRounds : current.discussionRounds, issues = validateCollabMembers(nextMembers, {
          discussionRounds: nextRounds,
          maxCollaborators: catalog.collabRuntimeConfig.maxCollaborators,
          maxWorkers: catalog.collabRuntimeConfig.maxWorkers
        });
        if (issues.length > 0)
          throw new WorkbenchError("INVALID_COMMAND", "invalid collaboration defaults", { detail: issues[0].message });
        let next = {
          enabled: patch.enabled !== void 0 ? patch.enabled : current.enabled,
          members: nextMembers,
          autoGrantCeiling: patch.autoGrantCeiling ?? current.autoGrantCeiling,
          discussionRounds: nextRounds,
          customized: patch.customized !== void 0 ? patch.customized : !0,
          dismissedRecommendations: patch.dismissedRecommendations ?? current.dismissedRecommendations
        };
        return this.workbenchStore.setSetting("account", accountId, "defaults.collab", next), { defaults: next };
      }
      async resetAccountDefaults(accountId) {
        let catalog = await this.refreshCatalogCache(accountId), resolvedMembers = buildDefaultCollabMembers(catalog.models, catalog.collabDefaults, catalog.channels), reset = {
          ...DEFAULT_COLLAB_ACCOUNT_DEFAULTS,
          members: resolvedMembers,
          customized: !1,
          dismissedRecommendations: []
        };
        return this.workbenchStore.setSetting("account", accountId, "defaults.collab", reset), { defaults: reset };
      }
      resolveDefaultMembers(accountDefaults, catalog) {
        if (accountDefaults.customized && accountDefaults.members.length > 0)
          return accountDefaults.members.map((m) => ({ ...m }));
        let resolved = buildDefaultCollabMembers(catalog.models, catalog.collabDefaults, catalog.channels);
        return resolved.length > 0 ? resolved : accountDefaults.members.length > 0 ? accountDefaults.members.map((m) => ({ ...m })) : buildDefaultCollabMembers(null, catalog.collabDefaults, catalog.channels);
      }
      async resolveInitialSessionConfig(accountId, sessionModel, sessionEffort, override) {
        let catalog = await this.refreshCatalogCache(accountId), accountDefaults = this.getAccountDefaults(accountId), entry2 = (catalog.models ?? []).find((m) => m.id === sessionModel) ?? null;
        if (override) {
          let members = override.members !== void 0 ? override.members.map((m) => ({ ...m })) : this.resolveDefaultMembers(accountDefaults, catalog), discussionRounds = override.discussionRounds !== void 0 ? override.discussionRounds : accountDefaults.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds, issues = validateCollabMembers(members, {
            discussionRounds,
            maxCollaborators: catalog.collabRuntimeConfig.maxCollaborators,
            maxWorkers: catalog.collabRuntimeConfig.maxWorkers
          });
          if (issues.length > 0)
            throw new WorkbenchError("INVALID_COMMAND", "invalid collaboration configuration", { detail: issues[0].message });
          return {
            enabled: override.enabled ?? accountDefaults.enabled,
            leader: {
              model: override.leader?.model !== void 0 ? override.leader.model : sessionModel,
              channelId: override.leader?.channelId ?? entry2?.channelId ?? null,
              effort: override.leader?.effort !== void 0 ? override.leader.effort : sessionEffort,
              name: override.leader?.name ?? null,
              identity: override.leader?.identity ?? null
            },
            members,
            autoGrantCeiling: override.autoGrantCeiling ?? accountDefaults.autoGrantCeiling,
            discussionRounds
          };
        }
        return {
          enabled: accountDefaults.enabled,
          leader: {
            model: sessionModel,
            channelId: entry2?.channelId ?? null,
            effort: sessionEffort,
            name: null,
            identity: null
          },
          members: this.resolveDefaultMembers(accountDefaults, catalog),
          autoGrantCeiling: accountDefaults.autoGrantCeiling,
          discussionRounds: accountDefaults.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds
        };
      }
      getSessionConfig(accountId, sessionId2) {
        let session = this.workbenchStore.getSession(accountId, sessionId2);
        if (!session) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let catalog = this.getCachedCatalog(accountId), accountDefaults = this.getAccountDefaults(accountId), entry2 = (catalog.models ?? []).find((m) => m.id === session.model) ?? null;
        if (session.collabConfig) {
          let leader = {
            model: session.model,
            channelId: session.collabConfig.leader?.channelId ?? entry2?.channelId ?? null,
            effort: session.effort,
            name: session.collabConfig.leader?.name ?? null,
            identity: session.collabConfig.leader?.identity ?? null
          };
          return {
            ...session.collabConfig,
            leader,
            members: session.collabConfig.members
          };
        }
        let initial2 = {
          enabled: accountDefaults.enabled,
          leader: {
            model: session.model,
            channelId: entry2?.channelId ?? null,
            effort: session.effort,
            name: null,
            identity: null
          },
          members: this.resolveDefaultMembers(accountDefaults, catalog),
          autoGrantCeiling: accountDefaults.autoGrantCeiling,
          discussionRounds: accountDefaults.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds
        };
        return this.workbenchStore.updateSession(accountId, sessionId2, { collabConfig: initial2 }), initial2;
      }
      async getSessionConfigView(accountId, sessionId2) {
        let catalog = await this.refreshCatalogCache(accountId), config2 = this.getSessionConfig(accountId, sessionId2);
        return this.buildConfigView(accountId, sessionId2, config2, catalog);
      }
      // ── Team roster (0.6.2 C1 / C2 / C4) ────────────────────────────────────────
      /**
       * The team roster the leader is told about: configured members (catalog label, effective
       * permission, availability, collaborator fixed effort) and the runtime limits. `sessionId` may
       * name a session that does not exist yet (session creation: no grants).
       */
      rosterFor(accountId, sessionId2, config2, catalog = this.getCachedCatalog(accountId)) {
        let cfg = config2 ?? this.getSessionConfig(accountId, sessionId2);
        return buildCollabRoster(this.buildConfigView(accountId, sessionId2, cfg, catalog));
      }
      /** Roster section appended after the `collab-mode` prompt entry (SessionService, CollabPromptSource). */
      rosterPrompt(accountId, sessionId2, config2) {
        return renderCollabRoster(this.rosterFor(accountId, sessionId2 ?? newUuid(), config2));
      }
      /** The pending `[协作配置已更新]` note of a leader, once (SessionService prepends it to the next message). */
      takeLeaderNote(accountId, sessionId2) {
        let key = `${accountId}:${sessionId2}`, note = this.leaderNotes.get(key);
        return note === void 0 ? null : (this.leaderNotes.delete(key), note);
      }
      /** 0.6.2 (follow-up 2): the host is about to create a child with this command id (null = done). */
      noteChildRole(commandId, identity2) {
        identity2 ? this.childRoles.set(commandId, identity2) : this.childRoles.delete(commandId);
      }
      /** The role description of the child being created with this command id (SessionService, once). */
      takeChildRole(commandId) {
        let role2 = this.childRoles.get(commandId) ?? null;
        return this.childRoles.delete(commandId), role2;
      }
      /** The role description of a call's member in the current configuration (one line, <= 200 chars). */
      memberIdentityOf(call) {
        try {
          let member = this.getSessionConfig(call.accountId, call.sessionId).members.find((m) => m.id === call.memberId);
          return collabMemberIdentity(member?.identity);
        } catch {
          return null;
        }
      }
      /** Live fluxgate_collab tool descriptions follow roster changes (createCollabEngineBinding). */
      onRosterChanged(listener) {
        return this.rosterListeners.add(listener), () => {
          this.rosterListeners.delete(listener);
        };
      }
      /**
       * After a configuration change: when Collaboration Mode was toggled or the roster text changed,
       * queue the note for the leader's next message (only once it has had a message: before that the
       * refreshed system prompt already carries the roster) and refresh the tool descriptions.
       * Running calls keep the member, model and permission they started with.
       */
      async afterRosterChange(accountId, sessionId2, before2, after2) {
        let rosterAfter = after2.enabled ? this.rosterPrompt(accountId, sessionId2, after2) : null, toggled = before2.enabled !== after2.enabled;
        if (!(!toggled && rosterAfter === before2.roster)) {
          if (!toggled && after2.enabled)
            try {
              await this.deps.onCollabRosterChanged?.(accountId, sessionId2);
            } catch (err) {
              this.logger.warn("[collab] refreshing the leader prompt after a roster change failed", err);
            }
          this.workbenchStore.lastEvent(accountId, sessionId2, ["message.user"]) && this.leaderNotes.set(`${accountId}:${sessionId2}`, after2.enabled ? `[\u534F\u4F5C\u914D\u7F6E\u5DF2\u66F4\u65B0] \u672C\u4F1A\u8BDD\u7684\u534F\u4F5C\u914D\u7F6E\u5DF2\u66F4\u6539\uFF0C\u4EE5\u4E0B\u540D\u5355\u53D6\u4EE3\u4E4B\u524D\u7684\u540D\u5355\uFF1B\u5DF2\u5728\u8FD0\u884C\u7684\u4EFB\u52A1\u4E0D\u53D7\u5F71\u54CD\u3002
${rosterAfter}` : "[\u534F\u4F5C\u914D\u7F6E\u5DF2\u66F4\u65B0] \u672C\u4F1A\u8BDD\u5DF2\u5173\u95ED\u534F\u4F5C\u6A21\u5F0F\uFF1A\u534F\u4F5C\u5DE5\u5177\u4E0D\u518D\u53EF\u7528\uFF0C\u8BF7\u81EA\u5DF1\u7EE7\u7EED\u5B8C\u6210\u5DE5\u4F5C\uFF1B\u5DF2\u5728\u8FD0\u884C\u7684\u4EFB\u52A1\u4E0D\u53D7\u5F71\u54CD\u3002");
          for (let listener of this.rosterListeners)
            try {
              listener(accountId, sessionId2);
            } catch {
            }
        }
      }
      buildConfigView(accountId, sessionId2, config2, catalog = this.getCachedCatalog(accountId)) {
        let models = catalog.models, channels = catalog.channels, accountDefaults = this.getAccountDefaults(accountId), grants = this.store.listGrantsOfSession(accountId, sessionId2), leaderModelId = config2.leader?.model ?? null, leaderEntry = models && models.length > 0 ? leaderModelId ? models.find((m) => m.id === leaderModelId) : models.find((m) => m.isDefault) ?? models[0] : null, leaderChannelId = config2.leader?.channelId ?? leaderEntry?.channelId ?? null, leaderChannel = leaderChannelId ? channels.find((c10) => c10.id === leaderChannelId) ?? null : null, leaderAvailable = !models || models.length === 0 ? !0 : !!(leaderEntry && leaderEntry.available !== !1), leaderUnavailableReason = leaderAvailable ? null : leaderEntry?.reason ?? "model_unavailable", leaderView = {
          model: leaderModelId,
          label: leaderEntry?.label ?? leaderModelId ?? "\u9ED8\u8BA4",
          baseModel: leaderEntry?.baseModel ?? leaderModelId,
          provider: leaderEntry?.provider ?? (leaderModelId ? modelProviderOf(leaderModelId) : "claude"),
          channelId: leaderChannelId,
          channelName: leaderChannel?.name ?? null,
          priceLabel: leaderChannel?.priceLabel ?? null,
          icon: leaderEntry?.icon ?? null,
          effort: config2.leader?.effort ?? null,
          efforts: leaderEntry?.efforts ?? [...EFFORT_LEVELS],
          available: leaderAvailable,
          unavailableReason: leaderUnavailableReason,
          name: config2.leader?.name ?? null,
          identity: config2.leader?.identity ?? null
        }, memberViews = config2.members.map((m) => {
          let activeGrant = [...grants].reverse().find((g) => g.memberId === m.id && g.status === "active") ?? null, effectivePermission = activeGrant ? activeGrant.toPermission : m.permission, elevatedFrom = activeGrant && activeGrant.fromPermission !== activeGrant.toPermission ? activeGrant.fromPermission : null;
          if (!models || models.length === 0)
            return {
              ...m,
              label: m.model,
              baseModel: m.model,
              provider: modelProviderOf(m.model),
              channelName: null,
              priceLabel: null,
              icon: null,
              efforts: [...EFFORT_LEVELS],
              available: !0,
              unavailableReason: null,
              effectivePermission,
              elevatedFrom,
              activeGrantId: activeGrant?.id ?? null
            };
          let entry2 = models.find((x2) => x2.id === m.model && (!m.channelId || !x2.channelId || x2.channelId === m.channelId)) ?? models.find((x2) => x2.id === m.model), channelId = m.channelId ?? entry2?.channelId ?? null, channel = channelId ? channels.find((c10) => c10.id === channelId) ?? null : null, available = !0, unavailableReason = null;
          return entry2 ? entry2.available === !1 ? (available = !1, unavailableReason = entry2.reason ?? "model_unavailable") : (m.channelId && channels.length > 0 && !channel || m.channelId && entry2.channelId && m.channelId !== entry2.channelId) && (available = !1, unavailableReason = "channel_unavailable") : (available = !1, unavailableReason = "model_unknown"), {
            ...m,
            channelId,
            label: entry2?.label ?? m.model,
            baseModel: entry2?.baseModel ?? m.model,
            provider: entry2?.provider ?? modelProviderOf(m.model),
            channelName: channel?.name ?? null,
            priceLabel: channel?.priceLabel ?? null,
            icon: entry2?.icon ?? null,
            efforts: entry2?.efforts ?? [...EFFORT_LEVELS],
            available,
            unavailableReason,
            effectivePermission,
            elevatedFrom,
            activeGrantId: activeGrant?.id ?? null
          };
        }), hasUnavailableModels = !leaderView.available || memberViews.some((m) => !m.available), recommendedCollaborator = null;
        if (accountDefaults.customized && models && models.length > 0 && catalog.collabDefaults.collaborator.length > 0) {
          let topCandidate = catalog.collabDefaults.collaborator[0], resolvedTop = resolveCollabDefaultModel(
            "collaborator",
            models,
            { collaborator: [topCandidate], worker: [] },
            channels
          ), topEntry = resolvedTop ? models.find((m) => m.id === resolvedTop.model && m.available !== !1) : null;
          if (topEntry) {
            let alreadySelected = config2.members.some(
              (m) => m.role === "collaborator" && (m.model === topEntry.id || topEntry.baseModel && m.model === topEntry.baseModel)
            ), dismissed = (accountDefaults.dismissedRecommendations ?? []).includes(topEntry.id) || (topEntry.baseModel ? (accountDefaults.dismissedRecommendations ?? []).includes(topEntry.baseModel) : !1) || (accountDefaults.dismissedRecommendations ?? []).includes(topCandidate);
            !alreadySelected && !dismissed && (recommendedCollaborator = {
              modelId: topEntry.id,
              label: topEntry.label,
              provider: topEntry.provider
            });
          }
        }
        return {
          sessionId: sessionId2,
          enabled: config2.enabled,
          leader: leaderView,
          members: memberViews,
          autoGrantCeiling: config2.autoGrantCeiling,
          discussionRounds: config2.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds,
          hasUnavailableModels,
          recommendedCollaborator,
          billingFooterText: catalog.billingFooterText || DEFAULT_COLLAB_BILLING_FOOTER_ZH,
          runtimeConfig: catalog.collabRuntimeConfig
        };
      }
      async setSessionConfig(accountId, cmd) {
        let session = this.workbenchStore.getSession(accountId, cmd.sessionId);
        if (!session) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let catalog = await this.refreshCatalogCache(accountId), previousConfig = this.getSessionConfig(accountId, cmd.sessionId), rosterBefore = { enabled: previousConfig.enabled, roster: previousConfig.enabled ? this.rosterPrompt(accountId, cmd.sessionId, previousConfig) : null }, patch = cmd.config, nextMembers = patch.members !== void 0 ? patch.members.map((m) => ({ ...m })) : previousConfig.members, nextRounds = patch.discussionRounds !== void 0 ? patch.discussionRounds : previousConfig.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds, issues = validateCollabMembers(nextMembers, {
          discussionRounds: nextRounds,
          maxCollaborators: catalog.collabRuntimeConfig.maxCollaborators,
          maxWorkers: catalog.collabRuntimeConfig.maxWorkers
        });
        if (issues.length > 0)
          throw new WorkbenchError("INVALID_COMMAND", "invalid collaboration configuration", { detail: issues[0].message });
        let syncedModel = session.model, syncedEffort = session.effort;
        if (patch.leader && (patch.leader.model !== void 0 || patch.leader.effort !== void 0)) {
          let targetModel = patch.leader.model !== void 0 ? patch.leader.model : session.model, targetEffort = patch.leader.effort !== void 0 ? patch.leader.effort : session.effort;
          (targetModel !== session.model || targetEffort !== session.effort) && this.deps.syncLeaderModelEffort && (await this.deps.syncLeaderModelEffort(accountId, cmd.sessionId, targetModel, targetEffort), syncedModel = targetModel, syncedEffort = targetEffort);
        }
        let leaderEntry = (catalog.models ?? []).find((m) => m.id === syncedModel) ?? null, nextLeader = {
          model: syncedModel,
          channelId: patch.leader?.channelId !== void 0 ? patch.leader.channelId : previousConfig.leader?.channelId ?? leaderEntry?.channelId ?? null,
          effort: syncedEffort,
          name: patch.leader?.name !== void 0 ? patch.leader.name : previousConfig.leader?.name ?? null,
          identity: patch.leader?.identity !== void 0 ? patch.leader.identity : previousConfig.leader?.identity ?? null
        }, nextConfig = {
          enabled: patch.enabled !== void 0 ? patch.enabled : previousConfig.enabled,
          leader: nextLeader,
          members: nextMembers,
          autoGrantCeiling: patch.autoGrantCeiling ?? previousConfig.autoGrantCeiling,
          discussionRounds: nextRounds
        };
        if (this.workbenchStore.updateSession(accountId, cmd.sessionId, { collabConfig: nextConfig }), cmd.updateDefaults !== !1) {
          let prevDefaults = this.getAccountDefaults(accountId), membersChanged = patch.members !== void 0, nextDefaults = {
            enabled: nextConfig.enabled,
            members: nextMembers,
            autoGrantCeiling: nextConfig.autoGrantCeiling,
            discussionRounds: nextConfig.discussionRounds,
            customized: prevDefaults.customized || membersChanged,
            dismissedRecommendations: prevDefaults.dismissedRecommendations ?? []
          };
          this.workbenchStore.setSetting("account", accountId, "defaults.collab", nextDefaults);
        }
        previousConfig.enabled !== nextConfig.enabled && this.deps.onCollabEnabledChanged && await this.deps.onCollabEnabledChanged(accountId, cmd.sessionId, nextConfig.enabled), await this.afterRosterChange(accountId, cmd.sessionId, rosterBefore, nextConfig);
        let view = this.buildConfigView(accountId, cmd.sessionId, nextConfig, catalog);
        return this.safeEmit(accountId, cmd.sessionId, "collab.config.updated", { config: view }), { config: view };
      }
      /** Sync leader member when the user changes the session's main model or effort from the bottom bar. */
      syncLeaderFromSession(accountId, sessionId2, model, effort) {
        if (!this.workbenchStore.getSession(accountId, sessionId2)) return;
        let current = this.getSessionConfig(accountId, sessionId2), catalog = this.getCachedCatalog(accountId), entry2 = (catalog.models ?? []).find((m) => m.id === model) ?? null, nextConfig = {
          ...current,
          leader: {
            ...current.leader,
            model,
            channelId: entry2?.channelId ?? current.leader?.channelId ?? null,
            effort
          }
        };
        this.workbenchStore.updateSession(accountId, sessionId2, { collabConfig: nextConfig });
        let view = this.buildConfigView(accountId, sessionId2, nextConfig, catalog);
        this.safeEmit(accountId, sessionId2, "collab.config.updated", { config: view });
      }
      async respondRecommendation(accountId, cmd) {
        let catalog = await this.refreshCatalogCache(accountId), defaults2 = this.getAccountDefaults(accountId), dismissed = new Set(defaults2.dismissedRecommendations ?? []);
        dismissed.add(cmd.modelId);
        let nextDefaults, updatedView = null;
        if (cmd.action === "apply") {
          let entry2 = (catalog.models ?? []).find((m) => m.id === cmd.modelId), newCollabMember = {
            id: "collaborator-1",
            role: "collaborator",
            model: cmd.modelId,
            channelId: entry2?.channelId ?? null,
            permission: DEFAULT_COLLABORATOR_PERMISSION,
            name: null,
            identity: null
          }, nextDefaultMembers = [...defaults2.members], firstCollabIdx = nextDefaultMembers.findIndex((m) => m.role === "collaborator");
          if (firstCollabIdx >= 0 ? nextDefaultMembers[firstCollabIdx] = {
            ...nextDefaultMembers[firstCollabIdx],
            model: cmd.modelId,
            channelId: entry2?.channelId ?? null
          } : nextDefaultMembers.unshift(newCollabMember), nextDefaults = {
            ...defaults2,
            members: nextDefaultMembers,
            customized: !0,
            dismissedRecommendations: [...dismissed]
          }, this.workbenchStore.setSetting("account", accountId, "defaults.collab", nextDefaults), cmd.targetSessionId && this.workbenchStore.getSession(accountId, cmd.targetSessionId)) {
            let current = this.getSessionConfig(accountId, cmd.targetSessionId), members = [...current.members], idx = members.findIndex((m) => m.role === "collaborator");
            idx >= 0 ? members[idx] = { ...members[idx], model: cmd.modelId, channelId: entry2?.channelId ?? null } : members.unshift(newCollabMember);
            let updated = { ...current, members };
            this.workbenchStore.updateSession(accountId, cmd.targetSessionId, { collabConfig: updated }), updatedView = this.buildConfigView(accountId, cmd.targetSessionId, updated, catalog), this.safeEmit(accountId, cmd.targetSessionId, "collab.config.updated", { config: updatedView });
          }
        } else
          nextDefaults = {
            ...defaults2,
            dismissedRecommendations: [...dismissed]
          }, this.workbenchStore.setSetting("account", accountId, "defaults.collab", nextDefaults), cmd.targetSessionId && this.workbenchStore.getSession(accountId, cmd.targetSessionId) && (updatedView = await this.getSessionConfigView(accountId, cmd.targetSessionId), this.safeEmit(accountId, cmd.targetSessionId, "collab.config.updated", { config: updatedView }));
        return {
          defaults: nextDefaults,
          ...updatedView ? { config: updatedView } : {}
        };
      }
      // ── Permission Elevation (B4) ───────────────────────────────────────────────
      async grantRolePermission(caller, input2) {
        if (!COLLAB_PERMISSION_LEVELS.includes(input2.permission))
          throw new WorkbenchError("INVALID_COMMAND", `Invalid permission "${String(input2.permission)}". Must be one of: ${COLLAB_PERMISSION_LEVELS.join(", ")}`);
        if (!input2.reason || !input2.reason.trim())
          throw new WorkbenchError("INVALID_COMMAND", "grant_role_permission requires a non-empty reason.");
        let config2 = this.getSessionConfig(caller.accountId, caller.sessionId);
        if (!config2.enabled)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Collaboration Mode is not enabled for this session.", { hint: "collab_disabled" });
        let targetMember = this.findTargetMember(config2, input2.target);
        if (!targetMember)
          throw new WorkbenchError("INVALID_COMMAND", `Target member "${input2.target}" not found among configured collaborators or workers.`);
        let fromPermission = targetMember.permission, toRank = collabPermissionRank(input2.permission), ceilingRank = collabPermissionRank(config2.autoGrantCeiling), autoApproved = toRank <= ceilingRank, grantId = caller.toolUseId ? stableUuid(`collab-grant:${caller.accountId}:${caller.sessionId}:${caller.toolUseId}`) : newUuid(), now5 = nowIso();
        for (let existing of this.store.listGrantsOfSession(caller.accountId, caller.sessionId))
          if (existing.memberId === targetMember.id && existing.status === "active" && existing.id !== grantId) {
            let superseded = this.store.updateGrant(caller.accountId, existing.id, { status: "superseded", resolvedAt: now5 });
            superseded && this.safeEmit(caller.accountId, caller.sessionId, "collab.permission.updated", { grant: superseded });
          }
        if (autoApproved) {
          let grant = {
            id: grantId,
            accountId: caller.accountId,
            sessionId: caller.sessionId,
            turnId: caller.turnId ?? null,
            toolUseId: caller.toolUseId ?? null,
            memberId: targetMember.id,
            memberRole: targetMember.role,
            memberModel: targetMember.model,
            memberName: targetMember.name ?? null,
            fromPermission,
            toPermission: input2.permission,
            reason: input2.reason.trim(),
            requestedBy: "leader",
            autoApproved: !0,
            status: "active",
            approvalRequestId: null,
            createdAt: now5,
            resolvedAt: now5,
            revokedAt: null
          };
          this.saveGrant(grant), this.safeEmit(caller.accountId, caller.sessionId, "collab.permission.updated", { grant });
          let view = this.buildConfigView(caller.accountId, caller.sessionId, config2);
          return this.safeEmit(caller.accountId, caller.sessionId, "collab.config.updated", { config: view }), {
            ok: !0,
            grantId,
            status: "active",
            autoApproved: !0,
            memberId: targetMember.id,
            toPermission: input2.permission
          };
        }
        let pendingGrant = {
          id: grantId,
          accountId: caller.accountId,
          sessionId: caller.sessionId,
          turnId: caller.turnId ?? null,
          toolUseId: caller.toolUseId ?? null,
          memberId: targetMember.id,
          memberRole: targetMember.role,
          memberModel: targetMember.model,
          memberName: targetMember.name ?? null,
          fromPermission,
          toPermission: input2.permission,
          reason: input2.reason.trim(),
          requestedBy: "leader",
          autoApproved: !1,
          status: "pending_approval",
          approvalRequestId: null,
          createdAt: now5,
          resolvedAt: null,
          revokedAt: null
        };
        this.saveGrant(pendingGrant), this.safeEmit(caller.accountId, caller.sessionId, "collab.permission.updated", { grant: pendingGrant });
        let approved = await new Promise((resolve10) => {
          this.pendingGrantWaiters.set(grantId, { resolve: resolve10 });
        }), finalGrant = this.store.getGrant(caller.accountId, grantId) ?? pendingGrant;
        return approved ? {
          ok: !0,
          grantId,
          status: "active",
          autoApproved: !1,
          memberId: targetMember.id,
          toPermission: input2.permission
        } : {
          ok: !1,
          grantId,
          status: finalGrant.status,
          autoApproved: !1,
          memberId: targetMember.id,
          toPermission: input2.permission,
          message: "User denied the permission elevation request."
        };
      }
      async respondPermission(accountId, cmd) {
        let grant = this.store.getGrant(accountId, cmd.grantId);
        if (!grant || grant.sessionId !== cmd.sessionId)
          throw new WorkbenchError("PERMISSION_REQUEST_NOT_FOUND", "collaboration permission request not found");
        if (grant.status !== "pending_approval")
          throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "collaboration permission request already resolved");
        let approved = cmd.decision === "allow", updated = this.store.updateGrant(accountId, cmd.grantId, {
          status: approved ? "active" : "denied",
          resolvedAt: nowIso()
        });
        if (this.safeEmit(accountId, cmd.sessionId, "collab.permission.updated", { grant: updated }), approved) {
          let config2 = this.getSessionConfig(accountId, cmd.sessionId), view = this.buildConfigView(accountId, cmd.sessionId, config2);
          this.safeEmit(accountId, cmd.sessionId, "collab.config.updated", { config: view });
        }
        let waiter = this.pendingGrantWaiters.get(cmd.grantId);
        return waiter && (this.pendingGrantWaiters.delete(cmd.grantId), waiter.resolve(approved)), { grant: updated };
      }
      async revokePermission(accountId, cmd) {
        let grant = this.store.getGrant(accountId, cmd.grantId);
        if (!grant || grant.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "collaboration permission grant not found");
        let config2 = this.getSessionConfig(accountId, cmd.sessionId), rosterBefore = { enabled: config2.enabled, roster: config2.enabled ? this.rosterPrompt(accountId, cmd.sessionId, config2) : null }, updated = this.store.updateGrant(accountId, cmd.grantId, {
          status: "revoked",
          revokedAt: nowIso()
        });
        this.safeEmit(accountId, cmd.sessionId, "collab.permission.updated", { grant: updated }), await this.afterRosterChange(accountId, cmd.sessionId, rosterBefore, config2);
        let view = this.buildConfigView(accountId, cmd.sessionId, config2);
        return this.safeEmit(accountId, cmd.sessionId, "collab.config.updated", { config: view }), { grant: updated };
      }
      effectivePermissionOf(accountId, sessionId2, member) {
        let active = [...this.store.listGrantsOfSession(accountId, sessionId2)].reverse().find((g) => g.memberId === member.id && g.status === "active");
        return active ? active.toPermission : member.permission;
      }
      // ── Collaborator Consultation (`consult_collaborator`, C1, C2, C5, D4) ─────
      async consultCollaborator(caller, input2) {
        if (!input2.question || !input2.question.trim())
          throw new WorkbenchError("INVALID_COMMAND", "consult_collaborator requires a non-empty `question`.");
        let session = this.workbenchStore.getSession(caller.accountId, caller.sessionId);
        if (!session) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let catalog = await this.refreshCatalogCache(caller.accountId), config2 = this.getSessionConfig(caller.accountId, caller.sessionId);
        if (!config2.enabled)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Collaboration Mode is not enabled on this session.", { hint: "collab_disabled" });
        let maxRounds = config2.discussionRounds ?? catalog.collabRuntimeConfig.discussionRounds ?? 2, round2 = input2.round ?? 1;
        if (!Number.isInteger(round2) || round2 < 1 || round2 > maxRounds)
          throw new WorkbenchError(
            "INVALID_COMMAND",
            `Discussion round ${round2} exceeds maximum allowed rounds (${maxRounds}). Call report_decisions now to summarize the discussion.`,
            { hint: "max_discussion_rounds_exceeded" }
          );
        let configView = this.buildConfigView(caller.accountId, caller.sessionId, config2, catalog), member = this.resolveTargetMemberForCall(config2, configView, "collaborator", input2.collaborator, input2.model), memberView = configView.members.find((m) => m.id === member.id), catalogEntry = (catalog.models ?? []).find((m) => m.id === member.model), channelEntry = member.channelId ? catalog.channels.find((c10) => c10.id === member.channelId) ?? null : null, effectivePermission = this.effectivePermissionOf(caller.accountId, caller.sessionId, member), fixedEffort = highestEffortOf(memberView?.efforts ?? catalogEntry?.efforts), callId = this.callIdFor(caller, "consult"), existing = this.store.getCall(caller.accountId, callId), now5 = nowIso(), originalUserPrompt = this.findOriginalUserPrompt(caller.accountId, caller.sessionId), call = {
          id: callId,
          accountId: caller.accountId,
          sessionId: caller.sessionId,
          turnId: caller.turnId ?? existing?.turnId ?? null,
          toolUseId: caller.toolUseId ?? existing?.toolUseId ?? null,
          kind: "consult",
          role: "collaborator",
          memberId: member.id,
          memberName: member.name ?? null,
          model: member.model,
          modelLabel: catalogEntry?.label ?? member.model,
          provider: catalogEntry?.provider ?? modelProviderOf(member.model),
          channelId: member.channelId ?? catalogEntry?.channelId ?? null,
          channelName: channelEntry?.name ?? null,
          permission: effectivePermission,
          effort: fixedEffort,
          effortAdjustedFrom: null,
          round: round2,
          topic: input2.topic?.trim() || null,
          prompt: input2.question.trim(),
          userPrompt: originalUserPrompt || null,
          background: input2.background ?? null,
          acceptance: null,
          files: [],
          worktreeMode: effectivePermission === "edit_worktree" || effectivePermission === "edit_and_command" ? "auto" : "project_dir",
          childSessionId: existing?.childSessionId ?? null,
          childHref: existing?.childHref ?? null,
          status: "running",
          queuePosition: null,
          retryCount: existing ? existing.retryCount : 0,
          maxRetries: catalog.collabRuntimeConfig.retryBackoffSeconds.length,
          nextRetryAt: null,
          durationMs: null,
          usage: null,
          responseText: null,
          workerResult: null,
          error: null,
          canRetry: !1,
          createdAt: existing?.createdAt ?? now5,
          updatedAt: now5,
          startedAt: now5,
          completedAt: null,
          ...existing?.reusedSession ? { reusedSession: !0 } : {},
          ...existing?.resumeFallbackReason ? { resumeFallbackReason: existing.resumeFallbackReason } : {}
        };
        if (!call.childSessionId && input2.newThread !== !0) {
          let reuse = this.reusableChild(call, ["consult"], null);
          call = {
            ...call,
            childSessionId: reuse.childSessionId,
            childHref: reuse.childSessionId ? sessionHref(reuse.childSessionId) : null,
            reusedSession: reuse.childSessionId !== null,
            resumeFallbackReason: reuse.fallback
          };
        }
        if (memberView && !memberView.available) {
          let errBody = makeErrorBody(
            "MODEL_NOT_AVAILABLE",
            `\u6240\u9009\u6A21\u578B ${member.model} \u5DF2\u4E0B\u67B6\u6216\u8BE5\u6E20\u9053\u65E0\u53EF\u7528 Key\uFF0C\u8BF7\u5207\u6362\u6E20\u9053\u6216\u6A21\u578B`,
            { detail: member.model, hint: memberView.unavailableReason ?? "model_unavailable" }
          );
          throw call = {
            ...call,
            status: "failed",
            error: errBody,
            canRetry: !1,
            completedAt: now5,
            durationMs: 0
          }, this.saveCall(call), this.safeEmit(caller.accountId, caller.sessionId, "collab.call.updated", { call }), new WorkbenchError("MODEL_NOT_AVAILABLE", errBody.message, { detail: member.model });
        }
        if (!await this.checkTurnCallLimit(caller, call, catalog.collabRuntimeConfig.maxCallsPerTurn)) {
          let errBody = makeErrorBody("CONFIRMATION_REQUIRED", "\u7528\u6237\u5DF2\u505C\u6B62\u672C\u8F6E\u540E\u7EED\u534F\u4F5C\u8C03\u7528\u3002");
          throw call = {
            ...call,
            status: "cancelled",
            error: errBody,
            canRetry: !0,
            completedAt: nowIso(),
            updatedAt: nowIso()
          }, this.saveCall(call), this.safeEmit(caller.accountId, caller.sessionId, "collab.call.updated", { call }), new WorkbenchError("CONFIRMATION_REQUIRED", errBody.message);
        }
        let prevDiscussion = this.discussionBySession.get(caller.sessionId), consultIds = prevDiscussion?.consultIds ? [...prevDiscussion.consultIds] : [];
        return consultIds.includes(call.id) || consultIds.push(call.id), this.discussionBySession.set(caller.sessionId, {
          hasUnreportedConsult: !0,
          reminderSent: !1,
          lastTopic: call.topic ?? summarizeText(input2.question, 60),
          lastRound: round2,
          lastTurnId: caller.turnId ?? null,
          consultIds
        }), this.executeConsultCall(session, call, catalog.collabRuntimeConfig);
      }
      async executeConsultCall(parentSession, initialCall, runtimeCfg) {
        let call = {
          ...initialCall,
          status: "running",
          error: null,
          canRetry: !1,
          nextRetryAt: null,
          startedAt: nowIso(),
          updatedAt: nowIso(),
          completedAt: null
        };
        this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
        let isolatedPrompt = buildIsolatedCollaboratorPrompt({
          originalUserPrompt: call.userPrompt ?? "",
          background: call.background,
          question: call.prompt,
          round: call.round,
          topic: call.topic
        }), timeoutMs = Math.max(1e3, (runtimeCfg.consultTimeoutSeconds || 600) * 1e3), backoffs = runtimeCfg.retryBackoffSeconds ?? [2, 8], startedMs = Date.now(), attempt = 0, inUse = null;
        try {
          for (; ; )
            try {
              let result2 = await this.deps.runChildTurn({
                accountId: call.accountId,
                callId: call.id,
                parentSession,
                role: "collaborator",
                memberId: call.memberId,
                model: call.model,
                channelId: call.channelId,
                effort: call.effort,
                permission: call.permission,
                title: `\u534F\u4F5C\u8005 \xB7 ${call.topic || summarizeText(call.prompt, 40)}`,
                prompt: isolatedPrompt,
                memberIdentity: this.memberIdentityOf(call),
                useWorktree: call.worktreeMode === "auto",
                existingChildSessionId: call.childSessionId,
                reuse: call.reusedSession === !0,
                timeoutMs,
                onChildReady: (childSessionId, info2) => {
                  inUse !== childSessionId && (this.releaseChild(inUse), this.markChildInUse(childSessionId), inUse = childSessionId), call = this.linkChild(call, childSessionId, info2);
                }
              }), durationMs = Date.now() - startedMs;
              return call = {
                ...call,
                status: "completed",
                childSessionId: result2.childSessionId,
                childHref: sessionHref(result2.childSessionId),
                reusedSession: result2.reusedSession,
                resumeFallbackReason: fallbackReasonOf(call, result2),
                responseText: result2.responseText,
                usage: result2.usage,
                durationMs,
                completedAt: nowIso(),
                updatedAt: nowIso(),
                error: null,
                nextRetryAt: null,
                canRetry: !1
              }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call }), this.emitUsageSummary(call.accountId, call.sessionId), call;
            } catch (err) {
              let errBody = toErrorBody(err), isTimeout = errBody.hint === "collab_timeout" || /timed out|超时/i.test(errBody.message);
              if (!isTimeout && TRANSIENT_ERROR_CODES.has(errBody.code) && !NON_RETRYABLE_ERROR_CODES.has(errBody.code) && attempt < backoffs.length) {
                let delaySec = backoffs[attempt];
                attempt += 1;
                let delayMs = delaySec * this.retryBackoffUnitMs;
                call = {
                  ...call,
                  status: "retrying",
                  retryCount: call.retryCount + 1,
                  nextRetryAt: new Date(Date.now() + delayMs).toISOString(),
                  error: errBody,
                  updatedAt: nowIso()
                }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call }), await sleep3(delayMs), call = { ...call, status: "running", nextRetryAt: null, updatedAt: nowIso() }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
                continue;
              }
              let canRetry = !NON_RETRYABLE_ERROR_CODES.has(errBody.code), finalError = isTimeout ? makeErrorBody("UPSTREAM_ERROR", `\u534F\u4F5C\u8005\u54CD\u5E94\u8D85\u65F6\uFF08\u8D85\u8FC7 ${runtimeCfg.consultTimeoutSeconds} \u79D2\uFF09\uFF0C\u53EF\u70B9\u51FB\u91CD\u8BD5\u6216\u8DF3\u8FC7\u534F\u4F5C\u8005\u610F\u89C1\u3002`, { hint: "collab_timeout" }) : errBody;
              throw call = {
                ...call,
                status: isTimeout ? "timed_out" : "failed",
                error: finalError,
                canRetry,
                nextRetryAt: null,
                completedAt: nowIso(),
                updatedAt: nowIso(),
                durationMs: Date.now() - startedMs
              }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call }), err instanceof WorkbenchError ? err : new WorkbenchError(finalError.code, finalError.message);
            }
        } finally {
          this.releaseChild(inUse);
        }
      }
      // ── Mandatory Decision Report (`report_decisions`, C2, C3) ──────────────────
      async reportDecisions(caller, input2) {
        if (!Array.isArray(input2.items) || input2.items.length === 0)
          throw new WorkbenchError("INVALID_COMMAND", "report_decisions requires a non-empty `items` array.");
        let normalizedItems = input2.items.map((item, idx) => {
          if (!item || typeof item != "object")
            throw new WorkbenchError("INVALID_COMMAND", `items[${idx}] must be an object.`);
          let itemTopic = (item.topic ?? item.point ?? "").trim();
          if (!itemTopic)
            throw new WorkbenchError("INVALID_COMMAND", `items[${idx}].topic (or point) must be a non-empty string.`);
          let collabView = (item.collaboratorView ?? item.collaborator_view ?? "").trim();
          if (!collabView)
            throw new WorkbenchError("INVALID_COMMAND", `items[${idx}].collaborator_view must be a non-empty string.`);
          let status2 = item.status ?? item.leader_decision;
          if (!status2 || !COLLAB_DECISION_ITEM_STATUSES.includes(status2))
            throw new WorkbenchError(
              "INVALID_COMMAND",
              `items[${idx}].status "${String(status2)}" is invalid. Must be one of: ${COLLAB_DECISION_ITEM_STATUSES.join(", ")}.`
            );
          if (typeof item.reason != "string" || !item.reason.trim())
            throw new WorkbenchError("INVALID_COMMAND", `items[${idx}].reason must be a non-empty string explaining the decision.`);
          let optionALabel = (item.optionALabel ?? item.option_a ?? "").trim() || null, optionBLabel = (item.optionBLabel ?? item.option_b ?? "").trim() || null, leaderView = (item.leaderView ?? item.leader_view ?? optionALabel ?? "").trim(), conclusion = (item.conclusion ?? defaultConclusionForStatus(status2)).trim();
          return {
            id: typeof item.id == "string" && item.id.trim() ? item.id.trim() : `item-${idx + 1}`,
            topic: itemTopic,
            leaderView,
            collaboratorView: collabView,
            conclusion,
            reason: item.reason.trim(),
            status: status2,
            optionALabel,
            optionBLabel,
            userChoice: null
          };
        }), sorted = sortDecisionItems(normalizedItems), discussion = this.discussionBySession.get(caller.sessionId), title2 = (input2.title ?? input2.topic)?.trim() || discussion?.lastTopic || "\u534F\u4F5C\u8BA8\u8BBA\u51B3\u8BAE", consultIds = discussion?.consultIds ?? [], reportId = caller.toolUseId ? stableUuid(`collab-decision:${caller.accountId}:${caller.sessionId}:${caller.toolUseId}`) : newUuid(), now5 = nowIso(), report = {
          id: reportId,
          accountId: caller.accountId,
          sessionId: caller.sessionId,
          turnId: caller.turnId ?? null,
          toolUseId: caller.toolUseId ?? null,
          title: title2,
          consultIds,
          status: "reported",
          items: sorted,
          markdown: renderDecisionReportMarkdown(sorted, title2),
          createdAt: now5,
          updatedAt: now5
        };
        return this.saveDecisionReport(report), discussion && (discussion.hasUnreportedConsult = !1, discussion.reminderSent = !1), this.safeEmit(caller.accountId, caller.sessionId, "collab.decisions.updated", { report }), report;
      }
      async chooseDecision(accountId, cmd) {
        let report = this.store.getDecisionReport(accountId, cmd.reportId);
        if (!report || report.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "decision report not found");
        let idx = report.items.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0)
          throw new WorkbenchError("INVALID_COMMAND", `decision item ${cmd.itemId} not found in report`);
        let target = report.items[idx], choiceLabel = cmd.choice === "A" ? `\u91C7\u7528\u65B9\u6848 A${target.optionALabel ? `\uFF08${target.optionALabel}\uFF09` : target.leaderView && target.leaderView !== "\u2014" && target.leaderView !== "\u8D1F\u8D23\u4EBA\u65B9\u6848" ? `\uFF08${target.leaderView}\uFF09` : ""}` : cmd.choice === "B" ? `\u91C7\u7528\u65B9\u6848 B${target.optionBLabel ? `\uFF08${target.optionBLabel}\uFF09` : `\uFF08${target.collaboratorView}\uFF09`}` : `\u81EA\u5B9A\u4E49\u65B9\u6848\uFF1A${cmd.customText?.trim() ?? ""}`, callbackText = `[\u534F\u4F5C\u51B3\u8BAE\u786E\u8BA4] \u7528\u6237\u5DF2\u5BF9\u5F85\u62CD\u677F\u5206\u6B67\u70B9\u300C${target.topic}\u300D\u505A\u51FA\u9009\u62E9\uFF1A${choiceLabel}\u3002\u8BF7\u6309\u6B64\u51B3\u5B9A\u7EE7\u7EED\u3002`, messageId = await this.deps.deliverMessageToLeader(accountId, cmd.sessionId, callbackText), updatedItem = {
          ...target,
          userChoice: {
            choice: cmd.choice,
            customText: cmd.choice === "custom" ? cmd.customText?.trim() ?? null : null,
            decidedAt: nowIso(),
            messageId
          }
        }, items = [...report.items];
        items[idx] = updatedItem;
        let sorted = sortDecisionItems(items), nextStatus = sorted.filter((i) => i.status === "pending_user").every((i) => !!i.userChoice) ? "user_decided" : report.status, updatedReport = {
          ...report,
          status: nextStatus,
          items: sorted,
          markdown: renderDecisionReportMarkdown(sorted, report.title),
          updatedAt: nowIso()
        };
        return this.saveDecisionReport(updatedReport), this.safeEmit(accountId, cmd.sessionId, "collab.decisions.updated", { report: updatedReport }), { report: updatedReport, messageId };
      }
      /**
       * C3 Mandatory check when a leader turn ends:
       * If the leader called `consult_collaborator` in the turn without calling `report_decisions`:
       *   1st time -> automatically remind the leader once to call `report_decisions`.
       *   2nd time (still missing after reminder turn) -> emit a `missing_report` ("本次讨论未出清单") card.
       */
      async onLeaderTurnCompleted(accountId, sessionId2, stopReason) {
        if (stopReason !== "end_turn") return;
        let state2 = this.discussionBySession.get(sessionId2);
        if (!state2 || !state2.hasUnreportedConsult) return;
        if (!state2.reminderSent) {
          state2.reminderSent = !0;
          try {
            await this.deps.deliverMessageToLeader(
              accountId,
              sessionId2,
              "[\u7CFB\u7EDF\u63D0\u9192] \u4F60\u5728\u521A\u624D\u7684\u534F\u4F5C\u8BA8\u8BBA\u4E2D\u8C03\u7528\u4E86 consult_collaborator\uFF0C\u4F46\u5C1A\u672A\u8C03\u7528 report_decisions \u8F93\u51FA\u51B3\u8BAE\u6E05\u5355\u3002\u8BF7\u7ACB\u5373\u8C03\u7528 report_decisions \u8F93\u51FA\u672C\u6B21\u8BA8\u8BBA\u7684\u7ED3\u6784\u5316\u51B3\u8BAE\u6E05\u5355\u3002"
            );
            return;
          } catch {
          }
        }
        state2.hasUnreportedConsult = !1, state2.reminderSent = !1;
        let now5 = nowIso(), title2 = state2.lastTopic || "\u534F\u4F5C\u8BA8\u8BBA\u51B3\u8BAE", report = {
          id: newUuid(),
          accountId,
          sessionId: sessionId2,
          turnId: state2.lastTurnId,
          toolUseId: null,
          title: title2,
          consultIds: state2.consultIds,
          status: "missing_report",
          items: [],
          markdown: `### ${title2}

> \u26A0\uFE0F **\u672C\u6B21\u8BA8\u8BBA\u672A\u51FA\u6E05\u5355**`,
          createdAt: now5,
          updatedAt: now5
        };
        this.saveDecisionReport(report), this.safeEmit(accountId, sessionId2, "collab.decisions.updated", { report });
      }
      // ── Worker Dispatch (`dispatch_worker`, C1, C4, C5, D4) ─────────────────────
      async dispatchWorker(caller, input2, opts = {}) {
        if (!input2.title || !input2.title.trim())
          throw new WorkbenchError("INVALID_COMMAND", "dispatch_worker requires a non-empty `title`.");
        if (!input2.task || !input2.task.trim())
          throw new WorkbenchError("INVALID_COMMAND", "dispatch_worker requires a non-empty `task`.");
        let session = this.workbenchStore.getSession(caller.accountId, caller.sessionId);
        if (!session) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let catalog = await this.refreshCatalogCache(caller.accountId), config2 = this.getSessionConfig(caller.accountId, caller.sessionId);
        if (!config2.enabled)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Collaboration Mode is not enabled on this session.", { hint: "collab_disabled" });
        let isReview = input2.kind === "review", callKind = isReview ? "review" : "dispatch", round2 = isReview ? input2.review_round ?? 1 : 1;
        if (isReview && (round2 < 1 || round2 > 2))
          throw new WorkbenchError(
            "INVALID_COMMAND",
            `Review round ${round2} exceeds maximum review rounds (2). Handle remaining fixes directly or ask the user to decide.`,
            { hint: "max_review_rounds_exceeded" }
          );
        let preferredRole = isReview && input2.worker && config2.members.some((m) => m.id === input2.worker && m.role === "collaborator") ? "collaborator" : "worker", configView = this.buildConfigView(caller.accountId, caller.sessionId, config2, catalog), member = this.resolveTargetMemberForCall(config2, configView, preferredRole, input2.worker, input2.model), memberView = configView.members.find((m) => m.id === member.id), catalogEntry = (catalog.models ?? []).find((m) => m.id === member.model), channelEntry = member.channelId ? catalog.channels.find((c10) => c10.id === member.channelId) ?? null : null, effectivePermission = this.effectivePermissionOf(caller.accountId, caller.sessionId, member), wantedEffort = input2.effort ?? catalogEntry?.defaultEffort ?? "high", effortRes = resolveClosestEffort(wantedEffort, catalogEntry?.efforts), callId = this.callIdFor(caller, callKind), existing = this.store.getCall(caller.accountId, callId), now5 = nowIso(), givenTaskId = typeof input2.task_id == "string" && input2.task_id.trim() ? input2.task_id.trim() : null;
        if (givenTaskId !== null && givenTaskId.length > 200)
          throw new WorkbenchError("INVALID_COMMAND", "dispatch_worker `task_id` must be at most 200 characters.");
        let reviewTarget = isReview && typeof input2.target_call_id == "string" && input2.target_call_id.trim() ? input2.target_call_id.trim() : null, taskId = existing?.taskId ?? givenTaskId ?? (reviewTarget ? `review:${reviewTarget}`.slice(0, 200) : callId), fullPrompt = buildWorkerPrompt({
          title: input2.title.trim(),
          task: input2.task.trim(),
          files: input2.files,
          acceptance: input2.acceptance,
          isReview,
          reviewRound: isReview ? round2 : null
        }), call = {
          id: callId,
          accountId: caller.accountId,
          sessionId: caller.sessionId,
          turnId: caller.turnId ?? existing?.turnId ?? null,
          toolUseId: caller.toolUseId ?? existing?.toolUseId ?? null,
          kind: callKind,
          role: member.role,
          memberId: member.id,
          memberName: member.name ?? null,
          model: member.model,
          modelLabel: catalogEntry?.label ?? member.model,
          provider: catalogEntry?.provider ?? modelProviderOf(member.model),
          channelId: member.channelId ?? catalogEntry?.channelId ?? null,
          channelName: channelEntry?.name ?? null,
          permission: effectivePermission,
          effort: effortRes.effort ?? wantedEffort,
          effortAdjustedFrom: effortRes.effortAdjustedFrom,
          round: round2,
          topic: input2.title.trim(),
          prompt: fullPrompt,
          userPrompt: this.findOriginalUserPrompt(caller.accountId, caller.sessionId) || null,
          background: null,
          acceptance: input2.acceptance?.trim() ?? null,
          files: input2.files ? [...input2.files] : [],
          worktreeMode: effectivePermission === "read_only" ? "project_dir" : "auto",
          childSessionId: existing?.childSessionId ?? null,
          childHref: existing?.childHref ?? null,
          status: "queued",
          queuePosition: null,
          retryCount: existing ? existing.retryCount : 0,
          maxRetries: catalog.collabRuntimeConfig.retryBackoffSeconds.length,
          nextRetryAt: null,
          durationMs: null,
          usage: null,
          responseText: null,
          workerResult: null,
          error: null,
          canRetry: !1,
          createdAt: existing?.createdAt ?? now5,
          updatedAt: now5,
          startedAt: null,
          completedAt: null,
          taskId,
          ...existing?.reusedSession ? { reusedSession: !0 } : {},
          ...existing?.resumeFallbackReason ? { resumeFallbackReason: existing.resumeFallbackReason } : {}
        };
        if (!call.childSessionId && (givenTaskId !== null || taskId.startsWith("review:"))) {
          let reuse = this.reusableChild(call, [callKind], taskId);
          call = {
            ...call,
            childSessionId: reuse.childSessionId,
            childHref: reuse.childSessionId ? sessionHref(reuse.childSessionId) : null,
            reusedSession: reuse.childSessionId !== null,
            resumeFallbackReason: reuse.fallback
          };
        }
        if (memberView && !memberView.available) {
          let errBody = makeErrorBody(
            "MODEL_NOT_AVAILABLE",
            `\u6240\u9009\u6A21\u578B ${member.model} \u5DF2\u4E0B\u67B6\u6216\u8BE5\u6E20\u9053\u65E0\u53EF\u7528 Key\uFF0C\u8BF7\u5207\u6362\u6E20\u9053\u6216\u6A21\u578B`,
            { detail: member.model, hint: memberView.unavailableReason ?? "model_unavailable" }
          );
          throw call = {
            ...call,
            status: "failed",
            error: errBody,
            canRetry: !1,
            startedAt: now5,
            completedAt: now5,
            durationMs: 0
          }, this.saveCall(call), this.safeEmit(caller.accountId, caller.sessionId, "collab.call.updated", { call }), new WorkbenchError("MODEL_NOT_AVAILABLE", errBody.message, { detail: member.model });
        }
        if (!await this.checkTurnCallLimit(caller, call, catalog.collabRuntimeConfig.maxCallsPerTurn)) {
          let errBody = makeErrorBody("CONFIRMATION_REQUIRED", "\u7528\u6237\u5DF2\u505C\u6B62\u672C\u8F6E\u540E\u7EED\u534F\u4F5C\u8C03\u7528\u3002");
          throw call = {
            ...call,
            status: "cancelled",
            error: errBody,
            canRetry: !0,
            completedAt: nowIso(),
            updatedAt: nowIso()
          }, this.saveCall(call), this.safeEmit(caller.accountId, caller.sessionId, "collab.call.updated", { call }), new WorkbenchError("CONFIRMATION_REQUIRED", errBody.message);
        }
        opts.waitForCompletion || this.requestedByCall.set(call.id, { member: input2.worker?.trim() || null, model: input2.model?.trim() || null, effort: input2.effort ?? null });
        let launched = this.enqueueOrStartDispatch(session, call, caller, catalog.collabRuntimeConfig, { deliverResult: !opts.waitForCompletion });
        return opts.waitForCompletion ? this.waitForCall(caller.accountId, launched.id) : launched;
      }
      waitForCall(accountId, callId) {
        let existing = this.store.getCall(accountId, callId);
        if (existing && (existing.status === "completed" || existing.status === "failed" || existing.status === "timed_out" || existing.status === "cancelled"))
          return Promise.resolve(existing);
        let promise2 = this.callCompletionPromises.get(callId);
        return promise2 || Promise.resolve(existing);
      }
      enqueueOrStartDispatch(parentSession, initialCall, caller, runtimeCfg, opts = {}) {
        let maxParallel = clampMaxParallelWorkers(runtimeCfg.maxParallelWorkers);
        opts.deliverResult && this.resultDeliveries.add(initialCall.id);
        let runningMap = this.runningDispatches.get(parentSession.id);
        runningMap || (runningMap = /* @__PURE__ */ new Map(), this.runningDispatches.set(parentSession.id, runningMap));
        let queue = this.queuedDispatches.get(parentSession.id);
        queue || (queue = [], this.queuedDispatches.set(parentSession.id, queue));
        let resolveCompletion, completionPromise = new Promise((resolve10) => {
          resolveCompletion = resolve10;
        });
        this.callCompletionPromises.set(initialCall.id, completionPromise), this.callCompletionResolvers.set(initialCall.id, resolveCompletion);
        let startTask = async () => {
          await this.runDispatchCall(parentSession, initialCall.id, runtimeCfg);
        };
        if (runningMap.size < maxParallel) {
          let now5 = nowIso(), runningCall = {
            ...initialCall,
            status: "running",
            queuePosition: null,
            startedAt: now5,
            updatedAt: now5
          };
          this.saveCall(runningCall), this.safeEmit(runningCall.accountId, runningCall.sessionId, "collab.call.updated", { call: runningCall });
          let abort = new AbortController();
          return runningMap.set(runningCall.id, abort), startTask(), runningCall;
        }
        let queuePosition = queue.length + 1, queuedCall = {
          ...initialCall,
          status: "queued",
          queuePosition,
          updatedAt: nowIso()
        };
        return this.saveCall(queuedCall), queue.push({
          callId: queuedCall.id,
          caller,
          execute: startTask,
          resolveCompletion
        }), this.safeEmit(queuedCall.accountId, queuedCall.sessionId, "collab.call.updated", { call: queuedCall }), queuedCall;
      }
      async runDispatchCall(parentSession, callId, runtimeCfg) {
        let call = this.store.getCall(parentSession.accountId, callId);
        if (!call) return;
        let runningMap = this.runningDispatches.get(parentSession.id), abort = runningMap?.get(callId);
        abort || (abort = new AbortController(), runningMap?.set(callId, abort));
        let now5 = nowIso();
        call = {
          ...call,
          status: "running",
          queuePosition: null,
          error: null,
          nextRetryAt: null,
          canRetry: !1,
          startedAt: call.startedAt ?? now5,
          updatedAt: now5,
          completedAt: null
        }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
        let timeoutMs = Math.max(1e3, (runtimeCfg.dispatchTimeoutSeconds || 3600) * 1e3), backoffs = runtimeCfg.retryBackoffSeconds ?? [2, 8], startedMs = Date.now(), attempt = 0, inUse = null;
        try {
          for (; ; ) {
            if (abort.signal.aborted)
              throw new WorkbenchError("INVALID_COMMAND", "\u5DE5\u4F5C\u8005\u4EFB\u52A1\u5DF2\u53D6\u6D88\u3002", { hint: "collab_cancelled" });
            try {
              let result2 = await this.deps.runChildTurn({
                accountId: call.accountId,
                callId: call.id,
                parentSession,
                role: call.role,
                memberId: call.memberId,
                model: call.model,
                channelId: call.channelId,
                effort: call.effort,
                permission: call.permission,
                title: `${call.kind === "review" ? "\u5BA1\u6838\u8005" : "\u5DE5\u4F5C\u8005"} \xB7 ${call.topic || summarizeText(call.prompt, 40)}`,
                prompt: call.prompt,
                memberIdentity: this.memberIdentityOf(call),
                useWorktree: call.worktreeMode === "auto",
                existingChildSessionId: call.childSessionId,
                reuse: call.reusedSession === !0,
                timeoutMs,
                signal: abort.signal,
                onChildReady: (childSessionId, info2) => {
                  inUse !== childSessionId && (this.releaseChild(inUse), this.markChildInUse(childSessionId), inUse = childSessionId), call = this.linkChild(call, childSessionId, info2);
                }
              }), changedFiles = await childChangedFiles(this.git(), call.worktreeMode, result2.worktreePath, result2.cwd), testSummary = extractTestSummary(result2.responseText), parsedFindings = call.kind === "review" ? parseReviewFindingsList(result2.responseText) : void 0, foundMustFixes = parsedFindings ? parsedFindings.filter((f) => f.severity === "must_fix").length : 0, passedReview = call.kind === "review" ? foundMustFixes === 0 : null, requiresUserDecision = call.kind === "review" && call.round >= 2 && foundMustFixes > 0, workerResult = {
                summary: summarizeText(result2.responseText),
                worktreePath: result2.worktreePath,
                branch: result2.branch,
                changedFiles,
                testSummary,
                ...parsedFindings ? { reviewFindings: parsedFindings, reviewPassed: passedReview } : {}
              };
              call = {
                ...call,
                status: "completed",
                childSessionId: result2.childSessionId,
                childHref: sessionHref(result2.childSessionId),
                reusedSession: result2.reusedSession,
                resumeFallbackReason: fallbackReasonOf(call, result2),
                responseText: result2.responseText,
                workerResult,
                ...requiresUserDecision ? { needsUserDecision: !0 } : {},
                usage: result2.usage,
                completedAt: nowIso(),
                updatedAt: nowIso(),
                durationMs: Date.now() - startedMs,
                error: null,
                nextRetryAt: null,
                canRetry: !1
              }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call }), this.emitUsageSummary(call.accountId, call.sessionId);
              break;
            } catch (err) {
              if (abort.signal.aborted) {
                call = {
                  ...call,
                  status: "cancelled",
                  queuePosition: null,
                  error: null,
                  nextRetryAt: null,
                  canRetry: !0,
                  completedAt: nowIso(),
                  updatedAt: nowIso(),
                  durationMs: Date.now() - startedMs
                }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
                break;
              }
              let errBody = toErrorBody(err), isTimeout = errBody.hint === "collab_timeout" || /timed out|超时/i.test(errBody.message);
              if (!isTimeout && TRANSIENT_ERROR_CODES.has(errBody.code) && !NON_RETRYABLE_ERROR_CODES.has(errBody.code) && attempt < backoffs.length) {
                let delaySec = backoffs[attempt];
                attempt += 1;
                let delayMs = delaySec * this.retryBackoffUnitMs;
                call = {
                  ...call,
                  status: "retrying",
                  retryCount: call.retryCount + 1,
                  nextRetryAt: new Date(Date.now() + delayMs).toISOString(),
                  error: errBody,
                  updatedAt: nowIso()
                }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call }), await sleep3(delayMs), call = { ...call, status: "running", nextRetryAt: null, updatedAt: nowIso() }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
                continue;
              }
              let canRetry = !NON_RETRYABLE_ERROR_CODES.has(errBody.code), finalError = isTimeout ? makeErrorBody("UPSTREAM_ERROR", `\u5DE5\u4F5C\u8005\u4EFB\u52A1\u8D85\u65F6\uFF08\u8D85\u8FC7 ${runtimeCfg.dispatchTimeoutSeconds} \u79D2\uFF09\uFF0C\u53EF\u70B9\u51FB\u91CD\u8BD5\u6216\u53D6\u6D88\u3002`, { hint: "collab_timeout" }) : errBody;
              call = {
                ...call,
                status: isTimeout ? "timed_out" : "failed",
                queuePosition: null,
                error: finalError,
                nextRetryAt: null,
                canRetry,
                completedAt: nowIso(),
                updatedAt: nowIso(),
                durationMs: Date.now() - startedMs
              }, this.saveCall(call), this.safeEmit(call.accountId, call.sessionId, "collab.call.updated", { call });
              break;
            }
          }
        } finally {
          this.releaseChild(inUse), runningMap?.delete(callId);
          let resolver = this.callCompletionResolvers.get(callId);
          resolver && (this.callCompletionResolvers.delete(callId), this.callCompletionPromises.delete(callId), resolver(call)), this.drainNextDispatch(parentSession, runtimeCfg), this.deliverCallResult(call);
        }
      }
      /**
       * 0.6.2 (C3): the structured outcome of an asynchronous dispatch / review (completed, failed,
       * timed out or cancelled) as a leader message, so the leader learns it without polling or the
       * client's `collab.call.updated` cards. Calls a tool call waited for are not delivered twice.
       */
      deliverCallResult(call) {
        if (!call || !this.resultDeliveries.has(call.id) || call.status !== "completed" && call.status !== "failed" && call.status !== "timed_out" && call.status !== "cancelled") return;
        this.resultDeliveries.delete(call.id);
        let requested = this.requestedByCall.get(call.id) ?? null;
        this.requestedByCall.delete(call.id);
        let text9 = buildCallResultMessage(call, requested);
        this.deps.deliverMessageToLeader(call.accountId, call.sessionId, text9).catch((err) => {
          this.logger.warn("[collab] delivering a worker result to the leader failed", err);
        });
      }
      drainNextDispatch(parentSession, runtimeCfg) {
        let maxParallel = clampMaxParallelWorkers(runtimeCfg.maxParallelWorkers), runningMap = this.runningDispatches.get(parentSession.id), queue = this.queuedDispatches.get(parentSession.id);
        if (!(!runningMap || !queue || queue.length === 0)) {
          for (; runningMap.size < maxParallel && queue.length > 0; ) {
            let next = queue.shift();
            runningMap.set(next.callId, new AbortController()), next.execute();
          }
          for (let i = 0; i < queue.length; i++) {
            let item = queue[i], existing = this.store.getCall(parentSession.accountId, item.callId);
            if (existing && existing.status === "queued" && existing.queuePosition !== i + 1) {
              let updated = { ...existing, queuePosition: i + 1, updatedAt: nowIso() };
              this.saveCall(updated), this.safeEmit(parentSession.accountId, parentSession.id, "collab.call.updated", { call: updated });
            }
          }
        }
      }
      // ── Call Retry, Cancel, Confirm, Review Decide (C4, C5) ────────────────────
      async retryCall(accountId, cmd) {
        let call = this.store.getCall(accountId, cmd.callId);
        if (!call || call.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "collaboration call not found");
        if (!call.canRetry && call.error && NON_RETRYABLE_ERROR_CODES.has(call.error.code))
          throw new WorkbenchError("INVALID_COMMAND", "this collaboration call cannot be retried directly; resolve the account or model error first");
        let session = this.workbenchStore.getSession(accountId, cmd.sessionId);
        if (!session) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let catalog = await this.refreshCatalogCache(accountId), retryInit = {
          ...call,
          retryCount: call.retryCount + 1,
          error: null,
          nextRetryAt: null,
          canRetry: !1,
          completedAt: null,
          updatedAt: nowIso()
        };
        return call.kind === "consult" ? { call: await this.executeConsultCall(session, retryInit, catalog.collabRuntimeConfig) } : { call: this.enqueueOrStartDispatch(
          session,
          retryInit,
          { accountId, sessionId: cmd.sessionId, turnId: call.turnId, toolUseId: call.toolUseId },
          catalog.collabRuntimeConfig,
          // 0.6.2 (C3): a retry from the card has no waiting tool call: the leader gets the outcome.
          { deliverResult: !0 }
        ) };
      }
      async cancelCall(accountId, cmd) {
        let call = this.store.getCall(accountId, cmd.callId);
        if (!call || call.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "collaboration call not found");
        let queue = this.queuedDispatches.get(cmd.sessionId);
        if (queue) {
          let idx = queue.findIndex((q10) => q10.callId === cmd.callId);
          if (idx >= 0) {
            let [removed] = queue.splice(idx, 1), now6 = nowIso(), cancelled2 = {
              ...call,
              status: "cancelled",
              queuePosition: null,
              canRetry: !0,
              completedAt: now6,
              updatedAt: now6
            };
            this.saveCall(cancelled2), this.safeEmit(accountId, cmd.sessionId, "collab.call.updated", { call: cancelled2 }), removed?.resolveCompletion(cancelled2), this.deliverCallResult(cancelled2);
            for (let i = 0; i < queue.length; i++) {
              let item = queue[i], qCall = this.store.getCall(accountId, item.callId);
              if (qCall && qCall.queuePosition !== i + 1) {
                let renumbered = { ...qCall, queuePosition: i + 1, updatedAt: nowIso() };
                this.saveCall(renumbered), this.safeEmit(accountId, cmd.sessionId, "collab.call.updated", { call: renumbered });
              }
            }
            return { call: cancelled2 };
          }
        }
        let abort = this.runningDispatches.get(cmd.sessionId)?.get(cmd.callId);
        abort && abort.abort();
        let now5 = nowIso(), cancelled = {
          ...call,
          status: "cancelled",
          queuePosition: null,
          canRetry: !0,
          completedAt: now5,
          updatedAt: now5
        };
        return this.saveCall(cancelled), this.safeEmit(accountId, cmd.sessionId, "collab.call.updated", { call: cancelled }), { call: cancelled };
      }
      async confirmCall(accountId, cmd) {
        let call = this.store.getCall(accountId, cmd.callId);
        if (!call || call.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "collaboration call not found");
        let allowed = cmd.decision === "allow";
        if (allowed) {
          let catalog = this.getCachedCatalog(accountId), batchSize = Math.max(1, catalog.collabRuntimeConfig.maxCallsPerTurn || 6);
          for (let [key, state2] of this.turnCallCounts)
            key.startsWith(`${cmd.sessionId}:`) && (state2.allowedCeiling += batchSize);
        }
        let waiter = this.pendingConfirmWaiters.get(cmd.callId);
        return waiter && (this.pendingConfirmWaiters.delete(cmd.callId), waiter.resolve(allowed)), { call: this.store.getCall(accountId, cmd.callId) ?? call };
      }
      async decideReview(accountId, cmd) {
        let call = this.store.getCall(accountId, cmd.callId);
        if (!call || call.sessionId !== cmd.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "collaboration review call not found");
        let updated = {
          ...call,
          needsUserDecision: !1,
          userDecision: cmd.decision,
          updatedAt: nowIso()
        };
        this.saveCall(updated), this.safeEmit(accountId, cmd.sessionId, "collab.call.updated", { call: updated });
        let decisionText = cmd.decision === "accept_anyway" ? `[\u5BA1\u6838\u88C1\u51B3] \u7528\u6237\u51B3\u5B9A\u76F4\u63A5\u91C7\u7528\u4EFB\u52A1\u300C${call.topic || call.id}\u300D\u7684\u5F53\u524D\u4EE3\u7801\uFF08\u5FFD\u7565\u5269\u4F59\u5BA1\u6838\u9879\uFF09\u3002` : cmd.decision === "continue_fix" ? `[\u5BA1\u6838\u88C1\u51B3] \u7528\u6237\u8981\u6C42\u7EE7\u7EED\u4FEE\u590D\u4EFB\u52A1\u300C${call.topic || call.id}\u300D\u7684\u5FC5\u6539\u95EE\u9898\uFF08must_fix\uFF09\u3002` : `[\u5BA1\u6838\u88C1\u51B3] \u7528\u6237\u51B3\u5B9A\u505C\u6B62\u5E76\u653E\u5F03\u4EFB\u52A1\u300C${call.topic || call.id}\u300D\u7684\u6539\u52A8\u3002`, messageId = await this.deps.deliverMessageToLeader(accountId, cmd.sessionId, decisionText);
        return { call: updated, messageId };
      }
      // ── Usage Aggregation (C7) & Session Snapshot ───────────────────────────────
      getSessionUsageSummary(accountId, sessionId2) {
        let session = this.workbenchStore.getSession(accountId, sessionId2), config2 = session ? this.getSessionConfig(accountId, sessionId2) : null, catalog = this.getCachedCatalog(accountId), entriesMap = /* @__PURE__ */ new Map(), leaderModel = config2?.leader?.model ?? session?.model ?? null, leaderCatalogEntry = (catalog.models ?? []).find((m) => m.id === leaderModel), leaderChannelId = config2?.leader?.channelId ?? leaderCatalogEntry?.channelId ?? null, leaderChannel = leaderChannelId ? catalog.channels.find((c10) => c10.id === leaderChannelId) ?? null : null, leaderEntry = {
          role: "leader",
          memberId: "leader",
          memberName: config2?.leader?.name ?? null,
          model: leaderModel,
          modelLabel: leaderCatalogEntry?.label ?? leaderModel ?? "\u9ED8\u8BA4",
          provider: leaderCatalogEntry?.provider ?? (leaderModel ? modelProviderOf(leaderModel) : "claude"),
          channelId: leaderChannelId,
          channelName: leaderChannel?.name ?? null,
          callCount: 0,
          inputTokens: 0,
          outputTokens: 0,
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
          totalTokens: 0,
          costUsd: null,
          durationMs: 0
        };
        entriesMap.set("leader:leader", leaderEntry);
        let leaderTurns = this.workbenchStore.listEvents(accountId, sessionId2, { kinds: ["turn.completed"], limit: 5e3 });
        for (let ev3 of leaderTurns)
          if (ev3.kind === "turn.completed") {
            if (leaderEntry.callCount += 1, typeof ev3.payload.durationMs == "number" && ev3.payload.durationMs > 0 && (leaderEntry.durationMs += ev3.payload.durationMs), ev3.payload.usage) {
              let inp = ev3.payload.usage.inputTokens || 0, out2 = ev3.payload.usage.outputTokens || 0, cr = ev3.payload.usage.cacheReadTokens || 0, cw2 = ev3.payload.usage.cacheWriteTokens || 0;
              leaderEntry.inputTokens += inp, leaderEntry.outputTokens += out2, leaderEntry.cacheReadTokens += cr, leaderEntry.cacheWriteTokens += cw2, leaderEntry.totalTokens += inp + out2 + cr + cw2;
            }
            typeof ev3.payload.costUsd == "number" && Number.isFinite(ev3.payload.costUsd) && (leaderEntry.costUsd = roundUsd((leaderEntry.costUsd ?? 0) + ev3.payload.costUsd));
          }
        let calls = this.store.listCallsOfSession(accountId, sessionId2);
        for (let c10 of calls) {
          let key = `${c10.role}:${c10.memberId}`, entry2 = entriesMap.get(key);
          entry2 || (entry2 = {
            role: c10.role,
            memberId: c10.memberId,
            memberName: c10.memberName,
            model: c10.model,
            modelLabel: c10.modelLabel,
            provider: c10.provider,
            channelId: c10.channelId,
            channelName: c10.channelName,
            callCount: 0,
            inputTokens: 0,
            outputTokens: 0,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
            totalTokens: 0,
            costUsd: null,
            durationMs: 0
          }, entriesMap.set(key, entry2)), (c10.status === "completed" || c10.usage) && (entry2.callCount += 1), typeof c10.durationMs == "number" && c10.durationMs > 0 && (entry2.durationMs += c10.durationMs), c10.usage && (entry2.inputTokens += c10.usage.inputTokens || 0, entry2.outputTokens += c10.usage.outputTokens || 0, entry2.cacheReadTokens += c10.usage.cacheReadTokens || 0, entry2.cacheWriteTokens += c10.usage.cacheWriteTokens || 0, entry2.totalTokens += c10.usage.totalTokens || (c10.usage.inputTokens || 0) + (c10.usage.outputTokens || 0) + (c10.usage.cacheReadTokens || 0) + (c10.usage.cacheWriteTokens || 0), typeof c10.usage.costUsd == "number" && Number.isFinite(c10.usage.costUsd) && (entry2.costUsd = roundUsd((entry2.costUsd ?? 0) + c10.usage.costUsd)));
        }
        let byRole = [...entriesMap.values()], totalInput = 0, totalOutput = 0, totalCacheRead = 0, totalCacheWrite = 0, totalTokens = 0, totalCost = null;
        for (let r of byRole)
          totalInput += r.inputTokens, totalOutput += r.outputTokens, totalCacheRead += r.cacheReadTokens, totalCacheWrite += r.cacheWriteTokens, totalTokens += r.totalTokens, r.costUsd !== null && (totalCost = roundUsd((totalCost ?? 0) + r.costUsd));
        return {
          sessionId: sessionId2,
          byRole,
          totals: {
            inputTokens: totalInput,
            outputTokens: totalOutput,
            cacheReadTokens: totalCacheRead,
            cacheWriteTokens: totalCacheWrite,
            totalTokens,
            costUsd: totalCost
          },
          updatedAt: nowIso()
        };
      }
      emitUsageSummary(accountId, sessionId2) {
        let usage = this.getSessionUsageSummary(accountId, sessionId2);
        return this.safeEmit(accountId, sessionId2, "collab.usage.updated", { usage }), usage;
      }
      async getSessionSnapshot(accountId, sessionId2) {
        let config2 = await this.getSessionConfigView(accountId, sessionId2), stored = this.store.listCallsOfSession(accountId, sessionId2), calls = this.deps.decorateCall ? stored.map(this.deps.decorateCall) : stored, decisions = this.store.listDecisionReportsOfSession(accountId, sessionId2), grants = this.store.listGrantsOfSession(accountId, sessionId2), usage = this.getSessionUsageSummary(accountId, sessionId2);
        return { config: config2, calls, decisions, grants, usage };
      }
      // ── Internal Persistence & Helpers ──────────────────────────────────────────
      saveCall(record4) {
        return this.store.getCall(record4.accountId, record4.id) ? this.store.updateCall(record4.accountId, record4.id, {
          turnId: record4.turnId,
          childSessionId: record4.childSessionId,
          childHref: record4.childHref,
          status: record4.status,
          queuePosition: record4.queuePosition,
          retryCount: record4.retryCount,
          maxRetries: record4.maxRetries,
          nextRetryAt: record4.nextRetryAt,
          durationMs: record4.durationMs,
          usage: record4.usage,
          responseText: record4.responseText,
          workerResult: record4.workerResult,
          error: record4.error,
          canRetry: record4.canRetry,
          needsUserDecision: record4.needsUserDecision,
          userDecision: record4.userDecision,
          startedAt: record4.startedAt,
          completedAt: record4.completedAt,
          reusedSession: record4.reusedSession,
          resumeFallbackReason: record4.resumeFallbackReason
        }) : this.store.insertCall(record4);
      }
      saveDecisionReport(report) {
        return this.store.getDecisionReport(report.accountId, report.id) ? this.store.updateDecisionReport(report.accountId, report.id, {
          title: report.title,
          consultIds: report.consultIds,
          status: report.status,
          items: report.items,
          markdown: report.markdown
        }) : this.store.insertDecisionReport(report);
      }
      saveGrant(grant) {
        return this.store.getGrant(grant.accountId, grant.id) ? this.store.updateGrant(grant.accountId, grant.id, {
          status: grant.status,
          approvalRequestId: grant.approvalRequestId,
          resolvedAt: grant.resolvedAt,
          revokedAt: grant.revokedAt
        }) : this.store.insertGrant(grant);
      }
      callIdFor(caller, prefix) {
        return caller.toolUseId ? stableUuid(`collab-${prefix}:${caller.accountId}:${caller.sessionId}:${caller.toolUseId}`) : newUuid();
      }
      async checkTurnCallLimit(caller, call, maxCallsPerTurn) {
        let limit = Math.max(1, maxCallsPerTurn || 6), turnKey = `${caller.sessionId}:${caller.turnId ?? "default"}`, state2 = this.turnCallCounts.get(turnKey);
        if (state2 || (state2 = { count: 0, allowedCeiling: limit }, this.turnCallCounts.set(turnKey, state2)), state2.count += 1, state2.count <= state2.allowedCeiling) return !0;
        let waitingCall = {
          ...call,
          status: "waiting_confirm",
          updatedAt: nowIso()
        };
        return this.saveCall(waitingCall), this.safeEmit(caller.accountId, caller.sessionId, "collab.call.updated", { call: waitingCall }), new Promise((resolve10) => {
          this.pendingConfirmWaiters.set(call.id, { callId: call.id, resolve: resolve10 });
        });
      }
      findTargetMember(config2, target) {
        let t2 = target.trim();
        return config2.members.find((m) => m.id === t2) ?? config2.members.find((m) => m.role === t2) ?? config2.members.find((m) => m.model === t2) ?? null;
      }
      /**
       * 0.6.2 (C2 / checklist A1): only the members the user configured can be called. `member` (a
       * member id, or for 0.6.1 compatibility a configured model id) and `model` must name a configured
       * member of `role` and agree with each other; with several members of the role and neither given
       * the call is refused (the leader assigns the work), with exactly one it is used. Refusals carry
       * a structured code in `hint` (collab/mcp.ts collabToolErrorPayload adds the member list).
       */
      resolveTargetMemberForCall(config2, view, role2, requestedMemberId, requestedModel) {
        let roleMembers = config2.members.filter((m) => m.role === role2), baseOf = (m) => view.members.find((v10) => v10.id === m.id)?.baseModel ?? null, runs2 = (m, model) => m.model === model || baseOf(m) === model, listText = roleMembers.length > 0 ? roleMembers.map((m) => `${m.id} (${view.members.find((v10) => v10.id === m.id)?.label ?? m.model}, ${m.model})`).join(", ") : "none", refuse2 = (hint, message, detail = null) => {
          throw new WorkbenchError("INVALID_COMMAND", `${message} Configured ${role2}s: ${listText}.`, { hint, detail });
        }, wantedId = requestedMemberId?.trim() || null, wantedModel = requestedModel?.trim() || null, chosen = null;
        if (wantedId && wantedId !== role2) {
          if (chosen = roleMembers.find((m) => m.id === wantedId) ?? null, !chosen) {
            let byModel = roleMembers.filter((m) => runs2(m, wantedId));
            byModel.length > 1 && refuse2("member_ambiguous", `"${wantedId}" is the model of several configured ${role2}s; pass a member id.`, wantedId), chosen = byModel[0] ?? null;
          }
          if (!chosen) {
            let other = config2.members.find((m) => m.id === wantedId);
            refuse2("member_not_configured", other ? `"${wantedId}" is a configured ${other.role}, not a ${role2}.` : `"${wantedId}" is not a configured ${role2} of this session.`, wantedId);
          }
        }
        if (wantedModel) {
          if (chosen)
            return runs2(chosen, wantedModel) || refuse2("member_model_conflict", `${chosen.id} runs ${chosen.model}, not "${wantedModel}".`, wantedModel), chosen;
          let matches = roleMembers.filter((m) => runs2(m, wantedModel));
          return matches.length > 1 && refuse2("member_ambiguous", `Several configured ${role2}s run "${wantedModel}"; pass a member id.`, wantedModel), matches.length === 0 && refuse2("model_not_configured", `"${wantedModel}" is not the model of any configured ${role2} of this session.`, wantedModel), matches[0];
        }
        if (chosen) return chosen;
        if (roleMembers.length === 0)
          throw new WorkbenchError(
            "INVALID_COMMAND",
            role2 === "collaborator" ? "No collaborator is configured for this session (0 collaborators selected)." : "No worker is configured for this session (0 workers selected).",
            { hint: `no_${role2}_configured` }
          );
        return roleMembers.length === 1 ? roleMembers[0] : refuse2("member_required", `${roleMembers.length} ${role2}s are configured; choose one and pass its member id.`);
      }
      findOriginalUserPrompt(accountId, sessionId2) {
        let latest = this.workbenchStore.listEvents(accountId, sessionId2, { kinds: ["message.user"], limit: 100 }).at(-1);
        return latest && latest.kind === "message.user" ? latest.payload.text : "";
      }
      safeEmit(accountId, sessionId2, kind, payload) {
        try {
          this.deps.emitHostEvent(accountId, sessionId2, kind, payload);
        } catch (err) {
          this.logger.warn(`[workbench-collab] failed to emit ${kind}`, err);
        }
      }
    };

export { CollabService, NON_RETRYABLE_ERROR_CODES, TRANSIENT_ERROR_CODES, buildCallResultMessage, buildIsolatedCollaboratorPrompt, buildWorkerPrompt, childChangedFiles, collabToolPolicy, collectWorktreeChangedFiles, defaultConclusionForStatus, extractTestSummary, fallbackReasonOf, parseReviewFindingsList, roundUsd, sleep3, summarizeText };
