// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ApprovalsCommandHandler } from "./commands";
import { PendingApprovalsReader } from "./pending";
import { ApprovalRulesService } from "./rules";

function createApprovalsDomain(opts) {
  let logger = opts.logger ?? console, store2 = () => opts.store(), service2 = () => opts.service(), liveEngines = (accountId, projectId) => service2().listSessions(accountId, projectId ? { projectId } : {}).filter((s) => s.live.engineAlive).map((s) => s.id), rules = new ApprovalRulesService({
    store: {
      listProjects: (a, o) => store2().listProjects(a, o),
      getProject: (a, id) => store2().getProject(a, id),
      listApprovalRules: (a, p) => store2().listApprovalRules(a, p),
      revokeApprovalRule: (a, id) => store2().revokeApprovalRule(a, id),
      addApprovalRule: (input) => store2().addApprovalRule(input),
      restrictiveRules: () => store2().restrictiveRules
    },
    refresher: opts.refresher ?? null,
    applyRules: opts.applyRules ?? null,
    liveEngines,
    logger
  }), pending = new PendingApprovalsReader({
    permissionEvents: (accountId, sessionId2) => store2().listEvents(accountId, sessionId2, { afterSeq: 0, limit: PERMISSION_EVENTS_LIMIT, kinds: ["permission.requested", "permission.resolved"] }),
    session: (accountId, sessionId2) => {
      let view = service2().getSession(accountId, sessionId2);
      return { permissionMode: view.permissionMode, runnerKind: view.runnerKind, pendingApprovals: view.live.pendingApprovals };
    },
    runnerModes: (kind) => service2().capabilities(kind).permissionModes,
    allowBypass: (accountId) => service2().getSettings(accountId).account["permissions.allowBypass"] === !0,
    disabledModes: opts.policy ? async (accountId) => {
      let p = await opts.policy(accountId);
      return Array.isArray(p?.disabledModes) ? p.disabledModes : null;
    } : void 0
  }), commands = new ApprovalsCommandHandler({
    dispatch: (accountId, raw2) => service2().dispatch(accountId, raw2),
    pending,
    rules,
    commands: {
      getCommandResult: (a, id) => store2().getCommandResult(a, id),
      getCommandType: (id) => store2().getCommandType(id),
      saveCommandResult: (a, id, type, result2) => store2().saveCommandResult(a, id, type, result2)
    },
    logger
  });
  return { rules, pending, commands };
}
let PERMISSION_EVENTS_LIMIT;










    PERMISSION_EVENTS_LIMIT = 5e4;

export { PERMISSION_EVENTS_LIMIT, createApprovalsDomain };
