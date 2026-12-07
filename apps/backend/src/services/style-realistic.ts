// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var REALISTIC_TOKENS = [
  "\u5199\u5B9E",
  "\u771F\u4EBA",
  "\u5B9E\u62CD",
  "\u7535\u5F71\u611F",
  "\u7167\u7247\u7EA7",
  "\u6444\u5F71",
  "realistic",
  "live-action",
  "live_action",
  "photoreal",
  "photorealistic",
  "cinematic",
  "photography",
  "photographic"
], NON_REALISTIC_TOKENS = [
  "\u52A8\u6F2B",
  "\u4E8C\u6B21\u5143",
  "3d",
  "\u6F2B\u5267",
  "\u56FD\u98CE",
  "\u624B\u7ED8",
  "\u50CF\u7D20",
  "\u5361\u901A",
  "anime",
  "animation",
  "cartoon",
  "illustration",
  "illustrated",
  "pixel",
  "painting",
  "fantasy",
  "gaming",
  "comic",
  "manga"
];
function isRealisticStyle(preset) {
  if (!preset) return !1;
  let haystack = [preset.name, preset.value, preset.tags].filter(Boolean).join(" ").toLowerCase();
  return NON_REALISTIC_TOKENS.some((t2) => haystack.includes(t2)) ? !1 : REALISTIC_TOKENS.some((t2) => haystack.includes(t2));
}

export { NON_REALISTIC_TOKENS, REALISTIC_TOKENS, isRealisticStyle };
