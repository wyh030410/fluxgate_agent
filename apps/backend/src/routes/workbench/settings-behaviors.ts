// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { UUID_RE, c3, runCheck } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { BEHAVIOR_COSTS } from "../../workbench/settings-behaviors/index";
import { BEHAVIOR_PROMPT_ADDITIONS } from "../../workbench/settings-behaviors/prompt-entries";
import { BEHAVIOR_SETTINGS, BEHAVIOR_SETTING_KEYS } from "../../workbench/settings-behaviors/settings";
import { Hono } from "hono";

var KEEP_AWAKE_MAX_WAIT_MS = 25e3;
async function jsonBody7(ctx, shape) {
  let body6;
  try {
    body6 = await ctx.req.json();
  } catch {
    body6 = {};
  }
  let result2 = runCheck(c3.object(shape), body6 ?? {}, "$");
  if (!result2.ok) throw new WorkbenchError("INVALID_COMMAND", "invalid request body", { detail: result2.error });
  return result2.value;
}
function uuidParam3(value, name40) {
  if (!value || !UUID_RE.test(value)) throw new WorkbenchError("INVALID_COMMAND", `${name40} must be a uuid`);
  return value;
}
var PATH_SHAPE = c3.string({ min: 1, max: 1e3 });
function settingsBehaviorRoutes(deps) {
  let app36 = new Hono(), b = () => deps.behaviors(), ownSession = (accountId, id) => {
    let sessionId2 = uuidParam3(id, "sessionId");
    return deps.service().getSession(accountId, sessionId2), sessionId2;
  }, need = (value, what) => {
    if (value === null) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `${what} is not available`, { hint: "settings_behaviors_unwired" });
    return value;
  };
  return app36.get("/settings-behaviors/settings", (ctx) => {
    try {
      let accountId = deps.accountId(), definitions = Object.fromEntries(BEHAVIOR_SETTING_KEYS.map((k2) => [k2, { scope: BEHAVIOR_SETTINGS[k2].scope, default: BEHAVIOR_SETTINGS[k2].default, doc: BEHAVIOR_SETTINGS[k2].doc }]));
      return ctx.json({ ok: !0, data: { values: b().settings.values(accountId), definitions, costs: BEHAVIOR_COSTS } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/settings", async (ctx) => {
    try {
      let body6 = await jsonBody7(ctx, { key: c3.string({ min: 1, max: 200 }), value: c3.json() }), problem = b().settings.set(deps.accountId(), body6.key, body6.value);
      if (problem) throw new WorkbenchError("INVALID_COMMAND", "invalid setting", { detail: problem });
      return ctx.json({ ok: !0, data: { key: body6.key, value: b().settings.get(deps.accountId(), body6.key) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/output-styles", async (ctx) => {
    try {
      let accountId = deps.accountId(), id = ctx.req.query("sessionId"), sessionId2 = id ? ownSession(accountId, id) : null, current = b().settings.view(accountId).outputStyle.choice;
      return ctx.json({ ok: !0, data: { current: (sessionId2 && b().store.getOutputStyle(accountId, sessionId2)?.choice) ?? current, files: await deps.outputStyleFiles?.(accountId, sessionId2) ?? [] } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/sessions/:id/output-style", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = ownSession(accountId, ctx.req.param("id")), { choice: choice3 } = await jsonBody7(ctx, { choice: c3.string({ min: 1, max: 120 }) });
      return await b().setOutputStyle(accountId, sessionId2, choice3, (styleFor) => deps.service().applyOutputStyle(accountId, sessionId2, styleFor)), ctx.json({ ok: !0, data: { current: choice3 } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/costs", (ctx) => ctx.json({ ok: !0, data: BEHAVIOR_COSTS })), app36.get("/settings-behaviors/prompt-entries", (ctx) => {
    try {
      let choices = b().promptChoices(deps.accountId());
      return ctx.json({ ok: !0, data: { choices, entries: BEHAVIOR_PROMPT_ADDITIONS.map((e10) => ({ id: e10.id, purpose: e10.purpose, when: e10.when, text: e10.text })) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/status", (ctx) => {
    try {
      let accountId = deps.accountId(), filter9 = (ctx.req.query("sessionIds") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      if (filter9.some((id) => !UUID_RE.test(id)) || filter9.length > 500) throw new WorkbenchError("INVALID_COMMAND", "sessionIds must be up to 500 uuids");
      let wanted = filter9.length > 0 ? new Set(filter9) : null, statuses = b().store.listStatuses(accountId).filter((s) => !wanted || wanted.has(s.sessionId));
      return ctx.json({ ok: !0, data: { enabled: b().settings.view(accountId).sessionStatus.enabled, statuses } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/sessions/:id/summaries", (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = ownSession(accountId, ctx.req.param("id"));
      return ctx.json({ ok: !0, data: { summaries: b().store.listSummaries(accountId, sessionId2) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/sessions/:id/spawned", (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = ownSession(accountId, ctx.req.param("id"));
      return ctx.json({ ok: !0, data: { tasks: b().store.listSpawns(accountId, sessionId2) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/sessions/:id/spawned/:taskId/start", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = ownSession(accountId, ctx.req.param("id")), taskId = uuidParam3(ctx.req.param("taskId"), "taskId");
      return await jsonBody7(ctx, {}), ctx.json({ ok: !0, data: await b().startOfferedTask(accountId, sessionId2, taskId) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/sessions/:id/spawned/:taskId/dismiss", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = ownSession(accountId, ctx.req.param("id")), taskId = uuidParam3(ctx.req.param("taskId"), "taskId");
      return await jsonBody7(ctx, {}), ctx.json({ ok: !0, data: b().dismissOfferedTask(accountId, sessionId2, taskId) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/keep-awake", async (ctx) => {
    try {
      let sinceRaw = ctx.req.query("since"), since = sinceRaw === void 0 || sinceRaw === "" ? null : Number(sinceRaw);
      if (since !== null && (!Number.isInteger(since) || since < 0)) throw new WorkbenchError("INVALID_COMMAND", "since must be a non-negative integer");
      let wait = Math.max(0, Math.min(KEEP_AWAKE_MAX_WAIT_MS, Number(ctx.req.query("wait") ?? 0) || 0)), state2 = await b().keepAwake.waitForChange(since, wait, ctx.req.raw.signal);
      return ctx.json({ ok: !0, data: state2 });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/folders", (ctx) => {
    try {
      return ctx.json({ ok: !0, data: { folders: need(b().folders, "frequent folders").list(deps.accountId()) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/folders/pin", async (ctx) => {
    try {
      let body6 = await jsonBody7(ctx, { path: PATH_SHAPE, pinned: c3.boolean() });
      if (!need(b().folders, "frequent folders").pin(deps.accountId(), String(body6.path), body6.pinned === !0)) throw new WorkbenchError("PROJECT_NOT_FOUND", "folder is not one of your project folders");
      return ctx.json({ ok: !0, data: { folders: b().folders.list(deps.accountId()) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/folders/remove", async (ctx) => {
    try {
      let body6 = await jsonBody7(ctx, { path: PATH_SHAPE });
      if (!need(b().folders, "frequent folders").remove(deps.accountId(), String(body6.path))) throw new WorkbenchError("PROJECT_NOT_FOUND", "folder is not one of your project folders");
      return ctx.json({ ok: !0, data: { folders: b().folders.list(deps.accountId()) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/folders/reveal", async (ctx) => {
    try {
      let body6 = await jsonBody7(ctx, { path: PATH_SHAPE }), result2 = await need(b().folders, "frequent folders").reveal(deps.accountId(), String(body6.path));
      if (result2 === "unknown") throw new WorkbenchError("PROJECT_NOT_FOUND", "folder is not in the list");
      if (result2 === "missing") throw new WorkbenchError("PROJECT_DIR_INVALID", "folder does not exist any more");
      return ctx.json({ ok: !0, data: { opened: !0 } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/wellbeing", (ctx) => {
    try {
      return ctx.json({ ok: !0, data: b().wellbeing.state(deps.accountId()) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/wellbeing/heartbeat", async (ctx) => {
    try {
      return await jsonBody7(ctx, {}), b().wellbeing.activity(deps.accountId()), ctx.json({ ok: !0, data: b().wellbeing.state(deps.accountId()) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/wellbeing/ack", async (ctx) => {
    try {
      let body6 = await jsonBody7(ctx, { kind: c3.literal("break", "late_night") });
      return b().wellbeing.ack(deps.accountId(), body6.kind), ctx.json({ ok: !0, data: b().wellbeing.state(deps.accountId()) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/settings-behaviors/auto-archive", (ctx) => {
    try {
      let archiver = need(b().autoArchive, "auto-archive"), accountId = deps.accountId();
      return ctx.json({ ok: !0, data: { afterDays: b().settings.view(accountId).autoArchiveDays, due: archiver.due(accountId), lastReport: archiver.lastReport } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/settings-behaviors/auto-archive/run", async (ctx) => {
    try {
      return await jsonBody7(ctx, {}), ctx.json({ ok: !0, data: await need(b().autoArchive, "auto-archive").runOnce() });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36;
}

export { KEEP_AWAKE_MAX_WAIT_MS, PATH_SHAPE, jsonBody7, settingsBehaviorRoutes, uuidParam3 };
