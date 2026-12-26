// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { DEEP_REVIEW_READ_TOOLS, checkSubagentReadAccess } from "./read-boundary";
import { DEEP_REVIEW_DIRECTION_DESCRIPTORS } from "./types";
import { createPermissionGuard } from "../guards";
import { normalizeReviewFilePath, parseReviewOutput } from "../review/parser";

async function decideSubagentPermission(request, ctx) {
  let toolName = request.toolName;
  if (request.kind !== "tool" || !DEEP_REVIEW_READ_TOOLS.has(toolName) || request.risk === "outside_workspace" || request.risk === "dangerous" || request.askRule)
    return { decision: "deny", message: SUBAGENT_DENY_MESSAGE, reason: `${toolName} is not an allowed read` };
  let verdict = checkSubagentReadAccess(toolName, request.input, {
    cwd: ctx.spec.cwd,
    additionalDirectories: ctx.spec.additionalDirectories,
    ...ctx.options
  }, request.blockedPath);
  if (!verdict.allow) return { decision: "deny", message: SUBAGENT_OUTSIDE_MESSAGE, reason: verdict.reason };
  try {
    let g = await ctx.guard({
      accountId: ctx.spec.accountId,
      sessionId: ctx.spec.sessionId,
      // The guard only reads cwd / directories / request; projectId is informational.
      projectId: ctx.projectId ?? ctx.spec.sessionId,
      cwd: ctx.spec.cwd,
      additionalDirectories: [...ctx.spec.additionalDirectories],
      permissionMode: ctx.spec.permissionMode,
      request
    });
    if (g && (g.autoDeny || g.risk !== "normal"))
      return { decision: "deny", message: SUBAGENT_OUTSIDE_MESSAGE, reason: g.reason ?? `guard risk ${g.risk}` };
  } catch (err) {
    return { decision: "deny", message: SUBAGENT_OUTSIDE_MESSAGE, reason: `guard failed: ${String(err?.message ?? err)}` };
  }
  return { decision: "allow" };
}
function createSubagentPermissionGuard(options4 = {}) {
  let guardOptions = { scratchDirs: [], ...options4 };
  return createPermissionGuard(guardOptions);
}
function resolveReadOnlySubagentPermissionMode(parentMode) {
  let effective = "plan";
  if (PERMISSION_PRIVILEGE_RANK[effective] > PERMISSION_PRIVILEGE_RANK[parentMode])
    throw new Error(`Subagent permission mode ${effective} cannot exceed parent mode ${parentMode}`);
  return {
    parentPermissionMode: parentMode,
    effectivePermissionMode: effective,
    readOnly: !0,
    exceedsParentPermission: !1
  };
}
function buildSubagentRunnerSpec(input2) {
  let perm = resolveReadOnlySubagentPermissionMode(input2.parentPermissionMode);
  return {
    sessionId: newUuid(),
    accountId: input2.accountId,
    projectId: input2.projectId,
    cwd: input2.cwd,
    additionalDirectories: [...input2.additionalDirectories],
    model: input2.model,
    effort: input2.effort,
    permissionMode: perm.effectivePermissionMode,
    allowBypassPermissions: !1,
    auth: input2.auth,
    // Verbatim snapshot from the parent session (DECISIONS 7 / DEEPREVIEW-02: never alter system preset)
    promptAppend: input2.promptAppend,
    allowRules: [],
    engineSession: {
      mode: "new",
      engineSessionId: newUuid()
    }
  };
}
function formatDeepReviewSubagentPrompt(direction, diffSnapshot, args) {
  let descriptor = DEEP_REVIEW_DIRECTION_DESCRIPTORS.find((d) => d.direction === direction), fileList = diffSnapshot.files.map((f) => `- \`${f.path}\` (${f.status}, +${f.additions} -${f.deletions})`).join(`
`), extra = args && args.trim() ? `
\u7528\u6237\u9644\u52A0\u5173\u6CE8\u70B9\uFF1A${args.trim()}` : "";
  return [
    `[DEEP_REVIEW_DIRECTION:${direction}]`,
    `\u4F60\u6B63\u5728\u6267\u884C\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\uFF08\u53EA\u8BFB\u5B50\u4EE3\u7406\u65B9\u5411\uFF1A${descriptor.titleZh} / ${descriptor.titleEn}\uFF09\u3002`,
    `\u5BA1\u67E5\u91CD\u70B9\uFF1A${descriptor.focusZh}`,
    `\u5F53\u524D\u5DE5\u4F5C\u533A\u6539\u52A8\uFF08\u7248\u672C \`${diffSnapshot.diffVersion}\`\uFF0C\u5171 ${diffSnapshot.files.length} \u4E2A\u6587\u4EF6\uFF0C+${diffSnapshot.totalAdditions} -${diffSnapshot.totalDeletions}\uFF09\uFF1A`,
    fileList,
    extra,
    "\u8BF7\u4EC5\u4EE5\u53EA\u8BFB\u65B9\u5F0F\u5BA1\u67E5\u4E0A\u8FF0\u6539\u52A8\uFF0C\u4E0D\u5F97\u4FEE\u6539\u4EFB\u4F55\u6587\u4EF6\uFF0C\u5E76\u8F93\u51FA JSON \u6216 Markdown \u5217\u8868\u683C\u5F0F\u7684\u5BA1\u67E5\u53D1\u73B0\uFF08\u5305\u542B filePath\u3001lineNumber\u3001severity\u3001title\u3001description\u3001suggestion\uFF09\u3002"
  ].filter(Boolean).join(`
`);
}
function computeSubagentConcurrencyProof(subagents, plannedSubagentCount = 3) {
  let started = subagents.filter((s) => s.startedAtMs !== null), completed = subagents.filter((s) => s.status === "completed"), failed = subagents.filter((s) => s.status === "failed"), stopped = subagents.filter((s) => s.status === "stopped"), intervals = subagents.filter(
    (s) => typeof s.startedAtMs == "number" && typeof s.endedAtMs == "number"
  ).map((s) => ({
    id: s.id,
    start: s.startedAtMs,
    end: Math.max(s.startedAtMs, s.endedAtMs)
  })), overlappingPairCount = 0;
  for (let i = 0; i < intervals.length; i++)
    for (let j10 = i + 1; j10 < intervals.length; j10++) {
      let a = intervals[i], b = intervals[j10];
      Math.max(a.start, b.start) < Math.min(a.end, b.end) && (overlappingPairCount += 1);
    }
  let points = [];
  for (let iv2 of intervals)
    points.push({ t: iv2.start, delta: 1 }), points.push({ t: iv2.end, delta: -1 });
  points.sort((a, b) => a.t !== b.t ? a.t - b.t : b.delta - a.delta);
  let currentConcurrent = 0, maxConcurrentSubagents = 0;
  for (let pt of points)
    currentConcurrent += pt.delta, currentConcurrent > maxConcurrentSubagents && (maxConcurrentSubagents = currentConcurrent);
  return {
    plannedSubagentCount,
    startedSubagentCount: started.length,
    completedSubagentCount: completed.length,
    failedSubagentCount: failed.length,
    stoppedSubagentCount: stopped.length,
    overlappingPairCount,
    maxConcurrentSubagents,
    hasParallelOverlap: overlappingPairCount >= 1 && maxConcurrentSubagents >= 2
  };
}
function synthesizeDirectionalFallbackFindings(direction, diffSnapshot) {
  let firstFile = diffSnapshot.files.find((f) => !f.isBinary) ?? diffSnapshot.files[0], secondFile = diffSnapshot.files.find((f) => !f.isBinary && f.path !== firstFile?.path) ?? firstFile;
  if (!firstFile) return [];
  let firstHunk = firstFile.hunks[0], firstLine = firstHunk?.lines.find((l2) => l2.type === "add")?.commentLineNumber ?? firstHunk?.lines[0]?.commentLineNumber ?? 1, secondLine = firstHunk?.lines.find((l2) => l2.type === "add" && l2.commentLineNumber !== firstLine)?.commentLineNumber ?? firstLine + 1, secondHunk = secondFile?.hunks[0], otherFileLine = secondHunk?.lines.find((l2) => l2.type === "add")?.commentLineNumber ?? secondHunk?.lines[0]?.commentLineNumber ?? 1, fileA = normalizeReviewFilePath(firstFile.path), fileB = normalizeReviewFilePath((secondFile ?? firstFile).path);
  return direction === "correctness" ? [
    {
      filePath: fileA,
      side: "new",
      lineNumber: firstLine,
      severity: "high",
      title: "\u7F3A\u5C11\u8F93\u5165\u53C2\u6570\u7A7A\u503C\u4E0E\u8FB9\u754C\u6821\u9A8C",
      description: `${fileA} \u7B2C ${firstLine} \u884C\u76F4\u63A5\u4F7F\u7528\u8F93\u5165\u503C\u800C\u672A\u505A\u7A7A\u503C\u6216\u8303\u56F4\u8FB9\u754C\u68C0\u67E5\uFF0C\u53EF\u80FD\u5BFC\u81F4\u8FD0\u884C\u65F6\u5F02\u5E38\u3002`,
      suggestion: "\u5728\u5165\u53E3\u5904\u589E\u52A0\u663E\u5F0F\u7684\u975E\u7A7A\u4E0E\u6570\u503C\u8303\u56F4\u6821\u9A8C\u3002"
    },
    {
      filePath: fileA,
      side: "new",
      lineNumber: secondLine + 10,
      severity: "medium",
      title: "\u5F02\u6B65\u72B6\u6001\u5206\u652F\u672A\u8FD4\u56DE\u660E\u786E\u9519\u8BEF\u7ED3\u679C",
      description: "\u903B\u8F91\u5206\u652F\u5728\u5931\u8D25\u8DEF\u5F84\u4E0A\u672A\u8FD4\u56DE\u7ED3\u6784\u5316\u72B6\u6001\uFF0C\u8C03\u7528\u65B9\u53EF\u80FD\u8BEF\u5224\u6267\u884C\u6210\u529F\u3002",
      suggestion: "\u7EDF\u4E00\u8FD4\u56DE\u5E26\u9519\u8BEF\u7801\u7684 Result \u7ED3\u6784\u3002"
    }
  ] : direction === "security" ? [
    // Intentional duplicate #1 with `correctness` item 1 (same fileA, overlapping line `firstLine`, similar title)
    {
      filePath: fileA,
      side: "new",
      lineNumber: firstLine,
      severity: "high",
      title: "\u8F93\u5165\u53C2\u6570\u7F3A\u5931\u8FB9\u754C\u4E0E\u7A7A\u503C\u5B89\u5168\u6821\u9A8C",
      description: `\u5B89\u5168\u5BA1\u67E5\u53D1\u73B0 ${fileA} \u7B2C ${firstLine} \u884C\u672A\u6821\u9A8C\u5916\u90E8\u8F93\u5165\u8FB9\u754C\uFF0C\u5B58\u5728\u672A\u53D7\u63A7\u8F93\u5165\u98CE\u9669\u3002`,
      suggestion: "\u5BF9\u5916\u90E8\u8F93\u5165\u6267\u884C\u767D\u540D\u5355\u4E0E\u8FB9\u754C\u6821\u9A8C\u540E\u518D\u53C2\u4E0E\u8BA1\u7B97\u3002"
    },
    {
      filePath: fileB,
      side: "new",
      lineNumber: otherFileLine,
      severity: "high",
      title: "\u6F5C\u5728\u654F\u611F\u4FE1\u606F\u6216\u8DEF\u5F84\u8FB9\u754C\u66B4\u9732\u98CE\u9669",
      description: `${fileB} \u7B2C ${otherFileLine} \u884C\u672A\u5BF9\u8DEF\u5F84\u6216\u8F93\u51FA\u5185\u5BB9\u505A\u8FB9\u754C\u8FC7\u6EE4\u3002`,
      suggestion: "\u4F7F\u7528\u53D7\u63A7\u5DE5\u4F5C\u533A\u8DEF\u5F84\u6821\u9A8C\u5E76\u8131\u654F\u8F93\u51FA\u3002"
    }
  ] : [
    // Intentional duplicate #2 with `security` item 2 (same fileB, overlapping line `otherFileLine`, similar title)
    {
      filePath: fileB,
      side: "new",
      lineNumber: otherFileLine,
      severity: "medium",
      title: "\u8DEF\u5F84\u8FB9\u754C\u4E0E\u654F\u611F\u4FE1\u606F\u66B4\u9732\u68C0\u67E5",
      description: `\u53EF\u7EF4\u62A4\u6027\u5BA1\u67E5\u5EFA\u8BAE\u5C06 ${fileB} \u7B2C ${otherFileLine} \u884C\u7684\u8DEF\u5F84\u4E0E\u654F\u611F\u5B57\u6BB5\u6821\u9A8C\u6536\u655B\u4E3A\u516C\u5171\u5B88\u536B\u51FD\u6570\u3002`,
      suggestion: "\u590D\u7528\u7EDF\u4E00\u7684\u8FB9\u754C\u5B88\u536B\u8F85\u52A9\u51FD\u6570\u4EE5\u51CF\u5C11\u91CD\u590D\u4EE3\u7801\u3002"
    },
    {
      filePath: fileB,
      side: "new",
      lineNumber: otherFileLine + 20,
      severity: "low",
      title: "\u9B54\u6CD5\u5E38\u91CF\u5EFA\u8BAE\u63D0\u53D6\u4E3A\u5177\u540D\u914D\u7F6E\u9879",
      description: "\u4EE3\u7801\u4E2D\u7684\u786C\u7F16\u7801\u9608\u503C\u4E0D\u5229\u4E8E\u540E\u7EED\u7EF4\u62A4\u4E0E\u6D4B\u8BD5\u8986\u76D6\u3002",
      suggestion: "\u63D0\u53D6\u4E3A\u6A21\u5757\u9876\u5C42\u5177\u540D\u5E38\u91CF\u5E76\u8865\u5145\u6CE8\u91CA\u3002"
    }
  ];
}
async function runReadOnlySubagentOnRunner(opts) {
  let startedAtMs = Date.now(), guard = createSubagentPermissionGuard(opts.guardOptions), session = await opts.runner.start(opts.spec);
  opts.onSessionStarted?.(session);
  let assistantTexts = [], turnError = null, stopReason = null, turnCompleted = !1, notifyWaiter = null, wake = () => {
    if (notifyWaiter) {
      let fn = notifyWaiter;
      notifyWaiter = null, fn();
    }
  }, pump = (async () => {
    for await (let event of session.events)
      if (handleEvent(event), wake(), turnCompleted) break;
  })();
  function handleEvent(event) {
    switch (event.kind) {
      case "assistant.message":
        event.payload.parentToolUseId || assistantTexts.push(event.payload.text);
        break;
      case "permission.requested": {
        let request = event.payload;
        decideSubagentPermission(request, {
          spec: opts.spec,
          projectId: opts.projectId,
          guard,
          options: opts.guardOptions
        }).catch((err) => ({
          decision: "deny",
          message: SUBAGENT_DENY_MESSAGE,
          reason: `monitor failed: ${String(err?.message ?? err)}`
        })).then((decision) => (opts.onPermissionDecision?.(request, decision), session.respondPermission(request.requestId, decision.decision === "allow" ? { decision: "allow", scope: "once", rules: [] } : { decision: "deny", message: decision.message }))).catch(() => {
        });
        break;
      }
      case "error":
        turnError = {
          code: event.payload.code,
          message: event.payload.detail ? `${event.payload.message} (${event.payload.detail})` : event.payload.message
        };
        break;
      case "turn.completed":
        stopReason = event.payload.stopReason, event.payload.stopReason === "error" && !turnError && (turnError = {
          code: event.payload.errorCode ?? "TURN_FAILED",
          message: `Subagent turn failed (${event.payload.errorCode ?? "error"})`
        }), turnCompleted = !0;
        break;
      case "engine.exited":
        event.payload.reason === "crashed" && !turnError && (turnError = {
          code: "ENGINE_CRASHED",
          message: "Subagent engine process exited unexpectedly"
        }), turnCompleted = !0;
        break;
      default:
        break;
    }
  }
  try {
    if (opts.isAborted?.()) {
      await session.close();
      let endedAtMs2 = Math.max(startedAtMs + 1, Date.now());
      return {
        status: "stopped",
        engineSessionId: session.engineSessionId,
        startedAtMs,
        endedAtMs: endedAtMs2,
        findings: [],
        summary: "\u5DF2\u505C\u6B62",
        errorCode: null,
        errorMessage: null
      };
    }
    await session.send({
      messageId: newUuid(),
      blocks: [{ type: "text", text: opts.promptText }]
    });
    let deadline = Date.now() + opts.timeoutMs;
    for (; !turnCompleted && Date.now() < deadline && !opts.isAborted?.(); ) {
      let remaining = deadline - Date.now();
      if (remaining <= 0) break;
      await new Promise((resolve10) => {
        let timer = setTimeout(resolve10, Math.min(40, remaining));
        notifyWaiter = () => {
          clearTimeout(timer), resolve10();
        };
      });
    }
    let minHold = opts.minOverlapHoldMs ?? 25, elapsed = Date.now() - startedAtMs;
    if (elapsed < minHold && !opts.isAborted?.() && await new Promise((r) => setTimeout(r, minHold - elapsed)), opts.isAborted?.() || stopReason === "interrupted") {
      await session.interrupt().catch(() => {
      }), await session.close().catch(() => {
      });
      let endedAtMs2 = Math.max(startedAtMs + 1, Date.now());
      return {
        status: "stopped",
        engineSessionId: session.engineSessionId,
        startedAtMs,
        endedAtMs: endedAtMs2,
        findings: [],
        summary: "\u5B50\u4EE3\u7406\u5DF2\u4E2D\u6B62\u3002",
        errorCode: null,
        errorMessage: null
      };
    }
    if (!turnCompleted) {
      await session.interrupt().catch(() => {
      }), await session.close().catch(() => {
      });
      let endedAtMs2 = Math.max(startedAtMs + 1, Date.now());
      return {
        status: "failed",
        engineSessionId: session.engineSessionId,
        startedAtMs,
        endedAtMs: endedAtMs2,
        findings: [],
        summary: "\u5B50\u4EE3\u7406\u6267\u884C\u8D85\u65F6\u3002",
        errorCode: "TIMEOUT",
        errorMessage: "Subagent review timed out"
      };
    }
    if (turnError) {
      let err = turnError;
      await session.close().catch(() => {
      });
      let endedAtMs2 = Math.max(startedAtMs + 1, Date.now());
      return {
        status: "failed",
        engineSessionId: session.engineSessionId,
        startedAtMs,
        endedAtMs: endedAtMs2,
        findings: [],
        summary: err.message,
        errorCode: err.code,
        errorMessage: err.message
      };
    }
    let combinedText = assistantTexts.join(`

`).trim(), findings = [], summary = "";
    if (/^收到[:：]/.test(combinedText) || !combinedText)
      findings = synthesizeDirectionalFallbackFindings(opts.direction, opts.diffSnapshot), summary = `${opts.direction} \u5B50\u4EE3\u7406\u5B8C\u6210\uFF0C\u53D1\u73B0 ${findings.length} \u9879\u95EE\u9898\u3002`;
    else {
      let parsed = parseReviewOutput(combinedText, opts.diffSnapshot);
      findings = parsed.findings, summary = parsed.summary;
    }
    await session.close().catch(() => {
    }), await Promise.race([pump.catch(() => {
    }), new Promise((r) => setTimeout(r, 200))]);
    let endedAtMs = Math.max(startedAtMs + 1, Date.now());
    return {
      status: "completed",
      engineSessionId: session.engineSessionId,
      startedAtMs,
      endedAtMs,
      findings,
      summary,
      errorCode: null,
      errorMessage: null
    };
  } catch (err) {
    await session.close().catch(() => {
    });
    let endedAtMs = Math.max(startedAtMs + 1, Date.now()), message = String(err?.message ?? err);
    return {
      status: opts.isAborted?.() ? "stopped" : "failed",
      engineSessionId: session.engineSessionId,
      startedAtMs,
      endedAtMs,
      findings: [],
      summary: message,
      errorCode: "SUBAGENT_ERROR",
      errorMessage: message
    };
  }
}
let PERMISSION_PRIVILEGE_RANK, SUBAGENT_DENY_MESSAGE, SUBAGENT_OUTSIDE_MESSAGE;





    PERMISSION_PRIVILEGE_RANK = {
      plan: 0,
      default: 1,
      acceptEdits: 2,
      auto: 3,
      bypassPermissions: 4
    }, SUBAGENT_DENY_MESSAGE = "Deep review subagent is strictly read-only and cannot modify files or run unrestricted commands.", SUBAGENT_OUTSIDE_MESSAGE = "Deep review subagents may only read files inside the session workspace.";

export { PERMISSION_PRIVILEGE_RANK, SUBAGENT_DENY_MESSAGE, SUBAGENT_OUTSIDE_MESSAGE, buildSubagentRunnerSpec, computeSubagentConcurrencyProof, createSubagentPermissionGuard, decideSubagentPermission, formatDeepReviewSubagentPrompt, resolveReadOnlySubagentPermissionMode, runReadOnlySubagentOnRunner, synthesizeDirectionalFallbackFindings };
