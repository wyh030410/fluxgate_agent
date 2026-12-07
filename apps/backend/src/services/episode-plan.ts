// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { ai_exports, getActiveConfigId } from "./ai";
import { buildContinuityContext } from "./continuity";
import { isEpisodeLocked } from "./episode-lock";
import { countEffectiveChars, joinParagraphRange, renderNumberedParagraphs, splitSourceParagraphs } from "./source-text";
import { clearEpisodeStoryboards, markEpisodePlansStale } from "./storyboard-plan";
import { now } from "../utils/response";

var tr2 = (lang, zh2, en) => lang === "en" ? en : zh2, PHASE_KEYS = ["setup", "rising", "turn", "climax", "resolution"], PHASE_LABELS = {
  zh: { setup: "\u5F00\u7AEF", rising: "\u53D1\u5C55", turn: "\u8F6C\u6298", climax: "\u9AD8\u6F6E", resolution: "\u7ED3\u5C40" },
  en: { setup: "Setup", rising: "Rising action", turn: "Turn", climax: "Climax", resolution: "Resolution" }
}, isPhaseKey = (v10) => typeof v10 == "string" && PHASE_KEYS.includes(v10), phaseIndex = (k2) => PHASE_KEYS.indexOf(k2), PLAN_MODES = ["auto", "duration", "count"], CHARS_PER_MINUTE = 500, DURATION_TOLERANCE = 0.15, MAX_SOURCE_CHARS = 2e5, MAX_EPISODES = 500, MAX_REPORTED_ERRORS = 30;
function estimateDurationSec(chars) {
  return chars / CHARS_PER_MINUTE * 60;
}
var PlanningError = class extends Error {
  constructor(message, status2 = 400, reason, details = []) {
    super(message);
    this.status = status2;
    this.reason = reason;
    this.details = details;
  }
  status;
  reason;
  details;
}, planningInFlight = /* @__PURE__ */ new Map();
function beginPlanningRun(dramaId) {
  planningInFlight.set(dramaId, (planningInFlight.get(dramaId) || 0) + 1);
  let ended = !1;
  return () => {
    if (ended) return;
    ended = !0;
    let n = (planningInFlight.get(dramaId) || 1) - 1;
    n > 0 ? planningInFlight.set(dramaId, n) : planningInFlight.delete(dramaId);
  };
}
function isPlanningInFlight(dramaId) {
  return (planningInFlight.get(dramaId) || 0) > 0;
}
function getInFlightPlanDramaIds() {
  let ids2 = [];
  for (let [id, count4] of planningInFlight.entries())
    count4 > 0 && ids2.push(id);
  return ids2;
}
function parseJsonObject(v10) {
  if (v10 && typeof v10 == "object") return v10;
  if (typeof v10 == "string" && v10.trim())
    try {
      let parsed = JSON.parse(v10);
      return parsed && typeof parsed == "object" ? parsed : {};
    } catch {
      return {};
    }
  return {};
}
function normalizePlanSettings(modeRaw, paramsRaw, lang = "zh") {
  let mode = modeRaw == null || modeRaw === "" ? "auto" : modeRaw;
  if (!PLAN_MODES.includes(mode))
    throw new PlanningError(tr2(lang, "\u5206\u96C6\u65B9\u5F0F\u53EA\u80FD\u662F auto / duration / count", "plan_mode must be auto, duration or count"));
  let p = parseJsonObject(paramsRaw);
  if (mode === "auto") return { mode, params: {} };
  if (mode === "duration") {
    let min3 = Number(p.min_minutes), max3 = Number(p.max_minutes);
    if (!Number.isFinite(min3) || !Number.isFinite(max3) || min3 <= 0 || max3 <= 0)
      throw new PlanningError(tr2(lang, "\u6309\u65F6\u957F\u5206\u96C6\u9700\u8981 plan_params.min_minutes \u4E0E max_minutes\uFF08\u6B63\u6570\uFF0C\u5355\u4F4D\u5206\u949F\uFF09", "duration mode needs plan_params.min_minutes and max_minutes (positive minutes)"));
    if (min3 > max3) throw new PlanningError(tr2(lang, "\u6BCF\u96C6\u65F6\u957F\u4E0B\u9650\u4E0D\u80FD\u5927\u4E8E\u4E0A\u9650", "min_minutes cannot exceed max_minutes"));
    if (max3 > 180) throw new PlanningError(tr2(lang, "\u6BCF\u96C6\u65F6\u957F\u4E0A\u9650\u4E0D\u80FD\u8D85\u8FC7 180 \u5206\u949F", "max_minutes cannot exceed 180"));
    return { mode, params: { min_minutes: min3, max_minutes: max3 } };
  }
  let count4 = Number(p.episode_count);
  if (!Number.isInteger(count4) || count4 < 1 || count4 > MAX_EPISODES)
    throw new PlanningError(tr2(lang, `\u6309\u96C6\u6570\u5206\u96C6\u9700\u8981 plan_params.episode_count\uFF081\u2013${MAX_EPISODES} \u7684\u6574\u6570\uFF09`, `count mode needs plan_params.episode_count (integer 1\u2013${MAX_EPISODES})`));
  return { mode, params: { episode_count: count4 } };
}
function readDramaPlanSettings(drama) {
  try {
    return normalizePlanSettings(drama.planMode || "auto", drama.planParams);
  } catch {
    return { mode: "auto", params: {} };
  }
}
function rangeChars(state2, from, to2) {
  return to2 < from ? 0 : state2.prefix[to2 + 1] - state2.prefix[from];
}
function liveEpisodes(conn, dramaId) {
  return conn.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all();
}
function getDrama(dramaId, lang = "zh") {
  let drama = db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
  if (!drama || drama.deletedAt) throw new PlanningError(tr2(lang, "\u9879\u76EE\u4E0D\u5B58\u5728", "Drama not found"), 404);
  return drama;
}
function computeRegions(paragraphCount, paraChars, anchors, lang = "zh") {
  let problems = [], regions = [], prefix = [0];
  for (let c10 of paraChars) prefix.push(prefix[prefix.length - 1] + c10);
  let chars = (from, to2) => to2 < from ? 0 : prefix[to2 + 1] - prefix[from], seen = /* @__PURE__ */ new Set(), prevNumber = 0, prevTo = -1, prevPhase = -1;
  for (let a of anchors) {
    let n = a.episodeNumber;
    if (seen.has(n)) {
      problems.push(tr2(lang, `\u5B58\u5728\u4E24\u4E2A\u5DF2\u9501\u5B9A\u7684\u7B2C ${n} \u96C6\uFF0C\u8BF7\u5148\u89E3\u9501\u5176\u4E2D\u4E00\u4E2A`, `Two locked episodes share number ${n}; unlock one of them first`));
      continue;
    }
    if (seen.add(n), a.sourceFrom == null || a.sourceTo == null) {
      problems.push(tr2(
        lang,
        `\u7B2C ${n} \u96C6\u5DF2\u9501\u5B9A\u4F46\u6CA1\u6709\u539F\u6587\u6BB5\u843D\u533A\u95F4\uFF08\u53EF\u80FD\u662F\u624B\u52A8\u521B\u5EFA\u7684\u96C6\uFF09\uFF0C\u65E0\u6CD5\u4F5C\u4E3A\u89C4\u5212\u951A\u70B9\uFF1B\u8BF7\u5148\u89E3\u9501\u8BE5\u96C6`,
        `Episode ${n} is locked but has no source paragraph range (probably created manually), so it cannot anchor planning; unlock it first`
      ));
      continue;
    }
    if (a.sourceFrom < 0 || a.sourceTo < a.sourceFrom || a.sourceTo >= paragraphCount) {
      problems.push(tr2(
        lang,
        `\u7B2C ${n} \u96C6\uFF08\u5DF2\u9501\u5B9A\uFF09\u7684\u539F\u6587\u533A\u95F4 [${a.sourceFrom}, ${a.sourceTo}] \u4E0E\u5F53\u524D\u539F\u6587\uFF08\u5171 ${paragraphCount} \u6BB5\uFF09\u4E0D\u7B26\uFF1B\u8BF7\u5148\u89E3\u9501\u8BE5\u96C6`,
        `Locked episode ${n} has source range [${a.sourceFrom}, ${a.sourceTo}], which does not fit the current source (${paragraphCount} paragraphs); unlock it first`
      ));
      continue;
    }
    if (a.sourceFrom <= prevTo) {
      problems.push(tr2(
        lang,
        `\u9501\u5B9A\u96C6\u7684\u539F\u6587\u533A\u95F4\u91CD\u53E0\u6216\u5012\u5E8F\uFF08\u7B2C ${n} \u96C6\u4ECE\u7B2C ${a.sourceFrom} \u6BB5\u5F00\u59CB\uFF0C\u4F46\u524D\u9762\u7684\u9501\u5B9A\u96C6\u5DF2\u7528\u5230\u7B2C ${prevTo} \u6BB5\uFF09\uFF1B\u8BF7\u5148\u89E3\u9501\u76F8\u5173\u96C6`,
        `Locked episodes overlap or are out of order (episode ${n} starts at paragraph ${a.sourceFrom}, but an earlier locked episode ends at ${prevTo}); unlock them first`
      ));
      continue;
    }
    if (isPhaseKey(a.phaseKey)) {
      let idx = phaseIndex(a.phaseKey);
      idx < prevPhase && problems.push(tr2(
        lang,
        `\u9501\u5B9A\u96C6\u7684\u5267\u60C5\u9636\u6BB5\u5012\u5E8F\uFF08\u7B2C ${n} \u96C6\u4E3A\u300C${PHASE_LABELS.zh[a.phaseKey]}\u300D\uFF0C\u5728\u66F4\u9760\u540E\u7684\u9636\u6BB5\u4E4B\u540E\uFF09\uFF1B\u8BF7\u5148\u89E3\u9501\u76F8\u5173\u96C6`,
        `Locked episodes have phases out of order (episode ${n} is "${a.phaseKey}" after a later phase); unlock them first`
      )), prevPhase = Math.max(prevPhase, idx);
    }
    let count4 = n - prevNumber - 1, paraFrom = prevTo + 1, paraTo = a.sourceFrom - 1, len = paraTo - paraFrom + 1;
    (count4 > 0 || len > 0) && (regions.push({ kind: "fixed", startNumber: prevNumber + 1, count: count4, paraFrom, paraTo, paragraphCount: len, chars: chars(paraFrom, paraTo) }), count4 === 0 && len > 0 ? problems.push(tr2(
      lang,
      `\u539F\u6587\u7B2C ${paraFrom}\u2013${paraTo} \u6BB5\u5939\u5728\u5DF2\u9501\u5B9A\u7684\u7B2C ${prevNumber || "\uFF08\u5F00\u5934\uFF09"} \u96C6\u4E0E\u7B2C ${n} \u96C6\u4E4B\u95F4\uFF0C\u6CA1\u6709\u96C6\u53EF\u4EE5\u627F\u8F7D\uFF1B\u8BF7\u5148\u89E3\u9501\u76F8\u90BB\u7684\u9501\u5B9A\u96C6`,
      `Source paragraphs ${paraFrom}\u2013${paraTo} sit between locked episodes with no free episode number to hold them; unlock an adjacent locked episode first`
    )) : count4 > 0 && len < count4 && problems.push(tr2(
      lang,
      `\u7B2C ${prevNumber + 1}\u2013${n - 1} \u96C6\uFF08\u5171 ${count4} \u96C6\uFF09\u5939\u5728\u9501\u5B9A\u96C6\u4E4B\u95F4\uFF0C\u4F46\u53EA\u6709 ${Math.max(0, len)} \u6BB5\u539F\u6587\u53EF\u5206\uFF0C\u6BCF\u96C6\u81F3\u5C11\u9700\u8981 1 \u6BB5\uFF1B\u8BF7\u5148\u89E3\u9501\u76F8\u90BB\u7684\u9501\u5B9A\u96C6`,
      `Episodes ${prevNumber + 1}\u2013${n - 1} (${count4}) sit between locked episodes but only ${Math.max(0, len)} paragraphs are available; each episode needs at least one`
    ))), prevNumber = n, prevTo = a.sourceTo;
  }
  let openFrom = prevTo + 1, openTo = paragraphCount - 1;
  return openTo >= openFrom && regions.push({ kind: "open", startNumber: prevNumber + 1, count: null, paraFrom: openFrom, paraTo: openTo, paragraphCount: openTo - openFrom + 1, chars: chars(openFrom, openTo) }), { regions, problems, prefix, lastAnchorNumber: prevNumber };
}
function loadPlanningState(dramaId, lang = "zh") {
  let drama = getDrama(dramaId, lang), paragraphs = splitSourceParagraphs(drama.sourceText), paraChars = paragraphs.map((p) => countEffectiveChars(p)), episodes2 = liveEpisodes(db, dramaId), anchors = episodes2.filter((ep2) => isEpisodeLocked(ep2)), { regions, problems, prefix, lastAnchorNumber } = computeRegions(paragraphs.length, paraChars, anchors, lang);
  return { drama, paragraphs, paraChars, prefix, episodes: episodes2, anchors, regions, lastAnchorNumber, problems };
}
function largestRemainder(weights, total2) {
  let sum2 = weights.reduce((a, b) => a + Math.max(0, b), 0);
  if (total2 <= 0 || sum2 <= 0) return weights.map(() => 0);
  let raw2 = weights.map((w) => Math.max(0, w) / sum2 * total2), out2 = raw2.map((r) => Math.floor(r + 1e-9)), left = total2 - out2.reduce((a, b) => a + b, 0), order = raw2.map((r, i) => ({ i, frac: r - Math.floor(r + 1e-9) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k2 = 0; left > 0 && order.length; k2 = (k2 + 1) % order.length, left--) out2[order[k2].i]++;
  return out2;
}
function computeTargetCounts(targets, total2, lockedCounts = {}) {
  let weights = PHASE_KEYS.map((k2) => Math.max(0, Number(targets[k2]) || 0)), locked = PHASE_KEYS.map((k2) => Math.max(0, lockedCounts[k2] || 0)), fixed = /* @__PURE__ */ new Set(), counts = largestRemainder(weights, total2);
  for (let guard = 0; guard < PHASE_KEYS.length + 1; guard++) {
    let violators = PHASE_KEYS.map((_11, i) => i).filter((i) => !fixed.has(i) && counts[i] < locked[i]);
    if (!violators.length) break;
    violators.forEach((i) => fixed.add(i));
    let remaining = total2 - [...fixed].reduce((a, i) => a + locked[i], 0), freeWeights = weights.map((w, i) => fixed.has(i) ? 0 : w), freeSum = freeWeights.reduce((a, b) => a + b, 0);
    counts = (freeSum > 0 ? largestRemainder(freeWeights, Math.max(0, remaining)) : largestRemainder(weights.map((w, i) => fixed.has(i) ? w || 1 : 0), Math.max(0, remaining))).map((d, i) => fixed.has(i) ? locked[i] + (freeSum > 0 ? 0 : d) : d);
  }
  return Object.fromEntries(PHASE_KEYS.map((k2, i) => [k2, counts[i]]));
}
function targetCountsFitAnchors(counts, anchors) {
  let ranges = /* @__PURE__ */ new Map(), cum = 0;
  for (let k2 of PHASE_KEYS)
    ranges.set(k2, [cum + 1, cum + counts[k2]]), cum += counts[k2];
  return anchors.every((a) => {
    if (!isPhaseKey(a.phaseKey)) return !0;
    let [lo2, hi2] = ranges.get(a.phaseKey);
    return a.episodeNumber >= lo2 && a.episodeNumber <= hi2;
  });
}
function isPartitionFeasible(values2, lo2, hi2, count4) {
  let n = values2.length;
  if (n === 0) return count4 === null || count4 === 0;
  if (count4 !== null && (count4 < 1 || count4 > n)) return !1;
  let prefix = [0];
  for (let v10 of values2) prefix.push(prefix[prefix.length - 1] + v10);
  if (count4 === null) {
    let reach = new Uint8Array(n + 1);
    reach[0] = 1;
    for (let i = 1; i <= n; i++)
      for (let j10 = i - 1; j10 >= 0; j10--) {
        let s = prefix[i] - prefix[j10];
        if (s > hi2) break;
        if (s >= lo2 && reach[j10]) {
          reach[i] = 1;
          break;
        }
      }
    return reach[n] === 1;
  }
  let prev = new Uint8Array(n + 1);
  prev[0] = 1;
  for (let k2 = 1; k2 <= count4; k2++) {
    let cur = new Uint8Array(n + 1);
    for (let i = k2; i <= n; i++)
      for (let j10 = i - 1; j10 >= k2 - 1; j10--) {
        let s = prefix[i] - prefix[j10];
        if (s > hi2) break;
        if (s >= lo2 && prev[j10]) {
          cur[i] = 1;
          break;
        }
      }
    prev = cur;
  }
  return prev[n] === 1;
}
function durationBoundsSec(params) {
  return {
    lo: (params.min_minutes || 0) * 60 * (1 - DURATION_TOLERANCE),
    hi: (params.max_minutes || 0) * 60 * (1 + DURATION_TOLERANCE)
  };
}
function lockedCountsByPhase(anchors) {
  let out2 = {};
  for (let a of anchors) isPhaseKey(a.phaseKey) && (out2[a.phaseKey] = (out2[a.phaseKey] || 0) + 1);
  return out2;
}
function readTargetShares(dramaId) {
  let rows = db.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).all(), out2 = {}, any2 = !1;
  for (let r of rows)
    isPhaseKey(r.phaseKey) && r.targetSharePct != null && (out2[r.phaseKey] = r.targetSharePct, any2 = !0);
  return any2 ? out2 : null;
}
function resolvePlanOptions(state2, input2, lang = "zh") {
  let problems = [], options4 = {
    mode: input2.mode,
    params: input2.params,
    useTargetShares: !!input2.useTargetShares,
    totalEpisodes: null,
    openCount: null,
    targetCounts: null,
    targetsStrict: !0
  };
  if (state2.paragraphs.length || problems.push(tr2(lang, "\u8BF7\u5148\u5BFC\u5165\u539F\u6587", "Import the source text first")), input2.mode === "count" && (options4.totalEpisodes = input2.params.episode_count), options4.useTargetShares) {
    options4.totalEpisodes == null && (state2.episodes.length || problems.push(tr2(lang, "\u8BF7\u5148\u5B8C\u6210\u4E00\u6B21\u5206\u96C6\u89C4\u5212\uFF0C\u518D\u6309\u76EE\u6807\u5360\u6BD4\u91CD\u65B0\u89C4\u5212", "Run a plan first before re-planning by target shares")), options4.totalEpisodes = state2.episodes.length);
    let targets = readTargetShares(state2.drama.id);
    targets ? options4.totalEpisodes && (options4.targetCounts = computeTargetCounts(targets, options4.totalEpisodes, lockedCountsByPhase(state2.anchors)), options4.targetsStrict = targetCountsFitAnchors(options4.targetCounts, state2.anchors)) : problems.push(tr2(lang, "\u8FD8\u6CA1\u6709\u8BBE\u7F6E\u5267\u60C5\u9636\u6BB5\u7684\u76EE\u6807\u5360\u6BD4", "No target phase shares have been set"));
  }
  let open2 = state2.regions.find((r) => r.kind === "open");
  if (options4.totalEpisodes != null) {
    let openCount = options4.totalEpisodes - state2.lastAnchorNumber;
    options4.openCount = openCount, openCount < 0 ? problems.push(tr2(
      lang,
      `\u603B\u96C6\u6570 ${options4.totalEpisodes} \u5C0F\u4E8E\u6700\u540E\u4E00\u4E2A\u9501\u5B9A\u96C6\u7684\u96C6\u53F7 ${state2.lastAnchorNumber}`,
      `Total episodes ${options4.totalEpisodes} is less than the last locked episode number ${state2.lastAnchorNumber}`
    )) : open2 && openCount < 1 ? problems.push(tr2(
      lang,
      `\u6700\u540E\u4E00\u4E2A\u9501\u5B9A\u96C6\u4E4B\u540E\u8FD8\u6709 ${open2.paragraphCount} \u6BB5\u539F\u6587\uFF0C\u81F3\u5C11\u9700\u8981 1 \u96C6\uFF0C\u603B\u96C6\u6570\u81F3\u5C11\u4E3A ${state2.lastAnchorNumber + 1}`,
      `${open2.paragraphCount} paragraphs follow the last locked episode, so at least ${state2.lastAnchorNumber + 1} episodes are needed`
    )) : open2 && openCount > open2.paragraphCount ? problems.push(tr2(
      lang,
      `\u6700\u540E\u4E00\u4E2A\u9501\u5B9A\u96C6\u4E4B\u540E\u53EA\u6709 ${open2.paragraphCount} \u6BB5\u539F\u6587\uFF0C\u6700\u591A\u518D\u5206 ${open2.paragraphCount} \u96C6\uFF08\u603B\u96C6\u6570\u6700\u591A ${state2.lastAnchorNumber + open2.paragraphCount}\uFF09`,
      `Only ${open2.paragraphCount} paragraphs follow the last locked episode, so at most ${state2.lastAnchorNumber + open2.paragraphCount} episodes are possible`
    )) : !open2 && openCount > 0 && problems.push(tr2(
      lang,
      "\u539F\u6587\u5DF2\u5168\u90E8\u88AB\u9501\u5B9A\u96C6\u8986\u76D6\uFF0C\u4E0D\u80FD\u518D\u65B0\u589E\u96C6\uFF1B\u8BF7\u5148\u300C\u7EED\u5199\u65B0\u5267\u60C5\u300D\u8FFD\u52A0\u539F\u6587",
      "All source text is covered by locked episodes; append new source text before adding episodes"
    )), open2 && (open2.count = openCount);
  }
  if (input2.mode === "duration") {
    let { lo: lo2, hi: hi2 } = durationBoundsSec(input2.params);
    for (let r of state2.regions) {
      let secs = state2.paraChars.slice(r.paraFrom, r.paraTo + 1).map((c10) => estimateDurationSec(c10));
      r.durationFeasible = isPartitionFeasible(secs, lo2, hi2, r.count);
    }
  }
  return { options: options4, problems: [...state2.problems, ...problems] };
}
var isInt2 = (v10) => typeof v10 == "number" && Number.isInteger(v10);
function validateEpisodePlan(state2, input2, options4, lang = "zh") {
  let errors = [], warnings = [], P2 = state2.paragraphs.length, anchorsByNumber = new Map(state2.anchors.map((a) => [a.episodeNumber, a])), raw2 = Array.isArray(input2?.episodes) ? input2.episodes : [];
  raw2.length || errors.push(tr2(lang, "episodes \u4E0D\u80FD\u4E3A\u7A7A", "episodes must not be empty"));
  let entries = [], seen = /* @__PURE__ */ new Set();
  for (let e10 of raw2) {
    let n = e10?.episode_number;
    if (!isInt2(n) || n < 1) {
      errors.push(tr2(lang, `episode_number \u5FC5\u987B\u662F\u4ECE 1 \u5F00\u59CB\u7684\u6574\u6570\uFF08\u6536\u5230 ${JSON.stringify(n)}\uFF09`, `episode_number must be an integer starting at 1 (got ${JSON.stringify(n)})`));
      continue;
    }
    let anchor = anchorsByNumber.get(n);
    if (anchor) {
      (e10.source_from !== anchor.sourceFrom || e10.source_to !== anchor.sourceTo) && errors.push(tr2(
        lang,
        `\u7B2C ${n} \u96C6\u5DF2\u9501\u5B9A\uFF0C\u4E0D\u80FD\u4FEE\u6539\uFF1B\u8BF7\u4ECE episodes \u4E2D\u53BB\u6389\u5B83\uFF08\u5B83\u56FA\u5B9A\u5360\u7528\u539F\u6587\u7B2C ${anchor.sourceFrom}\u2013${anchor.sourceTo} \u6BB5\uFF09`,
        `Episode ${n} is locked and cannot change; remove it from episodes (it permanently covers paragraphs ${anchor.sourceFrom}\u2013${anchor.sourceTo})`
      ));
      continue;
    }
    if (seen.has(n)) {
      errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u51FA\u73B0\u4E86\u4E0D\u6B62\u4E00\u6B21`, `Episode ${n} appears more than once`));
      continue;
    }
    if (seen.add(n), typeof e10.title == "string" && e10.title.trim() || errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u7F3A\u5C11 title`, `Episode ${n}: title is required`)), isPhaseKey(e10.phase_key) || errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u7684 phase_key \u65E0\u6548\uFF08\u53EA\u80FD\u662F ${PHASE_KEYS.join("/")}\uFF09`, `Episode ${n}: phase_key must be one of ${PHASE_KEYS.join("/")}`)), !isInt2(e10.source_from) || !isInt2(e10.source_to)) {
      errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u7684 source_from / source_to \u5FC5\u987B\u662F\u6574\u6570\u6BB5\u843D\u5E8F\u53F7`, `Episode ${n}: source_from / source_to must be integer paragraph indices`));
      continue;
    }
    if (e10.source_from > e10.source_to) {
      errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u7684 source_from\uFF08${e10.source_from}\uFF09\u5927\u4E8E source_to\uFF08${e10.source_to}\uFF09`, `Episode ${n}: source_from (${e10.source_from}) is greater than source_to (${e10.source_to})`));
      continue;
    }
    if (e10.source_from < 0 || e10.source_to >= P2) {
      errors.push(tr2(lang, `\u7B2C ${n} \u96C6\u7684\u533A\u95F4 [${e10.source_from}, ${e10.source_to}] \u8D85\u51FA\u539F\u6587\u8303\u56F4\uFF08\u6BB5\u843D\u5E8F\u53F7 0\u2013${P2 - 1}\uFF09`, `Episode ${n}: range [${e10.source_from}, ${e10.source_to}] is outside the source (paragraphs 0\u2013${P2 - 1})`));
      continue;
    }
    entries.push(e10);
  }
  let allNumbers = [.../* @__PURE__ */ new Set([...entries.map((e10) => e10.episode_number), ...state2.anchors.map((a) => a.episodeNumber)])].sort((a, b) => a - b), N10 = allNumbers.length ? allNumbers[allNumbers.length - 1] : 0, missing = [];
  for (let i = 1; i <= N10; i++) !allNumbers.includes(i) && !raw2.some((e10) => e10?.episode_number === i) && missing.push(i);
  missing.length && errors.push(tr2(lang, `\u96C6\u53F7\u5FC5\u987B\u4ECE 1 \u8D77\u8FDE\u7EED\uFF0C\u7F3A\u5C11\u7B2C ${missing.slice(0, 10).join("\u3001")} \u96C6`, `Episode numbers must be continuous from 1; missing ${missing.slice(0, 10).join(", ")}`));
  let byNumber = new Map(entries.map((e10) => [e10.episode_number, e10]));
  for (let r of state2.regions) {
    let regionEntries;
    if (r.kind === "fixed") {
      regionEntries = [];
      for (let k2 = 0; k2 < (r.count || 0); k2++) {
        let n = r.startNumber + k2, e10 = byNumber.get(n);
        e10 ? regionEntries.push(e10) : missing.includes(n) || errors.push(tr2(
          lang,
          `\u7B2C ${n} \u96C6\u4F4D\u4E8E\u9501\u5B9A\u96C6\u4E4B\u95F4\uFF08\u7B2C ${r.startNumber}\u2013${r.startNumber + (r.count || 0) - 1} \u96C6\u56FA\u5B9A\u4E3A ${r.count} \u96C6\uFF09\uFF0C\u5FC5\u987B\u51FA\u73B0\u5728\u89C4\u5212\u91CC`,
          `Episode ${n} lies between locked episodes (episodes ${r.startNumber}\u2013${r.startNumber + (r.count || 0) - 1} are fixed at ${r.count}); it must be in the plan`
        ));
      }
    } else
      regionEntries = entries.filter((e10) => e10.episode_number >= r.startNumber).sort((a, b) => a.episode_number - b.episode_number), regionEntries.length || errors.push(tr2(
        lang,
        `\u539F\u6587\u7B2C ${r.paraFrom}\u2013${r.paraTo} \u6BB5\u8FD8\u6CA1\u6709\u5206\u5230\u4EFB\u4F55\u96C6\uFF08\u4ECE\u7B2C ${r.startNumber} \u96C6\u5F00\u59CB\uFF09`,
        `Paragraphs ${r.paraFrom}\u2013${r.paraTo} are not assigned to any episode (starting at episode ${r.startNumber})`
      )), r.count != null && regionEntries.length !== r.count && errors.push(tr2(
        lang,
        `\u7B2C ${state2.lastAnchorNumber + 1} \u96C6\u8D77\u5E94\u6070\u597D\u5206 ${r.count} \u96C6\uFF08\u603B\u96C6\u6570 ${state2.lastAnchorNumber + r.count}\uFF09\uFF0C\u5B9E\u9645 ${regionEntries.length} \u96C6`,
        `Exactly ${r.count} episodes are required from episode ${state2.lastAnchorNumber + 1} (total ${state2.lastAnchorNumber + r.count}); got ${regionEntries.length}`
      ));
    let expectedFrom = r.paraFrom;
    for (let e10 of regionEntries)
      e10.source_from !== expectedFrom && errors.push(expectedFrom === r.paraFrom ? tr2(
        lang,
        `\u7B2C ${e10.episode_number} \u96C6\u5E94\u4ECE\u7B2C ${expectedFrom} \u6BB5\u5F00\u59CB\uFF08\u8BE5\u533A\u57DF\u7684\u7B2C\u4E00\u6BB5\uFF09\uFF0C\u5B9E\u9645\u4ECE\u7B2C ${e10.source_from} \u6BB5\u5F00\u59CB`,
        `Episode ${e10.episode_number} must start at paragraph ${expectedFrom} (first paragraph of its region), but starts at ${e10.source_from}`
      ) : tr2(
        lang,
        `\u7B2C ${e10.episode_number} \u96C6\u5E94\u4ECE\u7B2C ${expectedFrom} \u6BB5\u5F00\u59CB\uFF08\u7D27\u63A5\u4E0A\u4E00\u96C6\u7684\u7ED3\u5C3E\uFF09\uFF0C\u5B9E\u9645\u4ECE\u7B2C ${e10.source_from} \u6BB5\u5F00\u59CB\uFF1B\u6BB5\u843D\u4E0D\u80FD\u9057\u6F0F\u6216\u91CD\u53E0`,
        `Episode ${e10.episode_number} must start at paragraph ${expectedFrom} (right after the previous episode), but starts at ${e10.source_from}; paragraphs must not be skipped or overlap`
      )), expectedFrom = e10.source_to + 1;
    if (regionEntries.length && expectedFrom !== r.paraTo + 1) {
      let last2 = regionEntries[regionEntries.length - 1];
      errors.push(tr2(
        lang,
        `\u7B2C ${last2.episode_number} \u96C6\u5E94\u7ED3\u675F\u4E8E\u7B2C ${r.paraTo} \u6BB5\uFF08${r.kind === "open" ? "\u539F\u6587\u6700\u540E\u4E00\u6BB5" : "\u4E0B\u4E00\u4E2A\u9501\u5B9A\u96C6\u4E4B\u524D\u7684\u6700\u540E\u4E00\u6BB5"}\uFF09\uFF0C\u5B9E\u9645\u7ED3\u675F\u4E8E\u7B2C ${last2.source_to} \u6BB5`,
        `Episode ${last2.episode_number} must end at paragraph ${r.paraTo} (${r.kind === "open" ? "the last paragraph" : "the last paragraph before the next locked episode"}), but ends at ${last2.source_to}`
      ));
    }
  }
  if (!state2.regions.find((r) => r.kind === "open")) {
    let extra = entries.filter((e10) => e10.episode_number > state2.lastAnchorNumber);
    extra.length && errors.push(tr2(
      lang,
      `\u7B2C ${state2.lastAnchorNumber} \u96C6\u4E4B\u540E\u5DF2\u6CA1\u6709\u5269\u4F59\u539F\u6587\uFF0C\u4E0D\u80FD\u518D\u65B0\u589E\u7B2C ${extra.map((e10) => e10.episode_number).join("\u3001")} \u96C6`,
      `No source text remains after episode ${state2.lastAnchorNumber}; episodes ${extra.map((e10) => e10.episode_number).join(", ")} cannot be added`
    ));
  }
  let combined = [], existingUnlocked = /* @__PURE__ */ new Map();
  for (let ep2 of state2.episodes) !isEpisodeLocked(ep2) && !existingUnlocked.has(ep2.episodeNumber) && existingUnlocked.set(ep2.episodeNumber, ep2);
  for (let a of state2.anchors) {
    let from = a.sourceFrom ?? 0, to2 = a.sourceTo ?? -1, chars = rangeChars(state2, from, to2);
    combined.push({
      episodeNumber: a.episodeNumber,
      locked: !0,
      existingId: a.id,
      title: a.title,
      summary: a.summary || "",
      phaseKey: isPhaseKey(a.phaseKey) ? a.phaseKey : null,
      sourceFrom: from,
      sourceTo: to2,
      chars,
      estimatedSec: estimateDurationSec(chars),
      targetDurationSec: a.targetDurationSec ?? Math.round(estimateDurationSec(chars))
    });
  }
  for (let e10 of entries) {
    let chars = rangeChars(state2, e10.source_from, e10.source_to), est = estimateDurationSec(chars), t2 = Number(e10.target_duration_sec);
    combined.push({
      episodeNumber: e10.episode_number,
      locked: !1,
      existingId: existingUnlocked.get(e10.episode_number)?.id ?? null,
      title: String(e10.title || "").trim(),
      summary: String(e10.summary || "").trim(),
      phaseKey: isPhaseKey(e10.phase_key) ? e10.phase_key : null,
      sourceFrom: e10.source_from,
      sourceTo: e10.source_to,
      chars,
      estimatedSec: est,
      targetDurationSec: Number.isFinite(t2) && t2 >= 10 && t2 <= 7200 ? Math.round(t2) : Math.round(est)
    });
  }
  combined.sort((a, b) => a.episodeNumber - b.episodeNumber);
  let maxPhase = -1, maxPhaseEp = null;
  for (let ep2 of combined) {
    if (!ep2.phaseKey) continue;
    let idx = phaseIndex(ep2.phaseKey);
    if (idx < maxPhase && maxPhaseEp && (!ep2.locked || !maxPhaseEp.locked)) {
      let L10 = PHASE_LABELS[lang];
      errors.push(tr2(
        lang,
        `\u5267\u60C5\u9636\u6BB5\u4E0D\u80FD\u5012\u5E8F\uFF1A\u7B2C ${ep2.episodeNumber} \u96C6\u4E3A\u300C${L10[ep2.phaseKey]}\u300D\uFF0C\u4F46\u524D\u9762\u7684\u7B2C ${maxPhaseEp.episodeNumber} \u96C6\u5DF2\u662F\u300C${L10[maxPhaseEp.phaseKey]}\u300D\uFF08\u987A\u5E8F\uFF1A\u5F00\u7AEF\u2192\u53D1\u5C55\u2192\u8F6C\u6298\u2192\u9AD8\u6F6E\u2192\u7ED3\u5C40\uFF09`,
        `Phases must not go backwards: episode ${ep2.episodeNumber} is "${ep2.phaseKey}" but earlier episode ${maxPhaseEp.episodeNumber} is already "${maxPhaseEp.phaseKey}" (order: ${PHASE_KEYS.join(" \u2192 ")})`
      ));
    }
    idx > maxPhase && (maxPhase = idx, maxPhaseEp = ep2);
  }
  let phaseInputs = Array.isArray(input2?.phases) ? input2.phases : [], phases = [], phaseSeen = /* @__PURE__ */ new Set();
  for (let p of phaseInputs) {
    if (!isPhaseKey(p?.phase_key)) {
      errors.push(tr2(lang, `phases \u4E2D\u7684 phase_key \u65E0\u6548\uFF1A${JSON.stringify(p?.phase_key)}`, `Invalid phase_key in phases: ${JSON.stringify(p?.phase_key)}`));
      continue;
    }
    if (phaseSeen.has(p.phase_key)) {
      errors.push(tr2(lang, `phases \u4E2D\u9636\u6BB5 ${p.phase_key} \u91CD\u590D`, `Phase ${p.phase_key} appears twice in phases`));
      continue;
    }
    phaseSeen.add(p.phase_key), typeof p.title == "string" && p.title.trim() || errors.push(tr2(lang, `\u9636\u6BB5 ${p.phase_key} \u7F3A\u5C11 title`, `Phase ${p.phase_key}: title is required`)), phases.push({ phaseKey: p.phase_key, title: String(p.title || "").trim(), summary: String(p.summary || "").trim() });
  }
  let usedByPlan = new Set(combined.filter((e10) => !e10.locked && e10.phaseKey).map((e10) => e10.phaseKey));
  for (let k2 of usedByPlan)
    phaseSeen.has(k2) || errors.push(tr2(
      lang,
      `\u9636\u6BB5 ${k2}\uFF08${PHASE_LABELS.zh[k2]}\uFF09\u6709\u96C6\uFF0C\u4F46 phases \u91CC\u7F3A\u5C11\u5B83\u7684 title \u4E0E summary`,
      `Phase ${k2} has episodes but is missing from phases (title and summary required)`
    ));
  let usedAll = new Set(combined.filter((e10) => e10.phaseKey).map((e10) => e10.phaseKey));
  for (let p of phases)
    usedAll.has(p.phaseKey) || warnings.push(tr2(lang, `\u9636\u6BB5 ${p.phaseKey} \u6CA1\u6709\u4EFB\u4F55\u96C6\uFF0C\u5DF2\u5FFD\u7565\u5176\u6807\u9898`, `Phase ${p.phaseKey} has no episodes; its title is ignored`));
  if (options4.mode === "duration") {
    let { lo: lo2, hi: hi2 } = durationBoundsSec(options4.params);
    for (let ep2 of combined) {
      if (ep2.locked || ep2.estimatedSec >= lo2 && ep2.estimatedSec <= hi2) continue;
      let region = state2.regions.find((r) => ep2.sourceFrom >= r.paraFrom && ep2.sourceTo <= r.paraTo), singleParagraph = ep2.sourceFrom === ep2.sourceTo, msg = tr2(
        lang,
        `\u7B2C ${ep2.episodeNumber} \u96C6\u9884\u8BA1 ${Math.round(ep2.estimatedSec)} \u79D2\uFF08${ep2.chars} \u5B57 \xF7 ${CHARS_PER_MINUTE} \u5B57/\u5206\u949F\uFF09\uFF0C\u4E0D\u5728 ${Math.round(lo2)}\u2013${Math.round(hi2)} \u79D2\u5185\uFF08${options4.params.min_minutes}\u2013${options4.params.max_minutes} \u5206\u949F \xB1${DURATION_TOLERANCE * 100}%\uFF09\uFF1B\u8BF7\u8C03\u6574\u6BB5\u843D\u8FB9\u754C`,
        `Episode ${ep2.episodeNumber} is estimated at ${Math.round(ep2.estimatedSec)}s (${ep2.chars} chars \xF7 ${CHARS_PER_MINUTE} chars/min), outside ${Math.round(lo2)}\u2013${Math.round(hi2)}s (${options4.params.min_minutes}\u2013${options4.params.max_minutes} min \xB1${DURATION_TOLERANCE * 100}%); adjust the paragraph boundaries`
      );
      region?.durationFeasible === !1 || singleParagraph && ep2.estimatedSec > hi2 ? warnings.push(msg) : errors.push(msg);
    }
  }
  if (options4.targetCounts) {
    let actual = Object.fromEntries(PHASE_KEYS.map((k2) => [k2, 0]));
    for (let ep2 of combined) ep2.phaseKey && actual[ep2.phaseKey]++;
    let diffs = PHASE_KEYS.filter((k2) => actual[k2] !== options4.targetCounts[k2]);
    if (diffs.length) {
      let msg = tr2(
        lang,
        `\u5404\u9636\u6BB5\u96C6\u6570\u4E0E\u76EE\u6807\u4E0D\u7B26\uFF1A${diffs.map((k2) => `${PHASE_LABELS.zh[k2]}\u5E94\u4E3A ${options4.targetCounts[k2]} \u96C6\uFF08\u5B9E\u9645 ${actual[k2]}\uFF09`).join("\uFF1B")}`,
        `Phase episode counts differ from the targets: ${diffs.map((k2) => `${k2} should have ${options4.targetCounts[k2]} (got ${actual[k2]})`).join("; ")}`
      );
      options4.targetsStrict ? errors.push(msg) : warnings.push(msg);
    }
  }
  return {
    ok: errors.length === 0,
    errors: errors.slice(0, MAX_REPORTED_ERRORS),
    warnings,
    episodes: combined,
    phases
  };
}
async function activeConfigIds() {
  try {
    let { getActiveConfigId: getActiveConfigId2 } = await Promise.resolve().then(() => (init_ai(), ai_exports));
    return { image: await getActiveConfigId2("image"), video: await getActiveConfigId2("video") };
  } catch {
    return { image: null, video: null };
  }
}
async function applyEpisodePlan(dramaId, validated, settings, lang = "zh") {
  if (!validated.ok) throw new PlanningError(tr2(lang, "\u89C4\u5212\u672A\u901A\u8FC7\u6821\u9A8C", "The plan did not pass validation"), 422, void 0, validated.errors);
  let configs = await activeConfigIds(), ts2 = now();
  return db.transaction((tx) => {
    let drama = tx.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
    if (!drama) throw new PlanningError(tr2(lang, "\u9879\u76EE\u4E0D\u5B58\u5728", "Drama not found"), 404);
    let paragraphs = splitSourceParagraphs(drama.sourceText), episodes2 = liveEpisodes(tx, dramaId), lockedNow = episodes2.filter((ep2) => isEpisodeLocked(ep2)), lockedPlanned = validated.episodes.filter((e10) => e10.locked).map((e10) => e10.existingId).sort();
    if (lockedNow.map((e10) => e10.id).sort().join(",") !== lockedPlanned.join(","))
      throw new PlanningError(tr2(lang, "\u89C4\u5212\u671F\u95F4\u6709\u96C6\u7684\u9501\u5B9A\u72B6\u6001\u53D1\u751F\u4E86\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u89C4\u5212", "Episode lock states changed during planning; run the plan again"), 409, "episode_locked");
    let unlockedByNumber = /* @__PURE__ */ new Map(), surplus = [];
    for (let ep2 of episodes2)
      isEpisodeLocked(ep2) || (unlockedByNumber.has(ep2.episodeNumber) ? surplus.push(ep2) : unlockedByNumber.set(ep2.episodeNumber, ep2));
    let sbCounts = storyboardCountMap(tx, episodes2.map((e10) => e10.id)), result2 = { episodes: [], cleared: [], deleted: [], total_episodes: validated.episodes.length }, plannedUnlocked = new Set(validated.episodes.filter((e10) => !e10.locked).map((e10) => e10.episodeNumber));
    for (let e10 of validated.episodes) {
      if (e10.locked) {
        result2.episodes.push({ id: e10.existingId, episode_number: e10.episodeNumber, title: e10.title, phase_key: e10.phaseKey, source_from: e10.sourceFrom, source_to: e10.sourceTo, target_duration_sec: e10.targetDurationSec, change: "locked" });
        continue;
      }
      let content = joinParagraphRange(paragraphs, e10.sourceFrom, e10.sourceTo), existing = unlockedByNumber.get(e10.episodeNumber);
      if (!existing) {
        let row = tx.insert(schema_exports.episodes).values({
          dramaId,
          episodeNumber: e10.episodeNumber,
          title: e10.title,
          content,
          summary: e10.summary,
          phaseKey: e10.phaseKey,
          targetDurationSec: e10.targetDurationSec,
          sourceFrom: e10.sourceFrom,
          sourceTo: e10.sourceTo,
          imageConfigId: configs.image,
          videoConfigId: configs.video,
          createdAt: ts2,
          updatedAt: ts2
        }).returning().get();
        result2.episodes.push({ id: row.id, episode_number: e10.episodeNumber, title: e10.title, phase_key: e10.phaseKey, source_from: e10.sourceFrom, source_to: e10.sourceTo, target_duration_sec: e10.targetDurationSec, change: "created" });
        continue;
      }
      let rangeChanged = existing.sourceFrom !== e10.sourceFrom || existing.sourceTo !== e10.sourceTo;
      if (rangeChanged) {
        let hadScript = !!existing.scriptContent?.trim(), sbCount = sbCounts.get(existing.id) || 0;
        (hadScript || sbCount) && result2.cleared.push({ episode_id: existing.id, episode_number: e10.episodeNumber, had_script: hadScript, storyboard_count: sbCount }), clearEpisodeStoryboards(tx, existing.id), tx.update(schema_exports.episodes).set({
          title: e10.title,
          summary: e10.summary,
          phaseKey: e10.phaseKey,
          targetDurationSec: e10.targetDurationSec,
          sourceFrom: e10.sourceFrom,
          sourceTo: e10.sourceTo,
          content,
          scriptContent: null,
          scriptSource: null,
          scriptBasisHash: null,
          storyboardSource: null,
          storyboardPlanKind: null,
          duration: 0,
          updatedAt: ts2
        }).where(eq(schema_exports.episodes.id, existing.id)).run();
      } else
        tx.update(schema_exports.episodes).set({
          title: e10.title,
          summary: e10.summary,
          phaseKey: e10.phaseKey,
          targetDurationSec: e10.targetDurationSec,
          updatedAt: ts2
        }).where(eq(schema_exports.episodes.id, existing.id)).run();
      result2.episodes.push({ id: existing.id, episode_number: e10.episodeNumber, title: e10.title, phase_key: e10.phaseKey, source_from: e10.sourceFrom, source_to: e10.sourceTo, target_duration_sec: e10.targetDurationSec, change: rangeChanged ? "changed" : "updated" });
    }
    for (let [n, ep2] of unlockedByNumber) plannedUnlocked.has(n) || surplus.push(ep2);
    if (surplus.length) {
      let ids2 = surplus.map((ep2) => ep2.id);
      tx.update(schema_exports.episodes).set({ deletedAt: ts2, updatedAt: ts2 }).where(inArray(schema_exports.episodes.id, ids2)).run(), markEpisodePlansStale(ids2, tx), result2.deleted = surplus.map((ep2) => ({ episode_id: ep2.id, episode_number: ep2.episodeNumber })).sort((a, b) => a.episode_number - b.episode_number);
    }
    let existingPhases = new Map(tx.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).all().map((r) => [r.phaseKey, r])), used = new Set(validated.episodes.filter((e10) => e10.phaseKey).map((e10) => e10.phaseKey)), provided = new Map(validated.phases.map((p) => [p.phaseKey, p]));
    for (let k2 of PHASE_KEYS) {
      let p = provided.get(k2), row = existingPhases.get(k2);
      p && used.has(k2) ? row ? tx.update(schema_exports.storyPhases).set({ title: p.title, summary: p.summary, sortOrder: phaseIndex(k2), updatedAt: ts2 }).where(eq(schema_exports.storyPhases.id, row.id)).run() : tx.insert(schema_exports.storyPhases).values({ dramaId, phaseKey: k2, title: p.title, summary: p.summary, sortOrder: phaseIndex(k2), sharePct: 0, createdAt: ts2, updatedAt: ts2 }).run() : used.has(k2) && !row && tx.insert(schema_exports.storyPhases).values({ dramaId, phaseKey: k2, title: PHASE_LABELS[lang][k2], summary: "", sortOrder: phaseIndex(k2), sharePct: 0, createdAt: ts2, updatedAt: ts2 }).run();
    }
    return recomputePhaseShares(dramaId, tx), tx.update(schema_exports.dramas).set({
      planMode: settings.mode,
      planParams: JSON.stringify(settings.params || {}),
      plannedAt: ts2,
      totalEpisodes: validated.episodes.length,
      updatedAt: ts2
    }).where(eq(schema_exports.dramas.id, dramaId)).run(), result2;
  });
}
function storyboardCountMap(conn, episodeIds) {
  if (!episodeIds.length) return /* @__PURE__ */ new Map();
  let rows = conn.select({ episodeId: schema_exports.storyboards.episodeId, n: sql`count(*)` }).from(schema_exports.storyboards).where(and(inArray(schema_exports.storyboards.episodeId, episodeIds), isNull(schema_exports.storyboards.deletedAt))).groupBy(schema_exports.storyboards.episodeId).all();
  return new Map(rows.map((r) => [r.episodeId, Number(r.n)]));
}
function computePhaseShares(episodes2) {
  let total2 = episodes2.length, counts = PHASE_KEYS.map((k2) => episodes2.filter((e10) => e10.phaseKey === k2).length), phased = counts.reduce((a, b) => a + b, 0);
  return total2 ? phased === total2 ? largestRemainder(counts, 1e3).map((v10) => v10 / 10) : counts.map((c10) => Math.round(c10 / total2 * 1e3) / 10) : counts.map(() => 0);
}
function recomputePhaseShares(dramaId, conn = db) {
  let shares = computePhaseShares(liveEpisodes(conn, dramaId)), ts2 = now(), rows = conn.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).all();
  for (let r of rows) {
    let i = isPhaseKey(r.phaseKey) ? phaseIndex(r.phaseKey) : -1;
    conn.update(schema_exports.storyPhases).set({ sharePct: i >= 0 ? shares[i] : 0, updatedAt: ts2 }).where(eq(schema_exports.storyPhases.id, r.id)).run();
  }
}
function previewPlanImpact(dramaId, lang = "zh") {
  let state2 = loadPlanningState(dramaId, lang), unlocked = state2.episodes.filter((ep2) => !isEpisodeLocked(ep2)), sbCounts = storyboardCountMap(db, unlocked.map((e10) => e10.id));
  return {
    will_clear: unlocked.map((ep2) => ({
      episode_id: ep2.id,
      episode_number: ep2.episodeNumber,
      title: ep2.title,
      has_script: !!ep2.scriptContent?.trim(),
      storyboard_count: sbCounts.get(ep2.id) || 0,
      maybe: !0
    })).filter((e10) => e10.has_script || e10.storyboard_count > 0),
    locked_episode_numbers: state2.anchors.map((a) => a.episodeNumber),
    unlocked_episode_count: unlocked.length
  };
}
async function applySinglePlan(dramaId, lang = "zh") {
  let state2 = loadPlanningState(dramaId, lang);
  if (!state2.paragraphs.length) throw new PlanningError(tr2(lang, "\u8BF7\u5148\u5BFC\u5165\u539F\u6587", "Import the source text first"), 400);
  if (state2.anchors.length)
    throw new PlanningError(tr2(
      lang,
      `\u5DF2\u6709\u9501\u5B9A\u96C6\uFF08\u7B2C ${state2.anchors.map((a) => a.episodeNumber).join("\u3001")} \u96C6\uFF09\uFF0C\u4E0D\u80FD\u6539\u4E3A\u4E0D\u5206\u96C6\uFF1B\u8BF7\u5148\u89E3\u9501`,
      `Locked episodes exist (${state2.anchors.map((a) => a.episodeNumber).join(", ")}); unlock them before switching to a single episode`
    ), 409, "episode_locked");
  let configs = await activeConfigIds(), P2 = state2.paragraphs.length, content = joinParagraphRange(state2.paragraphs, 0, P2 - 1), chars = rangeChars(state2, 0, P2 - 1), target = Math.round(estimateDurationSec(chars)), ts2 = now();
  return db.transaction((tx) => {
    let episodes2 = liveEpisodes(tx, dramaId), first2 = episodes2.find((e10) => e10.episodeNumber === 1), others = episodes2.filter((e10) => e10 !== first2), sbCounts = storyboardCountMap(tx, episodes2.map((e10) => e10.id)), cleared = [], id, change;
    if (!first2)
      id = tx.insert(schema_exports.episodes).values({
        dramaId,
        episodeNumber: 1,
        title: state2.drama.title || tr2(lang, "\u7B2C1\u96C6", "Episode 1"),
        content,
        phaseKey: null,
        targetDurationSec: target,
        sourceFrom: 0,
        sourceTo: P2 - 1,
        imageConfigId: configs.image,
        videoConfigId: configs.video,
        createdAt: ts2,
        updatedAt: ts2
      }).returning().get().id, change = "created";
    else if (id = first2.id, first2.sourceFrom !== 0 || first2.sourceTo !== P2 - 1 || (first2.content || "") !== content) {
      let hadScript = !!first2.scriptContent?.trim(), sbCount = sbCounts.get(first2.id) || 0;
      (hadScript || sbCount) && cleared.push({ episode_id: first2.id, episode_number: 1, had_script: hadScript, storyboard_count: sbCount }), clearEpisodeStoryboards(tx, first2.id), tx.update(schema_exports.episodes).set({
        content,
        sourceFrom: 0,
        sourceTo: P2 - 1,
        phaseKey: null,
        targetDurationSec: target,
        scriptContent: null,
        scriptSource: null,
        scriptBasisHash: null,
        storyboardSource: null,
        storyboardPlanKind: null,
        duration: 0,
        updatedAt: ts2
      }).where(eq(schema_exports.episodes.id, first2.id)).run(), change = "changed";
    } else
      tx.update(schema_exports.episodes).set({ phaseKey: null, targetDurationSec: target, updatedAt: ts2 }).where(eq(schema_exports.episodes.id, first2.id)).run(), change = "updated";
    if (others.length) {
      let ids2 = others.map((e10) => e10.id);
      tx.update(schema_exports.episodes).set({ deletedAt: ts2, updatedAt: ts2 }).where(inArray(schema_exports.episodes.id, ids2)).run(), markEpisodePlansStale(ids2, tx);
    }
    return recomputePhaseShares(dramaId, tx), tx.update(schema_exports.dramas).set({ plannedAt: ts2, totalEpisodes: 1, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, dramaId)).run(), {
      episode: { id, episode_number: 1, source_from: 0, source_to: P2 - 1, target_duration_sec: target, change },
      cleared,
      deleted: others.map((e10) => ({ episode_id: e10.id, episode_number: e10.episodeNumber }))
    };
  });
}
function getSourceInfo(dramaId, lang = "zh") {
  let drama = getDrama(dramaId, lang), paragraphs = splitSourceParagraphs(drama.sourceText), locked = liveEpisodes(db, dramaId).filter((ep2) => isEpisodeLocked(ep2)), lockedMax = locked.reduce((m, ep2) => ep2.sourceTo != null && (m === null || ep2.sourceTo > m) ? ep2.sourceTo : m, null);
  return {
    source_text: drama.sourceText || "",
    paragraph_count: paragraphs.length,
    effective_chars: countEffectiveChars(drama.sourceText),
    locked_paragraph_max: lockedMax,
    append_only: locked.length > 0
  };
}
function assertSourceSize(text9, lang) {
  if (countEffectiveChars(text9) > MAX_SOURCE_CHARS)
    throw new PlanningError(tr2(lang, `\u539F\u6587\u8FC7\u957F\uFF0C\u8BF7\u5206\u6279\u5BFC\u5165\uFF08\u4E0A\u9650 ${MAX_SOURCE_CHARS / 1e4} \u4E07\u5B57\uFF09`, `Source text is too long; import it in parts (limit ${MAX_SOURCE_CHARS} characters)`), 400, "source_too_long");
}
function replaceSource(dramaId, text9, lang = "zh") {
  let drama = getDrama(dramaId, lang);
  assertSourceSize(text9, lang);
  let episodes2 = liveEpisodes(db, dramaId), locked = episodes2.filter((ep2) => isEpisodeLocked(ep2));
  if (locked.length)
    throw new PlanningError(tr2(
      lang,
      `\u7B2C ${locked.map((e10) => e10.episodeNumber).join("\u3001")} \u96C6\u5DF2\u9501\u5B9A\uFF0C\u539F\u6587\u53EA\u80FD\u8FFD\u52A0\uFF08\u7EED\u5199\u65B0\u5267\u60C5\uFF09\uFF0C\u4E0D\u80FD\u4FEE\u6539\u5DF2\u6709\u6BB5\u843D`,
      `Episodes ${locked.map((e10) => e10.episodeNumber).join(", ")} are locked; the source can only be appended to`
    ), 409, "episode_locked");
  let oldParas = splitSourceParagraphs(drama.sourceText), newParas = splitSourceParagraphs(text9), ts2 = now();
  return db.transaction((tx) => {
    for (let ep2 of episodes2) {
      if (ep2.sourceFrom == null || ep2.sourceTo == null) continue;
      let before2 = joinParagraphRange(oldParas, ep2.sourceFrom, ep2.sourceTo), after2 = ep2.sourceTo < newParas.length ? joinParagraphRange(newParas, ep2.sourceFrom, ep2.sourceTo) : null;
      before2 !== after2 && tx.update(schema_exports.episodes).set({ sourceFrom: null, sourceTo: null, updatedAt: ts2 }).where(eq(schema_exports.episodes.id, ep2.id)).run();
    }
    tx.update(schema_exports.dramas).set({ sourceText: text9, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, dramaId)).run();
  }), getSourceInfo(dramaId, lang);
}
function appendSource(dramaId, text9, lang = "zh") {
  let drama = getDrama(dramaId, lang), addition = String(text9 || "").replace(/\r\n?/g, `
`).trim();
  if (!addition) throw new PlanningError(tr2(lang, "\u8FFD\u52A0\u7684\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A", "Appended text must not be empty"), 400);
  let current = (drama.sourceText || "").replace(/\s+$/, ""), next = current ? `${current}
${addition}` : addition;
  return assertSourceSize(next, lang), db.update(schema_exports.dramas).set({ sourceText: next, updatedAt: now() }).where(eq(schema_exports.dramas.id, dramaId)).run(), getSourceInfo(dramaId, lang);
}
function savePlanSettings(dramaId, modeRaw, paramsRaw, lang = "zh") {
  getDrama(dramaId, lang);
  let { mode, params } = normalizePlanSettings(modeRaw, paramsRaw, lang);
  return db.update(schema_exports.dramas).set({ planMode: mode, planParams: JSON.stringify(params), updatedAt: now() }).where(eq(schema_exports.dramas.id, dramaId)).run(), { plan_mode: mode, plan_params: params };
}
function listPhases(dramaId, lang = "zh") {
  getDrama(dramaId, lang);
  let rows = new Map(db.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).all().map((r) => [r.phaseKey, r])), episodes2 = liveEpisodes(db, dramaId), total2 = episodes2.length, shares = computePhaseShares(episodes2);
  return {
    total_episodes: total2,
    phases: PHASE_KEYS.map((k2, i) => {
      let r = rows.get(k2), eps = episodes2.filter((e10) => e10.phaseKey === k2);
      return {
        phase_key: k2,
        title: r?.title || PHASE_LABELS[lang][k2],
        default_title: PHASE_LABELS[lang][k2],
        summary: r?.summary || "",
        sort_order: i,
        share_pct: shares[i],
        target_share_pct: r?.targetSharePct ?? null,
        episode_count: eps.length,
        episodes: eps.map((e10) => ({ id: e10.id, episode_number: e10.episodeNumber, title: e10.title, locked: isEpisodeLocked(e10) }))
      };
    })
  };
}
function saveTargetShares(dramaId, targetsRaw, lang = "zh") {
  if (getDrama(dramaId, lang), !targetsRaw || typeof targetsRaw != "object" || Array.isArray(targetsRaw))
    throw new PlanningError(tr2(lang, "targets \u5FC5\u987B\u662F {setup: 20, ...} \u5F62\u5F0F\u7684\u5BF9\u8C61", "targets must be an object like {setup: 20, ...}"));
  let targets = Object.fromEntries(PHASE_KEYS.map((k2) => [k2, 0]));
  for (let [k2, v10] of Object.entries(targetsRaw)) {
    if (!isPhaseKey(k2)) throw new PlanningError(tr2(lang, `\u672A\u77E5\u7684\u5267\u60C5\u9636\u6BB5\uFF1A${k2}`, `Unknown phase: ${k2}`));
    let n = Number(v10);
    if (!Number.isFinite(n) || n < 0 || n > 100) throw new PlanningError(tr2(lang, `\u9636\u6BB5 ${k2} \u7684\u76EE\u6807\u5360\u6BD4\u5FC5\u987B\u5728 0\u2013100 \u4E4B\u95F4`, `Target share for ${k2} must be between 0 and 100`));
    targets[k2] = n;
  }
  let sum2 = PHASE_KEYS.reduce((a, k2) => a + targets[k2], 0);
  if (Math.abs(sum2 - 100) > 0.01) throw new PlanningError(tr2(lang, `\u76EE\u6807\u5360\u6BD4\u5408\u8BA1\u5FC5\u987B\u4E3A 100\uFF08\u5F53\u524D ${sum2}\uFF09`, `Target shares must add up to 100 (got ${sum2})`));
  let ts2 = now();
  return db.transaction((tx) => {
    let rows = new Map(tx.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).all().map((r) => [r.phaseKey, r]));
    for (let k2 of PHASE_KEYS) {
      let r = rows.get(k2);
      r ? tx.update(schema_exports.storyPhases).set({ targetSharePct: targets[k2], updatedAt: ts2 }).where(eq(schema_exports.storyPhases.id, r.id)).run() : tx.insert(schema_exports.storyPhases).values({ dramaId, phaseKey: k2, title: PHASE_LABELS[lang][k2], summary: "", sortOrder: phaseIndex(k2), sharePct: 0, targetSharePct: targets[k2], createdAt: ts2, updatedAt: ts2 }).run();
    }
  }), listPhases(dramaId, lang);
}
function parseTags(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map(String) : [];
  } catch {
    return [];
  }
}
function listAvailableStyles() {
  return db.select().from(schema_exports.stylePresets).all().filter((s) => s.isActive !== !1).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.id - b.id).map((s) => ({ value: s.value, name: s.name, description: s.description || "", tags: parseTags(s.tags) }));
}
function validateStyleRecommendations(input2, available, lang = "zh") {
  let errors = [], list = Array.isArray(input2) ? input2 : [], minItems = Math.min(3, Math.max(1, available.length));
  (list.length < minItems || list.length > 5) && errors.push(tr2(lang, `\u9700\u8981\u63A8\u8350 ${minItems}\u20135 \u4E2A\u98CE\u683C\uFF08\u6536\u5230 ${list.length} \u4E2A\uFF09`, `Recommend ${minItems}\u20135 styles (got ${list.length})`));
  let values2 = new Set(available.map((s) => s.value)), seen = /* @__PURE__ */ new Set();
  for (let item of list) {
    let v10 = String(item?.style_value || "");
    values2.has(v10) || errors.push(tr2(lang, `\u98CE\u683C ${JSON.stringify(v10)} \u4E0D\u5728\u53EF\u9009\u98CE\u683C\u6E05\u5355\u91CC\uFF0C\u53EA\u80FD\u4ECE available_styles \u7684 value \u4E2D\u9009`, `Style ${JSON.stringify(v10)} is not in available_styles; use one of their value fields`)), seen.has(v10) && errors.push(tr2(lang, `\u98CE\u683C ${v10} \u91CD\u590D`, `Style ${v10} appears twice`)), seen.add(v10);
    let score = Number(item?.score);
    (!Number.isFinite(score) || score <= 0) && errors.push(tr2(lang, `\u98CE\u683C ${v10} \u7684 score \u5FC5\u987B\u662F\u6B63\u6570`, `Style ${v10}: score must be a positive number`));
  }
  if (errors.length) return { ok: !1, errors, items: [] };
  let scores = largestRemainder(list.map((i) => Number(i.score)), 100), items = list.map((i, idx) => ({ style_value: String(i.style_value), score: scores[idx], reason: String(i.reason || "").trim() })).sort((a, b) => b.score - a.score);
  return { ok: !0, errors: [], items };
}
function saveStyleRecommendations(dramaId, items) {
  let ts2 = now();
  db.transaction((tx) => {
    tx.delete(schema_exports.dramaStyleRecommendations).where(eq(schema_exports.dramaStyleRecommendations.dramaId, dramaId)).run();
    for (let it of items)
      tx.insert(schema_exports.dramaStyleRecommendations).values({ dramaId, styleValue: it.style_value, score: it.score, reason: it.reason, createdAt: ts2 }).run();
  });
}
function listStyleRecommendations(dramaId, lang = "zh") {
  let drama = getDrama(dramaId, lang), rows = db.select().from(schema_exports.dramaStyleRecommendations).where(eq(schema_exports.dramaStyleRecommendations.dramaId, dramaId)).all().sort((a, b) => b.score - a.score || a.id - b.id), presets = new Map(db.select().from(schema_exports.stylePresets).all().map((s) => [s.value, s]));
  return {
    current_style: drama.style || null,
    created_at: rows[0]?.createdAt || null,
    items: rows.map((r) => {
      let s = presets.get(r.styleValue);
      return {
        style_value: r.styleValue,
        score: r.score,
        reason: r.reason || "",
        exists: !!s,
        name: s?.name || r.styleValue,
        description: s?.description || "",
        is_system: s ? !!s.isSystem : !1,
        is_active: s ? s.isActive !== !1 : !1,
        tags: parseTags(s?.tags),
        heat: s && s.heatScore != null ? {
          score: s.heatScore,
          level: s.heatLevel,
          note: s.heatNote,
          source: s.heatSource,
          updated_at: s.heatUpdatedAt
        } : null,
        is_current: !!(s && s.value === drama.style)
      };
    })
  };
}
function buildPlanningSharedContext(state2, lang = "zh") {
  let L10 = PHASE_LABELS[lang], total2 = state2.prefix[state2.prefix.length - 1] || 0;
  return {
    drama: {
      title: state2.drama.title,
      description: state2.drama.description || "",
      genre: state2.drama.genre || ""
    },
    totals: {
      paragraph_count: state2.paragraphs.length,
      effective_chars: total2,
      estimated_total_sec: Math.round(estimateDurationSec(total2))
    },
    phase_keys: PHASE_KEYS.map((k2) => ({ key: k2, label: L10[k2] })),
    // 只渲染未锁定区域的段落（锁定集的段落固定不变，不再占 token）
    paragraphs: state2.regions.map((r) => renderNumberedParagraphs(state2.paragraphs, r.paraFrom, r.paraTo)).filter(Boolean).join(`
`),
    locked_episodes: state2.anchors.map((a) => ({
      episode_number: a.episodeNumber,
      title: a.title,
      summary: a.summary || "",
      phase_key: a.phaseKey,
      source_from: a.sourceFrom,
      source_to: a.sourceTo
    })),
    continuity: buildContinuityContext(state2.drama.id, null, lang),
    available_styles: listAvailableStyles()
  };
}
function buildPlanningRunContext(state2, options4, lang = "zh") {
  let { lo: lo2, hi: hi2 } = options4.mode === "duration" ? durationBoundsSec(options4.params) : { lo: 0, hi: 0 }, modeRule = options4.mode === "duration" ? tr2(
    lang,
    `\u6309\u65F6\u957F\u5206\u96C6\uFF1A\u6BCF\u96C6\u9884\u8BA1\u65F6\u957F\u987B\u5728 ${options4.params.min_minutes}\u2013${options4.params.max_minutes} \u5206\u949F\u4E4B\u95F4\uFF08\u5141\u8BB8 \xB115%\uFF0C\u5373 ${Math.round(lo2)}\u2013${Math.round(hi2)} \u79D2\uFF09\u3002\u9884\u8BA1\u65F6\u957F\uFF08\u79D2\uFF09= \u8BE5\u96C6\u6709\u6548\u5B57\u6570 \xF7 ${CHARS_PER_MINUTE} \xD7 60\uFF0C\u7531\u4EE3\u7801\u6821\u9A8C\u3002`,
    `By duration: each episode's estimated length must be ${options4.params.min_minutes}\u2013${options4.params.max_minutes} minutes (\xB115%, i.e. ${Math.round(lo2)}\u2013${Math.round(hi2)} s). Estimated seconds = effective characters \xF7 ${CHARS_PER_MINUTE} \xD7 60, checked by code.`
  ) : options4.mode === "count" ? tr2(lang, `\u6309\u96C6\u6570\u5206\u96C6\uFF1A\u603B\u96C6\u6570\uFF08\u542B\u9501\u5B9A\u96C6\uFF09\u5FC5\u987B\u7B49\u4E8E ${options4.params.episode_count}\u3002`, `By count: the total number of episodes (including locked ones) must be ${options4.params.episode_count}.`) : tr2(lang, "\u81EA\u52A8\u5206\u96C6\uFF1A\u6309\u5267\u60C5\u8282\u62CD\u81EA\u884C\u51B3\u5B9A\u96C6\u6570\u4E0E\u6BCF\u96C6\u957F\u5EA6\uFF08\u77ED\u5267\u5E38\u89C1\u6BCF\u96C6 60\u2013180 \u79D2\uFF0C\u4EC5\u4F9B\u53C2\u8003\uFF09\u3002", "Auto: decide the number and length of episodes from the story beats (short dramas usually run 60\u2013180 s per episode; reference only)."), regions = state2.regions.map((r) => ({
    kind: r.kind,
    episode_numbers: r.kind === "fixed" ? r.count ? `${r.startNumber}-${r.startNumber + r.count - 1}` : "" : r.count != null ? `${r.startNumber}-${r.startNumber + r.count - 1}` : `${r.startNumber}+`,
    episode_count: r.count,
    source_from: r.paraFrom,
    source_to: r.paraTo,
    effective_chars: r.chars,
    estimated_sec: Math.round(estimateDurationSec(r.chars)),
    ...r.durationFeasible === !1 ? { duration_note: tr2(lang, "\u8BE5\u533A\u57DF\u5728\u6BB5\u843D\u7C92\u5EA6\u4E0A\u65E0\u6CD5\u5B8C\u5168\u6EE1\u8DB3\u65F6\u957F\u533A\u95F4\uFF0C\u5C3D\u91CF\u63A5\u8FD1\u5373\u53EF", "This region cannot fully meet the duration range at paragraph granularity; get as close as possible") } : {}
  }));
  return {
    plan_mode: options4.mode,
    plan_params: options4.params,
    mode_rule: modeRule,
    ...options4.totalEpisodes != null ? { total_episodes: options4.totalEpisodes } : {},
    regions,
    target_phase_counts: options4.targetCounts,
    ...options4.targetCounts ? {
      target_rule: options4.targetsStrict ? tr2(lang, "\u5FC5\u987B\u6309 target_phase_counts \u5206\u914D\u5404\u9636\u6BB5\u96C6\u6570\uFF08\u9501\u5B9A\u96C6\u8BA1\u5165\u6240\u5728\u9636\u6BB5\uFF09\u3002", "Episode counts per phase must equal target_phase_counts (locked episodes count toward their phase).") : tr2(lang, "\u76EE\u6807\u9636\u6BB5\u96C6\u6570\u4E0E\u9501\u5B9A\u96C6\u4F4D\u7F6E\u51B2\u7A81\uFF0C\u5C3D\u91CF\u63A5\u8FD1 target_phase_counts \u5373\u53EF\u3002", "The target counts conflict with the locked episodes; get as close to target_phase_counts as possible.")
    } : {},
    // 每段有效字数只在按时长分集时提供（模型据此估算每集时长），其他模式省 token
    ...options4.mode === "duration" ? { paragraph_chars: state2.paraChars } : {}
  };
}
function buildPlanningContext(state2, options4, lang = "zh") {
  return { ...buildPlanningSharedContext(state2, lang), ...buildPlanningRunContext(state2, options4, lang) };
}
var bibleText = (d) => external_exports.string().describe(d), storyBibleSchema = external_exports.object({
  logline: bibleText("One-sentence logline of the whole story"),
  world: external_exports.object({
    era: bibleText("Era / time period"),
    setting: bibleText("Main places"),
    rules: external_exports.array(external_exports.string()).describe("World rules or key premises (may be empty)")
  }),
  tone: bibleText("Overall tone and style in one sentence"),
  characters: external_exports.array(external_exports.object({
    name: bibleText("Character name as used in the story"),
    identity: bibleText("Identity / role in the story"),
    traits: external_exports.array(external_exports.string()).describe("Personality and visible traits"),
    relationships: bibleText("Relationships with other characters, one sentence"),
    arc: bibleText("How the character changes over the drama")
  })),
  threads: external_exports.array(external_exports.string()).describe("Main plot line and foreshadowing threads, one sentence each"),
  episode_outline: external_exports.array(external_exports.object({
    number: external_exports.number().int().describe("Episode number (including locked episodes)"),
    title: bibleText("Episode title"),
    phase: external_exports.enum(PHASE_KEYS).describe("Story phase"),
    summary: bibleText("Episode synopsis"),
    key_events: external_exports.array(external_exports.string()).describe("Key events of the episode"),
    ending_hook: bibleText("Cliffhanger / hook at the end of the episode")
  }))
}), STORY_BIBLE_MAX_CHARS = 2e4;
function checkStoryBible(input2, lang = "zh", expectedNumbers) {
  let parsed = storyBibleSchema.safeParse(input2);
  if (!parsed.success)
    return { ok: !1, errors: parsed.error.issues.slice(0, MAX_REPORTED_ERRORS).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`), bible: null };
  let bible = parsed.data, errors = [], blank = (v10) => !v10.trim();
  blank(bible.logline) && errors.push(tr2(lang, "logline \u4E0D\u80FD\u4E3A\u7A7A", "logline must not be empty")), blank(bible.tone) && errors.push(tr2(lang, "tone \u4E0D\u80FD\u4E3A\u7A7A", "tone must not be empty")), bible.characters.length || errors.push(tr2(lang, "characters \u81F3\u5C11\u8981\u6709 1 \u4E2A\u4E3B\u8981\u89D2\u8272", "characters needs at least one main character"));
  let names = /* @__PURE__ */ new Set();
  bible.characters.forEach((c10, i) => {
    blank(c10.name) ? errors.push(tr2(lang, `characters[${i}] \u7F3A\u5C11 name`, `characters[${i}]: name is required`)) : names.has(c10.name.trim()) && errors.push(tr2(lang, `\u89D2\u8272 ${c10.name} \u91CD\u590D`, `Character ${c10.name} appears twice`)), names.add(c10.name.trim());
  });
  let numbers = bible.episode_outline.map((e10) => e10.number);
  numbers.length || errors.push(tr2(lang, "episode_outline \u4E0D\u80FD\u4E3A\u7A7A", "episode_outline must not be empty"));
  let sorted = [...numbers].sort((a, b) => a - b);
  new Set(numbers).size !== numbers.length ? errors.push(tr2(lang, "episode_outline \u4E2D\u6709\u91CD\u590D\u7684\u96C6\u53F7", "episode_outline has duplicate episode numbers")) : sorted.some((n, i) => n !== i + 1) && errors.push(tr2(lang, `episode_outline \u7684\u96C6\u53F7\u5FC5\u987B\u4ECE 1 \u8D77\u8FDE\u7EED\uFF08\u6536\u5230 ${sorted.join(",")}\uFF09`, `episode_outline numbers must run continuously from 1 (got ${sorted.join(",")})`)), expectedNumbers && sorted.join(",") !== [...expectedNumbers].sort((a, b) => a - b).join(",") && errors.push(tr2(
    lang,
    `episode_outline \u5FC5\u987B\u4E0E\u672C\u6B21\u89C4\u5212\u7684\u96C6\u53F7\u4E00\u4E00\u5BF9\u5E94\uFF08\u5171 ${expectedNumbers.length} \u96C6\uFF0C\u542B\u9501\u5B9A\u96C6\uFF09\uFF0C\u6536\u5230 ${sorted.length} \u96C6`,
    `episode_outline must match the planned episode numbers one to one (${expectedNumbers.length} episodes including locked ones); got ${sorted.length}`
  )), bible.episode_outline.forEach((e10) => {
    blank(e10.title) && errors.push(tr2(lang, `\u7B2C ${e10.number} \u96C6\u5927\u7EB2\u7F3A\u5C11 title`, `Outline of episode ${e10.number}: title is required`));
  });
  let size2 = JSON.stringify(bible).length;
  return size2 > STORY_BIBLE_MAX_CHARS && errors.push(tr2(lang, `\u8BBE\u5B9A\u8FC7\u957F\uFF08${size2} \u5B57\u7B26\uFF09\uFF0C\u8BF7\u7CBE\u7B80\u5230 2000\u20135000 \u5B57\u5DE6\u53F3\uFF0C\u4E0D\u8981\u590D\u8FF0\u539F\u6587`, `The story bible is too long (${size2} characters); condense it to roughly 2,000\u20135,000 characters without restating the source`)), bible.episode_outline.sort((a, b) => a.number - b.number), { ok: errors.length === 0, errors, bible: errors.length ? null : bible };
}
function saveStoryBible(dramaId, bible) {
  let ts2 = now();
  return db.update(schema_exports.dramas).set({ storyBible: JSON.stringify(bible), storyBibleUpdatedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, dramaId)).run(), { story_bible: bible, updated_at: ts2 };
}
function clearStoryBible(dramaId) {
  let ts2 = now();
  return db.update(schema_exports.dramas).set({ storyBible: null, storyBibleUpdatedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, dramaId)).run(), { story_bible: null, updated_at: ts2 };
}
function getStoryBible(dramaId, lang = "zh") {
  let drama = getDrama(dramaId, lang);
  if (!drama.storyBible) return { story_bible: null, updated_at: drama.storyBibleUpdatedAt || null };
  try {
    return { story_bible: JSON.parse(drama.storyBible), updated_at: drama.storyBibleUpdatedAt || null };
  } catch {
    return { story_bible: null, updated_at: drama.storyBibleUpdatedAt || null };
  }
}

export { CHARS_PER_MINUTE, DURATION_TOLERANCE, MAX_EPISODES, MAX_REPORTED_ERRORS, MAX_SOURCE_CHARS, PHASE_KEYS, PHASE_LABELS, PLAN_MODES, PlanningError, STORY_BIBLE_MAX_CHARS, activeConfigIds, appendSource, applyEpisodePlan, applySinglePlan, assertSourceSize, beginPlanningRun, bibleText, buildPlanningContext, buildPlanningRunContext, buildPlanningSharedContext, checkStoryBible, clearStoryBible, computePhaseShares, computeRegions, computeTargetCounts, durationBoundsSec, estimateDurationSec, getDrama, getInFlightPlanDramaIds, getSourceInfo, getStoryBible, isInt2, isPartitionFeasible, isPhaseKey, isPlanningInFlight, largestRemainder, listAvailableStyles, listPhases, listStyleRecommendations, liveEpisodes, loadPlanningState, lockedCountsByPhase, normalizePlanSettings, parseJsonObject, parseTags, phaseIndex, planningInFlight, previewPlanImpact, rangeChars, readDramaPlanSettings, readTargetShares, recomputePhaseShares, replaceSource, resolvePlanOptions, savePlanSettings, saveStoryBible, saveStyleRecommendations, saveTargetShares, storyBibleSchema, storyboardCountMap, targetCountsFitAnchors, tr2, validateEpisodePlan, validateStyleRecommendations };
