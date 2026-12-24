// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PLAN_EXECUTION_MODES } from "../contracts/approvals";
import { c3, isPlainObject5 } from "../contracts/common";
import { WORKBENCH_ERRORS, makeErrorBody } from "../contracts/errors";
import { CLIENT_KINDS } from "../contracts/events";
import { PERMISSION_DECISIONS, PERMISSION_SCOPES } from "../contracts/permissions";
import { WorkbenchError, toErrorBody } from "../errors";

function parseApprovalsCommand(raw2) {
  let commandId = isPlainObject5(raw2) && typeof raw2.commandId == "string" ? raw2.commandId : null;
  if (!isPlainObject5(raw2)) return { ok: !1, error: "$: expected object", commandId };
  let type = raw2.type;
  if (type !== "approval.revoke" && type !== "permission.respond") return { ok: !1, error: `$.type: unknown approvals command ${String(type)}`, commandId };
  let err = CHECKS[type](raw2, "$");
  return err ? { ok: !1, error: err, commandId } : { ok: !0, command: raw2 };
}
function approvalsCommandHttpStatus(result2) {
  return result2.ok ? 200 : WORKBENCH_ERRORS[result2.error.code].http;
}
function asResult(r) {
  return r.ok ? { ok: !0, commandId: r.commandId, type: "permission.respond", duplicate: r.duplicate, data: r.data } : { ok: !1, commandId: r.commandId, type: r.type === "permission.respond" ? "permission.respond" : null, error: r.error };
}
function reused(cmd, firstUse) {
  return {
    ok: !1,
    commandId: cmd.commandId,
    type: cmd.type,
    error: makeErrorBody("INVALID_COMMAND", "commandId was already used for another command", { detail: `first used for ${firstUse}`, hint: "command_id_reused" })
  };
}
let base5, CHECKS, ApprovalsCommandHandler;






    base5 = {
      v: c3.literal(1),
      commandId: c3.uuid(),
      clientId: c3.string({ min: 1, max: 200 }),
      clientKind: c3.oneOf(CLIENT_KINDS)
    }, CHECKS = {
      "approval.revoke": c3.object({ ...base5, ruleId: c3.uuid(), projectId: c3.optional(c3.uuid()) }),
      "permission.respond": c3.object({
        ...base5,
        sessionId: c3.uuid(),
        requestId: c3.uuid(),
        decision: c3.oneOf(PERMISSION_DECISIONS),
        scope: c3.optional(c3.oneOf(PERMISSION_SCOPES)),
        message: c3.optional(c3.string({ max: 2e3 })),
        answers: c3.optional(c3.record(c3.string({ max: 1e4 }))),
        response: c3.optional(c3.string({ min: 1, max: 1e4 })),
        mode: c3.optional(c3.oneOf(PLAN_EXECUTION_MODES)),
        bypassConfirmed: c3.optional(c3.boolean())
      })
    };
    ApprovalsCommandHandler = class {
      constructor(deps) {
        this.deps = deps;
        this.logger = deps.logger ?? console;
      }
      deps;
      inflight = /* @__PURE__ */ new Map();
      /** Plan approvals in progress (session + request): a second one is refused, not interleaved. */
      planClaims = /* @__PURE__ */ new Set();
      logger;
      async dispatch(accountId, raw2) {
        let parsed = parseApprovalsCommand(raw2);
        if (!parsed.ok) return { ok: !1, commandId: parsed.commandId, type: null, error: makeErrorBody("INVALID_COMMAND", "invalid command", { detail: parsed.error }) };
        let cmd = parsed.command, key = `${accountId}\0${cmd.commandId}`, running = this.inflight.get(key);
        if (running) {
          let first2 = await running;
          return first2.ok ? { ...first2, duplicate: !0 } : first2;
        }
        let run3 = this.run(accountId, cmd);
        this.inflight.set(key, run3);
        try {
          return await run3;
        } finally {
          this.inflight.delete(key);
        }
      }
      async run(accountId, cmd) {
        try {
          return cmd.type === "approval.revoke" ? await this.revoke(accountId, cmd) : await this.respond(accountId, cmd);
        } catch (err) {
          return err instanceof WorkbenchError || this.logger.error("[workbench] approvals command failed", cmd.type, err), { ok: !1, commandId: cmd.commandId, type: cmd.type, error: toErrorBody(err) };
        }
      }
      // ── approval.revoke ───────────────────────────────────────────────────────
      async revoke(accountId, cmd) {
        let previous = this.deps.commands.getCommandResult(accountId, cmd.commandId);
        if (previous && previous.ok)
          return previous.type === cmd.type ? { ...previous, duplicate: !0 } : reused(cmd, previous.type ?? "another command");
        let owner = this.deps.commands.getCommandType(cmd.commandId);
        if (owner && (owner.accountId !== accountId || owner.type !== cmd.type)) return reused(cmd, owner.accountId !== accountId ? "another account" : owner.type);
        let data = await this.deps.rules.revoke(accountId, cmd.ruleId, { projectId: cmd.projectId ?? null }), result2 = { ok: !0, commandId: cmd.commandId, type: cmd.type, duplicate: !1, data };
        return this.deps.commands.saveCommandResult(accountId, cmd.commandId, cmd.type, result2), result2;
      }
      // ── permission.respond (+ mode / bypassConfirmed) ─────────────────────────
      async respond(accountId, cmd) {
        let forward = cmd.decision === "allow" && cmd.scope === void 0 ? { ...cmd, scope: "once" } : cmd;
        return asResult(await this.deps.dispatch(accountId, forward));
      }
    };

export { ApprovalsCommandHandler, CHECKS, approvalsCommandHttpStatus, asResult, base5, parseApprovalsCommand, reused };
