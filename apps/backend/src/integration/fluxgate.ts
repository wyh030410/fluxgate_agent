// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { hostSecret } from "../host-secrets";
import { getStudioClientHeaders, getStudioOsLabel, getStudioVersion } from "./client-identity";
import { decryptAes256Gcm, encryptAes256Gcm } from "./fluxgate-crypto";
import { installationId } from "./platform-session";
import { app_settings_exports, setServerModuleDefaults } from "../services/app-settings";
import { getCatalogUrl } from "../services/style-catalog";
import { pickCatalogCapabilities } from "../utils/media-capabilities";
import { isLocalGatewayUrlAllowed, resolveGatewayBaseUrl } from "../utils/provider-lock";
import { now } from "../utils/response";
import { logTaskError, logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { FLUXGATE_PURCHASE_URL, FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";

import { createServer } from "node:http";
import { createHash as createHash2, randomBytes as randomBytes2 } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { eq } from "drizzle-orm";
function getGatewayBase() {
  return resolveGatewayBaseUrl(DEFAULT_GATEWAY);
}
function isLocalGatewayAllowed() {
  return isLocalGatewayUrlAllowed();
}
function getSecretKey() {
  let hex3 = hostSecret("FLUXGATE_STUDIO_SECRET_KEY")?.trim();
  if (!hex3 || hex3.length !== 64) return null;
  try {
    return Buffer.from(hex3, "hex");
  } catch {
    return null;
  }
}
function encryptValue(plaintext) {
  let key = getSecretKey();
  return key ? encryptAes256Gcm(plaintext, key) : (logTaskWarn("FluxgateIntegration", "encrypt-no-key", { hint: "falling back to plaintext" }), `plain:${plaintext}`);
}
function decryptValue(stored) {
  if (stored.startsWith("plain:"))
    return stored.slice(6);
  let key = getSecretKey();
  return key ? decryptAes256Gcm(stored, key) : null;
}
function readSetting(key) {
  return db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, key)).get()?.value ?? null;
}
function writeSetting(key, value) {
  db.insert(schema_exports.appSettings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value, updatedAt: now() } }).run();
}
function deleteSetting(key) {
  db.delete(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, key)).run();
}
function saveSession(data) {
  writeSetting(KEY_SESSION, encryptValue(JSON.stringify(data)));
}
function loadSession() {
  let stored = readSetting(KEY_SESSION);
  if (!stored) return null;
  let decrypted = decryptValue(stored);
  if (!decrypted)
    return logTaskWarn("FluxgateIntegration", "session-decrypt-failed", { hint: "treating as logged out" }), null;
  try {
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}
function loadClientKeys() {
  if (_clientKeysMem) return { ..._clientKeysMem };
  let out2 = {}, stored = readSetting(KEY_CLIENT_KEYS);
  if (stored) {
    let dec = decryptValue(stored);
    if (dec)
      try {
        let parsed = JSON.parse(dec);
        if (parsed && typeof parsed == "object")
          for (let k2 of ["studio", "studio_claude", "studio_openai"])
            typeof parsed[k2] == "string" && parsed[k2].trim() && (out2[k2] = parsed[k2].trim());
      } catch {
      }
  }
  if (!out2.studio) {
    let legacy = readSetting(KEY_STUDIO_KEY);
    if (legacy) {
      let decLegacy = decryptValue(legacy);
      decLegacy && decLegacy.trim() && (out2.studio = decLegacy.trim());
    }
  }
  return _clientKeysMem = { ...out2 }, out2;
}
function saveClientKeys(map3) {
  let clean3 = {};
  for (let k2 of ["studio", "studio_claude", "studio_openai"])
    typeof map3[k2] == "string" && map3[k2].trim() && (clean3[k2] = map3[k2].trim());
  _clientKeysMem = { ...clean3 }, writeSetting(KEY_CLIENT_KEYS, encryptValue(JSON.stringify(clean3)));
}
function clearSession() {
  _clientKeysMem = null, deleteSetting(KEY_SESSION), deleteSetting(KEY_CLIENT_KEYS), deleteSetting(KEY_STUDIO_KEY);
}
function redactToken(t2) {
  return !t2 || t2.length < 8 ? "[REDACTED]" : `${t2.slice(0, 4)}\u2026${t2.slice(-4)}`;
}
async function gatewayFetch(path107, opts = {}) {
  let url2 = `${getGatewayBase()}${path107}`, headers = {
    "Content-Type": "application/json",
    ...getStudioClientHeaders()
  };
  opts.accessToken && (headers.Authorization = `Bearer ${opts.accessToken}`), opts.studioKey && (headers.Authorization = `Bearer ${opts.studioKey}`), opts.idempotencyKey && (headers["Idempotency-Key"] = opts.idempotencyKey);
  let resp = await fetch(url2, {
    method: opts.method || "GET",
    headers,
    body: opts.body !== void 0 ? JSON.stringify(opts.body) : void 0,
    signal: AbortSignal.timeout(3e4)
  }), body6 = null;
  try {
    body6 = await resp.json();
  } catch {
  }
  return { status: resp.status, body: body6, ok: resp.ok, headers: resp.headers };
}
async function refreshAccessToken() {
  let session = loadSession();
  if (!session) return !1;
  if (/* @__PURE__ */ new Date() > new Date(session.sessionExpiry))
    return logTaskWarn("FluxgateIntegration", "refresh-session-expired", {}), clearSession(), _accessToken = null, _account = null, await disablePlatformConfigs(), !1;
  logTaskProgress("FluxgateIntegration", "refresh-start", { refreshToken: redactToken(session.refreshToken) });
  let result2 = await gatewayFetch("/api/v1/desktop/token", {
    method: "POST",
    body: {
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      refresh_token: session.refreshToken
    }
  });
  if (!result2.ok)
    return logTaskWarn("FluxgateIntegration", "refresh-failed", { status: result2.status, body: result2.body }), result2.status === 401 && (clearSession(), _accessToken = null, _account = null, await disablePlatformConfigs()), !1;
  let data = result2.body?.data || result2.body, accessToken = data?.access_token, accessExpiry = data?.access_expires_at, newRefresh = data?.refresh_token, sessionExpiry = data?.session_expires_at;
  if (!accessToken)
    return logTaskWarn("FluxgateIntegration", "refresh-no-token", { body: result2.body }), !1;
  _accessToken = {
    token: accessToken,
    expiresAt: accessExpiry ? new Date(accessExpiry) : new Date(Date.now() + 900 * 1e3)
  };
  let user = data?.user;
  return user && (_account = {
    id: user.id,
    username: user.username,
    email_masked: user.email,
    avatar_url: user.avatar_url ?? null
  }), newRefresh && saveSession({
    refreshToken: newRefresh,
    sessionExpiry: sessionExpiry || session.sessionExpiry
  }), logTaskProgress("FluxgateIntegration", "refresh-ok", { accessToken: redactToken(accessToken) }), !0;
}
async function getAccessToken() {
  return _accessToken && /* @__PURE__ */ new Date() < new Date(_accessToken.expiresAt.getTime() - 60 * 1e3) ? _accessToken.token : (_refreshPromise || (_refreshPromise = refreshAccessToken().finally(() => {
    _refreshPromise = null;
  })), await _refreshPromise && _accessToken ? _accessToken.token : null);
}
async function fetchMe(accessToken) {
  let result2 = await gatewayFetch("/api/v1/desktop/me", { accessToken });
  if (!result2.ok) return null;
  let d = result2.body?.data || result2.body;
  return d?.user ? {
    id: d.user.id,
    username: d.user.username,
    email_masked: d.user.email,
    avatar_url: d.user.avatar_url ?? null
  } : null;
}
function parseRetryAfterMs(headers) {
  let raw2 = headers.get("retry-after");
  if (!raw2) return 1e3;
  let sec = Number.parseFloat(raw2.trim());
  return !Number.isFinite(sec) || sec <= 0 ? 1e3 : Math.min(Math.ceil(sec * 1e3), 5e3);
}
async function ensureClientKeyInternal(accessToken, kind) {
  for (let attempt = 0; attempt < 2; attempt++) {
    let result2;
    try {
      result2 = await gatewayFetch("/api/v1/desktop/keys/ensure", {
        method: "POST",
        accessToken,
        body: { client_kind: kind }
      });
    } catch (e10) {
      logTaskWarn("FluxgateIntegration", "client-key-network-error", { kind, error: e10.message });
      let cached3 = loadClientKeys()[kind] ?? null;
      return { key: cached3, issue: cached3 ? void 0 : "NETWORK_ERROR" };
    }
    if (result2.ok) {
      let d = result2.body?.data || result2.body, key = typeof d?.key == "string" ? d.key.trim() : "";
      if (key) {
        let nextMap = loadClientKeys();
        return nextMap[kind] = key, saveClientKeys(nextMap), delete _keyIssues[kind], logTaskProgress("FluxgateIntegration", "client-key-ensured", { kind, keyId: d?.key_id }), { key };
      }
    }
    if (result2.status === 429 && attempt === 0) {
      let waitMs = parseRetryAfterMs(result2.headers);
      logTaskWarn("FluxgateIntegration", "client-key-rate-limited-retry", { kind, waitMs }), await sleep(waitMs);
      continue;
    }
    let reason = String(
      result2.body?.reason || result2.body?.error?.code || (typeof result2.body?.code == "string" ? result2.body.code : "") || `HTTP_${result2.status}`
    );
    if (result2.status === 409) {
      if (_keyIssues[kind] = reason, logTaskWarn("FluxgateIntegration", "client-key-unavailable", { kind, status: 409, reason }), reason === "DESKTOP_KEY_UNAVAILABLE") {
        let nextMap = loadClientKeys();
        delete nextMap[kind], saveClientKeys(nextMap);
      }
      return { key: null, issue: reason };
    }
    if (result2.status >= 500) {
      let cached3 = loadClientKeys()[kind] ?? null;
      if (cached3)
        return logTaskWarn("FluxgateIntegration", "client-key-5xx-fallback-cache", { kind, status: result2.status }), { key: cached3 };
    }
    return _keyIssues[kind] = reason, logTaskWarn("FluxgateIntegration", "client-key-failed", { kind, status: result2.status, reason }), { key: null, issue: reason };
  }
  return { key: null, issue: "RATE_LIMITED" };
}
async function ensureClientKey(accessToken, kind) {
  let existing = _keyEnsureInflight.get(kind);
  if (existing) return existing;
  let p = ensureClientKeyInternal(accessToken, kind).finally(() => {
    _keyEnsureInflight.get(kind) === p && _keyEnsureInflight.delete(kind);
  });
  return _keyEnsureInflight.set(kind, p), p;
}
async function fetchCatalog(accessToken) {
  try {
    let result2 = await gatewayFetch("/api/v1/desktop/studio/catalog", { accessToken });
    return result2.ok ? result2.body?.data || result2.body : (logTaskWarn("FluxgateIntegration", "catalog-fetch-failed", { status: result2.status }), null);
  } catch (e10) {
    return logTaskWarn("FluxgateIntegration", "catalog-fetch-error", { error: e10.message }), null;
  }
}
function computeRequiredClientKinds(catalog) {
  let kinds = [];
  if (catalog.enabled !== !1 && ((catalog.image?.length ?? 0) > 0 || (catalog.video?.length ?? 0) > 0) && kinds.push("studio"), catalog.platform_text_enabled && Array.isArray(catalog.platform_text)) {
    let seen = /* @__PURE__ */ new Set();
    for (let item of catalog.platform_text) {
      let ck2 = item?.client_kind;
      ck2 && VALID_TEXT_CLIENT_KINDS.has(ck2) && !seen.has(ck2) && (seen.add(ck2), kinds.push(ck2));
    }
  }
  return kinds;
}
function parsePriceNumber(v10) {
  if (v10 == null || v10 === "") return;
  let n = typeof v10 == "number" ? v10 : Number(v10);
  return Number.isFinite(n) ? n : void 0;
}
async function syncPlatformConfigs(catalog, keysByKind) {
  let gatewayBase = getGatewayBase(), localGw = isLocalGatewayAllowed(), textEnabled = !!catalog.platform_text_enabled, mediaEnabled = catalog.enabled !== !1, desired = [];
  if (textEnabled && Array.isArray(catalog.platform_text))
    for (let entry2 of catalog.platform_text) {
      if (!entry2?.id || !VALID_TEXT_CLIENT_KINDS.has(entry2.client_kind)) continue;
      let provider2 = entry2.protocol === "anthropic" ? "anthropic" : "openai", baseUrl = localGw ? gatewayBase : (entry2.base_url?.trim() || catalog.gateway_base_url?.trim() || DEFAULT_GATEWAY).replace(/\/+$/, ""), key = keysByKind[entry2.client_kind] || "", isDefault2 = !!(catalog.platform_text_default && entry2.id === catalog.platform_text_default);
      desired.push({
        serviceType: "text",
        provider: provider2,
        name: entry2.label || entry2.id,
        baseUrl,
        apiKey: key,
        model: [entry2.model || entry2.id],
        catalogId: entry2.id,
        clientKind: entry2.client_kind,
        pricingCnyPerMtok: entry2.pricing_cny_per_mtok,
        family: entry2.family,
        tier: entry2.tier,
        endpoint: entry2.endpoint,
        ...typeof entry2.supports_reasoning == "boolean" ? { supportsReasoning: entry2.supports_reasoning } : {},
        ...entry2.max_reasoning_effort ? { maxReasoningEffort: entry2.max_reasoning_effort } : {},
        priority: isDefault2 ? 110 : 100,
        isActive: !!key
      });
    }
  if (mediaEnabled && Array.isArray(catalog.image)) {
    let mediaKey = keysByKind.studio || "", mediaBaseUrl = localGw ? gatewayBase : (catalog.gateway_base_url?.trim() || gatewayBase).replace(/\/+$/, "");
    for (let entry2 of catalog.image) {
      if (!entry2?.id) continue;
      let isDefault2 = !!(catalog.defaults?.image && entry2.id === catalog.defaults.image), cnyNum = parsePriceNumber(entry2.price_cny);
      desired.push({
        serviceType: "image",
        provider: "fluxgate",
        name: entry2.label || entry2.id,
        baseUrl: mediaBaseUrl,
        apiKey: mediaKey,
        model: [entry2.id],
        catalogId: entry2.id,
        clientKind: "studio",
        price: {
          unit: entry2.unit,
          cny: cnyNum ?? entry2.price_cny,
          with_refs_cny: entry2.price_with_refs_cny,
          price_matrix: entry2.price_matrix,
          ref_surcharge_cny: entry2.ref_surcharge_cny,
          max_refs: entry2.max_refs
        },
        capabilities: pickCatalogCapabilities(entry2),
        priority: isDefault2 ? 110 : 100,
        isActive: !!mediaKey
      });
    }
  }
  if (mediaEnabled && Array.isArray(catalog.video)) {
    let mediaKey = keysByKind.studio || "", mediaBaseUrl = localGw ? gatewayBase : (catalog.gateway_base_url?.trim() || gatewayBase).replace(/\/+$/, "");
    for (let entry2 of catalog.video) {
      if (!entry2?.id) continue;
      let isDefault2 = !!(catalog.defaults?.video && entry2.id === catalog.defaults.video), cnyNum = parsePriceNumber(entry2.price_cny);
      desired.push({
        serviceType: "video",
        provider: "fluxgate",
        name: entry2.label || entry2.id,
        baseUrl: mediaBaseUrl,
        apiKey: mediaKey,
        model: [entry2.id],
        catalogId: entry2.id,
        clientKind: "studio",
        price: {
          unit: entry2.unit,
          cny: cnyNum ?? entry2.price_cny,
          with_refs_cny: entry2.price_with_refs_cny,
          min_seconds: entry2.min_seconds,
          max_seconds: entry2.max_seconds,
          default_seconds: entry2.default_seconds,
          max_refs: entry2.max_refs
        },
        capabilities: pickCatalogCapabilities(entry2),
        priority: isDefault2 ? 110 : 100,
        isActive: !!mediaKey
      });
    }
  }
  let ts2 = now(), platformRows = (await db.select().from(schema_exports.aiServiceConfigs)).filter((r) => {
    try {
      return r.settings && JSON.parse(r.settings)?.platform === !0;
    } catch {
      return !1;
    }
  }), existingMap = /* @__PURE__ */ new Map();
  for (let row of platformRows)
    try {
      let s = JSON.parse(row.settings || "{}");
      s.catalog_id && existingMap.set(`${row.serviceType}:${s.catalog_id}`, row);
    } catch {
    }
  let desiredKeys = new Set(desired.map((d) => `${d.serviceType}:${d.catalogId}`));
  for (let [mapKey, row] of existingMap)
    !desiredKeys.has(mapKey) && row.isActive && await db.update(schema_exports.aiServiceConfigs).set({ isActive: !1, updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
  for (let d of desired) {
    let settings = {
      platform: !0,
      catalog_id: d.catalogId,
      client_kind: d.clientKind
    };
    d.family && (settings.family = d.family), d.tier && (settings.tier = d.tier), d.endpoint && (settings.endpoint = d.endpoint), d.pricingCnyPerMtok && (settings.pricing_cny_per_mtok = d.pricingCnyPerMtok), d.price && (settings.price = d.price), d.capabilities && (settings.capabilities = d.capabilities), typeof d.supportsReasoning == "boolean" && (settings.supports_reasoning = d.supportsReasoning), d.maxReasoningEffort && (settings.max_reasoning_effort = d.maxReasoningEffort);
    let settingsJson = JSON.stringify(settings), modelJson = JSON.stringify(d.model), mapKey = `${d.serviceType}:${d.catalogId}`;
    if (existingMap.has(mapKey)) {
      let row = existingMap.get(mapKey);
      await db.update(schema_exports.aiServiceConfigs).set({
        provider: d.provider,
        name: d.name,
        baseUrl: d.baseUrl,
        apiKey: d.apiKey,
        model: modelJson,
        priority: d.priority,
        isActive: d.isActive,
        settings: settingsJson,
        updatedAt: ts2
      }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
    } else
      await db.insert(schema_exports.aiServiceConfigs).values({
        serviceType: d.serviceType,
        provider: d.provider,
        name: d.name,
        baseUrl: d.baseUrl,
        apiKey: d.apiKey,
        model: modelJson,
        priority: d.priority,
        isActive: d.isActive,
        settings: settingsJson,
        createdAt: ts2,
        updatedAt: ts2
      });
  }
  logTaskProgress("FluxgateIntegration", "catalog-synced", {
    platformTextEnabled: textEnabled,
    platformText: textEnabled && catalog.platform_text?.length || 0,
    image: mediaEnabled && catalog.image?.length || 0,
    video: mediaEnabled && catalog.video?.length || 0
  });
}
async function refreshCatalogAndSync(force = !1, explicitToken) {
  if (_catalogSyncInflight) return _catalogSyncInflight;
  let run3 = (async () => {
    let token = explicitToken || await getAccessToken();
    if (!token) return !1;
    let catalog = await fetchCatalog(token);
    if (!catalog) return !1;
    if (_platformTextEnabled = !!catalog.platform_text_enabled, _platformTextRequiresPaid = catalog.platform_text_requires_paid ?? !0, catalog.links?.purchase && (_purchaseUrl = catalog.links.purchase), !force && _catalogVersion && catalog.version === _catalogVersion)
      return !0;
    let requiredKinds = computeRequiredClientKinds(catalog), keysByKind = { ...loadClientKeys() };
    _keyIssues = {};
    for (let kind of requiredKinds) {
      let outcome = await ensureClientKey(token, kind);
      outcome.key ? keysByKind[kind] = outcome.key : (outcome.issue === "DESKTOP_KEY_UNAVAILABLE" || outcome.issue === "DESKTOP_GROUP_UNAVAILABLE") && delete keysByKind[kind];
    }
    if (await syncPlatformConfigs(catalog, keysByKind), Array.isArray(catalog.default_modules) && catalog.default_modules.length > 0)
      try {
        let { setServerModuleDefaults: setServerModuleDefaults2 } = await Promise.resolve().then(() => (init_app_settings(), app_settings_exports));
        setServerModuleDefaults2(catalog.default_modules);
      } catch {
      }
    return _catalogVersion = catalog.version, !0;
  })().finally(() => {
    _catalogSyncInflight = null;
  });
  return _catalogSyncInflight = run3, run3;
}
async function disablePlatformConfigs() {
  let platformRows = (await db.select().from(schema_exports.aiServiceConfigs)).filter((r) => {
    try {
      return r.settings && JSON.parse(r.settings)?.platform === !0;
    } catch {
      return !1;
    }
  }), ts2 = now();
  for (let row of platformRows)
    row.isActive && await db.update(schema_exports.aiServiceConfigs).set({ isActive: !1, updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
  logTaskProgress("FluxgateIntegration", "platform-configs-disabled", { count: platformRows.length });
}
async function reensurePlatformKeyOn401(kind) {
  let existing = _recoverKeyInflight.get(kind);
  if (existing) return existing;
  let p = (async () => {
    let token = await getAccessToken();
    if (!token) return null;
    let curMap = loadClientKeys();
    delete curMap[kind], saveClientKeys(curMap);
    let outcome = await ensureClientKey(token, kind);
    if (!outcome.key) return null;
    let rows = await db.select().from(schema_exports.aiServiceConfigs), ts2 = now();
    for (let row of rows)
      try {
        let s = row.settings ? JSON.parse(row.settings) : null;
        if (!s || s.platform !== !0) continue;
        (s.client_kind || (row.serviceType === "image" || row.serviceType === "video" ? "studio" : row.provider === "anthropic" ? "studio_claude" : "studio_openai")) === kind && await db.update(schema_exports.aiServiceConfigs).set({ apiKey: outcome.key, updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
      } catch {
      }
    return logTaskProgress("FluxgateIntegration", "client-key-recovered-401", { kind }), outcome.key;
  })().finally(() => {
    _recoverKeyInflight.get(kind) === p && _recoverKeyInflight.delete(kind);
  });
  return _recoverKeyInflight.set(kind, p), p;
}
function triggerCatalogRefreshOnModelDenied() {
  return refreshCatalogAndSync(!0).catch((e10) => (logTaskWarn("FluxgateIntegration", "model-denied-refresh-failed", { error: e10.message }), !1));
}
async function markPlatformTextDisabledByGateway() {
  _platformTextEnabled = !1;
  let rows = await db.select().from(schema_exports.aiServiceConfigs), ts2 = now();
  for (let row of rows)
    if (!(row.serviceType !== "text" || !row.isActive))
      try {
        row.settings && JSON.parse(row.settings)?.platform === !0 && await db.update(schema_exports.aiServiceConfigs).set({ isActive: !1, updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
      } catch {
      }
}
async function fetchOverview(fresh = !1) {
  if (!fresh && _overviewCache && Date.now() - _overviewCache.fetchedAt < OVERVIEW_CACHE_TTL_MS)
    return _overviewCache.data;
  let token = await getAccessToken();
  if (!token) return null;
  let result2 = await gatewayFetch("/api/v1/desktop/studio/overview", { accessToken: token });
  if (!result2.ok)
    return logTaskWarn("FluxgateIntegration", "overview-fetch-failed", { status: result2.status }), null;
  let data = result2.body?.data || result2.body;
  return _overviewCache = { data, fetchedAt: Date.now() }, data;
}
async function fetchDesktopAuthed(pathWithQuery, options4 = {}) {
  let token = await getAccessToken();
  if (!token)
    return { ok: !1, status: 401, message: "\u672A\u767B\u5F55 Fluxgate Agent" };
  let accountId = _account?.id, result2 = await gatewayFetch(pathWithQuery, { ...options4, accessToken: token });
  if (result2.status === 401) {
    if (_accessToken = null, token = await getAccessToken(), !token)
      return { ok: !1, status: 401, message: "\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55" };
    if (options4.method === "PUT" && (accountId == null || accountId !== _account?.id))
      return { ok: !1, status: 409, message: "\u767B\u5F55\u8D26\u6237\u5DF2\u66F4\u6539\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u8D26\u5355\u8BBE\u7F6E" };
    result2 = await gatewayFetch(pathWithQuery, { ...options4, accessToken: token });
  }
  if (!result2.ok) {
    let msg = result2.body?.message || result2.body?.error || `\u7F51\u5173\u8BF7\u6C42\u5931\u8D25\uFF08${result2.status}\uFF09`;
    return logTaskWarn("FluxgateIntegration", "desktop-authed-fetch-failed", {
      path: pathWithQuery.split("?")[0],
      status: result2.status
    }), { ok: !1, status: result2.status, message: String(msg) };
  }
  return { ok: !0, data: result2.body?.data !== void 0 ? result2.body.data : result2.body };
}
async function desktopBillingFallback(enabled) {
  try {
    return await fetchDesktopAuthed(
      "/api/v1/desktop/billing/fallback",
      enabled === void 0 ? {} : { method: "PUT", body: { enabled } }
    );
  } catch {
    return { ok: !1, status: 502, message: "\u65E0\u6CD5\u8FDE\u63A5\u8D26\u5355\u670D\u52A1\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5" };
  }
}
async function fetchDesktopSubscriptions() {
  return fetchDesktopAuthed("/api/v1/desktop/subscriptions");
}
async function fetchDesktopUsageSummary(range2) {
  return fetchDesktopAuthed(`/api/v1/desktop/usage/summary?range=${encodeURIComponent(range2)}`);
}
async function fetchDesktopUsageTrend(range2) {
  return fetchDesktopAuthed(`/api/v1/desktop/usage/trend?range=${encodeURIComponent(range2)}`);
}
async function fetchDesktopUsageModels(range2) {
  return fetchDesktopAuthed(`/api/v1/desktop/usage/models?range=${encodeURIComponent(range2)}`);
}
async function fetchDesktopUsageLogs(opts = {}) {
  let page = Math.max(1, Math.floor(opts.page ?? 1)), pageSize = Math.min(100, Math.max(1, Math.floor(opts.pageSize ?? 50))), qs2 = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize)
  });
  return opts.clientKind && qs2.set("client_kind", opts.clientKind), fetchDesktopAuthed(`/api/v1/desktop/usage/logs?${qs2.toString()}`);
}
function normalizeSupportContacts(raw2) {
  let list = raw2;
  if (typeof raw2 == "string")
    try {
      list = JSON.parse(raw2);
    } catch {
      list = [];
    }
  if (!Array.isArray(list)) return [];
  let out2 = [];
  for (let item of list) {
    let kind = String(item?.kind ?? "").trim(), value = String(item?.value ?? "").trim();
    kind && value && out2.push({ kind, value });
  }
  return out2;
}
async function fetchSupport() {
  if (_supportCache && Date.now() - _supportCache.fetchedAt < SUPPORT_CACHE_TTL_MS)
    return _supportCache.data;
  try {
    let result2 = await gatewayFetch("/api/v1/settings/public");
    if (result2.ok) {
      let raw2 = result2.body?.data || result2.body, data = {
        community_qq_group: raw2?.community_qq_group,
        community_qr_image: raw2?.community_qr_image,
        support_contacts: normalizeSupportContacts(raw2?.support_contacts)
      };
      _supportCache = { data, fetchedAt: Date.now() };
      let diskData = JSON.stringify({ ...data, community_qr_image: data.community_qr_image ? "[data]" : void 0 });
      return logTaskProgress("FluxgateIntegration", "support-cached", { size: diskData.length }), writeSetting(KEY_SUPPORT_CACHE, JSON.stringify(data)), data;
    }
  } catch (e10) {
    logTaskWarn("FluxgateIntegration", "support-fetch-failed", { error: e10.message });
  }
  if (_supportCache) return _supportCache.data;
  let disk = readSetting(KEY_SUPPORT_CACHE);
  if (disk)
    try {
      let data = JSON.parse(disk);
      return data.support_contacts = normalizeSupportContacts(data.support_contacts), _supportCache = { data, fetchedAt: Date.now() - SUPPORT_CACHE_TTL_MS + 6e4 }, data;
    } catch {
    }
  return {};
}
function cancelPendingLogins() {
  for (let [state2, p] of pendingLogins)
    p.server?.close(), p.status = "expired", pendingLogins.delete(state2);
}
function buildCodeChallenge(verifier) {
  return createHash2("sha256").update(verifier).digest("base64url");
}
function escapeCallbackHtml(s) {
  return s.replace(/[&<>"']/g, (ch2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch2]);
}
function renderLoginCallbackHtml(outcome) {
  let title2 = escapeCallbackHtml(outcome.title), detail = escapeCallbackHtml(outcome.detail), color = outcome.ok ? "#111827" : "#b91c1c";
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title2} - Fluxgate Agent</title></head><body style="font-family:sans-serif;text-align:center;padding:60px;color:#111827">
      <h2 style="color:${color}">${title2}</h2>
      <p style="color:#52525b">${detail}</p>
      </body></html>`;
}
async function resolveLoginCallbackOutcome(params) {
  return params.returnedState !== params.expectedState ? {
    statusCode: 400,
    ok: !1,
    title: "\u767B\u5F55\u5931\u8D25\uFF1A\u6388\u6743\u53C2\u6570\u65E0\u6548",
    detail: "\u8BF7\u56DE\u5230 Fluxgate Agent \u91CD\u65B0\u53D1\u8D77\u767B\u5F55\u3002",
    pendingError: "\u6388\u6743\u53C2\u6570\u9519\u8BEF\uFF08state \u4E0D\u5339\u914D\uFF09"
  } : params.error ? {
    statusCode: 200,
    ok: !1,
    title: "\u6388\u6743\u672A\u5B8C\u6210\uFF1A\u6388\u6743\u5DF2\u88AB\u62D2\u7EDD",
    detail: "\u8BF7\u56DE\u5230 Fluxgate Agent \u91CD\u8BD5\u3002",
    pendingError: `\u6388\u6743\u88AB\u62D2\u7EDD\uFF1A${params.error}`
  } : params.code ? {
    statusCode: 200,
    ok: !0,
    title: "\u767B\u5F55\u6210\u529F\uFF0C\u53EF\u4EE5\u56DE\u5230 Fluxgate Agent",
    detail: "\u8FD9\u4E2A\u6807\u7B7E\u9875\u53EF\u4EE5\u5173\u95ED\u4E86\u3002"
  } : {
    statusCode: 400,
    ok: !1,
    title: "\u767B\u5F55\u5931\u8D25\uFF1A\u672A\u6536\u5230\u6388\u6743\u7801",
    detail: "\u8BF7\u56DE\u5230 Fluxgate Agent \u91CD\u65B0\u53D1\u8D77\u767B\u5F55\u3002",
    pendingError: "\u672A\u6536\u5230\u6388\u6743\u7801"
  };
}
function desktopInstallIdHash(id = installationId()) {
  return createHash2("sha256").update(`fluxgate-desktop-auth|${id}`).digest("hex");
}
async function startLogin() {
  let state2 = randomBytes2(32).toString("base64url"), codeVerifier = randomBytes2(64).toString("base64url").slice(0, 128), codeChallenge = buildCodeChallenge(codeVerifier), pending = {
    state: state2,
    codeVerifier,
    status: "pending",
    expiresAt: Date.now() + LOGIN_TIMEOUT_MS
  }, server2 = createServer(async (req2, res) => {
    if (!req2.url?.startsWith(CALLBACK_PATH)) {
      res.writeHead(404), res.end();
      return;
    }
    let url2 = new URL(req2.url, "http://127.0.0.1"), returnedState = url2.searchParams.get("state"), code = url2.searchParams.get("code"), error48 = url2.searchParams.get("error"), pre2 = await resolveLoginCallbackOutcome({ expectedState: state2, returnedState, code, error: error48 });
    if (!pre2.ok) {
      returnedState !== state2 && logTaskWarn("FluxgateIntegration", "login-state-mismatch", { expected: state2.slice(0, 8), got: returnedState?.slice(0, 8) }), pending.status = "failed", pending.error = pre2.pendingError, res.writeHead(pre2.statusCode, { "Content-Type": "text/html; charset=utf-8" }), res.end(renderLoginCallbackHtml(pre2)), server2.close();
      return;
    }
    try {
      await exchangeCode(pending, code, server2), pending.status === "done" ? (res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }), res.end(renderLoginCallbackHtml(pre2))) : (res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }), res.end(renderLoginCallbackHtml({
        ok: !1,
        title: `\u767B\u5F55\u5931\u8D25\uFF1A${pending.error || "\u4EE4\u724C\u4EA4\u6362\u5931\u8D25"}`,
        detail: "\u8BF7\u56DE\u5230 Fluxgate Agent \u91CD\u8BD5\u3002"
      })));
    } finally {
      server2.close();
    }
  });
  await new Promise((resolve10, reject3) => {
    server2.listen(0, "127.0.0.1", () => resolve10()), server2.on("error", reject3);
  }), pending.server = server2, pendingLogins.set(state2, pending);
  let port3 = server2.address().port;
  setTimeout(() => {
    pending.status === "pending" && (pending.status = "expired", pending.error = "\u767B\u5F55\u8D85\u65F6\uFF085 \u5206\u949F\u672A\u5B8C\u6210\uFF09", server2.close());
  }, LOGIN_TIMEOUT_MS).unref?.();
  let gatewayBase = getGatewayBase(), redirectUri = encodeURIComponent(`http://127.0.0.1:${port3}${CALLBACK_PATH}`), installHash = desktopInstallIdHash(), osLabel = getStudioOsLabel(), appVersion = encodeURIComponent(getStudioVersion()), authorizeUrl = `${gatewayBase}/oauth/desktop/authorize?client_id=${CLIENT_ID}&redirect_uri=${redirectUri}&code_challenge=${encodeURIComponent(codeChallenge)}&code_challenge_method=S256&state=${encodeURIComponent(state2)}&install_id_hash=${installHash}&device_name=Fluxgate+Agent&os=${osLabel}&app_version=${appVersion}`;
  return logTaskProgress("FluxgateIntegration", "login-started", { state: state2.slice(0, 8), port: port3 }), { authorize_url: authorizeUrl, state: state2 };
}
async function exchangeCode(pending, code, server2) {
  try {
    let redirectUri = `http://127.0.0.1:${server2.address().port}${CALLBACK_PATH}`, result2 = await gatewayFetch("/api/v1/desktop/token", {
      method: "POST",
      body: {
        grant_type: "authorization_code",
        client_id: CLIENT_ID,
        code,
        code_verifier: pending.codeVerifier,
        redirect_uri: redirectUri
      }
    });
    if (!result2.ok) {
      pending.status = "failed", pending.error = `\u4EE4\u724C\u4EA4\u6362\u5931\u8D25\uFF08${result2.status}\uFF09`, logTaskWarn("FluxgateIntegration", "login-exchange-failed", { status: result2.status });
      return;
    }
    let data = result2.body?.data || result2.body, accessToken = data?.access_token, refreshToken = data?.refresh_token, accessExpiry = data?.access_expires_at, sessionExpiry = data?.session_expires_at;
    if (!accessToken || !refreshToken) {
      pending.status = "failed", pending.error = "\u4EE4\u724C\u54CD\u5E94\u683C\u5F0F\u9519\u8BEF", logTaskWarn("FluxgateIntegration", "login-exchange-no-tokens", { body: result2.body });
      return;
    }
    _accessToken = {
      token: accessToken,
      expiresAt: accessExpiry ? new Date(accessExpiry) : new Date(Date.now() + 900 * 1e3)
    };
    let user = data?.user;
    user && (_account = {
      id: user.id,
      username: user.username,
      email_masked: user.email,
      avatar_url: user.avatar_url ?? null
    }), saveSession({
      refreshToken,
      sessionExpiry: sessionExpiry || new Date(Date.now() + 2160 * 60 * 60 * 1e3).toISOString()
    });
    let me = await fetchMe(accessToken);
    me && (_account = me), await refreshCatalogAndSync(!0, accessToken), pending.status = "done", notifyFluxgateLoginReady(), logTaskProgress("FluxgateIntegration", "login-complete", {
      userId: _account?.id,
      platformTextEnabled: _platformTextEnabled,
      keyIssues: Object.keys(_keyIssues)
    }), startCatalogRefresh();
  } catch (e10) {
    pending.status = "failed", pending.error = `\u767B\u5F55\u5F02\u5E38\uFF1A${e10.message}`, logTaskError("FluxgateIntegration", "login-exchange-error", { error: e10.message }), server2.close();
  }
}
function pollLogin(state2) {
  let p = pendingLogins.get(state2);
  return p ? (Date.now() > p.expiresAt && p.status === "pending" && (p.status = "expired"), p.status !== "pending" && setTimeout(() => pendingLogins.delete(state2), 3e4).unref?.(), { status: p.status, error: p.error }) : { status: "expired", error: "\u65E0\u6548\u7684 state \u6216\u5DF2\u8FC7\u671F" };
}
async function redeemHandoffCode(code) {
  logTaskProgress("FluxgateIntegration", "handoff-start", { code: redactToken(code) });
  let result2 = await gatewayFetch("/api/v1/desktop/token", {
    method: "POST",
    body: {
      grant_type: "handoff",
      client_id: CLIENT_ID,
      code,
      device: {
        name: "Fluxgate Agent",
        os: getStudioOsLabel(),
        app_version: getStudioVersion()
      }
    }
  });
  if (!result2.ok) {
    let reason = result2.body?.reason || result2.body?.error;
    return reason === "DESKTOP_CODE_INVALID" || reason === "invalid_grant" ? { ok: !1, error: "\u4EA4\u63A5\u7801\u5DF2\u8FC7\u671F\u6216\u5DF2\u4F7F\u7528" } : { ok: !1, error: `\u4EA4\u63A5\u7801\u5151\u6362\u5931\u8D25\uFF08${result2.status}\uFF09` };
  }
  let data = result2.body?.data || result2.body, accessToken = data?.access_token, refreshToken = data?.refresh_token, sessionExpiry = data?.session_expires_at, accessExpiry = data?.access_expires_at;
  if (!accessToken || !refreshToken)
    return { ok: !1, error: "\u4EA4\u63A5\u7801\u54CD\u5E94\u683C\u5F0F\u9519\u8BEF" };
  _accessToken = {
    token: accessToken,
    expiresAt: accessExpiry ? new Date(accessExpiry) : new Date(Date.now() + 900 * 1e3)
  };
  let user = data?.user;
  user && (_account = {
    id: user.id,
    username: user.username,
    email_masked: user.email,
    avatar_url: user.avatar_url ?? null
  }), saveSession({
    refreshToken,
    sessionExpiry: sessionExpiry || new Date(Date.now() + 2160 * 60 * 60 * 1e3).toISOString()
  });
  let me = await fetchMe(accessToken);
  return me && (_account = me), await refreshCatalogAndSync(!0, accessToken), notifyFluxgateLoginReady(), logTaskProgress("FluxgateIntegration", "handoff-complete", {
    userId: _account?.id,
    platformTextEnabled: _platformTextEnabled
  }), startCatalogRefresh(), { ok: !0 };
}
async function logout() {
  let token = await getAccessToken();
  token && gatewayFetch("/api/v1/desktop/revoke", { method: "POST", accessToken: token }).catch((e10) => logTaskWarn("FluxgateIntegration", "revoke-failed", { error: e10.message })), _accessToken = null, _account = null, _overviewCache = null, _catalogVersion = null, _platformTextEnabled = !0, _platformTextRequiresPaid = !0, _purchaseUrl = DEFAULT_PURCHASE_URL, _keyIssues = {}, clearSession(), await disablePlatformConfigs(), _catalogRefreshTimer && (clearInterval(_catalogRefreshTimer), _catalogRefreshTimer = null), logTaskProgress("FluxgateIntegration", "logout-complete", {});
}
function startCatalogRefresh() {
  _catalogRefreshTimer || (_catalogRefreshTimer = setInterval(() => {
    refreshCatalogAndSync(!1).catch((e10) => {
      logTaskWarn("FluxgateIntegration", "catalog-refresh-error", { error: e10.message });
    });
  }, CATALOG_REFRESH_INTERVAL_MS), _catalogRefreshTimer.unref?.());
}
function getFluxgateStatus() {
  let loggedIn = !!_account;
  return {
    enabled: !0,
    logged_in: loggedIn,
    account: _account,
    gateway_base_url: getGatewayBase(),
    catalog_version: _catalogVersion ?? void 0,
    // 未登录时默认返回 true，避免未登录界面误显「暂未开放」；已登录后反映真实清单状态
    platform_text_enabled: loggedIn ? _platformTextEnabled : !0,
    platform_text_requires_paid: _platformTextRequiresPaid,
    purchase_url: _purchaseUrl,
    ...Object.keys(_keyIssues).length > 0 ? { key_issues: { ..._keyIssues } } : {},
    style_catalog_url: getCatalogUrl()
  };
}
async function probeGatewayReachable(timeoutMs = 3500) {
  let base7 = getGatewayBase();
  try {
    let resp = await fetch(`${base7}/api/v1/settings/public`, {
      method: "GET",
      headers: { "User-Agent": "FluxgateAgent/1.0" },
      signal: AbortSignal.timeout(timeoutMs)
    });
    return resp.status >= 500 ? { reachable: !1, status: resp.status, error: `HTTP ${resp.status}` } : { reachable: !0, status: resp.status };
  } catch (e10) {
    return { reachable: !1, error: e10.message || "unreachable" };
  }
}
function isLoggedIn() {
  return !!_account;
}
function isPlatformTextEnabled() {
  return _account ? _platformTextEnabled : !0;
}
function getStudioKey(kind = "studio") {
  return loadClientKeys()[kind] ?? null;
}
function onFluxgateLoginReady(listener) {
  return _loginReadyListeners.add(listener), () => {
    _loginReadyListeners.delete(listener);
  };
}
function notifyFluxgateLoginReady() {
  for (let listener of _loginReadyListeners)
    try {
      listener();
    } catch {
    }
}
async function tryRestoreSession() {
  let handoffCode = hostSecret("FLUXGATE_STUDIO_HANDOFF_CODE")?.trim();
  if (handoffCode) {
    logTaskProgress("FluxgateIntegration", "handoff-env", { code: redactToken(handoffCode) });
    let result2 = await redeemHandoffCode(handoffCode);
    if (result2.ok) {
      logTaskProgress("FluxgateIntegration", "handoff-env-ok", {});
      return;
    }
    logTaskWarn("FluxgateIntegration", "handoff-env-failed", { error: result2.error });
  }
  if (!loadSession()) {
    logTaskProgress("FluxgateIntegration", "restore-no-session", {}), await disablePlatformConfigs();
    return;
  }
  if (logTaskProgress("FluxgateIntegration", "restore-start", {}), !await refreshAccessToken()) {
    logTaskProgress("FluxgateIntegration", "restore-refresh-failed", {}), await disablePlatformConfigs();
    return;
  }
  if (_accessToken) {
    let me = await fetchMe(_accessToken.token);
    me && (_account = me);
  }
  _accessToken && (await refreshCatalogAndSync(!0, _accessToken.token), startCatalogRefresh()), logTaskProgress("FluxgateIntegration", "restore-complete", { userId: _account?.id });
}
let DEFAULT_GATEWAY, DEFAULT_PURCHASE_URL, CLIENT_ID, CALLBACK_PATH, LOGIN_TIMEOUT_MS, CATALOG_REFRESH_INTERVAL_MS, KEY_SESSION, KEY_CLIENT_KEYS, KEY_STUDIO_KEY, KEY_SUPPORT_CACHE, VALID_TEXT_CLIENT_KINDS, _clientKeysMem, _accessToken, _account, _refreshPromise, _catalogVersion, _catalogRefreshTimer, _platformTextEnabled, _platformTextRequiresPaid, _purchaseUrl, _keyIssues, _keyEnsureInflight, _catalogSyncInflight, _recoverKeyInflight, _overviewCache, OVERVIEW_CACHE_TTL_MS, _supportCache, SUPPORT_CACHE_TTL_MS, pendingLogins, _loginReadyListeners;












    DEFAULT_GATEWAY = FLUXGATE_SITE_ORIGIN, DEFAULT_PURCHASE_URL = FLUXGATE_PURCHASE_URL, CLIENT_ID = "fluxgate-agent", CALLBACK_PATH = "/callback", LOGIN_TIMEOUT_MS = 300 * 1e3, CATALOG_REFRESH_INTERVAL_MS = 3600 * 1e3, KEY_SESSION = "fluxgate:session", KEY_CLIENT_KEYS = "fluxgate:client_keys", KEY_STUDIO_KEY = "fluxgate:studio_key", KEY_SUPPORT_CACHE = "fluxgate:support_cache", VALID_TEXT_CLIENT_KINDS = /* @__PURE__ */ new Set(["studio_claude", "studio_openai"]);
    _clientKeysMem = null;
    _accessToken = null, _account = null, _refreshPromise = null, _catalogVersion = null, _catalogRefreshTimer = null, _platformTextEnabled = !0, _platformTextRequiresPaid = !0, _purchaseUrl = DEFAULT_PURCHASE_URL, _keyIssues = {};
    _keyEnsureInflight = /* @__PURE__ */ new Map();
    _catalogSyncInflight = null;
    _recoverKeyInflight = /* @__PURE__ */ new Map();
    _overviewCache = null, OVERVIEW_CACHE_TTL_MS = 2e4;
    _supportCache = null, SUPPORT_CACHE_TTL_MS = 600 * 1e3;
    pendingLogins = /* @__PURE__ */ new Map();
    _loginReadyListeners = /* @__PURE__ */ new Set();

export { CALLBACK_PATH, CATALOG_REFRESH_INTERVAL_MS, CLIENT_ID, DEFAULT_GATEWAY, DEFAULT_PURCHASE_URL, KEY_CLIENT_KEYS, KEY_SESSION, KEY_STUDIO_KEY, KEY_SUPPORT_CACHE, LOGIN_TIMEOUT_MS, OVERVIEW_CACHE_TTL_MS, SUPPORT_CACHE_TTL_MS, VALID_TEXT_CLIENT_KINDS, _accessToken, _account, _catalogRefreshTimer, _catalogSyncInflight, _catalogVersion, _clientKeysMem, _keyEnsureInflight, _keyIssues, _loginReadyListeners, _overviewCache, _platformTextEnabled, _platformTextRequiresPaid, _purchaseUrl, _recoverKeyInflight, _refreshPromise, _supportCache, buildCodeChallenge, cancelPendingLogins, clearSession, computeRequiredClientKinds, decryptValue, deleteSetting, desktopBillingFallback, desktopInstallIdHash, disablePlatformConfigs, encryptValue, ensureClientKey, ensureClientKeyInternal, escapeCallbackHtml, exchangeCode, fetchCatalog, fetchDesktopAuthed, fetchDesktopSubscriptions, fetchDesktopUsageLogs, fetchDesktopUsageModels, fetchDesktopUsageSummary, fetchDesktopUsageTrend, fetchMe, fetchOverview, fetchSupport, gatewayFetch, getAccessToken, getGatewayBase, getSecretKey, getStudioKey, getFluxgateStatus, isLocalGatewayAllowed, isLoggedIn, isPlatformTextEnabled, loadClientKeys, loadSession, logout, markPlatformTextDisabledByGateway, normalizeSupportContacts, notifyFluxgateLoginReady, onFluxgateLoginReady, parsePriceNumber, parseRetryAfterMs, pendingLogins, pollLogin, probeGatewayReachable, readSetting, redactToken, redeemHandoffCode, reensurePlatformKeyOn401, refreshAccessToken, refreshCatalogAndSync, renderLoginCallbackHtml, resolveLoginCallbackOutcome, saveClientKeys, saveSession, startCatalogRefresh, startLogin, syncPlatformConfigs, triggerCatalogRefreshOnModelDenied, tryRestoreSession, writeSetting };
