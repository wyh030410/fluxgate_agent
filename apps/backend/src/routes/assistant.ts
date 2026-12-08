// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isStudioServiceError } from "../integration/gateway-errors";
import { decideProposal, rollbackToVersion, undoProposal } from "../services/copilot/edits";
import { listAssistantModels } from "../services/copilot/platform";
import { copilotEvents, liveState, startTurn, stopTurn, switchModel } from "../services/copilot/runner";
import { CopilotError, assertThreadIdle, assertThreadWritable, deleteThread, getProjectMemo, getProposal, getThread, listScopeThreads, loadProject, openThread, parseId, proposalView, saveProjectMemo, saveThreadMemo, sidebarSummary, threadDetail, threadView, versionView } from "../services/copilot/store";
import { getVersion, listVersions, resolveTarget2, sha256, stageTargets } from "../services/copilot/targets";
import { isReasoningEffort } from "../services/reasoning-effort";
import { now, success } from "../utils/response";

import { randomUUID as randomUUID11 } from "node:crypto";
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { streamSSE } from "hono/streaming";

/* ---- */
var app25 = new Hono();
app25.onError((err, c10) => err instanceof CopilotError ? c10.json({ code: err.status, message: err.message, reason: err.reason }, err.status) : isStudioServiceError(err) ? c10.json(err.toJSON(), err.status) : (console.error("[assistant]", err), c10.json({ code: 500, message: "\u5BF9\u8BDD\u52A9\u624B\u51FA\u9519\u4E86\uFF0C\u8BF7\u91CD\u8BD5", reason: "ASSISTANT_ERROR" }, 500)));
var body = async (c10) => {
  let parsed = await c10.req.json().catch(() => null);
  return parsed && typeof parsed == "object" ? parsed : {};
};
app25.get("/models", (c10) => success(c10, listAssistantModels()));
app25.get("/projects/:id/memo", (c10) => {
  let projectId = parseId(c10.req.param("id"), "\u9879\u76EE\u7F16\u53F7");
  return loadProject(projectId), success(c10, getProjectMemo(projectId));
});
app25.put("/projects/:id/memo", async (c10) => {
  let input2 = await body(c10);
  return success(c10, saveProjectMemo(parseId(c10.req.param("id"), "\u9879\u76EE\u7F16\u53F7"), input2.items, input2.version));
});
app25.get("/threads/sidebar-summary", (c10) => success(c10, sidebarSummary()));
app25.post("/threads", async (c10) => {
  let input2 = await body(c10), thread = openThread({ project_id: input2.project_id, stage_key: input2.stage_key, episode_id: input2.episode_id }, { fresh: input2.fresh === !0 });
  return success(c10, threadDetail(thread.id));
});
app25.get("/threads/:id", (c10) => success(c10, threadDetail(parseId(c10.req.param("id")))));
app25.get("/threads/:id/history", (c10) => {
  let thread = getThread(parseId(c10.req.param("id")));
  return success(c10, listScopeThreads(thread.scopeKey).map(threadView));
});
app25.get("/threads/:id/targets", (c10) => {
  let thread = getThread(parseId(c10.req.param("id")));
  return success(c10, stageTargets(thread).map((t2) => ({ target: t2.ref, key: t2.key, label: t2.label, content_hash: sha256(t2.content) })));
});
app25.put("/threads/:id", async (c10) => {
  let id = parseId(c10.req.param("id")), input2 = await body(c10);
  return db.transaction(() => {
    let thread = getThread(id), patch = {};
    if (input2.read === !0 && (patch.unread = 0), input2.title !== void 0) {
      let title2 = typeof input2.title == "string" ? input2.title.trim() : "";
      if (!title2 || title2.length > 60) throw new CopilotError("\u6807\u9898\u9700\u4E3A 1\u201360 \u5B57");
      patch.title = title2, patch.titleCustomized = 1;
    }
    if (input2.auto_apply !== void 0 && (assertThreadWritable(thread), patch.autoApply = input2.auto_apply === !0 ? 1 : 0), input2.reasoning_effort !== void 0) {
      if (assertThreadWritable(thread), input2.reasoning_effort !== null && !isReasoningEffort(input2.reasoning_effort)) throw new CopilotError("\u63A8\u7406\u5F3A\u5EA6\u65E0\u6548");
      patch.reasoningEffort = input2.reasoning_effort;
    }
    input2.rebuild === !0 && (assertThreadWritable(thread), assertThreadIdle(thread), patch.snapshotJson = null), Object.keys(patch).length && db.update(schema_exports.assistantThreads).set({ ...patch, updatedAt: now() }).where(eq(schema_exports.assistantThreads.id, id)).run(), input2.model !== void 0 && switchModel(getThread(id), input2.model), input2.thread_memo !== void 0 && (assertThreadWritable(thread), saveThreadMemo(id, input2.thread_memo));
  }), success(c10, threadDetail(id));
});
app25.delete("/threads/:id", (c10) => {
  let thread = getThread(parseId(c10.req.param("id")));
  if (assertThreadIdle(thread), thread.pendingProposalCount > 0 && c10.req.query("confirmed") !== "1")
    throw new CopilotError(`\u8BE5\u5BF9\u8BDD\u8FD8\u6709 ${thread.pendingProposalCount} \u5904\u672A\u786E\u8BA4\u7684\u4FEE\u6539\u63D0\u8BAE`, 409, "PENDING_PROPOSALS");
  return deleteThread(thread.id), success(c10);
});
app25.post("/threads/:id/clear", (c10) => {
  let thread = getThread(parseId(c10.req.param("id")));
  if (assertThreadWritable(thread), assertThreadIdle(thread), thread.pendingProposalCount > 0 && c10.req.query("confirmed") !== "1")
    throw new CopilotError(`\u8BE5\u5BF9\u8BDD\u8FD8\u6709 ${thread.pendingProposalCount} \u5904\u672A\u786E\u8BA4\u7684\u4FEE\u6539\u63D0\u8BAE`, 409, "PENDING_PROPOSALS");
  return db.transaction(() => {
    db.delete(schema_exports.assistantProposals).where(eq(schema_exports.assistantProposals.threadId, thread.id)).run(), db.delete(schema_exports.assistantMessages).where(eq(schema_exports.assistantMessages.threadId, thread.id)).run(), db.update(schema_exports.assistantThreads).set({
      snapshotJson: null,
      snapshotVersion: 0,
      syncedContentHashesJson: "{}",
      syncedProjectMemoVersion: 0,
      syncedThreadMemoHash: "",
      compressedSummary: null,
      compressedUptoMsgId: null,
      providerSessionSeed: randomUUID11(),
      status: "idle",
      unread: 0,
      pendingProposalCount: 0,
      messageCount: 0,
      updatedAt: now()
    }).where(eq(schema_exports.assistantThreads.id, thread.id)).run();
  }), success(c10, threadDetail(thread.id));
});
app25.post("/threads/:id/chat", async (c10) => {
  let id = parseId(c10.req.param("id"));
  return startTurn(id, await body(c10)), success(c10, threadDetail(id));
});
app25.post("/threads/:id/stop", (c10) => (stopTurn(parseId(c10.req.param("id"))), success(c10)));
app25.get("/threads/:id/live", (c10) => {
  let id = parseId(c10.req.param("id"));
  return getThread(id), streamSSE(c10, async (stream2) => {
    let finish, ended = new Promise((resolve10) => {
      finish = resolve10;
    }), chain2 = Promise.resolve(), send = (event, data) => {
      chain2 = chain2.then(() => stream2.writeSSE({ event, data: JSON.stringify(data) })).catch(() => finish());
    }, listener = (payload) => {
      payload.event === "refresh" ? send("refresh", threadDetail(id)) : payload.event === "done" ? (send("done", { ...threadDetail(id), error: payload.data.error ?? null }), finish()) : send(payload.event, payload.data);
    };
    copilotEvents.on(`thread:${id}`, listener), stream2.onAbort(finish);
    try {
      let live = liveState(id);
      send("snapshot", { ...threadDetail(id), live }), live && await ended, await chain2;
    } finally {
      copilotEvents.off(`thread:${id}`, listener);
    }
  });
});
app25.get("/threads/:id/versions", (c10) => {
  let thread = getThread(parseId(c10.req.param("id"))), target = resolveTarget2(thread, { type: c10.req.query("type"), id: c10.req.query("id"), field: c10.req.query("field") || void 0 }), versionId = c10.req.query("version_id");
  return versionId ? success(c10, versionView(getVersion(target.ref, parseId(versionId, "\u7248\u672C\u7F16\u53F7")), !0)) : success(c10, {
    target: target.ref,
    label: target.label,
    content: target.content,
    content_hash: sha256(target.content),
    versions: listVersions(target.ref).map((v10) => versionView(v10))
  });
});
app25.post("/threads/:id/rollback", async (c10) => {
  let thread = getThread(parseId(c10.req.param("id"))), input2 = await body(c10), result2 = rollbackToVersion(thread, input2.target, parseId(input2.version_id, "\u7248\u672C\u7F16\u53F7"), {
    expectedHash: typeof input2.draft_hash == "string" ? input2.draft_hash : void 0
  });
  return success(c10, { ...result2, detail: threadDetail(thread.id) });
});
app25.post("/proposals/:id/:action", async (c10) => {
  let id = parseId(c10.req.param("id"), "\u63D0\u8BAE\u7F16\u53F7"), action = c10.req.param("action"), input2 = await body(c10), expectedHash = typeof input2.draft_hash == "string" ? input2.draft_hash : void 0, result2;
  if (action === "apply" || action === "reject") {
    let index = input2.index === void 0 || input2.index === null ? void 0 : Number(input2.index);
    if (index !== void 0 && !Number.isInteger(index)) throw new CopilotError("index \u65E0\u6548");
    result2 = decideProposal(id, action === "apply" ? "accept" : "reject", { index, expectedHash });
  } else if (action === "undo")
    result2 = undoProposal(id, { expectedHash });
  else
    throw new CopilotError("\u672A\u77E5\u64CD\u4F5C", 404);
  let proposal = getProposal(id);
  return success(c10, { ...result2, proposal: proposalView(proposal), detail: threadDetail(proposal.threadId) });
});
var assistant_default = app25;

export { app25, assistant_default, body };
