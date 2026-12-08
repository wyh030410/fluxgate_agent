// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getPipelineOptions } from "./pipeline-options";
import { segments } from "../workbench/guards";
import { and, eq, inArray, isNull } from "drizzle-orm";

var PROMPT_SOFT_LIMIT = { chars: 800, words: 500 }, NUM = String.raw`(\d+(?:\.\d+)?)`, DASH = String.raw`\s*[-–—~～至到]\s*`, SEC = String.raw`\s*(?:秒|s|sec|secs|seconds)?\s*`, SHOT_LINE = new RegExp(String.raw`^\s*[【\[]\s*(?:镜头|Shot)\s*(\d+)\s*[｜|]\s*` + NUM + DASH + NUM + SEC + String.raw`(?:[｜|][^】\]]*)?[】\]]`, "i"), TIME_LINE = new RegExp(String.raw`^\s*` + NUM + DASH + NUM + SEC + String.raw`[：:]`, "i"), HEADER_LINE = /^\s*(?:出场人物|出场|Cast|Characters)\s*[：:]/i, CONSTRAINT_LINE = /^\s*(?:【约束】|\[Constraints?\]|约束\s*[：:]|Constraints?\s*:)/i, SOUND_LINE = /^\s*(?:【声音】|\[Sound\]|声音\s*[：:]|Sound\s*:)/i, NEGATIVE_ZH = /不要|禁止|不能|避免|不得|切勿|严禁|请勿|不可以|不准/g, NEGATIVE_EN = /\b(?:don't|do not|never|avoid|must not|mustn't)\b/gi, QUOTE = /「([^」\n]*)」|“([^”\n]*)”|"([^"\n]*)"/g, SPEAKER_HINT = /[@#]|旁白|画外音|独白|内心|广播|电话|电视|收音机|众人|齐声|narrat|voice-over|\bV\.?O\b|\bO\.?S\b|radio|phone|\bTV\b|together/i, NAME_STOP = /[，。、；：,.;:!?！？（）()「」“”"'【】[\]｜|]/, CJK = /[㐀-鿿豈-﫿]/g;
function cut2(s, max3) {
  let t2 = s.trim();
  return t2.length > max3 ? `${t2.slice(0, max3)}\u2026` : t2;
}
function round(n) {
  return Math.round(n * 100) / 100;
}
function refTokens(text9) {
  let out2 = [];
  for (let m of text9.matchAll(/@([^\s@#]+)/g)) out2.push(m[1]);
  return out2;
}
function knownNames(input2) {
  let list = [], seen = /* @__PURE__ */ new Set(), add2 = (name40, kind, bound, hasImage) => {
    let n = (name40 || "").trim();
    if (!n) return;
    let key = `${n}\0${bound ? 1 : 0}`;
    seen.has(key) || (seen.add(key), list.push({ name: n, kind, bound, hasImage }));
  };
  for (let c10 of input2.characters) add2(c10.name, "character", !0, c10.hasImage);
  input2.scene && add2(input2.scene.name, "scene", !0, input2.scene.hasImage);
  for (let p of input2.props) add2(p.name, "prop", !0, p.hasImage);
  for (let u2 of input2.unbound || []) add2(u2.name, u2.kind, !1, !1);
  return list.sort((a, b) => b.name.length - a.name.length || Number(b.bound) - Number(a.bound));
}
function matchRef(raw2, names) {
  return names.find((n) => raw2.startsWith(n.name)) || null;
}
function parseSegments(lines) {
  let refined = [], simple = [];
  for (let line of lines) {
    let m = line.match(SHOT_LINE);
    if (m) {
      refined.push({ shot: Number(m[1]), start: Number(m[2]), end: Number(m[3]) });
      continue;
    }
    let t2 = line.match(TIME_LINE);
    t2 && simple.push({ shot: simple.length + 1, start: Number(t2[1]), end: Number(t2[2]) });
  }
  return refined.length ? { format: "refined", segments: refined } : simple.length ? { format: "simple", segments: simple } : { format: "none", segments: [] };
}
function stripQuotes(s) {
  return s.replace(QUOTE, " ");
}
function lintVideoPrompt(input2) {
  let text9 = String(input2.videoPrompt || "").replace(/\r\n?/g, `
`), nonWs = text9.replace(/\s/g, ""), cjkCount = (nonWs.match(CJK) || []).length, cjk = nonWs.length > 0 && cjkCount / nonWs.length >= 0.3, words2 = text9.split(/\s+/).filter(Boolean).length, lines = text9.split(`
`), { format, segments: segments2 } = parseSegments(lines), stats = { chars: nonWs.length, words: words2, cjk, segments: segments2.length, format }, items = [];
  if (!text9.trim()) return { style: input2.style, items, stats };
  let names = knownNames(input2), reported = /* @__PURE__ */ new Set(), report = (code, name40) => {
    let key = `${code}:${name40}`;
    reported.has(key) || (reported.add(key), items.push({ level: "warn", code, params: { name: name40 } }));
  };
  for (let raw2 of refTokens(text9)) {
    if (/^图片\d/.test(raw2)) continue;
    let hit = matchRef(raw2, names);
    if (hit)
      hit.bound ? hit.hasImage || report("ref_no_image", hit.name) : report("ref_unbound", hit.name);
    else {
      let head2 = raw2.split(NAME_STOP)[0] || raw2;
      head2 && report("ref_unknown", cut2(head2, 8));
    }
  }
  let firstLine = lines.find((l2) => l2.trim()) || "", castScope = HEADER_LINE.test(firstLine) ? firstLine : text9, characterNames = new Set(names.filter((n) => n.kind === "character").map((n) => n.name)), listed = /* @__PURE__ */ new Set();
  for (let raw2 of refTokens(castScope)) {
    let hit = matchRef(raw2, names);
    hit?.kind === "character" && listed.add(hit.name);
  }
  let boundChars = [...new Set(input2.characters.map((c10) => (c10.name || "").trim()).filter(Boolean))];
  if (listed.size !== boundChars.length) {
    let missing = boundChars.filter((n) => !listed.has(n));
    items.push({ level: "warn", code: "cast_mismatch", params: { listed: listed.size, bound: boundChars.length, missing: missing.join("\u3001") } });
  }
  let duration3 = Number(input2.duration) || 0;
  if (segments2.length) {
    let prev = 0;
    segments2.forEach((seg, i) => {
      i === 0 && seg.start !== 0 ? items.push({ level: "warn", code: "timeline_start", params: { shot: seg.shot, start: round(seg.start) } }) : i > 0 && seg.start !== prev && items.push({ level: "warn", code: "timeline_gap", params: { shot: seg.shot, prev: round(prev), start: round(seg.start) } }), seg.end <= seg.start && items.push({ level: "warn", code: "timeline_invalid", params: { shot: seg.shot, start: round(seg.start), end: round(seg.end) } }), prev = seg.end;
    }), duration3 > 0 && prev !== duration3 && items.push({ level: "warn", code: "timeline_total", params: { total: round(prev), duration: duration3 } });
  }
  input2.style === "refined" && (format !== "refined" ? items.push({ level: "info", code: "refined_format_missing", params: {} }) : (lines.some((l2) => SOUND_LINE.test(l2)) || items.push({ level: "info", code: "sound_missing", params: {} }), lines.some((l2) => CONSTRAINT_LINE.test(l2)) || items.push({ level: "info", code: "constraints_missing", params: {} })));
  let negatives = [];
  for (let line of lines) {
    if (CONSTRAINT_LINE.test(line)) continue;
    let plain = stripQuotes(line);
    for (let re6 of [NEGATIVE_ZH, NEGATIVE_EN])
      for (let m of plain.matchAll(re6)) {
        let at2 = m.index ?? 0;
        negatives.push(cut2(plain.slice(at2, at2 + 12).split(/[，。；;,.\n]/)[0] || m[0], 12));
      }
  }
  negatives.length && items.push({ level: "info", code: "negative_phrasing", params: { count: negatives.length, sample: negatives[0] } });
  let speakerNames = [...characterNames], noSpeaker = 0, noSpeakerSample = "";
  for (let line of lines) {
    let prevEnd = -1;
    for (let m of line.matchAll(QUOTE)) {
      let at2 = m.index ?? 0, quoteText = m[1] ?? m[2] ?? m[3] ?? "", sincePrev = prevEnd >= 0 ? line.slice(prevEnd, at2) : null;
      if (prevEnd = at2 + m[0].length, !quoteText.trim() || sincePrev !== null && /^[\s，,、。.…—-]*$/.test(sincePrev)) continue;
      let clause = (sincePrev ?? line.slice(0, at2)).split(/[。！？!?；;]/).pop() || "";
      SPEAKER_HINT.test(clause) || speakerNames.some((n) => n && clause.includes(n)) || (noSpeaker++, noSpeakerSample || (noSpeakerSample = cut2(quoteText, 12)));
    }
  }
  return noSpeaker && items.push({ level: "warn", code: "dialogue_no_speaker", params: { count: noSpeaker, sample: noSpeakerSample } }), (cjk ? stats.chars > PROMPT_SOFT_LIMIT.chars : words2 > PROMPT_SOFT_LIMIT.words) && items.push({ level: "info", code: "too_long", params: cjk ? { count: stats.chars, limit: PROMPT_SOFT_LIMIT.chars, unit: "chars" } : { count: words2, limit: PROMPT_SOFT_LIMIT.words, unit: "words" } }), { style: input2.style, items, stats };
}
function loadPromptLintInput(storyboardId) {
  let sb2 = db.select().from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.id, storyboardId), isNull(schema_exports.storyboards.deletedAt))).get();
  if (!sb2) return null;
  let dramaId = db.select({ dramaId: schema_exports.episodes.dramaId }).from(schema_exports.episodes).where(eq(schema_exports.episodes.id, sb2.episodeId)).get()?.dramaId ?? null, charIds = db.select({ id: schema_exports.storyboardCharacters.characterId }).from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, sb2.id)).all().map((r) => r.id), propIds = db.select({ id: schema_exports.storyboardProps.propId }).from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, sb2.id)).all().map((r) => r.id), characters2 = charIds.length ? db.select({ id: schema_exports.characters.id, name: schema_exports.characters.name, imageUrl: schema_exports.characters.imageUrl }).from(schema_exports.characters).where(and(inArray(schema_exports.characters.id, charIds), isNull(schema_exports.characters.deletedAt))).all() : [], props2 = propIds.length ? db.select({ id: schema_exports.props.id, name: schema_exports.props.name, imageUrl: schema_exports.props.imageUrl }).from(schema_exports.props).where(and(inArray(schema_exports.props.id, propIds), isNull(schema_exports.props.deletedAt))).all() : [], scene = sb2.sceneId ? db.select({ id: schema_exports.scenes.id, location: schema_exports.scenes.location, imageUrl: schema_exports.scenes.imageUrl }).from(schema_exports.scenes).where(and(eq(schema_exports.scenes.id, sb2.sceneId), isNull(schema_exports.scenes.deletedAt))).get() : void 0, unbound = [];
  if (dramaId) {
    let boundChar = new Set(characters2.map((c10) => c10.id)), boundProp = new Set(props2.map((p) => p.id));
    for (let c10 of db.select({ id: schema_exports.characters.id, name: schema_exports.characters.name }).from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNull(schema_exports.characters.deletedAt))).all())
      boundChar.has(c10.id) || unbound.push({ name: c10.name, kind: "character" });
    for (let s of db.select({ id: schema_exports.scenes.id, location: schema_exports.scenes.location }).from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNull(schema_exports.scenes.deletedAt))).all())
      s.id !== scene?.id && unbound.push({ name: s.location, kind: "scene" });
    for (let p of db.select({ id: schema_exports.props.id, name: schema_exports.props.name }).from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNull(schema_exports.props.deletedAt))).all())
      boundProp.has(p.id) || unbound.push({ name: p.name, kind: "prop" });
  }
  return {
    videoPrompt: sb2.videoPrompt || "",
    duration: sb2.duration,
    style: getPipelineOptions(dramaId).videoPromptStyle,
    characters: characters2.map((c10) => ({ name: c10.name, hasImage: !!(c10.imageUrl || "").trim() })),
    scene: scene ? { name: scene.location, hasImage: !!(scene.imageUrl || "").trim() } : null,
    props: props2.map((p) => ({ name: p.name, hasImage: !!(p.imageUrl || "").trim() })),
    unbound
  };
}
function lintStoryboardPrompt(storyboardId) {
  let input2 = loadPromptLintInput(storyboardId);
  return input2 ? lintVideoPrompt(input2) : null;
}

export { CJK, CONSTRAINT_LINE, DASH, HEADER_LINE, NAME_STOP, NEGATIVE_EN, NEGATIVE_ZH, NUM, PROMPT_SOFT_LIMIT, QUOTE, SEC, SHOT_LINE, SOUND_LINE, SPEAKER_HINT, TIME_LINE, cut2, knownNames, lintStoryboardPrompt, lintVideoPrompt, loadPromptLintInput, matchRef, parseSegments, refTokens, round, stripQuotes };
