// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function date6(v10) {
  return typeof v10 == "string" && /T.*(?:Z|[+-]\d\d:\d\d)$/.test(v10) && Number.isFinite(Date.parse(v10));
}
function money(v10, negative = !1) {
  if (!v10 || typeof v10 != "object") return !1;
  let m = v10;
  return typeof m.amount == "string" && m.amount.length <= 60 && (negative ? /^-?\d+(?:\.\d+)?$/ : /^\d+(?:\.\d+)?$/).test(m.amount) && typeof m.currency == "string" && /^[A-Z]{3}$/.test(m.currency);
}
function createAccountUsageReader(options4) {
  return async (request) => {
    let context2 = { ...request }, clock = options4.now ?? Date.now, now5 = clock(), empty = {
      ...context2,
      source: context2.authMode === "fluxgate" ? "fluxgate_platform" : context2.authMode === "official" ? "official_unavailable" : "api_key_unavailable",
      status: "unavailable",
      asOf: null,
      checkedAt: new Date(now5).toISOString(),
      balance: null,
      usage: null
    };
    if (context2.authMode !== "fluxgate") return empty;
    let raw2;
    try {
      raw2 = await options4.fluxgateUsage({ ...context2 });
    } catch {
      return { ...empty, status: "error", checkedAt: new Date(clock()).toISOString() };
    }
    if (now5 = clock(), empty.checkedAt = new Date(now5).toISOString(), raw2 == null) return empty;
    if (typeof raw2 != "object" || Array.isArray(raw2)) return { ...empty, status: "error" };
    let r = raw2;
    if (r.accountId !== context2.accountId || r.connectionId !== context2.connectionId || !date6(r.asOf) || Date.parse(r.asOf) > now5 + 3e5) return { ...empty, status: "error" };
    let balance = r.balance;
    // Desktop overview sends a JSON number. Workbench snapshots use plain decimal strings.
    if (typeof balance?.amount === "number" && Number.isFinite(balance.amount)) {
      balance = {
        amount: balance.amount.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 }),
        currency: balance.currency
      };
    }
    if (balance !== null && !money(balance, !0)) return { ...empty, status: "error" };
    let u2 = r.usage;
    return u2 !== null && (!money(u2) || !date6(u2.periodStart) || !date6(u2.periodEnd) || Date.parse(u2.periodStart) >= Date.parse(u2.periodEnd)) ? { ...empty, status: "error" } : {
      ...empty,
      status: balance === null && u2 === null ? "unavailable" : "ready",
      asOf: r.asOf,
      balance: balance === null ? null : {
        amount: balance.amount,
        currency: balance.currency
      },
      usage: u2 === null ? null : {
        amount: u2.amount,
        currency: u2.currency,
        periodStart: u2.periodStart,
        periodEnd: u2.periodEnd
      }
    };
  };
}

export { createAccountUsageReader, date6, money };
