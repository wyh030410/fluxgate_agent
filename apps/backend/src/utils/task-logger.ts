// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function colorFor(level) {
  return level === "SUCCESS" ? C.green : level === "WARN" ? C.yellow : level === "ERROR" ? C.red : C.cyan;
}
function timeText() {
  return (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN", { hour12: !1 });
}
function safeValue(value) {
  if (value == null || typeof value == "string" || typeof value == "number" || typeof value == "boolean") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
// Key-based secret detection shared by formatMeta and sanitizeValue. Normalizes case and
// separators, so apiKey / api_key / x-api-key / X-Api-Key all match, while counters such as
// maxTokens / inputTokens / tokenCount stay visible.
var SENSITIVE_LOG_KEYS = /* @__PURE__ */ new Set(["authorization", "proxyauthorization", "cookie", "setcookie", "key", "apikey", "xapikey", "xgoogapikey", "token", "accesstoken", "refreshtoken", "idtoken", "sessiontoken", "bearertoken", "xstudiotoken", "studiokey", "secret", "clientsecret", "secretkey", "password", "passwd", "privatekey", "credential", "credentials"]);
function isSensitiveLogKey(key) {
  let k2 = String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
  return SENSITIVE_LOG_KEYS.has(k2) || k2.endsWith("apikey") || k2.endsWith("secret") || k2.endsWith("password") || k2.endsWith("authorization") || k2.endsWith("token");
}
// Values already masked by the caller (redactToken's "abcd\u2026wxyz", "[REDACTED]", "***") are kept
// so their fingerprint stays useful for debugging.
function isAlreadyRedacted(value) {
  return typeof value == "string" && (value === "***" || value === "[REDACTED]" || /^[^\s]{0,4}\u2026[^\s]{0,4}$/.test(value));
}
// Recursive log redaction shared by formatMeta and sanitizeValue (one walker, see walkRedact):
// - masks values under sensitive keys at any depth (past MAX_REDACT_DEPTH a subtree is replaced
//   by "[MaxDepth]", never returned raw);
// - redacts secrets in every string: URLs (query secrets, user:pass@) anywhere in the text,
//   Bearer tokens, sk-style keys, and JSON-encoded payloads ('{"api_key":"..."}') which are parsed
//   and walked like objects;
// - detects real cycles by ancestor tracking, so an object referenced twice (shared, not cyclic)
//   is redacted both times instead of being replaced by "[Circular]";
// - never throws: throwing getters / hostile proxies become "[Unreadable]".
var MAX_REDACT_DEPTH = 20, MAX_JSON_PARSE_CHARS = 1e6;
function readEntries(value) {
  let keys;
  try {
    keys = Object.keys(value);
  } catch {
    return null;
  }
  return keys.map((k2) => {
    try {
      return [k2, value[k2]];
    } catch {
      return [k2, "[Unreadable]"];
    }
  });
}
function walkRedact(value, opts, depth = 0, ancestors = /* @__PURE__ */ new Set(), key = "") {
  if (typeof value == "string") return redactStringForLog(value, opts, depth, ancestors, key);
  if (value === null || typeof value != "object") return typeof value == "function" || typeof value == "symbol" ? `[${typeof value}]` : value;
  if (depth > MAX_REDACT_DEPTH) return "[MaxDepth]";
  if (ancestors.has(value)) return "[Circular]";
  ancestors.add(value);
  try {
    let isArr;
    try {
      isArr = Array.isArray(value);
    } catch {
      return "[Unreadable]";
    }
    if (isArr) {
      let len = 0;
      try {
        len = value.length >>> 0;
      } catch {
        return "[Unreadable]";
      }
      let out3 = [];
      for (let i = 0; i < len; i++) {
        let item;
        try {
          item = value[i];
        } catch {
          item = "[Unreadable]";
        }
        out3.push(walkRedact(item, opts, depth + 1, ancestors, key));
      }
      return out3;
    }
    let entries = readEntries(value);
    if (!entries) return "[Unreadable]";
    let out2 = {};
    for (let [k2, v10] of entries) {
      if (isSensitiveLogKey(k2)) {
        out2[k2] = opts.keepFingerprints && (v10 == null || v10 === "" || isAlreadyRedacted(v10)) ? v10 : "***";
        continue;
      }
      out2[k2] = walkRedact(v10, opts, depth + 1, ancestors, k2);
    }
    return out2;
  } finally {
    ancestors.delete(value);
  }
}
function isBulkDataKey(key) {
  let lower = String(key).toLowerCase();
  return lower === "data" || lower === "b64_json" || lower.includes("base64") || lower.includes("audiohex") || lower.includes("inline");
}
function redactStringForLog(text9, opts, depth, ancestors, key) {
  let trimmed = text9.trimStart();
  if ((trimmed.startsWith("{") || trimmed.startsWith("[")) && text9.length <= MAX_JSON_PARSE_CHARS) {
    let parsed;
    try {
      parsed = JSON.parse(text9);
    } catch {
    }
    if (parsed !== void 0 && typeof parsed == "object" && parsed !== null) {
      let json = JSON.stringify(walkRedact(parsed, opts, depth + 1, ancestors, key));
      return opts.truncate ? truncateString(json, isBulkDataKey(key) ? 48 : 120) : json;
    }
  }
  let safe2 = redactSecretsInText(text9);
  return opts.truncate ? truncateString(safe2, isBulkDataKey(key) || text9.startsWith("data:image/") ? 48 : 120) : safe2;
}
function redactSecretsInText(text9) {
  return redactUrlsInText(text9).replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1***").replace(/\b(sk|rk|pk)-[A-Za-z0-9_-]{8,}/g, "$1-***");
}
function redactSensitive(value) {
  return walkRedact(value, { keepFingerprints: !0, truncate: !1 });
}
var URL_IN_TEXT_RE = /\b(?:https?|wss?):\/\/[^\s"'<>]+/gi;
function redactUrlsInText(text9) {
  if (text9.startsWith("data:")) return redactUrl(text9);
  return text9.includes("://") ? text9.replace(URL_IN_TEXT_RE, (u) => redactUrl(u)) : text9;
}
function formatMeta(meta3) {
  if (!meta3) return "";
  let safe2 = redactSensitive(meta3);
  if (safe2 === null || typeof safe2 != "object") return ` | ${safeValue(safe2)}`;
  let entries = Object.entries(safe2).filter(([, value]) => value !== void 0).map(([key, value]) => `${key}=${safeValue(value)}`);
  return entries.length ? ` | ${entries.join(" ")}` : "";
}
var SENSITIVE_QUERY_KEY_RE = /key|token|sign|sig$|credential|secret|password|auth|session|policy/i;
function redactUrl(rawUrl) {
  if (rawUrl.startsWith("data:")) return `${rawUrl.slice(0, rawUrl.indexOf(",") + 1)}<omitted>`;
  try {
    let url2 = new URL(rawUrl), changed = !1;
    for (let key of [...new Set(url2.searchParams.keys())])
      SENSITIVE_QUERY_KEY_RE.test(key) && (url2.searchParams.set(key, "***"), changed = !0);
    return url2.username && (url2.username = "***", changed = !0), url2.password && (url2.password = "***", changed = !0), changed ? url2.toString() : rawUrl;
  } catch {
    return rawUrl.replace(/([?&](?:[^=&#]*(?:key|token|sign|credential|secret|password|auth|session|policy)[^=&#]*|sig)=)[^&#]+/gi, "$1***");
  }
}
function sanitizeValue(value) {
  return walkRedact(value, { keepFingerprints: !1, truncate: !0 });
}
function truncateString(value, edge = 120) {
  return value.length <= edge * 2 + 24 ? value : `${value.slice(0, edge)}...<trimmed ${value.length} chars>...${value.slice(-edge)}`;
}
function logTask(scope, action, meta3, level = "INFO") {
  let color = colorFor(level), meta4;
  try {
    meta4 = formatMeta(meta3);
  } catch {
    meta4 = " | [meta unprintable]";
  }
  console.log(`${C.dim}${timeText()}${C.reset} ${color}[${scope}]${C.reset} ${action}${meta4}`);
}
function logTaskStart(scope, action, meta3) {
  logTask(scope, `START ${action}`, meta3, "INFO");
}
function logTaskProgress(scope, action, meta3) {
  logTask(scope, action, meta3, "INFO");
}
function logTaskSuccess(scope, action, meta3) {
  logTask(scope, `DONE ${action}`, meta3, "SUCCESS");
}
function logTaskWarn(scope, action, meta3) {
  logTask(scope, action, meta3, "WARN");
}
function logTaskError(scope, action, meta3) {
  logTask(scope, `ERROR ${action}`, meta3, "ERROR");
}
function logTaskPayload(scope, action, payload) {
  let sanitized = sanitizeValue(payload), serialized = typeof sanitized == "string" ? sanitized : JSON.stringify(sanitized, null, 2);
  console.log(`${C.dim}${timeText()}${C.reset} ${C.blue}[${scope}]${C.reset} ${action}
${serialized}`);
}
let C;

    C = {
      reset: "\x1B[0m",
      dim: "\x1B[2m",
      green: "\x1B[32m",
      yellow: "\x1B[33m",
      red: "\x1B[31m",
      cyan: "\x1B[36m",
      magenta: "\x1B[35m",
      blue: "\x1B[34m"
    };

export { C, SENSITIVE_LOG_KEYS, colorFor, formatMeta, isAlreadyRedacted, isSensitiveLogKey, redactSecretsInText, redactSensitive, redactUrlsInText, walkRedact, logTask, logTaskError, logTaskPayload, logTaskProgress, logTaskStart, logTaskSuccess, logTaskWarn, redactUrl, safeValue, sanitizeValue, timeText, truncateString };
