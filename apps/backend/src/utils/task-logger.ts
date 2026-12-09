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
// Recursive log redaction shared by formatMeta and sanitizeValue: walks nested objects and
// arrays (depth-capped, cycle-safe), masks values under sensitive keys, and redacts secrets in
// every URL it meets — URL-ish keys (imageUrl, videoUrls[]) and URLs embedded in free text alike.
function redactSensitive(value, depth = 0, seen = /* @__PURE__ */ new WeakSet()) {
  if (typeof value == "string") return redactUrlsInText(value);
  if (depth > 20 || value === null || typeof value != "object") return value;
  if (seen.has(value)) return "[Circular]";
  seen.add(value);
  if (Array.isArray(value)) return value.map((v10) => redactSensitive(v10, depth + 1, seen));
  let out2 = {};
  for (let [k2, v10] of Object.entries(value))
    out2[k2] = isSensitiveLogKey(k2) && v10 != null && v10 !== "" && !isAlreadyRedacted(v10) ? "***" : redactSensitive(v10, depth + 1, seen);
  return out2;
}
var URL_IN_TEXT_RE = /\b(?:https?|wss?):\/\/[^\s"'<>]+/gi;
function redactUrlsInText(text9) {
  if (text9.startsWith("data:")) return redactUrl(text9);
  return text9.includes("://") ? text9.replace(URL_IN_TEXT_RE, (u) => redactUrl(u)) : text9;
}
function formatMeta(meta3) {
  if (!meta3) return "";
  let entries = Object.entries(redactSensitive(meta3)).filter(([, value]) => value !== void 0).map(([key, value]) => `${key}=${safeValue(value)}`);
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
function sanitizeValue(value, depth = 0, seen = /* @__PURE__ */ new WeakSet()) {
  if (value == null) return value;
  if (typeof value == "string") return truncateString(redactUrlsInText(value));
  if (typeof value == "number" || typeof value == "boolean") return value;
  if (typeof value == "object") {
    if (depth > 20) return "[MaxDepth]";
    if (seen.has(value)) return "[Circular]";
    seen.add(value);
  }
  if (Array.isArray(value))
    return value.map((item) => sanitizeValue(item, depth + 1, seen));
  if (typeof value == "object") {
    let out2 = {};
    for (let [key, raw2] of Object.entries(value)) {
      let lower = key.toLowerCase();
      if (isSensitiveLogKey(key)) {
        out2[key] = "***";
        continue;
      }
      if (typeof raw2 == "string" && (lower === "data" || lower === "b64_json" || lower.includes("base64") || lower.includes("audiohex") || lower.includes("inline") || raw2.startsWith("data:image/"))) {
        out2[key] = truncateString(raw2.startsWith("data:") ? redactUrl(raw2) : raw2, 48);
        continue;
      }
      out2[key] = sanitizeValue(raw2, depth + 1, seen);
    }
    return out2;
  }
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return String(value);
  }
}
function truncateString(value, edge = 120) {
  return value.length <= edge * 2 + 24 ? value : `${value.slice(0, edge)}...<trimmed ${value.length} chars>...${value.slice(-edge)}`;
}
function logTask(scope, action, meta3, level = "INFO") {
  let color = colorFor(level);
  console.log(`${C.dim}${timeText()}${C.reset} ${color}[${scope}]${C.reset} ${action}${formatMeta(meta3)}`);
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

export { C, SENSITIVE_LOG_KEYS, colorFor, formatMeta, isAlreadyRedacted, isSensitiveLogKey, redactSensitive, redactUrlsInText, logTask, logTaskError, logTaskPayload, logTaskProgress, logTaskStart, logTaskSuccess, logTaskWarn, redactUrl, safeValue, sanitizeValue, timeText, truncateString };
