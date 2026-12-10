// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getStudioClientHeaders } from "./client-identity";
import { isPackagedRelease } from "../utils/provider-lock";
import { acceptTokenFor, devFluxgateOverride } from "../workbench/auth";
import { AUTH_ENDPOINTS, TOKEN_AUDIENCES } from "../workbench/contracts/auth";
import { assertModelEndpoint } from "../workbench/env";

import { createHash as createHash21 } from "node:crypto";
function str11(v10) {
  return typeof v10 == "string" && v10.trim() ? v10.trim() : null;
}
/**
 * Gateway HTTP status (+ reason code) -> workbench error code. A 410 whose reason is
 * WORKBENCH_KEY_EXPIRED (fluxgate-server RenewDesktopWorkbenchKey) only means the short-lived
 * workbench key ran out: the desktop session is fine, so it must not read as AUTH_INVALID.
 * Every other 404/410 keeps the original AUTH_INVALID mapping.
 */
function errorCodeFor(status2, reason = null) {
  return status2 === 410 && reason === "WORKBENCH_KEY_EXPIRED" ? "WORKBENCH_KEY_EXPIRED" : status2 === 401 ? "AUTH_INVALID" : status2 === 402 ? "INSUFFICIENT_BALANCE" : status2 === 403 ? "GATEWAY_FORBIDDEN" : status2 === 404 || status2 === 410 ? "AUTH_INVALID" : status2 === 409 ? "GATEWAY_FORBIDDEN" : status2 === 429 ? "RATE_LIMITED" : status2 >= 500 ? "UPSTREAM_ERROR" : "INTERNAL";
}
function reasonOf(body6) {
  let r = body6?.reason ?? body6?.error?.code ?? body6?.error?.type ?? (typeof body6?.code == "string" ? body6.code : null);
  return typeof r == "string" && /^[A-Za-z0-9_.-]{1,80}$/.test(r) ? r : null;
}
function parseCatalogModels(rawModels) {
  return rawModels.flatMap((m) => {
    let id = str11(m?.id) ?? str11(m);
    if (!id || !/^[A-Za-z0-9_.:/@~+-]{1,200}$/.test(id)) return [];
    let item = { id, label: str11(m?.label), provider: str11(m?.provider) }, baseModel = str11(m?.base_model) ?? str11(m?.baseModel);
    baseModel !== null && (item.base_model = baseModel);
    let channelId = str11(m?.channel_id) ?? str11(m?.channelId) ?? (typeof m?.channel_id == "number" ? String(m.channel_id) : null);
    channelId !== null && (item.channel_id = channelId), Array.isArray(m?.efforts) && (item.efforts = m.efforts.filter((e10) => typeof e10 == "string" && e10.trim().length > 0));
    let defaultEffort = str11(m?.default_effort) ?? str11(m?.defaultEffort);
    defaultEffort !== null && defaultEffort.length <= 20 && (item.default_effort = defaultEffort);
    let icon = str11(m?.icon);
    return icon !== null && (item.icon = icon), typeof m?.sort == "number" && Number.isFinite(m.sort) && (item.sort = m.sort), [item];
  });
}
function parseCatalogSnapshot(d) {
  let rawModels = Array.isArray(d.models) ? d.models : Array.isArray(d.data) ? d.data : [], models = parseCatalogModels(rawModels), channels = Array.isArray(d.channels) ? d.channels.filter((ch2) => !!(ch2 && typeof ch2 == "object" && !Array.isArray(ch2))) : void 0, collabDefaults = d.collab_defaults && typeof d.collab_defaults == "object" && !Array.isArray(d.collab_defaults) ? d.collab_defaults : d.collabDefaults && typeof d.collabDefaults == "object" && !Array.isArray(d.collabDefaults) ? d.collabDefaults : void 0, workbenchConfig = d.workbench_config && typeof d.workbench_config == "object" && !Array.isArray(d.workbench_config) ? d.workbench_config : d.workbenchConfig && typeof d.workbenchConfig == "object" && !Array.isArray(d.workbenchConfig) ? d.workbenchConfig : void 0;
  return {
    smallModelForNonClaude: str11(d.small_model_for_non_claude) ?? str11(d.smallModelForNonClaude),
    models,
    ...channels !== void 0 ? { channels } : {},
    ...collabDefaults !== void 0 ? { collabDefaults } : {},
    ...workbenchConfig !== void 0 ? { workbenchConfig } : {}
  };
}
function parseWorkbenchGrant(raw2, now5 = Date.now()) {
  let d = raw2?.data ?? raw2;
  if (!d || typeof d != "object") return { ok: !1, reason: "invalid_grant" };
  let key = str11(d.key), keyId = str11(d.key_id), expiresAt = str11(d.expires_at), userId = typeof d.user_id == "number" && Number.isSafeInteger(d.user_id) ? d.user_id : null;
  if (!key || /\s/.test(key) || !keyId || !expiresAt || userId === null) return { ok: !1, reason: "invalid_grant" };
  let exp = Date.parse(expiresAt);
  if (Number.isNaN(exp)) return { ok: !1, reason: "invalid_grant" };
  let check3 = acceptTokenFor("model_gateway", { purpose: d.purpose, audience: d.audience, value: key, expiresAt });
  if (!check3.ok) return { ok: !1, reason: check3.reason === "expired" ? "grant_expired" : `grant_${check3.reason}` };
  if (exp - now5 > WORKBENCH_KEY_MAX_TTL_MS) return { ok: !1, reason: "grant_not_short_lived" };
  let renewAfter = str11(d.renew_after), catalog = parseCatalogSnapshot(d);
  return {
    ok: !0,
    grant: {
      keyId,
      key,
      purpose: "model_gateway",
      audience: TOKEN_AUDIENCES.model_gateway,
      group: str11(d.group),
      userId,
      issuedAt: str11(d.issued_at) ?? new Date(now5).toISOString(),
      expiresAt: new Date(exp).toISOString(),
      renewAfter: renewAfter && !Number.isNaN(Date.parse(renewAfter)) ? new Date(Date.parse(renewAfter)).toISOString() : null,
      ...catalog
    }
  };
}
function statusReasonFor(err) {
  return err.reason === "not_signed_in" ? "not_signed_in" : err.code === "WORKBENCH_KEY_EXPIRED" ? "workbench_key_expired" : err.code === "AUTH_INVALID" || err.code === "AUTH_REQUIRED" ? "fluxgate_session_invalid" : err.code === "NETWORK_ERROR" ? "network_error" : err.code === "INSUFFICIENT_BALANCE" ? "insufficient_balance" : err.code === "GATEWAY_FORBIDDEN" ? err.reason ? `gateway_${err.reason.toLowerCase()}` : "gateway_forbidden" : err.code === "FORBIDDEN" ? err.reason ?? "invalid_grant" : err.code === "RATE_LIMITED" ? "rate_limited" : "workbench_key_unavailable";
}
function workbenchGatewayBase(getGatewayBase2, packaged = isPackagedRelease()) {
  return packaged ? AUTH_ENDPOINTS.fluxgate : devFluxgateOverride()?.baseUrl ?? getGatewayBase2();
}
function workbenchInstallId(installationId2) {
  return createHash21("sha256").update(`fluxgate-workbench|${installationId2}`).digest("hex").slice(0, 32);
}
function createFluxgateWorkbenchKeyManager(deps, opts = {}) {
  let client = new FluxgateWorkbenchKeyClient({ baseUrl: () => workbenchGatewayBase(() => deps.getGatewayBase()) });
  return new FluxgateWorkbenchKeyManager({
    client,
    session: {
      accessToken: () => deps.getAccessToken(),
      async account() {
        let s = deps.getFluxgateStatus(), id = s.logged_in ? s.account?.id : null;
        return typeof id == "number" && Number.isSafeInteger(id) ? { id, emailMasked: s.account?.email_masked ?? null } : null;
      }
    },
    installId: () => workbenchInstallId(deps.installationId()),
    tickMs: opts.tickMs,
    devToken: () => process.env.FLUXGATE_WORKBENCH_DEV_ISSUE === "1" ? null : devFluxgateOverride()?.token ?? null
  });
}
let WORKBENCH_KEY_API, WORKBENCH_KEY_REQUESTED_TTL_S, WORKBENCH_KEY_MAX_TTL_MS, WORKBENCH_KEY_CLIENT, FluxgateWorkbenchKeyClient, BLOCK_STATUS_REASON, FluxgateWorkbenchKeyManager, LOCAL_EXPIRY_ERROR;





    WORKBENCH_KEY_API = {
      issue: "/api/v1/desktop/workbench/keys",
      renew: "/api/v1/desktop/workbench/keys/renew",
      revoke: "/api/v1/desktop/workbench/keys/revoke"
    }, WORKBENCH_KEY_REQUESTED_TTL_S = 12 * 3600, WORKBENCH_KEY_MAX_TTL_MS = 168 * 3600 * 1e3, WORKBENCH_KEY_CLIENT = "fluxgate-agent-workbench";
    FluxgateWorkbenchKeyClient = class {
      baseUrl;
      fetchImpl;
      timeoutMs;
      packaged;
      maxRetryWaitMs;
      constructor(opts) {
        this.baseUrl = opts.baseUrl, this.fetchImpl = opts.fetch ?? fetch, this.timeoutMs = opts.timeoutMs ?? 2e4, this.packaged = opts.packaged, this.maxRetryWaitMs = opts.maxRetryWaitMs ?? 5e3;
      }
      /** The origin calls go to, after the endpoint policy check (throws FORBIDDEN otherwise). */
      origin() {
        let base7 = this.baseUrl().replace(/\/+$/, "");
        return assertModelEndpoint("fluxgate", base7, { packaged: this.packaged }), base7;
      }
      async request(method, path107, bearer, body6) {
        let url2 = `${this.origin()}${path107}`;
        try {
          let res = await this.fetchImpl(url2, {
            method,
            headers: {
              ...body6 !== void 0 ? { "Content-Type": "application/json" } : {},
              Accept: "application/json",
              Authorization: `Bearer ${bearer}`,
              ...getStudioClientHeaders()
            },
            ...body6 !== void 0 ? { body: JSON.stringify(body6) } : {},
            signal: AbortSignal.timeout(this.timeoutMs),
            redirect: "error"
          }), parsed = null;
          try {
            parsed = await res.json();
          } catch {
          }
          return { status: res.status, body: parsed, headers: res.headers };
        } catch {
          return null;
        }
      }
      async requestWithRetry(method, path107, bearer, body6) {
        let r = await this.request(method, path107, bearer, body6);
        if (r && r.status === 429) {
          let sec = Number.parseFloat(r.headers.get("retry-after") ?? "1"), wait = Math.min(Number.isFinite(sec) && sec > 0 ? sec * 1e3 : 1e3, this.maxRetryWaitMs);
          await new Promise((resolve10) => setTimeout(resolve10, wait)), r = await this.request(method, path107, bearer, body6);
        }
        return r;
      }
      async issue(accessToken, req2) {
        let r = await this.requestWithRetry("POST", WORKBENCH_KEY_API.issue, accessToken, {
          purpose: "model_gateway",
          audience: TOKEN_AUDIENCES.model_gateway,
          install_id: req2.installId,
          client: WORKBENCH_KEY_CLIENT,
          ttl_seconds: req2.ttlSeconds ?? WORKBENCH_KEY_REQUESTED_TTL_S
        });
        if (!r) return { ok: !1, error: { code: "NETWORK_ERROR", status: null, reason: "network" } };
        if (r.status < 200 || r.status >= 300) {
          let reason = reasonOf(r.body);
          return { ok: !1, error: { code: errorCodeFor(r.status, reason), status: r.status, reason } };
        }
        let parsed = parseWorkbenchGrant(r.body);
        if (!parsed.ok) {
          let d = r.body?.data ?? r.body, key = str11(d?.key), keyId = str11(d?.key_id);
          return key && keyId && this.revoke(key, keyId, "invalid_grant"), { ok: !1, error: { code: "FORBIDDEN", status: r.status, reason: parsed.reason } };
        }
        return { ok: !0, value: parsed.grant };
      }
      /** Fetch the live model catalog from `GET /v1/models` using the active workbench key (D2). */
      async fetchModels(workbenchKey) {
        let r = await this.requestWithRetry("GET", "/v1/models", workbenchKey);
        if (!r) return { ok: !1, error: { code: "NETWORK_ERROR", status: null, reason: "network" } };
        if (r.status < 200 || r.status >= 300) {
          let reason = reasonOf(r.body);
          return { ok: !1, error: { code: errorCodeFor(r.status, reason), status: r.status, reason } };
        }
        let d = r.body;
        return !d || typeof d != "object" || Array.isArray(d) || !Array.isArray(d.data) && !Array.isArray(d.models) ? { ok: !1, error: { code: "FORBIDDEN", status: r.status, reason: "invalid_catalog" } } : { ok: !0, value: parseCatalogSnapshot(d) };
      }
      async renew(accessToken, keyId) {
        let r = await this.requestWithRetry("POST", WORKBENCH_KEY_API.renew, accessToken, { key_id: keyId });
        if (!r) return { ok: !1, error: { code: "NETWORK_ERROR", status: null, reason: "network" } };
        if (r.status < 200 || r.status >= 300) {
          let reason = reasonOf(r.body);
          return { ok: !1, error: { code: errorCodeFor(r.status, reason), status: r.status, reason } };
        }
        let d = r.body?.data ?? r.body, expiresAt = str11(d?.expires_at);
        if (!expiresAt || Number.isNaN(Date.parse(expiresAt)) || Date.parse(expiresAt) - Date.now() > WORKBENCH_KEY_MAX_TTL_MS)
          return { ok: !1, error: { code: "FORBIDDEN", status: r.status, reason: "invalid_renewal" } };
        let renewAfter = str11(d?.renew_after);
        return {
          ok: !0,
          value: {
            keyId,
            expiresAt: new Date(Date.parse(expiresAt)).toISOString(),
            renewAfter: renewAfter && !Number.isNaN(Date.parse(renewAfter)) ? new Date(Date.parse(renewAfter)).toISOString() : null
          }
        };
      }
      /** `bearer` is the workbench key itself (works after the desktop session is gone) or the access token. */
      async revoke(bearer, keyId, reason) {
        let r = await this.request("POST", WORKBENCH_KEY_API.revoke, bearer, { key_id: keyId, reason });
        if (!r) return { ok: !1, error: { code: "NETWORK_ERROR", status: null, reason: "network" } };
        if (r.status >= 200 && r.status < 300 || r.status === 404 || r.status === 410) return { ok: !0, value: null };
        let why = reasonOf(r.body);
        return { ok: !1, error: { code: errorCodeFor(r.status, why), status: r.status, reason: why } };
      }
    }, BLOCK_STATUS_REASON = { revoked: "workbench_key_revoked", signed_out: "workbench_disconnected" };
    // The key ran out by the local clock (sleep / long offline) without a gateway answer. Same notice as a
    // gateway 410 WORKBENCH_KEY_EXPIRED: the desktop sign-in is untouched, a new key is issued on next use.
    LOCAL_EXPIRY_ERROR = { code: "WORKBENCH_KEY_EXPIRED", status: null, reason: "local_clock" };
    FluxgateWorkbenchKeyManager = class {
      client;
      session;
      installId;
      now;
      renewMarginMs;
      tickMs;
      devToken;
      retryAfterErrorMs;
      grant = null;
      blocked = null;
      lastError = null;
      /**
       * Set when the key itself expired: the gateway said so (410 WORKBENCH_KEY_EXPIRED on renew or catalog
       * refresh) or the local clock passed its expiry (sleep / offline). The desktop sign-in is still valid, so status() reports `workbench_key_expired` (recovery
       * card: reconnect, no sign-in dialog) until a new key is issued. Unlike lastError it never delays
       * re-issuing a key.
       */
      keyExpired = null;
      issuing = null;
      renewing = null;
      refreshingCatalog = null;
      timer = null;
      listeners = /* @__PURE__ */ new Set();
      constructor(opts) {
        this.client = opts.client, this.session = opts.session, this.installId = opts.installId, this.now = opts.now ?? Date.now, this.renewMarginMs = opts.renewMarginMs ?? null, this.tickMs = opts.tickMs ?? 15e3, this.devToken = opts.devToken ?? (() => null), this.retryAfterErrorMs = opts.retryAfterErrorMs ?? 3e4;
      }
      onEvent(listener) {
        return this.listeners.add(listener), () => this.listeners.delete(listener);
      }
      emit(event) {
        for (let l2 of this.listeners)
          try {
            l2(event);
          } catch (err) {
            console.warn("[workbench-key] listener failed", err?.message);
          }
      }
      /** Metadata of the live key (no secret), for status and tests. */
      grantInfo() {
        let g = this.grant;
        return g ? {
          keyId: g.keyId,
          userId: g.userId,
          expiresAt: g.expiresAt,
          group: g.group,
          models: g.models,
          smallModelForNonClaude: g.smallModelForNonClaude,
          ...g.channels !== void 0 ? { channels: g.channels } : {},
          ...g.collabDefaults !== void 0 ? { collabDefaults: g.collabDefaults } : {},
          ...g.workbenchConfig !== void 0 ? { workbenchConfig: g.workbenchConfig } : {}
        } : null;
      }
      expired(g) {
        return Date.parse(g.expiresAt) <= this.now();
      }
      renewAt(g) {
        if (g.renewAfter) return Date.parse(g.renewAfter);
        let exp = Date.parse(g.expiresAt);
        if (this.renewMarginMs !== null) return exp - this.renewMarginMs;
        let start = Date.parse(g.issuedAt);
        return start + (exp - start) * 2 / 3;
      }
      startTimer() {
        this.timer || this.tickMs <= 0 || (this.timer = setInterval(() => {
          this.tick();
        }, this.tickMs), this.timer.unref?.());
      }
      stopTimer() {
        this.timer && clearInterval(this.timer), this.timer = null;
      }
      /** Forget the key (and revoke it with itself, best effort). */
      drop(reason) {
        let g = this.grant;
        return this.grant = null, this.stopTimer(), g && reason && this.client.revoke(g.key, g.keyId, reason).catch(() => {
        }), g;
      }
      /** Follow the desktop sign-in: sign-out or another user drops the key and lifts old blocks. */
      async syncAccount() {
        let acct;
        try {
          acct = await this.session.account();
        } catch {
          acct = null;
        }
        let holder = this.grant?.userId ?? null;
        return holder !== null && (!acct || acct.id !== holder) && (this.drop(acct ? "account_changed" : "sign_out"), this.emit({ type: acct ? "account_changed" : "signed_out", userId: holder })), this.blocked && (!acct || acct.id !== this.blocked.userId) && (this.blocked = null), this.lastError && (!acct || acct.id !== this.lastError.userId) && (this.lastError = null), this.keyExpired && (!acct || acct.id !== this.keyExpired.userId) && (this.keyExpired = null), acct;
      }
      issue(acct) {
        return this.issuing ? this.issuing : (this.issuing = (async () => {
          let accessToken = await this.session.accessToken().catch(() => null);
          if (!accessToken) {
            // No access token. The desktop refresh only ends the sign-in on a 401 / ended session (it then
            // clears the account); offline, timeout or a 5xx leave the account signed in. Only the former
            // is "not signed in"; the latter is a temporary failure and must not ask the user to sign in.
            let still = await this.session.account().catch(() => null);
            return this.lastError = still && still.id === acct.id ? { error: { code: "NETWORK_ERROR", status: null, reason: "access_token_unavailable" }, at: this.now(), userId: acct.id } : { error: { code: "AUTH_REQUIRED", status: null, reason: "not_signed_in" }, at: this.now(), userId: acct.id }, null;
          }
          let r;
          try {
            r = await this.client.issue(accessToken, { installId: this.installId() });
          } catch (err) {
            let code = err?.code ?? "INTERNAL";
            return this.lastError = { error: { code, status: null, reason: "endpoint_refused" }, at: this.now(), userId: acct.id }, null;
          }
          if (!r.ok)
            return this.lastError = { error: r.error, at: this.now(), userId: acct.id }, null;
          let g = r.value, current = await this.session.account().catch(() => null);
          return g.userId !== acct.id || !current || current.id !== acct.id ? (this.client.revoke(g.key, g.keyId, g.userId !== acct.id ? "invalid_grant" : "account_changed").catch(() => {
          }), this.lastError = { error: { code: "FORBIDDEN", status: null, reason: "grant_user_mismatch" }, at: this.now(), userId: acct.id }, null) : (this.grant = g, this.lastError = null, this.keyExpired = null, this.startTimer(), this.emit({ type: "issued", userId: g.userId }), g);
        })().finally(() => {
          this.issuing = null;
        }), this.issuing);
      }
      /** The gateway reported the key expired: forget it, keep the sign-in, remember why for status(). */
      markKeyExpired(g, error) {
        this.drop(null), this.keyExpired = { error: { ...error, code: "WORKBENCH_KEY_EXPIRED" }, at: this.now(), userId: g.userId }, this.emit({ type: "expired", userId: g.userId });
      }
      toToken(g) {
        return { token: g.key, expiresAt: g.expiresAt, smallModelForNonClaude: g.smallModelForNonClaude };
      }
      /** Current key for starting an engine; issues one when signed in and not blocked. */
      async getToken() {
        let dev = this.devToken();
        if (dev) return { token: dev, expiresAt: null };
        let acct = await this.syncAccount();
        if (!acct || this.blocked?.userId === acct.id) return null;
        if (this.grant && !this.expired(this.grant) && (this.now() >= this.renewAt(this.grant) && await this.renewIfDue(), this.grant && !this.expired(this.grant)))
          return this.toToken(this.grant);
        if (this.grant && this.expired(this.grant) && this.markKeyExpired(this.grant, LOCAL_EXPIRY_ERROR), this.blocked?.userId === acct.id) return null;
        let g = await this.issue(acct);
        return g ? this.toToken(g) : null;
      }
      /** Refresh catalog fields from `GET /v1/models` using the active workbench key; keeps cached list on failure. */
      async refreshCatalog() {
        if (this.refreshingCatalog) return this.refreshingCatalog;
        let g = this.grant;
        return !g || this.expired(g) ? null : (this.refreshingCatalog = (async () => {
          let r = await this.client.fetchModels(g.key).catch(() => null);
          return this.grant !== g ? this.grant : r ? r.ok ? (this.grant = {
            ...g,
            models: r.value.models,
            smallModelForNonClaude: r.value.smallModelForNonClaude ?? g.smallModelForNonClaude,
            channels: r.value.channels,
            collabDefaults: r.value.collabDefaults,
            workbenchConfig: r.value.workbenchConfig
          }, this.grant) : r.error.reason === "WORKBENCH_KEY_REVOKED" ? (this.drop(null), this.blocked = { userId: g.userId, reason: "revoked" }, this.emit({ type: "revoked", userId: g.userId }), null) : r.error.reason === "WORKBENCH_KEY_EXPIRED" ? (this.markKeyExpired(g, r.error), null) : (console.warn("[workbench-key] catalog refresh failed; keeping cached model list", r.error.code, r.error.reason ?? "unknown"), this.grant) : (console.warn("[workbench-key] catalog refresh failed; keeping cached model list"), this.grant);
        })().finally(() => {
          this.refreshingCatalog = null;
        }), this.refreshingCatalog);
      }
      /** Ensure a workbench key grant is ready (single-flight via issue(); force refreshes via GET /v1/models). */
      async ensureGrantReady(force = !1) {
        if (this.devToken()) return this.grant;
        let acct = await this.syncAccount();
        if (!acct) return null;
        if (this.blocked?.userId === acct.id) {
          if (!force) return null;
          this.blocked = null;
        }
        if (this.grant && !this.expired(this.grant)) {
          if (!force) return this.grant;
          let refreshed = await this.refreshCatalog();
          if (refreshed) return refreshed;
          if (this.blocked?.userId === acct.id) return null;
        }
        if (this.grant && this.expired(this.grant) && this.markKeyExpired(this.grant, LOCAL_EXPIRY_ERROR), force) this.lastError = null;
        else if (this.lastError && this.now() - this.lastError.at < this.retryAfterErrorMs) return null;
        return this.issue(acct);
      }
      /** Status for Settings (no secret). Signed in without a key kicks off issuance in the background. */
      async status() {
        if (this.devToken()) return { ready: !0, reason: null, identity: "dev-gateway", expiresAt: null };
        let acct = await this.syncAccount();
        if (!acct) return { ready: !1, reason: "not_signed_in", identity: null, expiresAt: null };
        let identity2 = acct.emailMasked;
        return this.blocked?.userId === acct.id ? { ready: !1, reason: BLOCK_STATUS_REASON[this.blocked.reason], identity: identity2, expiresAt: null } : this.grant && !this.expired(this.grant) ? { ready: !0, reason: null, identity: identity2, expiresAt: this.grant.expiresAt } : this.lastError && this.now() - this.lastError.at < this.retryAfterErrorMs ? { ready: !1, reason: this.keyExpired?.userId === acct.id && this.lastError.error.code === "NETWORK_ERROR" ? "workbench_key_expired_offline" : statusReasonFor(this.lastError.error), identity: identity2, expiresAt: null } : this.keyExpired?.userId === acct.id ? (this.issue(acct), { ready: !1, reason: statusReasonFor(this.keyExpired.error), identity: identity2, expiresAt: null }) : (this.issue(acct), { ready: !1, reason: "workbench_key_pending", identity: identity2, expiresAt: null });
      }
      /** Explicit "connect" (Settings / recovery card): lifts a block and issues a key now. */
      async connect() {
        let acct = await this.syncAccount();
        return acct && (this.blocked = null, this.lastError = null, (!this.grant || this.expired(this.grant)) && await this.issue(acct)), this.status();
      }
      /** Sign the workbench out of the Fluxgate channel: revoke the key; stays off until connect(). */
      async signOut() {
        let acct = await this.syncAccount(), g = this.grant;
        if (this.grant = null, this.stopTimer(), acct && (this.blocked = { userId: acct.id, reason: "signed_out" }), g) {
          let r = await this.client.revoke(g.key, g.keyId, "sign_out").catch(() => null);
          if (!r || !r.ok) {
            let at2 = await this.session.accessToken().catch(() => null);
            at2 && await this.client.revoke(at2, g.keyId, "sign_out").catch(() => null);
          }
          this.emit({ type: "signed_out", userId: g.userId });
        }
      }
      /** Renew when due. Revocation found here blocks the key until the user reconnects. */
      async renewIfDue(force = !1) {
        if (this.renewing) return this.renewing;
        let g = this.grant;
        if (g && !(!force && this.now() < this.renewAt(g)))
          return this.renewing = (async () => {
            if (this.expired(g)) {
              this.grant === g && this.markKeyExpired(g, LOCAL_EXPIRY_ERROR);
              return;
            }
            let accessToken = await this.session.accessToken().catch(() => null);
            if (!accessToken) return;
            let r = await this.client.renew(accessToken, g.keyId).catch(() => null);
            if (!(this.grant !== g || !r)) {
              if (r.ok) {
                g.expiresAt = r.value.expiresAt, g.renewAfter = r.value.renewAfter, g.issuedAt = new Date(this.now()).toISOString(), this.emit({ type: "renewed", userId: g.userId });
                return;
              }
              r.error.reason === "WORKBENCH_KEY_REVOKED" ? (this.drop(null), this.blocked = { userId: g.userId, reason: "revoked" }, this.emit({ type: "revoked", userId: g.userId })) : r.error.reason === "WORKBENCH_KEY_EXPIRED" && this.markKeyExpired(g, r.error);
            }
          })().finally(() => {
            this.renewing = null;
          }), this.renewing;
      }
      /**
       * After the engine reported an authentication failure on the Fluxgate channel: ask the gateway
       * whether the key was revoked. Returns true when it was (key dropped, re-sign-in required).
       */
      async checkRevocation() {
        return this.grant ? (await this.renewIfDue(!0), this.blocked?.reason === "revoked") : this.blocked?.reason === "revoked";
      }
      /**
       * QA r3 D7: the model gateway answered 401 for the workbench key `token`. Forget that key locally
       * and issue a fresh workbench key with the desktop session (whose access token refreshes on its
       * own). Only the temporary workbench key is replaced; the user's platform key is never touched.
       * Concurrent callers share one issue(); a key that was already replaced is reused. Returns true
       * when a different, live key is ready.
       * Security follow-up item 5: the dropped key is revoked in the background, best effort
       * (revokeRejected); that never delays or fails the replacement.
       */
      async replaceRejectedKey(token) {
        if (this.devToken()) return !1;
        let acct = await this.syncAccount();
        if (!acct || this.blocked?.userId === acct.id) return !1;
        if (this.grant && this.grant.key !== token && !this.expired(this.grant)) return !0;
        if (this.grant && this.grant.key === token) {
          let dropped = this.drop(null);
          this.lastRevoke = this.revokeRejected(dropped);
        }
        this.lastError = null;
        let g = await this.issue(acct);
        return !!g && g.key !== token;
      }
      /**
       * Revoke a workbench key the gateway refused, best effort: with the key itself first (if the
       * gateway still accepts it for revocation), else with the desktop access token, like signOut().
       * Every failure is swallowed; the log line carries only the outcome, never the key or its id.
       */
      async revokeRejected(g) {
        if (!g) return !1;
        try {
          let r = await this.client.revoke(g.key, g.keyId, "invalid_grant").catch(() => null);
          if (!r?.ok) {
            let at2 = await this.session.accessToken().catch(() => null);
            r = at2 ? await this.client.revoke(at2, g.keyId, "invalid_grant").catch(() => null) : null;
          }
          return r?.ok || console.warn("[workbench-key] revoking the rejected workbench key failed (ignored)"), !!r?.ok;
        } catch {
          return !1;
        }
      }
      /** Background tick: sign-out / account change, renewal. */
      async tick() {
        await this.syncAccount(), await this.renewIfDue();
      }
      dispose() {
        this.stopTimer(), this.listeners.clear();
      }
    };

export { BLOCK_STATUS_REASON, FluxgateWorkbenchKeyClient, LOCAL_EXPIRY_ERROR, FluxgateWorkbenchKeyManager, WORKBENCH_KEY_API, WORKBENCH_KEY_CLIENT, WORKBENCH_KEY_MAX_TTL_MS, WORKBENCH_KEY_REQUESTED_TTL_S, createFluxgateWorkbenchKeyManager, errorCodeFor, parseCatalogModels, parseCatalogSnapshot, parseWorkbenchGrant, reasonOf, statusReasonFor, str11, workbenchGatewayBase, workbenchInstallId };
