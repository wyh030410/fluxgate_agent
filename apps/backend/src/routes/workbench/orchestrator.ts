// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { INBOUND_POLICIES } from "../../workbench/contracts/orchestrator";
import { EFFORT_LEVELS, PERMISSION_MODES } from "../../workbench/contracts/permissions";
import { WorkbenchError } from "../../workbench/errors";

function orchestratorRoutes(deps) {
  let app36 = new Hono2(), answered = /* @__PURE__ */ new Map();
  return app36.get("/orchestrator/sessions/:id", (c10) => {
    try {
      let orch = deps.orchestrator(), accountId = deps.accountId(), id = c10.req.param("id");
      if (!uuid5.safeParse(id).success) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
      return c10.json({
        ok: !0,
        data: {
          messages: orch.listMessages(accountId, id),
          tasks: orch.listTasks(accountId, id),
          children: orch.listChildren(accountId, id),
          parent: orch.parentOf(accountId, id),
          inbound: orch.inboundPolicy(accountId, id)
        }
      });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/orchestrator/commands", async (c10) => {
    let raw2;
    try {
      raw2 = await c10.req.json();
    } catch {
      return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "body must be JSON"));
    }
    let parsed = COMMAND2.safeParse(raw2);
    if (!parsed.success)
      return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "invalid orchestrator command", { detail: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ").slice(0, 500) }));
    let cmd = parsed.data, accountId = deps.accountId(), key = cmd.commandId ? `${accountId}\0${cmd.commandId}` : null;
    if (key && answered.has(key)) return c10.json({ ok: !0, duplicate: !0, data: answered.get(key) });
    try {
      let data = await runOrchestratorCommand(deps.orchestrator(), accountId, cmd);
      return key && (answered.set(key, data), answered.size > REMEMBER2 && answered.delete(answered.keys().next().value)), c10.json({ ok: !0, duplicate: !1, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}
async function runOrchestratorCommand(orch, accountId, cmd) {
  let client = { clientId: cmd.clientId, clientKind: cmd.clientKind };
  switch (cmd.type) {
    case "task.start":
      return orch.startProposal(accountId, cmd.proposalId, cmd.options ? { options: cmd.options, source: "user" } : null);
    case "task.start_all":
      return orch.startAll(accountId, cmd.groupId, cmd.options ?? null);
    case "task.do_here":
      return orch.doHere(accountId, cmd.proposalId, client);
    case "task.dismiss":
      return orch.dismissTask(accountId, cmd.proposalId);
    case "message.release":
      return orch.releaseMessage(accountId, cmd.messageId);
    case "message.discard":
      return orch.discardMessage(accountId, cmd.messageId);
    case "inbound.set":
      return orch.setInbound(accountId, cmd.sessionId, cmd.policy);
  }
}
let uuid5, options3, base4, COMMAND2, REMEMBER2;






    uuid5 = external_exports.string().uuid(), options3 = external_exports.object({
      model: external_exports.string().min(1).max(200).nullable().optional(),
      effort: external_exports.enum(EFFORT_LEVELS).nullable().optional(),
      permissionMode: external_exports.enum(PERMISSION_MODES).optional(),
      worktree: external_exports.enum(["auto", "project_dir"]).optional()
    }).strict(), base4 = {
      commandId: uuid5.optional(),
      clientId: external_exports.string().min(1).max(200),
      clientKind: external_exports.enum(["desktop", "web", "remote"])
    }, COMMAND2 = external_exports.discriminatedUnion("type", [
      external_exports.object({ ...base4, type: external_exports.literal("task.start"), proposalId: uuid5, options: options3.optional() }),
      external_exports.object({ ...base4, type: external_exports.literal("task.start_all"), groupId: uuid5, options: options3.optional() }),
      external_exports.object({ ...base4, type: external_exports.literal("task.do_here"), proposalId: uuid5 }),
      external_exports.object({ ...base4, type: external_exports.literal("task.dismiss"), proposalId: uuid5 }),
      external_exports.object({ ...base4, type: external_exports.literal("message.release"), messageId: uuid5 }),
      external_exports.object({ ...base4, type: external_exports.literal("message.discard"), messageId: uuid5 }),
      external_exports.object({ ...base4, type: external_exports.literal("inbound.set"), sessionId: uuid5, policy: external_exports.enum(INBOUND_POLICIES).nullable() })
    ]), REMEMBER2 = 500;

export { COMMAND2, REMEMBER2, base4, options3, orchestratorRoutes, runOrchestratorCommand, uuid5 };
