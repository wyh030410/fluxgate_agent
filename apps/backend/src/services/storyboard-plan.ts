// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { countEffectiveChars } from "./source-text";
import { now } from "../utils/response";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";

/* ---- */

var tr = (lang, zh2, en) => lang === "en" ? en : zh2, RULE_CHARS_PER_MINUTE = 500, RULE_SECONDS_PER_SEGMENT = 12, RULE_COUNT_TOLERANCE = 0.2, DEFAULT_SEGMENT_LIMITS = { min: 4, max: 15 }, PLAN_DURATION_TOLERANCE_SEC = 1, MAX_PLAN_SEGMENTS = 80;
function computeRulePlan(script) {
  let chars = countEffectiveChars(script), basis = {
    effective_chars: chars,
    chars_per_minute: RULE_CHARS_PER_MINUTE,
    seconds_per_segment: RULE_SECONDS_PER_SEGMENT,
    tolerance: RULE_COUNT_TOLERANCE
  };
  if (!chars) return { segment_count: 0, total_duration: 0, min_count: 0, max_count: 0, basis };
  let total2 = Math.round(chars / RULE_CHARS_PER_MINUTE * 60), raw2 = total2 / RULE_SECONDS_PER_SEGMENT, count4 = Math.max(1, Math.round(raw2)), minCount = Math.max(1, Math.min(count4, Math.ceil(raw2 * (1 - RULE_COUNT_TOLERANCE) - 1e-9))), maxCount = Math.max(count4, Math.floor(raw2 * (1 + RULE_COUNT_TOLERANCE) + 1e-9));
  return { segment_count: count4, total_duration: total2, min_count: minCount, max_count: maxCount, basis };
}
function getStoryboardStats(episodeId) {
  let rows = db.select({ number: schema_exports.storyboards.storyboardNumber, duration: schema_exports.storyboards.duration }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, episodeId), isNull(schema_exports.storyboards.deletedAt))).orderBy(asc(schema_exports.storyboards.storyboardNumber)).all(), durations = rows.map((r) => r.duration || 0);
  return { segment_count: rows.length, total_duration: durations.reduce((a, b) => a + b, 0), durations };
}
function normalizeSegmentLimits(min3, max3) {
  let lo2 = Number(min3), hi2 = Number(max3), okLo = Number.isFinite(lo2) && lo2 >= 1 && lo2 <= 120, okHi = Number.isFinite(hi2) && hi2 >= 1 && hi2 <= 120, out2 = {
    min: okLo ? Math.round(lo2) : DEFAULT_SEGMENT_LIMITS.min,
    max: okHi ? Math.round(hi2) : DEFAULT_SEGMENT_LIMITS.max
  };
  return out2.min > out2.max && (out2 = { min: DEFAULT_SEGMENT_LIMITS.min, max: DEFAULT_SEGMENT_LIMITS.max }), out2;
}
var str2 = (v10) => typeof v10 == "string" ? v10.trim() : "";
function validateAiPlanSegments(input2, limits, lang = "zh") {
  let errors = [], list = Array.isArray(input2) ? input2 : [];
  list.length || errors.push(tr(lang, "segments \u4E0D\u80FD\u4E3A\u7A7A\uFF0C\u81F3\u5C11\u9700\u8981 1 \u4E2A\u5206\u955C\u6BB5\u843D", "segments must contain at least one segment")), list.length > MAX_PLAN_SEGMENTS && errors.push(tr(lang, `\u5206\u955C\u6BB5\u843D\u8FC7\u591A\uFF08${list.length}\uFF09\uFF0C\u6700\u591A ${MAX_PLAN_SEGMENTS} \u6BB5`, `Too many segments (${list.length}); at most ${MAX_PLAN_SEGMENTS}`));
  let segments2 = [];
  return list.slice(0, MAX_PLAN_SEGMENTS).forEach((raw2, i) => {
    let n = i + 1, title2 = str2(raw2?.title), summary = str2(raw2?.summary), duration3 = Number(raw2?.duration);
    title2 || errors.push(tr(lang, `\u7B2C ${n} \u6BB5\u7F3A\u5C11 title`, `Segment ${n}: title is required`)), summary || errors.push(tr(lang, `\u7B2C ${n} \u6BB5\u7F3A\u5C11 summary`, `Segment ${n}: summary is required`)), Number.isFinite(duration3) ? (Math.round(duration3) < limits.min || Math.round(duration3) > limits.max) && errors.push(tr(
      lang,
      `\u7B2C ${n} \u6BB5\u65F6\u957F ${duration3} \u79D2\u8D85\u51FA\u89C6\u9891\u6A21\u578B\u5355\u6BB5\u8303\u56F4 ${limits.min}\u2013${limits.max} \u79D2`,
      `Segment ${n}: duration ${duration3}s is outside the video model range ${limits.min}\u2013${limits.max}s`
    )) : errors.push(tr(lang, `\u7B2C ${n} \u6BB5 duration \u5FC5\u987B\u662F\u6570\u5B57\uFF08\u79D2\uFF09`, `Segment ${n}: duration must be a number of seconds`)), segments2.push({
      index: n,
      title: title2,
      beat: str2(raw2?.beat),
      summary,
      duration: Number.isFinite(duration3) ? Math.round(duration3) : 0,
      reason: str2(raw2?.reason)
    });
  }), {
    ok: errors.length === 0,
    errors,
    segments: segments2,
    total_duration: segments2.reduce((a, s) => a + s.duration, 0)
  };
}
function formatPlanRow(row) {
  let segments2 = [];
  try {
    segments2 = JSON.parse(row.segments);
  } catch {
    segments2 = [];
  }
  return {
    id: row.id,
    episode_id: row.episodeId,
    kind: row.kind,
    segment_count: row.segmentCount,
    total_duration: row.totalDuration,
    segments: segments2,
    rationale: row.rationale || "",
    model: row.model,
    status: row.status,
    created_at: row.createdAt,
    updated_at: row.updatedAt
  };
}
function getAiPlan(episodeId) {
  let rows = db.select().from(schema_exports.storyboardPlans).where(eq(schema_exports.storyboardPlans.episodeId, episodeId)).all().sort((a, b) => b.id - a.id);
  return rows[0] ? formatPlanRow(rows[0]) : null;
}
function saveAiPlan(episodeId, segments2, rationale, model) {
  let ts2 = now(), row = db.transaction((tx) => (tx.delete(schema_exports.storyboardPlans).where(eq(schema_exports.storyboardPlans.episodeId, episodeId)).run(), tx.insert(schema_exports.storyboardPlans).values({
    episodeId,
    kind: "ai",
    segmentCount: segments2.length,
    totalDuration: segments2.reduce((a, s) => a + s.duration, 0),
    segments: JSON.stringify(segments2),
    rationale,
    model,
    status: "ready",
    createdAt: ts2,
    updatedAt: ts2
  }).returning().get()));
  return formatPlanRow(row);
}
function deleteAiPlans(episodeId) {
  let res = db.delete(schema_exports.storyboardPlans).where(eq(schema_exports.storyboardPlans.episodeId, episodeId)).run();
  return Number(res.changes || 0);
}
function markEpisodePlansStale(episodeIds, conn = db) {
  episodeIds.length && conn.update(schema_exports.storyboardPlans).set({ status: "stale", updatedAt: now() }).where(inArray(schema_exports.storyboardPlans.episodeId, episodeIds)).run();
}
function clearEpisodeStoryboards(conn, episodeId) {
  let ids2 = conn.select({ id: schema_exports.storyboards.id }).from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)).all().map((r) => r.id);
  return ids2.length && (conn.delete(schema_exports.storyboardCharacters).where(inArray(schema_exports.storyboardCharacters.storyboardId, ids2)).run(), conn.delete(schema_exports.storyboardProps).where(inArray(schema_exports.storyboardProps.storyboardId, ids2)).run(), conn.delete(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)).run()), markEpisodePlansStale([episodeId], conn), ids2.length;
}
function markRulePlanApplied(episodeId) {
  let ts2 = now();
  db.transaction((tx) => {
    tx.update(schema_exports.episodes).set({ storyboardPlanKind: "rule", updatedAt: ts2 }).where(eq(schema_exports.episodes.id, episodeId)).run(), tx.update(schema_exports.storyboardPlans).set({ status: "ready", updatedAt: ts2 }).where(and(eq(schema_exports.storyboardPlans.episodeId, episodeId), eq(schema_exports.storyboardPlans.status, "applied"))).run();
  });
}
function markAiPlanApplied(episodeId, planId) {
  let ts2 = now();
  db.transaction((tx) => {
    tx.update(schema_exports.episodes).set({ storyboardPlanKind: "ai", updatedAt: ts2 }).where(eq(schema_exports.episodes.id, episodeId)).run(), tx.update(schema_exports.storyboardPlans).set({ status: "applied", updatedAt: ts2 }).where(eq(schema_exports.storyboardPlans.id, planId)).run();
  });
}
function checkSegmentAgainstPlan(plan, shotNumber, duration3, lang = "zh") {
  let n = plan.segments.length;
  if (!Number.isInteger(shotNumber) || shotNumber < 1 || shotNumber > n)
    return tr(
      lang,
      `shot_number ${shotNumber} \u8D85\u51FA AI \u5EFA\u8BAE\u65B9\u6848\u7684\u6BB5\u6570\uFF1A\u65B9\u6848\u5171 ${n} \u6BB5\uFF0Cshot_number \u53EA\u80FD\u662F 1\u2013${n}`,
      `shot_number ${shotNumber} is outside the AI plan: the plan has ${n} segments, so shot_number must be 1\u2013${n}`
    );
  let expected = plan.segments[shotNumber - 1].duration;
  return duration3 == null || !Number.isFinite(Number(duration3)) ? tr(lang, `\u7B2C ${shotNumber} \u6BB5\u7F3A\u5C11 duration\uFF0C\u65B9\u6848\u8981\u6C42 ${expected}`, `Segment ${shotNumber} is missing duration; the plan requires ${expected}`) : Math.abs(Number(duration3) - expected) > PLAN_DURATION_TOLERANCE_SEC ? tr(
    lang,
    `\u7B2C ${shotNumber} \u6BB5 duration=${duration3} \u4E0E\u65B9\u6848\u4E0D\u4E00\u81F4\uFF1A\u65B9\u6848\u4E3A ${expected}\uFF08\u5141\u8BB8 \xB1${PLAN_DURATION_TOLERANCE_SEC}\uFF09`,
    `Segment ${shotNumber} duration=${duration3} does not match the plan: expected ${expected} (\xB1${PLAN_DURATION_TOLERANCE_SEC})`
  ) : null;
}
function checkStoryboardsMatchPlan(episodeId, plan, lang = "zh") {
  let rows = db.select({ number: schema_exports.storyboards.storyboardNumber, duration: schema_exports.storyboards.duration }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, episodeId), isNull(schema_exports.storyboards.deletedAt))).orderBy(asc(schema_exports.storyboards.storyboardNumber)).all(), errors = [], n = plan.segments.length;
  return rows.length !== n && errors.push(tr(lang, `\u5DF2\u4FDD\u5B58 ${rows.length} \u6BB5\uFF0C\u65B9\u6848\u8981\u6C42 ${n} \u6BB5`, `${rows.length} segments saved; the plan requires ${n}`)), rows.forEach((r) => {
    let err = checkSegmentAgainstPlan(plan, r.number, r.duration, lang);
    err && errors.push(err);
  }), { complete: errors.length === 0, saved: rows.length, expected: n, errors };
}
function renderAiPlanForBreaker(plan, lang = "zh") {
  let n = plan.segments.length;
  return lang === "en" ? [
    "## Adopted AI storyboard plan (follow it exactly)",
    `The plan has ${n} segments, ${plan.total_duration}s in total. Save exactly ${n} storyboards; shot_number i corresponds to plan segment i, and each duration must equal the plan value (\xB1${PLAN_DURATION_TOLERANCE_SEC}).`,
    ...plan.segments.map((s) => `${s.index}. [${s.title}] duration: ${s.duration}${s.beat ? ` \xB7 beat: ${s.beat}` : ""} \u2014 ${s.summary}`)
  ].join(`
`) : [
    "## \u91C7\u7528\u7684 AI \u5EFA\u8BAE\u65B9\u6848\uFF08\u5FC5\u987B\u4E25\u683C\u9075\u5B88\uFF09",
    `\u65B9\u6848\u5171 ${n} \u6BB5\uFF0C\u603B\u65F6\u957F ${plan.total_duration}\u3002\u5FC5\u987B\u4FDD\u5B58\u6070\u597D ${n} \u4E2A\u5206\u955C\u6BB5\u843D\uFF1Ashot_number \u7B2C i \u6BB5\u5BF9\u5E94\u65B9\u6848\u7B2C i \u6BB5\uFF0C\u6BCF\u6BB5 duration \u5FC5\u987B\u7B49\u4E8E\u65B9\u6848\u503C\uFF08\u5141\u8BB8 \xB1${PLAN_DURATION_TOLERANCE_SEC}\uFF09\u3002`,
    ...plan.segments.map((s) => `${s.index}. \u3010${s.title}\u3011duration: ${s.duration}${s.beat ? ` \xB7 \u8282\u62CD\uFF1A${s.beat}` : ""} \u2014 ${s.summary}`)
  ].join(`
`);
}
var RULE_PLAN_FORMULA_PATTERNS = [
  /500\s*(?:字|个字|characters?|chars?)/i,
  /每分钟\s*500/,
  /(?:字|characters?|chars?)\s*\/\s*(?:分钟|min(?:ute)?s?\b)/i,
  /÷\s*12\b/,
  /(?<![\d.])12\s*(?:秒|seconds?\b)/i,
  /4\.5\s*(?:字|characters?|chars?)/i,
  /(?:字|characters?|chars?)\s*\/\s*(?:秒|s(?:ec(?:ond)?)?\b)/i,
  /\+\s*2\s*(?:秒|seconds?\b)/i,
  /2\s*秒\s*(?:的)?\s*表演余量/,
  /2 seconds? of performance headroom/i
];
var DURATION_SECTION_HEADINGS = /^\s*(?:#+\s*)?(?:时长规则|节奏分层时长|台词时长下限|总量锚定|Duration rules|Pacing-Tier Durations|Dialogue Duration Floor|Total-volume anchoring)/i;
function stripRulePlanFormulas(text9) {
  return text9 && text9.split(/\r?\n/).filter((line) => !DURATION_SECTION_HEADINGS.test(line) && !RULE_PLAN_FORMULA_PATTERNS.some((re6) => re6.test(line))).join(`
`);
}

export { DEFAULT_SEGMENT_LIMITS, DURATION_SECTION_HEADINGS, MAX_PLAN_SEGMENTS, PLAN_DURATION_TOLERANCE_SEC, RULE_CHARS_PER_MINUTE, RULE_COUNT_TOLERANCE, RULE_PLAN_FORMULA_PATTERNS, RULE_SECONDS_PER_SEGMENT, checkSegmentAgainstPlan, checkStoryboardsMatchPlan, clearEpisodeStoryboards, computeRulePlan, deleteAiPlans, formatPlanRow, getAiPlan, getStoryboardStats, markAiPlanApplied, markEpisodePlansStale, markRulePlanApplied, normalizeSegmentLimits, renderAiPlanForBreaker, saveAiPlan, str2, stripRulePlanFormulas, tr, validateAiPlanSegments };
