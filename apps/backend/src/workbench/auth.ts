// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DATA_ROOT } from "../utils/paths";
import { isPackagedRelease } from "../utils/provider-lock";
import { ACTIVE_TOKEN_PURPOSES, AUTH_ENDPOINTS, AUTH_MODES, TOKEN_AUDIENCES } from "./contracts/auth";
import { acknowledgeDataHandling, dataHandlingNotice } from "./credentials/data-handling";
import { MODE_ENDPOINT_LABEL, buildAuthRecovery } from "./credentials/recovery";
import { WorkbenchError } from "./errors";

import fs18 from "node:fs";
import path21 from "node:path";
import { createHash as createHash11 } from "node:crypto";
function accountDirName(accountId) {
  let safe2 = accountId.replace(/[^A-Za-z0-9_.-]/g, "_");
  return safe2.length <= 80 ? safe2 : `${safe2.slice(0, 40)}_${createHash11("sha256").update(accountId).digest("hex").slice(0, 16)}`;
}
function engineConfigDir(root2, accountId, mode) {
  return path21.join(root2, "workbench", "engine", accountDirName(accountId), mode, "claude-config");
}
/**
 * Error code for "no Fluxgate workbench key" by the key status reason. Only a missing or invalid
 * Fluxgate sign-in (and a channel the user disconnected / a revoked key) asks to sign in
 * (AUTH_REQUIRED); a signed-in user whose key expired, or whose new key could not be fetched
 * (offline, gateway error, rate limit, balance), gets the matching non-login code so the chat card
 * does not say "no account is signed in".
 */
function fluxgateKeyErrorCode(reason) {
  return (Object.hasOwn(FLUXGATE_KEY_REASON_CODES, reason) ? FLUXGATE_KEY_REASON_CODES[reason] : null) ?? (reason.startsWith("gateway_") ? "GATEWAY_FORBIDDEN" : "AUTH_REQUIRED");
}
function devFluxgateOverride(env2 = process.env) {
  if (isPackagedRelease()) return null;
  let baseUrl = env2.FLUXGATE_WORKBENCH_DEV_GATEWAY?.trim();
  if (!baseUrl) return null;
  try {
    let u2 = new URL(baseUrl);
    if (!["127.0.0.1", "localhost", "[::1]"].includes(u2.hostname)) return null;
  } catch {
    return null;
  }
  return { baseUrl, token: env2.FLUXGATE_WORKBENCH_DEV_TOKEN?.trim() || "fluxgate-workbench-dev-token" };
}
function isManagedKeyStore(store2) {
  let s = store2;
  return typeof s.status == "function" && typeof s.save == "function" && typeof s.clear == "function";
}
function copyEngineTranscript(fromConfigDir, toConfigDir, engineSessionId) {
  if (!/^[0-9a-f-]{36}$/i.test(engineSessionId)) throw new WorkbenchError("INVALID_COMMAND", "bad engine session id");
  if (path21.resolve(fromConfigDir) === path21.resolve(toConfigDir)) return 0;
  let projects = path21.join(fromConfigDir, "projects");
  if (!fs18.existsSync(projects)) return 0;
  let copied = 0;
  for (let entry2 of fs18.readdirSync(projects, { withFileTypes: !0 })) {
    if (!entry2.isDirectory()) continue;
    let srcDir = path21.join(projects, entry2.name), dstDir = path21.join(toConfigDir, "projects", entry2.name), file4 = path21.join(srcDir, `${engineSessionId}.jsonl`);
    fs18.existsSync(file4) && (fs18.mkdirSync(dstDir, { recursive: !0 }), fs18.copyFileSync(file4, path21.join(dstDir, `${engineSessionId}.jsonl`)), copied++);
    let sub = path21.join(srcDir, engineSessionId);
    fs18.existsSync(sub) && fs18.statSync(sub).isDirectory() && (fs18.cpSync(sub, path21.join(dstDir, engineSessionId), { recursive: !0, force: !0 }), copied += countFiles(sub));
  }
  return copied;
}
function relocateEngineTranscript(configDir, toCwd, engineSessionId) {
  if (!/^[0-9a-f-]{36}$/i.test(engineSessionId)) throw new WorkbenchError("INVALID_COMMAND", "bad engine session id");
  let projects = path21.join(configDir, "projects");
  if (!fs18.existsSync(projects)) return 0;
  let targetKey2 = path21.resolve(toCwd).replace(/[^a-zA-Z0-9]/g, "-"), dstDir = path21.join(projects, targetKey2), copied = 0;
  for (let entry2 of fs18.readdirSync(projects, { withFileTypes: !0 })) {
    if (!entry2.isDirectory() || entry2.isSymbolicLink() || entry2.name === targetKey2) continue;
    let srcDir = path21.join(projects, entry2.name), file4 = path21.join(srcDir, `${engineSessionId}.jsonl`);
    fs18.existsSync(file4) && (fs18.mkdirSync(dstDir, { recursive: !0 }), fs18.copyFileSync(file4, path21.join(dstDir, `${engineSessionId}.jsonl`)), copied++);
    let sub = path21.join(srcDir, engineSessionId);
    fs18.existsSync(sub) && !fs18.lstatSync(sub).isSymbolicLink() && fs18.statSync(sub).isDirectory() && (fs18.mkdirSync(dstDir, { recursive: !0 }), fs18.cpSync(sub, path21.join(dstDir, engineSessionId), { recursive: !0, force: !0 }), copied += countFiles(sub));
  }
  return copied;
}
function countFiles(dir) {
  let n = 0;
  for (let e10 of fs18.readdirSync(dir, { withFileTypes: !0 })) n += e10.isDirectory() ? countFiles(path21.join(dir, e10.name)) : 1;
  return n;
}
function isAuthMode(value) {
  return typeof value == "string" && AUTH_MODES.includes(value);
}
function acceptTokenFor(entry2, token, now5 = Date.now()) {
  return ACTIVE_TOKEN_PURPOSES.includes(entry2) ? token.purpose !== entry2 ? { ok: !1, reason: "wrong_purpose" } : token.audience !== TOKEN_AUDIENCES[entry2] ? { ok: !1, reason: "wrong_audience" } : token.revoked ? { ok: !1, reason: "revoked" } : token.expiresAt && Date.parse(token.expiresAt) <= now5 ? { ok: !1, reason: "expired" } : { ok: !0 } : { ok: !1, reason: "entry_not_active" };
}
let PendingFluxgateTokenSource, EmptyAnthropicKeyStore, FileOfficialLoginProbe, DefaultAuthResolver, WorkbenchAuthManager, FLUXGATE_KEY_REASON_CODES, AUTH_RECOVERY_CODES;






    PendingFluxgateTokenSource = class {
      async getToken() {
        let dev = devFluxgateOverride();
        return dev ? { token: dev.token, expiresAt: null } : null;
      }
      async status() {
        return devFluxgateOverride() ? { ready: !0, reason: null, identity: "dev-gateway", expiresAt: null } : { ready: !1, reason: "workbench_key_missing", identity: null, expiresAt: null };
      }
    }, EmptyAnthropicKeyStore = class {
      async get() {
        return null;
      }
    }, FileOfficialLoginProbe = class {
      async isLoggedIn(configDir) {
        return fs18.existsSync(path21.join(configDir, ".credentials.json"));
      }
    };
    DefaultAuthResolver = class {
      dataRoot;
      fluxgate;
      anthropicKey;
      official;
      defaultSmallModel;
      fluxgateEndpoint;
      constructor(opts = {}) {
        this.dataRoot = opts.dataRoot ?? DATA_ROOT, this.fluxgate = opts.fluxgate ?? new PendingFluxgateTokenSource(), this.anthropicKey = opts.anthropicKey ?? new EmptyAnthropicKeyStore(), this.official = opts.official ?? new FileOfficialLoginProbe(), this.defaultSmallModel = opts.defaultNonClaudeSmallModel ?? null, this.fluxgateEndpoint = opts.fluxgateEndpoint ?? (() => devFluxgateOverride()?.baseUrl ?? AUTH_ENDPOINTS.fluxgate);
      }
      configDirFor(accountId, mode) {
        return engineConfigDir(this.dataRoot, accountId, mode);
      }
      async status(accountId) {
        let fluxgate = await this.fluxgate.status(), officialReady = await this.official.isLoggedIn(this.configDirFor(accountId, "official")), keyReady, keyIdentity;
        if (isManagedKeyStore(this.anthropicKey)) {
          let s = this.anthropicKey.status();
          keyReady = s.saved, keyIdentity = s.label;
        } else {
          let key = await this.anthropicKey.get();
          keyReady = !!key, keyIdentity = key ? `\u2026${key.slice(-4)}` : null;
        }
        return [
          { mode: "fluxgate", ...fluxgate },
          { mode: "official", ready: officialReady, reason: officialReady ? null : "official_login_required", identity: null, expiresAt: null },
          { mode: "anthropic_key", ready: keyReady, reason: keyReady ? null : "key_missing", identity: keyIdentity, expiresAt: null }
        ];
      }
      async resolve(mode, opts) {
        let configDir = this.configDirFor(opts.accountId, mode);
        if (fs18.mkdirSync(configDir, { recursive: !0 }), mode === "fluxgate") {
          let token = await this.fluxgate.getToken();
          if (!token) {
            let st2 = await this.fluxgate.status().catch(() => null), hint = st2?.reason ?? "workbench_key_missing";
            throw new WorkbenchError(fluxgateKeyErrorCode(hint), "fluxgate workbench key unavailable", { hint });
          }
          let nonClaude = !!opts.model && !/^claude/i.test(opts.model ?? "");
          return {
            mode,
            configDir,
            baseUrl: this.fluxgateEndpoint(),
            credential: { kind: "bearer", token: token.token },
            smallModel: nonClaude ? token.smallModelForNonClaude ?? this.defaultSmallModel : null
          };
        }
        if (mode === "anthropic_key") {
          let key = await this.anthropicKey.get();
          if (!key) throw new WorkbenchError("AUTH_REQUIRED", "anthropic api key not set", { hint: "key_missing" });
          return { mode, configDir, baseUrl: null, credential: { kind: "api_key", key }, smallModel: null };
        }
        if (!await this.official.isLoggedIn(configDir))
          throw new WorkbenchError("AUTH_REQUIRED", "official login required", { hint: "official_login_required" });
        return { mode, configDir, baseUrl: null, credential: { kind: "none" }, smallModel: null };
      }
    };
    WorkbenchAuthManager = class extends DefaultAuthResolver {
      fluxgateKeys;
      officialLogin;
      credentials;
      network;
      listeners = /* @__PURE__ */ new Set();
      unsubscribe;
      constructor(opts = {}) {
        super({
          ...opts,
          fluxgate: opts.fluxgate ?? opts.fluxgateKeys ?? void 0,
          official: opts.official ?? opts.officialLogin ?? void 0
        }), this.fluxgateKeys = opts.fluxgateKeys ?? null, this.officialLogin = opts.officialLogin ?? null, this.credentials = opts.credentials ?? null, this.network = opts.network ?? null, this.unsubscribe = this.fluxgateKeys?.onEvent((event) => {
          let reason = { revoked: "revoked", expired: "expired", signed_out: "signed_out", account_changed: "account_changed" }[event.type];
          !reason || event.userId === null || this.emitClosed({ accountId: `fluxgate:${event.userId}`, mode: "fluxgate", reason });
        }) ?? null;
      }
      /** Listener that stops engines of a closed channel (wired to the session service by INTEG). */
      onChannelClosed(listener) {
        return this.listeners.add(listener), () => this.listeners.delete(listener);
      }
      async emitClosed(event) {
        await Promise.allSettled([...this.listeners].map(async (l2) => l2(event)));
      }
      async overview(accountId, currentMode) {
        let modes = (await this.status(accountId)).map((s) => ({
          ...s,
          endpoint: MODE_ENDPOINT_LABEL[s.mode],
          needsOverseasNetwork: s.mode !== "fluxgate",
          configDir: this.configDirFor(accountId, s.mode)
        })), official = this.officialLogin ? await this.officialLogin.status(this.configDirFor(accountId, "official")) : null;
        if (official) {
          let m = modes.find((x2) => x2.mode === "official");
          m.identity = official.identity, m.expiresAt = official.loginExpiresAt, !official.loggedIn && official.error && (m.reason = official.error);
        }
        let notice = this.dataHandling(currentMode);
        return {
          currentMode,
          modes,
          notice: { version: notice.version, acknowledged: notice.acknowledged },
          anthropicKey: isManagedKeyStore(this.anthropicKey) ? this.anthropicKey.status() : null,
          official
        };
      }
      /**
       * Sign out of one channel only (UI-SPEC §2.19). Engines still holding this channel's
       * credential are stopped first, so the old channel sends no further request:
       *   fluxgate: revoke the workbench key (the desktop Fluxgate sign-in stays; that is the app menu);
       *   anthropic_key: delete the sealed key;
       *   official: `claude auth logout` in this account's official config dir.
       */
      async logout(accountId, mode) {
        let result2 = { ok: !0, hint: null };
        return mode === "fluxgate" ? this.fluxgateKeys && await this.fluxgateKeys.signOut() : mode === "anthropic_key" ? isManagedKeyStore(this.anthropicKey) && this.anthropicKey.clear() : result2 = this.officialLogin ? await this.officialLogin.logout(this.configDirFor(accountId, "official")) : { ok: !1, hint: "official_unavailable" }, await this.emitClosed({ accountId: mode === "anthropic_key" ? null : accountId, mode, reason: "logout" }), result2;
      }
      /** Explicit reconnect of the Fluxgate channel (new workbench key after revoke / disconnect). */
      async connectTrans() {
        return this.fluxgateKeys ? this.fluxgateKeys.connect() : this.fluxgate.status();
      }
      async saveAnthropicKey(raw2, opts = {}) {
        if (!isManagedKeyStore(this.anthropicKey)) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "key store not available", { hint: "secret_store_unavailable" });
        let replacing = this.anthropicKey.status().saved, status2 = await this.anthropicKey.save(raw2, opts);
        return replacing && await this.emitClosed({ accountId: null, mode: "anthropic_key", reason: "logout" }), status2;
      }
      startOfficialLogin(accountId, method = "claudeai") {
        if (!this.officialLogin) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "official sign-in not available", { hint: "official_unavailable" });
        let dir = this.configDirFor(accountId, "official");
        return fs18.mkdirSync(dir, { recursive: !0 }), this.officialLogin.startLogin(dir, method);
      }
      /** Sign-in state, only for logins of this account's official config dir. */
      officialLoginState(accountId, loginId) {
        let s = this.officialLogin?.loginState(loginId) ?? null;
        return s && s.configDir === this.configDirFor(accountId, "official") ? s : null;
      }
      cancelOfficialLogin(accountId, loginId) {
        return this.officialLoginState(accountId, loginId) ? this.officialLogin.cancelLogin(loginId) : null;
      }
      dataHandling(mode) {
        return dataHandlingNotice(mode, this.credentials);
      }
      acknowledgeDataHandling(mode, version4) {
        if (!this.credentials) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "state store not available");
        if (!acknowledgeDataHandling(this.credentials, mode, version4)) throw new WorkbenchError("INVALID_COMMAND", "notice version is outdated", { hint: "notice_outdated" });
        return this.dataHandling(mode);
      }
      /**
       * Data for the authentication-failure card (ERR-02). On the Fluxgate channel an AUTH_INVALID also
       * asks the gateway whether the key was revoked, so the card offers the right action.
       */
      async recovery(accountId, input2) {
        input2.mode === "fluxgate" && input2.code === "AUTH_INVALID" && this.fluxgateKeys && await this.fluxgateKeys.checkRevocation().catch(() => !1);
        let status2 = (await this.status(accountId)).find((s) => s.mode === input2.mode);
        return buildAuthRecovery(input2, status2);
      }
      async diagnose(mode) {
        if (!this.network) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "network check not available");
        return this.network.check(mode);
      }
      /** Close every engine of the given modes for an account (mode switch with confirmation). */
      async closeChannels(accountId, modes, reason) {
        for (let mode of modes) await this.emitClosed({ accountId, mode, reason });
      }
      dispose() {
        this.unsubscribe?.(), this.fluxgateKeys?.dispose?.(), this.officialLogin?.dispose?.(), this.listeners.clear();
      }
    }, FLUXGATE_KEY_REASON_CODES = {
      network_error: "NETWORK_ERROR",
      workbench_key_expired_offline: "NETWORK_ERROR",
      workbench_key_expired: "UPSTREAM_ERROR",
      workbench_key_unavailable: "UPSTREAM_ERROR",
      rate_limited: "RATE_LIMITED",
      insufficient_balance: "INSUFFICIENT_BALANCE"
    }, AUTH_RECOVERY_CODES = [
      "AUTH_REQUIRED",
      "AUTH_INVALID",
      "GATEWAY_FORBIDDEN",
      "INSUFFICIENT_BALANCE",
      "NETWORK_ERROR",
      "FORBIDDEN"
    ];

export { AUTH_RECOVERY_CODES, DefaultAuthResolver, FLUXGATE_KEY_REASON_CODES, EmptyAnthropicKeyStore, FileOfficialLoginProbe, PendingFluxgateTokenSource, WorkbenchAuthManager, acceptTokenFor, accountDirName, copyEngineTranscript, countFiles, devFluxgateOverride, engineConfigDir, fluxgateKeyErrorCode, isAuthMode, isManagedKeyStore, relocateEngineTranscript };
