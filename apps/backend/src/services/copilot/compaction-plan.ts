// Token-measured, non-destructive Copilot compaction: pure planning helpers (no DB access).
// Adapted from DeepSeek Harness compaction-basic, MIT, https://github.com/deepseek-ai/deepseek-harness
//   - trigger: threshold = floor(min(W * thresholdRatio, W - O - headroom))
//   - retained tail: newest ~retainRatio * (W - O) tokens, verbatim
//   - summarized span: the oldest balanced span before the tail (never splits a tool_use/tool_result pair)
//   - overflow recovery: same selection with a retained budget of 0 (maximal head reduction)
// Differences from the harness defaults are documented next to each constant.
import { pruneToolResults } from "./tool-result-pruning";

/** Harness default: 0.8 of the context window. */
const COMPACTION_THRESHOLD_RATIO = 0.8;
/**
 * Harness default is 65,536 (sized for ~1M windows and a 64k summary budget). With a 200k Claude window
 * and 16k output that would trigger at ~59% of the window, so we use 20,000: the trigger becomes
 * min(160k, 200k - 16k - 20k) = 160k, still leaving room for one more turn plus the summary call.
 */
const COMPACTION_HEADROOM_TOKENS = 20_000;
/** Harness default: keep the newest 16% of (W - O) verbatim. */
const COMPACTION_RETAIN_RATIO = 0.16;
/** Harness default compactionRetries = 1: at most one extra compaction when pressure remains. */
const COMPACTION_PRESSURE_RETRIES = 1;
/** Harness default maxOverflowRetries = 1: exactly one retry after a confirmed context overflow. */
const MAX_OVERFLOW_RETRIES = 1;
/** Summary text cap (was 900 chars) and the summary request's max_tokens. */
const SUMMARY_MAX_CHARS = 6_000;
const SUMMARY_MAX_TOKENS = 8_192;
/** Without any measured usage, keep the old turn-count rule as a fallback (and its tail of 6 turns). */
const FALLBACK_TURN_LIMIT = 24;
const FALLBACK_KEEP_TURNS = 6;
/** Per-item clip for the summary transcript; tool outputs are pruned first (tool-result-pruning.ts). */
const TRANSCRIPT_ITEM_CHARS = 4_000;
const TRANSCRIPT_TOOL_CHARS = 1_500;

type Row = {
  id: number;
  role: string;
  kind: string;
  content?: string | null;
  blocksJson?: string | null;
  usageJson?: string | null;
  status?: string;
};

export type CompactionTrigger = "pressure" | "overflow" | "turns";

const estimateTokens = (text: string) => Math.ceil(Buffer.byteLength(text || "", "utf8") / 3);
const isTurnStart = (row: Row) => row.role === "user" && row.kind === "chat";
const rowTokens = (row: Row) => estimateTokens(row.blocksJson || row.content || "");

function compactionThreshold(window: number, maxOutput: number) {
  return Math.floor(Math.min(window * COMPACTION_THRESHOLD_RATIO, window - maxOutput - COMPACTION_HEADROOM_TOKENS));
}

function retainBudget(window: number, maxOutput: number) {
  return Math.max(0, Math.floor(COMPACTION_RETAIN_RATIO * (window - maxOutput)));
}

function parse(raw: string | null | undefined): any {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Measured size of the next prompt: the latest response's prompt (input + cache read + cache write,
 * stored as usageJson.context by the runner) plus its output, which is now part of the history.
 */
function measuredContextTokens(rows: Row[], currentCutoff = 0): number | null {
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    if (row.role !== "assistant") continue;
    const context = parse(row.usageJson)?.context;
    if (!context || !(Number(context.used_tokens) > 0)) continue;
    // A measurement taken before a later compaction no longer describes the prompt.
    if (context.compressed_upto_msg_id != null && Number(context.compressed_upto_msg_id) !== currentCutoff) return null;
    return Number(context.used_tokens) + (Number(context.output_tokens) || 0);
  }
  return null;
}

/**
 * Picks the oldest balanced span to summarize. Walks newest -> oldest accumulating estimated tokens;
 * the row where the total reaches `retainTokens` is the first kept row, then the boundary moves back to
 * a turn start. Tool pairs live inside one assistant row (blocksJson), so a turn boundary never splits
 * a tool_use/tool_result pair. Returns null when nothing older than the tail exists.
 */
function selectCompactableRange(rows: Row[], retainTokens: number) {
  if (!rows.length) return null;
  let keepFrom = 0;
  let accumulated = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    accumulated += rowTokens(rows[i]);
    if (accumulated >= retainTokens) {
      keepFrom = i;
      break;
    }
  }
  while (keepFrom > 0 && !isTurnStart(rows[keepFrom])) keepFrom--;
  if (keepFrom <= 0) return null;
  const shadowed = rows.slice(0, keepFrom);
  return {
    cutoff: shadowed[shadowed.length - 1].id,
    keepFromId: rows[keepFrom].id,
    shadowedIds: shadowed.map((row) => row.id),
    shadowedTokens: shadowed.reduce((sum, row) => sum + rowTokens(row), 0),
    keptTokens: rows.slice(keepFrom).reduce((sum, row) => sum + rowTokens(row), 0),
  };
}

/** Old rule: keep the last `keepTurns` turns. */
function selectByTurns(rows: Row[], keepTurns = FALLBACK_KEEP_TURNS) {
  const starts = rows.filter(isTurnStart);
  if (starts.length <= keepTurns) return null;
  const keepFromId = starts[starts.length - keepTurns].id;
  const shadowed = rows.filter((row) => row.id < keepFromId);
  if (!shadowed.length) return null;
  return {
    cutoff: shadowed[shadowed.length - 1].id,
    keepFromId,
    shadowedIds: shadowed.map((row) => row.id),
    shadowedTokens: shadowed.reduce((sum, row) => sum + rowTokens(row), 0),
    keptTokens: rows.filter((row) => row.id >= keepFromId).reduce((sum, row) => sum + rowTokens(row), 0),
  };
}

/**
 * Decides whether the next turn needs compaction. `measured` (from the API's usage) wins; without it the
 * existing estimate is compared to the same threshold and the turn-count rule is the fallback.
 */
function decideCompaction(input: { measured: number | null; estimate: number; turns: number; threshold: number }): CompactionTrigger | null {
  if (input.measured !== null) return input.measured >= input.threshold ? "pressure" : null;
  if (input.estimate >= input.threshold) return "pressure";
  return input.turns >= FALLBACK_TURN_LIMIT ? "turns" : null;
}

function clip(text: string, max: number) {
  const value = (text || "").trim();
  return value.length > max ? `${value.slice(0, max)}\u2026\uFF08\u5DF2\u622A\u65AD\uFF09` : value;
}

/**
 * Renders the ORIGINAL messages (not a previous summary) as a transcript for the summary request.
 * Oversized tool outputs are pruned first. If the transcript exceeds `maxTokens`, the oldest entries are
 * dropped and `omitted` reports their row ids (the caller may then supply the previous summary for them).
 */
function buildCompactionTranscript(rows: Row[], maxTokens: number) {
  const entries: { id: number; text: string }[] = [];
  for (const row of rows) {
    if (row.kind !== "chat" || (row.role !== "user" && row.role !== "assistant")) continue;
    if (row.role === "user") {
      const text = (row.content || "").trim();
      text && entries.push({ id: row.id, text: `\u7528\u6237\uFF1A${clip(text, TRANSCRIPT_ITEM_CHARS)}` });
      continue;
    }
    const messages = pruneToolResults(Array.isArray(parse(row.blocksJson)) ? parse(row.blocksJson) : [], false);
    const lines: string[] = [];
    for (const message of messages) {
      for (const block of Array.isArray(message?.content) ? message.content : []) {
        if (block?.type === "text" && typeof block.text === "string" && block.text.trim())
          lines.push(`\u52A9\u624B\uFF1A${clip(block.text, TRANSCRIPT_ITEM_CHARS)}`);
        else if (block?.type === "tool_use")
          lines.push(`\u52A9\u624B\u8C03\u7528\u5DE5\u5177 ${String(block.name)}\uFF1A${clip(JSON.stringify(block.input ?? {}), TRANSCRIPT_TOOL_CHARS)}`);
        else if (block?.type === "tool_result")
          lines.push(`\u5DE5\u5177\u7ED3\u679C${block.is_error ? "\uFF08\u51FA\u9519\uFF09" : ""}\uFF1A${clip(typeof block.content === "string" ? block.content : JSON.stringify(block.content ?? ""), TRANSCRIPT_TOOL_CHARS)}`);
      }
    }
    if (!lines.length && (row.content || "").trim()) lines.push(`\u52A9\u624B\uFF1A${clip(row.content || "", TRANSCRIPT_ITEM_CHARS)}`);
    lines.length && entries.push({ id: row.id, text: lines.join("\n") });
  }
  let total = entries.reduce((sum, entry) => sum + estimateTokens(entry.text) + 1, 0);
  let start = 0;
  while (start < entries.length - 1 && total > maxTokens) {
    total -= estimateTokens(entries[start].text) + 1;
    start++;
  }
  const kept = entries.slice(start);
  const firstKeptId = kept[0]?.id ?? Infinity;
  return {
    text: kept.map((entry) => entry.text).join("\n"),
    omitted: rows.filter((row) => row.id < firstKeptId).map((row) => row.id),
  };
}

/** Anthropic: 400 invalid_request_error "prompt is too long: N tokens > M maximum" (or 413 from a proxy). */
function isContextOverflowError(err: any): boolean {
  if (!err) return false;
  const status = Number(err.status ?? err.statusCode ?? 0);
  if (status && status !== 400 && status !== 413) return false;
  const text = [err.message, err.rawCode, err.rawMessage, err.reason].filter((v) => typeof v === "string").join(" ");
  return /prompt is too long|context[ _-]?(?:length|window)|maximum context|too many (?:input )?tokens|exceeds? (?:the )?(?:model'?s? )?(?:maximum )?context/i.test(text);
}

export {
  COMPACTION_HEADROOM_TOKENS,
  COMPACTION_PRESSURE_RETRIES,
  COMPACTION_RETAIN_RATIO,
  COMPACTION_THRESHOLD_RATIO,
  FALLBACK_KEEP_TURNS,
  FALLBACK_TURN_LIMIT,
  MAX_OVERFLOW_RETRIES,
  SUMMARY_MAX_CHARS,
  SUMMARY_MAX_TOKENS,
  buildCompactionTranscript,
  compactionThreshold,
  decideCompaction,
  estimateTokens,
  isContextOverflowError,
  measuredContextTokens,
  retainBudget,
  rowTokens,
  selectByTurns,
  selectCompactableRange,
};
