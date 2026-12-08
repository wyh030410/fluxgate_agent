// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { configuredMemberRefs, renderRoleMembersInline } from "./roster";
import { summarizeText } from "./service";
import { COLLAB_DECISION_ITEM_STATUSES, COLLAB_PERMISSION_LEVELS } from "../contracts/collab";
import { makeErrorBody } from "../contracts/errors";
import { DEFAULT_COLLAB_RUNTIME_CONFIG, clampMaxParallelWorkers } from "../contracts/models";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { toErrorBody } from "../errors";
import { updateSdkMcpToolDescription } from "../orchestrator/mcp";

function consultCollaboratorToolDescription(roster) {
  return [
    "Synchronously consult an independent collaborator model. When collaborators are configured, discuss every new task with them before you edit files or dispatch work, and discuss more deeply on architecture, database/contract changes, multi-option trade-offs, complex root causes, and high-risk changes.",
    "Pass only the specific question and objective factual background (do NOT include your own draft proposal).",
    `At most ${roster?.limits.discussionRounds ?? DEFAULT_COLLAB_RUNTIME_CONFIG.discussionRounds} rounds per topic; after finishing discussion you MUST call \`report_decisions\`.`,
    "Later calls to the same collaborator continue its existing conversation (it remembers earlier rounds); pass `new_thread: true` only to start an unrelated discussion.",
    "Collaborators always run at the highest effort of their model; `effort` is ignored for them.",
    `Configured collaborators (pass \`collaborator\` = member ID; required when more than one is configured): ${renderRoleMembersInline(roster ?? null, "collaborator")}.`,
    "Only these members can be used; `model` is optional and must be the model of one of them."
  ].join(" ");
}
function dispatchWorkerToolDescription(roster) {
  return [
    'Dispatch an implementation (`kind: "work"`) or code review (`kind: "review"`, max 2 rounds) task to a configured worker model in an isolated git worktree.',
    `Up to ${roster?.limits.maxParallelWorkers ?? clampMaxParallelWorkers(void 0)} workers run in parallel per session; additional tasks queue automatically.`,
    "With several workers, decide yourself which worker takes each task from their models and providers, and run independent tasks in parallel on different workers.",
    "Independent tasks each get their own worker session and worktree. To add to or rework an earlier task, pass its `task_id` (returned by that call): the same worker session and worktree continue.",
    "Without `wait: true` the call returns at once and the result arrives later as a `[\u534F\u4F5C\u4EFB\u52A1\u7ED3\u679C]` message.",
    `Configured workers (pass \`worker\` = member ID; required when more than one worker is configured): ${renderRoleMembersInline(roster ?? null, "worker")}.`,
    "Only these members can be used (a review may also go to a collaborator: pass its member ID as `worker`); `model` is optional and must be the model of one of them."
  ].join(" ");
}
function collabToolErrorCode(body6) {
  return body6.hint && COLLAB_ERROR_GUIDE[body6.hint] ? body6.hint : body6.code === "MODEL_NOT_AVAILABLE" ? "model_unavailable" : body6.code === "CONFIRMATION_REQUIRED" ? "call_limit_declined" : "call_failed";
}
function collabToolErrorPayload(body6, toolName, roster) {
  let code = collabToolErrorCode(body6), guide = COLLAB_ERROR_GUIDE[code], failedAction = toolName === "consult_collaborator" ? "Tell the user plainly that the collaborator call failed, then continue without its opinion (retry once only when retryable is true)." : "Tell the user plainly that the call failed, then continue the work yourself (retry once only when retryable is true).";
  return {
    code,
    retryable: guide ? guide.retryable : RETRYABLE_ERROR_CODES.has(body6.code),
    message: body6.message,
    configuredMembers: configuredMemberRefs(roster),
    recommendedAction: guide ? guide.action : failedAction,
    errorCode: body6.code,
    hint: body6.hint ?? null,
    detail: body6.detail ?? null
  };
}
function okReply(data) {
  return { content: [{ type: "text", text: JSON.stringify({ ok: !0, data }, null, 2) }] };
}
function requestedOf(rawArgs, memberKey) {
  let text9 = (v10) => typeof v10 == "string" && v10.trim() ? v10.trim() : null;
  return {
    member: text9(rawArgs[memberKey]),
    model: text9(rawArgs.model),
    effort: typeof rawArgs.effort == "string" && EFFORT_LEVELS.includes(rawArgs.effort) ? rawArgs.effort : null
  };
}
function actualOf(call) {
  return {
    memberId: call.memberId,
    role: call.role,
    memberName: call.memberName,
    model: call.model,
    modelLabel: call.modelLabel,
    provider: call.provider,
    channelId: call.channelId,
    channelName: call.channelName,
    effort: call.effort,
    effortAdjustedFrom: call.effortAdjustedFrom
  };
}
function buildCollabSdkMcpServer(sdk, collab, caller, opts = {}) {
  let dispatcher = new CollabToolDispatcher(collab, opts), roster = safeRoster(collab, caller.accountId, caller.sessionId);
  return sdk.createSdkMcpServer({
    name: COLLAB_MCP_SERVER_NAME,
    version: "1.0.0",
    alwaysLoad: !0,
    tools: [
      sdk.tool(
        "consult_collaborator",
        consultCollaboratorToolDescription(roster),
        {
          question: external_exports.string().optional().describe("Specific question for the collaborator."),
          background: external_exports.string().optional().describe("Objective factual background (do NOT include your own draft proposal)."),
          collaborator: external_exports.string().optional().describe('Configured collaborator member ID (e.g. "collaborator-1"); required when more than one collaborator is configured.'),
          model: external_exports.string().optional().describe("Optional: the model of a configured collaborator (models outside the configuration are refused)."),
          effort: external_exports.string().optional().describe("Ignored for collaborators: they always run at the highest effort of their model."),
          round: external_exports.number().optional().describe("Discussion round number (1 or 2)."),
          topic: external_exports.string().optional().describe("Short discussion topic title."),
          new_thread: external_exports.boolean().optional().describe("Start a new discussion in a fresh collaborator session (default false: continue the existing conversation with this collaborator).")
        },
        async (args, extra) => {
          let toolUseId = typeof extra?.toolUseId == "string" ? extra.toolUseId : null;
          return dispatcher.invoke({ ...caller, toolUseId }, "consult_collaborator", args ?? {});
        }
      ),
      sdk.tool(
        "dispatch_worker",
        dispatchWorkerToolDescription(roster),
        {
          title: external_exports.string().optional().describe("Short task title."),
          task: external_exports.string().optional().describe("Self-contained task specification with clear boundaries."),
          files: external_exports.array(external_exports.string()).optional().describe("Target file paths or module directories."),
          acceptance: external_exports.string().optional().describe("Acceptance criteria and verification commands."),
          worker: external_exports.string().optional().describe('Configured worker member ID (e.g. "worker-1"); required when more than one worker is configured.'),
          model: external_exports.string().optional().describe("Optional: the model of a configured worker (models outside the configuration are refused)."),
          effort: external_exports.string().optional().describe("Thinking effort: low | medium | high | xhigh | max."),
          kind: external_exports.string().optional().describe('"work" (default) or "review".'),
          review_round: external_exports.number().optional().describe('Review round number (1 or 2) when kind is "review".'),
          target_call_id: external_exports.string().optional().describe("Call ID of the worker output being reviewed."),
          wait: external_exports.boolean().optional().describe("Whether to wait synchronously for worker completion."),
          task_id: external_exports.string().optional().describe("taskId of an earlier dispatch to add to or rework: continues the same worker session and worktree. Omit for an independent task.")
        },
        async (args, extra) => {
          let toolUseId = typeof extra?.toolUseId == "string" ? extra.toolUseId : null;
          return dispatcher.invoke({ ...caller, toolUseId }, "dispatch_worker", args ?? {});
        }
      ),
      sdk.tool(
        "grant_role_permission",
        "Request or grant higher permissions for a collaborator or worker (`read_only`, `edit_worktree`, `edit_and_command`, `follow_leader`). Auto-approves at or below the session ceiling; prompts the user above the ceiling.",
        {
          target: external_exports.string().optional().describe('Target member ID (e.g. "collaborator-1", "worker-1") or role ("collaborator", "worker").'),
          permission: external_exports.string().optional().describe("Target permission: read_only | edit_worktree | edit_and_command | follow_leader."),
          reason: external_exports.string().optional().describe("Concise explanation of why the elevated permission is needed."),
          scope: external_exports.string().optional().describe('"session" (default) or "once".')
        },
        async (args, extra) => {
          let toolUseId = typeof extra?.toolUseId == "string" ? extra.toolUseId : null;
          return dispatcher.invoke({ ...caller, toolUseId }, "grant_role_permission", args ?? {});
        }
      ),
      sdk.tool(
        "report_decisions",
        "Output the mandatory structured decision checklist table after every collaborator discussion. Pending user decisions (`pending_user`) are automatically pinned to the top for user selection.",
        {
          title: external_exports.string().optional().describe("Discussion report title."),
          topic: external_exports.string().optional().describe("Discussion topic title (alias for title)."),
          items: external_exports.array(external_exports.any()).optional().describe('Decision items: `{ id?, topic (or point), leader_view?, collaborator_view, conclusion?, status (or leader_decision): "agreed" | "adopted_collaborator" | "rejected" | "verified" | "pending_user", reason, option_a?, option_b? }`.')
        },
        async (args, extra) => {
          let toolUseId = typeof extra?.toolUseId == "string" ? extra.toolUseId : null;
          return dispatcher.invoke({ ...caller, toolUseId }, "report_decisions", args ?? {});
        }
      )
    ]
  });
}
function safeRoster(collab, accountId, sessionId2) {
  try {
    return collab.rosterFor(accountId, sessionId2);
  } catch {
    return null;
  }
}
function createCollabEngineBinding(collab, opts = {}) {
  let sdk = null, load = opts.loadSdk ?? (() => Promise.resolve().then(() => (init_sdk(), sdk_exports))), activeServers = /* @__PURE__ */ new Map(), refresh = (entry2) => {
    let roster = safeRoster(collab, entry2.accountId, entry2.sessionId);
    updateSdkMcpToolDescription(entry2.server, "consult_collaborator", consultCollaboratorToolDescription(roster)), updateSdkMcpToolDescription(entry2.server, "dispatch_worker", dispatchWorkerToolDescription(roster));
  };
  return collab.onRosterChanged((accountId, sessionId2) => {
    let entry2 = activeServers.get(`${accountId}:${sessionId2}`);
    entry2 && refresh(entry2);
  }), {
    async loadSdk() {
      return sdk ??= await load(), sdk;
    },
    /** Catalog refresh (runtime.ts): labels, availability and runtime limits may have changed. */
    updateToolModels(accountId, _models) {
      for (let entry2 of activeServers.values())
        entry2.accountId === accountId && refresh(entry2);
    },
    mcpServers(spec) {
      if (spec.automation || opts.enabled && !opts.enabled(spec)) return;
      if (!sdk) throw new Error("Collab MCP SDK must be loaded before building mcpServers");
      let server2 = buildCollabSdkMcpServer(sdk, collab, { accountId: spec.accountId, sessionId: spec.sessionId }, { waitForDispatch: opts.waitForDispatch });
      return activeServers.set(`${spec.accountId}:${spec.sessionId}`, { accountId: spec.accountId, sessionId: spec.sessionId, server: server2 }), {
        [COLLAB_MCP_SERVER_NAME]: server2
      };
    },
    autoAllowedTools: COLLAB_AUTO_ALLOWED_TOOLS
  };
}
let COLLAB_MCP_SERVER_NAME, COLLAB_TOOL_NAMES, COLLAB_AUTO_ALLOWED_TOOLS, COLLAB_ERROR_GUIDE, RETRYABLE_ERROR_CODES, CollabToolDispatcher;









    COLLAB_MCP_SERVER_NAME = "fluxgate_collab", COLLAB_TOOL_NAMES = [
      "consult_collaborator",
      "dispatch_worker",
      "grant_role_permission",
      "report_decisions"
    ], COLLAB_AUTO_ALLOWED_TOOLS = COLLAB_TOOL_NAMES.map(
      (name40) => `mcp__${COLLAB_MCP_SERVER_NAME}__${name40}`
    );
    COLLAB_ERROR_GUIDE = {
      invalid_arguments: { retryable: !0, action: "Fix the arguments as described and call the tool again." },
      member_not_configured: { retryable: !0, action: "Call again with `collaborator` / `worker` set to the id of one of configuredMembers (matching role); members outside this list cannot be used." },
      model_not_configured: { retryable: !0, action: "Only the models of configuredMembers can be used: pass the id of the member you want instead of an unconfigured model." },
      member_model_conflict: { retryable: !0, action: "The member and the model refer to different members: pass only the member id (or only a model that member runs)." },
      member_required: { retryable: !0, action: "Several members of this role are configured: choose one yourself by model and provider and pass its id." },
      member_ambiguous: { retryable: !0, action: "Several configured members use this model: pass the member id instead of the model." },
      no_worker_configured: { retryable: !1, action: "No worker is configured in this session: do the implementation yourself, or ask the user to add a worker in the collaboration settings." },
      no_collaborator_configured: { retryable: !1, action: "No collaborator is configured in this session: continue without a discussion." },
      model_unavailable: { retryable: !1, action: "This member's model is unavailable: use another available configured member, or tell the user to switch the member's model in the collaboration settings." },
      call_limit_declined: { retryable: !1, action: "The user declined further collaboration calls in this turn: do not call collaboration tools again in this turn; continue yourself or ask the user." },
      collab_disabled: { retryable: !1, action: "Collaboration Mode is off for this session: continue the work yourself." },
      max_discussion_rounds_exceeded: { retryable: !1, action: "Call `report_decisions` now to summarize the discussion." },
      max_review_rounds_exceeded: { retryable: !1, action: "Handle the remaining fixes yourself or ask the user to decide." },
      collab_timeout: { retryable: !0, action: "Tell the user plainly that the member timed out, then retry once or continue without it." },
      collab_cancelled: { retryable: !1, action: "The call was cancelled: do not retry unless the user asks." }
    }, RETRYABLE_ERROR_CODES = /* @__PURE__ */ new Set(["RATE_LIMITED", "UPSTREAM_OVERLOADED", "UPSTREAM_ERROR", "NETWORK_ERROR", "ENGINE_CRASHED"]);
    CollabToolDispatcher = class {
      collab;
      waitForDispatch;
      validationFailures = /* @__PURE__ */ new Map();
      constructor(collab, opts = {}) {
        this.collab = collab, this.waitForDispatch = opts.waitForDispatch ?? !1;
      }
      async invoke(caller, toolName, rawArgs) {
        let bareName = toolName.startsWith(`mcp__${COLLAB_MCP_SERVER_NAME}__`) ? toolName.slice(`mcp__${COLLAB_MCP_SERVER_NAME}__`.length) : toolName, failKey = `${caller.sessionId}:${bareName}`;
        try {
          switch (bareName) {
            case "consult_collaborator": {
              let question = typeof rawArgs.question == "string" ? rawArgs.question.trim() : "";
              if (!question)
                return this.validationError(caller, bareName, "consult_collaborator requires a non-empty string parameter `question`.");
              if (rawArgs.effort !== void 0 && (typeof rawArgs.effort != "string" || !EFFORT_LEVELS.includes(rawArgs.effort)))
                return this.validationError(caller, bareName, `Invalid \`effort\` "${String(rawArgs.effort)}". Allowed values: ${EFFORT_LEVELS.join(", ")}.`);
              if (rawArgs.round !== void 0 && (typeof rawArgs.round != "number" || !Number.isInteger(rawArgs.round) || rawArgs.round < 1))
                return this.validationError(caller, bareName, "`round` must be a positive integer (1 or 2).");
              if (rawArgs.new_thread !== void 0 && typeof rawArgs.new_thread != "boolean")
                return this.validationError(caller, bareName, "`new_thread` must be a boolean.");
              this.validationFailures.delete(failKey);
              let requested = requestedOf(rawArgs, "collaborator"), call = await this.collab.consultCollaborator(caller, {
                collaborator: requested.member ?? void 0,
                model: requested.model ?? void 0,
                effort: requested.effort ?? void 0,
                question,
                background: typeof rawArgs.background == "string" ? rawArgs.background : void 0,
                round: typeof rawArgs.round == "number" ? rawArgs.round : void 0,
                topic: typeof rawArgs.topic == "string" ? rawArgs.topic : void 0,
                newThread: rawArgs.new_thread === !0
              });
              return okReply({
                callId: call.id,
                status: call.status,
                memberId: call.memberId,
                // 0.6.2 (C3): what the leader asked for next to what actually ran.
                requested,
                actual: actualOf(call),
                ...requested.effort && requested.effort !== call.effort ? { effortNote: `The requested effort "${requested.effort}" was ignored: collaborators always run at the highest effort of their model (${call.effort ?? "none: the model takes no effort"}).` } : {},
                childSessionId: call.childSessionId,
                continuedEarlierDiscussion: call.reusedSession === !0,
                ...call.resumeFallbackReason ? { resumeFallbackReason: call.resumeFallbackReason } : {},
                model: call.model,
                channelId: call.channelId,
                effort: call.effort,
                effortAdjustedFrom: call.effortAdjustedFrom,
                round: call.round,
                response: call.responseText,
                summary: call.responseText ? summarizeText(call.responseText) : null,
                reminder: "Discussion round complete. Remember to call `report_decisions` once your discussion on this topic ends."
              });
            }
            case "dispatch_worker": {
              let title2 = typeof rawArgs.title == "string" ? rawArgs.title.trim() : "", task = typeof rawArgs.task == "string" ? rawArgs.task.trim() : "";
              if (!title2)
                return this.validationError(caller, bareName, "dispatch_worker requires a non-empty string parameter `title`.");
              if (!task)
                return this.validationError(caller, bareName, "dispatch_worker requires a non-empty string parameter `task`.");
              if (rawArgs.effort !== void 0 && (typeof rawArgs.effort != "string" || !EFFORT_LEVELS.includes(rawArgs.effort)))
                return this.validationError(caller, bareName, `Invalid \`effort\` "${String(rawArgs.effort)}". Allowed values: ${EFFORT_LEVELS.join(", ")}.`);
              if (rawArgs.kind !== void 0 && rawArgs.kind !== "work" && rawArgs.kind !== "review")
                return this.validationError(caller, bareName, 'Invalid `kind`: must be `"work"` or `"review"`.');
              if (rawArgs.task_id !== void 0 && (typeof rawArgs.task_id != "string" || !rawArgs.task_id.trim() || rawArgs.task_id.trim().length > 200))
                return this.validationError(caller, bareName, "`task_id` must be a non-empty string of at most 200 characters (the taskId an earlier dispatch_worker call returned).");
              this.validationFailures.delete(failKey);
              let requested = requestedOf(rawArgs, "worker"), waited = this.waitForDispatch || rawArgs.wait === !0, call = await this.collab.dispatchWorker(
                caller,
                {
                  worker: requested.member ?? void 0,
                  model: requested.model ?? void 0,
                  effort: requested.effort ?? void 0,
                  title: title2,
                  task,
                  files: Array.isArray(rawArgs.files) ? rawArgs.files.filter((x2) => typeof x2 == "string") : void 0,
                  acceptance: typeof rawArgs.acceptance == "string" ? rawArgs.acceptance : void 0,
                  kind: rawArgs.kind === "review" ? "review" : "work",
                  review_round: typeof rawArgs.review_round == "number" ? rawArgs.review_round : void 0,
                  target_call_id: typeof rawArgs.target_call_id == "string" ? rawArgs.target_call_id : void 0,
                  task_id: typeof rawArgs.task_id == "string" ? rawArgs.task_id : void 0
                },
                { waitForCompletion: waited }
              ), finished = call.status === "completed" || call.status === "failed" || call.status === "timed_out" || call.status === "cancelled";
              return okReply({
                callId: call.id,
                status: call.status,
                queuePosition: call.queuePosition,
                taskId: call.taskId ?? call.id,
                continuedEarlierTask: call.reusedSession === !0,
                ...call.resumeFallbackReason ? { resumeFallbackReason: call.resumeFallbackReason } : {},
                memberId: call.memberId,
                role: call.role,
                // 0.6.2 (C3): what the leader asked for next to what actually runs.
                requested,
                actual: actualOf(call),
                ...!waited && !finished ? { resultDelivery: "The result (status, changed files, test summary) arrives later as a [\u534F\u4F5C\u4EFB\u52A1\u7ED3\u679C] message; you do not need to poll." } : {},
                ...call.error ? { error: { code: call.error.code, message: call.error.message } } : {},
                model: call.model,
                effort: call.effort,
                effortAdjustedFrom: call.effortAdjustedFrom,
                childSessionId: call.childSessionId,
                worktreePath: call.workerResult?.worktreePath ?? null,
                branch: call.workerResult?.branch ?? null,
                response: call.responseText,
                summary: call.workerResult?.summary ?? (call.responseText ? summarizeText(call.responseText) : null),
                workerResult: call.workerResult,
                round: call.round,
                needsUserDecision: call.needsUserDecision ?? !1
              });
            }
            case "grant_role_permission": {
              let target = typeof rawArgs.target == "string" ? rawArgs.target.trim() : "", permission = typeof rawArgs.permission == "string" ? rawArgs.permission.trim() : "", reason = typeof rawArgs.reason == "string" ? rawArgs.reason.trim() : "";
              if (!target)
                return this.validationError(caller, bareName, 'grant_role_permission requires a non-empty `target` (member ID or role name such as "collaborator-1" or "worker-1").');
              if (!COLLAB_PERMISSION_LEVELS.includes(permission))
                return this.validationError(caller, bareName, `Invalid \`permission\` "${permission}". Must be one of: ${COLLAB_PERMISSION_LEVELS.join(", ")}.`);
              if (!reason)
                return this.validationError(caller, bareName, "grant_role_permission requires a non-empty `reason`.");
              this.validationFailures.delete(failKey);
              let res = await this.collab.grantRolePermission(caller, {
                target,
                permission,
                reason,
                scope: rawArgs.scope === "once" ? "once" : "session"
              });
              return okReply(res);
            }
            case "report_decisions": {
              if (!Array.isArray(rawArgs.items) || rawArgs.items.length === 0)
                return this.validationError(
                  caller,
                  bareName,
                  "report_decisions requires a non-empty `items` array where each item has `{ topic (or point), collaborator_view, status (or leader_decision), reason }`."
                );
              for (let i = 0; i < rawArgs.items.length; i++) {
                let item = rawArgs.items[i];
                if (!item || typeof item != "object")
                  return this.validationError(caller, bareName, `items[${i}] must be an object.`);
                if (!(typeof item.topic == "string" ? item.topic.trim() : typeof item.point == "string" ? item.point.trim() : ""))
                  return this.validationError(caller, bareName, `items[${i}].topic (or point) must be a non-empty string.`);
                if (!(typeof item.collaboratorView == "string" ? item.collaboratorView.trim() : typeof item.collaborator_view == "string" ? item.collaborator_view.trim() : ""))
                  return this.validationError(caller, bareName, `items[${i}].collaborator_view must be a non-empty string.`);
                let status2 = typeof item.status == "string" ? item.status : typeof item.leader_decision == "string" ? item.leader_decision : "";
                if (!COLLAB_DECISION_ITEM_STATUSES.includes(status2))
                  return this.validationError(
                    caller,
                    bareName,
                    `items[${i}].status "${status2}" is invalid. Allowed values: ${COLLAB_DECISION_ITEM_STATUSES.join(", ")}.`
                  );
                if (typeof item.reason != "string" || !item.reason.trim())
                  return this.validationError(caller, bareName, `items[${i}].reason must be a non-empty string explaining the decision.`);
              }
              this.validationFailures.delete(failKey);
              let report = await this.collab.reportDecisions(caller, {
                title: typeof rawArgs.title == "string" ? rawArgs.title : void 0,
                topic: typeof rawArgs.topic == "string" ? rawArgs.topic : void 0,
                items: rawArgs.items
              });
              return okReply({
                reportId: report.id,
                title: report.title,
                itemCount: report.items.length,
                pendingUserCount: report.items.filter((x2) => x2.status === "pending_user").length,
                markdown: report.markdown
              });
            }
            default:
              return this.errorReply(caller, bareName, makeErrorBody("INVALID_COMMAND", `Unknown collaboration tool: ${bareName}`, { hint: "invalid_arguments" }));
          }
        } catch (err) {
          return this.errorReply(caller, bareName, toErrorBody(err));
        }
      }
      /** 0.6.2 (C3): every failed call answers with the same structured error (code, retryable, members, next step). */
      errorReply(caller, toolName, body6, extra = {}) {
        let error48 = { ...collabToolErrorPayload(body6, toolName, this.rosterOf(caller)), ...extra };
        return {
          content: [{ type: "text", text: JSON.stringify({ ok: !1, error: error48 }, null, 2) }],
          isError: !0
        };
      }
      rosterOf(caller) {
        try {
          return this.collab.rosterFor(caller.accountId, caller.sessionId);
        } catch {
          return null;
        }
      }
      validationError(caller, toolName, detail) {
        let failKey = `${caller.sessionId}:${toolName}`, attempt = (this.validationFailures.get(failKey) ?? 0) + 1;
        this.validationFailures.set(failKey, attempt);
        let canSelfCorrect = attempt <= 2, message = canSelfCorrect ? `Parameter validation error (self-correction attempt ${attempt}/2): ${detail} Please fix the arguments and call the tool again.` : `Parameter validation failed after 2 self-correction attempts: ${detail} Do not retry with invalid parameters.`;
        return this.errorReply(caller, toolName, makeErrorBody("INVALID_COMMAND", message, { detail, hint: "invalid_arguments" }), {
          ...canSelfCorrect ? {} : { retryable: !1, recommendedAction: "Do not retry with invalid parameters; continue without this call." },
          selfCorrectionAttempt: attempt,
          maxSelfCorrections: 2
        });
      }
    };

export { COLLAB_AUTO_ALLOWED_TOOLS, COLLAB_ERROR_GUIDE, COLLAB_MCP_SERVER_NAME, COLLAB_TOOL_NAMES, CollabToolDispatcher, RETRYABLE_ERROR_CODES, actualOf, buildCollabSdkMcpServer, collabToolErrorCode, collabToolErrorPayload, consultCollaboratorToolDescription, createCollabEngineBinding, dispatchWorkerToolDescription, okReply, requestedOf, safeRoster };
