// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { getStudioClientHeaders } from "../../integration/client-identity";
import { isLoggedIn, isPlatformTextEnabled, markPlatformTextDisabledByGateway, reensurePlatformKeyOn401, triggerCatalogRefreshOnModelDenied } from "../../integration/fluxgate";
import { parseGatewayError } from "../../integration/gateway-errors";
import { applyPlatformSession } from "../../integration/platform-session";
import { joinProviderUrl } from "../adapters/url";
import { getDefaultModelSetting } from "../ai";
import { COPILOT_TOOLS, SNAPSHOT_ACK, estimateTokens2, systemPrompt } from "./context";
import { CopilotError, parseJson } from "./store";
import { applyReasoningPlanToBody, buildReasoningConfigKey, getChatReasoningEffort, idleTimeoutMsForEffort, isConfigReasoningUnsupported, mapReasoningEffortToProtocol, markConfigReasoningUnsupported, normalizeReasoningEffort, parseReasoningConfigMeta, shouldFallbackStripReasoning, stripReasoningFromBody } from "../reasoning-effort";
import { isPlatformConfigSettings, parsePlatformClientKind } from "../../utils/provider-lock";
import { retryUpstream } from "../../integration/upstream-retry";

import { randomUUID as randomUUID9 } from "node:crypto";
import { and, eq } from "drizzle-orm";

/* ---- */
var UNSUITABLE_MODEL = /codex|nano|luna|flash|(?:^|[-_])lite(?:$|[-_])/i;
function platformTextRows() {
  return db.select().from(schema_exports.aiServiceConfigs).where(and(eq(schema_exports.aiServiceConfigs.serviceType, "text"), eq(schema_exports.aiServiceConfigs.isActive, !0))).all().filter((row) => isPlatformConfigSettings(row.settings) && parsePlatformClientKind(row.settings, "text", row.provider) !== null && !!row.apiKey).sort((a, b) => (b.priority || 0) - (a.priority || 0) || a.id - b.id);
}
function rowModels(row) {
  let parsed = parseJson(row.model, null);
  return (Array.isArray(parsed) ? parsed : row.model ? [row.model] : []).map(String).filter((model) => model && !UNSUITABLE_MODEL.test(model));
}
function listAssistantModels() {
  let fallback = defaultModel();
  return platformTextRows().flatMap((row) => rowModels(row).map((model) => ({
    config_id: row.id,
    model,
    label: row.name || model,
    provider: (row.provider || "").toLowerCase(),
    is_default: model === fallback
  })));
}
function defaultModel() {
  let rows = platformTextRows(), setting = getDefaultModelSetting("text");
  if (setting) {
    let row = rows.find((r) => r.id === setting.configId);
    if (row && rowModels(row).includes(setting.model)) return setting.model;
  }
  for (let row of rows) {
    let [model] = rowModels(row);
    if (model) return model;
  }
  return null;
}
function resolveChannel(model) {
  if (!isLoggedIn()) throw new CopilotError("\u8BF7\u5148\u767B\u5F55 Fluxgate Agent \u8D26\u53F7\u540E\u518D\u4F7F\u7528\u5BF9\u8BDD\u52A9\u624B\u3002", 401, "AUTH_REQUIRED");
  if (!isPlatformTextEnabled()) throw new CopilotError("\u5E73\u53F0\u6587\u672C\u6A21\u578B\u6682\u672A\u5F00\u653E\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", 503, "STUDIO_SERVICE_DISABLED");
  let wanted = model || defaultModel(), row = wanted ? platformTextRows().find((r) => rowModels(r).includes(wanted)) : void 0;
  if (!row || !wanted)
    throw new CopilotError(
      model ? "\u8FD9\u4E2A\u6A21\u578B\u5F53\u524D\u4E0D\u53EF\u7528\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6A21\u578B\u3002" : "\u5F53\u524D\u6682\u65E0\u53EF\u7528\u7684\u5E73\u53F0\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002",
      model ? 403 : 503,
      model ? "STUDIO_MODEL_NOT_ALLOWED" : "STUDIO_SERVICE_DISABLED"
    );
  let provider2 = (row.provider || "").toLowerCase(), baseUrl = joinProviderUrl(row.baseUrl, "/v1", ""), settings = parseJson(row.settings, {});
  return {
    configId: row.id,
    provider: provider2,
    model: wanted,
    label: row.name || wanted,
    baseUrl,
    endpoint: provider2 === "anthropic" ? `${baseUrl}/messages` : `${baseUrl}/chat/completions`,
    apiKey: row.apiKey,
    clientKind: parsePlatformClientKind(row.settings, "text", provider2),
    settings: row.settings,
    pricing: settings.pricing_cny_per_mtok && typeof settings.pricing_cny_per_mtok == "object" ? settings.pricing_cny_per_mtok : null
  };
}
var FALLBACK_RATE_MULTIPLIER = 2, FALLBACK_USD_PER_MTOK = [
  { match: /opus/i, price: { input: 4, output: 20, cache_read: 0.2, cache_write_5m: 5, cache_write_1h: 8 } },
  { match: /haiku/i, price: { input: 0.1, output: 0.5, cache_read: 0.01, cache_write_5m: 0.125, cache_write_1h: 0.2 } },
  { match: /sonnet-4/i, price: { input: 3, output: 15, cache_read: 0.3, cache_write_5m: 3.75, cache_write_1h: 6 } },
  { match: /claude|sonnet/i, price: { input: 2, output: 10, cache_read: 0.2, cache_write_5m: 2.5, cache_write_1h: 4 } },
  { match: /mini|terra/i, price: { input: 0.5, output: 3, cache_read: 0.05, cache_write_5m: 0.5, cache_write_1h: 0.5 } },
  { match: /./, price: { input: 2.5, output: 15, cache_read: 0.25, cache_write_5m: 2.5, cache_write_1h: 2.5 } }
], emptyUsage = () => ({
  input_tokens: 0,
  cache_read_tokens: 0,
  cache_creation_tokens: 0,
  cache_creation_5m_tokens: 0,
  cache_creation_1h_tokens: 0,
  output_tokens: 0,
  cache_hit_rate: 0,
  cost_cny: 0,
  estimated: !1,
  requests: 0
}), num = (value) => {
  let n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
function addUsage(total2, raw2, channel) {
  let usage = raw2 || {}, input2, read, write2, write1h = 0, output;
  channel.provider === "anthropic" ? (input2 = num(usage.input_tokens), read = num(usage.cache_read_input_tokens), write2 = num(usage.cache_creation_input_tokens), write1h = Math.min(write2, num(usage.cache_creation?.ephemeral_1h_input_tokens)), output = num(usage.output_tokens)) : (read = num(usage.prompt_tokens_details?.cached_tokens), write2 = num(usage.prompt_tokens_details?.cache_creation_tokens), input2 = Math.max(0, num(usage.prompt_tokens) - read - write2), output = num(usage.completion_tokens));
  let write5m = write2 - write1h;
  total2.input_tokens += input2, total2.cache_read_tokens += read, total2.cache_creation_tokens += write2, total2.cache_creation_5m_tokens += write5m, total2.cache_creation_1h_tokens += write1h, total2.output_tokens += output, total2.requests += 1;
  let allInput = total2.input_tokens + total2.cache_read_tokens + total2.cache_creation_tokens;
  total2.cache_hit_rate = allInput ? total2.cache_read_tokens / allInput : 0;
  let price = channel.pricing;
  if (!price) {
    total2.estimated = !0;
    let usd = FALLBACK_USD_PER_MTOK.find((entry2) => entry2.match.test(channel.model)).price;
    price = Object.fromEntries(Object.entries(usd).map(([key, value]) => [key, value * FALLBACK_RATE_MULTIPLIER]));
  }
  let inputPrice = price.input ?? 0;
  total2.cost_cny += (input2 * inputPrice + read * (price.cache_read ?? inputPrice * 0.1) + write5m * (price.cache_write_5m ?? inputPrice * 1.25) + write1h * (price.cache_write_1h ?? inputPrice * 2) + output * (price.output ?? 0)) / 1e6;
}
var LONG_TTL_MIN_PREFIX_TOKENS = 4e3, EXTENDED_TTL_BETA = "extended-cache-ttl-2025-04-11", BASE_MAX_TOKENS = (() => {
  let n = Number(process.env.AI_MAX_TOKENS || 16384);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 16384;
})();
function prefixTtl(system, snapshotText) {
  let forced = process.env.FLUXGATE_COPILOT_CACHE_TTL;
  return forced === "5m" || forced === "1h" ? forced : estimateTokens2(JSON.stringify(COPILOT_TOOLS) + system + snapshotText) >= LONG_TTL_MIN_PREFIX_TOKENS ? "1h" : "5m";
}
var cacheControl = (ttl) => ttl === "1h" ? { type: "ephemeral", ttl: "1h" } : { type: "ephemeral" };
function toOpenAiMessages(messages) {
  let out2 = [];
  for (let message of messages) {
    if (message.role === "assistant") {
      let text10 = message.content.filter((b) => b.type === "text").map((b) => b.text).join(""), calls = message.content.filter((b) => b.type === "tool_use").map((b) => ({ id: b.id, type: "function", function: { name: b.name, arguments: JSON.stringify(b.input ?? {}) } }));
      if (!text10 && !calls.length) continue;
      out2.push({ role: "assistant", content: text10 || null, ...calls.length ? { tool_calls: calls } : {} });
      continue;
    }
    for (let block of message.content)
      block.type === "tool_result" && out2.push({ role: "tool", tool_call_id: block.tool_use_id, content: block.content });
    let text9 = message.content.filter((b) => b.type === "text").map((b) => b.text).join(`

`);
    text9 && out2.push({ role: "user", content: text9 });
  }
  return out2;
}
function buildRequest(channel, thread, snapshotText, conversation, opts = {}) {
  let system = systemPrompt(thread.stageKey), effort = normalizeReasoningEffort(thread.reasoningEffort, getChatReasoningEffort()), reasoningKey = buildReasoningConfigKey(channel.configId, channel.baseUrl, channel.model), plan = mapReasoningEffortToProtocol({
    effort,
    provider: channel.provider,
    model: channel.model,
    baseURL: channel.baseUrl,
    maxTokens: channel.provider === "anthropic" ? BASE_MAX_TOKENS : void 0,
    meta: parseReasoningConfigMeta(channel.settings, channel.model),
    configUnsupported: isConfigReasoningUnsupported(reasoningKey),
    hasTools: !0,
    // 思考块连同签名原样落库并回传，带工具时也可以开思考
    anthropicToolThinkingSupported: !0
  }), headers = { "Content-Type": "application/json", ...getStudioClientHeaders() }, body6;
  if (channel.provider === "anthropic") {
    let ttl = prefixTtl(system, snapshotText), messages = [
      { role: "user", content: [{ type: "text", text: snapshotText, cache_control: cacheControl(ttl) }] },
      { role: "assistant", content: [{ type: "text", text: SNAPSHOT_ACK }] },
      ...conversation.map((message) => ({ role: message.role, content: message.content }))
    ], last2 = messages[messages.length - 1];
    last2.content = [...last2.content.slice(0, -1), { ...last2.content[last2.content.length - 1], cache_control: cacheControl("5m") }], body6 = {
      model: channel.model,
      max_tokens: BASE_MAX_TOKENS,
      stream: !0,
      system: [{ type: "text", text: system, cache_control: cacheControl(ttl) }],
      tools: COPILOT_TOOLS,
      ...opts.forbidTools ? { tool_choice: { type: "none" } } : {},
      messages
    }, headers["x-api-key"] = channel.apiKey, headers["anthropic-version"] = "2023-06-01", ttl === "1h" && (headers["anthropic-beta"] = EXTENDED_TTL_BETA);
  } else
    body6 = {
      model: channel.model,
      stream: !0,
      stream_options: { include_usage: !0 },
      tools: COPILOT_TOOLS.map((tool4) => ({ type: "function", function: { name: tool4.name, description: tool4.description, parameters: tool4.input_schema } })),
      ...opts.forbidTools ? { tool_choice: "none" } : {},
      messages: [
        { role: "system", content: system },
        { role: "user", content: snapshotText },
        { role: "assistant", content: SNAPSHOT_ACK },
        ...toOpenAiMessages(conversation)
      ]
    }, headers.Authorization = `Bearer ${channel.apiKey}`;
  return applyPlatformSession(channel.provider, body6, headers, thread.providerSessionSeed), applyReasoningPlanToBody(channel.provider, body6, plan), {
    body: body6,
    headers,
    plainBody: plan.injectedReasoning ? stripReasoningFromBody(channel.provider, body6, { baseMaxTokens: channel.provider === "anthropic" ? BASE_MAX_TOKENS : void 0 }) : null,
    reasoningKey,
    effort: plan.effectiveEffort
  };
}
function buildSummaryRequest(channel, thread, transcript) {
  let system = "\u4F60\u5728\u5E2E\u4E00\u4E2A\u521B\u4F5C\u52A9\u624B\u6574\u7406\u8F83\u65E9\u7684\u5BF9\u8BDD\u3002\u628A\u4E0B\u9762\u7684\u5BF9\u8BDD\u6574\u7406\u6210\u4E0D\u8D85\u8FC7 600 \u5B57\u7684\u51B3\u7B56\u6458\u8981\uFF1A\u5DF2\u7ECF\u5B9A\u4E0B\u6765\u7684\u4FEE\u6539\u65B9\u5411\u3001\u88AB\u5426\u51B3\u7684\u65B9\u6848\u3001\u5C1A\u672A\u89E3\u51B3\u7684\u95EE\u9898\u3002\u5DF2\u7ECF\u660E\u786E\u5199\u6210\u300C\u8981\u6C42\u300D\u7684\u5185\u5BB9\u4E0D\u7528\u91CD\u590D\u3002\u53EA\u8F93\u51FA\u6458\u8981\u6B63\u6587\u3002", headers = { "Content-Type": "application/json", ...getStudioClientHeaders() }, body6;
  return channel.provider === "anthropic" ? (body6 = {
    model: channel.model,
    max_tokens: 2048,
    stream: !0,
    system,
    messages: [{ role: "user", content: [{ type: "text", text: transcript }] }]
  }, headers["x-api-key"] = channel.apiKey, headers["anthropic-version"] = "2023-06-01") : (body6 = {
    model: channel.model,
    stream: !0,
    stream_options: { include_usage: !0 },
    messages: [{ role: "system", content: system }, { role: "user", content: transcript }]
  }, headers.Authorization = `Bearer ${channel.apiKey}`), applyPlatformSession(channel.provider, body6, headers, thread.providerSessionSeed), { body: body6, headers, plainBody: null, reasoningKey: "", effort: "off" };
}
async function post(channel, request, body6, apiKey, signal) {
  let headers = { ...request.headers };
  return channel.provider === "anthropic" ? headers["x-api-key"] = apiKey : headers.Authorization = `Bearer ${apiKey}`, retryUpstream(() => fetch(channel.endpoint, { method: "POST", headers, body: JSON.stringify(body6), signal }), { signal, scope: "Copilot" });
}
async function callUpstream(channel, request, signal, handlers = {}) {
  let idle = new AbortController(), idleMs = idleTimeoutMsForEffort(request.effort), timer, touch = () => {
    clearTimeout(timer), timer = setTimeout(() => idle.abort(new Error("\u6A21\u578B\u957F\u65F6\u95F4\u6CA1\u6709\u54CD\u5E94\uFF0C\u5DF2\u505C\u6B62\u7B49\u5F85")), idleMs);
  }, combined = AbortSignal.any([signal, idle.signal]);
  touch();
  try {
    let body6 = request.body, apiKey = channel.apiKey, response = await post(channel, request, body6, apiKey, combined);
    if (!response.ok && request.plainBody && (response.status === 400 || response.status === 422)) {
      let text9 = await response.clone().text().catch(() => "");
      !/STUDIO_MODEL_NOT_ALLOWED/i.test(text9) && shouldFallbackStripReasoning(response.status, text9) && (markConfigReasoningUnsupported(request.reasoningKey, { provider: channel.provider, model: channel.model, status: response.status, reason: text9 }), body6 = request.plainBody, response = await post(channel, request, body6, apiKey, combined));
    }
    if (!response.ok) {
      let text9 = await response.text().catch(() => ""), error48 = parseGatewayError(response.status, text9, response.headers);
      if (error48.reason === "INVALID_API_KEY") {
        let fresh = await reensurePlatformKeyOn401(channel.clientKind);
        fresh && (apiKey = fresh, response = await post(channel, request, body6, apiKey, combined), response.ok || (text9 = await response.text().catch(() => ""), error48 = parseGatewayError(response.status, text9, response.headers)));
      }
      if (!response.ok)
        throw error48.reason === "STUDIO_MODEL_NOT_ALLOWED" ? triggerCatalogRefreshOnModelDenied() : error48.reason === "STUDIO_SERVICE_DISABLED" && markPlatformTextDisabledByGateway(), error48;
    }
    if (!response.body) throw new CopilotError("\u5E73\u53F0\u8FD4\u56DE\u4E86\u7A7A\u54CD\u5E94", 503, "UPSTREAM_ERROR");
    return await readStream(channel.provider, response.body, touch, handlers);
  } catch (e10) {
    throw idle.signal.aborted && !signal.aborted ? new CopilotError("\u6A21\u578B\u957F\u65F6\u95F4\u6CA1\u6709\u54CD\u5E94\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", 503, "UPSTREAM_TIMEOUT") : e10;
  } finally {
    clearTimeout(timer);
  }
}
async function readStream(provider2, stream2, touch, handlers) {
  let reader = stream2.getReader(), decoder2 = new TextDecoder(), anthropicBlocks = [], partialJson = /* @__PURE__ */ new Map(), openAiCalls = /* @__PURE__ */ new Map(), malformedToolCalls = /* @__PURE__ */ new Set(), usage = {}, text9 = "", finished = !1, thinkingAnnounced = !1, parseArgs = (id, raw2) => {
    if (!raw2.trim()) return {};
    try {
      return JSON.parse(raw2);
    } catch {
      return malformedToolCalls.add(id), {};
    }
  }, consume = (data) => {
    if (data === "[DONE]") {
      finished = !0;
      return;
    }
    let event;
    try {
      event = JSON.parse(data);
    } catch {
      return;
    }
    if (event?.type === "error" || event?.error)
      throw new CopilotError(event.error?.message || "\u5E73\u53F0\u6D41\u5F0F\u54CD\u5E94\u51FA\u9519", 503, "UPSTREAM_ERROR");
    if (provider2 === "anthropic") {
      switch (event.type) {
        case "message_start":
          usage = { ...event.message?.usage ?? {} };
          break;
        case "message_delta":
          event.usage && (usage = { ...usage, ...event.usage });
          break;
        case "content_block_start": {
          let block = event.content_block ?? {};
          block.type === "text" ? anthropicBlocks[event.index] = { type: "text", text: block.text || "" } : block.type === "thinking" ? (anthropicBlocks[event.index] = { type: "thinking", thinking: block.thinking || "", ...block.signature ? { signature: block.signature } : {} }, thinkingAnnounced || (thinkingAnnounced = !0, handlers.onPhase?.("thinking"))) : block.type === "redacted_thinking" ? anthropicBlocks[event.index] = { type: "redacted_thinking", data: block.data || "" } : block.type === "tool_use" && (anthropicBlocks[event.index] = { type: "tool_use", id: block.id, name: block.name, input: block.input ?? {} }, partialJson.set(event.index, ""), handlers.onPhase?.("tool", block.name));
          break;
        }
        case "content_block_delta": {
          let block = anthropicBlocks[event.index], delta2 = event.delta ?? {};
          if (!block) break;
          delta2.type === "text_delta" && block.type === "text" ? (block.text += delta2.text, text9 += delta2.text, handlers.onText?.(delta2.text)) : delta2.type === "thinking_delta" && block.type === "thinking" ? block.thinking += delta2.thinking : delta2.type === "signature_delta" && block.type === "thinking" ? block.signature = (block.signature ?? "") + delta2.signature : delta2.type === "input_json_delta" && partialJson.set(event.index, (partialJson.get(event.index) ?? "") + delta2.partial_json);
          break;
        }
        case "content_block_stop": {
          let block = anthropicBlocks[event.index];
          block?.type === "tool_use" && partialJson.get(event.index) && (block.input = parseArgs(block.id, partialJson.get(event.index)));
          break;
        }
        case "message_stop":
          finished = !0;
          break;
      }
      return;
    }
    event.usage && (usage = event.usage);
    let delta = event.choices?.[0]?.delta;
    if (delta) {
      (delta.reasoning_content || delta.reasoning) && !thinkingAnnounced && (thinkingAnnounced = !0, handlers.onPhase?.("thinking")), typeof delta.content == "string" && delta.content && (text9 += delta.content, handlers.onText?.(delta.content));
      for (let call of delta.tool_calls ?? []) {
        let index = call.index ?? 0, current = openAiCalls.get(index) ?? { id: "", name: "", args: "" };
        !current.name && call.function?.name && handlers.onPhase?.("tool", call.function.name), current.id += call.id ?? "", current.name += call.function?.name ?? "", current.args += call.function?.arguments ?? "", openAiCalls.set(index, current);
      }
    }
  }, buffer = "";
  try {
    for (; ; ) {
      let part = await reader.read();
      touch(), buffer += decoder2.decode(part.value ?? new Uint8Array(), { stream: !part.done });
      let boundary;
      for (; boundary = /\r?\n\r?\n/.exec(buffer); ) {
        let frame = buffer.slice(0, boundary.index);
        buffer = buffer.slice(boundary.index + boundary[0].length);
        let data = frame.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join(`
`);
        data && consume(data);
      }
      if (part.done) break;
    }
  } finally {
    await reader.cancel().catch(() => {
    });
  }
  if (!finished) throw new CopilotError("\u5E73\u53F0\u54CD\u5E94\u4E2D\u65AD\uFF0C\u672C\u6B21\u56DE\u590D\u672A\u5B8C\u6210\u3002", 503, "UPSTREAM_INTERRUPTED");
  let blocks;
  if (provider2 === "anthropic")
    blocks = anthropicBlocks.filter((b) => !!b && !(b.type === "text" && !b.text));
  else {
    blocks = [], text9 && blocks.push({ type: "text", text: text9 });
    for (let call of [...openAiCalls.entries()].sort((a, b) => a[0] - b[0]).map((entry2) => entry2[1])) {
      let id = call.id || `call_${randomUUID9().slice(0, 12)}`;
      blocks.push({ type: "tool_use", id, name: call.name, input: parseArgs(id, call.args) });
    }
  }
  return { blocks, text: text9, usage, malformedToolCalls };
}

export { BASE_MAX_TOKENS, EXTENDED_TTL_BETA, FALLBACK_RATE_MULTIPLIER, FALLBACK_USD_PER_MTOK, LONG_TTL_MIN_PREFIX_TOKENS, UNSUITABLE_MODEL, addUsage, buildRequest, buildSummaryRequest, cacheControl, callUpstream, defaultModel, emptyUsage, listAssistantModels, num, platformTextRows, post, prefixTtl, readStream, resolveChannel, rowModels, toOpenAiMessages };
