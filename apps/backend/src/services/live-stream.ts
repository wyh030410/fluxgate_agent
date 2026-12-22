// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ON_TOOL_SAVED_KEY, setRCValue } from "../agents/context";
import { extractStudioServiceError } from "../integration/gateway-errors";
import { UNSUPPORTED_TEXT_REASONING_TASKS, getTextReasoningEffort, idleTimeoutMsForEffort, upstreamActivityStorage } from "./reasoning-effort";
import { logTaskWarn } from "../utils/task-logger";
import { streamSSE } from "hono/streaming";

var MAX_BUFFER_BYTES = 200 * 1024, DEFAULT_BUFFER_TTL_MS = 6e4;
var MAX_RECENT_ITEMS = 60, PROSE_TOOL_FIELDS = Object.freeze({
  save_script: "content",
  save_character_final_prompt: "prompt",
  save_scene_final_prompt: "prompt",
  save_prop_final_prompt: "prompt",
  update_storyboard: "video_prompt"
}), STRUCTURED_TOOL_HINT_KEYS = Object.freeze({
  save_episode_plan: "episode_number",
  save_story_bible: "number",
  save_style_recommendations: "style_value",
  save_video_model_recommendations: "model",
  save_dedup_characters: "name",
  save_dedup_scenes: "location",
  save_dedup_props: "importance",
  save_storyboards: "shot_number",
  save_storyboard_plan: "duration",
  save_story_review: "severity",
  save_global_revision: "episode_id"
});
function stepNameForTool(toolName) {
  if (toolName.startsWith("read_") || toolName === "rewrite_to_screenplay") return "reading_context";
  switch (toolName) {
    case "save_episode_plan":
      return "planning_episodes";
    case "save_story_bible":
      return "writing_story_bible";
    case "save_style_recommendations":
      return "recommending_styles";
    case "save_video_model_recommendations":
      return "recommending_models";
    case "save_script":
      return "writing_script";
    case "save_dedup_characters":
      return "extracting_characters";
    case "save_dedup_scenes":
      return "extracting_scenes";
    case "save_dedup_props":
      return "extracting_props";
    case "save_storyboards":
      return "breaking_storyboards";
    case "save_storyboard_plan":
      return "advising_storyboards";
    case "save_story_review":
      return "reviewing_script";
    case "save_global_revision":
      return "evaluating_revision";
    case "save_character_final_prompt":
    case "save_scene_final_prompt":
    case "save_prop_final_prompt":
    case "update_storyboard":
      return "writing_prompt";
    default:
      return "processing";
  }
}
function isHighSurrogate(code) {
  return code >= 55296 && code <= 56319;
}
function isLowSurrogate(code) {
  return code >= 56320 && code <= 57343;
}
function isWhitespace(ch2) {
  return ch2 === " " || ch2 === `
` || ch2 === "\r" || ch2 === "	";
}
var JsonStringFieldExtractor = class {
  constructor(targetField) {
    this.targetField = targetField;
  }
  targetField;
  phase = "SEEK_ROOT";
  depth = 0;
  currentKey = "";
  activeKey = "";
  // 字符串转义状态（IN_KEY / IN_TARGET_VALUE / IN_OTHER_STRING / IN_NESTED 内字符串共用或各自跟踪）
  escapeMode = "NONE";
  unicodeHex = "";
  pendingHighSurrogate = null;
  inNestedString = !1;
  nestedEscaped = !1;
  // 输入分块末尾若恰为孤立高代理码元（0xD800..0xDBFF），暂存等下一分块拼成完整码点
  carryCodeUnit = "";
  started = !1;
  finished = !1;
  push(rawChunk) {
    if (!rawChunk || this.phase === "DONE") return "";
    let input2 = this.carryCodeUnit ? this.carryCodeUnit + rawChunk : rawChunk;
    this.carryCodeUnit = "";
    let lastCode = input2.charCodeAt(input2.length - 1);
    if (isHighSurrogate(lastCode) && (this.carryCodeUnit = input2[input2.length - 1], input2 = input2.slice(0, -1), !input2))
      return "";
    let out2 = "";
    for (let i = 0; i < input2.length; i++) {
      let ch2 = input2[i], code = input2.charCodeAt(i);
      switch (this.phase) {
        case "SEEK_ROOT": {
          if (isWhitespace(ch2)) break;
          if (ch2 === "{")
            this.depth = 1, this.phase = "EXPECT_KEY_OR_END";
          else
            return this.phase = "DONE", this.finished = !0, out2;
          break;
        }
        case "EXPECT_KEY_OR_END": {
          if (isWhitespace(ch2) || ch2 === ",") break;
          if (ch2 === '"')
            this.currentKey = "", this.escapeMode = "NONE", this.unicodeHex = "", this.pendingHighSurrogate = null, this.phase = "IN_KEY";
          else if (ch2 === "}")
            return this.depth = 0, this.phase = "DONE", this.finished = !0, out2;
          break;
        }
        case "IN_KEY": {
          let decoded = this.consumeStringChar(ch2, code, input2, i);
          decoded.advanceExtra && (i += decoded.advanceExtra), decoded.text && (this.currentKey += decoded.text), decoded.closed && (this.phase = "EXPECT_COLON");
          break;
        }
        case "EXPECT_COLON": {
          if (isWhitespace(ch2)) break;
          ch2 === ":" && (this.activeKey = this.currentKey, this.phase = "EXPECT_VALUE");
          break;
        }
        case "EXPECT_VALUE": {
          if (isWhitespace(ch2)) break;
          if (ch2 === '"')
            this.escapeMode = "NONE", this.unicodeHex = "", this.pendingHighSurrogate = null, this.activeKey === this.targetField ? (this.started = !0, this.phase = "IN_TARGET_VALUE") : this.phase = "IN_OTHER_STRING";
          else if (ch2 === "{" || ch2 === "[")
            this.depth = 2, this.inNestedString = !1, this.nestedEscaped = !1, this.phase = "IN_NESTED";
          else {
            if (ch2 === "}")
              return this.depth = 0, this.phase = "DONE", this.finished = !0, out2;
            this.phase = "IN_PRIMITIVE";
          }
          break;
        }
        case "IN_TARGET_VALUE": {
          let decoded = this.consumeStringChar(ch2, code, input2, i);
          if (decoded.advanceExtra && (i += decoded.advanceExtra), decoded.text && (out2 += decoded.text), decoded.closed)
            return this.phase = "DONE", this.finished = !0, out2;
          break;
        }
        case "IN_OTHER_STRING": {
          this.escapeMode === "SLASH" ? this.escapeMode = "NONE" : ch2 === "\\" ? this.escapeMode = "SLASH" : ch2 === '"' && (this.phase = "AFTER_VALUE");
          break;
        }
        case "IN_PRIMITIVE": {
          if (ch2 === ",")
            this.phase = "EXPECT_KEY_OR_END";
          else if (ch2 === "}")
            return this.depth = 0, this.phase = "DONE", this.finished = !0, out2;
          break;
        }
        case "IN_NESTED": {
          if (this.inNestedString)
            this.nestedEscaped ? this.nestedEscaped = !1 : ch2 === "\\" ? this.nestedEscaped = !0 : ch2 === '"' && (this.inNestedString = !1);
          else if (ch2 === '"')
            this.inNestedString = !0, this.nestedEscaped = !1;
          else if (ch2 === "{" || ch2 === "[")
            this.depth++;
          else if (ch2 === "}" || ch2 === "]") {
            if (this.depth--, this.depth === 1)
              this.phase = "AFTER_VALUE";
            else if (this.depth <= 0)
              return this.phase = "DONE", this.finished = !0, out2;
          }
          break;
        }
        case "AFTER_VALUE": {
          if (isWhitespace(ch2)) break;
          if (ch2 === ",")
            this.phase = "EXPECT_KEY_OR_END";
          else if (ch2 === "}")
            return this.depth = 0, this.phase = "DONE", this.finished = !0, out2;
          break;
        }
      }
    }
    return out2;
  }
  /** 流结束时冲刷可能悬挂的单个孤立代理项（正常合法 UTF-8/JSON 下为空操作） */
  flush() {
    let out2 = "";
    return this.pendingHighSurrogate !== null && (out2 += "\uFFFD", this.pendingHighSurrogate = null), this.carryCodeUnit && (this.phase === "IN_TARGET_VALUE" && (out2 += "\uFFFD"), this.carryCodeUnit = ""), out2;
  }
  consumeStringChar(ch2, code, input2, index) {
    if (this.escapeMode === "UNICODE") {
      if (this.unicodeHex += ch2, this.unicodeHex.length < 4)
        return { text: "", closed: !1, advanceExtra: 0 };
      this.escapeMode = "NONE";
      let parsed = Number.parseInt(this.unicodeHex, 16);
      if (this.unicodeHex = "", !Number.isFinite(parsed))
        return { text: this.flushPendingHigh() + "\uFFFD", closed: !1, advanceExtra: 0 };
      if (this.pendingHighSurrogate !== null) {
        let high = this.pendingHighSurrogate;
        return this.pendingHighSurrogate = null, isLowSurrogate(parsed) ? { text: String.fromCharCode(high, parsed), closed: !1, advanceExtra: 0 } : isHighSurrogate(parsed) ? (this.pendingHighSurrogate = parsed, { text: "\uFFFD", closed: !1, advanceExtra: 0 }) : { text: "\uFFFD" + String.fromCharCode(parsed), closed: !1, advanceExtra: 0 };
      }
      return isHighSurrogate(parsed) ? (this.pendingHighSurrogate = parsed, { text: "", closed: !1, advanceExtra: 0 }) : isLowSurrogate(parsed) ? { text: "\uFFFD", closed: !1, advanceExtra: 0 } : { text: String.fromCharCode(parsed), closed: !1, advanceExtra: 0 };
    }
    if (this.escapeMode === "SLASH") {
      if (ch2 === "u")
        return this.escapeMode = "UNICODE", this.unicodeHex = "", { text: "", closed: !1, advanceExtra: 0 };
      this.escapeMode = "NONE";
      let prefix2 = this.flushPendingHigh(), unescaped = ch2;
      switch (ch2) {
        case '"':
          unescaped = '"';
          break;
        case "\\":
          unescaped = "\\";
          break;
        case "/":
          unescaped = "/";
          break;
        case "b":
          unescaped = "\b";
          break;
        case "f":
          unescaped = "\f";
          break;
        case "n":
          unescaped = `
`;
          break;
        case "r":
          unescaped = "\r";
          break;
        case "t":
          unescaped = "	";
          break;
        default:
          unescaped = ch2;
          break;
      }
      return { text: prefix2 + unescaped, closed: !1, advanceExtra: 0 };
    }
    if (ch2 === "\\")
      return this.escapeMode = "SLASH", { text: "", closed: !1, advanceExtra: 0 };
    let prefix = this.flushPendingHigh();
    if (ch2 === '"')
      return { text: prefix, closed: !0, advanceExtra: 0 };
    if (isHighSurrogate(code)) {
      if (index + 1 < input2.length) {
        let nextCode = input2.charCodeAt(index + 1);
        if (isLowSurrogate(nextCode))
          return { text: prefix + input2.slice(index, index + 2), closed: !1, advanceExtra: 1 };
      }
      return { text: prefix + "\uFFFD", closed: !1, advanceExtra: 0 };
    }
    return isLowSurrogate(code) ? { text: prefix + "\uFFFD", closed: !1, advanceExtra: 0 } : { text: prefix + ch2, closed: !1, advanceExtra: 0 };
  }
  flushPendingHigh() {
    return this.pendingHighSurrogate === null ? "" : (this.pendingHighSurrogate = null, "\uFFFD");
  }
}, HintKeyCounter = class {
  tail = "";
  pattern;
  keepLen;
  count = 0;
  constructor(fieldKey) {
    let escaped = fieldKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    this.pattern = new RegExp(`"${escaped}"\\s*:`, "g"), this.keepLen = fieldKey.length + 8;
  }
  push(delta) {
    if (!delta) return this.count;
    let windowText = this.tail + delta;
    this.pattern.lastIndex = 0;
    let m, lastMatchEnd = 0;
    for (; (m = this.pattern.exec(windowText)) !== null; )
      this.count++, lastMatchEnd = m.index + m[0].length;
    let remainder = lastMatchEnd > 0 ? windowText.slice(lastMatchEnd) : windowText;
    return this.tail = remainder.length > this.keepLen ? remainder.slice(-this.keepLen) : remainder, this.count;
  }
};
function trimTextTailToByteBudget(text9, maxBytes) {
  let fullBytes = Buffer.byteLength(text9, "utf8");
  if (fullBytes <= maxBytes) return { text: text9, bytes: fullBytes, truncated: !1 };
  if (maxBytes <= 0) return { text: "", bytes: 0, truncated: !0 };
  let targetBytes = Math.max(1, Math.floor(maxBytes * 0.9)), buf = Buffer.from(text9, "utf8"), start = Math.max(0, buf.length - targetBytes);
  for (; start < buf.length && (buf[start] & 192) === 128; )
    start++;
  return { text: buf.subarray(start).toString("utf8"), bytes: buf.length - start, truncated: !0 };
}
var LiveStreamRegistry = class {
  constructor(defaultMaxBytes = MAX_BUFFER_BYTES, defaultTtlMs = DEFAULT_BUFFER_TTL_MS) {
    this.defaultMaxBytes = defaultMaxBytes;
    this.defaultTtlMs = defaultTtlMs;
  }
  defaultMaxBytes;
  defaultTtlMs;
  channels = /* @__PURE__ */ new Map();
  openChannel(key, opts = {}) {
    let prev = this.channels.get(key);
    prev?.cleanupTimer && clearTimeout(prev.cleanupTimer);
    let ch2 = {
      key,
      status: "running",
      maxBytes: opts.maxBytes ?? this.defaultMaxBytes,
      ttlMs: opts.ttlMs ?? this.defaultTtlMs,
      concurrency: Math.max(1, opts.concurrency ?? 1),
      meta: { ...opts.meta || {} },
      slots: /* @__PURE__ */ new Map(),
      recentItems: [],
      nextSeq: 1,
      subscribers: prev?.status === "running" ? prev.subscribers : /* @__PURE__ */ new Set(),
      cleanupTimer: null
    };
    this.channels.set(key, ch2);
  }
  hasChannel(key) {
    return this.channels.has(key);
  }
  ensureSlot(key, slotKey, init = {}) {
    let ch2 = this.channels.get(key);
    if (!ch2) return null;
    let slot = ch2.slots.get(slotKey);
    return slot ? (slot.status = "running", slot.error = void 0, init.episodeId !== void 0 && (slot.episodeId = init.episodeId), init.targetId !== void 0 && (slot.targetId = init.targetId), init.step !== void 0 && (slot.step = init.step)) : (slot = {
      slotKey,
      episodeId: init.episodeId,
      targetId: init.targetId,
      status: "running",
      step: init.step || "starting",
      hintCount: 0,
      text: "",
      textBytes: 0,
      textTruncated: !1,
      charsGenerated: 0
    }, ch2.slots.set(slotKey, slot)), slot;
  }
  setStep(key, slotKey, step, extra = {}) {
    let ch2 = this.channels.get(key);
    if (!ch2) return;
    let slot = this.ensureSlot(key, slotKey, { episodeId: extra.episodeId, targetId: extra.targetId });
    if (!slot) return;
    let changed = slot.step !== step || extra.toolName !== void 0 && slot.toolName !== extra.toolName || extra.hintCount !== void 0 && slot.hintCount !== extra.hintCount;
    slot.step = step, step === "thinking" ? slot.thinkingStartedAt || (slot.thinkingStartedAt = Date.now()) : slot.thinkingStartedAt = void 0, extra.toolName !== void 0 && (slot.toolName = extra.toolName), extra.hintCount !== void 0 && (slot.hintCount = extra.hintCount), changed && this.broadcast(ch2, {
      event: "step",
      data: {
        slot: slotKey,
        episodeId: slot.episodeId,
        targetId: slot.targetId,
        step: slot.step,
        toolName: slot.toolName,
        hintCount: slot.hintCount,
        ...slot.thinkingStartedAt ? { thinkingStartedAt: slot.thinkingStartedAt } : {}
      }
    });
  }
  appendText(key, slotKey, delta, opts = {}) {
    let ch2 = this.channels.get(key);
    if (!ch2 || !delta && !opts.reset) return;
    let slot = this.ensureSlot(key, slotKey, { episodeId: opts.episodeId, targetId: opts.targetId });
    if (!slot || (opts.reset && (slot.text = "", slot.textBytes = 0, slot.textTruncated = !1, slot.charsGenerated = 0, this.broadcast(ch2, {
      event: "text_reset",
      data: { slot: slotKey, episodeId: slot.episodeId, targetId: slot.targetId }
    })), !delta)) return;
    slot.charsGenerated += delta.length;
    let nextText = slot.text + delta, activeTextSlots = Math.max(
      1,
      [...ch2.slots.values()].filter((s) => s.slotKey === slotKey || s.textBytes > 0).length
    ), perSlotBudget = Math.max(4096, Math.floor(ch2.maxBytes / Math.max(activeTextSlots, Math.min(ch2.concurrency, 8)))), trimmed = trimTextTailToByteBudget(nextText, ch2.concurrency <= 1 ? ch2.maxBytes : perSlotBudget);
    slot.text = trimmed.text, slot.textBytes = trimmed.bytes, trimmed.truncated && (slot.textTruncated = !0), this.enforceTotalBudget(ch2, slotKey), this.broadcast(ch2, {
      event: "text_delta",
      data: {
        slot: slotKey,
        episodeId: slot.episodeId,
        targetId: slot.targetId,
        delta,
        charsGenerated: slot.charsGenerated
      }
    });
  }
  recordItemSaved(key, item) {
    let ch2 = this.channels.get(key);
    if (!ch2) return null;
    let saved = {
      ...item,
      seq: ch2.nextSeq++,
      at: Date.now()
    };
    return ch2.recentItems.push(saved), ch2.recentItems.length > MAX_RECENT_ITEMS && ch2.recentItems.splice(0, ch2.recentItems.length - MAX_RECENT_ITEMS), this.broadcast(ch2, { event: "item_saved", data: saved }), saved;
  }
  completeSlot(key, slotKey, status2, opts = {}) {
    let ch2 = this.channels.get(key);
    if (!ch2) return;
    let slot = ch2.slots.get(slotKey);
    slot && (slot.status = status2, slot.step = status2, opts.error && (slot.error = opts.error), opts.clearText !== !1 && (slot.text = "", slot.textBytes = 0), this.broadcast(ch2, {
      event: "slot_done",
      data: {
        slot: slotKey,
        episodeId: slot.episodeId,
        targetId: slot.targetId,
        status: status2,
        charsGenerated: slot.charsGenerated,
        ...opts.error ? { error: opts.error } : {}
      }
    }));
  }
  finishChannel(key, status2, opts = {}) {
    let ch2 = this.channels.get(key);
    ch2 && (ch2.status = status2, opts.result !== void 0 && (ch2.result = opts.result), opts.error !== void 0 && (ch2.error = opts.error), status2 === "failed" && opts.error ? this.broadcast(ch2, {
      event: "error",
      data: {
        code: opts.error.code || "stream_failed",
        message: opts.error.message,
        ...opts.error.status ? { status: opts.error.status } : {}
      }
    }) : this.broadcast(ch2, {
      event: "done",
      data: {
        status: status2,
        ...opts.result !== void 0 ? { result: opts.result } : {}
      }
    }), ch2.cleanupTimer && clearTimeout(ch2.cleanupTimer), ch2.cleanupTimer = setTimeout(() => {
      this.channels.get(key) === ch2 && (ch2.subscribers.clear(), this.channels.delete(key));
    }, ch2.ttlMs), ch2.cleanupTimer.unref?.());
  }
  /** 含随机 direct: 通道的单集流任务；编辑事务落盘前同步复查。 */
  hasRunningEpisode(episodeId) {
    for (let ch2 of this.channels.values())
      if (ch2.status === "running") {
        if (ch2.meta.episodeId === episodeId) return !0;
        for (let slot of ch2.slots.values())
          if (slot.status === "running" && slot.episodeId === episodeId) return !0;
      }
    return !1;
  }
  getSnapshot(key) {
    let ch2 = this.channels.get(key);
    if (!ch2) return null;
    let slots = {};
    for (let [k2, s] of ch2.slots)
      slots[k2] = {
        slotKey: s.slotKey,
        episodeId: s.episodeId,
        targetId: s.targetId,
        status: s.status,
        step: s.step,
        toolName: s.toolName,
        hintCount: s.hintCount,
        text: s.text,
        textTruncated: s.textTruncated,
        charsGenerated: s.charsGenerated,
        ...s.thinkingStartedAt ? { thinkingStartedAt: s.thinkingStartedAt } : {},
        ...s.error ? { error: s.error } : {}
      };
    return {
      key: ch2.key,
      status: ch2.status,
      meta: ch2.meta,
      seq: ch2.nextSeq - 1,
      slots,
      recentItems: [...ch2.recentItems],
      ...ch2.result !== void 0 ? { result: ch2.result } : {},
      ...ch2.error !== void 0 ? { error: ch2.error } : {}
    };
  }
  totalTextBytesOf(key) {
    let ch2 = this.channels.get(key);
    if (!ch2) return 0;
    let sum2 = 0;
    for (let s of ch2.slots.values()) sum2 += s.textBytes;
    return sum2;
  }
  subscribe(key, listener) {
    let ch2 = this.channels.get(key);
    return ch2 ? (ch2.subscribers.add(listener), () => {
      ch2.subscribers.delete(listener);
    }) : () => {
    };
  }
  clearAll() {
    for (let ch2 of this.channels.values())
      ch2.cleanupTimer && clearTimeout(ch2.cleanupTimer), ch2.subscribers.clear();
    this.channels.clear();
  }
  enforceTotalBudget(ch2, currentSlotKey) {
    let total2 = 0;
    for (let s of ch2.slots.values()) total2 += s.textBytes;
    if (!(total2 <= ch2.maxBytes)) {
      for (let s of ch2.slots.values()) {
        if (total2 <= ch2.maxBytes) break;
        if (s.slotKey === currentSlotKey || s.textBytes === 0) continue;
        let reduceTo = Math.max(0, s.textBytes - (total2 - ch2.maxBytes)), trimmed = trimTextTailToByteBudget(s.text, reduceTo);
        total2 -= s.textBytes - trimmed.bytes, s.text = trimmed.text, s.textBytes = trimmed.bytes, s.textTruncated = !0;
      }
      if (total2 > ch2.maxBytes) {
        let cur = ch2.slots.get(currentSlotKey);
        if (cur) {
          let trimmed = trimTextTailToByteBudget(cur.text, Math.max(0, cur.textBytes - (total2 - ch2.maxBytes)));
          cur.text = trimmed.text, cur.textBytes = trimmed.bytes, cur.textTruncated = !0;
        }
      }
    }
  }
  broadcast(ch2, msg) {
    for (let sub of ch2.subscribers)
      try {
        sub(msg);
      } catch {
      }
  }
}, liveStreamRegistry = new LiveStreamRegistry(), IdleStreamTimeoutError = class extends Error {
  code = "stream_idle_timeout";
  constructor(timeoutMs) {
    let durationLabel = timeoutMs >= 1e3 ? `${Math.round(timeoutMs / 1e3)} \u79D2` : `${timeoutMs} \u6BEB\u79D2`;
    super(`\u6587\u672C\u6A21\u578B\u6D41\u5F0F\u54CD\u5E94\u7A7A\u95F2\u8D85\u65F6\uFF08\u8FDE\u7EED ${durationLabel}\u65E0\u6570\u636E\uFF09`), this.name = "IdleStreamTimeoutError";
  }
};
function isStreamingUnsupportedError(err) {
  // The model does not exist: asking again without streaming does not change that.
  if (extractStudioServiceError(err)?.reason === "MODEL_UNAVAILABLE") return !1;
  let status2 = Number(err?.statusCode ?? err?.status ?? err?.cause?.statusCode ?? 0), msg = String(err?.message || err || "").toLowerCase();
  return status2 === 401 || status2 === 402 || status2 === 403 || status2 === 429 || /insufficient|quota|balance|rate.?limit|unauthorized|invalid.?api.?key|余额|限流|鉴权/.test(msg) ? !1 : !!(status2 === 404 || status2 === 405 || status2 === 501 || status2 === 400 && /stream|stream_options|sse|event-stream|not.?support/.test(msg) || /stream_options|streamgeneratecontent|streaming.*not.*support|does not support stream/i.test(msg));
}
async function runAgentStream(opts) {
  let {
    agent,
    agentName,
    messages,
    maxSteps,
    requestContext,
    abortSignal: callerSignal,
    idleTimeoutMs: explicitIdleTimeoutMs,
    reasoningEffort,
    onStepFinish,
    live,
    allowNonStreamFallback = !0
  } = opts, effectiveEffort = reasoningEffort ?? (UNSUPPORTED_TEXT_REASONING_TASKS.includes(agentName) ? "off" : getTextReasoningEffort()), idleTimeoutMs = explicitIdleTimeoutMs ?? idleTimeoutMsForEffort(effectiveEffort), reg = live?.registry ?? liveStreamRegistry, channelKey = live?.channelKey, slotKey = live?.slotKey ?? "main", proseMode = live?.proseMode ?? "auto";
  if (channelKey && requestContext) {
    let prevHook = requestContext.get(ON_TOOL_SAVED_KEY);
    setRCValue(requestContext, ON_TOOL_SAVED_KEY, (event) => {
      prevHook?.(event), reg.recordItemSaved(channelKey, {
        ...event,
        episodeId: event.episodeId ?? live?.episodeId,
        targetId: event.targetId ?? live?.targetId
      });
    });
  }
  channelKey && reg.ensureSlot(channelKey, slotKey, {
    episodeId: live?.episodeId,
    targetId: live?.targetId,
    step: "starting"
  });
  let emitStep = (step, info2 = {}) => {
    channelKey && reg.setStep(channelKey, slotKey, step, {
      ...info2,
      episodeId: live?.episodeId,
      targetId: live?.targetId
    }), live?.onStep?.(step, info2);
  }, emitText = (delta, reset = !1) => {
    !delta && !reset || (channelKey && reg.appendText(channelKey, slotKey, delta, {
      reset,
      episodeId: live?.episodeId,
      targetId: live?.targetId
    }), live?.onDelta?.(delta, reset));
  }, receivedModelChunks = 0, idleTimedOut = !1, idleAbort = new AbortController(), idleTimer = null, resetIdleTimer = () => {
    idleTimer && clearTimeout(idleTimer), idleTimeoutMs > 0 && Number.isFinite(idleTimeoutMs) && (idleTimer = setTimeout(() => {
      idleTimedOut = !0, idleAbort.abort(new IdleStreamTimeoutError(idleTimeoutMs));
    }, idleTimeoutMs), idleTimer.unref?.());
  }, clearIdleTimer = () => {
    idleTimer && (clearTimeout(idleTimer), idleTimer = null);
  }, signals = [idleAbort.signal];
  callerSignal && signals.push(callerSignal);
  let combinedSignal2 = signals.length === 1 ? signals[0] : AbortSignal.any(signals), execOptions = {
    ...maxSteps !== void 0 ? { maxSteps } : {},
    ...requestContext ? { requestContext } : {},
    ...onStepFinish ? { onStepFinish } : {},
    abortSignal: combinedSignal2
  };
  try {
    if (callerSignal?.aborted)
      throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
    let plainTextEmitted = !1, proseToolActive = !1, extractors = /* @__PURE__ */ new Map(), hintCounters = /* @__PURE__ */ new Map();
    resetIdleTimer();
    let modelOutput = await upstreamActivityStorage.run(
      {
        onActivity: (kind) => {
          resetIdleTimer(), kind === "reasoning" && (receivedModelChunks++, !proseToolActive && !plainTextEmitted && emitStep("thinking"));
        }
      },
      async () => {
        let out2 = await agent.stream(messages, execOptions);
        for await (let chunk2 of out2.fullStream) {
          resetIdleTimer();
          let type = chunk2?.type || "";
          switch (type) {
            case "step-start": {
              emitStep("thinking");
              break;
            }
            case "reasoning-start":
            case "reasoning-delta":
            case "reasoning-end": {
              receivedModelChunks++, type !== "reasoning-end" && emitStep("thinking");
              break;
            }
            case "text-start": {
              receivedModelChunks++, !proseToolActive && proseMode !== "none" && emitStep("writing");
              break;
            }
            case "text-delta": {
              receivedModelChunks++;
              let text9 = chunk2?.payload?.text || "";
              text9 && proseMode !== "none" && !proseToolActive && (plainTextEmitted = !0, emitStep("writing"), emitText(text9, !1));
              break;
            }
            case "tool-call-input-streaming-start": {
              receivedModelChunks++;
              let toolCallId = chunk2?.payload?.toolCallId || "default", toolName = chunk2?.payload?.toolName || "", step = stepNameForTool(toolName), proseField = proseMode === "auto" ? PROSE_TOOL_FIELDS[toolName] : void 0;
              if (proseField)
                extractors.set(toolCallId, new JsonStringFieldExtractor(proseField)), plainTextEmitted && !proseToolActive && emitText("", !0), proseToolActive = !0, emitStep(step, { toolName });
              else {
                let hintKey = STRUCTURED_TOOL_HINT_KEYS[toolName];
                hintKey ? (hintCounters.set(toolCallId, new HintKeyCounter(hintKey)), emitStep(step, { toolName, hintCount: 0 })) : emitStep(step, { toolName });
              }
              break;
            }
            case "tool-call-delta": {
              receivedModelChunks++;
              let toolCallId = chunk2?.payload?.toolCallId || "default", toolName = chunk2?.payload?.toolName || "", argsDelta = chunk2?.payload?.argsTextDelta || "";
              if (!argsDelta) break;
              let extractor = extractors.get(toolCallId);
              if (!extractor && proseMode === "auto" && toolName && PROSE_TOOL_FIELDS[toolName] && (extractor = new JsonStringFieldExtractor(PROSE_TOOL_FIELDS[toolName]), extractors.set(toolCallId, extractor), plainTextEmitted && !proseToolActive && emitText("", !0), proseToolActive = !0), extractor) {
                let piece = extractor.push(argsDelta);
                piece && emitText(piece, !1);
                break;
              }
              let counter = hintCounters.get(toolCallId);
              if (!counter && toolName && STRUCTURED_TOOL_HINT_KEYS[toolName] && (counter = new HintKeyCounter(STRUCTURED_TOOL_HINT_KEYS[toolName]), hintCounters.set(toolCallId, counter)), counter) {
                let prev = counter.count, next = counter.push(argsDelta);
                next !== prev && emitStep(stepNameForTool(toolName), { toolName, hintCount: next });
              }
              break;
            }
            case "tool-call-input-streaming-end": {
              let toolCallId = chunk2?.payload?.toolCallId || "default", extractor = extractors.get(toolCallId);
              if (extractor) {
                let tail2 = extractor.flush();
                tail2 && emitText(tail2, !1), extractors.delete(toolCallId);
              }
              hintCounters.delete(toolCallId);
              break;
            }
            case "tool-call": {
              receivedModelChunks++;
              let toolName = chunk2?.payload?.toolName || "";
              if (proseMode === "auto" && toolName && PROSE_TOOL_FIELDS[toolName]) {
                let field = PROSE_TOOL_FIELDS[toolName], fullVal = chunk2?.payload?.args?.[field], alreadyChars = (channelKey ? reg.getSnapshot(channelKey)?.slots : null)?.[slotKey]?.charsGenerated || 0;
                typeof fullVal == "string" && fullVal && alreadyChars === 0 && !proseToolActive && (proseToolActive = !0, emitText(fullVal, plainTextEmitted));
              }
              toolName && emitStep(stepNameForTool(toolName), { toolName });
              break;
            }
            case "tool-result":
            case "step-finish": {
              receivedModelChunks++;
              break;
            }
            case "abort":
              throw idleTimedOut ? new IdleStreamTimeoutError(idleTimeoutMs) : callerSignal?.reason ?? new DOMException("The operation was aborted.", "AbortError");
            case "error":
              throw chunk2?.payload?.error || new Error("Stream chunk error");
          }
          if (idleTimedOut)
            throw new IdleStreamTimeoutError(idleTimeoutMs);
          if (callerSignal?.aborted)
            throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
        }
        return out2;
      }
    );
    if (idleTimedOut)
      throw new IdleStreamTimeoutError(idleTimeoutMs);
    if (callerSignal?.aborted)
      throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
    let fullOutput = await modelOutput.getFullOutput();
    if (fullOutput?.error)
      throw fullOutput.error;
    if (idleTimedOut)
      throw new IdleStreamTimeoutError(idleTimeoutMs);
    if (callerSignal?.aborted)
      throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
    return fullOutput;
  } catch (err) {
    if (clearIdleTimer(), idleTimedOut)
      throw new IdleStreamTimeoutError(idleTimeoutMs);
    if (callerSignal?.aborted)
      throw err;
    if (allowNonStreamFallback && receivedModelChunks === 0 && isStreamingUnsupportedError(err)) {
      logTaskWarn("LiveStream", "fallback-to-generate-once", {
        agent: agentName,
        reason: String(err?.message || err).slice(0, 200)
      });
      let fallbackSignal = callerSignal ? AbortSignal.any([callerSignal, AbortSignal.timeout(idleTimeoutMs)]) : AbortSignal.timeout(idleTimeoutMs), genOutput = await agent.generate(messages, {
        ...maxSteps !== void 0 ? { maxSteps } : {},
        ...requestContext ? { requestContext } : {},
        ...onStepFinish ? { onStepFinish } : {},
        abortSignal: fallbackSignal
      });
      return proseMode === "text-only" && typeof genOutput?.text == "string" && genOutput.text && emitText(genOutput.text, !1), genOutput;
    }
    throw err;
  } finally {
    clearIdleTimer();
  }
}
function wantsEventStream(c10) {
  return (c10.req.header("Accept") || c10.req.header("accept") || "").includes("text/event-stream");
}
function setSseHeaders(c10) {
  c10.header("Cache-Control", "no-cache, no-transform"), c10.header("Connection", "keep-alive"), c10.header("X-Accel-Buffering", "no");
}
function serveLiveChannelSse(c10, channelKey, registry2 = liveStreamRegistry, initialExtra) {
  return setSseHeaders(c10), streamSSE(c10, async (stream2) => {
    let closed = !1;
    stream2.onAbort(() => {
      closed = !0;
    });
    let snap = registry2.getSnapshot(channelKey);
    if (!snap) {
      await stream2.writeSSE({
        event: "snapshot",
        data: JSON.stringify({ key: channelKey, status: "idle", slots: {}, recentItems: [], ...initialExtra || {} })
      });
      return;
    }
    await stream2.writeSSE({
      event: "snapshot",
      data: JSON.stringify({ ...snap, ...initialExtra || {} })
    });
    let status2 = snap.status;
    if (status2 === "completed" || status2 === "cancelled") {
      await stream2.writeSSE({
        event: "done",
        data: JSON.stringify({ status: status2, ...snap.result !== void 0 ? { result: snap.result } : {} })
      });
      return;
    }
    if (status2 === "failed") {
      let errObj = snap.error || { code: "stream_failed", message: "Task failed" };
      await stream2.writeSSE({ event: "error", data: JSON.stringify(errObj) });
      return;
    }
    await new Promise((resolve10) => {
      let queue = Promise.resolve(), finish = () => {
        closed || (closed = !0, clearInterval(heartbeat), unsubscribe(), resolve10());
      }, unsubscribe = registry2.subscribe(channelKey, (msg) => {
        closed || (queue = queue.then(async () => {
          closed || (await stream2.writeSSE({ event: msg.event, data: JSON.stringify(msg.data) }), (msg.event === "done" || msg.event === "error") && finish());
        }).catch(() => finish()));
      }), heartbeat = setInterval(() => {
        closed || (queue = queue.then(() => stream2.write(`: ping

`).then(() => {
        })).catch(() => finish()));
      }, 15e3);
      heartbeat.unref?.(), stream2.onAbort(() => finish());
    });
  });
}
function serveDirectRunSse(c10, run3, mapError) {
  return setSseHeaders(c10), streamSSE(c10, async (stream2) => {
    let abortCtrl = new AbortController(), closed = !1;
    stream2.onAbort(() => {
      closed = !0, abortCtrl.abort(new DOMException("Client disconnected", "AbortError"));
    });
    let channelKey = `direct:${Date.now()}:${Math.random().toString(36).slice(2, 10)}`;
    liveStreamRegistry.openChannel(channelKey, { ttlMs: 5e3 });
    let writeChain = Promise.resolve(), enqueueWrite = (event, data) => closed ? Promise.resolve() : (writeChain = writeChain.then(async () => {
      closed || await stream2.writeSSE({ event, data: JSON.stringify(data) });
    }).catch(() => {
      closed = !0;
    }), writeChain), unsubscribe = liveStreamRegistry.subscribe(channelKey, (msg) => {
      msg.event === "done" || msg.event === "error" || enqueueWrite(msg.event, msg.data);
    }), heartbeat = setInterval(() => {
      closed || (writeChain = writeChain.then(() => stream2.write(`: ping

`).then(() => {
      })).catch(() => {
      }));
    }, 15e3);
    heartbeat.unref?.();
    try {
      let result2 = await run3({
        signal: abortCtrl.signal,
        channelKey,
        sendEvent: enqueueWrite
      });
      unsubscribe(), await writeChain, closed || await stream2.writeSSE({
        event: "done",
        data: JSON.stringify({ status: "completed", result: result2 })
      }), liveStreamRegistry.finishChannel(channelKey, "completed", { result: result2 });
    } catch (err) {
      if (unsubscribe(), await writeChain, !closed && !abortCtrl.signal.aborted) {
        let studioErr = extractStudioServiceError(err), mapped = studioErr ? studioErr.toJSON() : mapError ? mapError(err) : { code: err?.reason || err?.code || "run_failed", message: err?.message || "\u6267\u884C\u5931\u8D25" };
        await stream2.writeSSE({
          event: "error",
          data: JSON.stringify(mapped)
        });
      }
      liveStreamRegistry.finishChannel(channelKey, abortCtrl.signal.aborted ? "cancelled" : "failed", {
        error: { message: err?.message || "failed" }
      });
    } finally {
      clearInterval(heartbeat);
    }
  });
}

export { DEFAULT_BUFFER_TTL_MS, HintKeyCounter, IdleStreamTimeoutError, JsonStringFieldExtractor, LiveStreamRegistry, MAX_BUFFER_BYTES, MAX_RECENT_ITEMS, PROSE_TOOL_FIELDS, STRUCTURED_TOOL_HINT_KEYS, isHighSurrogate, isLowSurrogate, isStreamingUnsupportedError, isWhitespace, liveStreamRegistry, runAgentStream, serveDirectRunSse, serveLiveChannelSse, setSseHeaders, stepNameForTool, trimTextTailToByteBudget, wantsEventStream };
