// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { now } from "../utils/response";
import { logTaskWarn } from "../utils/task-logger";

import { AsyncLocalStorage } from "node:async_hooks";
import { eq } from "drizzle-orm";
function recordToolCallReasoning(baseURL, toolCallId, reasoningContent) {
  if (!toolCallId) return;
  let key = `${(baseURL || "").replace(/\/+$/, "")}|${toolCallId}`;
  if (toolReasoningReplayMap.has(key) && toolReasoningReplayMap.delete(key), toolReasoningReplayMap.set(key, reasoningContent), toolReasoningReplayMap.size > MAX_REASONING_REPLAY_ENTRIES) {
    let oldest = toolReasoningReplayMap.keys().next().value;
    oldest !== void 0 && toolReasoningReplayMap.delete(oldest);
  }
}
function replayOpenAiToolReasoningInBody(baseURL, body6) {
  if (!Array.isArray(body6?.messages) || isOfficialOpenAIHost(baseURL)) return !1;
  let changed = !1, prefix = `${(baseURL || "").replace(/\/+$/, "")}|`;
  for (let msg of body6.messages)
    if (!(msg?.role !== "assistant" || !Array.isArray(msg.tool_calls) || msg.tool_calls.length === 0) && !("reasoning_content" in msg))
      for (let tc2 of msg.tool_calls) {
        let id = tc2?.id;
        if (typeof id == "string" && toolReasoningReplayMap.has(prefix + id)) {
          msg.reasoning_content = toolReasoningReplayMap.get(prefix + id), changed = !0;
          break;
        }
      }
  return changed;
}
function isReasoningEffort(v10) {
  return typeof v10 == "string" && REASONING_EFFORTS.includes(v10);
}
function normalizeReasoningEffort(v10, fallback) {
  return isReasoningEffort(v10) ? v10 : fallback;
}
function idleTimeoutMsForEffort(effort) {
  return REASONING_IDLE_TIMEOUT_MS[effort] ?? REASONING_IDLE_TIMEOUT_MS.off;
}
function setChatReasoningEffortServerDefault(source) {
  serverChatEffortSource = source;
}
function chatEffortFromServerDefault(level) {
  return level === "low" || level === "medium" || level === "high" ? level : level === "xhigh" || level === "max" ? "high" : null;
}
function defaultChatReasoningEffort() {
  let level = null;
  try {
    level = serverChatEffortSource?.() ?? null;
  } catch {
    level = null;
  }
  return chatEffortFromServerDefault(level) ?? DEFAULT_CHAT_REASONING_EFFORT;
}
function getChatReasoningEffort() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, CHAT_REASONING_EFFORT_KEY)).get();
  return isReasoningEffort(row?.value) ? row.value : defaultChatReasoningEffort();
}
function setChatReasoningEffort(effort) {
  if (!isReasoningEffort(effort))
    throw new Error(`chat_reasoning_effort \u5FC5\u987B\u662F ${REASONING_EFFORTS.join(" / ")} \u4E4B\u4E00`);
  return db.insert(schema_exports.appSettings).values({ key: CHAT_REASONING_EFFORT_KEY, value: effort, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value: effort, updatedAt: now() }
  }).run(), effort;
}
function getTextReasoningEffort() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, TEXT_REASONING_EFFORT_KEY)).get();
  return normalizeReasoningEffort(row?.value, DEFAULT_TEXT_REASONING_EFFORT);
}
function setTextReasoningEffort(effort) {
  if (!isReasoningEffort(effort))
    throw new Error(`text_reasoning_effort \u5FC5\u987B\u662F ${REASONING_EFFORTS.join(" / ")} \u4E4B\u4E00`);
  return db.insert(schema_exports.appSettings).values({ key: TEXT_REASONING_EFFORT_KEY, value: effort, updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value: effort, updatedAt: now() }
  }).run(), effort;
}
function parseReasoningConfigMeta(settingsRaw, model) {
  if (!settingsRaw) return {};
  try {
    let parsed = JSON.parse(settingsRaw);
    if (!parsed || typeof parsed != "object") return {};
    let isPlatform = parsed.platform === !0, supportsReasoning = typeof parsed.supports_reasoning == "boolean" ? parsed.supports_reasoning : void 0, maxEffort = isReasoningEffort(parsed.max_reasoning_effort) ? parsed.max_reasoning_effort : null;
    if (model && parsed.model_reasoning_caps && typeof parsed.model_reasoning_caps == "object") {
      let perModel = parsed.model_reasoning_caps[model];
      isReasoningEffort(perModel) ? maxEffort = perModel : perModel && typeof perModel == "object" && (typeof perModel.supports_reasoning == "boolean" && (supportsReasoning = perModel.supports_reasoning), isReasoningEffort(perModel.max_reasoning_effort) && (maxEffort = perModel.max_reasoning_effort));
    }
    return {
      ...isPlatform ? { platform: !0 } : {},
      ...supportsReasoning !== void 0 ? { supports_reasoning: supportsReasoning } : {},
      ...maxEffort !== null ? { max_reasoning_effort: maxEffort } : {}
    };
  } catch {
    return {};
  }
}
function supportsReasoningEffort(provider2, model, meta3, configKey) {
  if (configKey && isConfigReasoningUnsupported(configKey) || meta3?.supports_reasoning === !1 || meta3?.max_reasoning_effort === "off") return !1;
  if (meta3?.supports_reasoning === !0) return !0;
  let cleanModel = (model || "").trim();
  if (!cleanModel) return !1;
  let shortModel = cleanModel.includes("/") ? cleanModel.split("/").pop() : cleanModel;
  for (let pat2 of UNSUPPORTED_MODEL_PATTERNS)
    if (pat2.test(shortModel)) return !1;
  return !0;
}
function clampReasoningEffort(requested, maxEffort) {
  return !maxEffort || !isReasoningEffort(maxEffort) || EFFORT_RANK[requested] <= EFFORT_RANK[maxEffort] ? requested : maxEffort;
}
function buildReasoningConfigKey(configId, baseURL, model) {
  return `${configId ? `cfg:${configId}` : `url:${(baseURL || "").replace(/\/+$/, "")}`}|model:${(model || "").trim()}`;
}
function isConfigReasoningUnsupported(key) {
  return unsupportedReasoningConfigs.has(key);
}
function markConfigReasoningUnsupported(key, info2) {
  if (!key) return;
  let firstTime = !unsupportedReasoningConfigs.has(key);
  unsupportedReasoningConfigs.add(key), firstTime && logTaskWarn("Reasoning", "config-unsupported-fallback", {
    key,
    provider: info2.provider,
    model: info2.model,
    status: info2.status,
    reason: (info2.reason || "").replace(/\s+/g, " ").slice(0, 180)
  });
}
function shouldFallbackStripReasoning(status2, errBodyText) {
  if (status2 !== 400 && status2 !== 422) return !1;
  let text9 = (errBodyText || "").toLowerCase();
  return !/insufficient|quota|balance|rate.?limit|unauthorized|invalid.?api.?key|context_length|too many tokens|maximum context|余额|限流|鉴权|密钥/.test(text9);
}
function isOfficialTextHost(baseURL) {
  return /api\.openai\.com|generativelanguage\.googleapis\.com/i.test(baseURL || "");
}
function isOfficialOpenAIHost(baseURL) {
  return /api\.openai\.com/i.test(baseURL || "");
}
function isAnthropicAdaptiveModel(model) {
  return /claude-(?:sonnet|opus|haiku)-5-5|claude-fable-5/i.test(model || "");
}
function isGemini3Model(model, url2 = "") {
  return /gemini-3/i.test(url2) || /gemini-3/i.test(model || "");
}
function parseOpenaiThinkingOffPatch(rawEnv) {
  let fallback = {
    thinking: { type: "disabled" },
    enable_thinking: !1,
    reasoning_effort: "none"
  };
  if (!rawEnv) return fallback;
  try {
    let parsed = JSON.parse(rawEnv);
    return parsed && typeof parsed == "object" && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function mapReasoningEffortToProtocol(input2) {
  let provider2 = (input2.provider || "").toLowerCase(), rawDisable = input2.disableThinkingEnv, forceDisable = rawDisable !== void 0 && ["true", "1", "yes"].includes(rawDisable.trim().toLowerCase()), thinkingOffWhenOff = (rawDisable ?? "true").trim().toLowerCase() !== "false", anthropicToolBlocked = provider2 === "anthropic" && !!input2.hasTools && input2.anthropicToolThinkingSupported === !1;
  if (input2.configUnsupported)
    return {
      effectiveEffort: "off",
      injectedReasoning: !1,
      stripSampling: !1,
      effectiveMaxTokens: input2.maxTokens,
      bodyPatch: {}
    };
  let effectiveEffort = !forceDisable && !anthropicToolBlocked && supportsReasoningEffort(provider2, input2.model, input2.meta) ? clampReasoningEffort(input2.effort, input2.meta?.max_reasoning_effort) : "off";
  if (provider2 === "anthropic") {
    if (effectiveEffort === "off")
      return {
        effectiveEffort: "off",
        injectedReasoning: !1,
        stripSampling: !1,
        effectiveMaxTokens: input2.maxTokens,
        bodyPatch: {}
      };
    if (isAnthropicAdaptiveModel(input2.model)) {
      let minMax = effectiveEffort === "high" ? 32768 : effectiveEffort === "medium" ? 20480 : 12288;
      return {
        effectiveEffort,
        injectedReasoning: !0,
        stripSampling: !0,
        effectiveMaxTokens: Math.max(input2.maxTokens ?? 16384, minMax),
        bodyPatch: {
          thinking: { type: "adaptive" },
          output_config: { effort: effectiveEffort }
        }
      };
    }
    let budget = ANTHROPIC_THINKING_BUDGETS[effectiveEffort];
    return {
      effectiveEffort,
      injectedReasoning: !0,
      stripSampling: !0,
      // Anthropic 硬约束：max_tokens 必须严格大于 thinking.budget_tokens，并给正文/工具调用预留充足余量
      effectiveMaxTokens: Math.max(input2.maxTokens ?? 16384, budget + 8192),
      bodyPatch: {
        thinking: { type: "enabled", budget_tokens: budget }
      }
    };
  }
  if (provider2 === "gemini") {
    let gem3 = isGemini3Model(input2.model, input2.url);
    if (effectiveEffort === "off") {
      let offConfig = thinkingOffWhenOff && !isOfficialTextHost(input2.baseURL) ? gem3 ? { thinkingLevel: "low" } : { thinkingBudget: 0, includeThoughts: !1 } : void 0;
      return {
        effectiveEffort: "off",
        injectedReasoning: !1,
        stripSampling: !1,
        effectiveMaxTokens: input2.maxTokens,
        bodyPatch: {},
        ...offConfig ? { geminiThinkingConfig: offConfig } : {}
      };
    }
    if (gem3)
      return {
        effectiveEffort,
        injectedReasoning: !0,
        stripSampling: !1,
        effectiveMaxTokens: input2.maxTokens,
        bodyPatch: {},
        geminiThinkingConfig: {
          thinkingLevel: effectiveEffort,
          includeThoughts: !0
        }
      };
    let budget = GEMINI2_THINKING_BUDGETS[effectiveEffort];
    return {
      effectiveEffort,
      injectedReasoning: !0,
      stripSampling: !1,
      effectiveMaxTokens: input2.maxTokens !== void 0 ? Math.max(input2.maxTokens, budget + 8192) : void 0,
      bodyPatch: {},
      geminiThinkingConfig: {
        thinkingBudget: budget,
        includeThoughts: !0
      }
    };
  }
  let isPlatformOpenAi = !!input2.meta?.platform && provider2 === "openai";
  if (effectiveEffort === "off") {
    let offPatch = thinkingOffWhenOff && !isOfficialTextHost(input2.baseURL) && !isPlatformOpenAi ? parseOpenaiThinkingOffPatch(input2.thinkingOffPatchEnv) : {};
    return {
      effectiveEffort: "off",
      injectedReasoning: !1,
      stripSampling: !1,
      effectiveMaxTokens: input2.maxTokens,
      bodyPatch: offPatch
    };
  }
  let shortModel = (input2.model || "").trim().split("/").pop() || "", isOpenAiReasoningSeries = /^(?:o\d|gpt-(?:[5-9]|\d{2}))/i.test(shortModel);
  return {
    effectiveEffort,
    injectedReasoning: !0,
    stripSampling: isOpenAiReasoningSeries,
    effectiveMaxTokens: input2.maxTokens,
    bodyPatch: {
      reasoning_effort: effectiveEffort
    }
  };
}
function applyReasoningPlanToBody(provider2, body6, plan) {
  let p = (provider2 || "").toLowerCase(), changed = !1;
  if (p === "gemini" && Array.isArray(body6?.contents))
    return plan.geminiThinkingConfig && (body6.generationConfig = {
      ...body6.generationConfig || {},
      thinkingConfig: plan.geminiThinkingConfig
    }, changed = !0), plan.effectiveMaxTokens !== void 0 && body6.generationConfig?.maxOutputTokens !== void 0 && (body6.generationConfig.maxOutputTokens = plan.effectiveMaxTokens, changed = !0), changed;
  if (Array.isArray(body6?.messages)) {
    if (plan.injectedReasoning && (delete body6.enable_thinking, delete body6.thinking, delete body6.reasoning_effort), Object.keys(plan.bodyPatch).length > 0) {
      if (plan.bodyPatch.output_config && body6.output_config && typeof body6.output_config == "object") {
        body6.output_config = { ...body6.output_config, ...plan.bodyPatch.output_config };
        let { output_config: _oc, ...rest2 } = plan.bodyPatch;
        Object.assign(body6, rest2);
      } else
        Object.assign(body6, plan.bodyPatch);
      changed = !0;
    }
    plan.stripSampling && ("temperature" in body6 && (delete body6.temperature, changed = !0), "top_p" in body6 && (delete body6.top_p, changed = !0), "top_k" in body6 && (delete body6.top_k, changed = !0)), plan.effectiveMaxTokens !== void 0 && body6.max_tokens !== void 0 && (body6.max_tokens = plan.effectiveMaxTokens, changed = !0);
  }
  return changed;
}
function stripReasoningFromBody(provider2, body6, opts = {}) {
  let clone3 = JSON.parse(JSON.stringify(body6)), p = (provider2 || "").toLowerCase();
  return p === "gemini" ? (clone3.generationConfig && typeof clone3.generationConfig == "object" && (delete clone3.generationConfig.thinkingConfig, opts.baseMaxTokens !== void 0 && clone3.generationConfig.maxOutputTokens !== void 0 && (clone3.generationConfig.maxOutputTokens = opts.baseMaxTokens)), clone3) : (delete clone3.reasoning_effort, delete clone3.thinking, delete clone3.enable_thinking, clone3.output_config && typeof clone3.output_config == "object" && (delete clone3.output_config.effort, Object.keys(clone3.output_config).length === 0 && delete clone3.output_config), opts.baseMaxTokens !== void 0 && clone3.max_tokens !== void 0 && (clone3.max_tokens = opts.baseMaxTokens), opts.baseTemperature !== void 0 && opts.baseTemperature !== null && (clone3.temperature = p === "anthropic" ? Math.min(1, Math.max(0, opts.baseTemperature)) : opts.baseTemperature), clone3);
}
let upstreamActivityStorage, MAX_REASONING_REPLAY_ENTRIES, toolReasoningReplayMap, REASONING_EFFORTS, DEFAULT_CHAT_REASONING_EFFORT, DEFAULT_TEXT_REASONING_EFFORT, CHAT_REASONING_EFFORT_KEY, TEXT_REASONING_EFFORT_KEY, EFFORT_RANK, ANTHROPIC_THINKING_BUDGETS, GEMINI2_THINKING_BUDGETS, REASONING_IDLE_TIMEOUT_MS, UNSUPPORTED_TEXT_REASONING_TASKS, serverChatEffortSource, UNSUPPORTED_MODEL_PATTERNS, unsupportedReasoningConfigs;




    upstreamActivityStorage = new AsyncLocalStorage(), MAX_REASONING_REPLAY_ENTRIES = 512, toolReasoningReplayMap = /* @__PURE__ */ new Map();
    REASONING_EFFORTS = ["off", "low", "medium", "high"], DEFAULT_CHAT_REASONING_EFFORT = "medium", DEFAULT_TEXT_REASONING_EFFORT = "off", CHAT_REASONING_EFFORT_KEY = "chat_reasoning_effort", TEXT_REASONING_EFFORT_KEY = "text_reasoning_effort", EFFORT_RANK = Object.freeze({
      off: 0,
      low: 1,
      medium: 2,
      high: 3
    }), ANTHROPIC_THINKING_BUDGETS = Object.freeze({
      low: 4096,
      medium: 10240,
      high: 24576
    }), GEMINI2_THINKING_BUDGETS = Object.freeze({
      low: 2048,
      medium: 8192,
      high: 24576
    }), REASONING_IDLE_TIMEOUT_MS = Object.freeze({
      off: 12e4,
      low: 18e4,
      medium: 3e5,
      high: 48e4
    }), UNSUPPORTED_TEXT_REASONING_TASKS = Object.freeze([]);
    serverChatEffortSource = null;
    UNSUPPORTED_MODEL_PATTERNS = [
      /^gpt-3\.5/i,
      /^gpt-4(?:-(?:turbo|0\d+|1106|32k|vision))?(?:$|[-_])/i,
      /^(?:chat)?gpt-4o(?:$|[-_])/i,
      /^gpt-4\.1(?:$|[-_])/i,
      /^gpt-4\.5(?:$|[-_])/i,
      /^claude-(?:instant|2(?:\.\d+)?|3-(?:opus|sonnet|haiku)|3[-.]5[-_])/i,
      /^gemini-1(?:\.\d+)?(?:$|[-_])/i,
      /^gemini-pro$/i,
      /^gemini-2\.0-flash(?:-lite|-exp|-001)?$/i,
      /^(?:qwen-max|qwen-plus|qwen-turbo)(?:$|[-_])/i,
      /^qwen2(?:\.5)?-(?!.*thinking)/i,
      /\b(?:non-reasoning|no-thinking|no-think)\b/i
    ];
    unsupportedReasoningConfigs = /* @__PURE__ */ new Set();

export { ANTHROPIC_THINKING_BUDGETS, CHAT_REASONING_EFFORT_KEY, DEFAULT_CHAT_REASONING_EFFORT, DEFAULT_TEXT_REASONING_EFFORT, EFFORT_RANK, GEMINI2_THINKING_BUDGETS, MAX_REASONING_REPLAY_ENTRIES, REASONING_EFFORTS, REASONING_IDLE_TIMEOUT_MS, TEXT_REASONING_EFFORT_KEY, UNSUPPORTED_MODEL_PATTERNS, UNSUPPORTED_TEXT_REASONING_TASKS, applyReasoningPlanToBody, buildReasoningConfigKey, chatEffortFromServerDefault, clampReasoningEffort, defaultChatReasoningEffort, getChatReasoningEffort, getTextReasoningEffort, idleTimeoutMsForEffort, isAnthropicAdaptiveModel, isConfigReasoningUnsupported, isGemini3Model, isOfficialOpenAIHost, isOfficialTextHost, isReasoningEffort, mapReasoningEffortToProtocol, markConfigReasoningUnsupported, normalizeReasoningEffort, parseOpenaiThinkingOffPatch, parseReasoningConfigMeta, recordToolCallReasoning, replayOpenAiToolReasoningInBody, serverChatEffortSource, setChatReasoningEffort, setChatReasoningEffortServerDefault, setTextReasoningEffort, shouldFallbackStripReasoning, stripReasoningFromBody, supportsReasoningEffort, toolReasoningReplayMap, unsupportedReasoningConfigs, upstreamActivityStorage };
