// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { hostSecret } from "../host-secrets";
import { getStudioClientHeaders, getStudioOsLabel, getStudioVersion } from "./client-identity";
import { decryptAes256Gcm, encryptAes256Gcm } from "./fluxgate-crypto";
import { installationId } from "./platform-session";
import { runAccountReadyHooks } from "./login-hooks";
import { setServerModuleDefaults } from "../services/app-settings";
import { getCatalogUrl } from "../services/style-catalog";
import { PLATFORM_CLIENT_KIND, isLocalGatewayUrlAllowed, parsePlatformClientKind, resolveGatewayBaseUrl } from "../utils/provider-lock";
import { describeError } from "../utils/error-summary";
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
  _sessionOwnerCache = void 0, writeSetting(KEY_SESSION, encryptValue(JSON.stringify(data)));
}
// Ownership of work written while a stored session is not (yet) live (start-up restore running or
// failing). The stored session records the user it belongs to (`userId`); a session stored by an
// older build has none and gets a random `ownerTag` once, so its restore can later prove which user
// it was. workbench/account.ts turns this into the pending owner `pending:fluxgate.<id>` /
// `pending:session.<tag>`. No token is part of it.
function storedSessionOwner() {
  if (_sessionOwnerCache !== void 0) return _sessionOwnerCache;
  let session = null;
  try {
    session = loadSession();
  } catch {
    session = null;
  }
  if (!session || typeof session.refreshToken != "string") return _sessionOwnerCache = null;
  let userId = Number.isSafeInteger(session.userId) ? session.userId : null, ownerTag = typeof session.ownerTag == "string" && /^[0-9a-f]{32}$/.test(session.ownerTag) ? session.ownerTag : null;
  if (userId === null && ownerTag === null) {
    ownerTag = randomBytes2(16).toString("hex");
    try {
      saveSession({ ...session, ownerTag });
    } catch (e10) {
      logTaskWarn("FluxgateIntegration", "session-owner-tag-failed", { error: describeError(e10) });
    }
  }
  return _sessionOwnerCache = { userId, ownerTag };
}
// A login / handoff is about to replace a stored session that was never signed out. If that session
// belonged to someone else (or to an unknown user), remember its owner until the workbench has moved
// the signed-out drafts still on this machine to that owner's pending account: they were written
// while that session was stored, so they must not go to the new account (login-adoption.ts).
// Plain account id data, no token.
function noteSupersededOwner(newUserId) {
  let prev = storedSessionOwner();
  if (!prev || Number.isSafeInteger(newUserId) && prev.userId === newUserId) return;
  let list = peekSupersededOwners();
  list.some((o) => o.userId === prev.userId && o.ownerTag === prev.ownerTag) || list.push({ userId: prev.userId, ownerTag: prev.ownerTag }), writeSetting(KEY_SUPERSEDED_OWNERS, JSON.stringify(list.slice(-16)));
}
function peekSupersededOwners() {
  try {
    let v = JSON.parse(readSetting(KEY_SUPERSEDED_OWNERS) ?? "[]");
    return Array.isArray(v) ? v.filter((o) => o && (Number.isSafeInteger(o.userId) || typeof o.ownerTag == "string")) : [];
  } catch {
    return [];
  }
}
function clearSupersededOwner(owner) {
  let rest = peekSupersededOwners().filter((o) => !(o.userId === owner.userId && o.ownerTag === owner.ownerTag));
  rest.length ? writeSetting(KEY_SUPERSEDED_OWNERS, JSON.stringify(rest)) : deleteSetting(KEY_SUPERSEDED_OWNERS);
}
// The live account (login, handoff, restore) is the stored session's user: record it.
function recordSessionOwner(userId) {
  if (!Number.isSafeInteger(userId)) return;
  let session = loadSession();
  !session || session.userId === userId || saveSession({ ...session, userId });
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
          // Fluxgate Agent is Claude-only: cached keys for the removed "studio" (media) and
          // "studio_openai" kinds are ignored; the next saveClientKeys() drops them from storage.
          for (let k2 of SUPPORTED_CLIENT_KINDS)
            typeof parsed[k2] == "string" && parsed[k2].trim() && (out2[k2] = parsed[k2].trim());
      } catch {
      }
  }
  // The legacy single "studio" key (KEY_STUDIO_KEY) belonged to the removed media kind; it is
  // no longer migrated and is deleted by clearSession().
  return _clientKeysMem = { ...out2 }, out2;
}
function saveClientKeys(map3) {
  let clean3 = {};
  for (let k2 of SUPPORTED_CLIENT_KINDS)
    typeof map3[k2] == "string" && map3[k2].trim() && (clean3[k2] = map3[k2].trim());
  _clientKeysMem = { ...clean3 }, writeSetting(KEY_CLIENT_KEYS, encryptValue(JSON.stringify(clean3)));
}
function clearSession() {
  _sessionOwnerCache = void 0, _clientKeysMem = null, deleteSetting(KEY_SESSION), deleteSetting(KEY_CLIENT_KEYS), deleteSetting(KEY_STUDIO_KEY);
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
// Auth epoch: bumped by every login, handoff and logout. Async auth work (refresh, restore, catalog
// sync, key ensure) captures it before awaiting and drops its result if it changed meanwhile, so a
// late response can never overwrite newer state or resurrect a logged-out session.
function bumpAuthEpoch(reason) {
  return _authEpoch++, cancelRestoreRetry(), logTaskProgress("FluxgateIntegration", "auth-epoch", { reason, epoch: _authEpoch }), _authEpoch;
}
function currentAuthEpoch() {
  return _authEpoch;
}
// Refresh tokens rotate: two concurrent refreshes with the same token make the second one fail
// with 401, which would clear the session. Every refresh therefore goes through this single-flight.
// The flight belongs to one auth epoch: a flight from an older generation is never joined, and its
// finally only clears the slot while the slot still holds that very promise, so a late old flight
// cannot clear (and thereby duplicate) a newer generation's refresh.
// Each flight records the tokens the gateway issued (flight.issued), even when the result is
// discarded as superseded, so logout's background revoke can target the token that is actually live.
function refreshAccessTokenShared() {
  if (_refreshPromise && _refreshPromise.epoch === _authEpoch) return _refreshPromise;
  let flight = { epoch: _authEpoch, issued: null }, p = refreshAccessToken(flight).finally(() => {
    _refreshPromise === p && (_refreshPromise = null);
  });
  return p.epoch = flight.epoch, p.flight = flight, _refreshPromise = p, p;
}
async function refreshAccessToken(flight = { epoch: _authEpoch, issued: null }) {
  let epoch = flight.epoch, session = loadSession();
  if (epoch !== _authEpoch) return !!_accessToken;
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
  if (result2.ok) {
    let issued = result2.body?.data || result2.body;
    flight.issued = { accessToken: issued?.access_token ?? null, refreshToken: issued?.refresh_token ?? null };
  }
  if (epoch !== _authEpoch || storedRefreshToken() !== session.refreshToken)
    return logTaskProgress("FluxgateIntegration", "refresh-superseded", { status: result2.status }), !!_accessToken;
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
    // Same session, rotated token: keep who it belongs to.
    ...session,
    refreshToken: newRefresh,
    sessionExpiry: sessionExpiry || session.sessionExpiry,
    ...Number.isSafeInteger(user?.id) ? { userId: user.id } : {}
  }), logTaskProgress("FluxgateIntegration", "refresh-ok", { accessToken: redactToken(accessToken) }), !0;
}
function storedRefreshToken() {
  try {
    return loadSession()?.refreshToken ?? null;
  } catch {
    return null;
  }
}
async function getAccessToken() {
  return _accessToken && /* @__PURE__ */ new Date() < new Date(_accessToken.expiresAt.getTime() - 60 * 1e3) ? _accessToken.token : await refreshAccessTokenShared() && _accessToken ? _accessToken.token : null;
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
async function ensureClientKeyInternal(accessToken, kind, epoch = _authEpoch) {
  if (epoch !== _authEpoch) return { key: null, issue: "SUPERSEDED" };
  for (let attempt = 0; attempt < 2; attempt++) {
    let result2;
    try {
      result2 = await gatewayFetch("/api/v1/desktop/keys/ensure", {
        method: "POST",
        accessToken,
        body: { client_kind: kind }
      });
      if (epoch !== _authEpoch)
        return logTaskProgress("FluxgateIntegration", "client-key-superseded", { kind }), { key: null, issue: "SUPERSEDED" };
    } catch (e10) {
      if (epoch !== _authEpoch) return { key: null, issue: "SUPERSEDED" };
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
async function ensureClientKey(accessToken, kind, epoch = _authEpoch) {
  if (!isSupportedClientKind(kind))
    return logTaskWarn("FluxgateIntegration", "client-kind-unsupported", { kind }), { key: null, issue: "CLIENT_KIND_UNSUPPORTED" };
  if (epoch !== _authEpoch)
    return logTaskProgress("FluxgateIntegration", "client-key-superseded", { kind }), { key: null, issue: "SUPERSEDED" };
  let existing = _keyEnsureInflight.get(kind);
  if (existing && existing.epoch === epoch) return existing;
  let p = ensureClientKeyInternal(accessToken, kind, epoch).finally(() => {
    _keyEnsureInflight.get(kind) === p && _keyEnsureInflight.delete(kind);
  });
  return p.epoch = epoch, _keyEnsureInflight.set(kind, p), p;
}
async function fetchCatalog(accessToken) {
  try {
    let result2 = await gatewayFetch("/api/v1/desktop/studio/catalog", { accessToken });
    return result2.ok ? result2.body?.data || result2.body : (logTaskWarn("FluxgateIntegration", "catalog-fetch-failed", { status: result2.status }), null);
  } catch (e10) {
    return logTaskWarn("FluxgateIntegration", "catalog-fetch-error", { error: e10.message }), null;
  }
}
function isSupportedClientKind(kind) {
  return typeof kind == "string" && SUPPORTED_CLIENT_KINDS.includes(kind);
}
// Claude-only: a catalog text entry is provisioned only if it is an Anthropic-protocol entry
// for the studio_claude client kind. Media (image/video) and OpenAI-protocol entries are ignored.
function isClaudeCatalogEntry(entry2) {
  return !!entry2?.id && entry2.client_kind === PLATFORM_CLIENT_KIND && (entry2.protocol ?? "anthropic") === "anthropic";
}
function computeRequiredClientKinds(catalog) {
  return catalog.platform_text_enabled && Array.isArray(catalog.platform_text) && catalog.platform_text.some(isClaudeCatalogEntry) ? [PLATFORM_CLIENT_KIND] : [];
}
// Platform rows written by older builds for the removed kinds ("studio" image/video rows,
// "studio_openai" text rows): disable them and blank their key so nothing routes to them.
async function disableRemovedKindPlatformRows() {
  let rows = await db.select().from(schema_exports.aiServiceConfigs), ts2 = now(), count = 0;
  for (let row of rows) {
    let s;
    try {
      s = row.settings ? JSON.parse(row.settings) : null;
    } catch {
      continue;
    }
    if (!s || s.platform !== !0 || parsePlatformClientKind(row.settings, row.serviceType, row.provider) === PLATFORM_CLIENT_KIND) continue;
    (row.isActive || row.apiKey) && (await db.update(schema_exports.aiServiceConfigs).set({ isActive: !1, apiKey: "", updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id)), count++);
  }
  return count && logTaskProgress("FluxgateIntegration", "removed-kind-platform-rows-disabled", { count }), count;
}
function parsePriceNumber(v10) {
  if (v10 == null || v10 === "") return;
  let n = typeof v10 == "number" ? v10 : Number(v10);
  return Number.isFinite(n) ? n : void 0;
}
// isCurrent() is checked before every platform-row write (each write follows an await), so a sync
// whose auth generation ended mid-way stops instead of re-enabling rows after a logout. Returns
// false when it stopped.
async function syncPlatformConfigs(catalog, keysByKind, isCurrent = () => !0) {
  let gatewayBase = getGatewayBase(), localGw = isLocalGatewayAllowed(), textEnabled = !!catalog.platform_text_enabled, desired = [];
  if (!isCurrent()) return !1;
  await disableRemovedKindPlatformRows();
  if (textEnabled && Array.isArray(catalog.platform_text))
    for (let entry2 of catalog.platform_text) {
      if (!isClaudeCatalogEntry(entry2)) continue;
      let baseUrl = localGw ? gatewayBase : (entry2.base_url?.trim() || catalog.gateway_base_url?.trim() || DEFAULT_GATEWAY).replace(/\/+$/, ""), key = keysByKind[PLATFORM_CLIENT_KIND] || "", isDefault2 = !!(catalog.platform_text_default && entry2.id === catalog.platform_text_default);
      desired.push({
        serviceType: "text",
        provider: "anthropic",
        name: entry2.label || entry2.id,
        baseUrl,
        apiKey: key,
        model: [entry2.model || entry2.id],
        catalogId: entry2.id,
        clientKind: PLATFORM_CLIENT_KIND,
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
  if (!isCurrent()) return !1;
  let ts2 = now(), platformRows = (await db.select().from(schema_exports.aiServiceConfigs)).filter((r) => {
    try {
      return r.settings && JSON.parse(r.settings)?.platform === !0;
    } catch {
      return !1;
    }
  }), existingMap = /* @__PURE__ */ new Map();
  if (!isCurrent()) return !1;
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
    if (!isCurrent()) return !1;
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
  return logTaskProgress("FluxgateIntegration", "catalog-synced", {
    platformTextEnabled: textEnabled,
    platformText: desired.length
  }), !0;
}
// expectedEpoch: the auth generation the caller's token belongs to (login/handoff/restore pass the
// epoch they captured before awaiting). A call for an ended generation does nothing, so a token
// from before a logout is never used for a catalog fetch, key ensure or platform-row write. The
// epoch is rechecked after every await that precedes a state write.
async function refreshCatalogAndSync(force = !1, explicitToken, expectedEpoch = _authEpoch) {
  if (expectedEpoch !== _authEpoch)
    return logTaskProgress("FluxgateIntegration", "catalog-sync-superseded", { stage: "start" }), !1;
  if (_catalogSyncInflight && _catalogSyncInflight.epoch === _authEpoch) return _catalogSyncInflight;
  let epoch = expectedEpoch, isCurrent = () => epoch === _authEpoch, superseded = () => !isCurrent() && (logTaskProgress("FluxgateIntegration", "catalog-sync-superseded", {}), !0), run3 = (async () => {
    let token = explicitToken || await getAccessToken();
    if (!token || superseded()) return !1;
    let catalog = await fetchCatalog(token);
    if (!catalog || superseded()) return !1;
    if (_platformTextEnabled = !!catalog.platform_text_enabled, _platformTextRequiresPaid = catalog.platform_text_requires_paid ?? !0, catalog.links?.purchase && (_purchaseUrl = catalog.links.purchase), !force && _catalogVersion && catalog.version === _catalogVersion)
      return !0;
    let requiredKinds = computeRequiredClientKinds(catalog), keysByKind = loadClientKeys();
    _keyIssues = {};
    for (let kind of requiredKinds) {
      let outcome = await ensureClientKey(token, kind, epoch);
      if (superseded()) return !1;
      outcome.key ? keysByKind[kind] = outcome.key : (outcome.issue === "DESKTOP_KEY_UNAVAILABLE" || outcome.issue === "DESKTOP_GROUP_UNAVAILABLE") && delete keysByKind[kind];
    }
    if (superseded()) return !1;
    if (!await syncPlatformConfigs(catalog, keysByKind, isCurrent)) return superseded(), !1;
    if (superseded()) return !1;
    if (Array.isArray(catalog.default_modules) && catalog.default_modules.length > 0)
      try {
        let { setServerModuleDefaults: setServerModuleDefaults2 } = await import("../services/app-settings");
        if (superseded()) return !1;
        setServerModuleDefaults2(catalog.default_modules);
      } catch {
      }
    return superseded() ? !1 : (_catalogVersion = catalog.version, !0);
  })().finally(() => {
    _catalogSyncInflight === run3 && (_catalogSyncInflight = null);
  });
  return run3.epoch = epoch, _catalogSyncInflight = run3, run3;
}
async function disablePlatformConfigs() {
  let platformRows = (await db.select().from(schema_exports.aiServiceConfigs)).filter((r) => {
    try {
      return r.settings && JSON.parse(r.settings)?.platform === !0;
    } catch {
      return !1;
    }
  }), ts2 = now();
  // Signed out (logout, no session at start, session lost): the local copy of the platform key goes
  // too, not only the active flag (security review A1). The key itself stays valid on the gateway
  // (nothing here revokes, disables or rotates it); the next sign-in of the same user gets it back
  // from keys/ensure and writes it again.
  for (let row of platformRows)
    (row.isActive || row.apiKey) && await db.update(schema_exports.aiServiceConfigs).set({ isActive: !1, apiKey: "", updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
  logTaskProgress("FluxgateIntegration", "platform-configs-disabled", { count: platformRows.length });
}
async function reensurePlatformKeyOn401(kind) {
  if (!isSupportedClientKind(kind)) return null;
  let existing = _recoverKeyInflight.get(kind);
  if (existing && existing.epoch === _authEpoch) return existing;
  let epoch = _authEpoch, p = (async () => {
    let token = await getAccessToken();
    if (!token || epoch !== _authEpoch) return null;
    let curMap = loadClientKeys();
    delete curMap[kind], saveClientKeys(curMap);
    let outcome = await ensureClientKey(token, kind, epoch);
    if (!outcome.key || epoch !== _authEpoch) return null;
    let rows = await db.select().from(schema_exports.aiServiceConfigs), ts2 = now();
    for (let row of rows)
      try {
        if (epoch !== _authEpoch) return null;
        let s = row.settings ? JSON.parse(row.settings) : null;
        if (!s || s.platform !== !0) continue;
        parsePlatformClientKind(row.settings, row.serviceType, row.provider) === kind && await db.update(schema_exports.aiServiceConfigs).set({ apiKey: outcome.key, updatedAt: ts2 }).where(eq(schema_exports.aiServiceConfigs.id, row.id));
      } catch {
      }
    return logTaskProgress("FluxgateIntegration", "client-key-recovered-401", { kind }), outcome.key;
  })().finally(() => {
    _recoverKeyInflight.get(kind) === p && _recoverKeyInflight.delete(kind);
  });
  return p.epoch = epoch, _recoverKeyInflight.set(kind, p), p;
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
    let startEpoch = _authEpoch, redirectUri = `http://127.0.0.1:${server2.address().port}${CALLBACK_PATH}`, result2 = await gatewayFetch("/api/v1/desktop/token", {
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
    if (startEpoch !== _authEpoch) {
      pending.status = "failed", pending.error = LOGIN_SUPERSEDED_ERROR, logTaskWarn("FluxgateIntegration", "login-superseded", { stage: "token" });
      return;
    }
    let epoch = bumpAuthEpoch("login");
    _accessToken = {
      token: accessToken,
      expiresAt: accessExpiry ? new Date(accessExpiry) : new Date(Date.now() + 900 * 1e3)
    };
    let user = data?.user;
    noteSupersededOwner(user?.id);
    user && (_account = {
      id: user.id,
      username: user.username,
      email_masked: user.email,
      avatar_url: user.avatar_url ?? null
    }), saveSession({
      refreshToken,
      sessionExpiry: sessionExpiry || new Date(Date.now() + 2160 * 60 * 60 * 1e3).toISOString(),
      ...Number.isSafeInteger(user?.id) ? { userId: user.id } : {}
    });
    let me = await fetchMe(accessToken);
    if (epoch !== _authEpoch) {
      pending.status = "failed", pending.error = LOGIN_SUPERSEDED_ERROR, logTaskWarn("FluxgateIntegration", "login-superseded", { stage: "me" });
      return;
    }
    if (me && (_account = me, recordSessionOwner(me.id)), await refreshCatalogAndSync(!0, accessToken, epoch), epoch !== _authEpoch) {
      pending.status = "failed", pending.error = LOGIN_SUPERSEDED_ERROR, logTaskWarn("FluxgateIntegration", "login-superseded", { stage: "sync" });
      return;
    }
    await runAccountReadyHooks("login");
    pending.status = "done", notifyFluxgateLoginReady(), logTaskProgress("FluxgateIntegration", "login-complete", {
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
  let startEpoch = _authEpoch;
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
  if (startEpoch !== _authEpoch) return { ok: !1, error: LOGIN_SUPERSEDED_ERROR };
  let epoch = bumpAuthEpoch("handoff");
  _accessToken = {
    token: accessToken,
    expiresAt: accessExpiry ? new Date(accessExpiry) : new Date(Date.now() + 900 * 1e3)
  };
  let user = data?.user;
  noteSupersededOwner(user?.id);
  user && (_account = {
    id: user.id,
    username: user.username,
    email_masked: user.email,
    avatar_url: user.avatar_url ?? null
  }), saveSession({
    refreshToken,
    sessionExpiry: sessionExpiry || new Date(Date.now() + 2160 * 60 * 60 * 1e3).toISOString(),
    ...Number.isSafeInteger(user?.id) ? { userId: user.id } : {}
  });
  let me = await fetchMe(accessToken);
  if (epoch !== _authEpoch)
    return logTaskWarn("FluxgateIntegration", "handoff-superseded", { stage: "me" }), { ok: !1, error: LOGIN_SUPERSEDED_ERROR };
  if (me && (_account = me, recordSessionOwner(me.id)), await refreshCatalogAndSync(!0, accessToken, epoch), epoch !== _authEpoch) return { ok: !1, error: LOGIN_SUPERSEDED_ERROR };
  return await runAccountReadyHooks("handoff"), (notifyFluxgateLoginReady(), logTaskProgress("FluxgateIntegration", "handoff-complete", {
    userId: _account?.id,
    platformTextEnabled: _platformTextEnabled
  }), startCatalogRefresh(), { ok: !0 });
}
// Local cleanup always completes first and cannot be skipped by an offline gateway: the epoch
// bump discards any in-flight refresh/restore/sync/key result, then memory, the stored session and
// the platform rows are cleared step by step (one failing step does not skip the others). The
// server-side revoke is best effort in the background, using a still-valid access token or,
// failing that, the captured refresh token (no shared state is touched by it). A refresh that is
// in flight at logout is coordinated with the revoke instead of racing it: it is about to rotate
// the captured refresh token, so the revoke waits for it and uses the tokens it was issued.
async function logout() {
  let inflightRefresh = _refreshPromise?.flight ? _refreshPromise : null;
  bumpAuthEpoch("logout");
  let liveToken = _accessToken && /* @__PURE__ */ new Date() < new Date(_accessToken.expiresAt.getTime() - 3e4) ? _accessToken.token : null, refreshToken = liveToken ? null : storedRefreshToken();
  _accessToken = null, _account = null, _refreshPromise = null, _overviewCache = null, _catalogVersion = null, _platformTextEnabled = !0, _platformTextRequiresPaid = !0, _purchaseUrl = DEFAULT_PURCHASE_URL, _keyIssues = {}, _catalogRefreshTimer && (clearInterval(_catalogRefreshTimer), _catalogRefreshTimer = null);
  try {
    clearSession();
  } catch (e10) {
    logTaskWarn("FluxgateIntegration", "logout-clear-session-failed", { error: describeError(e10) });
  }
  try {
    await disablePlatformConfigs();
  } catch (e10) {
    logTaskWarn("FluxgateIntegration", "logout-disable-configs-failed", { error: describeError(e10) });
  }
  logTaskProgress("FluxgateIntegration", "logout-complete", {}), _lastRevoke = revokeInBackground(liveToken, refreshToken, liveToken ? null : inflightRefresh);
}
async function revokeInBackground(liveToken, refreshToken, inflightRefresh = null) {
  try {
    let token = liveToken;
    if (!token && inflightRefresh) {
      // The in-flight refresh rotates refreshToken; revoking with the captured one would race it
      // (401 for the rotated token, revoke skipped, the new session left live on the server).
      await inflightRefresh.catch(() => !1);
      let issued = inflightRefresh.flight.issued;
      issued?.accessToken ? (token = issued.accessToken, logTaskProgress("FluxgateIntegration", "revoke-after-inflight-refresh", {})) : issued?.refreshToken && (refreshToken = issued.refreshToken);
    }
    if (!token && refreshToken) {
      let r = await gatewayFetch("/api/v1/desktop/token", { method: "POST", body: { grant_type: "refresh_token", client_id: CLIENT_ID, refresh_token: refreshToken } }), d = r.body?.data || r.body;
      token = r.ok ? d?.access_token ?? null : null;
    }
    if (!token) return logTaskProgress("FluxgateIntegration", "revoke-skipped", { reason: "no-token" }), !1;
    let res = await gatewayFetch("/api/v1/desktop/revoke", { method: "POST", accessToken: token });
    return logTaskProgress("FluxgateIntegration", res.ok ? "revoke-ok" : "revoke-failed", { status: res.status }), res.ok;
  } catch (e10) {
    return logTaskWarn("FluxgateIntegration", "revoke-failed", { error: describeError(e10) }), !1;
  }
}
// Test hook: the background revoke started by the last logout().
function lastRevoke() {
  return _lastRevoke;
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
    // QA r3 D8: a stored session is still being restored (start-up attempt running or a retry
    // scheduled after a network error / 5xx). Not signed out: the UI waits and re-polls.
    restoring: !loggedIn && (!!_restoreInflight || !!_restoreRetryTimer),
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
function getStudioKey(kind = PLATFORM_CLIENT_KIND) {
  return isSupportedClientKind(kind) ? loadClientKeys()[kind] ?? null : null;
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
    let result2 = await redeemHandoffCode(handoffCode).catch((e10) => ({ ok: !1, error: describeError(e10) }));
    if (result2.ok) {
      logTaskProgress("FluxgateIntegration", "handoff-env-ok", {});
      return;
    }
    logTaskWarn("FluxgateIntegration", "handoff-env-failed", { error: result2.error });
  }
  if (await disableRemovedKindPlatformRows().catch((e10) => logTaskWarn("FluxgateIntegration", "removed-kind-cleanup-failed", { error: describeError(e10) })), !hasStoredSession()) {
    logTaskProgress("FluxgateIntegration", "restore-no-session", {}), await disablePlatformConfigs();
    return;
  }
  await restoreStoredSession(0);
}
// Offline recovery, serialized with everything else that touches auth state:
// - one restore attempt at a time (_restoreInflight); the token comes from getAccessToken(), i.e.
//   the same single-flight refresh as regular requests, so a retry never races a refresh on the
//   rotating refresh token;
// - the auth epoch is checked after every await: if a login, handoff or logout happened meanwhile,
//   the attempt is dropped ("restore-superseded") without cleanup and without rescheduling;
// - success means token + /me + catalog sync all succeeded. Partial success ("degraded": token
//   valid but /me or sync failed) keeps the session and retries with backoff, so platform rows
//   disabled while offline come back without waiting for the hourly catalog poll;
// - auth failure (no token) drops in-memory auth state and disables platform rows; it retries only
//   while the session is still stored (network error / 5xx; 401 and expiry clear it).
// Backoff: RESTORE_RETRY_DELAYS_MS, then every RESTORE_RETRY_DELAYS_MS.at(-1) ms (60 s) indefinitely,
// each delay shortened by up to RESTORE_RETRY_JITTER at random so many installations do not retry in
// step; each attempt logged. Retries stop on success, logout, login/handoff (epoch bump), or no
// session. QA f783566 F3: the schedule used to grow to 5 and 15 minutes, so a gateway that came back
// was noticed up to ~5 min later; retryRestoreNow() also starts the pending retry at once when the
// network comes back, the window gets focus or the user presses retry.
function restoreStoredSession(attempt = 0) {
  if (_restoreInflight) return _restoreInflight;
  let p = restoreAttempt(attempt).finally(() => {
    _restoreInflight === p && (_restoreInflight = null);
  });
  return _restoreInflight = p, p;
}
async function restoreAttempt(attempt) {
  let epoch = _authEpoch, retryGen = _restoreRetryGen, superseded = () => epoch !== _authEpoch;
  _lastRestoreStart = Date.now();
  logTaskProgress("FluxgateIntegration", "restore-start", attempt ? { attempt } : {});
  let outcome = "auth-failed", detail = {};
  try {
    let token = await getAccessToken();
    if (superseded()) return restoreSuperseded(attempt);
    if (!token) logTaskProgress("FluxgateIntegration", "restore-refresh-failed", {});
    else {
      let me = await fetchMe(token);
      if (superseded()) return restoreSuperseded(attempt);
      me && (_account = me), _account && recordSessionOwner(_account.id);
      let synced = await refreshCatalogAndSync(!0, token, epoch);
      if (superseded()) return restoreSuperseded(attempt);
      startCatalogRefresh(), outcome = me && synced ? "ok" : "degraded", detail = { me: !!me, synced: !!synced }, _account && await runAccountReadyHooks("restore");
    }
  } catch (e10) {
    if (superseded()) return restoreSuperseded(attempt);
    outcome = _accessToken ? "degraded" : "auth-failed", detail = { error: describeError(e10) }, logTaskWarn("FluxgateIntegration", "restore-error", { attempt, error: detail.error });
  }
  if (outcome === "ok")
    return cancelRestoreRetry(), logTaskProgress("FluxgateIntegration", "restore-complete", { userId: _account?.id }), !0;
  if (outcome === "degraded")
    logTaskWarn("FluxgateIntegration", "restore-degraded", { attempt, ...detail });
  else {
    _accessToken = null, _account = null;
    try {
      await disablePlatformConfigs();
    } catch (e10) {
      logTaskWarn("FluxgateIntegration", "restore-cleanup-failed", { error: describeError(e10) });
    }
    if (superseded()) return restoreSuperseded(attempt);
  }
  return retryGen !== _restoreRetryGen ? logTaskProgress("FluxgateIntegration", "restore-no-retry", { reason: "cancelled" }) : hasStoredSession() ? scheduleRestoreRetry(attempt + 1) : logTaskProgress("FluxgateIntegration", "restore-no-retry", { reason: "session-cleared" }), !1;
}
function restoreSuperseded(attempt) {
  return logTaskProgress("FluxgateIntegration", "restore-superseded", { attempt }), !1;
}
function hasStoredSession() {
  try {
    return !!loadSession();
  } catch (e10) {
    return logTaskWarn("FluxgateIntegration", "session-load-failed", { error: describeError(e10) }), !1;
  }
}
function restoreRetryDelayMs(attempt) {
  let base = RESTORE_RETRY_DELAYS_MS[Math.max(1, Math.min(attempt, RESTORE_RETRY_DELAYS_MS.length)) - 1];
  return Math.max(0, Math.round(base * (1 - RESTORE_RETRY_JITTER * Math.min(1, Math.max(0, _restoreRandom())))));
}
function scheduleRestoreRetry(attempt) {
  cancelRestoreRetry();
  _restoreRetryAttempt = attempt;
  let delayMs = restoreRetryDelayMs(attempt), epoch = _authEpoch, timer = setTimeout(() => {
    if (_restoreRetryTimer !== timer) return;
    if (_restoreRetryTimer = null, epoch !== _authEpoch || !hasStoredSession()) {
      logTaskProgress("FluxgateIntegration", "restore-retry-cancelled", { attempt, reason: epoch !== _authEpoch ? "superseded" : "no-session" });
      return;
    }
    restoreStoredSession(attempt).catch((e10) => logTaskWarn("FluxgateIntegration", "restore-retry-error", { attempt, error: describeError(e10) }));
  }, delayMs);
  timer.unref?.(), _restoreRetryTimer = timer, logTaskWarn("FluxgateIntegration", "restore-retry-scheduled", { attempt, delayMs });
}
// Cancels the pending timer and invalidates in-flight attempts' right to reschedule.
function cancelRestoreRetry() {
  _restoreRetryGen++, _restoreRetryTimer && (clearTimeout(_restoreRetryTimer), _restoreRetryTimer = null);
}
// Starts the pending restore retry now (network back, window focus, user retry). Only while a stored
// session is waiting for a scheduled retry: concurrent calls share the attempt in flight, and attempts
// start at least RESTORE_NOW_MIN_GAP_MS apart for the user's retry button and RESTORE_NOW_AUTO_GAP_MS for
// window focus / network back (PR #32 review), so triggers cannot turn into a burst of gateway requests.
// A failed attempt continues the backoff where it was (capped at 60 s).
function retryRestoreNow(reason = "manual") {
  if (_restoreInflight) return { started: !1, reason: "inflight" };
  if (!_restoreRetryTimer || getFluxgateStatus().logged_in) return { started: !1, reason: "not-restoring" };
  if (Date.now() - _lastRestoreStart < (reason === "user" ? RESTORE_NOW_MIN_GAP_MS : RESTORE_NOW_AUTO_GAP_MS)) return { started: !1, reason: "too-soon" };
  if (!hasStoredSession()) return { started: !1, reason: "not-restoring" };
  let attempt = _restoreRetryAttempt || 1;
  cancelRestoreRetry();
  logTaskProgress("FluxgateIntegration", "restore-retry-now", { attempt, reason: String(reason).slice(0, 24) });
  restoreStoredSession(attempt).catch((e10) => logTaskWarn("FluxgateIntegration", "restore-retry-error", { attempt, error: describeError(e10) }));
  return { started: !0, reason: "started" };
}
// Test hook: shorten the backoff schedule.
function setRestoreRetryDelays(delays) {
  RESTORE_RETRY_DELAYS_MS = delays.length ? [...delays] : RESTORE_RETRY_DELAYS_MS;
}
// Test hooks: the jitter source and the minimum gap between attempt starts.
function setRestoreRetryRandom(fn) {
  _restoreRandom = typeof fn == "function" ? fn : Math.random;
}
function setRestoreNowMinGap(ms, autoMs = ms) {
  RESTORE_NOW_MIN_GAP_MS = Number.isFinite(ms) && ms >= 0 ? ms : 3e3;
  RESTORE_NOW_AUTO_GAP_MS = Number.isFinite(autoMs) && autoMs >= 0 ? autoMs : 1e4;
}
function isRestoreRetryPending() {
  return !!_restoreRetryTimer;
}
// Test hook: forget in-memory auth state as a process restart would (the stored session stays).
function simulateRestartForTest() {
  cancelRestoreRetry(), _accessToken = null, _account = null, _refreshPromise = null, _catalogVersion = null, _catalogSyncInflight = null, _keyEnsureInflight.clear(), _catalogRefreshTimer && (clearInterval(_catalogRefreshTimer), _catalogRefreshTimer = null);
}
function isRestoreInflight() {
  return !!_restoreInflight;
}
let _sessionOwnerCache = void 0;
let RESTORE_RETRY_DELAYS_MS = [5e3, 15e3, 3e4, 6e4], RESTORE_RETRY_JITTER = 0.2, RESTORE_NOW_MIN_GAP_MS = 3e3, RESTORE_NOW_AUTO_GAP_MS = 1e4, _restoreRandom = Math.random, _restoreRetryAttempt = 0, _lastRestoreStart = 0, _restoreRetryTimer = null, _restoreRetryGen = 0, _restoreInflight = null, _authEpoch = 0, _lastRevoke = Promise.resolve(!1), LOGIN_SUPERSEDED_ERROR = "\u767B\u5F55\u5DF2\u88AB\u53D6\u6D88\uFF08\u8D26\u53F7\u72B6\u6001\u5DF2\u53D8\u5316\uFF09";
let DEFAULT_GATEWAY, DEFAULT_PURCHASE_URL, CLIENT_ID, CALLBACK_PATH, LOGIN_TIMEOUT_MS, CATALOG_REFRESH_INTERVAL_MS, KEY_SUPERSEDED_OWNERS, KEY_SESSION, KEY_CLIENT_KEYS, KEY_STUDIO_KEY, KEY_SUPPORT_CACHE, VALID_TEXT_CLIENT_KINDS, SUPPORTED_CLIENT_KINDS, _clientKeysMem, _accessToken, _account, _refreshPromise, _catalogVersion, _catalogRefreshTimer, _platformTextEnabled, _platformTextRequiresPaid, _purchaseUrl, _keyIssues, _keyEnsureInflight, _catalogSyncInflight, _recoverKeyInflight, _overviewCache, OVERVIEW_CACHE_TTL_MS, _supportCache, SUPPORT_CACHE_TTL_MS, pendingLogins, _loginReadyListeners;












    DEFAULT_GATEWAY = FLUXGATE_SITE_ORIGIN, DEFAULT_PURCHASE_URL = FLUXGATE_PURCHASE_URL, CLIENT_ID = "fluxgate-agent", CALLBACK_PATH = "/callback", LOGIN_TIMEOUT_MS = 300 * 1e3, CATALOG_REFRESH_INTERVAL_MS = 3600 * 1e3, KEY_SESSION = "fluxgate:session", KEY_CLIENT_KEYS = "fluxgate:client_keys", KEY_STUDIO_KEY = "fluxgate:studio_key", KEY_SUPPORT_CACHE = "fluxgate:support_cache", KEY_SUPERSEDED_OWNERS = "fluxgate:superseded_owners", VALID_TEXT_CLIENT_KINDS = /* @__PURE__ */ new Set([PLATFORM_CLIENT_KIND]), SUPPORTED_CLIENT_KINDS = [PLATFORM_CLIENT_KIND];
    _clientKeysMem = null;
    _accessToken = null, _account = null, _refreshPromise = null, _catalogVersion = null, _catalogRefreshTimer = null, _platformTextEnabled = !0, _platformTextRequiresPaid = !0, _purchaseUrl = DEFAULT_PURCHASE_URL, _keyIssues = {};
    _keyEnsureInflight = /* @__PURE__ */ new Map();
    _catalogSyncInflight = null;
    _recoverKeyInflight = /* @__PURE__ */ new Map();
    _overviewCache = null, OVERVIEW_CACHE_TTL_MS = 2e4;
    _supportCache = null, SUPPORT_CACHE_TTL_MS = 600 * 1e3;
    pendingLogins = /* @__PURE__ */ new Map();
    _loginReadyListeners = /* @__PURE__ */ new Set();

export { RESTORE_RETRY_DELAYS_MS, restoreRetryDelayMs, retryRestoreNow, setRestoreRetryRandom, setRestoreNowMinGap, clearSupersededOwner, noteSupersededOwner, peekSupersededOwners, recordSessionOwner, storedSessionOwner, bumpAuthEpoch, cancelRestoreRetry, currentAuthEpoch, isRestoreInflight, isRestoreRetryPending, lastRevoke, refreshAccessTokenShared, simulateRestartForTest, restoreStoredSession, scheduleRestoreRetry, setRestoreRetryDelays, CALLBACK_PATH, CATALOG_REFRESH_INTERVAL_MS, CLIENT_ID, DEFAULT_GATEWAY, DEFAULT_PURCHASE_URL, KEY_CLIENT_KEYS, KEY_SESSION, KEY_STUDIO_KEY, KEY_SUPPORT_CACHE, LOGIN_TIMEOUT_MS, OVERVIEW_CACHE_TTL_MS, SUPPORTED_CLIENT_KINDS, SUPPORT_CACHE_TTL_MS, VALID_TEXT_CLIENT_KINDS, _accessToken, _account, _catalogRefreshTimer, _catalogSyncInflight, _catalogVersion, _clientKeysMem, _keyEnsureInflight, _keyIssues, _loginReadyListeners, _overviewCache, _platformTextEnabled, _platformTextRequiresPaid, _purchaseUrl, _recoverKeyInflight, _refreshPromise, _supportCache, buildCodeChallenge, cancelPendingLogins, clearSession, computeRequiredClientKinds, decryptValue, deleteSetting, desktopBillingFallback, desktopInstallIdHash, disablePlatformConfigs, disableRemovedKindPlatformRows, encryptValue, ensureClientKey, ensureClientKeyInternal, escapeCallbackHtml, exchangeCode, fetchCatalog, fetchDesktopAuthed, fetchDesktopSubscriptions, fetchDesktopUsageLogs, fetchDesktopUsageModels, fetchDesktopUsageSummary, fetchDesktopUsageTrend, fetchMe, fetchOverview, fetchSupport, gatewayFetch, getAccessToken, getGatewayBase, getSecretKey, getStudioKey, getFluxgateStatus, isLocalGatewayAllowed, isClaudeCatalogEntry, isLoggedIn, isPlatformTextEnabled, isSupportedClientKind, loadClientKeys, loadSession, logout, markPlatformTextDisabledByGateway, normalizeSupportContacts, notifyFluxgateLoginReady, onFluxgateLoginReady, parsePriceNumber, parseRetryAfterMs, pendingLogins, pollLogin, probeGatewayReachable, readSetting, redactToken, redeemHandoffCode, reensurePlatformKeyOn401, refreshAccessToken, refreshCatalogAndSync, renderLoginCallbackHtml, resolveLoginCallbackOutcome, saveClientKeys, saveSession, startCatalogRefresh, startLogin, syncPlatformConfigs, triggerCatalogRefreshOnModelDenied, tryRestoreSession, writeSetting };
