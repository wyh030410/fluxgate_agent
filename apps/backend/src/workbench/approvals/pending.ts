// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { defaultPlanExecutionMode, extractPlan, planExecutionModes } from "./plan";
import { parseQuestions } from "./questions";
import { isUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";

function assertSessionId(value) {
  if (!isUuid(value))
    throw new WorkbenchError("INVALID_COMMAND", "sessionId must be a UUID", { hint: "session_id" });
}
let PendingApprovalsReader;




    PendingApprovalsReader = class {
      constructor(deps) {
        this.deps = deps;
      }
      deps;
      async list(accountId, sessionId2) {
        let info2 = this.deps.session(accountId, sessionId2), waiting = new Set(info2.pendingApprovals), open2 = /* @__PURE__ */ new Map();
        for (let e10 of this.deps.permissionEvents(accountId, sessionId2))
          e10.kind === "permission.requested" ? open2.set(e10.payload.requestId, e10) : e10.kind === "permission.resolved" && open2.delete(e10.payload.requestId);
        let requests = [...open2.values()].filter((e10) => waiting.has(e10.payload.requestId));
        if (requests.length === 0) return [];
        let disabled = null;
        if (requests.some((e10) => e10.payload.kind === "plan") && this.deps.disabledModes)
          try {
            disabled = await this.deps.disabledModes(accountId);
          } catch {
            disabled = null;
          }
        return requests.map((e10) => {
          let p = e10.payload, plan = null;
          if (p.kind === "plan") {
            let { text: text9, filePath } = extractPlan(p.input), executionModes = planExecutionModes({ runnerModes: this.deps.runnerModes(info2.runnerKind), allowBypass: this.deps.allowBypass(accountId), disabledModes: disabled });
            plan = { text: text9, filePath, executionModes, defaultMode: defaultPlanExecutionMode(executionModes) };
          }
          return {
            requestId: p.requestId,
            sessionId: sessionId2,
            kind: p.kind,
            toolName: p.toolName,
            toolUseId: p.toolUseId,
            title: p.title,
            description: p.description,
            risk: p.risk ?? null,
            riskReason: p.riskReason ?? null,
            input: p.input,
            seq: e10.seq,
            requestedAt: e10.ts,
            plan,
            questions: p.kind === "question" ? parseQuestions(p.input) : null,
            permissionMode: info2.permissionMode
          };
        });
      }
      async find(accountId, sessionId2, requestId) {
        return (await this.list(accountId, sessionId2)).find((r) => r.requestId === requestId) ?? null;
      }
      /** The `permission.requested` payload of any request of the session (pending or not), or null. */
      requestOf(accountId, sessionId2, requestId) {
        for (let e10 of this.deps.permissionEvents(accountId, sessionId2))
          if (e10.kind === "permission.requested" && e10.payload.requestId === requestId) return e10;
        return null;
      }
    };

export { PendingApprovalsReader, assertSessionId };
