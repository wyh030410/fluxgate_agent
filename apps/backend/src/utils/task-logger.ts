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
function formatMeta(meta3) {
  if (!meta3) return "";
  let entries = Object.entries(meta3).filter(([, value]) => value !== void 0).map(([key, value]) => `${key}=${safeValue(value)}`);
  return entries.length ? ` | ${entries.join(" ")}` : "";
}
function redactUrl(rawUrl) {
  if (rawUrl.startsWith("data:")) return `${rawUrl.slice(0, rawUrl.indexOf(",") + 1)}<omitted>`;
  try {
    let url2 = new URL(rawUrl);
    for (let key of [...url2.searchParams.keys()])
      /key|token|sign|credential|secret/i.test(key) && url2.searchParams.set(key, "***");
    return url2.username && (url2.username = "***"), url2.password && (url2.password = "***"), url2.toString();
  } catch {
    return rawUrl.replace(/([?&](?:key|api_key|apikey|token|access_token|sign|signature|sig)=)[^&]+/gi, "$1***");
  }
}
function sanitizeValue(value) {
  if (value == null) return value;
  if (typeof value == "string") return truncateString(value);
  if (typeof value == "number" || typeof value == "boolean") return value;
  if (Array.isArray(value))
    return value.map((item) => sanitizeValue(item));
  if (typeof value == "object") {
    let out2 = {};
    for (let [key, raw2] of Object.entries(value)) {
      let lower = key.toLowerCase();
      if (["authorization", "api_key", "apikey", "apiKey", "token", "access_token"].includes(key) || lower.includes("authorization") || lower.includes("token") || lower.includes("apikey") || lower.includes("api_key")) {
        out2[key] = "***";
        continue;
      }
      if (typeof raw2 == "string" && (lower === "url" || lower.endsWith("url"))) {
        out2[key] = redactUrl(raw2);
        continue;
      }
      if (typeof raw2 == "string" && (lower === "data" || lower === "b64_json" || lower.includes("base64") || lower.includes("audiohex") || lower.includes("inline") || raw2.startsWith("data:image/"))) {
        out2[key] = truncateString(raw2, 48);
        continue;
      }
      out2[key] = sanitizeValue(raw2);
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

export { C, colorFor, formatMeta, logTask, logTaskError, logTaskPayload, logTaskProgress, logTaskStart, logTaskSuccess, logTaskWarn, redactUrl, safeValue, sanitizeValue, timeText, truncateString };
