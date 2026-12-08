// @ts-nocheck
// Runs one Copilot compaction and records it in copilot_compactions (non-destructive: messages stay).
// Adapted from DeepSeek Harness compaction-basic, MIT, https://github.com/deepseek-ai/deepseek-harness
// Event order mirrors the harness: start row (the lock) -> summary -> end (finished_at, error on failure).
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { now } from "../../utils/response";
import { logTaskProgress, logTaskWarn } from "../../utils/task-logger";
import { listMessages } from "./store";
import { addUsage, buildSummaryRequest, callUpstream } from "./platform";
import { COMPACTION_HEADROOM_TOKENS, SUMMARY_MAX_CHARS, SUMMARY_MAX_TOKENS, buildCompactionTranscript, estimateTokens } from "./compaction-plan";

import { eq } from "drizzle-orm";

/** Room kept for the summary system prompt inside the summary request. */
const SUMMARY_PROMPT_RESERVE = 2_000;

/**
 * Summarizes every ORIGINAL message of the thread up to `range.cutoff` (not the previous summary chain)
 * and returns { summary, cutoff, compactionId }, or null when the compaction failed (the failure is
 * recorded and logged). Aborts propagate.
 */
async function runCompaction({ thread, channel, range, trigger, window, previousSummary, signal, usage, onRetry }) {
  const originals = listMessages(thread.id, 0).filter((m) => m.id <= range.cutoff);
  const fromMsgId = originals[0]?.id ?? range.shadowedIds[0];
  const compactionId = Number(db.insert(schema_exports.copilotCompactions).values({
    threadId: thread.id,
    fromMsgId,
    toMsgId: range.cutoff,
    shadowedMsgIdsJson: JSON.stringify(range.shadowedIds),
    tokenEstimate: range.shadowedTokens,
    model: channel.model,
    trigger,
    createdAt: now()
  }).run().lastInsertRowid);
  logTaskProgress("Copilot", "compaction-start", {
    threadId: thread.id,
    compactionId,
    trigger,
    fromMsgId,
    toMsgId: range.cutoff,
    shadowed: range.shadowedIds.length,
    tokenEstimate: range.shadowedTokens,
    keptTokens: range.keptTokens
  });
  const finish = (fields) => db.update(schema_exports.copilotCompactions).set({ ...fields, finishedAt: now() }).where(eq(schema_exports.copilotCompactions.id, compactionId)).run();
  try {
    const budget = window - SUMMARY_MAX_TOKENS - COMPACTION_HEADROOM_TOKENS - SUMMARY_PROMPT_RESERVE;
    const transcript = buildCompactionTranscript(originals, budget);
    // Only when the originals do not fit: the oldest part is represented by the previous summary.
    const text = transcript.omitted.length && previousSummary
      ? `\u66F4\u65E9\u90E8\u5206\u5BF9\u8BDD\u7684\u6458\u8981\uFF1A\n${previousSummary}\n\n${transcript.text}`
      : transcript.text;
    if (!text.trim()) throw new Error("nothing to summarize");
    const summarized = await callUpstream(channel, buildSummaryRequest(channel, thread, text), signal, { onRetry });
    usage && addUsage(usage, summarized.usage, channel);
    const summary = summarized.text.trim().slice(0, SUMMARY_MAX_CHARS);
    if (!summary) throw new Error("empty summary");
    const replaced = range.shadowedTokens + estimateTokens(previousSummary || "");
    if (estimateTokens(summary) >= replaced) throw new Error(`summary (${estimateTokens(summary)} tokens) is not smaller than the span it replaces (${replaced})`);
    finish({ summary, usageJson: JSON.stringify(summarized.usage ?? {}) });
    logTaskProgress("Copilot", "compaction-end", {
      threadId: thread.id,
      compactionId,
      trigger,
      summaryChars: summary.length,
      omittedOriginals: transcript.omitted.length,
      inputTokens: summarized.usage?.input_tokens,
      outputTokens: summarized.usage?.output_tokens
    });
    return { summary, cutoff: range.cutoff, compactionId };
  } catch (error) {
    finish({ error: String(error?.message || error).slice(0, 500) });
    logTaskWarn("Copilot", "compaction-end", { threadId: thread.id, compactionId, trigger, error: String(error?.message || error).slice(0, 200) });
    if (signal?.aborted) throw error;
    return null;
  }
}

export { SUMMARY_PROMPT_RESERVE, runCompaction };
