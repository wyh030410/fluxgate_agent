// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { cancelPendingLogins, desktopBillingFallback, fetchDesktopSubscriptions, fetchDesktopUsageLogs, fetchDesktopUsageModels, fetchDesktopUsageSummary, fetchDesktopUsageTrend, fetchOverview, fetchSupport, getFluxgateStatus, logout, pollLogin, probeGatewayReachable, redeemHandoffCode, retryRestoreNow, startLogin } from "../integration/fluxgate";
import { badRequest, serverError, success } from "../utils/response";
import { Hono } from "hono";
import { and, eq, gte } from "drizzle-orm";

var SUMMARY_RANGES = /* @__PURE__ */ new Set(["today", "7d", "30d", "month"]), TREND_RANGES = /* @__PURE__ */ new Set(["7d", "30d"]), CLIENT_KIND_RE = /^[a-z0-9_]{1,32}$/, app22 = new Hono();
function sendGatewayResult(c10, result2) {
  if (result2.ok) return success(c10, result2.data);
  let status2 = result2.status >= 400 && result2.status < 600 ? result2.status : 502;
  return c10.json({ code: status2, message: result2.message }, status2);
}
app22.get("/status", (c10) => success(c10, getFluxgateStatus()));
app22.get("/reachability", async (c10) => {
  let result2 = await probeGatewayReachable();
  return success(c10, result2);
});
app22.post("/login/start", async (c10) => {
  try {
    let result2 = await startLogin();
    return success(c10, result2);
  } catch (e10) {
    return serverError(c10, `\u767B\u5F55\u542F\u52A8\u5931\u8D25\uFF1A${e10.message}`);
  }
});
app22.get("/login/poll", (c10) => {
  let state2 = c10.req.query("state");
  if (!state2) return badRequest(c10, "\u9700\u8981 state \u53C2\u6570");
  let result2 = pollLogin(state2);
  return success(c10, result2);
});
app22.post("/login/cancel", (c10) => (cancelPendingLogins(), success(c10)));
app22.post("/logout", async (c10) => (await logout(), success(c10)));
// QA f783566 F3: network back / window focus / user retry while a stored session is being restored.
app22.post("/restore/retry", async (c10) => {
  let body6 = await c10.req.json().catch(() => ({}));
  return success(c10, { ...retryRestoreNow(typeof body6?.reason == "string" ? body6.reason : "manual"), restoring: getFluxgateStatus().restoring });
});
app22.post("/handoff", async (c10) => {
  let body6 = {};
  try {
    body6 = await c10.req.json();
  } catch {
  }
  let code = body6?.code;
  if (!code) return badRequest(c10, "\u9700\u8981 code \u53C2\u6570");
  let result2 = await redeemHandoffCode(code);
  return result2.ok ? success(c10, { ok: !0 }) : success(c10, { ok: !1, error: result2.error });
});
app22.get("/overview", async (c10) => {
  let fresh = c10.req.query("fresh") === "1", data = await fetchOverview(fresh);
  return data ? success(c10, data) : success(c10, null);
});
app22.get("/billing/fallback", async (c10) => sendGatewayResult(c10, await desktopBillingFallback()));
app22.put("/billing/fallback", async (c10) => {
  let body6 = await c10.req.json().catch(() => null);
  return typeof body6?.enabled != "boolean" || Object.keys(body6).length !== 1 ? badRequest(c10, "\u9700\u8981\u5E03\u5C14\u53C2\u6570 enabled") : sendGatewayResult(c10, await desktopBillingFallback(body6.enabled));
});
app22.get("/subscription", async (c10) => {
  let result2 = await fetchDesktopSubscriptions();
  return sendGatewayResult(c10, result2);
});
app22.get("/usage/summary", async (c10) => {
  let range2 = c10.req.query("range") || "7d";
  if (!SUMMARY_RANGES.has(range2))
    return badRequest(c10, `\u4E0D\u652F\u6301\u7684 range \u53C2\u6570\uFF1A${range2}`);
  let result2 = await fetchDesktopUsageSummary(range2);
  return sendGatewayResult(c10, result2);
});
app22.get("/usage/trend", async (c10) => {
  let range2 = c10.req.query("range") || "7d";
  if (!TREND_RANGES.has(range2))
    return badRequest(c10, `\u4E0D\u652F\u6301\u7684 range \u53C2\u6570\uFF1A${range2}`);
  let result2 = await fetchDesktopUsageTrend(range2);
  return sendGatewayResult(c10, result2);
});
app22.get("/usage/models", async (c10) => {
  let range2 = c10.req.query("range") || "7d";
  if (!SUMMARY_RANGES.has(range2))
    return badRequest(c10, `\u4E0D\u652F\u6301\u7684 range \u53C2\u6570\uFF1A${range2}`);
  let result2 = await fetchDesktopUsageModels(range2);
  return sendGatewayResult(c10, result2);
});
app22.get("/usage/logs", async (c10) => {
  let rawPage = c10.req.query("page"), rawPageSize = c10.req.query("page_size"), clientKind = (c10.req.query("client_kind") || "").trim(), page = rawPage ? Number(rawPage) : 1, pageSize = rawPageSize ? Number(rawPageSize) : 50;
  if (!Number.isFinite(page) || page < 1) return badRequest(c10, "page \u53C2\u6570\u4E0D\u5408\u6CD5");
  if (!Number.isFinite(pageSize) || pageSize < 1 || pageSize > 100) return badRequest(c10, "page_size \u53C2\u6570\u4E0D\u5408\u6CD5");
  if (clientKind && !CLIENT_KIND_RE.test(clientKind)) return badRequest(c10, "client_kind \u53C2\u6570\u4E0D\u5408\u6CD5");
  let result2 = await fetchDesktopUsageLogs({
    page,
    pageSize,
    clientKind: clientKind || void 0
  });
  return sendGatewayResult(c10, result2);
});
app22.get("/local-today", async (c10) => {
  try {
    let bjNow = new Date(Date.now() + 288e5), bjMidnight = new Date(bjNow);
    bjMidnight.setUTCHours(0, 0, 0, 0);
    let startIso = new Date(bjMidnight.getTime() - 480 * 60 * 1e3).toISOString(), rows = await db.select({
      type: schema_exports.sysTask.type
    }).from(schema_exports.sysTask).where(
      and(
        eq(schema_exports.sysTask.status, "completed"),
        gte(schema_exports.sysTask.updatedAt, startIso)
      )
    ), imageCount = 0, videoCount = 0;
    for (let row of rows)
      row.type === "image" ? imageCount++ : row.type === "video" && videoCount++;
    return success(c10, { image_count: imageCount, video_count: videoCount });
  } catch (e10) {
    return serverError(c10, e10.message);
  }
});
app22.get("/support", async (c10) => {
  let data = await fetchSupport();
  return success(c10, data);
});
var integration_default = app22;

export { CLIENT_KIND_RE, SUMMARY_RANGES, TREND_RANGES, app22, integration_default, sendGatewayResult };
