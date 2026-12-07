// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var ASSET_FACETS = {
  pose: [
    {
      id: "shot",
      options: [
        { id: "full", match: { categoryPrefixes: ["\u5168\u8EAB"] } },
        { id: "upper", match: { categoryPrefixes: ["\u4E0A\u534A\u8EAB", "\u534A\u8EAB"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    },
    {
      id: "style",
      options: [
        { id: "standard", match: { categoryIncludes: ["\u6807\u51C6\u7CFB"] } },
        { id: "sexy", match: { categoryIncludes: ["\u6027\u611F\u7CFB"], tags: ["\u6027\u611F\u30FB\u5927\u80C6\u7CFB"] } },
        { id: "cute", match: { tags: ["\u53EF\u7231\u7CFB"] } },
        { id: "cleavage", match: { tags: ["\u6324\u80F8\u30FB\u5F3A\u8C03\u4E8B\u4E1A\u7EBF\u7CFB"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    },
    {
      id: "action",
      options: [
        { id: "stand", match: { tags: ["\u7AD9\u59FF"] } },
        { id: "sit", match: { tags: ["\u5750\u59FF", "\u4FA7\u5750\u30FB\u5973\u5B69\u5750"] } },
        { id: "kneel", match: { tags: ["\u8DEA\u7ACB", "\u8DEA\u7ACB\u30FB\u56DB\u80A2\u7740\u5730"] } },
        { id: "lie", match: { tags: ["\u8DB4\u5367"] } },
        { id: "squat", match: { tags: ["\u8E72\u59FF"] } },
        { id: "other", match: { tags: ["\u524D\u503E", "\u626D\u8EAB", "\u540E\u4EF0\u30FB\u633A\u80CC", "\u7279\u6B8A"] }, fallback: !0 }
      ]
    },
    {
      id: "angle",
      options: [
        { id: "front", match: { tags: ["\u6B63\u9762"] } },
        { id: "diagonal", match: { tags: ["\u659C\u4FA7"] } },
        { id: "side", match: { tags: ["\u4FA7\u9762"] } },
        { id: "high", match: { tags: ["\u4FEF\u89C6"] } },
        { id: "low", match: { tags: ["\u4EF0\u89C6"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    }
  ],
  people: [
    {
      id: "type",
      options: [
        { id: "face", match: { categories: ["\u6B63\u8138\u53C2\u8003"], categoryPrefixes: ["\u6B63\u8138"] } },
        { id: "styling", match: { categories: ["\u9020\u578B\u6C1B\u56F4"], categoryPrefixes: ["\u9020\u578B"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    },
    {
      id: "length",
      options: [
        { id: "short", match: { tags: ["\u77ED\u53D1"] } },
        { id: "medium", match: { tags: ["\u4E2D\u53D1"] } },
        { id: "mediumLong", match: { tags: ["\u4E2D\u957F\u53D1"] } },
        { id: "long", match: { tags: ["\u957F\u53D1"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    },
    {
      id: "hairstyle",
      options: [
        { id: "curly", match: { titleKeywords: ["\u5377", "\u6CE2\u6D6A"] } },
        { id: "straight", match: { titleKeywords: ["\u76F4\u53D1", "\u987A\u76F4"] } },
        { id: "bob", match: { titleKeywords: ["\u6CE2\u6CE2"] } },
        { id: "bangs", match: { titleKeywords: ["\u5218\u6D77"], titleExcludes: ["\u65E0\u5218\u6D77"] } },
        { id: "other", match: {}, fallback: !0 }
      ]
    }
  ]
};
function facetsFor(library) {
  return Object.prototype.hasOwnProperty.call(ASSET_FACETS, library) ? ASSET_FACETS[library] : [];
}
function ruleMatches(rule, item) {
  let title2 = item.title.toLowerCase();
  return rule.titleExcludes?.some((k2) => title2.includes(k2.toLowerCase())) ? matchesStructured(rule, item) : matchesStructured(rule, item) || !!rule.titleKeywords?.some((k2) => title2.includes(k2.toLowerCase()));
}
function matchesStructured(rule, item) {
  let category = item.category;
  return !!(rule.categories?.includes(category) || rule.categoryPrefixes?.some((p) => category.startsWith(p)) || rule.categoryIncludes?.some((p) => category.includes(p)) || rule.tags?.some((t2) => item.tags.includes(t2)));
}
function optionMatches(dimension, option, item) {
  return ruleMatches(option.match, item) ? !0 : option.fallback ? !dimension.options.some((o) => !o.fallback && ruleMatches(o.match, item)) : !1;
}
function normalizeFacetSelection(dimensions, raw2) {
  let out2 = {};
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) return out2;
  let record4 = raw2;
  for (let dimension of dimensions) {
    let value = record4[dimension.id];
    if (!Array.isArray(value)) continue;
    let known = new Set(dimension.options.map((o) => o.id)), picked = [];
    for (let v10 of value) typeof v10 == "string" && known.has(v10) && !picked.includes(v10) && picked.push(v10);
    picked.length > 0 && (out2[dimension.id] = picked);
  }
  return out2;
}
function hasFacetSelection(selection) {
  return Object.values(selection).some((list) => list.length > 0);
}
function matchesFacetSelection(dimensions, selection, item, skip) {
  for (let dimension of dimensions) {
    if (dimension.id === skip) continue;
    let picked = selection[dimension.id];
    if (!picked || picked.length === 0) continue;
    if (!dimension.options.some((o) => picked.includes(o.id) && optionMatches(dimension, o, item))) return !1;
  }
  return !0;
}
function facetCounts(dimensions, items, selection) {
  let counts = {};
  for (let dimension of dimensions) {
    let row = {};
    for (let option of dimension.options) row[option.id] = 0;
    for (let item of items)
      if (matchesFacetSelection(dimensions, selection, item, dimension.id))
        for (let option of dimension.options) optionMatches(dimension, option, item) && (row[option.id] += 1);
    counts[dimension.id] = row;
  }
  return counts;
}

export { ASSET_FACETS, facetCounts, facetsFor, hasFacetSelection, matchesFacetSelection, matchesStructured, normalizeFacetSelection, optionMatches, ruleMatches };
