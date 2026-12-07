// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { anthropicBaseUrl, getDefaultMaxTokens } from "../agents/index";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getStudioClientHeaders } from "../integration/client-identity";
import { markPlatformTextDisabledByGateway, reensurePlatformKeyOn401, triggerCatalogRefreshOnModelDenied } from "../integration/fluxgate";
import { StudioServiceError, parseGatewayError } from "../integration/gateway-errors";
import { applyConversationCacheBreakpoints, applyPlatformSession, platformSessionId } from "../integration/platform-session";
import { getTextProviderBaseUrl } from "./ai";
import { onTaskCompletion } from "./generation";
import { IdleStreamTimeoutError } from "./live-stream";
import { isWorkflowMessageParams } from "./quick-workflow";
import { applyReasoningPlanToBody, buildReasoningConfigKey, getChatReasoningEffort, idleTimeoutMsForEffort, isConfigReasoningUnsupported, isOfficialOpenAIHost, mapReasoningEffortToProtocol, markConfigReasoningUnsupported, parseReasoningConfigMeta, shouldFallbackStripReasoning, stripReasoningFromBody } from "./reasoning-effort";
import { isPlatformConfigSettings, isProviderLocked, parsePlatformClientKind } from "../utils/provider-lock";
import { now } from "../utils/response";
import { posterPathFor, video_poster_exports } from "../utils/video-poster";

/* ---- */







onTaskCompletion(async (sysTaskId, result2) => {
  let rows = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.taskId, sysTaskId));
  for (let msg of rows)
    if (msg.kind !== "text") {
      if (result2.success && result2.localPath) {
        let posterUrl = null;
        if (msg.kind === "video")
          try {
            let { posterPathFor: posterPathFor2 } = await Promise.resolve().then(() => (init_video_poster(), video_poster_exports));
            posterUrl = posterPathFor2(result2.localPath);
          } catch {
          }
        await db.update(schema_exports.quickMessages).set({
          status: "done",
          mediaUrl: result2.localPath,
          ...posterUrl ? { posterUrl } : {},
          updatedAt: now()
        }).where(eq(schema_exports.quickMessages.id, msg.id));
      } else
        await db.update(schema_exports.quickMessages).set({
          status: "failed",
          error: result2.error ?? "\u751F\u6210\u5931\u8D25",
          updatedAt: now()
        }).where(eq(schema_exports.quickMessages.id, msg.id));
      await db.update(schema_exports.quickSessions).set({ updatedAt: now() }).where(eq(schema_exports.quickSessions.id, msg.sessionId));
    }
});
async function resumeQuickMessages() {
  let streamingMsgs = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.status, "streaming"));
  for (let msg of streamingMsgs) {
    let hasContent = !!(msg.content && msg.content.trim().length > 0);
    await db.update(schema_exports.quickMessages).set({
      status: hasContent ? "done" : "failed",
      ...hasContent ? {} : { error: "\u670D\u52A1\u91CD\u542F\uFF0C\u6D41\u5F0F\u8F93\u51FA\u4E2D\u65AD" },
      updatedAt: now()
    }).where(eq(schema_exports.quickMessages.id, msg.id));
  }
  let processingMsgs = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.status, "processing"));
  for (let msg of processingMsgs) {
    if (isWorkflowMessageParams(msg.params)) continue;
    if (!msg.taskId) {
      await db.update(schema_exports.quickMessages).set({
        status: "failed",
        error: "\u4EFB\u52A1\u8BB0\u5F55\u4E0D\u5B58\u5728\uFF0C\u53EF\u91CD\u8BD5",
        updatedAt: now()
      }).where(eq(schema_exports.quickMessages.id, msg.id));
      continue;
    }
    let [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, msg.taskId));
    if (!task)
      await db.update(schema_exports.quickMessages).set({
        status: "failed",
        error: "\u4EFB\u52A1\u8BB0\u5F55\u4E0D\u5B58\u5728\uFF0C\u53EF\u91CD\u8BD5",
        updatedAt: now()
      }).where(eq(schema_exports.quickMessages.id, msg.id));
    else if (task.status === "completed" && task.localPath) {
      let posterUrl = null;
      if (msg.kind === "video")
        try {
          let { posterPathFor: posterPathFor2 } = await Promise.resolve().then(() => (init_video_poster(), video_poster_exports));
          posterUrl = posterPathFor2(task.localPath);
        } catch {
        }
      await db.update(schema_exports.quickMessages).set({
        status: "done",
        mediaUrl: task.localPath,
        ...posterUrl ? { posterUrl } : {},
        updatedAt: now()
      }).where(eq(schema_exports.quickMessages.id, msg.id));
    } else task.status === "failed" && await db.update(schema_exports.quickMessages).set({
      status: "failed",
      error: task.errorMsg ?? "\u751F\u6210\u5931\u8D25\uFF0C\u53EF\u91CD\u8BD5",
      updatedAt: now()
    }).where(eq(schema_exports.quickMessages.id, msg.id));
  }
}
var MAX_CONTEXT_MESSAGES = 36, MAX_CONTEXT_CHARS = 9e4, TRIM_TO_MESSAGES = 24, TRIM_TO_CHARS = 6e4;
function trimContext(messages) {
  let textMsgs = messages.filter((m) => m.content && m.content.trim()).map((m) => ({ role: m.role, content: m.content })), start = 0, chars = 0;
  for (let i = 0; i < textMsgs.length; i++)
    if (chars += textMsgs[i].content.length, !(i - start + 1 <= MAX_CONTEXT_MESSAGES && chars <= MAX_CONTEXT_CHARS)) {
      for (; start < i && (i - start + 1 > TRIM_TO_MESSAGES || chars > TRIM_TO_CHARS); )
        chars -= textMsgs[start].content.length, start++;
      for (; start < i && textMsgs[start].role !== "user"; )
        chars -= textMsgs[start].content.length, start++;
    }
  return textMsgs.slice(start);
}
var SYSTEM_PROMPT_ZH = "\u4F60\u662F Fluxgate Agent \u91CC\u7684\u521B\u4F5C\u52A9\u624B\uFF0C\u64C5\u957F\u5267\u672C\u3001\u5206\u955C\u3001\u63D0\u793A\u8BCD\u521B\u4F5C\u3002\u56DE\u7B54\u7B80\u6D01\uFF0C\u4F7F\u7528\u7528\u6237\u7684\u8BED\u8A00\u3002", SYSTEM_PROMPT_EN = "You are a creative assistant in Fluxgate Agent, specializing in scripts, storyboards, and prompt writing. Be concise and use the user's language.";
function pickSystemPrompt(text9) {
  return (text9.match(/[一-鿿぀-ヿ]/g) || []).length > text9.length * 0.1 ? SYSTEM_PROMPT_ZH : SYSTEM_PROMPT_EN;
}
function createQuickIdleGuard(callerSignal, timeoutMs) {
  let idleAbort = new AbortController(), timedOut = !1, timer = null, reset = () => {
    timer && clearTimeout(timer), timeoutMs > 0 && Number.isFinite(timeoutMs) && (timer = setTimeout(() => {
      timedOut = !0, idleAbort.abort(new IdleStreamTimeoutError(timeoutMs));
    }, timeoutMs), timer.unref?.());
  }, clear = () => {
    timer && (clearTimeout(timer), timer = null);
  };
  return {
    signal: AbortSignal.any([callerSignal, idleAbort.signal]),
    reset,
    clear,
    throwIfTimedOut: () => {
      if (timedOut) throw new IdleStreamTimeoutError(timeoutMs);
    }
  };
}
async function fetchWithReasoningFallback(args) {
  let effectiveHeaders = args.isPlatform ? { ...args.headers, ...getStudioClientHeaders() } : args.headers;
  args.isPlatform && args.sessionId && applyPlatformSession(args.provider, args.body, effectiveHeaders, args.sessionId);
  let activeBody = args.body, resp = await globalThis.fetch(args.endpoint, {
    method: "POST",
    headers: effectiveHeaders,
    body: JSON.stringify(activeBody),
    signal: args.signal
  });
  if (args.plan.injectedReasoning && (resp.status === 400 || resp.status === 422)) {
    let errText = await resp.clone().text().catch(() => "");
    !/STUDIO_MODEL_NOT_ALLOWED/i.test(errText) && shouldFallbackStripReasoning(resp.status, errText) && (markConfigReasoningUnsupported(args.configKey, {
      provider: args.provider,
      model: args.model,
      status: resp.status,
      reason: errText
    }), activeBody = stripReasoningFromBody(args.provider, args.body, {
      baseMaxTokens: args.baseMaxTokens,
      baseTemperature: args.baseTemperature
    }), resp = await globalThis.fetch(args.endpoint, {
      method: "POST",
      headers: effectiveHeaders,
      body: JSON.stringify(activeBody),
      signal: args.signal
    }));
  }
  if (args.isPlatform && !resp.ok) {
    let errText = await resp.text().catch(() => ""), gwErr = parseGatewayError(resp.status, errText, resp.headers);
    if (gwErr.reason === "INVALID_API_KEY" && args.clientKind) {
      let freshKey = await reensurePlatformKeyOn401(args.clientKind);
      if (freshKey) {
        let retryHeaders = { ...effectiveHeaders };
        args.provider === "anthropic" ? retryHeaders["x-api-key"] = freshKey : retryHeaders.Authorization = `Bearer ${freshKey}`, resp = await globalThis.fetch(args.endpoint, {
          method: "POST",
          headers: retryHeaders,
          body: JSON.stringify(activeBody),
          signal: args.signal
        }), resp.ok || (errText = await resp.text().catch(() => ""), gwErr = parseGatewayError(resp.status, errText, resp.headers));
      }
    }
    if (!resp.ok)
      throw gwErr.reason === "STUDIO_MODEL_NOT_ALLOWED" ? triggerCatalogRefreshOnModelDenied() : gwErr.reason === "STUDIO_SERVICE_DISABLED" && markPlatformTextDisabledByGateway(), gwErr;
  }
  return resp;
}
async function streamOpenAICompat(apiKey, baseUrl, endpoint, model, temperature, plan, configKey, systemPrompt2, messages, guard, onDelta, onThinking, isPlatform = !1, clientKind = null, sessionId2 = "") {
  let baseMaxTokens = isOfficialOpenAIHost(baseUrl) || isPlatform ? void 0 : getDefaultMaxTokens(), allMsgs = [{ role: "system", content: systemPrompt2 }, ...messages], body6 = {
    model,
    messages: allMsgs,
    stream: !0,
    ...baseMaxTokens !== void 0 ? { max_tokens: baseMaxTokens } : {},
    ...temperature !== null ? { temperature } : {}
  };
  applyReasoningPlanToBody("openai", body6, plan), guard.reset();
  let resp = await fetchWithReasoningFallback({
    provider: "openai",
    endpoint,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: body6,
    plan,
    configKey,
    model,
    baseMaxTokens,
    baseTemperature: temperature,
    signal: guard.signal,
    isPlatform,
    clientKind,
    sessionId: sessionId2
  });
  if (!resp.ok) {
    let errText = await resp.text().catch(() => "");
    throw new Error(`Provider error ${resp.status}: ${errText.slice(0, 300)}`);
  }
  if (!resp.body) throw new Error("No response body");
  let reader = resp.body.getReader(), decoder2 = new TextDecoder(), buf = "", usage = null;
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      guard.reset(), buf += decoder2.decode(value, { stream: !0 });
      let lines = buf.split(`
`);
      buf = lines.pop() ?? "";
      for (let line of lines) {
        let trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":") || !line.startsWith("data: ")) continue;
        let raw2 = line.slice(6).trim();
        if (raw2 !== "[DONE]")
          try {
            let ev3 = JSON.parse(raw2), d = ev3.choices?.[0]?.delta, reasoningDelta = d?.reasoning_content;
            typeof reasoningDelta == "string" && reasoningDelta && await onThinking?.();
            let delta = d?.content;
            typeof delta == "string" && delta && await onDelta(delta), ev3.usage && (usage = {
              input_tokens: ev3.usage.prompt_tokens ?? 0,
              output_tokens: ev3.usage.completion_tokens ?? 0
            });
          } catch {
          }
      }
    }
  } finally {
    reader.releaseLock();
  }
  return { usage };
}
function buildQuickAnthropicBody(args) {
  let body6 = {
    model: args.model,
    system: args.systemPrompt,
    messages: args.messages.map((m) => ({ role: m.role, content: [{ type: "text", text: m.content }] })),
    max_tokens: args.maxTokens,
    stream: !0,
    ...args.temperature !== null ? { temperature: Math.min(1, Math.max(0, args.temperature)) } : {}
  };
  return applyConversationCacheBreakpoints(body6), body6;
}
async function streamAnthropic(apiKey, endpoint, model, temperature, plan, configKey, systemPrompt2, messages, guard, onDelta, onThinking, isPlatform = !1, clientKind = null, sessionId2 = "") {
  let baseMaxTokens = getDefaultMaxTokens(), body6 = buildQuickAnthropicBody({ model, systemPrompt: systemPrompt2, messages, maxTokens: baseMaxTokens, temperature });
  applyReasoningPlanToBody("anthropic", body6, plan), guard.reset();
  let resp = await fetchWithReasoningFallback({
    provider: "anthropic",
    endpoint,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: body6,
    plan,
    configKey,
    model,
    baseMaxTokens,
    baseTemperature: temperature,
    signal: guard.signal,
    isPlatform,
    clientKind,
    sessionId: sessionId2
  });
  if (!resp.ok) {
    let errText = await resp.text().catch(() => "");
    throw new Error(`Anthropic error ${resp.status}: ${errText.slice(0, 300)}`);
  }
  if (!resp.body) throw new Error("No response body");
  let reader = resp.body.getReader(), decoder2 = new TextDecoder(), buf = "", usage = null, currentEvent = "";
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      guard.reset(), buf += decoder2.decode(value, { stream: !0 });
      let lines = buf.split(`
`);
      buf = lines.pop() ?? "";
      for (let line of lines)
        if (!line.startsWith(":")) {
          if (line.startsWith("event: "))
            currentEvent = line.slice(7).trim();
          else if (line.startsWith("data: ")) {
            let raw2 = line.slice(6).trim();
            try {
              let ev3 = JSON.parse(raw2);
              if (currentEvent === "content_block_delta" || ev3.type === "content_block_delta")
                if (ev3.delta?.type === "thinking_delta" || ev3.delta?.type === "signature_delta")
                  await onThinking?.();
                else {
                  let text9 = ev3.delta?.text;
                  typeof text9 == "string" && text9 && await onDelta(text9);
                }
              ev3.type === "message_start" && ev3.message?.usage && (usage = { input_tokens: ev3.message.usage.input_tokens ?? 0, output_tokens: 0 }), ev3.type === "message_delta" && ev3.usage && (usage ? usage.output_tokens = ev3.usage.output_tokens ?? 0 : usage = { input_tokens: 0, output_tokens: ev3.usage.output_tokens ?? 0 });
            } catch {
            }
          }
        }
    }
  } finally {
    reader.releaseLock();
  }
  return { usage };
}
async function streamGemini(apiKey, endpoint, model, temperature, plan, configKey, systemPrompt2, messages, guard, onDelta, onThinking) {
  let baseMaxTokens = getDefaultMaxTokens(), body6 = {
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    })),
    ...systemPrompt2 ? { systemInstruction: { parts: [{ text: systemPrompt2 }] } } : {},
    generationConfig: {
      maxOutputTokens: baseMaxTokens,
      ...temperature !== null ? { temperature } : {}
    }
  };
  applyReasoningPlanToBody("gemini", body6, plan), guard.reset();
  let resp = await fetchWithReasoningFallback({
    provider: "gemini",
    endpoint,
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: body6,
    plan,
    configKey,
    model,
    baseMaxTokens,
    baseTemperature: temperature,
    signal: guard.signal
  });
  if (!resp.ok) {
    let errText = await resp.text().catch(() => "");
    throw new Error(`Gemini error ${resp.status}: ${errText.slice(0, 300)}`);
  }
  if (!resp.body) throw new Error("No response body");
  let reader = resp.body.getReader(), decoder2 = new TextDecoder(), buf = "", usage = null;
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      guard.reset(), buf += decoder2.decode(value, { stream: !0 });
      let lines = buf.split(`
`);
      buf = lines.pop() ?? "";
      for (let line of lines) {
        let trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":") || !line.startsWith("data:")) continue;
        let raw2 = line.slice(5).trim();
        if (!(!raw2 || raw2 === "[DONE]"))
          try {
            let ev3 = JSON.parse(raw2), parts = ev3.candidates?.[0]?.content?.parts;
            if (Array.isArray(parts))
              for (let p of parts)
                p?.thought === !0 ? await onThinking?.() : typeof p?.text == "string" && p.text && await onDelta(p.text);
            ev3.usageMetadata && (usage = {
              input_tokens: ev3.usageMetadata.promptTokenCount ?? 0,
              output_tokens: ev3.usageMetadata.candidatesTokenCount ?? 0
            });
          } catch {
          }
      }
    }
  } finally {
    reader.releaseLock();
  }
  return { usage };
}
async function streamQuickChat(config2, messages, systemPrompt2, signal, onDelta, options4) {
  let provider2 = config2.provider.toLowerCase();
  if (isProviderLocked() && provider2 === "gemini")
    throw new StudioServiceError({
      status: 403,
      reason: "PROVIDER_LOCKED",
      message: "\u5F53\u524D\u7248\u672C\u4EC5\u652F\u6301\u4F7F\u7528 Trans \u5E73\u53F0\u6587\u672C\u6A21\u578B"
    });
  let isPlatform = isPlatformConfigSettings(config2.settings), clientKind = parsePlatformClientKind(config2.settings, "text", provider2), sessionId2 = isPlatform && options4?.sessionScope ? platformSessionId(options4.sessionScope) : "", rawBaseUrl = getTextProviderBaseUrl(config2), resolvedBaseUrl = provider2 === "anthropic" ? anthropicBaseUrl(rawBaseUrl) : rawBaseUrl, endpoint = provider2 === "anthropic" ? `${resolvedBaseUrl}/messages` : provider2 === "gemini" ? `${resolvedBaseUrl}/models/${encodeURIComponent(config2.model)}:streamGenerateContent?alt=sse` : `${resolvedBaseUrl}/chat/completions`, requestedEffort = options4?.reasoningEffort ?? getChatReasoningEffort(), temperature = config2.temperature ?? null, baseMaxTokens = provider2 !== "anthropic" && provider2 !== "gemini" && (isOfficialOpenAIHost(resolvedBaseUrl) || isPlatform && provider2 === "openai") ? void 0 : getDefaultMaxTokens(), configKey = buildReasoningConfigKey(config2.id ?? null, resolvedBaseUrl, config2.model), meta3 = parseReasoningConfigMeta(config2.settings, config2.model), plan = mapReasoningEffortToProtocol({
    effort: requestedEffort,
    provider: provider2,
    model: config2.model,
    baseURL: resolvedBaseUrl,
    url: endpoint,
    maxTokens: baseMaxTokens,
    temperature,
    meta: meta3,
    configUnsupported: isConfigReasoningUnsupported(configKey),
    hasTools: !1,
    disableThinkingEnv: process.env.AI_DISABLE_THINKING,
    thinkingOffPatchEnv: process.env.AI_THINKING_OFF_PATCH
  }), idleTimeoutMs = options4?.idleTimeoutMs ?? idleTimeoutMsForEffort(plan.effectiveEffort), guard = createQuickIdleGuard(signal, idleTimeoutMs);
  try {
    return provider2 === "anthropic" ? await streamAnthropic(
      config2.apiKey,
      endpoint,
      config2.model,
      temperature,
      plan,
      configKey,
      systemPrompt2,
      messages,
      guard,
      onDelta,
      options4?.onThinking,
      isPlatform,
      clientKind,
      sessionId2
    ) : provider2 === "gemini" ? await streamGemini(
      config2.apiKey,
      endpoint,
      config2.model,
      temperature,
      plan,
      configKey,
      systemPrompt2,
      messages,
      guard,
      onDelta,
      options4?.onThinking
    ) : await streamOpenAICompat(
      config2.apiKey,
      resolvedBaseUrl,
      endpoint,
      config2.model,
      temperature,
      plan,
      configKey,
      systemPrompt2,
      messages,
      guard,
      onDelta,
      options4?.onThinking,
      isPlatform,
      clientKind,
      sessionId2
    );
  } catch (err) {
    throw guard.throwIfTimedOut(), err;
  } finally {
    guard.clear();
  }
}

export { MAX_CONTEXT_CHARS, MAX_CONTEXT_MESSAGES, SYSTEM_PROMPT_EN, SYSTEM_PROMPT_ZH, TRIM_TO_CHARS, TRIM_TO_MESSAGES, buildQuickAnthropicBody, createQuickIdleGuard, fetchWithReasoningFallback, pickSystemPrompt, resumeQuickMessages, streamAnthropic, streamGemini, streamOpenAICompat, streamQuickChat, trimContext };
