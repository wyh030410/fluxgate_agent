// Model context windows and per-response context usage for the Copilot.
// Claude models default to a 200k-token window; a model id that explicitly names a 1M context
// (for example "claude-sonnet-5-5[1m]" or "...-1m") gets 1,000,000. Extend the table, not the code.

const DEFAULT_CONTEXT_WINDOW = 200_000;
const CONTEXT_WINDOW_TABLE: ReadonlyArray<{ match: RegExp; tokens: number }> = Object.freeze([
  { match: /\[1m\]|(?:^|[-_:])1m(?:$|[-_\]])|context-1m/i, tokens: 1_000_000 },
]);

function contextWindowFor(model: string | null | undefined): number {
  const id = (model || "").trim();
  for (const entry of CONTEXT_WINDOW_TABLE) if (entry.match.test(id)) return entry.tokens;
  return DEFAULT_CONTEXT_WINDOW;
}

type AnthropicUsage = {
  input_tokens?: number;
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
  output_tokens?: number;
};

export type ContextUsage = {
  used_tokens: number;
  context_window: number;
  percent: number;
  input_tokens: number;
  cache_read_tokens: number;
  cache_creation_tokens: number;
  output_tokens: number;
};

const tokens = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Context occupied by the latest response's prompt: uncached input + cache read + cache write. */
function contextUsageFrom(usage: AnthropicUsage | null | undefined, model: string | null | undefined): ContextUsage | null {
  if (!usage || typeof usage !== "object") return null;
  const input = tokens(usage.input_tokens);
  const read = tokens(usage.cache_read_input_tokens);
  const write = tokens(usage.cache_creation_input_tokens);
  const used = input + read + write;
  if (!used) return null;
  const window = contextWindowFor(model);
  return {
    used_tokens: used,
    context_window: window,
    percent: Math.round((used / window) * 1000) / 10,
    input_tokens: input,
    cache_read_tokens: read,
    cache_creation_tokens: write,
    output_tokens: tokens(usage.output_tokens),
  };
}

export { CONTEXT_WINDOW_TABLE, DEFAULT_CONTEXT_WINDOW, contextUsageFrom, contextWindowFor };
