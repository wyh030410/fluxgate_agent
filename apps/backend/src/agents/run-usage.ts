// Per-run token usage for Mastra/ai-sdk pipeline agents (Anthropic only).
// Mastra flattens ai-sdk usage differently across versions, so this reads every known shape:
//   totalUsage/usage.{inputTokens, outputTokens, cachedInputTokens, inputTokenDetails.{noCacheTokens,
//   cacheReadTokens, cacheWriteTokens}} and, per step, providerMetadata.anthropic.{cacheCreationInputTokens, usage}.
// With @ai-sdk/anthropic v3, inputTokens is the total (uncached input + cache read + cache write).
import { logTaskProgress } from "../utils/task-logger";

type AnyRecord = Record<string, any>;

export type AgentRunUsage = {
  input_tokens: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
  output_tokens: number;
  steps: number;
};

function count(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  if (value && typeof value === "object" && typeof (value as AnyRecord).total === "number") return count((value as AnyRecord).total);
  return undefined;
}

function sumSteps(steps: AnyRecord[], pick: (step: AnyRecord) => unknown): number | undefined {
  let found = false;
  let total = 0;
  for (const step of steps) {
    const n = count(pick(step));
    if (n !== undefined) {
      found = true;
      total += n;
    }
  }
  return found ? total : undefined;
}

export function extractAgentRunUsage(result: AnyRecord | null | undefined): AgentRunUsage | null {
  if (!result || typeof result !== "object") return null;
  const usage: AnyRecord = result.totalUsage ?? result.usage ?? {};
  const steps: AnyRecord[] = Array.isArray(result.steps) ? result.steps : [];
  const anthropicOf = (step: AnyRecord) => step?.providerMetadata?.anthropic ?? {};
  const details: AnyRecord = usage.inputTokenDetails ?? {};

  const inputTotal = count(usage.inputTokens) ?? count(usage.promptTokens);
  const output = count(usage.outputTokens) ?? count(usage.completionTokens) ?? 0;
  const cacheRead = count(details.cacheReadTokens) ?? count(usage.cachedInputTokens) ?? count(usage.inputTokens?.cacheRead)
    ?? sumSteps(steps, (s) => anthropicOf(s).usage?.cache_read_input_tokens) ?? 0;
  const cacheWrite = count(details.cacheWriteTokens) ?? count(usage.inputTokens?.cacheWrite)
    ?? sumSteps(steps, (s) => anthropicOf(s).cacheCreationInputTokens)
    ?? count(result.providerMetadata?.anthropic?.cacheCreationInputTokens) ?? 0;
  const noCache = count(details.noCacheTokens) ?? count(usage.inputTokens?.noCache);
  const input = noCache ?? Math.max(0, (inputTotal ?? 0) - cacheRead - cacheWrite);

  if (inputTotal === undefined && noCache === undefined && !output && !cacheRead && !cacheWrite) return null;
  return {
    input_tokens: input,
    cache_read_input_tokens: cacheRead,
    cache_creation_input_tokens: cacheWrite,
    output_tokens: output,
    steps: steps.length,
  };
}

/** Logs one "run-usage" line for a finished agent run and returns the result unchanged. */
export function logAgentRunUsage<T>(agentName: string, result: T): T {
  try {
    const usage = extractAgentRunUsage(result as AnyRecord);
    if (usage) {
      const prompt = usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens;
      logTaskProgress("Agent", "run-usage", {
        agent: agentName,
        ...usage,
        cache_hit_rate: prompt ? Number((usage.cache_read_input_tokens / prompt).toFixed(3)) : 0,
      });
    }
  } catch {
    // Usage logging must never break a run.
  }
  return result;
}
