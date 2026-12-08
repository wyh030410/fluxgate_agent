// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { MCP_NAME_RE, MCP_SCOPES, MCP_TRANSPORTS, isReservedMcpName } from "../../contracts/mcp";
import { FLUXGATE_SITE_HOST } from "../../contracts/site-urls";

function looksSecret(key) {
  return SECRET_KEY_RE2.test(key);
}
function hostMatches(host, suffix) {
  return host === suffix || host.endsWith(`.${suffix}`);
}
function isLoopbackHost3(hostname3) {
  let h = hostname3.replace(/^\[|\]$/g, "").toLowerCase();
  return h === "localhost" || h === "::1" || /^127(?:\.\d{1,3}){3}$/.test(h);
}
function checkMcpUrl(raw2) {
  if (typeof raw2 != "string" || !raw2.trim()) return "required";
  if (raw2.length > MCP_LIMITS.urlChars) return "too_long";
  if (/[\s\u0000-\u001f]/.test(raw2.trim())) return "invalid";
  let u2;
  try {
    u2 = new URL(raw2.trim());
  } catch {
    return "invalid";
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:") return "unsupported_protocol";
  if (u2.username || u2.password) return "credentials_in_url";
  let host = u2.hostname.toLowerCase();
  return host ? hostMatches(host, "claude.ai") || hostMatches(host, "claude.com") || hostMatches(host, "anthropic.com") && host !== "anthropic.com" && host !== "api.anthropic.com" ? "cloud_connector" : MODEL_HOST_SUFFIXES.some((s) => hostMatches(host, s)) ? "model_endpoint" : MODEL_API_PATH_RE.test(u2.pathname) ? "model_api_path" : u2.protocol === "http:" && !isLoopbackHost3(host) ? "https_required" : null : "invalid";
}
function normalizePairs(kind, raw2, errors, storedSecretKeys) {
  let out2 = { pairs: [], secretValues: /* @__PURE__ */ new Map(), keep: /* @__PURE__ */ new Set() };
  if (raw2 == null) return out2;
  if (!Array.isArray(raw2))
    return errors.push({ field: kind, reason: "invalid" }), out2;
  if (raw2.length > MCP_LIMITS.pairs)
    return errors.push({ field: kind, reason: "too_many" }), out2;
  let seen = /* @__PURE__ */ new Set();
  return raw2.forEach((item, i) => {
    let p = item;
    if (!p || typeof p != "object" || typeof p.key != "string") {
      errors.push({ field: `${kind}[${i}]`, reason: "invalid" });
      return;
    }
    let key = p.key.trim(), keyOk = kind === "env" ? ENV_KEY_RE.test(key) : HEADER_KEY_RE.test(key);
    if (!key) {
      errors.push({ field: `${kind}[${i}].key`, reason: "required" });
      return;
    }
    if (!keyOk || key.length > MCP_LIMITS.keyChars) {
      errors.push({ field: `${kind}[${i}].key`, reason: "invalid" });
      return;
    }
    let norm3 = kind === "env" ? process.platform === "win32" ? key.toUpperCase() : key : key.toLowerCase();
    if (seen.has(norm3)) {
      errors.push({ field: `${kind}.${key}`, reason: "duplicate" });
      return;
    }
    if (seen.add(norm3), kind === "env" && MCP_RESERVED_ENV_RE.test(key)) {
      errors.push({ field: `${kind}.${key}`, reason: "reserved" });
      return;
    }
    if (kind === "headers" && RESERVED_HEADERS.has(key.toLowerCase())) {
      errors.push({ field: `${kind}.${key}`, reason: "reserved" });
      return;
    }
    let secret = typeof p.secret == "boolean" ? p.secret : looksSecret(key);
    if (p.keep === !0) {
      if (!secret || !storedSecretKeys.has(key)) {
        errors.push({ field: `${kind}.${key}`, reason: "no_stored_value" });
        return;
      }
      out2.keep.add(key), out2.pairs.push({ key, value: null, secret: !0 });
      return;
    }
    if (typeof p.value != "string") {
      errors.push({ field: `${kind}.${key}`, reason: "required" });
      return;
    }
    if (p.value.length > MCP_LIMITS.valueChars) {
      errors.push({ field: `${kind}.${key}`, reason: "too_long" });
      return;
    }
    if (p.value.includes("\0") || kind === "headers" && /[\r\n]/.test(p.value)) {
      errors.push({ field: `${kind}.${key}`, reason: "invalid" });
      return;
    }
    secret ? (out2.secretValues.set(key, p.value), out2.pairs.push({ key, value: null, secret: !0, masked: maskSecret(p.value) })) : out2.pairs.push({ key, value: p.value, secret: !1 });
  }), out2;
}
function normalizeServerInput(raw2, stored = {}) {
  let errors = [];
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) return { ok: !1, errors: [{ field: "server", reason: "invalid" }] };
  let r = raw2;
  try {
    if (Buffer.byteLength(JSON.stringify(r), "utf8") > MCP_LIMITS.configBytes) return { ok: !1, errors: [{ field: "server", reason: "too_large" }] };
  } catch {
    return { ok: !1, errors: [{ field: "server", reason: "invalid" }] };
  }
  let name40 = typeof r.name == "string" ? r.name.trim() : "";
  name40 ? MCP_NAME_RE.test(name40) ? isReservedMcpName(name40) && errors.push({ field: "name", reason: "reserved" }) : errors.push({ field: "name", reason: "invalid" }) : errors.push({ field: "name", reason: "required" });
  let transport = r.transport;
  MCP_TRANSPORTS.includes(transport) || errors.push({ field: "transport", reason: r.transport === void 0 ? "required" : "invalid" });
  let scope = r.scope ?? "user";
  MCP_SCOPES.includes(scope) || errors.push({ field: "scope", reason: "invalid" });
  let projectId = null;
  scope === "project" && (typeof r.projectId != "string" || !r.projectId.trim() ? errors.push({ field: "projectId", reason: "required" }) : projectId = r.projectId.trim());
  let command = null, args = [], url2 = null;
  if (transport === "stdio")
    typeof r.command != "string" || !r.command.trim() ? errors.push({ field: "command", reason: "required" }) : r.command.length > MCP_LIMITS.commandChars || /[\u0000\r\n]/.test(r.command) ? errors.push({ field: "command", reason: "invalid" }) : command = r.command.trim(), r.args !== void 0 && r.args !== null && (Array.isArray(r.args) ? r.args.length > MCP_LIMITS.args ? errors.push({ field: "args", reason: "too_many" }) : (r.args.forEach((a, i) => {
      (typeof a != "string" || a.length > MCP_LIMITS.argChars || a.includes("\0")) && errors.push({ field: `args[${i}]`, reason: "invalid" });
    }), errors.some((e10) => e10.field.startsWith("args[")) || (args = r.args)) : errors.push({ field: "args", reason: "invalid" })), r.url && errors.push({ field: "url", reason: "not_supported" }), Array.isArray(r.headers) && r.headers.length > 0 && errors.push({ field: "headers", reason: "not_supported" });
  else if (transport === "http" || transport === "sse") {
    let reason = checkMcpUrl(r.url);
    reason ? errors.push({ field: "url", reason }) : url2 = r.url.trim(), typeof r.command == "string" && r.command.trim() && errors.push({ field: "command", reason: "not_supported" }), Array.isArray(r.env) && r.env.length > 0 && errors.push({ field: "env", reason: "not_supported" });
  }
  let env2 = transport === "stdio" ? normalizePairs("env", r.env, errors, stored.envSecrets ?? /* @__PURE__ */ new Set()) : { pairs: [], secretValues: /* @__PURE__ */ new Map(), keep: /* @__PURE__ */ new Set() }, headers = transport === "http" || transport === "sse" ? normalizePairs("headers", r.headers, errors, stored.headerSecrets ?? /* @__PURE__ */ new Set()) : { pairs: [], secretValues: /* @__PURE__ */ new Map(), keep: /* @__PURE__ */ new Set() }, toolTimeoutMs = null;
  if (r.toolTimeoutMs !== void 0 && r.toolTimeoutMs !== null) {
    let t2 = r.toolTimeoutMs;
    typeof t2 != "number" || !Number.isInteger(t2) || t2 < MCP_LIMITS.minToolTimeoutMs || t2 > MCP_LIMITS.maxToolTimeoutMs ? errors.push({ field: "toolTimeoutMs", reason: "invalid" }) : toolTimeoutMs = t2;
  }
  return r.enabled !== void 0 && typeof r.enabled != "boolean" && errors.push({ field: "enabled", reason: "invalid" }), errors.length > 0 ? { ok: !1, errors } : {
    ok: !0,
    value: {
      name: name40,
      transport,
      scope,
      projectId,
      command,
      args,
      url: url2,
      env: env2,
      headers,
      toolTimeoutMs,
      enabled: typeof r.enabled == "boolean" ? r.enabled : stored.enabled ?? !0
    }
  };
}
function maskSecret(value) {
  return value && value.length >= 12 ? `\u2022\u2022\u2022\u2022${value.slice(-4)}` : "\u2022\u2022\u2022\u2022";
}
let MCP_LIMITS, MCP_RESERVED_ENV_RE, ENV_KEY_RE, HEADER_KEY_RE, RESERVED_HEADERS, SECRET_KEY_RE2, MODEL_HOST_SUFFIXES, MODEL_API_PATH_RE;


    MCP_LIMITS = {
      commandChars: 1e3,
      args: 100,
      argChars: 4e3,
      pairs: 64,
      keyChars: 128,
      valueChars: 32768,
      urlChars: 2e3,
      configBytes: 128 * 1024,
      minToolTimeoutMs: 1e3,
      maxToolTimeoutMs: 36e5
    }, MCP_RESERVED_ENV_RE = /^(?:(?:ANTHROPIC|CLAUDE|FLUXGATE|HUOBAO)_.*|CLAUDECODE)$/i, ENV_KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/, HEADER_KEY_RE = /^[A-Za-z0-9!#$%&'*+.^_`|~-]+$/, RESERVED_HEADERS = /* @__PURE__ */ new Set(["host", "content-length", "content-type", "accept", "connection", "transfer-encoding", "mcp-session-id", "mcp-protocol-version", "last-event-id"]), SECRET_KEY_RE2 = /(KEY|TOKEN|SECRET|PASSWORD|PASSWD|PASS|AUTH|CREDENTIAL|PRIVATE|COOKIE|SESSION|SIGNATURE)/i;
    MODEL_HOST_SUFFIXES = [FLUXGATE_SITE_HOST, "anthropic.com", "claude.ai", "claude.com"], MODEL_API_PATH_RE = /\/v1(?:beta)?\/(?:messages|chat\/completions|completions|responses|models|embeddings)(?:\/|$)/i;

export { ENV_KEY_RE, HEADER_KEY_RE, MCP_LIMITS, MCP_RESERVED_ENV_RE, MODEL_API_PATH_RE, MODEL_HOST_SUFFIXES, RESERVED_HEADERS, SECRET_KEY_RE2, checkMcpUrl, hostMatches, isLoopbackHost3, looksSecret, maskSecret, normalizePairs, normalizeServerInput };
