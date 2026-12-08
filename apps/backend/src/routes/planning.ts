// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentErrorResponse, currentAgentLanguage, prepareEpisodePlanner, runEpisodePlanner } from "../agents/runners";
import { body } from "./assistant";
import { PlanningError, appendSource, applySinglePlan, beginPlanningRun, checkStoryBible, clearStoryBible, getDrama, getSourceInfo, getStoryBible, listPhases, listStyleRecommendations, previewPlanImpact, replaceSource, savePlanSettings, saveStoryBible, saveTargetShares } from "../services/episode-plan";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { invalidateTextContext } from "../services/text-context";
import { assertPlanningAllowed, runExclusivePlanning } from "../services/text-jobs";
import { listVideoModelRecommendations } from "../services/video-model-catalog";
import { badRequest, success } from "../utils/response";
import { logTaskError } from "../utils/task-logger";
import { status } from "../workbench/computer-use/system";
import { Hono } from "hono";

var app18 = new Hono();
function dramaIdOf(c10) {
  let id = Number(c10.req.param("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}
function langOf() {
  return currentAgentLanguage();
}
function fail(c10, err, where2) {
  let { status: status2, body: body6 } = agentErrorResponse(err);
  return err instanceof PlanningError || logTaskError("Planning", where2, { error: err?.message }), c10.json(body6, status2);
}
async function jsonBody(c10) {
  try {
    return await c10.req.json();
  } catch {
    return {};
  }
}
app18.get("/:id/source", (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, getSourceInfo(id, langOf()));
  } catch (err) {
    return fail(c10, err, "get-source");
  }
});
app18.put("/:id/source", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10);
  if (typeof body6.source_text != "string") return badRequest(c10, "source_text \u5FC5\u987B\u662F\u5B57\u7B26\u4E32");
  try {
    let lang = langOf();
    return assertPlanningAllowed(id, lang), success(c10, replaceSource(id, body6.source_text, lang));
  } catch (err) {
    return fail(c10, err, "put-source");
  }
});
app18.post("/:id/source/append", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10);
  if (typeof body6.text != "string") return badRequest(c10, "text \u5FC5\u987B\u662F\u5B57\u7B26\u4E32");
  try {
    let lang = langOf();
    return assertPlanningAllowed(id, lang), success(c10, appendSource(id, body6.text, lang));
  } catch (err) {
    return fail(c10, err, "append-source");
  }
});
app18.put("/:id/plan/settings", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10);
  try {
    return success(c10, savePlanSettings(id, body6.plan_mode, body6.plan_params, langOf()));
  } catch (err) {
    return fail(c10, err, "plan-settings");
  }
});
app18.post("/:id/plan/preview-impact", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  await jsonBody(c10);
  try {
    return success(c10, previewPlanImpact(id, langOf()));
  } catch (err) {
    return fail(c10, err, "preview-impact");
  }
});
app18.post("/:id/plan/run", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10), planInput = {
    dramaId: id,
    message: typeof body6.message == "string" ? body6.message : void 0,
    planMode: body6.plan_mode,
    planParams: body6.plan_params,
    useTargetShares: body6.use_target_shares === !0,
    model: body6.model || void 0,
    configId: Number.isInteger(Number(body6.config_id)) && Number(body6.config_id) > 0 ? Number(body6.config_id) : void 0
  };
  try {
    if (wantsEventStream(c10)) {
      assertPlanningAllowed(id, langOf());
      let prepared = await prepareEpisodePlanner(planInput), endPlan = beginPlanningRun(id), released = !1, release = () => {
        released || (released = !0, endPlan());
      };
      try {
        return serveDirectRunSse(
          c10,
          async ({ signal, channelKey }) => {
            try {
              return await prepared.execute({ abortSignal: signal, live: { channelKey, proseMode: "none" } });
            } finally {
              release();
            }
          },
          (err) => agentErrorResponse(err).body
        );
      } catch (err) {
        throw release(), err;
      }
    }
    let result2 = await runExclusivePlanning(id, () => runEpisodePlanner(planInput));
    return success(c10, result2);
  } catch (err) {
    return fail(c10, err, "plan-run");
  }
});
app18.post("/:id/plan/single", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, await runExclusivePlanning(id, () => applySinglePlan(id, langOf())));
  } catch (err) {
    return fail(c10, err, "plan-single");
  }
});
app18.get("/:id/phases", (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, listPhases(id, langOf()));
  } catch (err) {
    return fail(c10, err, "phases");
  }
});
app18.put("/:id/phases/targets", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10);
  try {
    return success(c10, saveTargetShares(id, body6.targets, langOf()));
  } catch (err) {
    return fail(c10, err, "phase-targets");
  }
});
app18.get("/:id/story-bible", (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, getStoryBible(id, langOf()));
  } catch (err) {
    return fail(c10, err, "get-story-bible");
  }
});
app18.put("/:id/story-bible", async (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody(c10), lang = langOf();
  try {
    if (getDrama(id, lang), body6.story_bible === null) {
      let cleared = clearStoryBible(id);
      return invalidateTextContext(id), success(c10, cleared);
    }
    let checked = checkStoryBible(body6.story_bible, lang);
    if (!checked.ok || !checked.bible)
      return c10.json({ code: 400, message: lang === "en" ? "Invalid story bible" : "\u5168\u5267\u8BBE\u5B9A\u683C\u5F0F\u4E0D\u6B63\u786E", reason: "invalid_story_bible", details: checked.errors }, 400);
    let saved = saveStoryBible(id, checked.bible);
    return invalidateTextContext(id), success(c10, saved);
  } catch (err) {
    return fail(c10, err, "put-story-bible");
  }
});
app18.get("/:id/style-recommendations", (c10) => {
  let id = dramaIdOf(c10);
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    let lang = langOf();
    getDrama(id, lang);
    let styles = listStyleRecommendations(id, lang), videoModels = listVideoModelRecommendations(id, lang);
    return success(c10, {
      current_style: styles.current_style,
      styles: styles.items,
      styles_created_at: styles.created_at,
      video_models: videoModels.items,
      video_models_created_at: videoModels.created_at
    });
  } catch (err) {
    return fail(c10, err, "style-recommendations");
  }
});
var planning_default = app18;

export { app18, dramaIdOf, fail, jsonBody, langOf, planning_default };
