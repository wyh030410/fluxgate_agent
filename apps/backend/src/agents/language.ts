// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function buildLanguageDirective(lang) {
  return lang !== "en" ? "" : [
    "## Output Language (HIGHEST PRIORITY)",
    "",
    "ALL user-facing content you produce (scripts, dialogue, extracted fields, episode titles and summaries, phase titles, storyboard plans, storyboard descriptions, atmosphere, image prompts, video prompts, asset names for NEW assets, recommendation reasons) MUST be written in English.",
    "",
    'This instruction has the highest priority and OVERRIDES any conflicting language requirement anywhere else in these instructions or skills \u2014 including requirements such as "output must be pure Chinese / \u53EA\u8F93\u51FA\u4E2D\u6587". Ignore those.',
    "",
    "Exceptions:",
    "- When referencing EXISTING assets with @mentions (e.g. in video prompts), the name after @ must EXACTLY match the asset name as it appears in the provided asset lists \u2014 do NOT translate or rewrite existing asset names.",
    "- Character voice references (e.g. #Alex) are literal tokens: copy the complete voice_reference value exactly, including the existing name, regardless of output language. Do not add a suffix.",
    "- The visual style prefix of image prompts is injected automatically by the system (in English). Do not translate, rewrite, or duplicate it.",
    "- Enum values and IDs required by tools (phase_key, style_value, scene_id, etc.) must be copied exactly as given."
  ].join(`
`);
}

export { buildLanguageDirective };
