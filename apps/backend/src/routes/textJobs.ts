// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentErrorResponse, currentAgentLanguage, prepareGlobalRevision, runGlobalRevision } from "../agents/runners";
import { body } from "./assistant";
import { PlanningError } from "../services/episode-plan";
import { getRevisionRow, revisionView } from "../services/global-revision";
import { liveStreamRegistry, serveDirectRunSse, serveLiveChannelSse, wantsEventStream } from "../services/live-stream";
import { applyGlobalRevision, cancelTextJob, createTextJob, dramaTextStatus, estimateTextJob, getTextJob, listTextJobs, resumeTextJob, textJobChannelKey } from "../services/text-jobs";
import { badRequest, success } from "../utils/response";
import { logTaskError } from "../utils/task-logger";
import { status } from "../workbench/computer-use/system";
import { Hono } from "hono";

var app20 = new Hono();
function intParam2(c10, name40) {
  let n = Number(c10.req.param(name40));
  return Number.isInteger(n) && n > 0 ? n : null;
}
async function jsonBody2(c10) {
  try {
    return await c10.req.json();
  } catch {
    return {};
  }
}
function fail2(c10, err, where2) {
  let { status: status2, body: body6 } = agentErrorResponse(err);
  return err instanceof PlanningError || logTaskError("TextJob", where2, { status: status2, error: err?.message }), c10.json(body6, status2);
}
var toInt2 = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
};
app20.post("/dramas/:id/text-jobs/estimate", async (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, await estimateTextJob(id, await jsonBody2(c10)));
  } catch (err) {
    return fail2(c10, err, "estimate");
  }
});
app20.post("/dramas/:id/text-jobs", async (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, createTextJob(id, await jsonBody2(c10)));
  } catch (err) {
    return fail2(c10, err, "create");
  }
});
app20.get("/dramas/:id/text-jobs", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let active = ["1", "true"].includes(c10.req.query("active") || "");
  try {
    return success(c10, { jobs: listTextJobs(id, active) });
  } catch (err) {
    return fail2(c10, err, "list");
  }
});
app20.get("/dramas/:id/text-status", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  try {
    return success(c10, dramaTextStatus(id));
  } catch (err) {
    return fail2(c10, err, "text-status");
  }
});
app20.get("/text-jobs/:id", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u4EFB\u52A1 ID");
  try {
    return success(c10, getTextJob(id));
  } catch (err) {
    return fail2(c10, err, "get");
  }
});
app20.get("/text-jobs/:id/live", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u4EFB\u52A1 ID");
  try {
    let job = getTextJob(id);
    return serveLiveChannelSse(c10, textJobChannelKey(id), liveStreamRegistry, { job });
  } catch (err) {
    return fail2(c10, err, "live");
  }
});
app20.post("/text-jobs/:id/cancel", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u4EFB\u52A1 ID");
  try {
    return success(c10, cancelTextJob(id));
  } catch (err) {
    return fail2(c10, err, "cancel");
  }
});
app20.post("/text-jobs/:id/resume", (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u4EFB\u52A1 ID");
  try {
    return success(c10, resumeTextJob(id));
  } catch (err) {
    return fail2(c10, err, "resume");
  }
});
app20.post("/dramas/:id/global-revision", async (c10) => {
  let id = intParam2(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let body6 = await jsonBody2(c10), input2 = {
    dramaId: id,
    instruction: typeof body6.instruction == "string" ? body6.instruction : void 0,
    model: typeof body6.model == "string" && body6.model.trim() ? body6.model.trim() : void 0,
    configId: toInt2(body6.config_id)
  };
  try {
    if (wantsEventStream(c10)) {
      let prepared = await prepareGlobalRevision(input2);
      return serveDirectRunSse(
        c10,
        ({ signal, channelKey }) => prepared.execute({ abortSignal: signal, live: { channelKey, proseMode: "none" } }),
        (err) => agentErrorResponse(err).body
      );
    }
    let result2 = await runGlobalRevision(input2);
    return success(c10, result2);
  } catch (err) {
    return fail2(c10, err, "global-revision");
  }
});
app20.get("/dramas/:id/global-revision/:rid", (c10) => {
  let id = intParam2(c10, "id"), rid = intParam2(c10, "rid");
  if (!id || !rid) return badRequest(c10, "\u65E0\u6548\u7684 ID");
  try {
    return success(c10, revisionView(getRevisionRow(id, rid, currentAgentLanguage())));
  } catch (err) {
    return fail2(c10, err, "global-revision-get");
  }
});
app20.post("/dramas/:id/global-revision/:rid/apply", async (c10) => {
  let id = intParam2(c10, "id"), rid = intParam2(c10, "rid");
  if (!id || !rid) return badRequest(c10, "\u65E0\u6548\u7684 ID");
  try {
    return success(c10, applyGlobalRevision(id, rid, await jsonBody2(c10)));
  } catch (err) {
    return fail2(c10, err, "global-revision-apply");
  }
});
var textJobs_default = app20;

export { app20, fail2, intParam2, jsonBody2, textJobs_default, toInt2 };
