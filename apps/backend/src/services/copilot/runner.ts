// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { isStudioServiceError } from "../../integration/gateway-errors";
import { activeRows, estimatePromptTokens, memoHash, planTurn, prepareTurn, readEpisodeContext, rebuildAfterCompaction } from "./context";
import { EDIT_TOOLS, createMemoProposal, createTextProposal } from "./edits";
import { BASE_MAX_TOKENS, addUsage, buildRequest, callUpstream, emptyUsage, resolveChannel } from "./platform";
import { CopilotError, applyMemoOps, assertThreadIdle, assertThreadWritable, getThread, getThreadMemo, listMessages, refreshThreadCounts, saveThreadMemo } from "./store";
import { resolveTarget2, sha256 } from "./targets";
import { now } from "../../utils/response";
import { logTaskWarn } from "../../utils/task-logger";
import { pruneToolResults } from "./tool-result-pruning";
import { contextUsageFrom, contextWindowFor } from "./context-window";
import { runCompaction } from "./compaction";
import { COMPACTION_PRESSURE_RETRIES, MAX_OVERFLOW_RETRIES, isContextOverflowError, selectCompactableRange } from "./compaction-plan";

import { EventEmitter as EventEmitter5 } from "node:events";
import { randomUUID as randomUUID10 } from "node:crypto";
import { eq, sql } from "drizzle-orm";
var MAX_STEPS = 8, MAX_TOOL_ERRORS = 2, MAX_MESSAGE_CHARS = 8e3, MAX_QUOTE_CHARS = 1500, TURN_TIMEOUT_MS = 600 * 1e3, PERSIST_INTERVAL_MS = 400, runs = /* @__PURE__ */ new Map(), copilotEvents = new EventEmitter5();
copilotEvents.setMaxListeners(0);
var emit = (threadId, payload) => copilotEvents.emit(`thread:${threadId}`, payload);
function liveState(threadId) {
  let run3 = runs.get(threadId);
  return run3 ? { ...run3.live } : null;
}
function stopTurn(threadId) {
  runs.get(threadId)?.controller.abort();
}
function recoverInterruptedTurns() {
  db.transaction(() => {
    db.update(schema_exports.assistantMessages).set({ status: "failed", error: "\u5E94\u7528\u5DF2\u5173\u95ED\uFF0C\u8FD9\u6B21\u56DE\u590D\u6CA1\u6709\u5B8C\u6210" }).where(eq(schema_exports.assistantMessages.status, "streaming")).run(), db.update(schema_exports.assistantThreads).set({ status: "failed", unread: 1 }).where(eq(schema_exports.assistantThreads.status, "streaming")).run();
  });
}
function switchModel(thread, model) {
  if (assertThreadWritable(thread), assertThreadIdle(thread), typeof model != "string" || !model) throw new CopilotError("\u6A21\u578B\u65E0\u6548");
  let channel = resolveChannel(model);
  channel.model !== thread.model && db.update(schema_exports.assistantThreads).set({
    model: channel.model,
    configId: channel.configId,
    // 从没发过消息的会话谈不上换缓存，种子保持不变
    ...thread.model ? { providerSessionSeed: randomUUID10(), snapshotJson: null } : {},
    updatedAt: now()
  }).where(eq(schema_exports.assistantThreads.id, thread.id)).run();
}
function startTurn(threadId, input2) {
  let thread = getThread(threadId);
  if (assertThreadWritable(thread), assertThreadIdle(thread), runs.has(threadId)) throw new CopilotError("\u8BF7\u7B49\u5F85\u672C\u8F6E\u56DE\u590D\u5B8C\u6210", 409, "THREAD_BUSY");
  let text9 = typeof input2.text == "string" ? input2.text.trim() : "";
  if (!text9) throw new CopilotError("\u6D88\u606F\u4E0D\u80FD\u4E3A\u7A7A");
  if (text9.length > MAX_MESSAGE_CHARS) throw new CopilotError(`\u6D88\u606F\u4E0D\u8D85\u8FC7 ${MAX_MESSAGE_CHARS} \u5B57`);
  let rawQuote = input2.quote, quoteText = typeof rawQuote == "string" ? rawQuote : typeof rawQuote?.text == "string" ? rawQuote.text : "", quote = quoteText.trim() ? { text: quoteText.slice(0, MAX_QUOTE_CHARS), ...typeof rawQuote == "object" && typeof rawQuote?.label == "string" ? { label: rawQuote.label.slice(0, 80) } : {} } : null, channel = resolveChannel(thread.model), focus = input2.target ? resolveTarget2(thread, input2.target) : null;
  if (focus && typeof input2.draft_hash == "string" && input2.draft_hash !== sha256(focus.content))
    throw new CopilotError("\u7F16\u8F91\u533A\u7684\u5185\u5BB9\u6709\u5C1A\u672A\u4FDD\u5B58\u7684\u6539\u52A8\uFF0C\u8BF7\u7A0D\u5019\u4FDD\u5B58\u5B8C\u6210\u540E\u518D\u53D1\u9001", 409, "DRAFT_CHANGED");
  db.update(schema_exports.assistantThreads).set({ status: "streaming", model: channel.model, configId: channel.configId, updatedAt: now() }).where(eq(schema_exports.assistantThreads.id, threadId)).run();
  let run3 = { controller: new AbortController(), live: { message_id: 0, content: "", phase: "starting" } };
  runs.set(threadId, run3), runTurn(getThread(threadId), channel, run3, { text: text9, focus, quote });
}
async function runTurn(thread, channel, run3, input2) {
  let threadId = thread.id, contextBase = thread.compressedUptoMsgId ?? 0, signal = AbortSignal.any([run3.controller.signal, AbortSignal.timeout(TURN_TIMEOUT_MS)]), usage = emptyUsage(), turn = [], prepared = null, messageId = 0, stepText = "", lastPersist = 0, failure2, persist = (force = !1) => {
    if (!messageId) return;
    let at2 = Date.now();
    !force && at2 - lastPersist < PERSIST_INTERVAL_MS || (lastPersist = at2, db.update(schema_exports.assistantMessages).set({ content: run3.live.content, blocksJson: JSON.stringify(turn), usageJson: JSON.stringify(usage) }).where(eq(schema_exports.assistantMessages.id, messageId)).run());
  }, setPhase = (phase, tool4) => {
    run3.live.phase === phase && run3.live.tool === tool4 || (run3.live.phase = phase, run3.live.tool = tool4, emit(threadId, { event: "phase", data: { ...run3.live } }));
  }, reportContext = (raw2) => {
    // Data-only for the current frontend: it ignores unknown SSE events, and extra live fields are
    // merged into thread.live without being rendered.
    let context = contextUsageFrom(raw2, channel.model);
    context && (usage.context = { ...context, compressed_upto_msg_id: contextBase }, run3.live.context = context, emit(threadId, { event: "context", data: { message_id: messageId, model: channel.model, ...context } }));
  }, onRetry = () => setPhase("retrying"), appendText = (delta) => {
    run3.live.content += delta, emit(threadId, { event: "delta", data: { message_id: messageId, text: delta } }), persist();
  };
  try {
    // Token-measured compaction (compaction-plan.ts). The output reservation O is the max_tokens the
    // request will actually carry (the reasoning plan can raise it above BASE_MAX_TOKENS).
    let window = contextWindowFor(channel.model), maxOutput = Number(buildRequest(channel, thread, "", [{ role: "user", content: [{ type: "text", text: "." }] }]).body.max_tokens) || BASE_MAX_TOKENS, plan = planTurn(thread, { window, maxOutput }), compaction = null, compact = async (range, trigger, base, previousSummary) => {
      setPhase("compacting");
      let done = await runCompaction({ thread: base, channel, range, trigger, window, previousSummary, signal, usage, onRetry });
      return setPhase("starting"), done;
    };
    plan.needsSummary && (compaction = await compact(plan.range, plan.trigger, thread, thread.compressedSummary));
    let ready = prepareTurn(thread, input2, compaction ? { summary: compaction.summary, cutoff: compaction.cutoff, plan } : { plan });
    // Harness compactionRetries = 1: one extra compaction (maximal head reduction) if pressure remains.
    for (let attempt = 0; compaction && attempt < COMPACTION_PRESSURE_RETRIES && estimatePromptTokens(thread, ready) >= plan.threshold; attempt++) {
      let range = selectCompactableRange(activeRows(thread).filter((m) => m.id > compaction.cutoff), 0), again = range ? await compact(range, plan.trigger, thread, compaction.summary) : null;
      if (!again) {
        logTaskWarn("Copilot", "compaction-pressure-remains", { threadId, threshold: plan.threshold });
        break;
      }
      compaction = again, ready = prepareTurn(thread, input2, { summary: again.summary, cutoff: again.cutoff, plan });
    }
    let userMsgId = 0, overflowRetries = 0;
    db.transaction(() => {
      userMsgId = ready.commit(), messageId = Number(db.insert(schema_exports.assistantMessages).values({
        threadId,
        role: "assistant",
        kind: "chat",
        status: "streaming",
        model: channel.model,
        createdAt: now()
      }).run().lastInsertRowid), refreshThreadCounts(threadId);
    }), prepared = ready, contextBase = ready.cutoff || 0, run3.live.message_id = messageId, emit(threadId, { event: "refresh", data: null });
    let toolErrors = 0;
    for (let step = 0; step < MAX_STEPS; step++) {
      let forbidTools = toolErrors > MAX_TOOL_ERRORS || step === MAX_STEPS - 1;
      stepText = "";
      let conversation = pruneToolResults([...ready.history, ready.user, ...turn]), request = buildRequest(channel, thread, ready.snapshotText, conversation, { forbidTools }), answer;
      try {
        answer = await callUpstream(channel, request, signal, {
        onText(delta) {
          !stepText && run3.live.content && appendText(`

`), stepText += delta, setPhase("writing"), appendText(delta);
        },
        onPhase: (phase, tool4) => setPhase(phase, tool4),
        onRetry
        });
      } catch (e10) {
        // Harness maxOverflowRetries = 1: on a confirmed context overflow, compact everything before the
        // current turn (retain 0) and retry this step exactly once.
        if (signal.aborted || overflowRetries >= MAX_OVERFLOW_RETRIES || !isContextOverflowError(e10)) throw e10;
        overflowRetries++;
        let fresh = getThread(threadId), range = selectCompactableRange(listMessages(threadId, fresh.compressedUptoMsgId ?? 0).filter((m) => m.id <= userMsgId), 0), recovered = range ? await compact(range, "overflow", fresh, fresh.compressedSummary) : null;
        if (!recovered) throw e10;
        let rebuilt = rebuildAfterCompaction(fresh, recovered.summary, recovered.cutoff, userMsgId);
        ready.snapshotText = rebuilt.snapshotText, ready.history = rebuilt.history, contextBase = recovered.cutoff, thread = getThread(threadId), step--;
        continue;
      }
      addUsage(usage, answer.usage, channel), reportContext(answer.usage), stepText = "";
      let blocks = forbidTools ? answer.blocks.filter((block) => block.type !== "tool_use") : answer.blocks, calls = blocks.filter((block) => block.type === "tool_use");
      if (blocks.length && turn.push({ role: "assistant", content: blocks }), !calls.length) break;
      let results = calls.map((call) => {
        try {
          if (answer.malformedToolCalls.has(call.id)) throw new CopilotError("\u5DE5\u5177\u53C2\u6570\u4E0D\u662F\u5408\u6CD5\u7684 JSON\uFF0C\u8BF7\u91CD\u65B0\u8C03\u7528", 400, "TOOL_ARGS_INVALID");
          return { type: "tool_result", tool_use_id: call.id, content: JSON.stringify(executeTool4(threadId, messageId, call)) };
        } catch (e10) {
          toolErrors++, e10 instanceof CopilotError || logTaskWarn("Copilot", "tool-failed", { threadId, tool: call.name, error: e10.message });
          let message = e10 instanceof CopilotError ? `[${e10.reason}] ${e10.message}` : "\u5DE5\u5177\u6267\u884C\u5931\u8D25\uFF0C\u8BF7\u6362\u4E00\u79CD\u65B9\u5F0F\u6216\u5411\u7528\u6237\u8BF4\u660E\u3002";
          return { type: "tool_result", tool_use_id: call.id, content: message, is_error: !0 };
        }
      });
      turn.push({ role: "user", content: results }), persist(!0), emit(threadId, { event: "refresh", data: null }), setPhase("starting");
    }
    db.transaction(() => {
      db.update(schema_exports.assistantMessages).set({
        status: "done",
        content: run3.live.content,
        blocksJson: JSON.stringify(turn),
        usageJson: JSON.stringify(usage)
      }).where(eq(schema_exports.assistantMessages.id, messageId)).run(), finishThread(threadId, "idle", usage);
    });
  } catch (e10) {
    let aborted2 = run3.controller.signal.aborted, error48 = e10;
    failure2 = aborted2 ? void 0 : {
      reason: e10 instanceof CopilotError || isStudioServiceError(e10) ? String(error48.reason) : "ASSISTANT_ERROR",
      message: signal.aborted ? "\u8FD9\u6B21\u56DE\u590D\u8D85\u65F6\u4E86\uFF0C\u8BF7\u91CD\u8BD5\u3002" : error48.message || "\u56DE\u590D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002"
    }, !aborted2 && !(e10 instanceof CopilotError) && !isStudioServiceError(e10) && logTaskWarn("Copilot", "turn-failed", { threadId, error: error48.message }), db.select({ id: schema_exports.assistantThreads.id }).from(schema_exports.assistantThreads).where(eq(schema_exports.assistantThreads.id, threadId)).get() && db.transaction(() => {
      if (!prepared) {
        let userMessage = { role: "user", content: [{ type: "text", text: input2.text }] };
        db.insert(schema_exports.assistantMessages).values({
          threadId,
          role: "user",
          kind: "chat",
          content: input2.text,
          quoteJson: input2.quote ? JSON.stringify(input2.quote) : null,
          blocksJson: JSON.stringify([userMessage]),
          status: "done",
          createdAt: now()
        }).run();
      }
      messageId || (messageId = Number(db.insert(schema_exports.assistantMessages).values({
        threadId,
        role: "assistant",
        kind: "chat",
        status: "streaming",
        model: channel.model,
        createdAt: now()
      }).run().lastInsertRowid)), stepText.trim() && turn.push({ role: "assistant", content: [{ type: "text", text: stepText }] }), db.update(schema_exports.assistantMessages).set({
        status: aborted2 ? "aborted" : "failed",
        content: run3.live.content,
        blocksJson: JSON.stringify(turn),
        usageJson: JSON.stringify(usage),
        error: failure2?.message ?? null
      }).where(eq(schema_exports.assistantMessages.id, messageId)).run(), finishThread(threadId, aborted2 ? "idle" : "failed", usage);
    });
  } finally {
    runs.delete(threadId), emit(threadId, { event: "done", data: failure2 ? { error: failure2 } : {} });
  }
}
function finishThread(threadId, status2, usage) {
  db.update(schema_exports.assistantThreads).set({
    status: status2,
    unread: 1,
    totalInputTokens: sql`${schema_exports.assistantThreads.totalInputTokens} + ${usage.input_tokens}`,
    totalCacheReadTokens: sql`${schema_exports.assistantThreads.totalCacheReadTokens} + ${usage.cache_read_tokens}`,
    totalCacheWriteTokens: sql`${schema_exports.assistantThreads.totalCacheWriteTokens} + ${usage.cache_creation_tokens}`,
    totalOutputTokens: sql`${schema_exports.assistantThreads.totalOutputTokens} + ${usage.output_tokens}`,
    totalCostCny: sql`${schema_exports.assistantThreads.totalCostCny} + ${usage.cost_cny}`
  }).where(eq(schema_exports.assistantThreads.id, threadId)).run(), refreshThreadCounts(threadId);
}
function executeTool4(threadId, messageId, call) {
  let input2 = call.input && typeof call.input == "object" ? call.input : {}, thread = getThread(threadId);
  if (EDIT_TOOLS.includes(call.name))
    return createTextProposal(thread, messageId, call.id, call.name, input2);
  switch (call.name) {
    case "propose_project_memo":
      return createMemoProposal(thread, messageId, call.id, input2);
    case "update_thread_memo":
      return db.transaction(() => {
        let items = saveThreadMemo(threadId, applyMemoOps(getThreadMemo(thread), input2.ops, "ai"));
        return db.update(schema_exports.assistantThreads).set({ syncedThreadMemoHash: memoHash(items) }).where(eq(schema_exports.assistantThreads.id, threadId)).run(), { ok: !0, memo: items.map((item) => ({ id: item.id, text: item.text })) };
      });
    case "read_episode_context":
      return readEpisodeContext(thread.projectId, input2);
    default:
      throw new CopilotError(`\u6CA1\u6709\u540D\u4E3A ${call.name} \u7684\u5DE5\u5177`, 400, "TOOL_UNKNOWN");
  }
}

export { MAX_MESSAGE_CHARS, MAX_QUOTE_CHARS, MAX_STEPS, MAX_TOOL_ERRORS, PERSIST_INTERVAL_MS, TURN_TIMEOUT_MS, copilotEvents, emit, executeTool4, finishThread, liveState, recoverInterruptedTurns, runTurn, runs, startTurn, stopTurn, switchModel };
