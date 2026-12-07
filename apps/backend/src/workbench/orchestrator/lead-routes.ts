// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "../../routes/workbench/deps";
import { RESOLVED_SUMMARY_MAX } from "../contracts/orchestrator";
import { WorkbenchError } from "../errors";

function projectLeadRoutes(deps) {
  let app36 = new Hono2(), answered = /* @__PURE__ */ new Map(), inFlight4 = /* @__PURE__ */ new Map();
  return app36.get("/lead/sessions/:id", (c10) => {
    try {
      let id = c10.req.param("id");
      if (!uuid3.safeParse(id).success) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
      return c10.json({ ok: !0, data: deps.lead().info(deps.accountId(), id.toLowerCase()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/lead/projects/:id", (c10) => {
    try {
      let id = c10.req.param("id");
      if (!uuid3.safeParse(id).success) throw new WorkbenchError("INVALID_COMMAND", "project id must be a UUID");
      return c10.json({ ok: !0, data: deps.lead().getDefaults(deps.accountId(), id.toLowerCase()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/lead/projects", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.lead().projectSummaries(deps.accountId()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/lead/projects/:id/:section", (c10) => {
    try {
      let lead = deps.lead(), ops = lead.projects, store2 = ops.store, a = deps.accountId(), id = c10.req.param("id").toLowerCase(), p = store2.settings(a, id), leadId = lead.leadOfProject(a, id), data;
      switch (c10.req.param("section")) {
        case "settings":
          data = { ...p, ...store2.catalogs(a), leadSessionId: leadId, exactInstructions: store2.instructions(a, id) };
          break;
        case "memory":
          store2.ensureEngineMemoryMigrated(a, id), data = store2.files.list(id, "memory");
          break;
        case "library":
          data = ops.library(a, id, leadId);
          break;
        case "usage":
          data = ops.usage(a, id, leadId);
          break;
        case "memory-file":
          store2.ensureEngineMemoryMigrated(a, id), data = { text: store2.files.read(id, "memory", c10.req.query("name") ?? "").toString("utf8") };
          break;
        case "library-file":
          data = { base64: store2.files.read(id, "library", c10.req.query("name") ?? "").toString("base64") };
          break;
        default:
          throw new WorkbenchError("INVALID_COMMAND", "Unknown project section");
      }
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/lead/commands", async (c10) => {
    let raw2;
    try {
      raw2 = await c10.req.json();
    } catch {
      return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "body must be JSON"));
    }
    let parsed = COMMAND.safeParse(raw2);
    if (!parsed.success)
      return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "invalid project lead command", { detail: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ").slice(0, 500) }));
    let cmd = parsed.data, accountId = deps.accountId(), key = cmd.commandId ? `${accountId}\0${cmd.commandId}` : null;
    if (key && answered.has(key)) return c10.json({ ok: !0, duplicate: !0, data: answered.get(key) });
    try {
      let pending = key ? inFlight4.get(key) : void 0;
      if (pending) return c10.json({ ok: !0, duplicate: !0, data: await pending });
      let operation = runProjectLeadCommand(deps.lead(), accountId, cmd);
      key && inFlight4.set(key, operation);
      let data = await operation.finally(() => {
        key && inFlight4.delete(key);
      });
      return key && (answered.set(key, data), answered.size > REMEMBER && answered.delete(answered.keys().next().value)), c10.json({ ok: !0, duplicate: !1, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}
async function runProjectLeadCommand(lead, accountId, cmd) {
  if ("projectId" in cmd && cmd.type !== "project.update_defaults") {
    let id = cmd.projectId.toLowerCase(), ops = lead.projects, store2 = ops.store;
    store2.project(accountId, id);
    let leadId = lead.leadOfProject(accountId, id);
    switch (cmd.type) {
      case "project.initialize":
        await lead.initializeProject(accountId, id, cmd.goal, cmd.defaults);
        break;
      case "project.update":
        store2.update(accountId, id, cmd.patch);
        break;
      case "project.folder.reveal":
        await ops.reveal(accountId, id);
        break;
      case "project.folder.add":
        await store2.folder(accountId, id, cmd.folderHandle);
        break;
      case "project.folder.remove":
        await store2.folder(accountId, id, void 0, cmd.path);
        break;
      case "project.memory.write":
        store2.files.write(id, "memory", cmd.name, Buffer.from(cmd.text));
        break;
      case "project.memory.delete":
        store2.files.remove(id, "memory", cmd.name);
        break;
      case "project.library.upload":
        store2.files.write(id, "library", cmd.name, Buffer.from(cmd.base64, "base64"));
        break;
      default: {
        let actions = { "project.delete": "delete", "project.archive": "archive", "project.unarchive": "unarchive", "project.pause": "pause", "project.resume": "resume", "session.lead.restart": "restart" };
        await ops.action(accountId, id, actions[cmd.type], leadId);
      }
    }
    return lead.projectChanged(accountId, id, cmd.type, leadId), {};
  }
  switch (cmd.type) {
    case "session.set_role":
      return lead.setRole(accountId, cmd.sessionId.toLowerCase(), cmd.role, "user");
    case "session.mark_resolved":
      return lead.markResolved(accountId, cmd.sessionId.toLowerCase(), cmd.summary ?? "", "user");
    case "session.reopen":
      return lead.reopen(accountId, cmd.sessionId.toLowerCase(), "user");
    case "project.update_defaults":
      return lead.updateDefaults(accountId, cmd.projectId.toLowerCase(), cmd.defaults);
  }
}
let uuid3, base3, project, file3, COMMAND, REMEMBER;





    uuid3 = external_exports.string().uuid(), base3 = {
      commandId: uuid3.optional(),
      clientId: external_exports.string().min(1).max(200),
      clientKind: external_exports.enum(["desktop", "web", "remote"])
    }, project = { ...base3, projectId: uuid3 }, file3 = { ...project, name: external_exports.string().min(1).max(200) }, COMMAND = external_exports.discriminatedUnion("type", [
      external_exports.object({ ...project, type: external_exports.literal("project.initialize"), goal: external_exports.string().max(8e3), defaults: external_exports.record(external_exports.string(), external_exports.unknown()) }),
      external_exports.object({ ...project, type: external_exports.literal("project.update"), patch: external_exports.record(external_exports.string(), external_exports.unknown()) }),
      external_exports.object({ ...project, type: external_exports.enum(["project.pause", "project.resume", "project.archive", "project.unarchive", "session.lead.restart", "project.folder.reveal"]) }),
      external_exports.object({ ...project, type: external_exports.literal("project.delete"), confirm: external_exports.literal(!0) }),
      external_exports.object({ ...project, type: external_exports.literal("project.folder.add"), folderHandle: external_exports.string().min(1).max(8192) }),
      external_exports.object({ ...project, type: external_exports.literal("project.folder.remove"), path: external_exports.string().min(1).max(2e3) }),
      external_exports.object({ ...file3, type: external_exports.literal("project.memory.write"), text: external_exports.string().max(1048576) }),
      external_exports.object({ ...file3, type: external_exports.literal("project.memory.delete") }),
      external_exports.object({ ...file3, type: external_exports.literal("project.library.upload"), base64: external_exports.string().max(22369624).regex(/^(?:[A-Za-z0-9+/]*={0,2})$/) }),
      external_exports.object({ ...base3, type: external_exports.literal("session.set_role"), sessionId: uuid3, role: external_exports.enum(["lead", "normal"]) }),
      external_exports.object({ ...base3, type: external_exports.literal("session.mark_resolved"), sessionId: uuid3, summary: external_exports.string().max(RESOLVED_SUMMARY_MAX).optional() }),
      external_exports.object({ ...base3, type: external_exports.literal("session.reopen"), sessionId: uuid3 }),
      // `defaults` is checked by the domain (projects/defaults.ts checkPatch) so the rules live in one place.
      external_exports.object({ ...base3, type: external_exports.literal("project.update_defaults"), projectId: uuid3, defaults: external_exports.record(external_exports.string(), external_exports.unknown()) })
    ]), REMEMBER = 500;

export { COMMAND, REMEMBER, base3, file3, project, projectLeadRoutes, runProjectLeadCommand, uuid3 };
