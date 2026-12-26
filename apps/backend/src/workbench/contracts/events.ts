// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ATTACHMENT_REF_CHECK } from "./attachments";
import { AUTH_MODES } from "./auth";
import { BEHAVIOR_EVENT_CHECKS } from "./behaviors";
import { COLLAB_EVENT_CHECKS, COLLAB_EVENT_META, SESSION_COLLAB_CONFIG_CHECK } from "./collab";
import { c3 } from "./common";
import { WORKBENCH_ERROR_CODES } from "./errors";
import { EFFORT_LEVELS, PERMISSION_MODES, PERMISSION_REQUEST_KINDS, PERMISSION_RISKS, PERMISSION_SCOPES, STEER_PRIORITIES } from "./permissions";
import { REVIEW_UPDATED_PAYLOAD_CHECK } from "./review";
import { C5_EVENT_CHECKS, C5_EVENT_META } from "./wave5";
import { C6_EVENT_CHECKS, C6_EVENT_META } from "./wave6";

function checkEventPayload(kind, payload) {
  return EVENT_PAYLOAD_CHECKS[kind](payload, `${kind}.payload`);
}
let SESSION_STATES, CLIENT_KINDS, DIFF_COMMENTS_MAX, WORKSPACE_CHANGES_MAX, WORKSPACE_CHANGE_KINDS, DIFF_FILE_STATUSES, PREVIEW_SERVER_STATUSES, WORKTREE_NOTICES, SITE_REASONS, SIDE_STATES, SIDE_CLOSE_REASONS, SIDE_OUTPUT_KINDS, TURN_STOP_REASONS, SESSION_CONFIG_FIELDS, EVENT_KINDS, EVENT_KIND_LIST, str6, nstr3, nnum2, nint, strArr, clientRef, usageCheck, DIFF_COMMENT_CHECK, diffCommentCheck, taskUsage, engineSourceCheck, enginePositionCheck, errorBody, attachmentRef, fileMention, sessionStates, EVENT_PAYLOAD_CHECKS, envelopeCheck;










    SESSION_STATES = ["idle", "starting", "running", "waiting_approval", "stopping", "error", "archived"], CLIENT_KINDS = ["desktop", "web", "remote", "automation", "system"], DIFF_COMMENTS_MAX = 100, WORKSPACE_CHANGES_MAX = 500, WORKSPACE_CHANGE_KINDS = ["added", "modified", "deleted", "renamed"], DIFF_FILE_STATUSES = ["added", "modified", "deleted", "renamed", "binary"], PREVIEW_SERVER_STATUSES = ["starting", "running", "stopped", "failed"], WORKTREE_NOTICES = ["not_git_repository", "repo_has_no_commits", "repo_untrusted", "git_unavailable"], SITE_REASONS = ["unapproved_site", "classifier_fallback", "external_write"], SIDE_STATES = ["idle", "running", "closed"], SIDE_CLOSE_REASONS = ["user", "app_exit", "main_archived", "engine_failed"], SIDE_OUTPUT_KINDS = [
      "turn.started",
      "turn.completed",
      "assistant.delta",
      "assistant.message",
      "thinking.delta",
      "thinking.message",
      "tool.started",
      "tool.input",
      "tool.result",
      "message.retracted",
      "error",
      "notification",
      "engine.retry"
    ], TURN_STOP_REASONS = ["end_turn", "interrupted", "error", "max_turns", "max_budget", "max_tokens", "refusal", "other"], SESSION_CONFIG_FIELDS = ["model", "effort", "permissionMode", "authMode", "thinking", "ultracode", "additionalDirectories", "collabConfig"], EVENT_KINDS = {
      ...C5_EVENT_META,
      ...C6_EVENT_META,
      ...COLLAB_EVENT_META,
      "session.created": { durable: !0, fromRunner: !1 },
      "session.state": { durable: !0, fromRunner: !1 },
      "session.renamed": { durable: !0, fromRunner: !1 },
      "session.config": { durable: !0, fromRunner: !1 },
      // /clear, a rewind and their undo: which stored events are the conversation now (see ../history.ts).
      "conversation.reset": { durable: !0, fromRunner: !1 },
      "engine.ready": { durable: !0, fromRunner: !0 },
      "engine.commands": { durable: !0, fromRunner: !0 },
      "mcp.status": { durable: !1, fromRunner: !0 },
      "engine.retry": { durable: !1, fromRunner: !0 },
      "engine.exited": { durable: !0, fromRunner: !0 },
      "message.retracted": { durable: !0, fromRunner: !0 },
      "goal.updated": { durable: !0, fromRunner: !0 },
      "loop.updated": { durable: !0, fromRunner: !1 },
      "turn.started": { durable: !0, fromRunner: !0 },
      "turn.completed": { durable: !0, fromRunner: !0 },
      "message.user": { durable: !0, fromRunner: !1 },
      "message.delivered": { durable: !0, fromRunner: !0 },
      "queue.updated": { durable: !0, fromRunner: !1 },
      "assistant.delta": { durable: !1, fromRunner: !0 },
      "assistant.message": { durable: !0, fromRunner: !0 },
      "thinking.delta": { durable: !1, fromRunner: !0 },
      "thinking.message": { durable: !0, fromRunner: !0 },
      "tool.started": { durable: !0, fromRunner: !0 },
      "tool.input": { durable: !0, fromRunner: !0 },
      "tool.progress": { durable: !1, fromRunner: !0 },
      "tool.writing": { durable: !1, fromRunner: !0 },
      "tool.result": { durable: !0, fromRunner: !0 },
      "tool.denied": { durable: !0, fromRunner: !0 },
      "permission.requested": { durable: !0, fromRunner: !0 },
      "permission.resolved": { durable: !0, fromRunner: !0 },
      "tasks.updated": { durable: !0, fromRunner: !0 },
      "subagent.started": { durable: !0, fromRunner: !0 },
      "subagent.output": { durable: !1, fromRunner: !0 },
      "subagent.ended": { durable: !0, fromRunner: !0 },
      "background.task": { durable: !0, fromRunner: !0 },
      "context.usage": { durable: !0, fromRunner: !0 },
      "context.compaction": { durable: !0, fromRunner: !0 },
      "prompt.suggestion": { durable: !1, fromRunner: !0 },
      "workspace.changed": { durable: !1, fromRunner: !1 },
      "diff.stats": { durable: !0, fromRunner: !1 },
      "preview.server": { durable: !0, fromRunner: !1 },
      "page.opened": { durable: !0, fromRunner: !1 },
      "file.shown": { durable: !0, fromRunner: !1 },
      "file.edited": { durable: !0, fromRunner: !1 },
      "side.created": { durable: !1, fromRunner: !1 },
      "side.state": { durable: !1, fromRunner: !1 },
      "side.message": { durable: !1, fromRunner: !1 },
      "side.output": { durable: !1, fromRunner: !1 },
      "side.closed": { durable: !1, fromRunner: !1 },
      error: { durable: !0, fromRunner: !0 },
      notification: { durable: !0, fromRunner: !0 },
      "shell.command": { durable: !0, fromRunner: !1 },
      "review.updated": { durable: !0, fromRunner: !1 },
      "session.status": { durable: !0, fromRunner: !1 },
      "turn.summary": { durable: !0, fromRunner: !1 },
      "task.spawned": { durable: !0, fromRunner: !1 }
    }, EVENT_KIND_LIST = Object.keys(EVENT_KINDS), str6 = c3.string(), nstr3 = c3.nullable(c3.string()), nnum2 = c3.nullable(c3.number()), nint = c3.nullable(c3.number({ int: !0, min: 0 })), strArr = c3.array(c3.string()), clientRef = c3.object({ clientId: nstr3, kind: c3.oneOf(CLIENT_KINDS) }), usageCheck = c3.object({
      inputTokens: c3.number({ min: 0 }),
      outputTokens: c3.number({ min: 0 }),
      cacheReadTokens: c3.number({ min: 0 }),
      cacheWriteTokens: c3.number({ min: 0 })
    }), DIFF_COMMENT_CHECK = c3.object({
      path: c3.string({ min: 1, max: 1e3 }),
      line: c3.number({ int: !0, min: 1 }),
      endLine: c3.nullable(c3.number({ int: !0, min: 1 })),
      side: c3.literal("old", "new"),
      text: c3.string({ min: 1, max: 1e4 }),
      version: c3.nullable(c3.string({ max: 200 }))
    }), diffCommentCheck = DIFF_COMMENT_CHECK, taskUsage = c3.nullable(c3.object({ totalTokens: c3.number({ min: 0 }), toolUses: c3.number({ min: 0 }), durationMs: c3.number({ min: 0 }) })), engineSourceCheck = c3.object({ engineSessionId: c3.uuid(), atEngineRef: nstr3 }), enginePositionCheck = c3.object({ engineSessionId: c3.uuid(), engineVersion: nstr3, source: c3.nullable(engineSourceCheck) }), errorBody = {
      code: c3.oneOf(WORKBENCH_ERROR_CODES),
      message: str6,
      detail: nstr3,
      retryable: c3.boolean(),
      hint: nstr3,
      fields: c3.optional(c3.array(c3.object({ field: str6, reason: str6 }), { max: 100 }))
    }, attachmentRef = ATTACHMENT_REF_CHECK, fileMention = c3.object({ path: c3.string({ min: 1 }) }), sessionStates = c3.oneOf(SESSION_STATES), EVENT_PAYLOAD_CHECKS = {
      ...C5_EVENT_CHECKS,
      ...C6_EVENT_CHECKS,
      ...COLLAB_EVENT_CHECKS,
      "session.created": c3.object({
        sshEnvironmentId: c3.optional(c3.nullable(c3.uuid())),
        startedBySessionId: c3.optional(c3.nullable(c3.uuid())),
        role: c3.optional(c3.literal("lead", "side", "normal")),
        leadSessionId: c3.optional(c3.nullable(c3.uuid())),
        parentSessionId: c3.optional(c3.nullable(c3.uuid())),
        resolved: c3.optional(c3.nullable(c3.object({ at: c3.iso(), by: c3.literal("lead", "user", "host"), summary: str6 }))),
        scheduleTrigger: c3.optional(c3.nullable(c3.object({ scheduleId: c3.uuid(), runId: c3.uuid() }))),
        projectId: c3.uuid(),
        title: str6,
        cwd: str6,
        model: nstr3,
        effort: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
        permissionMode: c3.oneOf(PERMISSION_MODES),
        authMode: c3.oneOf(AUTH_MODES),
        runnerKind: c3.string({ min: 1 }),
        promptAdditions: c3.object({ enabled: c3.boolean(), version: nint }),
        forkedFrom: c3.nullable(c3.object({ sessionId: c3.uuid(), messageId: c3.uuid() })),
        engineSource: c3.optional(c3.nullable(engineSourceCheck)),
        additionalDirectories: c3.optional(c3.array(c3.string({ min: 1 }), { max: 64 })),
        worktreePath: c3.optional(nstr3),
        branch: c3.optional(nstr3),
        baseRef: c3.optional(nstr3),
        worktreeNotice: c3.optional(c3.nullable(c3.oneOf(WORKTREE_NOTICES))),
        noFolder: c3.optional(c3.boolean()),
        agent: c3.optional(nstr3),
        collabConfig: c3.optional(c3.nullable(SESSION_COLLAB_CONFIG_CHECK))
      }),
      "session.state": c3.object({ state: sessionStates, previous: c3.nullable(sessionStates), reason: nstr3 }),
      "session.renamed": c3.object({ title: str6, source: c3.literal("user", "auto") }),
      "conversation.reset": c3.object({
        resetId: c3.uuid(),
        action: c3.literal("clear", "rewind", "summarize", "undo", "redo"),
        messageId: c3.nullable(c3.uuid()),
        direction: c3.optional(c3.literal("from", "up_to")),
        summary: c3.optional(str6),
        trigger: nstr3,
        files: c3.nullable(c3.object({ changed: c3.number({ int: !0, min: 0 }), insertions: c3.number({ int: !0, min: 0 }), deletions: c3.number({ int: !0, min: 0 }), skipped: c3.number({ int: !0, min: 0 }) })),
        engine: enginePositionCheck,
        previous: enginePositionCheck,
        previousTitle: nstr3
      }),
      "session.config": c3.object({
        field: c3.oneOf(SESSION_CONFIG_FIELDS),
        value: nstr3,
        previous: nstr3,
        phase: c3.literal("requested", "applied", "rejected"),
        commandId: c3.nullable(c3.uuid()),
        error: c3.nullable(c3.object(errorBody))
      }),
      "engine.ready": c3.object({
        engineSessionId: c3.string({ min: 1 }),
        engineVersion: nstr3,
        model: nstr3,
        permissionMode: nstr3,
        cwd: str6,
        tools: strArr,
        slashCommands: strArr,
        skills: strArr,
        agents: strArr,
        mcpServers: c3.array(c3.object({ name: str6, status: str6 })),
        capabilities: strArr,
        memoryFiles: c3.optional(c3.array(c3.object({ path: str6, memoryType: str6, loadReason: str6 })))
      }),
      "engine.commands": c3.object({
        commands: c3.array(c3.object({
          name: c3.string({ min: 1, max: 200 }),
          description: c3.string({ max: 400 }),
          argumentHint: c3.string({ max: 200 }),
          aliases: c3.array(c3.string({ max: 200 }), { max: 20 }),
          builtin: c3.boolean()
        }), { max: 500 })
      }),
      "mcp.status": c3.object({
        servers: c3.array(c3.object({
          name: str6,
          status: str6,
          error: nstr3,
          tools: c3.array(c3.object({ name: str6, description: nstr3, readOnly: c3.optional(c3.boolean()), destructive: c3.optional(c3.boolean()) }), { max: 500 })
        }), { max: 200 })
      }),
      "engine.retry": c3.object({
        attempt: c3.number({ int: !0, min: 0 }),
        maxRetries: c3.number({ int: !0, min: 0 }),
        delayMs: c3.number({ min: 0 }),
        httpStatus: nint,
        code: c3.oneOf(WORKBENCH_ERROR_CODES),
        noResponse: c3.optional(c3.boolean())
      }),
      "message.retracted": c3.object({
        blocks: c3.array(c3.object({ messageId: c3.uuid(), blockIndex: c3.number({ int: !0, min: 0 }) }), { max: 5e3 }),
        toolUseIds: c3.array(c3.string({ min: 1 }), { max: 5e3 })
      }),
      "loop.updated": c3.object({
        loop: c3.nullable(c3.object({ prompt: str6, everyMinutes: nint, rounds: c3.number({ int: !0, min: 0 }), nextAt: c3.nullable(c3.iso()), note: nstr3 })),
        reason: c3.string({ min: 1, max: 40 })
      }),
      "goal.updated": c3.object({
        goal: c3.nullable(c3.object({ condition: c3.string({ min: 1, max: 2e3 }), iterations: c3.number({ int: !0, min: 0 }), lastReason: c3.nullable(c3.string({ max: 2e3 })) }))
      }),
      "engine.exited": c3.object({ reason: c3.literal("closed", "crashed", "killed"), exitCode: c3.nullable(c3.number({ int: !0 })), signal: nstr3 }),
      "turn.started": c3.object({ trigger: c3.literal("user", "steer", "engine"), userMessageId: c3.nullable(c3.uuid()) }),
      "turn.completed": c3.object({
        stopReason: c3.oneOf(TURN_STOP_REASONS),
        durationMs: nnum2,
        durationApiMs: nnum2,
        numTurns: nint,
        usage: c3.nullable(usageCheck),
        costUsd: nnum2,
        errorCode: c3.nullable(c3.oneOf(WORKBENCH_ERROR_CODES))
      }),
      "message.user": c3.object({
        messageId: c3.uuid(),
        text: str6,
        attachments: c3.array(attachmentRef, { max: 50 }),
        mentions: c3.array(fileMention, { max: 200 }),
        delivery: c3.literal("turn", "steer"),
        priority: c3.nullable(c3.oneOf(STEER_PRIORITIES)),
        status: c3.literal("sent", "queued"),
        client: clientRef,
        queueItemId: c3.nullable(c3.uuid()),
        diffComments: c3.optional(c3.array(diffCommentCheck, { max: DIFF_COMMENTS_MAX }))
      }),
      "message.delivered": c3.object({ messageId: c3.uuid() }),
      "queue.updated": c3.object({
        items: c3.array(c3.object({
          itemId: c3.uuid(),
          text: str6,
          attachments: c3.array(attachmentRef, { max: 50 }),
          mentions: c3.array(fileMention, { max: 200 }),
          createdAt: c3.iso(),
          client: clientRef
        }), { max: 100 }),
        reason: c3.literal("added", "updated", "removed", "sent")
      }),
      "assistant.delta": c3.object({ messageId: c3.uuid(), blockIndex: c3.number({ int: !0, min: 0 }), text: str6 }),
      "assistant.message": c3.object({
        messageId: c3.uuid(),
        blockIndex: c3.number({ int: !0, min: 0 }),
        text: str6,
        model: nstr3,
        parentToolUseId: nstr3,
        engineRef: nstr3
      }),
      "thinking.delta": c3.object({ messageId: c3.uuid(), blockIndex: c3.number({ int: !0, min: 0 }), text: str6 }),
      "thinking.message": c3.object({ messageId: c3.uuid(), blockIndex: c3.number({ int: !0, min: 0 }), text: str6, parentToolUseId: nstr3 }),
      "tool.started": c3.object({ toolUseId: c3.string({ min: 1 }), name: c3.string({ min: 1 }), messageId: c3.nullable(c3.uuid()), parentToolUseId: nstr3 }),
      "tool.input": c3.object({ toolUseId: c3.string({ min: 1 }), name: c3.string({ min: 1 }), input: c3.json(), parentToolUseId: nstr3 }),
      "tool.progress": c3.object({ toolUseId: c3.string({ min: 1 }), elapsedSeconds: c3.number({ min: 0 }) }),
      "tool.result": c3.object({ toolUseId: c3.string({ min: 1 }), isError: c3.boolean(), content: str6, truncated: c3.boolean(), parentToolUseId: nstr3,
        // What an edit changed in the file, with its line numbers; images are in the attachment store.
        diff: c3.optional(c3.array(c3.object({ oldStart: c3.number({ min: 0 }), newStart: c3.number({ min: 0 }), lines: strArr }))),
        images: c3.optional(c3.array(c3.object({ attachmentId: c3.uuid(), name: str6, mimeType: str6, size: c3.number({ min: 0 }) })))
      }),
      // An action refused without a card (auto mode's check, a deny rule): the reason belongs to that tool call.
      "tool.denied": c3.object({
        toolUseId: c3.string({ min: 1 }),
        toolName: str6,
        reasonType: nstr3,
        reasonCode: nstr3,
        reason: c3.nullable(c3.string({ max: 2e3 })),
        message: c3.string({ max: 4e3 }),
        agentId: nstr3,
        /** The folder the call was made in: an allowance holds only there. */
        cwd: c3.optional(str6),
        /** Allowed once after the refusal: the message of the user that says so. */
        allowedBy: c3.optional(c3.uuid())
      }),
      "permission.requested": c3.object({
        requestId: c3.uuid(),
        kind: c3.oneOf(PERMISSION_REQUEST_KINDS),
        toolName: c3.string({ min: 1 }),
        toolUseId: nstr3,
        input: c3.json(),
        title: nstr3,
        description: nstr3,
        blockedPath: nstr3,
        decisionReason: nstr3,
        suggestions: strArr,
        risk: c3.optional(c3.oneOf(PERMISSION_RISKS)),
        riskReason: c3.optional(c3.string({ max: 2e3 })),
        site: c3.optional(c3.string({ min: 1, max: 255 })),
        siteReason: c3.optional(c3.oneOf(SITE_REASONS)),
        // The allow options of the site card, at most two.
        siteScopes: c3.optional(c3.array(c3.oneOf(PERMISSION_SCOPES), { max: 2 })),
        alwaysRules: c3.optional(c3.nullable(strArr)),
        // Mode the "allow all edits this session" answer switches to; absent or null = not offered.
        sessionGrant: c3.optional(c3.nullable(c3.oneOf(["acceptEdits"]))),
        // Folder the "allow this folder for this session" answer adds to the session; absent = not offered.
        folderGrant: c3.optional(nstr3),
        sessionMode: c3.optional(c3.nullable(c3.oneOf(["acceptEdits"]))),
        suppressAlways: c3.optional(c3.boolean()),
        defaultToNo: c3.optional(c3.boolean()),
        askRule: c3.optional(nstr3),
        decisionReasonType: c3.optional(nstr3),
        agentId: c3.optional(nstr3),
        mcpServer: c3.optional(c3.nullable(c3.object({ name: str6, source: str6 })))
      }),
      "permission.resolved": c3.object({
        requestId: c3.uuid(),
        decision: c3.literal("allow", "deny", "cancelled"),
        scope: c3.literal("once", "session", "always", null),
        resolvedBy: clientRef,
        resolvedAt: c3.iso(),
        reason: c3.literal("answered", "rule", "mode", "interrupted", "session_closed", "engine_cancelled"),
        rules: strArr,
        message: nstr3,
        answers: c3.optional(c3.record(c3.string({ max: 1e4 }))),
        response: c3.optional(c3.string({ max: 1e4 }))
      }),
      "tasks.updated": c3.object({
        items: c3.array(c3.object({ id: str6, content: str6, activeForm: nstr3, status: c3.literal("pending", "in_progress", "completed") }), { max: 500 }),
        toolUseId: c3.optional(nstr3),
        tokens: c3.optional(c3.nullable(c3.number({ min: 0 })))
      }),
      "subagent.started": c3.object({
        taskId: c3.string({ min: 1 }),
        toolUseId: nstr3,
        description: str6,
        subagentType: nstr3,
        background: c3.boolean(),
        parentTaskId: nstr3
      }),
      "subagent.output": c3.object({ taskId: c3.string({ min: 1 }), summary: nstr3, lastToolName: nstr3, usage: taskUsage }),
      "subagent.ended": c3.object({
        taskId: c3.string({ min: 1 }),
        status: c3.literal("completed", "failed", "stopped"),
        summary: nstr3,
        outputFile: nstr3,
        usage: taskUsage
      }),
      "background.task": c3.object({
        taskId: c3.string({ min: 1 }),
        taskType: c3.literal("shell", "workflow", "other"),
        status: c3.literal("running", "completed", "failed", "stopped"),
        description: str6,
        toolUseId: nstr3,
        outputFile: nstr3,
        parentTaskId: c3.optional(nstr3)
      }),
      "context.usage": c3.object({
        usedTokens: c3.nullable(c3.number({ min: 0 })),
        contextWindow: c3.nullable(c3.number({ min: 0 })),
        percent: c3.nullable(c3.number({ min: 0 })),
        categories: c3.array(c3.object({ name: str6, tokens: c3.number({ min: 0 }), id: c3.optional(str6), kind: c3.optional(str6) })),
        source: c3.literal("turn", "engine_report"),
        // Only in a report of an engine that knows them: whether and from how many tokens it compacts by itself, and what the rows hold.
        autoCompact: c3.optional(c3.boolean()),
        compactAt: c3.optional(c3.nullable(c3.number({ min: 0 }))),
        groups: c3.optional(c3.array(c3.object({ id: str6, count: c3.number({ min: 0 }), items: c3.array(c3.object({ name: str6, tokens: c3.number({ min: 0 }), count: c3.optional(c3.number({ min: 0 })) })) })))
      }),
      "context.compaction": c3.object({
        phase: c3.literal("started", "completed", "failed"),
        trigger: c3.literal("auto", "manual"),
        preTokens: c3.nullable(c3.number({ min: 0 })),
        postTokens: c3.nullable(c3.number({ min: 0 })),
        error: nstr3
      }),
      "prompt.suggestion": c3.object({ text: str6 }),
      "workspace.changed": c3.object({
        changes: c3.array(c3.object({ path: c3.string({ min: 1 }), change: c3.oneOf(WORKSPACE_CHANGE_KINDS), oldPath: nstr3 }), { max: WORKSPACE_CHANGES_MAX }),
        truncated: c3.boolean(),
        source: c3.literal("watch", "tool", "git")
      }),
      "diff.stats": c3.object({
        baseRef: nstr3,
        branch: c3.optional(nstr3),
        files: c3.array(c3.object({
          path: c3.string({ min: 1 }),
          oldPath: nstr3,
          status: c3.oneOf(DIFF_FILE_STATUSES),
          additions: c3.nullable(c3.number({ int: !0, min: 0 })),
          deletions: c3.nullable(c3.number({ int: !0, min: 0 })),
          version: c3.optional(c3.nullable(c3.string({ max: 200 })))
        }), { max: WORKSPACE_CHANGES_MAX }),
        totals: c3.object({ files: c3.number({ int: !0, min: 0 }), additions: c3.number({ int: !0, min: 0 }), deletions: c3.number({ int: !0, min: 0 }) }),
        truncated: c3.boolean(),
        version: c3.optional(c3.nullable(c3.string({ max: 200 })))
      }),
      "preview.server": c3.object({
        serverId: c3.string({ min: 1, max: 200 }),
        status: c3.oneOf(PREVIEW_SERVER_STATUSES),
        url: c3.nullable(c3.string({ max: 2e3 })),
        port: c3.nullable(c3.number({ int: !0, min: 1, max: 65535 })),
        command: nstr3,
        source: c3.literal("engine", "user"),
        exitCode: c3.nullable(c3.number({ int: !0 })),
        name: c3.optional(c3.nullable(c3.string({ max: 200 }))),
        error: c3.optional(c3.nullable(c3.string({ max: 2e3 }))),
        preferredPort: c3.optional(c3.nullable(c3.number({ int: !0, min: 1, max: 65535 }))),
        attached: c3.optional(c3.boolean()),
        toolUseId: c3.optional(nstr3)
      }),
      // A document the user changed in the app, and when Claude has read it again (files/documents.ts).
      "file.edited": c3.object({ path: c3.string({ min: 1, max: 4e3 }), seen: c3.boolean(), toolUseId: c3.optional(nstr3) }),
      // The next piece of a text that is being written; `offset` tells a reader that came late.
      "tool.writing": c3.object({ toolUseId: c3.string({ min: 1, max: 200 }), path: c3.string({ min: 1, max: 4e3 }), offset: c3.number({ int: !0, min: 0 }), text: c3.string() }),
      // Files Claude put in front of the user (files/mcp.ts); the bytes of a picture are in the attachment store only.
      "file.shown": c3.object({
        toolUseId: nstr3,
        // A document has no bytes yet when it is opened.
        as: c3.oneOf(["files", "document"]),
        title: c3.nullable(c3.string({ max: 200 })),
        caption: c3.nullable(c3.string({ max: 500 })),
        files: c3.array(c3.object({
          path: c3.string({ min: 1, max: 4e3 }),
          name: c3.string({ min: 1, max: 260 }),
          size: c3.nullable(c3.number({ int: !0, min: 0 })),
          image: c3.nullable(c3.object({ attachmentId: c3.uuid(), name: c3.string({ max: 200 }), mimeType: c3.string({ max: 100 }), size: c3.number({ int: !0, min: 0 }) }))
        }), { max: 10 })
      }),
      "page.opened": c3.object({
        toolUseId: nstr3,
        url: c3.string({ min: 1, max: 4e3 }),
        title: c3.nullable(c3.string({ max: 300 })),
        image: c3.nullable(c3.object({ attachmentId: c3.uuid(), name: c3.string({ max: 200 }), mimeType: c3.string({ max: 100 }), size: c3.number({ int: !0, min: 0 }) }))
      }),
      "side.created": c3.object({ sideId: c3.uuid(), atMessageId: c3.uuid(), title: c3.string({ min: 1, max: 200 }) }),
      "side.state": c3.object({ sideId: c3.uuid(), state: c3.oneOf(SIDE_STATES), previous: c3.nullable(c3.oneOf(SIDE_STATES)) }),
      "side.message": c3.object({ sideId: c3.uuid(), messageId: c3.uuid(), text: c3.string({ max: 2e5 }) }),
      "side.output": (value, path107) => {
        let base7 = c3.object({ sideId: c3.uuid(), kind: c3.oneOf(SIDE_OUTPUT_KINDS), payload: c3.json() })(value, path107);
        if (base7) return base7;
        let v10 = value;
        return EVENT_PAYLOAD_CHECKS[v10.kind](v10.payload, `${path107}.payload`);
      },
      "side.closed": c3.object({ sideId: c3.uuid(), reason: c3.oneOf(SIDE_CLOSE_REASONS) }),
      error: c3.object({ ...errorBody, scope: c3.literal("turn", "session", "engine") }),
      notification: c3.object({ level: c3.literal("info", "warning", "error"), key: str6, text: str6, source: c3.literal("engine", "host"), params: c3.optional(c3.record(c3.string({ max: 200 }))), memories: c3.optional(c3.array(c3.object({ path: c3.nullable(c3.string({ max: 1e3 })), scope: c3.literal("personal", "team", "organization"), text: c3.optional(c3.string({ max: 2e3 })) }), { max: 20 })) }),
      "shell.command": c3.object({
        sessionId: c3.uuid(),
        commandId: c3.uuid(),
        command: c3.string({ min: 1, max: 8e3 }),
        output: c3.string({ max: 2e5 }),
        exitCode: c3.nullable(c3.number({ int: !0 })),
        timedOut: c3.boolean(),
        durationMs: c3.number({ min: 0 }),
        cwd: str6,
        source: c3.literal("user")
      }),
      "review.updated": REVIEW_UPDATED_PAYLOAD_CHECK,
      "session.status": BEHAVIOR_EVENT_CHECKS["session.status"],
      "turn.summary": BEHAVIOR_EVENT_CHECKS["turn.summary"],
      "task.spawned": BEHAVIOR_EVENT_CHECKS["task.spawned"]
    }, envelopeCheck = c3.object({
      v: c3.literal(1),
      id: c3.uuid(),
      sessionId: c3.uuid(),
      accountId: c3.account(),
      seq: c3.number({ int: !0, min: 1 }),
      ts: c3.iso(),
      turnId: c3.nullable(c3.uuid()),
      kind: c3.string({ min: 1 })
    });

export { CLIENT_KINDS, DIFF_COMMENTS_MAX, DIFF_COMMENT_CHECK, DIFF_FILE_STATUSES, EVENT_KINDS, EVENT_KIND_LIST, EVENT_PAYLOAD_CHECKS, PREVIEW_SERVER_STATUSES, SESSION_CONFIG_FIELDS, SESSION_STATES, SIDE_CLOSE_REASONS, SIDE_OUTPUT_KINDS, SIDE_STATES, SITE_REASONS, TURN_STOP_REASONS, WORKSPACE_CHANGES_MAX, WORKSPACE_CHANGE_KINDS, WORKTREE_NOTICES, attachmentRef, checkEventPayload, clientRef, diffCommentCheck, envelopeCheck, errorBody, fileMention, nint, nnum2, nstr3, sessionStates, str6, strArr, taskUsage, usageCheck };
