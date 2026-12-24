// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { MEDIA_SESSION_KINDS, isMediaSessionKind, mediaCreationDisabledResponse } from "../services/media-retired";
import { schema_exports } from "../db/schema";
import { extractStudioServiceError } from "../integration/gateway-errors";
import { withoutKeys } from "../integration/key-mask";
import { quickSessionScope } from "../integration/platform-session";
import { getActiveConfig, getConfigById } from "../services/ai";
import { assertImagePolishConfig } from "../services/image-polish";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { enqueueQuickMediaJobs, exportQuickMedia, polishQuickPrompt, resolveMediaAbsPath, resolveQuickMediaParams, submitQuickMediaTask } from "../services/quick-media";
import { WorkflowRequestError, cancelWorkflowRun, isQuickWorkflowKind, parseWorkflowDraft, rerunWorkflowMessage, serializeWorkflowDraft, submitWorkflowRun } from "../services/quick-workflow";
import { pickSystemPrompt, streamQuickChat, trimContext } from "../services/quick";
import { REASONING_EFFORTS, getChatReasoningEffort, isReasoningEffort } from "../services/reasoning-effort";
import { badRequest, conflict, created, notFound, now, serverError, success } from "../utils/response";
import { posterPathFor } from "../utils/video-poster";
import { Hono } from "hono";
import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { streamSSE } from "hono/streaming";

/* ---- */


var app26 = new Hono(), MAX_BATCH_LINES = 20, toInt3 = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
};
function mapSession(s) {
  return {
    id: s.id,
    title: s.title,
    kind: normalizeSessionKind(s.kind),
    last_message: s.lastMessage,
    created_at: s.createdAt,
    updated_at: s.updatedAt
  };
}
function mapMessage(m) {
  return {
    id: m.id,
    session_id: m.sessionId,
    role: m.role,
    kind: m.kind,
    content: m.content,
    status: m.status,
    task_id: m.taskId,
    media_url: m.mediaUrl,
    poster_url: m.posterUrl,
    model: m.model,
    config_id: m.configId,
    params: m.params ? tryParse(m.params) : null,
    error: m.error,
    favorite: !!m.favorite,
    created_at: m.createdAt,
    updated_at: m.updatedAt
  };
}
function normalizeSessionKind(v10) {
  return v10 === "image" || v10 === "video" || isQuickWorkflowKind(v10) ? v10 : "chat";
}
function workflowError(c10, err) {
  if (err instanceof WorkflowRequestError)
    return err.status === 404 ? notFound(c10, err.message) : err.status === 409 ? conflict(c10, err.message) : badRequest(c10, err.message);
  let studioErr = extractStudioServiceError(err);
  return studioErr ? c10.json(studioErr.toJSON(), studioErr.status) : serverError(c10, err instanceof Error ? err.message : String(err));
}
function tryParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}
// Only sessions that hold images or videos are listed. Quick text chat was removed (services/engine-only.ts):
// its old sessions stay in the database, but the app no longer shows them.
app26.get("/sessions", async (c10) => {
  let { quickSessions, quickMessages } = schema_exports,
    withMedia = db.select({ id: quickMessages.sessionId }).from(quickMessages).where(inArray(quickMessages.kind, ["image", "video"]));
  let rows = await db.select().from(quickSessions).where(and(isNull(quickSessions.deletedAt), or(inArray(quickSessions.kind, [...MEDIA_SESSION_KINDS]), inArray(quickSessions.id, withMedia)))).orderBy(desc(schema_exports.quickSessions.updatedAt));
  return success(c10, rows.map(mapSession));
});
app26.post("/sessions", async (c10) => {
  let body6 = await c10.req.json().catch(() => ({})), title2 = typeof body6.title == "string" && body6.title.trim() ? body6.title.trim() : "\u65B0\u5EFA\u521B\u4F5C", kind = normalizeSessionKind(body6.kind), ts2 = now();
  // Image/video/e-commerce/outfit sessions only exist to generate media, which is retired.
  if (isMediaSessionKind(kind)) return mediaCreationDisabledResponse(c10);
  if (body6.reuse_empty === !0) {
    let candidates = await db.select().from(schema_exports.quickSessions).where(and(isNull(schema_exports.quickSessions.deletedAt), eq(schema_exports.quickSessions.kind, kind))).orderBy(desc(schema_exports.quickSessions.id)).limit(20);
    for (let cand of candidates) {
      let [anyMsg] = await db.select({ id: schema_exports.quickMessages.id }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, cand.id)).limit(1);
      if (anyMsg || isQuickWorkflowKind(kind) && parseWorkflowDraft(cand.draft)) continue;
      await db.update(schema_exports.quickSessions).set({ updatedAt: ts2 }).where(eq(schema_exports.quickSessions.id, cand.id));
      let [row2] = await db.select().from(schema_exports.quickSessions).where(eq(schema_exports.quickSessions.id, cand.id));
      return success(c10, mapSession(row2));
    }
  }
  let res = await db.insert(schema_exports.quickSessions).values({
    title: title2,
    kind,
    createdAt: ts2,
    updatedAt: ts2
  }), id = getInsertId(res), [row] = await db.select().from(schema_exports.quickSessions).where(eq(schema_exports.quickSessions.id, id));
  return created(c10, mapSession(row));
});
app26.get("/sessions/:id", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, id), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  let messages = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, id)).orderBy(asc(schema_exports.quickMessages.id));
  return success(c10, {
    ...mapSession(session),
    // 流程会话的表单草稿（只在详情里带，列表不带）
    draft: parseWorkflowDraft(session.draft),
    messages: messages.map(mapMessage)
  });
});
app26.put("/sessions/:id/draft", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, id), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  if (!isQuickWorkflowKind(session.kind)) return badRequest(c10, "\u53EA\u6709\u6D41\u7A0B\u4F1A\u8BDD\u6709\u8349\u7A3F");
  let body6 = await c10.req.json().catch(() => null);
  try {
    let json3 = serializeWorkflowDraft(body6 && typeof body6 == "object" ? body6.draft : null);
    return await db.update(schema_exports.quickSessions).set({ draft: json3 }).where(eq(schema_exports.quickSessions.id, id)), success(c10, { draft: JSON.parse(json3) });
  } catch (err) {
    return workflowError(c10, err);
  }
});
app26.post("/sessions/:id/workflow-run", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let body6 = await c10.req.json().catch(() => ({}));
  try {
    let { run_id, messages } = await submitWorkflowRun(sessionId2, body6 && typeof body6 == "object" ? body6 : {});
    return success(c10, { run_id, messages: messages.map(mapMessage) });
  } catch (err) {
    return workflowError(c10, err);
  }
});
app26.post("/sessions/:id/workflow-run/:runId/cancel", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  try {
    let rows = await cancelWorkflowRun(sessionId2, c10.req.param("runId"));
    return success(c10, { messages: rows.map(mapMessage) });
  } catch (err) {
    return workflowError(c10, err);
  }
});
app26.post("/messages/:id/workflow-rerun", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 message id");
  try {
    let rows = await rerunWorkflowMessage(id);
    return success(c10, { messages: rows.map(mapMessage) });
  } catch (err) {
    return workflowError(c10, err);
  }
});
app26.put("/sessions/:id", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, id), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  let body6 = await c10.req.json().catch(() => ({})), title2 = typeof body6.title == "string" && body6.title.trim() ? body6.title.trim() : void 0;
  if (!title2) return badRequest(c10, "\u9700\u8981 title");
  await db.update(schema_exports.quickSessions).set({ title: title2, updatedAt: now() }).where(eq(schema_exports.quickSessions.id, id));
  let [updated] = await db.select().from(schema_exports.quickSessions).where(eq(schema_exports.quickSessions.id, id));
  return success(c10, mapSession(updated));
});
app26.delete("/sessions/:id", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, id), isNull(schema_exports.quickSessions.deletedAt)));
  return session ? (await db.update(schema_exports.quickSessions).set({ deletedAt: now(), updatedAt: now() }).where(eq(schema_exports.quickSessions.id, id)), success(c10, null)) : notFound(c10);
});
app26.post("/sessions/:id/chat", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, sessionId2), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  let body6 = await c10.req.json().catch(() => ({})), text9 = typeof body6.text == "string" ? body6.text.trim() : "";
  if (!text9) return badRequest(c10, "\u9700\u8981 text");
  if (body6.reasoning_effort !== void 0 && body6.reasoning_effort !== null && !isReasoningEffort(body6.reasoning_effort))
    return badRequest(c10, `reasoning_effort \u5FC5\u987B\u662F ${REASONING_EFFORTS.join(" / ")} \u4E4B\u4E00`);
  let reasoningEffort = isReasoningEffort(body6.reasoning_effort) ? body6.reasoning_effort : getChatReasoningEffort(), configId = toInt3(body6.config_id), modelOverride = typeof body6.model == "string" && body6.model.trim() ? body6.model.trim() : null, config2 = configId ? await getConfigById(configId) ?? await getActiveConfig("text") : await getActiveConfig("text");
  if (!config2) return serverError(c10, "\u672A\u914D\u7F6E\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1");
  let usedModel = modelOverride || config2.model, ts2 = now(), userRes = await db.insert(schema_exports.quickMessages).values({
    sessionId: sessionId2,
    role: "user",
    kind: "text",
    content: text9,
    status: "done",
    createdAt: ts2,
    updatedAt: ts2
  }), userMsgId = getInsertId(userRes);
  if ((await db.select({ id: schema_exports.quickMessages.id }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, sessionId2))).length <= 1) {
    let autoTitle = text9.slice(0, 20).replace(/\n/g, " ");
    await db.update(schema_exports.quickSessions).set({ title: autoTitle, updatedAt: now() }).where(eq(schema_exports.quickSessions.id, sessionId2));
  }
  let asstRes = await db.insert(schema_exports.quickMessages).values({
    sessionId: sessionId2,
    role: "assistant",
    kind: "text",
    content: "",
    status: "streaming",
    model: usedModel,
    configId: config2.id,
    createdAt: ts2,
    updatedAt: ts2
  }), asstMsgId = getInsertId(asstRes), histRows = await db.select().from(schema_exports.quickMessages).where(and(eq(schema_exports.quickMessages.sessionId, sessionId2), eq(schema_exports.quickMessages.role, "user"))), contextInput = (await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, sessionId2)).orderBy(asc(schema_exports.quickMessages.id))).filter((m) => m.kind === "text" && m.id !== asstMsgId).map((m) => ({ role: m.role, content: m.content ?? "" })), contextMessages = trimContext(contextInput), systemPrompt2 = pickSystemPrompt(contextInput.find((m) => m.role === "user" && m.content.trim())?.content ?? text9), configForStream = modelOverride ? { ...config2, model: usedModel } : config2;
  return streamSSE(c10, async (stream2) => {
    let abortCtrl = new AbortController();
    stream2.onAbort(() => abortCtrl.abort());
    let accumulated = "", usage = null, hadError = !1, isAbort = !1, thinkingSent = !1, streamErrorText = "\u6D41\u5F0F\u8F93\u51FA\u4E2D\u65AD";
    try {
      usage = (await streamQuickChat(
        configForStream,
        contextMessages,
        systemPrompt2,
        abortCtrl.signal,
        async (delta) => {
          accumulated += delta, await stream2.writeSSE({ event: "delta", data: delta });
        },
        {
          reasoningEffort,
          sessionScope: quickSessionScope(sessionId2),
          onThinking: async () => {
            !thinkingSent && !accumulated && (thinkingSent = !0, await stream2.writeSSE({
              event: "thinking",
              data: JSON.stringify({ started_at: Date.now() })
            }));
          }
        }
      )).usage;
    } catch (err) {
      hadError = !0;
      let msg = withoutKeys(err instanceof Error ? err.message : String(err)), studioErr = extractStudioServiceError(err);
      if (isAbort = abortCtrl.signal.aborted, streamErrorText = studioErr?.message || msg || "\u6D41\u5F0F\u8F93\u51FA\u4E2D\u65AD", !isAbort)
        try {
          await stream2.writeSSE({
            event: "error",
            data: JSON.stringify({
              status: studioErr?.status ?? 500,
              ...studioErr?.reason ? { reason: studioErr.reason } : {},
              message: streamErrorText,
              ...studioErr?.retryAfter !== void 0 ? { retry_after: studioErr.retryAfter } : {}
            })
          });
        } catch {
        }
    }
    // What the user stopped is kept as it is; a reply that broke off is not a finished one.
    let failed = hadError && !(isAbort && accumulated), finalStatus = failed ? "failed" : "done";
    if (await db.update(schema_exports.quickMessages).set({
      content: accumulated,
      status: finalStatus,
      ...failed ? { error: streamErrorText } : {},
      updatedAt: now()
    }).where(eq(schema_exports.quickMessages.id, asstMsgId)), await db.update(schema_exports.quickSessions).set({
      lastMessage: accumulated.slice(0, 100) || text9.slice(0, 100),
      updatedAt: now()
    }).where(eq(schema_exports.quickSessions.id, sessionId2)), !hadError)
      try {
        await stream2.writeSSE({
          event: "done",
          data: JSON.stringify({
            message_id: asstMsgId,
            ...usage ? { usage } : {}
          })
        });
      } catch {
      }
  });
});
app26.post("/sessions/:id/media", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, sessionId2), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  let body6 = await c10.req.json().catch(() => ({})), mode = body6.mode;
  if (mode !== "image" && mode !== "video") return badRequest(c10, "mode \u53EA\u80FD\u662F image \u6216 video");
  let lines = Array.isArray(body6.lines) ? body6.lines.filter((l2) => typeof l2 == "string").map((l2) => l2.trim()).filter((l2) => l2.length > 0).slice(0, MAX_BATCH_LINES) : [], isBatch = lines.length >= 2, text9 = isBatch ? lines[0] : typeof body6.text == "string" ? body6.text.trim() : lines[0] ?? "";
  if (!text9) return badRequest(c10, "\u9700\u8981 text");
  let configId = toInt3(body6.config_id), modelOverride = typeof body6.model == "string" && body6.model.trim() ? body6.model.trim() : void 0, serviceType = mode === "image" ? "image" : "video", pinnedImage = serviceType === "image" && !!configId, config2 = configId ? await getConfigById(configId, serviceType) ?? (pinnedImage ? null : await getActiveConfig(serviceType)) : await getActiveConfig(serviceType);
  if (!config2 && pinnedImage) return badRequest(c10, "\u6240\u9009\u56FE\u7247\u6A21\u578B\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
  if (!config2) return serverError(c10, `\u672A\u914D\u7F6E${mode === "image" ? "\u56FE\u7247" : "\u89C6\u9891"}\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1`);
  if (serviceType === "image" && modelOverride && !config2.models?.includes(modelOverride))
    return badRequest(c10, "\u6240\u9009\u56FE\u7247\u6A21\u578B\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
  let usedModel = modelOverride ?? config2.model, params = resolveQuickMediaParams(mode, body6, config2.settings);
  if (pinnedImage && (body6.resolution && params.resolution !== body6.resolution || body6.quality && params.quality !== body6.quality || body6.ratio && params.ratio !== body6.ratio))
    return badRequest(c10, "\u6240\u9009\u56FE\u7247\u6863\u4F4D\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
  let polishedPrompt = !isBatch && typeof body6.polished_prompt == "string" && body6.polished_prompt.trim() ? body6.polished_prompt.trim() : null, ts2 = now();
  if ((await db.select({ id: schema_exports.quickMessages.id }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, sessionId2)).limit(1)).length === 0) {
    let autoTitle = text9.slice(0, 20).replace(/\n/g, " ");
    await db.update(schema_exports.quickSessions).set({ title: autoTitle, updatedAt: now() }).where(eq(schema_exports.quickSessions.id, sessionId2));
  }
  let baseParams = {
    mode,
    ratio: params.ratio,
    count: params.count,
    duration: params.duration,
    resolution: params.resolution,
    quality: params.quality,
    generate_audio: params.generate_audio,
    reference_images: params.reference_images,
    // ROUND8：摆位图的角色随消息保存，「重新生成」时原样带回
    ...params.stage_reference_url ? { stage_reference_url: params.stage_reference_url } : {},
    ...params.stage_reference_skipped ? { stage_reference_skipped: !0 } : {},
    ...params.refs_withheld ? { refs_withheld: params.refs_withheld } : {}
  }, outMsgs = [];
  if (isBatch) {
    let wantPolish = body6.polish === !0, jobs = [];
    for (let line of lines) {
      let userRes2 = await db.insert(schema_exports.quickMessages).values({
        sessionId: sessionId2,
        role: "user",
        kind: "text",
        content: line,
        status: "done",
        createdAt: ts2,
        updatedAt: ts2
      }), [userRow2] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, getInsertId(userRes2)));
      outMsgs.push(userRow2);
      for (let i = 0; i < params.count; i++) {
        let asstRes = await db.insert(schema_exports.quickMessages).values({
          sessionId: sessionId2,
          role: "assistant",
          kind: mode,
          content: null,
          status: "processing",
          model: usedModel,
          configId: config2.id,
          params: JSON.stringify({ ...baseParams, prompt: line, batch: !0, queued: !0 }),
          createdAt: ts2,
          updatedAt: ts2
        }), msgId = getInsertId(asstRes), [row] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, msgId));
        outMsgs.push(row), jobs.push({
          messageId: msgId,
          sessionId: sessionId2,
          mode,
          prompt: line,
          model: usedModel,
          configId: config2.id,
          params,
          polish: wantPolish
        });
      }
    }
    return await db.update(schema_exports.quickSessions).set({
      lastMessage: `${mode === "image" ? "\u6279\u91CF\u751F\u6210\u56FE\u7247" : "\u6279\u91CF\u751F\u6210\u89C6\u9891"}\uFF1A${lines.length} \u6761`,
      updatedAt: now()
    }).where(eq(schema_exports.quickSessions.id, sessionId2)), enqueueQuickMediaJobs(jobs), success(c10, { messages: outMsgs.map(mapMessage), batch: { lines: lines.length, queued: jobs.length } });
  }
  let userRes = await db.insert(schema_exports.quickMessages).values({
    sessionId: sessionId2,
    role: "user",
    kind: "text",
    content: text9,
    status: "done",
    createdAt: ts2,
    updatedAt: ts2
  }), userMsgId = getInsertId(userRes), paramsJson = JSON.stringify({
    ...baseParams,
    prompt: text9,
    ...polishedPrompt ? { polished_prompt: polishedPrompt } : {}
  }), promptUsed = polishedPrompt ?? text9;
  for (let i = 0; i < params.count; i++) {
    let asstRes = await db.insert(schema_exports.quickMessages).values({
      sessionId: sessionId2,
      role: "assistant",
      kind: mode,
      content: null,
      status: "processing",
      model: usedModel,
      configId: config2.id,
      params: paramsJson,
      createdAt: ts2,
      updatedAt: ts2
    }), msgId = getInsertId(asstRes), taskId = null;
    try {
      taskId = await submitQuickMediaTask({
        mode,
        prompt: promptUsed,
        model: usedModel,
        configId: config2.id,
        params
      });
    } catch (err) {
      let errMsg = err instanceof Error ? err.message : String(err);
      await db.update(schema_exports.quickMessages).set({
        status: "failed",
        error: errMsg,
        updatedAt: now()
      }).where(eq(schema_exports.quickMessages.id, msgId));
    }
    taskId !== null && await db.update(schema_exports.quickMessages).set({ taskId, updatedAt: now() }).where(eq(schema_exports.quickMessages.id, msgId));
    let [row] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, msgId));
    outMsgs.push(row);
  }
  await db.update(schema_exports.quickSessions).set({
    lastMessage: `${mode === "image" ? "\u751F\u6210\u56FE\u7247" : "\u751F\u6210\u89C6\u9891"}\uFF1A${text9.slice(0, 50)}`,
    updatedAt: now()
  }).where(eq(schema_exports.quickSessions.id, sessionId2));
  let [userRow] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, userMsgId));
  return success(c10, {
    messages: [userRow, ...outMsgs].map(mapMessage)
  });
});
app26.post("/polish", async (c10) => {
  let body6 = await c10.req.json().catch(() => ({})), mode = body6.mode === "video" ? "video" : body6.mode === "image" ? "image" : null;
  if (!mode) return badRequest(c10, "mode \u53EA\u80FD\u662F image \u6216 video");
  let text9 = typeof body6.text == "string" ? body6.text.trim() : "";
  if (!text9) return badRequest(c10, "\u9700\u8981 text");
  try {
    if (wantsEventStream(c10))
      return await assertImagePolishConfig(), serveDirectRunSse(
        c10,
        ({ signal, channelKey }) => polishQuickPrompt(mode, text9, {
          abortSignal: signal,
          live: { channelKey, targetId: 0, proseMode: "text-only" }
        }),
        (err) => ({ code: "polish_failed", message: err?.message || "\u6DA6\u8272\u5931\u8D25" })
      );
    let { polished, model } = await polishQuickPrompt(mode, text9);
    return success(c10, { polished, model });
  } catch (err) {
    let studioErr = extractStudioServiceError(err);
    return studioErr ? c10.json(studioErr.toJSON(), studioErr.status) : /未配置文本模型/.test(err?.message || "") ? badRequest(c10, err.message) : serverError(c10, err?.message || "\u6DA6\u8272\u5931\u8D25");
  }
});
app26.post("/messages/:id/favorite", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 message id");
  let [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, id));
  if (!msg) return notFound(c10);
  if (msg.kind !== "image" && msg.kind !== "video") return badRequest(c10, "\u53EA\u6709\u56FE\u7247\u6216\u89C6\u9891\u53EF\u4EE5\u6536\u85CF");
  let body6 = await c10.req.json().catch(() => ({})), next = typeof body6.favorite == "boolean" ? body6.favorite : !msg.favorite;
  await db.update(schema_exports.quickMessages).set({ favorite: next ? 1 : 0 }).where(eq(schema_exports.quickMessages.id, id));
  let [row] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, id));
  return success(c10, mapMessage(row));
});
app26.get("/messages/:id/file", async (c10) => {
  let id = toInt3(c10.req.param("id"));
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684 message id");
  let [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, id));
  if (!msg) return notFound(c10);
  let abs = resolveMediaAbsPath(msg.mediaUrl);
  return abs ? success(c10, { path: abs }) : notFound(c10, "\u6587\u4EF6\u4E0D\u5B58\u5728");
});
app26.post("/sessions/:id/export", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, sessionId2), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) return notFound(c10);
  let body6 = await c10.req.json().catch(() => ({})), ids2 = Array.isArray(body6.message_ids) ? body6.message_ids.map((v10) => toInt3(v10)).filter((v10) => !!v10) : [], targetDir = typeof body6.target_dir == "string" ? body6.target_dir.trim() : "";
  if (ids2.length === 0) return badRequest(c10, "\u8BF7\u5148\u9009\u62E9\u8981\u5BFC\u51FA\u7684\u56FE\u7247\u6216\u89C6\u9891");
  if (!targetDir) return badRequest(c10, "\u9700\u8981 target_dir");
  try {
    return success(c10, await exportQuickMedia(sessionId2, ids2, targetDir));
  } catch (err) {
    return badRequest(c10, err instanceof Error ? err.message : String(err));
  }
});
app26.get("/sessions/:id/progress", async (c10) => {
  let sessionId2 = toInt3(c10.req.param("id"));
  if (!sessionId2) return badRequest(c10, "\u65E0\u6548\u7684 session id");
  let processingMsgs = await db.select().from(schema_exports.quickMessages).where(and(
    eq(schema_exports.quickMessages.sessionId, sessionId2),
    eq(schema_exports.quickMessages.status, "processing")
  ));
  for (let msg of processingMsgs) {
    if (!msg.taskId) continue;
    let [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, msg.taskId));
    if (task)
      if (task.status === "completed" && task.localPath) {
        let posterUrl = null;
        if (msg.kind === "video")
          try {
            let { posterPathFor: posterPathFor2 } = await import("../utils/video-poster");
            posterUrl = posterPathFor2(task.localPath);
          } catch {
          }
        await db.update(schema_exports.quickMessages).set({
          status: "done",
          mediaUrl: task.localPath,
          ...posterUrl ? { posterUrl } : {},
          updatedAt: now()
        }).where(eq(schema_exports.quickMessages.id, msg.id)), await db.update(schema_exports.quickSessions).set({ updatedAt: now() }).where(eq(schema_exports.quickSessions.id, sessionId2));
      } else task.status === "failed" && await db.update(schema_exports.quickMessages).set({
        status: "failed",
        error: task.errorMsg ?? "\u751F\u6210\u5931\u8D25",
        updatedAt: now()
      }).where(eq(schema_exports.quickMessages.id, msg.id));
  }
  let fiveMinAgo = new Date(Date.now() - 300 * 1e3).toISOString(), result2 = (await db.select().from(schema_exports.quickMessages).where(and(
    eq(schema_exports.quickMessages.sessionId, sessionId2)
    // kind != 'text' —— Drizzle SQLite doesn't have ne(), use raw or in-filter
  )).orderBy(desc(schema_exports.quickMessages.id)).limit(50)).filter((m) => m.kind !== "text").filter((m) => m.status === "processing" || (m.updatedAt ?? "") >= fiveMinAgo).slice(0, 20);
  return success(c10, result2.map(mapMessage));
});
var quick_default = app26;

export { MAX_BATCH_LINES, app26, mapMessage, mapSession, normalizeSessionKind, quick_default, toInt3, tryParse, workflowError };
