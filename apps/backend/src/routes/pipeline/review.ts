// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentErrorResponse, currentAgentLanguage, prepareStoryReviewer, runStoryReviewer } from "../../agents/runners";
import { body } from "../assistant";
import { PlanningError } from "../../services/episode-plan";
import { serveDirectRunSse, wantsEventStream } from "../../services/live-stream";
import { dramaReviewSummary, getEpisodeReview, reviewRewriteInstruction } from "../../services/story-review";
import { assertEpisodeNotInActiveJob } from "../../services/text-jobs";
import { badRequest, success } from "../../utils/response";
import { logTaskError } from "../../utils/task-logger";
import { status } from "../../workbench/computer-use/system";
import { Hono } from "hono";

var app30 = new Hono();
function intParam4(c10, name40) {
  let n = Number(c10.req.param(name40));
  return Number.isInteger(n) && n > 0 ? n : null;
}
async function jsonBody3(c10) {
  try {
    return await c10.req.json();
  } catch {
    return {};
  }
}
function fail3(c10, err, where2) {
  let { status: status2, body: body6 } = agentErrorResponse(err);
  return err instanceof PlanningError || logTaskError("StoryReview", where2, { status: status2, error: err?.message }), c10.json(body6, status2);
}
var toInt4 = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
};
app30.post("/episodes/:id/review", async (c10) => {
  let id = intParam4(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let body6 = await jsonBody3(c10), reviewInput = {
    episodeId: id,
    dramaId: toInt4(body6.drama_id),
    model: typeof body6.model == "string" && body6.model.trim() ? body6.model.trim() : void 0,
    configId: toInt4(body6.config_id)
  };
  try {
    if (assertEpisodeNotInActiveJob(id), wantsEventStream(c10)) {
      let prepared = await prepareStoryReviewer(reviewInput);
      return serveDirectRunSse(
        c10,
        async ({ signal, channelKey }) => ({ review: (await prepared.execute({ abortSignal: signal, live: { channelKey, episodeId: id, proseMode: "none" } })).review }),
        (err) => agentErrorResponse(err).body
      );
    }
    let result2 = await runStoryReviewer(reviewInput);
    return success(c10, { review: result2.review });
  } catch (err) {
    return fail3(c10, err, "run");
  }
});
app30.get("/episodes/:id/review", (c10) => {
  let id = intParam4(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  try {
    return success(c10, { review: getEpisodeReview(id, currentAgentLanguage()) });
  } catch (err) {
    return fail3(c10, err, "get");
  }
});
app30.post("/episodes/:id/review/instruction", async (c10) => {
  let id = intParam4(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  try {
    return success(c10, reviewRewriteInstruction(id, await jsonBody3(c10), currentAgentLanguage()));
  } catch (err) {
    return fail3(c10, err, "instruction");
  }
});
app30.get("/dramas/:id/reviews", (c10) => {
  let id = intParam4(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, dramaReviewSummary(id, currentAgentLanguage()));
  } catch (err) {
    return fail3(c10, err, "summary");
  }
});
var review_default = app30;

export { app30, fail3, intParam4, jsonBody3, review_default, toInt4 };
