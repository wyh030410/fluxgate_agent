import { Hono, type Context } from "hono";
import {
  connectWithKey, fetchLimits, fetchOverview, fetchSupport, fetchUsageModels, fetchUsageSummary, fetchUsageTrend, getFluxgateStatus,
  logout, probeGatewayReachable
} from "../integration/fluxgate";
import { cancelWebLogin, chooseWebLoginAccount, startWebLogin, webLoginState } from "../integration/web-login";
import { isUsageRange, type UsageRange } from "../integration/usage";
import { badRequest, success } from "../utils/response";

const app = new Hono();

app.get("/status", (c) => success(c, getFluxgateStatus()));
app.get("/reachability", async (c) => success(c, await probeGatewayReachable()));

app.post("/connect", async (c) => {
  const body = await c.req.json().catch(() => null);
  return success(c, await connectWithKey(body?.key, { account: typeof body?.account === "string" ? body.account : undefined, choose: body?.choose === true }));
});
/** Signing in through the website; the key stays in the backend (integration/web-login.ts). */
app.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  return success(c, await startWebLogin({ choose: body?.choose === true, locale: body?.locale }));
});
app.get("/login/:id", (c) => success(c, webLoginState(c.req.param("id"))));
app.post("/login/:id/account", async (c) => {
  const body = await c.req.json().catch(() => null);
  return success(c, await chooseWebLoginAccount(c.req.param("id"), String(body?.account ?? "")));
});
app.post("/login/:id/cancel", (c) => {
  cancelWebLogin(c.req.param("id"));
  return success(c);
});
app.post("/logout", async (c) => {
  await logout();
  return success(c);
});

app.get("/overview", async (c) => success(c, await fetchOverview(c.req.query("fresh") === "1")));
app.get("/subscription", async (c) => success(c, (await fetchLimits()) ?? []));

/** Usage answers are null when they are not available now, so the UI does not show a zero it does not know. */
const usageRoute = (read: (range: UsageRange) => Promise<unknown>) => async (c: Context) => {
  const range = c.req.query("range") || "7d";
  return isUsageRange(range) ? success(c, await read(range)) : badRequest(c, `不支持的 range 参数：${range}`);
};
app.get("/usage/summary", usageRoute(fetchUsageSummary));
app.get("/usage/trend", usageRoute(fetchUsageTrend));
app.get("/usage/models", usageRoute(fetchUsageModels));

app.get("/support", async (c) => success(c, await fetchSupport()));

export { app as integration_default };
