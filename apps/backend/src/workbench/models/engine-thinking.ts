// What the built-in Claude Code does with the choice "thinking off / a fixed budget" (MAX_THINKING_TOKENS), per model.
// Read from the engine 2.1.337 and checked by test/session-thinking.test.mjs against the requests it sends. A model that
// is not listed here always thinks (Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5, Fable), is replaced by a newer
// one (Opus 4 and 4.1), has no thinking, or is unknown: nothing is offered for it, effort is the setting there.
type Thinking = { canDisable: true; requiresNewSession: false; builtin: true } & ({ kind: "adaptive" } | { kind: "fixed"; minBudget: number; maxBudget: number });

const SAME = { canDisable: true, requiresNewSession: false, builtin: true } as const;
/** The engine puts any budget into this range by itself. */
const FIXED: Thinking = { ...SAME, kind: "fixed", minBudget: 1024, maxBudget: 31_999 }, ADAPTIVE: Thinking = { ...SAME, kind: "adaptive" };
const MODELS: Record<string, Thinking> = {
  "claude-sonnet-4": FIXED, "claude-sonnet-4-0": FIXED, "claude-sonnet-4-5": FIXED, "claude-haiku-4-5": FIXED, "claude-opus-4-5": FIXED,
  "claude-opus-4-6": ADAPTIVE, "claude-sonnet-4-6": ADAPTIVE, "claude-opus-4-7": ADAPTIVE, "claude-opus-4-8": ADAPTIVE, "claude-sonnet-5": ADAPTIVE, "claude-opus-5": ADAPTIVE
};

/** `null` when there is nothing to choose. The engine of another machine is not started with this setting. */
export function engineThinking(modelId: unknown, runnerKind: unknown): Thinking | null {
  if (typeof modelId !== "string" || runnerKind !== "local-claude") return null;
  return MODELS[modelId.toLowerCase().replace(/\[1m\]$/, "").replace(/-\d{8}$/, "")] ?? null;
}
