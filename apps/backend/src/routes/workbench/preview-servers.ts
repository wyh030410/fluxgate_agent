// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { WorkbenchError } from "../../workbench/errors";
import { detectAndWrite, detectPreviewServers } from "../../workbench/preview-servers/detect";
import { LaunchWriteError, readLaunchFile, writeAutoVerify } from "../../workbench/preview-servers/launch-config";
import { Hono } from "hono";

var UUID_RE3 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function bad2(message) {
  return new WorkbenchError("INVALID_COMMAND", message);
}
async function body3(c10) {
  let v10;
  try {
    v10 = await c10.req.json();
  } catch {
    throw bad2("request body must be JSON");
  }
  if (!v10 || typeof v10 != "object" || Array.isArray(v10)) throw bad2("request body must be a JSON object");
  return v10;
}
function sessionIdOf(v10) {
  if (typeof v10 != "string" || !UUID_RE3.test(v10)) throw bad2("sessionId must be a UUID");
  return v10;
}
function nameOf(v10) {
  if (typeof v10 != "string" || !v10.trim() || v10.length > 200) throw bad2("name must be a configuration name");
  return v10;
}
function publicConfig(state2) {
  return {
    path: ".claude/launch.json",
    exists: state2.exists,
    syntaxOk: state2.syntaxOk,
    version: state2.version,
    autoVerify: state2.autoVerify,
    autoVerifySetting: state2.autoVerifySetting ?? null,
    configurations: state2.configurations,
    issues: state2.issues
  };
}
function previewServerRoutes(deps) {
  let app36 = new Hono(), session = (sessionId2, opts = {}) => {
    let record4 = deps.service().getSession(deps.accountId(), sessionId2);
    if (opts.live && record4.archivedAt) throw new WorkbenchError("SESSION_ARCHIVED", "session is archived");
    return record4;
  };
  return app36.get("/preview-servers", (c10) => {
    try {
      let record4 = session(sessionIdOf(c10.req.query("sessionId"))), p = deps.preview();
      return c10.json({ ok: !0, data: { config: publicConfig(readLaunchFile(record4.cwd)), servers: p.manager.list(record4.id) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/preview-servers/logs", (c10) => {
    try {
      let record4 = session(sessionIdOf(c10.req.query("sessionId"))), name40 = nameOf(c10.req.query("name")), tail2 = Math.min(Math.max(Number(c10.req.query("tail") || 200), 1), 2e3), after2 = c10.req.query("after") ? Number(c10.req.query("after")) : void 0, logs = deps.preview().manager.logs(record4.id, name40, { tail: tail2, after: Number.isFinite(after2) ? after2 : void 0 });
      if (!logs) throw new WorkbenchError("INVALID_COMMAND", "no such server in this session", { hint: "server_not_found" });
      return c10.json({ ok: !0, data: logs });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/preview-servers/start", async (c10) => {
    try {
      let b = await body3(c10), record4 = session(sessionIdOf(b.sessionId), { live: !0 }), p = deps.preview(), info2 = await p.manager.start(p.contextOf(record4), nameOf(b.name), "user");
      return c10.json({ ok: !0, data: { server: info2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/preview-servers/stop", async (c10) => {
    try {
      let b = await body3(c10), record4 = session(sessionIdOf(b.sessionId)), info2 = await deps.preview().manager.stop(record4.id, nameOf(b.name));
      if (!info2) throw new WorkbenchError("INVALID_COMMAND", "no such server in this session", { hint: "server_not_found" });
      return c10.json({ ok: !0, data: { server: info2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/preview-servers/stop-all", async (c10) => {
    try {
      let b = await body3(c10), record4 = session(sessionIdOf(b.sessionId)), stopped = await deps.preview().manager.stopAll(record4.id);
      return c10.json({ ok: !0, data: { stopped } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/preview-servers/detect", async (c10) => {
    try {
      let b = await body3(c10), record4 = session(sessionIdOf(b.sessionId), { live: b.write === !0 });
      if (b.write !== void 0 && typeof b.write != "boolean") throw bad2("write must be true or false");
      if (b.write === !0) {
        let r = detectAndWrite(record4.cwd);
        return c10.json({ ok: !0, data: { detection: r.detection, written: r.written, reason: r.written ? null : r.reason, config: publicConfig(readLaunchFile(record4.cwd)) } });
      }
      return c10.json({ ok: !0, data: { detection: detectPreviewServers(record4.cwd), written: !1, reason: null, config: publicConfig(readLaunchFile(record4.cwd)) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/preview-servers/auto-verify", async (c10) => {
    try {
      let b = await body3(c10), record4 = session(sessionIdOf(b.sessionId), { live: !0 });
      if (typeof b.enabled != "boolean") throw bad2("enabled must be true or false");
      let state2;
      try {
        state2 = writeAutoVerify(record4.cwd, b.enabled);
      } catch (err) {
        throw err instanceof LaunchWriteError ? new WorkbenchError("INVALID_COMMAND", err.message, { hint: "launch_json_invalid" }) : new WorkbenchError("WORKSPACE_IO_ERROR", "could not write .claude/launch.json", { detail: String(err?.message ?? err).slice(0, 300) });
      }
      return c10.json({ ok: !0, data: { config: publicConfig(state2), appliesTo: "next_engine_start" } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { UUID_RE3, bad2, body3, nameOf, previewServerRoutes, publicConfig, sessionIdOf };
