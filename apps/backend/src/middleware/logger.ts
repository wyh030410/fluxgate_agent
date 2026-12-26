// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { extractStudioServiceError } from "../integration/gateway-errors";
import { HTTPException } from "hono/http-exception";
import { randomUUID } from "node:crypto";
import { describeError, isDatabaseError, safeGet } from "../utils/error-summary";

var colors = {
  reset: "\x1B[0m",
  dim: "\x1B[2m",
  green: "\x1B[32m",
  yellow: "\x1B[33m",
  red: "\x1B[31m",
  cyan: "\x1B[36m",
  magenta: "\x1B[35m"
};
function statusColor(status2) {
  return status2 >= 500 ? colors.red : status2 >= 400 ? colors.yellow : status2 >= 300 ? colors.cyan : colors.green;
}
function formatTime() {
  return (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN", { hour12: !1 });
}
// A body can hold a secret under any name (a passphrase, a variable, a server's argument), so none is printed: only
// which command it is.
function commandForLog(text9) {
  try {
    let { type } = JSON.parse(text9);
    return typeof type == "string" && /^[a-z_]{1,40}(?:\.[a-z_]{1,40}){1,3}$/.test(type) ? type : "";
  } catch {
    return "";
  }
}
var requestLogger = async (c10, next) => {
  let method = c10.req.method, path107 = c10.req.path, start = performance.now(), time3 = formatTime(), command = "";
  if (method === "POST" && path107.endsWith("/workbench/commands"))
    try {
      command = commandForLog(await c10.req.raw.clone().text());
    } catch {
    }
  console.log(`${colors.dim}${time3}${colors.reset} ${colors.cyan}${method}${colors.reset} ${path107}${command && ` ${command}`}`), await next();
  let ms2 = (performance.now() - start).toFixed(0), status2 = c10.res.status, sc2 = statusColor(status2);
  console.log(`${colors.dim}${time3}${colors.reset} ${colors.cyan}${method}${colors.reset} ${path107} ${sc2}${status2}${colors.reset} ${colors.dim}${ms2}ms${colors.reset}`);
}, errorHandler2 = async (c10, next) => {
  // Kept for compatibility. Hono's compose() catches handler errors and hands them to
  // app.onError before an outer middleware's try/catch can see them, so the effective
  // handler is handleAppError registered via app.onError (see index.ts).
  try {
    await next();
  } catch (err) {
    return handleAppError(err, c10);
  }
};
function normalizeErrorStatus(status2) {
  return Number.isInteger(status2) && status2 >= 400 && status2 <= 599 ? status2 : 500;
}
// Request ids for error correlation: reuse a well-formed incoming X-Request-Id, else mint one.
function requestIdFor(c10) {
  let incoming = c10.req.header("x-request-id");
  return incoming && /^[A-Za-z0-9._:-]{1,64}$/.test(incoming) ? incoming : randomUUID();
}
function handleAppError(err, c10) {
  try {
    if (err instanceof HTTPException) return err.getResponse();
    let studioErr = extractStudioServiceError(err);
    if (studioErr)
      return c10.json(studioErr.toJSON(), normalizeErrorStatus(studioErr.status));
  } catch {
  }
  let status2 = normalizeErrorStatus(safeGet(err, "status")), requestId = requestIdFor(c10);
  c10.header("X-Request-Id", requestId);
  // Log a sanitized summary only (name, code, first message line, DB details omitted); never the
  // raw error or stack, which for Drizzle errors includes the SQL and its bound values.
  try {
    console.error(`${colors.red}[ERROR]${colors.reset} ${c10.req.method} ${c10.req.path} ${status2} request_id=${requestId} ${describeError(err)}`);
  } catch {
  }
  // 4xx errors were thrown deliberately with a client-facing message. Unexpected 5xx errors get a
  // generic body: their raw message can leak SQL, file paths, or upstream details.
  if (status2 < 500) {
    let message = safeGet(err, "message");
    return c10.json({ code: status2, message: isDatabaseError(err) || typeof message != "string" || !message ? "Request failed" : message }, status2);
  }
  return c10.json({ code: status2, message: "Internal Server Error", request_id: requestId }, status2);
}

export { colors, commandForLog, errorHandler2, formatTime, handleAppError, normalizeErrorStatus, requestIdFor, requestLogger, statusColor };
