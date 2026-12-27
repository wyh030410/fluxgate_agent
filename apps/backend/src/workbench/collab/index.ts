// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ChildApprovalWaits, childApprovalAction } from "./child-approval";
import { CollabService } from "./service";
import { CollabStore } from "./store";
import { collabWriteLeaseGroup } from "./write-lease";
import { DEFAULT_COLLAB_BILLING_FOOTER_ZH } from "../contracts/collab";
import { newUuid } from "../contracts/common";
import { DONT_ASK } from "../contracts/mode-order";
import { DEFAULT_COLLAB_RUNTIME_CONFIG, FALLBACK_COLLAB_DEFAULTS } from "../contracts/models";
import { WorkbenchError } from "../errors";

import fs79 from "node:fs";
import path97 from "node:path";
function isResumeFailure(err) {
  return err instanceof WorkbenchError ? RESUME_FAILURE_CODES.has(err.code) ? !0 : err.code === "TURN_FAILED" && /no conversation found/i.test(`${err.message} ${err.detail ?? ""}`) : !1;
}
function samePath5(a, b) {
  let norm3 = (p) => {
    let r = path97.resolve(p);
    return process.platform === "win32" ? r.toLowerCase() : r;
  };
  return norm3(a) === norm3(b);
}
function permissionLevelToSessionMode(level, leaderMode) {
  // No level gets a collaborator out of "Don't ask".
  if (leaderMode === DONT_ASK) return DONT_ASK;
  switch (level) {
    case "read_only":
      return "plan";
    case "edit_worktree":
    case "edit_and_command":
      return "acceptEdits";
    case "follow_leader":
      return leaderMode;
  }
}
function createCollab(opts) {
  let store2 = new CollabStore(opts.db), sessionSvc = opts.service, approvals2 = new ChildApprovalWaits((accountId, leaderSessionId, callId) => {
    let call = store2.getCall(accountId, callId);
    call && sessionSvc.emitHostEvent(accountId, leaderSessionId, "collab.call.updated", { call: approvals2.decorate(call) });
  }), getCatalog = async (accountId) => {
    let models = await sessionSvc.listModels(accountId), meta3 = sessionSvc.catalogMetadata(accountId);
    return {
      models,
      channels: meta3?.channels ?? [],
      collabDefaults: meta3?.collabDefaults ?? FALLBACK_COLLAB_DEFAULTS,
      collabRuntimeConfig: meta3?.workbenchConfig?.collab ?? DEFAULT_COLLAB_RUNTIME_CONFIG,
      billingFooterText: meta3?.workbenchConfig?.strings?.collabFooter ?? meta3?.workbenchConfig?.strings?.billingFooter ?? DEFAULT_COLLAB_BILLING_FOOTER_ZH
    };
  }, commandError2 = (error48) => new WorkbenchError(error48.code, error48.message, { detail: error48.detail, hint: error48.hint }), createChild = async (req2, permissionMode) => {
    let createCmd = {
      v: 1,
      type: "session.create",
      commandId: newUuid(),
      clientId: "collab-host",
      clientKind: "desktop",
      projectId: req2.parentSession.projectId,
      title: req2.title.slice(0, 200),
      model: req2.model,
      effort: req2.effort,
      permissionMode,
      authMode: req2.parentSession.authMode,
      runnerKind: req2.parentSession.runnerKind,
      worktree: { mode: req2.useWorktree ? "auto" : "project_dir" },
      startedBySessionId: req2.parentSession.id,
      // A collaborator / worker never leads its own collaboration: without this the account
      // default (enabled once the user turned collab on anywhere) would give the child the
      // fluxgate_collab tools and the collab-mode prompt, so it could consult / dispatch again.
      collabConfig: { enabled: !1 },
      rememberMode: !1
    };
    collabService.noteChildRole(createCmd.commandId, req2.memberIdentity ?? null);
    let createRes;
    try {
      createRes = await sessionSvc.dispatchChildSession(
        req2.accountId,
        createCmd,
        req2.useWorktree ? { kind: "own_worktree" } : { kind: "share_cwd", fromSessionId: req2.parentSession.id }
      );
    } finally {
      collabService.noteChildRole(createCmd.commandId, null);
    }
    if (!createRes.ok) throw commandError2(createRes.error);
    return createRes.data.sessionId;
  }, prepareChild = async (req2, childSessionId, permissionMode) => {
    let child;
    try {
      child = sessionSvc.getSession(req2.accountId, childSessionId);
    } catch {
      return "child_missing";
    }
    if (child.startedBySessionId !== req2.parentSession.id) return "child_missing";
    if (child.archivedAt) return "child_archived";
    let leaderCwd = req2.parentSession.cwd;
    try {
      leaderCwd = sessionSvc.getSession(req2.accountId, req2.parentSession.id).cwd;
    } catch {
    }
    if (!(req2.useWorktree ? child.worktreePath !== null : child.worktreePath === null && samePath5(child.cwd, leaderCwd))) return "placement_changed";
    let host = { v: 1, commandId: newUuid(), clientId: "collab-host", clientKind: "desktop", sessionId: childSessionId };
    if (!fs79.existsSync(child.cwd) && (!child.worktreePath || !(await sessionSvc.dispatch(req2.accountId, { ...host, commandId: newUuid(), type: "worktree.recreate" })).ok || !fs79.existsSync(sessionSvc.getSession(req2.accountId, childSessionId).cwd)))
      return "folder_missing";
    let current = sessionSvc.getSession(req2.accountId, childSessionId);
    return CHILD_BUSY_STATES.has(current.state) ? "child_busy" : current.permissionMode === permissionMode ? null : (await sessionSvc.dispatch(req2.accountId, { ...host, commandId: newUuid(), type: "session.set_permission_mode", mode: permissionMode })).ok ? null : "placement_changed";
  }, leaderModeOf = ({ accountId, parentSession }) => {
    // A worker may have waited: "Don't ask" counts from when it was sent as well as now.
    let now5 = sessionSvc.getSession(accountId, parentSession.id).permissionMode;
    return now5 === DONT_ASK ? DONT_ASK : parentSession.permissionMode;
  }, runChildTurn = async (req2) => {
    let permissionMode = permissionLevelToSessionMode(req2.permission, leaderModeOf(req2)), fallback = null, reusableId = null;
    if (req2.existingChildSessionId) {
      let problem = await prepareChild(req2, req2.existingChildSessionId, permissionMode);
      problem === null ? reusableId = req2.existingChildSessionId : req2.reuse && (fallback = problem);
    }
    let start = async (childSessionId, info2) => {
      req2.onChildReady?.(childSessionId, info2), collabService.beginChildTurn(childSessionId, req2.permission);
      try {
        if (collabService.childToolPolicyStale(childSessionId, req2.permission)) {
          let restart = await sessionSvc.dispatch(req2.accountId, {
            v: 1,
            type: "session.restart_engine",
            commandId: newUuid(),
            clientId: "collab-host",
            clientKind: "desktop",
            sessionId: childSessionId
          });
          if (!restart.ok) throw commandError2(restart.error);
        }
        return { ...await runTurn2(req2, childSessionId), ...info2 };
      } finally {
        collabService.endChildTurn(childSessionId);
      }
    };
    if (reusableId) {
      let reused2 = req2.reuse === !0;
      try {
        return await start(reusableId, { reusedSession: reused2, resumeFallbackReason: null });
      } catch (err) {
        if (!reused2 || req2.signal?.aborted || !isResumeFailure(err)) throw err;
        fallback = "resume_failed";
      }
    }
    let fresh = await createChild(req2, permissionMode);
    return start(fresh, { reusedSession: !1, resumeFallbackReason: fallback });
  }, runTurn2 = (req2, childSessionId) => {
    let childRecord = sessionSvc.getSession(req2.accountId, childSessionId);
    return new Promise((resolve10, reject3) => {
      let settled = !1, assistantTexts = [], turnUsage = null, turnCostUsd = null, lastError = null, waitKey = req2.callId ?? childSessionId, respond = (requestId, allow, message) => {
        sessionSvc.dispatch(req2.accountId, {
          v: 1,
          type: "permission.respond",
          commandId: newUuid(),
          clientId: "collab-host",
          clientKind: "desktop",
          sessionId: childSessionId,
          requestId,
          decision: allow ? "allow" : "deny",
          scope: "once",
          ...message ? { message } : {}
        }).catch(() => {
        });
      }, denyWaiting = (message) => {
        for (let requestId of approvals2.pending(waitKey)) respond(requestId, !1, message);
      }, timer = null, unsub = null, cleanup = () => {
        timer && clearTimeout(timer), req2.signal?.removeEventListener("abort", onAbort);
        try {
          unsub?.();
        } catch {
        }
        approvals2.clear(waitKey);
      }, fail12 = (err) => {
        settled || (settled = !0, cleanup(), reject3(err));
      }, succeed = () => {
        if (settled) return;
        settled = !0, cleanup();
        let updatedChild = sessionSvc.getSession(req2.accountId, childSessionId);
        resolve10({
          childSessionId,
          worktreePath: updatedChild.worktreePath,
          branch: updatedChild.branch,
          cwd: updatedChild.cwd,
          responseText: assistantTexts.join(`

`).trim(),
          usage: turnUsage,
          costUsd: turnCostUsd
        });
      }, onAbort = () => {
        denyWaiting("The collaboration call was cancelled."), sessionSvc.dispatch(req2.accountId, {
          v: 1,
          type: "turn.interrupt",
          commandId: newUuid(),
          clientId: "collab-host",
          clientKind: "desktop",
          sessionId: childSessionId
        }).catch(() => {
        }), fail12(new WorkbenchError("INVALID_COMMAND", "\u534F\u4F5C\u5B50\u4EFB\u52A1\u5DF2\u53D6\u6D88", { hint: "collab_cancelled" }));
      };
      if (req2.signal?.aborted) {
        onAbort();
        return;
      }
      req2.signal?.addEventListener("abort", onAbort, { once: !0 }), timer = setTimeout(() => {
        denyWaiting("The collaboration call timed out before this request was approved."), sessionSvc.dispatch(req2.accountId, {
          v: 1,
          type: "turn.interrupt",
          commandId: newUuid(),
          clientId: "collab-host",
          clientKind: "desktop",
          sessionId: childSessionId
        }).catch(() => {
        }), fail12(new WorkbenchError("UPSTREAM_ERROR", `\u534F\u4F5C\u5B50\u4F1A\u8BDD\u54CD\u5E94\u8D85\u65F6\uFF08${Math.round(req2.timeoutMs / 1e3)}s\uFF09`, { hint: "collab_timeout" }));
      }, req2.timeoutMs), unsub = sessionSvc.subscribe(req2.accountId, childSessionId, childRecord.lastSeq, (ev3) => {
        if (ev3.kind === "assistant.message")
          ev3.payload.parentToolUseId || assistantTexts.push(ev3.payload.text);
        else if (ev3.kind === "error")
          lastError = new WorkbenchError(ev3.payload.code, ev3.payload.message, {
            detail: ev3.payload.detail,
            hint: ev3.payload.hint
          });
        else if (ev3.kind === "permission.requested") {
          let action = childApprovalAction(req2.permission, ev3.payload);
          action === "ask_user" ? approvals2.add({ accountId: req2.accountId, leaderSessionId: req2.parentSession.id, callId: waitKey, childSessionId }, ev3.payload) : respond(ev3.payload.requestId, action === "allow", action === "allow" ? void 0 : `Denied by collaboration role permission (${req2.permission}). Request elevation via grant_role_permission if command execution is required.`);
        } else if (ev3.kind === "permission.resolved")
          approvals2.resolve(waitKey, ev3.payload.requestId);
        else if (ev3.kind === "turn.completed") {
          if (turnCostUsd = ev3.payload.costUsd, ev3.payload.usage) {
            let inp = ev3.payload.usage.inputTokens || 0, out2 = ev3.payload.usage.outputTokens || 0, cr = ev3.payload.usage.cacheReadTokens || 0, cw2 = ev3.payload.usage.cacheWriteTokens || 0;
            turnUsage = {
              inputTokens: inp,
              outputTokens: out2,
              cacheReadTokens: cr,
              cacheWriteTokens: cw2,
              totalTokens: inp + out2 + cr + cw2,
              costUsd: turnCostUsd
            };
          }
          ev3.payload.stopReason === "error" ? fail12(lastError ?? new WorkbenchError(ev3.payload.errorCode ?? "UPSTREAM_ERROR", `Child session failed (${ev3.payload.errorCode ?? "UPSTREAM_ERROR"})`)) : ev3.payload.stopReason === "interrupted" ? fail12(new WorkbenchError("INVALID_COMMAND", "Child session turn was interrupted", { hint: "collab_interrupted" })) : succeed();
        }
      }), sessionSvc.dispatch(req2.accountId, {
        v: 1,
        type: "message.send",
        commandId: newUuid(),
        clientId: "collab-host",
        clientKind: "desktop",
        sessionId: childSessionId,
        text: req2.prompt
      }).then((sendRes) => {
        sendRes.ok || fail12(new WorkbenchError(sendRes.error.code, sendRes.error.message, {
          detail: sendRes.error.detail,
          hint: sendRes.error.hint
        }));
      }).catch((err) => {
        fail12(err instanceof WorkbenchError ? err : new WorkbenchError("INTERNAL", String(err?.message ?? err)));
      });
    });
  }, deliverMessageToLeader = async (accountId, sessionId2, text9) => {
    let res = await sessionSvc.dispatch(accountId, {
      v: 1,
      type: "queue.add",
      commandId: newUuid(),
      clientId: "collab-host",
      clientKind: "desktop",
      sessionId: sessionId2,
      text: text9
    });
    if (res.ok) {
      let data = res.data;
      return data.messageId ?? data.itemId;
    }
    return null;
  }, syncLeaderModelEffort = async (accountId, sessionId2, model, effort) => {
    let current = sessionSvc.getSession(accountId, sessionId2);
    model !== current.model ? await sessionSvc.dispatch(accountId, {
      v: 1,
      type: "session.set_model",
      commandId: newUuid(),
      clientId: "collab-host",
      clientKind: "desktop",
      sessionId: sessionId2,
      model,
      ...effort !== void 0 ? { effort } : {}
    }) : effort !== current.effort && await sessionSvc.dispatch(accountId, {
      v: 1,
      type: "session.set_effort",
      commandId: newUuid(),
      clientId: "collab-host",
      clientKind: "desktop",
      sessionId: sessionId2,
      effort
    });
  }, collabService = new CollabService({
    store: store2,
    workbenchStore: opts.workbenchStore,
    emitHostEvent: (accountId, sessionId2, kind, payload) => {
      let out2 = kind === "collab.call.updated" ? { ...payload, call: approvals2.decorate(payload.call) } : payload;
      sessionSvc.emitHostEvent(accountId, sessionId2, kind, out2);
    },
    decorateCall: (call) => approvals2.decorate(call),
    getCatalog,
    runChildTurn,
    deliverMessageToLeader,
    syncLeaderModelEffort,
    onCollabEnabledChanged: async (accountId, sessionId2, enabled) => {
      await sessionSvc.applyCollabPromptAddition?.(accountId, sessionId2, enabled);
    },
    // 0.6.2 (C2): new roster in the stored system prompt for the next engine start; the running
    // engine gets the `[协作配置已更新]` note with the next message instead (prompt cache kept).
    onCollabRosterChanged: async (accountId, sessionId2) => {
      await sessionSvc.applyCollabPromptAddition?.(accountId, sessionId2, !0, { restartEngine: !1 });
    },
    retryBackoffUnitMs: opts.retryBackoffUnitMs,
    logger: opts.logger,
    git: opts.git
  });
  sessionSvc.setCollabPromptSource?.({
    rosterPrompt: (accountId, sessionId2, config2) => collabService.rosterPrompt(accountId, sessionId2, config2),
    takeLeaderNote: (accountId, sessionId2) => collabService.takeLeaderNote(accountId, sessionId2),
    takeChildRole: (_accountId, commandId) => collabService.takeChildRole(commandId)
  });
  let unsubAll = sessionSvc.subscribeAll((ev3) => {
    if (ev3.kind === "session.config" && ev3.payload.phase === "applied" && (ev3.payload.field === "model" || ev3.payload.field === "effort"))
      try {
        let s = sessionSvc.getSession(ev3.accountId, ev3.sessionId);
        collabService.syncLeaderFromSession(ev3.accountId, ev3.sessionId, s.model, s.effort);
      } catch {
      }
    else if (ev3.kind === "turn.completed")
      try {
        sessionSvc.getSession(ev3.accountId, ev3.sessionId).collabConfig?.enabled && (collabService.emitUsageSummary(ev3.accountId, ev3.sessionId), collabService.onLeaderTurnCompleted(ev3.accountId, ev3.sessionId, ev3.payload.stopReason));
      } catch {
      }
  });
  return {
    store: store2,
    service: collabService,
    runCommand: async (accountId, cmd) => {
      switch (cmd.type) {
        case "session.set_collab_config":
          return collabService.setSessionConfig(accountId, cmd);
        case "collab.defaults.set":
          return collabService.setAccountDefaults(accountId, cmd);
        case "collab.defaults.reset":
          return collabService.resetAccountDefaults(accountId);
        case "collab.recommendation.respond":
          return collabService.respondRecommendation(accountId, cmd);
        case "collab.permission.respond":
          return collabService.respondPermission(accountId, cmd);
        case "collab.permission.revoke":
          return collabService.revokePermission(accountId, cmd);
        case "collab.decision.choose":
          return collabService.chooseDecision(accountId, cmd);
        case "collab.call.retry":
          return collabService.retryCall(accountId, cmd);
        case "collab.call.cancel":
          return collabService.cancelCall(accountId, cmd);
        case "collab.call.confirm":
          return collabService.confirmCall(accountId, cmd);
        case "collab.review.decide":
          return collabService.decideReview(accountId, cmd);
        default:
          throw new WorkbenchError("INVALID_COMMAND", `Unsupported collaboration command: ${cmd.type}`);
      }
    },
    writeLeaseGroup: (accountId, sessionId2) => collabWriteLeaseGroup({
      getSession: (a, s) => sessionSvc.getSession(a, s),
      isCollabChild: (a, s) => store2.latestCallForChild(a, s) !== null
    }, accountId, sessionId2),
    dispose: () => {
      try {
        unsubAll();
      } catch {
      }
      try {
        sessionSvc.setCollabPromptSource?.(null);
      } catch {
      }
    }
  };
}
let CHILD_BUSY_STATES, RESUME_FAILURE_CODES;















    CHILD_BUSY_STATES = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), RESUME_FAILURE_CODES = /* @__PURE__ */ new Set(["ENGINE_CRASHED", "ENGINE_START_FAILED", "ENGINE_PROTOCOL_ERROR", "SESSION_LOAD_FAILED", "CONVERSATION_RECORD_MISSING"]);

export { CHILD_BUSY_STATES, RESUME_FAILURE_CODES, createCollab, isResumeFailure, permissionLevelToSessionMode, samePath5 };
