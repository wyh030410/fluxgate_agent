// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function needsPersonApproval(request) {
  return request.risk === "dangerous" || request.risk === "outside_workspace" || typeof request.site == "string" && request.site.length > 0;
}
function childApprovalAction(permission, request) {
  // A form of an MCP server is a question to the user; no role answers it.
  if (request.kind === "elicitation") return "ask_user";
  return permission !== "edit_and_command" && permission !== "follow_leader" ? "deny" : needsPersonApproval(request) ? "ask_user" : "allow";
}
let ChildApprovalWaits;

    ChildApprovalWaits = class {
      constructor(onChange, now5 = () => (/* @__PURE__ */ new Date()).toISOString()) {
        this.onChange = onChange;
        this.now = now5;
      }
      onChange;
      now;
      waits = /* @__PURE__ */ new Map();
      add(ctx, request) {
        let entry2 = this.waits.get(ctx.callId);
        if (entry2 || (entry2 = { accountId: ctx.accountId, leaderSessionId: ctx.leaderSessionId, childSessionId: ctx.childSessionId, requests: /* @__PURE__ */ new Map() }, this.waits.set(ctx.callId, entry2)), entry2.requests.has(request.requestId)) return;
        let risk = request.risk === "dangerous" || request.risk === "outside_workspace" ? request.risk : null;
        entry2.requests.set(request.requestId, { toolName: request.toolName || "tool", risk, since: this.now() }), this.notify(ctx.callId, entry2);
      }
      /** A card was answered (by the user in the child, or cancelled by the engine). */
      resolve(callId, requestId) {
        let entry2 = this.waits.get(callId);
        !entry2 || !entry2.requests.delete(requestId) || (entry2.requests.size === 0 && this.waits.delete(callId), this.notify(callId, entry2));
      }
      /** Request ids still open for a call. */
      pending(callId) {
        return [...this.waits.get(callId)?.requests.keys() ?? []];
      }
      /** The call ended: forget its wait (and update its card once more if it was waiting). */
      clear(callId) {
        let entry2 = this.waits.get(callId);
        entry2 && (this.waits.delete(callId), this.notify(callId, entry2));
      }
      view(callId) {
        let entry2 = this.waits.get(callId);
        if (!entry2 || entry2.requests.size === 0) return null;
        let first2 = entry2.requests.values().next().value;
        return { count: entry2.requests.size, toolName: first2.toolName.slice(0, 200), risk: first2.risk, since: first2.since };
      }
      /** The call record with its live wait (only while the call is running in its child). */
      decorate(call) {
        let wait = call.status === "running" ? this.view(call.id) : null;
        if (wait) return { ...call, awaitingApproval: wait };
        if (call.awaitingApproval === void 0) return call;
        let { awaitingApproval: _drop, ...rest2 } = call;
        return rest2;
      }
      notify(callId, entry2) {
        try {
          this.onChange(entry2.accountId, entry2.leaderSessionId, callId);
        } catch {
        }
      }
    };

export { ChildApprovalWaits, childApprovalAction, needsPersonApproval };
