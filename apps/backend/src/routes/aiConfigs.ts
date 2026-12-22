// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { withPlatformKey } from "../integration/platform-models";
import { withoutKeys } from "../integration/personal-key";
import { isPlatformConfigSettings } from "../utils/provider-lock";
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { joinProviderUrl } from "../services/adapters/url";
import { isOfficialProvider, parseConfigTemperature } from "../services/ai";
import { isProviderLocked } from "../utils/provider-lock";
import { badRequest, created, notFound, now, success } from "../utils/response";
import { logTaskError, logTaskProgress, logTaskSuccess, redactUrl } from "../utils/task-logger";
import { toSnakeCase2 } from "../utils/transform";
import { Hono } from "hono";
import { eq } from "drizzle-orm";

var app8 = new Hono(), providerLockedWriteGuard = async (c10, next) => {
  let method = c10.req.method.toUpperCase();
  if (isProviderLocked() && method !== "GET" && method !== "OPTIONS" && method !== "HEAD")
    return c10.json({
      code: 403,
      status: 403,
      reason: "PROVIDER_LOCKED",
      message: "\u5F53\u524D\u7248\u672C\u4EC5\u652F\u6301\u4F7F\u7528 Fluxgate \u5E73\u53F0\u6A21\u578B"
    }, 403);
  await next();
};
app8.use("*", providerLockedWriteGuard);
function normalizeTemperature(v10) {
  if (v10 == null || v10 === "") return null;
  let n = Number(v10);
  if (!Number.isFinite(n) || n < 0 || n > 2) throw new Error("invalid temperature");
  return n;
}
function apiKeyLast4(apiKey) {
  let key = (apiKey || "").trim();
  return key.length >= 12 ? key.slice(-4) : "";
}
function isMaskedApiKey(v10) {
  return typeof v10 == "string" && /^[*•●·…]{3,}\S{0,4}$/u.test(v10.trim());
}
function newApiKeyFrom(v10) {
  if (typeof v10 != "string") return null;
  let key = v10.trim();
  return !key || isMaskedApiKey(key) ? null : key;
}
function maskLockedCredentials(parsed, locked) {
  return locked ? { ...parsed, api_key_set: !1, api_key_last4: "" } : parsed;
}
function withParsedFields(r) {
  let { apiKey, ...rest2 } = r;
  return {
    ...toSnakeCase2(rest2),
    api_key_set: !!(apiKey && String(apiKey).trim()),
    api_key_last4: apiKeyLast4(apiKey),
    model: r.model ? JSON.parse(r.model) : [],
    temperature: parseConfigTemperature(r.settings)
  };
}
function bearerHeaders(apiKey, withJson = !1) {
  let headers = {};
  return apiKey && (headers.Authorization = `Bearer ${apiKey}`), withJson && (headers["Content-Type"] = "application/json"), headers;
}
function geminiHeaders(apiKey, withJson = !1) {
  let headers = {};
  return apiKey && (headers["x-goog-api-key"] = apiKey), withJson && (headers["Content-Type"] = "application/json"), headers;
}
function buildProbe(serviceType, provider2, baseUrl, model, apiKey) {
  let p = provider2.toLowerCase(), m = model || "";
  if (p === "gemini") {
    let modelName = m || "gemini-3.1-pro-preview", url2 = new URL(joinProviderUrl(baseUrl, "/v1beta", `/models/${modelName}:generateContent`));
    return apiKey && url2.searchParams.set("key", apiKey), {
      method: "POST",
      url: url2.toString(),
      headers: geminiHeaders(apiKey, !0),
      body: { contents: [{ parts: [{ text: "hi" }] }] }
    };
  }
  return p === "openai" ? {
    method: "GET",
    url: joinProviderUrl(baseUrl, "/v1", "/models"),
    headers: bearerHeaders(apiKey),
    body: void 0
  } : p === "volcengine" ? {
    method: "POST",
    url: joinProviderUrl(baseUrl, "/api/v3", serviceType === "video" ? "/contents/generations/tasks" : serviceType === "text" ? "/chat/completions" : "/images/generations"),
    headers: bearerHeaders(apiKey, !0),
    body: {}
  } : p === "muse" ? {
    method: "GET",
    url: joinProviderUrl(baseUrl || "https://imuse-chat.ai158.online", "/api/open/v1", "/points"),
    headers: apiKey ? { "X-Api-Key": apiKey } : {},
    body: void 0
  } : p === "minimax" ? {
    method: "POST",
    url: joinProviderUrl(baseUrl, "/v2", "/video_generation"),
    headers: bearerHeaders(apiKey, !0),
    body: {}
  } : p === "aliyun" ? {
    method: "POST",
    url: joinProviderUrl(baseUrl, "/api/v1", "/services/aigc/video-generation/video-synthesis"),
    headers: {
      ...bearerHeaders(apiKey, !0),
      "X-DashScope-Async": "enable"
    },
    body: {}
  } : p === "anthropic" ? {
    method: "GET",
    url: joinProviderUrl(baseUrl, "/v1", "/models"),
    headers: {
      ...apiKey ? { "x-api-key": apiKey } : {},
      "anthropic-version": "2023-06-01"
    },
    body: void 0
  } : {
    method: "GET",
    url: joinProviderUrl(baseUrl, "", m ? `/${m}` : "/"),
    headers: bearerHeaders(apiKey),
    body: void 0
  };
}
app8.get("/", async (c10) => {
  let serviceType = c10.req.query("service_type"), rows = await db.select().from(schema_exports.aiServiceConfigs);
  serviceType && (rows = rows.filter((r) => r.serviceType === serviceType));
  let locked = isProviderLocked();
  locked && (rows = rows.filter((r) => {
    try {
      return !!(r.settings && JSON.parse(r.settings)?.platform);
    } catch {
      return !1;
    }
  }));
  let parsed = rows.map((r) => maskLockedCredentials(withParsedFields(r), locked));
  return success(c10, parsed);
});
app8.post("/", async (c10) => {
  let body6 = await c10.req.json(), ts2 = now();
  if (!body6.service_type || !body6.provider)
    return badRequest(c10, "\u9700\u8981 service_type \u4E0E provider");
  if (!isOfficialProvider(body6.service_type, body6.provider))
    return badRequest(c10, "\u4E0D\u652F\u6301\u7684 service_type/provider");
  let temperature = null;
  if ("temperature" in body6)
    try {
      temperature = normalizeTemperature(body6.temperature);
    } catch {
      return badRequest(c10, "temperature \u987B\u4E3A 0 \u5230 2 \u4E4B\u95F4\u7684\u6570\u5B57");
    }
  let res = await db.insert(schema_exports.aiServiceConfigs).values({
    serviceType: body6.service_type,
    provider: body6.provider,
    name: body6.name || `${body6.provider}-${body6.service_type}`,
    baseUrl: body6.base_url || "",
    apiKey: newApiKeyFrom(body6.api_key) ?? "",
    model: JSON.stringify(body6.model || []),
    priority: body6.priority || 0,
    isActive: !0,
    settings: temperature !== null ? JSON.stringify({ temperature }) : null,
    createdAt: ts2,
    updatedAt: ts2
  }), [row] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, getInsertId(res)));
  return created(c10, withParsedFields(row));
});
app8.post("/test", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.service_type || !body6.provider || !body6.base_url)
    return badRequest(c10, "\u9700\u8981 service_type\u3001provider \u4E0E base_url");
  if (!isOfficialProvider(body6.service_type, body6.provider))
    return badRequest(c10, "\u4E0D\u652F\u6301\u7684 service_type/provider");
  let model = Array.isArray(body6.model) ? body6.model[0] : body6.model, apiKey = newApiKeyFrom(body6.api_key) ?? void 0, storedId = Number(body6.id ?? body6.config_id);
  if (!apiKey && Number.isSafeInteger(storedId) && storedId > 0) {
    let [stored] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, storedId));
    if (!stored) return notFound(c10, "\u914D\u7F6E\u4E0D\u5B58\u5728");
    let used = withPlatformKey(stored);
    apiKey = used.apiKey || void 0;
    // The stored key of a platform row only ever goes to the site.
    isPlatformConfigSettings(stored.settings) && (body6.base_url = used.baseUrl);
  }
  let probe = buildProbe(body6.service_type, body6.provider, body6.base_url, model, apiKey), probeUrl = redactUrl(probe.url);
  logTaskProgress("AIConfig", "probe-start", {
    serviceType: body6.service_type,
    provider: body6.provider,
    method: probe.method,
    url: probeUrl
  });
  try {
    let resp = await fetch(probe.url, {
      method: probe.method,
      headers: probe.headers,
      redirect: "error",
      body: probe.body ? JSON.stringify(probe.body) : void 0
    }), text9 = await resp.text(), reachable = [200, 204, 400, 401, 403].includes(resp.status), payload = {
      ok: resp.ok,
      reachable,
      status: resp.status,
      status_text: resp.statusText,
      method: probe.method,
      url: probeUrl,
      message: reachable ? resp.ok ? "\u7AEF\u70B9\u53EF\u8BBF\u95EE\uFF0C\u8BA4\u8BC1\u4E0E\u8DEF\u5F84\u57FA\u672C\u6B63\u5E38" : "\u7AEF\u70B9\u5DF2\u54CD\u5E94\uFF0C\u8BF7\u6839\u636E\u72B6\u6001\u7801\u5224\u65AD\u8BA4\u8BC1\u6216\u8DEF\u5F84\u662F\u5426\u6B63\u786E" : "\u7AEF\u70B9\u672A\u6309\u9884\u671F\u54CD\u5E94\uFF0C\u8BF7\u68C0\u67E5 Base URL \u548C\u4EE3\u7406\u524D\u7F00",
      response_preview: withoutKeys(text9).slice(0, 240)
    };
    return reachable ? logTaskSuccess("AIConfig", "probe-done", {
      provider: body6.provider,
      status: resp.status,
      url: probeUrl
    }) : logTaskError("AIConfig", "probe-unexpected", {
      provider: body6.provider,
      status: resp.status,
      url: probeUrl
    }), success(c10, payload);
  } catch (error48) {
    return logTaskError("AIConfig", "probe-failed", {
      provider: body6.provider,
      url: probeUrl,
      error: error48.message
    }), success(c10, {
      ok: !1,
      reachable: !1,
      method: probe.method,
      url: probeUrl,
      message: error48.message || "\u8BF7\u6C42\u5931\u8D25",
      response_preview: ""
    });
  }
});
app8.get("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [row] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id));
  return row ? success(c10, maskLockedCredentials(withParsedFields(row), isProviderLocked())) : notFound(c10);
});
function isPlatformConfig(row) {
  try {
    return JSON.parse(row.settings || "{}")?.platform === !0;
  } catch {
    return !1;
  }
}
app8.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [existing] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id));
  if (!existing) return notFound(c10);
  if (isPlatformConfig(existing) && ("base_url" in body6 || "api_key" in body6 || "provider" in body6 || "clear_api_key" in body6))
    return c10.json({ code: 403, message: "\u5E73\u53F0\u914D\u7F6E\u4E0D\u80FD\u4FEE\u6539\u5730\u5740\u3001Key \u6216\u670D\u52A1\u5546", reason: "platform_config" }, 403);
  let serviceType = "service_type" in body6 ? body6.service_type : existing.serviceType, provider2 = "provider" in body6 ? body6.provider : existing.provider;
  if (!isOfficialProvider(serviceType, provider2))
    return badRequest(c10, "\u4E0D\u652F\u6301\u7684 service_type/provider");
  let updates = { updatedAt: now() };
  if ("service_type" in body6 && (updates.serviceType = body6.service_type), "provider" in body6 && (updates.provider = body6.provider), "name" in body6 && (updates.name = body6.name), "base_url" in body6 && (updates.baseUrl = body6.base_url), body6.clear_api_key === !0) updates.apiKey = "";
  else if ("api_key" in body6) {
    let newKey = newApiKeyFrom(body6.api_key);
    newKey && (updates.apiKey = newKey);
  }
  if ("model" in body6 && (updates.model = JSON.stringify(body6.model)), "priority" in body6 && (updates.priority = body6.priority), "is_active" in body6 && (updates.isActive = body6.is_active), "temperature" in body6) {
    let temperature;
    try {
      temperature = normalizeTemperature(body6.temperature);
    } catch {
      return badRequest(c10, "temperature \u987B\u4E3A 0 \u5230 2 \u4E4B\u95F4\u7684\u6570\u5B57");
    }
    let settings = {};
    try {
      settings = existing.settings ? JSON.parse(existing.settings) : {};
    } catch {
      settings = {};
    }
    temperature === null ? delete settings.temperature : settings.temperature = temperature, updates.settings = Object.keys(settings).length ? JSON.stringify(settings) : null;
  }
  return await db.update(schema_exports.aiServiceConfigs).set(updates).where(eq(schema_exports.aiServiceConfigs.id, id)), success(c10);
});
app8.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [existing] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id));
  return existing ? isPlatformConfig(existing) ? c10.json({ code: 403, message: "\u5E73\u53F0\u914D\u7F6E\u4E0D\u80FD\u5220\u9664", reason: "platform_config" }, 403) : (await db.delete(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id)), success(c10)) : success(c10);
});
var aiProviders = new Hono();
aiProviders.use("*", providerLockedWriteGuard);
aiProviders.get("/", async (c10) => {
  let parsed = (await db.select().from(schema_exports.aiServiceProviders)).map((r) => ({
    ...toSnakeCase2(r),
    preset_models: r.presetModels ? JSON.parse(r.presetModels) : []
  }));
  return success(c10, parsed);
});
var aiConfigs_default = app8;

export { aiConfigs_default, aiProviders, apiKeyLast4, app8, bearerHeaders, buildProbe, geminiHeaders, isMaskedApiKey, isPlatformConfig, maskLockedCredentials, newApiKeyFrom, normalizeTemperature, providerLockedWriteGuard, withParsedFields };
