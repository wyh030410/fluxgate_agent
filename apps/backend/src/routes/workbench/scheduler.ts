// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ScheduleConfigError } from "../../workbench/scheduler/validate";
import { Hono } from "hono";

function errorBody2(e10) {
  return e10 instanceof ScheduleConfigError ? { ok: !1, error: { message: e10.message, code: e10.code } } : { ok: !1, error: { message: String(e10) } };
}
function schedulerRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/", (c10) => {
    try {
      let data = deps.scheduler().listSchedules(deps.accountId());
      return c10.json({ ok: !0, data });
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 500);
    }
  }), app36.get("/:id", (c10) => {
    try {
      let data = deps.scheduler().getSchedule(deps.accountId(), c10.req.param("id"));
      return data ? c10.json({ ok: !0, data }) : c10.json({ ok: !1, error: { message: "schedule not found" } }, 404);
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 500);
    }
  }), app36.get("/:id/runs", (c10) => {
    try {
      let limit = c10.req.query("limit") ? parseInt(c10.req.query("limit"), 10) : void 0, data = deps.scheduler().listRuns(deps.accountId(), c10.req.param("id"), limit);
      return c10.json({ ok: !0, data });
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 500);
    }
  }), app36.get("/:id/rules", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.scheduler().listRules(deps.accountId(), c10.req.param("id")) });
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 500);
    }
  }), app36.get("/:id/actions", (c10) => {
    try {
      if (!deps.scheduler().getSchedule(deps.accountId(), c10.req.param("id"))) return c10.json({ ok: !1, error: { message: "schedule not found" } }, 404);
      let data = deps.scheduler().listActions(c10.req.param("id"));
      return c10.json({ ok: !0, data });
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 500);
    }
  }), app36.post("/", async (c10) => {
    try {
      let body6 = await c10.req.json(), rec = await deps.scheduler().create(deps.accountId(), body6);
      return c10.json({ ok: !0, data: rec }, 201);
    } catch (e10) {
      return c10.json(errorBody2(e10), 400);
    }
  }), app36.patch("/:id", async (c10) => {
    try {
      let body6 = await c10.req.json(), rec = await deps.scheduler().update(deps.accountId(), c10.req.param("id"), body6);
      return c10.json({ ok: !0, data: rec });
    } catch (e10) {
      let isNotFound = !(e10 instanceof ScheduleConfigError) && String(e10).includes("not found");
      return c10.json(errorBody2(e10), isNotFound ? 404 : 400);
    }
  }), app36.delete("/:id", async (c10) => {
    try {
      return await deps.scheduler().delete(deps.accountId(), c10.req.param("id")), c10.json({ ok: !0 });
    } catch (e10) {
      let isNotFound = String(e10).includes("not found");
      return c10.json({ ok: !1, error: { message: String(e10) } }, isNotFound ? 404 : 400);
    }
  }), app36.post("/:id/pause", async (c10) => {
    try {
      let rec = await deps.scheduler().pause(deps.accountId(), c10.req.param("id"));
      return c10.json({ ok: !0, data: rec });
    } catch (e10) {
      let isNotFound = String(e10).includes("not found");
      return c10.json({ ok: !1, error: { message: String(e10) } }, isNotFound ? 404 : 400);
    }
  }), app36.post("/:id/resume", async (c10) => {
    try {
      let rec = await deps.scheduler().resume(deps.accountId(), c10.req.param("id"));
      return c10.json({ ok: !0, data: rec });
    } catch (e10) {
      let isNotFound = String(e10).includes("not found");
      return c10.json({ ok: !1, error: { message: String(e10) } }, isNotFound ? 404 : 400);
    }
  }), app36.post("/:id/run-now", async (c10) => {
    try {
      let run3 = await deps.scheduler().runNow(deps.accountId(), c10.req.param("id"));
      return c10.json({ ok: !0, data: run3 });
    } catch (e10) {
      let isNotFound = String(e10).includes("not found");
      return c10.json({ ok: !1, error: { message: String(e10) } }, isNotFound ? 404 : 400);
    }
  }), app36.post("/preview-times", async (c10) => {
    try {
      let { cronExpr, timezone, n, after: after2 } = await c10.req.json();
      if (!cronExpr || !timezone)
        return c10.json({ ok: !1, error: { message: "cronExpr and timezone are required" } }, 400);
      let count4 = Math.min(n ?? 3, 20), afterDate = after2 ? new Date(after2) : void 0, times2 = deps.scheduler().nextFireTimes(cronExpr, timezone, count4, afterDate);
      return c10.json({ ok: !0, data: times2.map((t2) => t2.toISOString()) });
    } catch (e10) {
      return c10.json({ ok: !1, error: { message: String(e10) } }, 400);
    }
  }), app36;
}

export { errorBody2, schedulerRoutes };
