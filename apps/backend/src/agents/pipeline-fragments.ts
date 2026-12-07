// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SHOOTABILITY_REWRITE } from "./fragments/shootability-rewrite";
import { SHOOTABILITY_STORYBOARD } from "./fragments/shootability-storyboard";
import { SHOT_LANGUAGE } from "./fragments/shot-language";
import { VIDEO_PROMPT_REFINED } from "./fragments/video-prompt-refined";

var PIPELINE_FRAGMENT = {
  /** 视频提示词精细模式：storyboard_breaker 与 prompt_generator 写 video_prompt 时遵守 */
  videoPromptRefined: "video_prompt.refined",
  /** 可拍性优化：剧本改写 */
  shootabilityRewrite: "script_rewriter.shootability",
  /** 可拍性优化：分镜拆解（规避写法） */
  shootabilityStoryboard: "storyboard_breaker.shootability",
  /** 镜头语言增强：分镜拆解 */
  shotLanguage: "storyboard_breaker.shot-language"
}, PIPELINE_FRAGMENT_DEFAULTS = {
  [PIPELINE_FRAGMENT.videoPromptRefined]: VIDEO_PROMPT_REFINED,
  [PIPELINE_FRAGMENT.shootabilityRewrite]: SHOOTABILITY_REWRITE,
  [PIPELINE_FRAGMENT.shootabilityStoryboard]: SHOOTABILITY_STORYBOARD,
  [PIPELINE_FRAGMENT.shotLanguage]: SHOT_LANGUAGE
};
function pipelineFragmentNames(type, opts, storyboardMode) {
  let names = [];
  if (type === "script_rewriter")
    opts.shootability && names.push(PIPELINE_FRAGMENT.shootabilityRewrite);
  else if (type === "storyboard_breaker") {
    let faithful = storyboardMode === "import";
    opts.shootability && !faithful && names.push(PIPELINE_FRAGMENT.shootabilityStoryboard), opts.shotLanguage && !faithful && names.push(PIPELINE_FRAGMENT.shotLanguage), opts.videoPromptStyle === "refined" && names.push(PIPELINE_FRAGMENT.videoPromptRefined);
  } else type === "prompt_generator" && opts.videoPromptStyle === "refined" && names.push(PIPELINE_FRAGMENT.videoPromptRefined);
  return names;
}

export { PIPELINE_FRAGMENT, PIPELINE_FRAGMENT_DEFAULTS, pipelineFragmentNames };
