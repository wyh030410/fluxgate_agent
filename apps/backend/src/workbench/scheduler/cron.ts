// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function parseField(raw2, min3, max3) {
  let str16 = raw2.trim();
  if (str16 === "*" || str16 === "?") {
    let values3 = [];
    for (let i = min3; i <= max3; i++) values3.push(i);
    return { values: values3, star: !0 };
  }
  let values2 = /* @__PURE__ */ new Set();
  for (let part of str16.split(",")) {
    let [rangeStep, ...extra] = part.split("/");
    if (extra.length > 1) throw new Error(`invalid cron field: ${raw2}`);
    let step = extra.length === 1 ? parseInt(extra[0], 10) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`invalid step in: ${raw2}`);
    if (rangeStep === "*")
      for (let i = min3; i <= max3; i += step) values2.add(i);
    else if (rangeStep.includes("-")) {
      let [a, b] = rangeStep.split("-").map((s) => parseInt(s, 10));
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < min3 || b > max3 || a > b)
        throw new Error(`invalid range in: ${raw2}`);
      for (let i = a; i <= b; i += step) values2.add(i);
    } else {
      let v10 = parseInt(rangeStep, 10);
      if (!Number.isInteger(v10) || v10 < min3 || v10 > max3)
        throw new Error(`value ${v10} out of range [${min3},${max3}] in: ${raw2}`);
      if (extra.length === 1)
        for (let i = v10; i <= max3; i += step) values2.add(i);
      else
        values2.add(v10);
    }
  }
  return { values: Array.from(values2).sort((a, b) => a - b), star: !1 };
}
function parseCron(expr) {
  let fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) throw new Error(`cron must have 5 fields, got ${fields.length}: "${expr}"`);
  let minutes = parseField(fields[0], 0, 59), hours = parseField(fields[1], 0, 23), doms = parseField(fields[2], 1, 31), months = parseField(fields[3], 1, 12), rawDow = parseField(fields[4], 0, 7), dowSet = new Set(rawDow.values.map((v10) => v10 === 7 ? 0 : v10)), dows = Array.from(dowSet).sort((a, b) => a - b);
  return {
    minutes: minutes.values,
    hours: hours.values,
    doms: doms.values,
    months: months.values,
    dows,
    domStar: doms.star,
    dowStar: rawDow.star
  };
}
function getLocalParts(date7, tz2) {
  let partsArr = new Intl.DateTimeFormat("en-US", {
    timeZone: tz2,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hour12: !1
  }).formatToParts(date7), get3 = (type) => partsArr.find((p) => p.type === type)?.value ?? "0", hourRaw = parseInt(get3("hour"), 10);
  return {
    year: parseInt(get3("year"), 10),
    month: parseInt(get3("month"), 10),
    day: parseInt(get3("day"), 10),
    hour: hourRaw % 24,
    // Intl can return 24 for some edge cases
    minute: parseInt(get3("minute"), 10),
    second: parseInt(get3("second"), 10),
    dow: SHORT_WEEKDAY[get3("weekday")] ?? 0
  };
}
function approxLocalToUtc(year, month, day, hour, minute, tz2) {
  let baseUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0)), local = getLocalParts(baseUtc, tz2), targetMs = Date.UTC(year, month - 1, day, hour, minute, 0), shownMs = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, 0), delta = targetMs - shownMs;
  return new Date(baseUtc.getTime() + delta);
}
function nextValueAfter(sorted, val) {
  for (let v10 of sorted)
    if (v10 > val) return { value: v10, wrapped: !1 };
  return { value: sorted[0], wrapped: !0 };
}
function dayMatchesCron(cron, dom, dow) {
  let domOk = cron.domStar || cron.doms.includes(dom), dowOk = cron.dowStar || cron.dows.includes(dow);
  return cron.domStar && cron.dowStar ? !0 : cron.domStar ? dowOk : cron.dowStar ? domOk : domOk || dowOk;
}
function nextFire(cron, after2, tz2) {
  let afterMs = after2.getTime(), t2 = new Date(Math.floor(afterMs / 6e4) * 6e4 + 6e4), limitMs = afterMs + 4 * 366 * 24 * 60 * 60 * 1e3;
  for (let guard = 0; guard < 1e6 && t2.getTime() < limitMs; guard++) {
    let lp2 = getLocalParts(t2, tz2);
    if (!cron.months.includes(lp2.month)) {
      let { value: nm2, wrapped } = nextValueAfter(cron.months, lp2.month), ny = wrapped ? lp2.year + 1 : lp2.year;
      t2 = approxLocalToUtc(ny, nm2, 1, cron.hours[0], cron.minutes[0], tz2), t2.getTime() <= afterMs && (t2 = new Date(afterMs + 6e4));
      continue;
    }
    if (!dayMatchesCron(cron, lp2.day, lp2.dow)) {
      t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day + 1, cron.hours[0], cron.minutes[0], tz2), t2.getTime() <= afterMs && (t2 = new Date(afterMs + 6e4));
      continue;
    }
    if (!cron.hours.includes(lp2.hour)) {
      let { value: nh2, wrapped: hw2 } = nextValueAfter(cron.hours, lp2.hour);
      hw2 ? t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day + 1, cron.hours[0], cron.minutes[0], tz2) : t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day, nh2, cron.minutes[0], tz2), t2.getTime() <= afterMs && (t2 = new Date(afterMs + 6e4));
      continue;
    }
    if (!cron.minutes.includes(lp2.minute)) {
      let { value: nm2, wrapped: mw2 } = nextValueAfter(cron.minutes, lp2.minute);
      if (mw2) {
        let { value: nh2, wrapped: hw2 } = nextValueAfter(cron.hours, lp2.hour);
        hw2 ? t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day + 1, cron.hours[0], cron.minutes[0], tz2) : t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day, nh2, cron.minutes[0], tz2);
      } else
        t2 = approxLocalToUtc(lp2.year, lp2.month, lp2.day, lp2.hour, nm2, tz2);
      t2.getTime() <= afterMs && (t2 = new Date(afterMs + 6e4));
      continue;
    }
    return t2;
  }
  return null;
}
function nextFireTimes(cron, after2, tz2, n) {
  let result2 = [], cursor2 = after2;
  for (; result2.length < n; ) {
    let next = nextFire(cron, cursor2, tz2);
    if (!next) break;
    result2.push(next), cursor2 = next;
  }
  return result2;
}
function kindToCron(kind, spec) {
  if (kind === "once") return ONCE_CRON_SENTINEL;
  if (kind === "manual") return MANUAL_CRON_SENTINEL;
  if (kind === "cron")
    return parseCron(spec), spec.trim();
  let parts = spec.trim().split(/\s+/);
  if (kind === "hourly") {
    if (parts.length !== 1) throw new Error("hourly spec must be a single minute value (0\u201359)");
    let m = parseInt(parts[0], 10);
    if (!Number.isInteger(m) || m < 0 || m > 59) throw new Error(`invalid minute: ${spec}`);
    return `${m} * * * *`;
  }
  if (kind === "daily") {
    if (parts.length !== 2) throw new Error('daily spec must be "M H" (minute and hour)');
    let [m, h] = parts.map((s) => parseInt(s, 10));
    if (!Number.isInteger(m) || m < 0 || m > 59) throw new Error(`invalid minute: ${parts[0]}`);
    if (!Number.isInteger(h) || h < 0 || h > 23) throw new Error(`invalid hour: ${parts[1]}`);
    return `${m} ${h} * * *`;
  }
  if (kind === "weekly") {
    if (parts.length !== 3) throw new Error('weekly spec must be "M H DOW" (minute, hour, day-of-week 0\u20136)');
    let [m, h, dow] = parts.map((s) => parseInt(s, 10));
    if (!Number.isInteger(m) || m < 0 || m > 59) throw new Error(`invalid minute: ${parts[0]}`);
    if (!Number.isInteger(h) || h < 0 || h > 23) throw new Error(`invalid hour: ${parts[1]}`);
    if (!Number.isInteger(dow) || dow < 0 || dow > 6) throw new Error(`invalid day-of-week: ${parts[2]}`);
    return `${m} ${h} * * ${dow}`;
  }
  throw new Error(`unknown schedule kind: ${kind}`);
}
function nextFireForKind(kind, spec, tz2, after2) {
  if (kind === "once") {
    let wall = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/i.exec(spec), target;
    if (wall) {
      let [year, month, day, hour, minute, second] = wall.slice(1, 7).map((value) => Number(value || 0)), ms2 = Number((wall[7] || "").padEnd(3, "0"));
      target = approxLocalToUtc(year, month, day, hour, minute, tz2), target = new Date(target.getTime() + second * 1e3 + ms2);
      let local = getLocalParts(target, tz2), wallMs = Date.UTC(year, month - 1, day, hour, minute, second), shownMs = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
      if (shownMs !== wallMs && (target = new Date(target.getTime() + wallMs - shownMs), local = getLocalParts(target, tz2)), local.year !== year || local.month !== month || local.day !== day || local.hour !== hour || local.minute !== minute || local.second !== second)
        throw new Error("invalid local time in selected timezone");
    } else {
      if (!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(spec)) throw new Error("invalid once spec: expected ISO timestamp");
      target = new Date(spec);
    }
    if (isNaN(target.getTime())) throw new Error(`invalid once spec (not a valid ISO timestamp): ${spec}`);
    return target.getTime() > after2.getTime() ? target : null;
  }
  if (kind === "manual") return null;
  let cronExpr = kindToCron(kind, spec);
  return nextFire(parseCron(cronExpr), after2, tz2);
}
// "manual": only "Run now" starts it.
const MANUAL_CRON_SENTINEL = "__manual__";
/** The latest time in (since, until] at which the expression was due, or null. Looks at the last hour and day first. */
function lastFire(cron, since, until, tz2) {
  for (let back of [36e5, 864e5, 1 / 0]) {
    let from = Math.max(since.getTime(), until.getTime() - back), last = null;
    for (let t2 = nextFire(cron, new Date(from), tz2); t2 && t2 <= until; t2 = nextFire(cron, t2, tz2)) last = t2;
    if (last || from === since.getTime()) return last;
  }
  return null;
}
let ONCE_CRON_SENTINEL, SHORT_WEEKDAY;

    ONCE_CRON_SENTINEL = "__once__";
    SHORT_WEEKDAY = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6
    };

export { MANUAL_CRON_SENTINEL, lastFire, ONCE_CRON_SENTINEL, SHORT_WEEKDAY, approxLocalToUtc, dayMatchesCron, getLocalParts, kindToCron, nextFire, nextFireForKind, nextFireTimes, nextValueAfter, parseCron, parseField };
