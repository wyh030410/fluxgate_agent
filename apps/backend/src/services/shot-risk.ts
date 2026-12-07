// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var P = "shots.risk.reason.", KEYWORDS = {
  mirror: { severity: 2, zh: ["\u955C\u5B50", "\u955C\u4E2D", "\u955C\u91CC", "\u5012\u5F71", "\u5012\u6620"], en: ["mirror", "mirrors", "reflection", "reflections", "reflected"] },
  text: { severity: 2, zh: ["\u5199\u7740", "\u5C4F\u5E55\u4E0A", "\u5B57\u5E55", "\u77ED\u4FE1", "\u4FE1\u4E0A", "\u7EB8\u6761\u4E0A", "\u5B57\u6761", "\u62DB\u724C", "\u6807\u8BED", "\u4E0A\u9762\u5199", "\u663E\u793A\u7740", "\u5F39\u5E55"], en: ["written", "on the screen", "phone screen", "computer screen", "subtitle", "subtitles", "caption", "text message", "the note says", "the letter says", "sign reads"] },
  together: { severity: 1, zh: ["\u540C\u65F6", "\u4E00\u8D77", "\u9F50\u58F0", "\u5F02\u53E3\u540C\u58F0", "\u4E0D\u7EA6\u800C\u540C", "\u7EB7\u7EB7", "\u9F50\u5237\u5237", "\u4E00\u9F50"], en: ["at the same time", "simultaneously", "together", "in unison", "all at once"] },
  crossing: { severity: 2, zh: ["\u4EA4\u53C9", "\u64E6\u80A9", "\u4EA4\u9519", "\u7A7F\u8FC7\u4EBA\u7FA4", "\u9519\u8EAB"], en: ["cross paths", "crossing paths", "brush past", "brushes past", "pass each other", "weave through"] },
  fight: { severity: 2, zh: ["\u6253\u6597", "\u626D\u6253", "\u640F\u6597", "\u53AE\u6253", "\u7F20\u6597", "\u683C\u6597", "\u6253\u6210\u4E00\u56E2", "\u626D\u6210\u4E00\u56E2", "\u4E92\u6BB4"], en: ["fight", "fights", "fighting", "brawl", "wrestle", "wrestling", "grapple", "scuffle"] },
  embrace: { severity: 1, zh: ["\u62E5\u62B1", "\u76F8\u62E5", "\u62B1\u4F4F", "\u7D27\u62B1", "\u6402\u4F4F", "\u62B1\u5728\u4E00\u8D77"], en: ["hug", "hugs", "hugging", "embrace", "embraces", "embracing"] },
  crowd: { severity: 2, zh: ["\u4EBA\u7FA4", "\u4F17\u4EBA", "\u56F4\u89C2", "\u4E00\u7FA4", "\u7FA4\u4F17", "\u5BBE\u5BA2", "\u6EE1\u5EA7"], en: ["crowd", "crowds", "onlookers", "everyone", "audience", "guests"] },
  costume: { severity: 2, zh: ["\u6362\u88C5", "\u6362\u4E0A", "\u6362\u4E86\u4E00\u8EAB", "\u66F4\u8863", "\u6362\u8863\u670D"], en: ["changes clothes", "changes into", "outfit change", "costume change"] },
  lighting: { severity: 1, zh: ["\u706F\u706D", "\u5173\u706F", "\u5F00\u706F", "\u95EA\u7535", "\u706F\u5149\u9AA4", "\u7A81\u7136\u4EAE", "\u7A81\u7136\u6697"], en: ["lights go out", "lightning", "turns on the light", "turns off the light", "lights flicker"] },
  smallProp: { severity: 1, zh: ["\u6212\u6307", "\u94A5\u5319", "\u836F\u7247", "\u836F\u4E38", "\u786C\u5E01", "\u7EBD\u6263", "\u8033\u73AF", "\u7EB8\u6761"], en: ["ring", "keys", "pill", "pills", "coin", "coins", "earring", "button"] }
}, RISK_REASON_KEYS = [
  `${P}manyCharacters`,
  `${P}refOverflow`,
  `${P}denseShots`,
  `${P}manySpeakers`,
  `${P}busyLine`,
  ...Object.keys(KEYWORDS).map((k2) => `${P}kw.${k2}`)
], ZH_VERBS = [
  "\u8F6C\u8EAB",
  "\u7AD9\u8D77",
  "\u8D77\u8EAB",
  "\u5750\u4E0B",
  "\u8E72\u4E0B",
  "\u8DEA\u4E0B",
  "\u8EBA\u4E0B",
  "\u653E\u4E0B",
  "\u62FF\u8D77",
  "\u4E3E\u8D77",
  "\u62AC\u8D77",
  "\u6361\u8D77",
  "\u63A5\u8FC7",
  "\u9012\u7ED9",
  "\u9012\u8FC7",
  "\u638F\u51FA",
  "\u62FF\u51FA",
  "\u6253\u5F00",
  "\u5173\u4E0A",
  "\u63A8\u5F00",
  "\u62C9\u5F00",
  "\u8D70\u8FDB",
  "\u8D70\u51FA",
  "\u8D70\u5411",
  "\u8D70\u5230",
  "\u8DD1\u5411",
  "\u8DD1\u51FA",
  "\u51B2\u5411",
  "\u51B2\u8FDB",
  "\u6251\u5411",
  "\u56DE\u5934",
  "\u4F4E\u5934",
  "\u62AC\u5934",
  "\u70B9\u5934",
  "\u6447\u5934",
  "\u6325\u624B",
  "\u62DB\u624B",
  "\u63E1\u4F4F",
  "\u6293\u4F4F",
  "\u62C9\u4F4F",
  "\u7529\u5F00",
  "\u6254\u4E0B",
  "\u6254\u6389",
  "\u6495\u5F00",
  "\u6495\u788E",
  "\u5012\u4E0B",
  "\u6454\u5012",
  "\u8DF3\u8D77",
  "\u64E6\u6389",
  "\u559D\u4E0B",
  "\u62E8\u901A",
  "\u6309\u4E0B",
  "\u6234\u4E0A",
  "\u8131\u4E0B",
  "\u62AB\u4E0A",
  "\u62D4\u51FA",
  "\u8E22\u5F00",
  "\u6572\u95E8",
  "\u6307\u7740",
  "\u770B\u5411",
  "\u671B\u5411",
  "\u540E\u9000",
  "\u8DD1",
  "\u6254",
  "\u8E22",
  "\u8DF3",
  "\u7838",
  "\u6293"
], EN_VERBS = [
  "walk",
  "run",
  "grab",
  "pick up",
  "put down",
  "turn",
  "stand up",
  "sit down",
  "open",
  "close",
  "throw",
  "jump",
  "push",
  "pull",
  "kick",
  "nod",
  "wave",
  "reach",
  "take",
  "drop",
  "step",
  "rush",
  "fall",
  "kneel",
  "lift",
  "raise",
  "point",
  "look",
  "glance",
  "slam",
  "tear",
  "pour",
  "dial",
  "knock",
  "back away"
], escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function enVerbPattern(v10) {
  let [head2, ...rest2] = v10.split(" "), tail2 = rest2.length ? `\\s+${rest2.map(escapeRe).join("\\s+")}` : "";
  return `${escapeRe(head2)}(?:s|es|ed|d|ing|ning|ped)?${tail2}`;
}
var ZH_VERB_RE = new RegExp([...ZH_VERBS].sort((a, b) => b.length - a.length).map(escapeRe).join("|"), "g"), EN_VERB_RE = new RegExp(`\\b(?:${EN_VERBS.map((v10) => `(${enVerbPattern(v10)})`).join("|")})\\b`, "gi"), SUB_SHOT_RE = /(?:【|\[)\s*(?:镜头|shot)\s*\d+/gi;
function stripQuoted(text9) {
  return text9.replace(/「[^」]*」|“[^”]*”|"[^"]*"|『[^』]*』/g, " ");
}
var SHOT_TAG_RE = /((?:【|\[)\s*(?:镜头|shot)\s*\d+[^】\]]*[】\]])\s*[（(]([^（）()]*[｜|][^（）()]*)[）)]/gi;
function stripShotTags(text9) {
  return text9.replace(SHOT_TAG_RE, (_m2, marker40, inner) => {
    let motion = inner.split(/[｜|]/).map((s) => s.trim()).find((s) => /^(?:动点|motion)\s*[:：]/i.test(s));
    return `${marker40} ${motion ? motion.replace(/^(?:动点|motion)\s*[:：]\s*/i, "") : ""}`;
  });
}
function countSubShots(description) {
  return (description.match(SUB_SHOT_RE) || []).length;
}
function matchKeywords(visual) {
  let text9 = visual.replace(/与此同时/g, " "), out2 = [];
  for (let [cat, def] of Object.entries(KEYWORDS)) {
    let words2 = [];
    for (let w of def.zh) text9.includes(w) && words2.push(w);
    for (let w of def.en)
      new RegExp(`\\b${escapeRe(w).replace(/\s+/g, "\\s+")}\\b`, "i").test(text9) && words2.push(w);
    words2.length && out2.push({ cat, words: words2, severity: def.severity });
  }
  return out2;
}
function maxActionsPerSentence(visual) {
  let sentences = visual.split(/[。！？；!?;\n]|(?:【|\[)\s*(?:镜头|shot)\s*\d+[^】\]]*[】\]]/i), max3 = 0;
  for (let s of sentences) {
    let found = /* @__PURE__ */ new Set();
    for (let m of s.matchAll(ZH_VERB_RE)) found.add(m[0]);
    for (let m of s.matchAll(EN_VERB_RE)) {
      let idx = m.slice(1).findIndex(Boolean);
      found.add(`en:${idx}`);
    }
    found.size > max3 && (max3 = found.size);
  }
  return max3;
}
function countSpeakers(description, names) {
  let uniq2 = [...new Set(names.map((n) => n.trim()).filter(Boolean))].sort((a, b) => b.length - a.length), taken = [], speakers = /* @__PURE__ */ new Set();
  for (let name40 of uniq2) {
    let re6 = new RegExp(`${escapeRe(name40)}[^\u300C\u300D\u201C\u201D"\\n\u3002\uFF01\uFF1F]{0,12}?[:\uFF1A]\\s*[\u300C\u201C"]`, "g");
    for (let m of description.matchAll(re6)) {
      let start = m.index ?? 0, end = start + name40.length;
      if (taken.some(([a, b]) => start >= a && end <= b)) continue;
      let gap = m[0].slice(name40.length);
      uniq2.some((other) => other !== name40 && gap.includes(other)) || (taken.push([start, end]), speakers.add(name40));
    }
  }
  if (!uniq2.length)
    for (let m of description.matchAll(/([一-龥]{1,4}?)(?:低声|轻声|大声|冷冷地|笑着)?(?:说|道|喊|问)[:：]\s*[「“"]/g))
      m[1] && m[1] !== "\u65C1\u767D" && speakers.add(m[1]);
  return speakers.delete("\u65C1\u767D"), speakers.size;
}
function levelOf(score, reasons) {
  return reasons.some((r) => r.severity === 3) || score >= 5 ? "high" : score >= 2 ? "medium" : "low";
}
function assessShotRisk(input2, opts = {}) {
  let refLimit = opts.refLimit && opts.refLimit > 0 ? opts.refLimit : 9, description = input2.description || "", visual = stripQuoted(stripShotTags(`${input2.title || ""}
${description}`)), characters2 = new Set((input2.character_ids || []).filter(Boolean)).size, props2 = new Set((input2.prop_ids || []).filter(Boolean)).size, refImages = (input2.scene_id ? 1 : 0) + characters2 + props2, subShots = countSubShots(description), duration3 = Math.max(0, Number(input2.duration) || 0), speakers = countSpeakers(description, input2.speaker_names || []), maxActions = maxActionsPerSentence(visual), reasons = [];
  if (characters2 > 3 && reasons.push({ key: `${P}manyCharacters`, params: { n: characters2 }, severity: characters2 >= 5 ? 3 : 2 }), refImages > refLimit && reasons.push({ key: `${P}refOverflow`, params: { n: refImages, limit: refLimit }, severity: 3 }), subShots >= 2 && duration3 > 0) {
    let avg2 = duration3 / subShots;
    avg2 < 2 && reasons.push({ key: `${P}denseShots`, params: { n: subShots, sec: Math.round(avg2 * 10) / 10, duration: duration3 }, severity: avg2 < 1.5 ? 3 : 2 });
  }
  speakers > 2 && reasons.push({ key: `${P}manySpeakers`, params: { n: speakers }, severity: speakers >= 4 ? 3 : 2 }), maxActions >= 3 && reasons.push({ key: `${P}busyLine`, params: { n: maxActions }, severity: maxActions >= 5 ? 2 : 1 });
  for (let k2 of matchKeywords(visual))
    reasons.push({ key: `${P}kw.${k2.cat}`, params: { words: k2.words.slice(0, 3).join(" / ") }, severity: k2.severity });
  reasons.sort((a, b) => b.severity - a.severity);
  let score = reasons.reduce((s, r) => s + r.severity, 0);
  return {
    storyboard_id: input2.storyboard_id,
    number: input2.number,
    title: input2.title || "",
    duration: duration3,
    level: levelOf(score, reasons),
    score,
    reasons,
    counts: { characters: characters2, ref_images: refImages, sub_shots: subShots, speakers, max_actions: maxActions }
  };
}
var LEVEL_RANK = { low: 0, medium: 1, high: 2 };
function assessEpisodeShotRisks(inputs, opts = {}) {
  let segments2 = [...inputs].sort((a, b) => a.number - b.number).map((i) => assessShotRisk(i, opts)), summary = { low: 0, medium: 0, high: 0 };
  for (let s of segments2) summary[s.level]++;
  let hardest = segments2.filter((s) => s.level !== "low").sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level] || b.score - a.score || a.number - b.number).slice(0, 2).map((s) => ({ storyboard_id: s.storyboard_id, number: s.number, level: s.level, score: s.score }));
  return { segments: segments2, summary, hardest };
}

export { EN_VERBS, EN_VERB_RE, KEYWORDS, LEVEL_RANK, P, RISK_REASON_KEYS, SHOT_TAG_RE, SUB_SHOT_RE, ZH_VERBS, ZH_VERB_RE, assessEpisodeShotRisks, assessShotRisk, countSpeakers, countSubShots, enVerbPattern, escapeRe, levelOf, matchKeywords, maxActionsPerSentence, stripQuoted, stripShotTags };
