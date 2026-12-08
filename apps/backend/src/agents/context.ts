// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getContentLanguage } from "../services/app-settings";
import { RequestContext } from "@mastra/core/di";

var STORYBOARD_MODES = ["rule", "ai_plan", "import"];
function normalizeAgentLanguage(v10) {
  return v10 === "en" ? "en" : "zh";
}
function buildAgentRequestContext(values2) {
  let rc2 = new RequestContext();
  return values2.episodeId && rc2.set("episodeId", values2.episodeId), rc2.set("dramaId", values2.dramaId), values2.modelOverride && rc2.set("modelOverride", values2.modelOverride), values2.textConfigId && rc2.set("textConfigId", values2.textConfigId), rc2.set("language", normalizeAgentLanguage(values2.language ?? getContentLanguage())), values2.storyboardMode && rc2.set("storyboardMode", values2.storyboardMode), values2.continuity && rc2.set("continuity", values2.continuity), rc2;
}
function getEpisodeId(requestContext) {
  let v10 = requestContext?.get("episodeId");
  return typeof v10 == "number" ? v10 : null;
}
function getDramaId(requestContext) {
  let v10 = requestContext?.get("dramaId");
  return typeof v10 == "number" ? v10 : null;
}
function getContentLanguageFromRC(requestContext) {
  let v10 = requestContext?.get("language");
  return typeof v10 == "string" && v10 ? normalizeAgentLanguage(v10) : null;
}
function getAgentLanguage(requestContext) {
  return getContentLanguageFromRC(requestContext) || "zh";
}
function getStoryboardMode(requestContext) {
  let v10 = requestContext?.get("storyboardMode");
  return v10 === "ai_plan" || v10 === "import" ? v10 : "rule";
}
var SCRIPT_BASIS_HASH_KEY = "scriptBasisHash", SCRIPT_CONTENT_CHANGED_KEY = "scriptContentChanged";
function getRCValue(requestContext, key) {
  return requestContext?.get(key);
}
function setRCValue(requestContext, key, value) {
  requestContext?.set(key, value);
}
var ON_TOOL_SAVED_KEY = "onToolSaved";
function notifyToolSaved(requestContext, event) {
  let fn = getRCValue(requestContext, ON_TOOL_SAVED_KEY);
  if (typeof fn == "function")
    try {
      fn(event);
    } catch {
    }
}

export { ON_TOOL_SAVED_KEY, SCRIPT_BASIS_HASH_KEY, SCRIPT_CONTENT_CHANGED_KEY, STORYBOARD_MODES, buildAgentRequestContext, getAgentLanguage, getContentLanguageFromRC, getDramaId, getEpisodeId, getRCValue, getStoryboardMode, normalizeAgentLanguage, notifyToolSaved, setRCValue };
