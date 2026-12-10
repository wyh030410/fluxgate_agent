// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { anthropicBaseUrl } from "../agents/index";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isLoggedIn, isPlatformTextEnabled, refreshCatalogAndSync } from "../integration/fluxgate";
import { getDefaultModelSetting, getTextProviderBaseUrl, isAllowedConfigRow, setDefaultModelSetting } from "../services/ai";
import { ENABLED_MODULES } from "../services/media-retired";
import { ALL_MODULES, CONTENT_LANGUAGES, getContentLanguage, getModuleVisibility, getServerModuleDefaultsForRoute, getToursSeen, setContentLanguage, setModuleVisibility, setToursSeen } from "../services/app-settings";
import { DEFAULT_IMAGE_BATCH_CONCURRENCY, MAX_IMAGE_BATCH_CONCURRENCY, MIN_IMAGE_BATCH_CONCURRENCY, getImageBatchConcurrency, setImageBatchConcurrency } from "../services/image-concurrency";
import { REASONING_EFFORTS, UNSUPPORTED_TEXT_REASONING_TASKS, buildReasoningConfigKey, getChatReasoningEffort, getTextReasoningEffort, isReasoningEffort, parseReasoningConfigMeta, setChatReasoningEffort, setTextReasoningEffort, supportsReasoningEffort } from "../services/reasoning-effort";
import { DEFAULT_TEXT_JOB_CONCURRENCY, MAX_TEXT_JOB_CONCURRENCY, MIN_TEXT_JOB_CONCURRENCY, getTextJobConcurrency, setTextJobConcurrency } from "../services/text-jobs";
import { resolveImageCapabilities, resolveMediaPrice, resolveVideoCapabilities } from "../utils/media-capabilities";
import { isProviderLocked } from "../utils/provider-lock";
import { badRequest, success } from "../utils/response";
import { Hono } from "hono";
import { eq } from "drizzle-orm";

/* ---- */





var app15 = new Hono();
app15.get("/content-language", async (c10) => success(c10, { language: await getContentLanguage() }));
app15.put("/content-language", async (c10) => {
  let language = (await c10.req.json().catch(() => null))?.language;
  if (!CONTENT_LANGUAGES.includes(language))
    return badRequest(c10, `language \u5FC5\u987B\u662F ${CONTENT_LANGUAGES.join(" / ")} \u4E4B\u4E00`);
  let saved = await setContentLanguage(language);
  return success(c10, { language: saved });
});
app15.get("/text-job-concurrency", (c10) => success(c10, { concurrency: getTextJobConcurrency(), min: MIN_TEXT_JOB_CONCURRENCY, max: MAX_TEXT_JOB_CONCURRENCY, default: DEFAULT_TEXT_JOB_CONCURRENCY }));
app15.put("/text-job-concurrency", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  try {
    return success(c10, { concurrency: setTextJobConcurrency(body6?.concurrency), min: MIN_TEXT_JOB_CONCURRENCY, max: MAX_TEXT_JOB_CONCURRENCY, default: DEFAULT_TEXT_JOB_CONCURRENCY });
  } catch (err) {
    return c10.json({ code: 400, message: err?.message || "invalid concurrency", reason: "invalid_concurrency" }, 400);
  }
});
app15.get("/tours-seen", async (c10) => success(c10, { seen: await getToursSeen() }));
app15.put("/tours-seen", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  return !Array.isArray(body6?.seen) || !body6.seen.every((v10) => typeof v10 == "string") ? badRequest(c10, "seen \u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u6570\u7EC4") : success(c10, { seen: await setToursSeen(body6.seen) });
});
app15.get("/image-batch-concurrency", (c10) => success(c10, { concurrency: getImageBatchConcurrency(), min: MIN_IMAGE_BATCH_CONCURRENCY, max: MAX_IMAGE_BATCH_CONCURRENCY, default: DEFAULT_IMAGE_BATCH_CONCURRENCY }));
app15.put("/image-batch-concurrency", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  try {
    return success(c10, { concurrency: setImageBatchConcurrency(body6?.concurrency), min: MIN_IMAGE_BATCH_CONCURRENCY, max: MAX_IMAGE_BATCH_CONCURRENCY, default: DEFAULT_IMAGE_BATCH_CONCURRENCY });
  } catch (err) {
    return c10.json({ code: 400, message: err?.message || "invalid concurrency", reason: "invalid_concurrency" }, 400);
  }
});
var SERVICE_TYPES = ["text", "image", "video"];
function parseConfigMeta(settingsRaw) {
  try {
    let s = settingsRaw ? JSON.parse(settingsRaw) : {};
    return { price: resolveMediaPrice(s?.price), platform: s?.platform === !0 };
  } catch {
    return { price: null, platform: !1 };
  }
}
app15.get("/default-models", async (c10) => {
  c10.req.query("refresh_catalog") === "1" && isLoggedIn() && await refreshCatalogAndSync();
  let locked = isProviderLocked(), configs = locked && !isLoggedIn() ? [] : (await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.isActive, !0))).sort((a, b) => (b.priority || 0) - (a.priority || 0)), options4 = { text: [], image: [], video: [] };
  for (let cfg of configs) {
    let st2 = cfg.serviceType;
    if (!SERVICE_TYPES.includes(st2) || !isAllowedConfigRow(st2, cfg) || locked && st2 === "text" && !isPlatformTextEnabled()) continue;
    let models = cfg.model ? (() => {
      try {
        return JSON.parse(cfg.model);
      } catch {
        return [];
      }
    })() : [], { price, platform: platform2 } = parseConfigMeta(cfg.settings), providerStr = cfg.provider || "", baseUrlStr = cfg.baseUrl || "", providerLower = providerStr.toLowerCase(), resolvedBaseUrl = st2 === "text" ? providerLower === "anthropic" ? anthropicBaseUrl(getTextProviderBaseUrl({ provider: providerStr, baseUrl: baseUrlStr, apiKey: "", model: "" })) : getTextProviderBaseUrl({ provider: providerStr, baseUrl: baseUrlStr, apiKey: "", model: "" }) : baseUrlStr;
    for (let model of models)
      if (st2 === "text") {
        let reasoningMeta = parseReasoningConfigMeta(cfg.settings, model), configKey = buildReasoningConfigKey(cfg.id, resolvedBaseUrl, model), supportsReasoning = supportsReasoningEffort(providerStr, model, reasoningMeta, configKey);
        options4[st2].push({
          config_id: cfg.id,
          name: cfg.name || cfg.provider,
          provider: cfg.provider,
          model,
          price,
          platform: platform2,
          supports_reasoning: supportsReasoning,
          max_reasoning_effort: reasoningMeta.max_reasoning_effort ?? null
        });
      } else {
        let capabilities = st2 === "image" ? { image_capabilities: resolveImageCapabilities(cfg.settings) } : { video_capabilities: resolveVideoCapabilities(cfg.settings) };
        options4[st2].push({ config_id: cfg.id, name: cfg.name || cfg.provider, provider: cfg.provider, model, price, platform: platform2, ...capabilities });
      }
  }
  let current = {};
  for (let st2 of SERVICE_TYPES) {
    let s = getDefaultModelSetting(st2);
    current[st2] = s ? { config_id: s.configId, model: s.model } : null;
  }
  return success(c10, {
    ...current,
    chat_reasoning_effort: getChatReasoningEffort(),
    text_reasoning_effort: getTextReasoningEffort(),
    unsupported_text_tasks: [...UNSUPPORTED_TEXT_REASONING_TASKS],
    options: options4
  });
});
app15.get("/reasoning-effort", (c10) => success(c10, {
  chat_reasoning_effort: getChatReasoningEffort(),
  text_reasoning_effort: getTextReasoningEffort(),
  unsupported_text_tasks: [...UNSUPPORTED_TEXT_REASONING_TASKS]
}));
app15.put("/reasoning-effort", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  if (!body6 || typeof body6 != "object")
    return badRequest(c10, "\u8BF7\u6C42\u4F53\u4E0D\u80FD\u4E3A\u7A7A");
  let hasChat = body6.chat_reasoning_effort !== void 0, hasText = body6.text_reasoning_effort !== void 0;
  return !hasChat && !hasText ? badRequest(c10, "\u81F3\u5C11\u9700\u8981\u63D0\u4F9B chat_reasoning_effort \u6216 text_reasoning_effort") : hasChat && !isReasoningEffort(body6.chat_reasoning_effort) ? badRequest(c10, `chat_reasoning_effort \u5FC5\u987B\u662F ${REASONING_EFFORTS.join(" / ")} \u4E4B\u4E00`) : hasText && !isReasoningEffort(body6.text_reasoning_effort) ? badRequest(c10, `text_reasoning_effort \u5FC5\u987B\u662F ${REASONING_EFFORTS.join(" / ")} \u4E4B\u4E00`) : (hasChat && setChatReasoningEffort(body6.chat_reasoning_effort), hasText && setTextReasoningEffort(body6.text_reasoning_effort), success(c10, {
    chat_reasoning_effort: getChatReasoningEffort(),
    text_reasoning_effort: getTextReasoningEffort(),
    unsupported_text_tasks: [...UNSUPPORTED_TEXT_REASONING_TASKS]
  }));
});
app15.put("/default-models", async (c10) => {
  let body6 = await c10.req.json().catch(() => null), st2 = body6?.service_type;
  if (!SERVICE_TYPES.includes(st2)) return badRequest(c10, "service_type \u5FC5\u987B\u662F text / image / video \u4E4B\u4E00");
  let configId = body6?.config_id ?? null, model = body6?.model ?? null;
  if (configId !== null) {
    if (typeof configId != "number") return badRequest(c10, "config_id \u5FC5\u987B\u662F\u6570\u5B57\u6216 null");
    if (typeof model != "string" || !model.trim()) return badRequest(c10, "model \u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32");
    let [cfg] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, configId));
    if (!cfg || !cfg.isActive) return badRequest(c10, "\u914D\u7F6E\u4E0D\u5B58\u5728\u6216\u5DF2\u505C\u7528");
    if (cfg.serviceType !== st2 || !isAllowedConfigRow(st2, cfg))
      return badRequest(c10, "\u914D\u7F6E\u7C7B\u578B\u4E0E service_type \u4E0D\u5339\u914D");
    if (!(cfg.model ? (() => {
      try {
        return JSON.parse(cfg.model);
      } catch {
        return [];
      }
    })() : []).includes(model)) return badRequest(c10, "\u6A21\u578B\u4E0D\u5728\u8BE5\u914D\u7F6E\u7684\u6A21\u578B\u5217\u8868\u4E2D");
  }
  return setDefaultModelSetting(st2, configId, model), success(c10, { service_type: st2, config_id: configId, model });
});
app15.get("/module-visibility", (c10) => success(c10, {
  visible: getModuleVisibility(),
  defaults: [...getServerModuleDefaultsForRoute()],
  // S3(a): 优先服务器下发
  // Only modules that still exist; image/video/director/ecom/outfit are retired (services/media-retired.ts).
  all: [...ENABLED_MODULES]
}));
app15.put("/module-visibility", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  if (!Array.isArray(body6?.visible))
    return badRequest(c10, "visible \u5FC5\u987B\u662F\u6A21\u5757 id \u6570\u7EC4");
  let visible = setModuleVisibility(body6.visible);
  return success(c10, {
    visible,
    defaults: [...getServerModuleDefaultsForRoute()],
    // S3(a): 优先服务器下发
    all: [...ENABLED_MODULES]
  });
});
var settings_default = app15;

export { SERVICE_TYPES, app15, parseConfigMeta, settings_default };
