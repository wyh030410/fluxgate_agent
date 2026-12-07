// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";
import { EFFORT_LEVELS, PERMISSION_MODES } from "./permissions";

function normalizeModelProvider(provider2, fallbackId) {
  let clean3 = typeof provider2 == "string" ? provider2.trim().toLowerCase() : "";
  return clean3 === "claude" || clean3 === "anthropic" ? "claude" : clean3 === "gpt" || clean3 === "openai" ? "gpt" : clean3 === "gemini" || clean3 === "google" ? "gemini" : clean3 === "other" ? "other" : fallbackId ? modelProviderOf(fallbackId) : "other";
}
function clampMaxParallelWorkers(value) {
  if (typeof value != "number" || !Number.isFinite(value)) return DEFAULT_MAX_PARALLEL_WORKERS;
  let n = Math.floor(value);
  return n < 1 ? DEFAULT_MAX_PARALLEL_WORKERS : Math.min(n, MAX_PARALLEL_WORKERS_CAP);
}
function fitDefaultEffort(wanted, efforts2) {
  let rank = (e10) => EFFORT_LEVELS.indexOf(e10);
  if (typeof wanted != "string" || !EFFORT_LEVELS.includes(wanted)) return null;
  let offered = efforts2.filter((e10) => EFFORT_LEVELS.includes(e10));
  if (offered.length === 0) return null;
  let want = wanted;
  if (offered.includes(want)) return want;
  for (let i = rank(want) - 1; i >= 0; i--) if (offered.includes(EFFORT_LEVELS[i])) return EFFORT_LEVELS[i];
  return [...offered].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}
function thinkingValue(selection) {
  return selection ? selection.mode === "budget" ? `budget:${selection.budgetTokens}` : selection.mode : "default";
}
function modelProviderOf(id) {
  return /^claude/i.test(id) ? "claude" : /^(gpt|o\d|codex)/i.test(id) ? "gpt" : /^gemini/i.test(id) ? "gemini" : "other";
}
let MODEL_PROVIDERS, FALLBACK_COLLAB_DEFAULTS, DEFAULT_CATALOG_REFRESH_SECONDS, DEFAULT_MAX_PARALLEL_WORKERS, MAX_PARALLEL_WORKERS_CAP, DEFAULT_COLLAB_RUNTIME_CONFIG, DEFAULT_CATALOG_WORKBENCH_CONFIG, THINKING_MODES, THINKING_SELECTION_CHECK, PERMISSION_MODE_SOURCES, efforts, MODEL_CHANNEL_OPTION_CHECK, CATALOG_COLLAB_DEFAULTS_CHECK, CATALOG_COLLAB_RUNTIME_CONFIG_CHECK, CATALOG_WORKBENCH_CONFIG_CHECK, MODEL_OPTION_CHECK, MODELS_RESPONSE_CHECK, SESSION_DEFAULTS_CHECK;


    MODEL_PROVIDERS = ["claude", "gpt", "gemini", "other"];
    FALLBACK_COLLAB_DEFAULTS = Object.freeze({
      collaborator: ["claude-opus-5-5"],
      worker: ["gpt-6.2-astra", "gpt-6.1-sol"]
    }), DEFAULT_CATALOG_REFRESH_SECONDS = 600, DEFAULT_MAX_PARALLEL_WORKERS = 8, MAX_PARALLEL_WORKERS_CAP = 32;
    DEFAULT_COLLAB_RUNTIME_CONFIG = Object.freeze({
      discussionRounds: 2,
      consultTimeoutSeconds: 600,
      dispatchTimeoutSeconds: 3600,
      maxParallelWorkers: DEFAULT_MAX_PARALLEL_WORKERS,
      maxCallsPerTurn: 6,
      maxCollaborators: 3,
      maxWorkers: 10,
      retryBackoffSeconds: [2, 8]
    });
    DEFAULT_CATALOG_WORKBENCH_CONFIG = Object.freeze({
      catalogRefreshSeconds: DEFAULT_CATALOG_REFRESH_SECONDS,
      collab: DEFAULT_COLLAB_RUNTIME_CONFIG
    }), THINKING_MODES = ["default", "off", "adaptive", "budget"], THINKING_SELECTION_CHECK = (value, path107) => {
      if (!value || typeof value != "object" || Array.isArray(value)) return `${path107}: expected object`;
      let v10 = value, keys2 = Object.keys(v10);
      return v10.mode === "budget" ? keys2.some((k2) => k2 !== "mode" && k2 !== "budgetTokens") ? `${path107}: unexpected field` : Number.isSafeInteger(v10.budgetTokens) && v10.budgetTokens > 0 && v10.budgetTokens <= 1e6 ? null : `${path107}.budgetTokens: expected a positive integer` : v10.mode === "default" || v10.mode === "off" || v10.mode === "adaptive" ? keys2.length === 1 ? null : `${path107}: unexpected field` : `${path107}.mode: expected one of ${THINKING_MODES.join(", ")}`;
    };
    PERMISSION_MODE_SOURCES = ["policy", "folder", "account", "builtin"];
    efforts = c3.array(c3.oneOf(EFFORT_LEVELS)), MODEL_CHANNEL_OPTION_CHECK = c3.object({
      id: c3.string({ min: 1, max: 200 }),
      groupId: c3.optional(c3.nullable(c3.number({ int: !0 }))),
      name: c3.string({ min: 1, max: 200 }),
      provider: c3.oneOf(MODEL_PROVIDERS),
      rawProvider: c3.optional(c3.nullable(c3.string({ max: 100 }))),
      priceLabel: c3.nullable(c3.string({ max: 100 })),
      sort: c3.number(),
      isDefault: c3.boolean()
    }), CATALOG_COLLAB_DEFAULTS_CHECK = c3.object({
      collaborator: c3.array(c3.string({ min: 1, max: 200 }), { max: 50 }),
      worker: c3.array(c3.string({ min: 1, max: 200 }), { max: 50 })
    }), CATALOG_COLLAB_RUNTIME_CONFIG_CHECK = c3.object({
      discussionRounds: c3.number({ int: !0, min: 1, max: 10 }),
      consultTimeoutSeconds: c3.number({ int: !0, min: 10, max: 86400 }),
      dispatchTimeoutSeconds: c3.number({ int: !0, min: 10, max: 86400 }),
      maxParallelWorkers: c3.number({ int: !0, min: 1, max: MAX_PARALLEL_WORKERS_CAP }),
      maxCallsPerTurn: c3.number({ int: !0, min: 1, max: 50 }),
      maxCollaborators: c3.optional(c3.number({ int: !0, min: 1, max: 100 })),
      maxWorkers: c3.optional(c3.number({ int: !0, min: 1, max: 100 })),
      retryBackoffSeconds: c3.array(c3.number({ min: 0, max: 3600 }), { max: 10 })
    }), CATALOG_WORKBENCH_CONFIG_CHECK = c3.object({
      catalogRefreshSeconds: c3.number({ int: !0, min: 10, max: 86400 }),
      collab: CATALOG_COLLAB_RUNTIME_CONFIG_CHECK,
      defaultTimezone: c3.optional(c3.string({ min: 1, max: 100 })),
      defaultEffort: c3.optional(c3.oneOf(EFFORT_LEVELS)),
      strings: c3.optional(c3.object({
        billingCard: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
        collabFooter: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
        rateLimitQueued: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
        billingFooter: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
        effortGuide: c3.optional(c3.nullable(c3.string({ max: 2e3 }))),
        collabScenarioTip: c3.optional(c3.nullable(c3.string({ max: 2e3 })))
      }))
    }), MODEL_OPTION_CHECK = c3.object({
      id: c3.string({ min: 1, max: 200 }),
      label: c3.string({ max: 200 }),
      provider: c3.oneOf(MODEL_PROVIDERS),
      efforts,
      defaultEffort: c3.nullable(c3.oneOf(EFFORT_LEVELS)),
      available: c3.boolean(),
      reason: c3.nullable(c3.string({ max: 200 })),
      isDefault: c3.boolean(),
      smallModel: c3.nullable(c3.string({ max: 200 })),
      baseModel: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      channelId: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
      icon: c3.optional(c3.nullable(c3.string({ min: 1, max: 100 }))),
      sort: c3.optional(c3.nullable(c3.number())),
      capabilities: c3.optional(c3.object({
        vision: c3.nullable(c3.boolean()),
        pdf: c3.nullable(c3.boolean()),
        auto: c3.nullable(c3.boolean()),
        thinking: c3.object({ kind: c3.oneOf(["unknown", "unsupported", "adaptive", "fixed"]) })
      })),
      review: c3.optional(c3.nullable(c3.object({
        source: c3.oneOf(["gateway_directory", "verification"]),
        revision: c3.string({ max: 500 }),
        evidence: c3.string({ max: 500 }),
        reviewedAt: c3.string({ max: 64 }),
        expiresAt: c3.string({ max: 64 })
      })))
    }), MODELS_RESPONSE_CHECK = c3.object({
      models: c3.nullable(c3.array(MODEL_OPTION_CHECK)),
      runnerEfforts: efforts,
      channels: c3.optional(c3.array(MODEL_CHANNEL_OPTION_CHECK)),
      collabDefaults: c3.optional(c3.nullable(CATALOG_COLLAB_DEFAULTS_CHECK)),
      workbenchConfig: c3.optional(c3.nullable(CATALOG_WORKBENCH_CONFIG_CHECK))
    }), SESSION_DEFAULTS_CHECK = c3.object({
      permissionMode: c3.oneOf(PERMISSION_MODES),
      permissionModeSource: c3.oneOf(PERMISSION_MODE_SOURCES),
      model: c3.nullable(c3.string({ min: 1, max: 200 })),
      effort: c3.nullable(c3.oneOf(EFFORT_LEVELS))
    });

export { CATALOG_COLLAB_DEFAULTS_CHECK, CATALOG_COLLAB_RUNTIME_CONFIG_CHECK, CATALOG_WORKBENCH_CONFIG_CHECK, DEFAULT_CATALOG_REFRESH_SECONDS, DEFAULT_CATALOG_WORKBENCH_CONFIG, DEFAULT_COLLAB_RUNTIME_CONFIG, DEFAULT_MAX_PARALLEL_WORKERS, FALLBACK_COLLAB_DEFAULTS, MAX_PARALLEL_WORKERS_CAP, MODELS_RESPONSE_CHECK, MODEL_CHANNEL_OPTION_CHECK, MODEL_OPTION_CHECK, MODEL_PROVIDERS, PERMISSION_MODE_SOURCES, SESSION_DEFAULTS_CHECK, THINKING_MODES, THINKING_SELECTION_CHECK, clampMaxParallelWorkers, efforts, fitDefaultEffort, modelProviderOf, normalizeModelProvider, thinkingValue };
