// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../../utils/provider-lock";
import { AUTH_ENDPOINTS } from "../contracts/auth";
import { nowIso } from "../contracts/common";
import { MACHINE_OWNER } from "./schema";
import { WorkbenchError } from "../errors";

function normalizeAnthropicKey(raw2) {
  if (typeof raw2 != "string") throw new WorkbenchError("INVALID_COMMAND", "key must be a string", { hint: "key_format" });
  let key = raw2.trim();
  if (/^sk-ant-oat/i.test(key))
    throw new WorkbenchError("INVALID_COMMAND", "subscription sign-in tokens are not accepted; use official sign-in", { hint: "oauth_token_not_accepted" });
  if (!KEY_RE.test(key)) throw new WorkbenchError("INVALID_COMMAND", "not an Anthropic API key", { hint: "key_format" });
  return key;
}
function maskAnthropicKey(key) {
  return `sk-ant-\u2026${key.slice(-4)}`;
}
function isLoopbackOrigin(raw2) {
  try {
    let u2 = new URL(raw2);
    return (u2.protocol === "http:" || u2.protocol === "https:") && ["127.0.0.1", "localhost", "[::1]"].includes(u2.hostname);
  } catch {
    return !1;
  }
}
let ANTHROPIC_KEY_KIND, ANTHROPIC_API_ORIGIN, ANTHROPIC_API_VERSION, KEY_RE, HttpAnthropicKeyVerifier, EncryptedAnthropicKeyStore;





    ANTHROPIC_KEY_KIND = "anthropic_api_key", ANTHROPIC_API_ORIGIN = AUTH_ENDPOINTS.anthropic_key, ANTHROPIC_API_VERSION = "2023-06-01", KEY_RE = /^sk-ant-[A-Za-z0-9_-]{8,400}$/;
    HttpAnthropicKeyVerifier = class {
      origin;
      fetchImpl;
      timeoutMs;
      constructor(opts = {}) {
        let packaged = opts.packaged ?? isPackagedRelease();
        if (opts.testOrigin !== void 0) {
          if (packaged || !isLoopbackOrigin(opts.testOrigin)) throw new WorkbenchError("FORBIDDEN", "key verification endpoint not allowed");
          this.origin = new URL(opts.testOrigin).origin;
        } else
          this.origin = ANTHROPIC_API_ORIGIN;
        this.fetchImpl = opts.fetch ?? fetch, this.timeoutMs = opts.timeoutMs ?? 15e3;
      }
      async verify(key) {
        let res;
        try {
          res = await this.fetchImpl(`${this.origin}/v1/models?limit=1`, {
            method: "GET",
            headers: { "x-api-key": key, "anthropic-version": ANTHROPIC_API_VERSION, accept: "application/json" },
            signal: AbortSignal.timeout(this.timeoutMs),
            redirect: "error"
          });
        } catch {
          return { ok: !1, code: "NETWORK_ERROR", status: null, hint: "official_network" };
        }
        return await res.body?.cancel().catch(() => {
        }), res.ok || res.status === 429 ? { ok: !0, status: res.status } : res.status === 401 ? { ok: !1, code: "AUTH_INVALID", status: 401, hint: "key_rejected" } : res.status === 403 ? { ok: !1, code: "AUTH_INVALID", status: 403, hint: "key_forbidden" } : { ok: !1, code: "UPSTREAM_ERROR", status: res.status, hint: null };
      }
    }, EncryptedAnthropicKeyStore = class {
      store;
      verifier;
      constructor(store2, verifier = new HttpAnthropicKeyVerifier()) {
        this.store = store2, this.verifier = verifier;
      }
      async get() {
        return this.store.getSecret(MACHINE_OWNER, ANTHROPIC_KEY_KIND);
      }
      status() {
        let meta3 = this.store.secretMeta(MACHINE_OWNER, ANTHROPIC_KEY_KIND);
        return { saved: !!meta3, label: meta3?.label ?? null, verifiedAt: meta3?.verifiedAt ?? null, storeAvailable: this.store.canSeal() };
      }
      /** Verify against the fixed official endpoint, then seal. Returns the masked status. */
      async save(raw2, opts = {}) {
        let key = normalizeAnthropicKey(raw2);
        if (!this.store.canSeal()) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "secret store unavailable", { hint: "secret_store_unavailable" });
        let check3 = await this.verifier.verify(key);
        if (!check3.ok) {
          if (check3.code === "AUTH_INVALID")
            throw new WorkbenchError("AUTH_INVALID", "Anthropic rejected this key", { hint: check3.hint, detail: check3.status ? `HTTP ${check3.status}` : null });
          if (!opts.allowUnverified)
            throw new WorkbenchError(check3.code, "could not verify the key with api.anthropic.com", { hint: check3.hint, detail: check3.status ? `HTTP ${check3.status}` : null });
        }
        return this.store.setSecret(MACHINE_OWNER, ANTHROPIC_KEY_KIND, key, { label: maskAnthropicKey(key), verifiedAt: check3.ok ? nowIso() : null }), this.status();
      }
      clear() {
        return this.store.deleteSecret(MACHINE_OWNER, ANTHROPIC_KEY_KIND);
      }
    };

export { ANTHROPIC_API_ORIGIN, ANTHROPIC_API_VERSION, ANTHROPIC_KEY_KIND, EncryptedAnthropicKeyStore, HttpAnthropicKeyVerifier, KEY_RE, isLoopbackOrigin, maskAnthropicKey, normalizeAnthropicKey };
