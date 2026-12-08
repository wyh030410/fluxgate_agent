// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { eq } from "drizzle-orm";

var DEFAULT_PIPELINE_OPTIONS = Object.freeze({
  shootability: !1,
  shotLanguage: !1,
  videoPromptStyle: "simple"
});
function normalizePipelineOptions(raw2) {
  let v10 = raw2;
  if (typeof v10 == "string")
    try {
      v10 = JSON.parse(v10);
    } catch {
      v10 = null;
    }
  return (!v10 || typeof v10 != "object") && (v10 = {}), {
    shootability: v10.shootability === !0,
    shotLanguage: v10.shotLanguage === !0,
    videoPromptStyle: v10.videoPromptStyle === "refined" ? "refined" : "simple"
  };
}
function mergePipelineOptions(current, patch) {
  let base7 = normalizePipelineOptions(current);
  return normalizePipelineOptions({ ...base7, ...patch && typeof patch == "object" ? patch : {} });
}
function getPipelineOptions(dramaId) {
  if (!dramaId) return { ...DEFAULT_PIPELINE_OPTIONS };
  try {
    let row = db.select({ v: schema_exports.dramas.pipelineOptions }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
    return normalizePipelineOptions(row?.v);
  } catch {
    return { ...DEFAULT_PIPELINE_OPTIONS };
  }
}

export { DEFAULT_PIPELINE_OPTIONS, getPipelineOptions, mergePipelineOptions, normalizePipelineOptions };
