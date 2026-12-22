// Balance, usage and limits come from GET /v1/usage of the connected key, in US dollars.
import test from "node:test";
import assert from "node:assert/strict";
import { MOCK_KEYS, mockUsage, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { loadIntegration } from "./helpers/integration.mjs";
import { usagePath } from "../src/integration/usage.ts";

test("ranges start on the gateway's day (Asia/Shanghai), not on this computer's", () => {
  const start = (range, at) => new URL(usagePath(range, Date.parse(at)), "http://x").searchParams.get("start_date");
  assert.equal(start("today", "2026-12-22T03:49:00Z"), "2026-12-22", "still the 21st in New York");
  assert.equal(start("today", "2026-12-21T16:30:00Z"), "2026-12-22", "still the 21st in UTC");
  assert.equal(start("7d", "2026-12-22T03:49:00Z"), "2026-12-16");
  assert.doesNotMatch(usagePath("30d"), /end_date/, "up to now");
});

test("balance and usage of the key, in USD (actual_cost)", async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const { m } = await loadIntegration(t, gateway);
  assert.equal(await m.fetchOverview(), null, "signed out: nothing to show");
  await m.connectWithKey(MOCK_KEYS.A);

  const overview = await m.fetchOverview(true);
  assert.deepEqual(overview.balance, { available: 12.5, currency: "USD" });
  assert.deepEqual(overview.today, { requests: 3, input_tokens: 1200, output_tokens: 340, cost_usd: 0.0125 });
  const week = await m.fetchUsageSummary("7d");
  assert.deepEqual([week.requests, Number(week.cost_usd.toFixed(4))], [6, 0.06]);
  assert.equal((await m.fetchUsageTrend("7d")).length, 3);
  assert.deepEqual((await m.fetchUsageModels("30d"))[0], { model: "claude-sonnet-4-5", requests: 6, input_tokens: 3000, output_tokens: 900, cost_usd: 0.06 });
  assert.deepEqual(await m.fetchLimits(), [], "a balance key without limits");

  const asked = gateway.requests.filter((r) => r.path === "/v1/usage").map((r) => new URLSearchParams(r.query).get("days"));
  assert.deepEqual([...new Set(asked.filter(Boolean))].sort(), ["1", "30", "7"]);
  assert.equal(gateway.requests.some((r) => r.query.includes("sk-")), false, "the key is never in a URL");

  gateway.mode.usage = "502";
  assert.equal(await m.fetchOverview(true), null, "not available is not zero");
});

test("subscription and key limits become USD meters; missing parts stay unknown", async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const { m } = await loadIntegration(t, gateway, { entry: "test/usage-entry.ts" });
  assert.deepEqual(
    m.usageLimits({ mode: "unrestricted", planName: "Pro", subscription: { daily_usage_usd: 1, daily_limit_usd: 5, weekly_usage_usd: 2, weekly_limit_usd: 0, monthly_usage_usd: 3, monthly_limit_usd: 50, expires_at: "2027-01-01T00:00:00Z" } }),
    [{ plan_name: "Pro", expires_at: "2027-01-01T00:00:00Z", meters: [{ key: "daily", used_usd: 1, limit_usd: 5, resets_at: null }, { key: "monthly", used_usd: 3, limit_usd: 50, resets_at: null }] }]
  );
  assert.deepEqual(
    m.usageLimits({ mode: "quota_limited", quota: { limit: 10, used: 4, remaining: 6 }, rate_limits: [{ window: "5h", limit: 2, used: 0.5, remaining: 1.5, reset_at: "2027-01-01T05:00:00Z" }] }),
    [{ plan_name: "", expires_at: null, meters: [{ key: "quota", used_usd: 4, limit_usd: 10, resets_at: null }, { key: "5h", used_usd: 0.5, limit_usd: 2, resets_at: "2027-01-01T05:00:00Z" }] }]
  );
  const bare = { mode: "unrestricted", subscription: {} };
  assert.equal(m.usageOverview(bare).balance, null);
  assert.equal(m.usageOverview(bare).today, null);
  assert.equal(m.usageSummary(bare, "7d"), null);
  assert.equal(m.isUsageAnswer({ success: true, data: {} }), false, "another service's answer is not taken for usage");
  assert.equal(m.isUsageAnswer(mockUsage()), true);
});
