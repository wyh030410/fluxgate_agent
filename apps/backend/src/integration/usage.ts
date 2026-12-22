// Balance and usage of the user's key, from GET /v1/usage. All amounts are US dollars, and all usage is
// that of this key alone (the website shows the whole account).
const RANGE_DAYS = { today: 1, "7d": 7, "30d": 30 } as const;
export type UsageRange = keyof typeof RANGE_DAYS;

const isUsageRange = (value: string): value is UsageRange => Object.hasOwn(RANGE_DAYS, value);
const num = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);
const numOrNull = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const strOrNull = (value: unknown): string | null => (typeof value === "string" && value ? value : null);

/**
 * The gateway counts "today" and reads start_date in its own time zone (sub2api's default), whatever this
 * computer uses. With local dates, usage of the current day is missing whenever the two dates differ.
 */
const GATEWAY_TIME_ZONE = "Asia/Shanghai";
const DAY_MS = 864e5;

/** Without end_date the gateway counts up to now. */
function usagePath(range: UsageRange, now = Date.now()): string {
  const days = RANGE_DAYS[range];
  // sv-SE writes dates as YYYY-MM-DD.
  const start = new Date(now - (days - 1) * DAY_MS).toLocaleDateString("sv-SE", { timeZone: GATEWAY_TIME_ZONE });
  return `/v1/usage?${new URLSearchParams({ days: String(days), start_date: start, timezone: GATEWAY_TIME_ZONE })}`;
}

export interface UsageTotals {
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
}

function totals(row: any): UsageTotals {
  return { requests: num(row?.requests), input_tokens: num(row?.input_tokens), output_tokens: num(row?.output_tokens), cost_usd: num(row?.actual_cost) };
}

const rows = (value: unknown): any[] => (Array.isArray(value) ? value.filter((row) => row && typeof row === "object") : []);

function isUsageAnswer(body: any): boolean {
  return !!body && typeof body === "object" && (body.mode === "unrestricted" || body.mode === "quota_limited");
}

/** The usage parts are best effort on the gateway: a missing part is null (unknown), not zero. */
function usageToday(body: any): UsageTotals | null {
  return body?.usage?.today ? totals(body.usage.today) : null;
}

function usageTrend(body: any): ({ date: string } & UsageTotals)[] {
  return rows(body?.daily_usage).map((row) => ({ date: String(row.date ?? ""), ...totals(row) }));
}

function usageModels(body: any): ({ model: string } & UsageTotals)[] {
  return rows(body?.model_stats).map((row) => ({ model: String(row.model ?? ""), ...totals(row) }));
}

function usageSummary(body: any, range: UsageRange): UsageTotals | null {
  if (range === "today") return usageToday(body);
  if (!Array.isArray(body?.daily_usage)) return null;
  return usageTrend(body).reduce(
    (sum, row) => ({ requests: sum.requests + row.requests, input_tokens: sum.input_tokens + row.input_tokens, output_tokens: sum.output_tokens + row.output_tokens, cost_usd: sum.cost_usd + row.cost_usd }),
    totals(null)
  );
}

function usageOverview(body: any, asOf = new Date()) {
  const available = numOrNull(body?.balance);
  return { as_of: asOf.toISOString(), balance: available === null ? null : { available, currency: "USD" as const }, today: usageToday(body) };
}

/**
 * What limits the key besides the balance: the subscription of its group, or the limits set on the key.
 * Same shape for both: a name, an end date and meters in dollars.
 */
function usageLimits(body: any) {
  const meter = (key: string, used: unknown, limit: unknown, resetsAt: unknown = null) => (num(limit) > 0 ? [{ key, used_usd: num(used), limit_usd: num(limit), resets_at: strOrNull(resetsAt) }] : []);
  const s = body?.subscription;
  if (s && typeof s === "object") {
    const meters = (["daily", "weekly", "monthly"] as const).flatMap((p) => meter(p, s[`${p}_usage_usd`], s[`${p}_limit_usd`]));
    return [{ plan_name: String(body.planName ?? ""), expires_at: strOrNull(s.expires_at), meters }];
  }
  if (body?.mode !== "quota_limited") return [];
  const meters = [...meter("quota", body.quota?.used, body.quota?.limit), ...rows(body.rate_limits).flatMap((w) => meter(String(w.window ?? ""), w.used, w.limit, w.reset_at))];
  return meters.length ? [{ plan_name: "", expires_at: strOrNull(body.expires_at), meters }] : [];
}

export { isUsageAnswer, isUsageRange, usageLimits, usageModels, usageOverview, usagePath, usageSummary, usageToday, usageTrend };
