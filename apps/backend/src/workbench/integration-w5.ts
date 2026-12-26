// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { runOrchestratorCommand } from "../routes/workbench/orchestrator";
import { newUuid } from "./contracts/common";
import { C5_COMMAND_CHECKS } from "./contracts/wave5";
import { WorkbenchError } from "./errors";
import { runProjectLeadCommand } from "./orchestrator/lead-routes";

import path45 from "node:path";
function createWave5CommandHandler(deps) {
  return {
    cliImport: deps.fallback.cliImport?.bind(deps.fallback),
    cliDescribe: deps.fallback.cliDescribe,
    cliHistory: deps.fallback.cliHistory,
    async run(accountId, cmd, ctx) {
      let policy = deps.policy(accountId);
      if ((policy?.disableSideload || policy?.strictPluginOnlyCustomization) && ["skill.import", "plugin.install", "plugin.adopt_mcp", "plugin.update", "plugin.set_lsp_enabled", "plugin.marketplace_set_auto", "plugin.marketplace_add", "plugin.marketplace_refresh"].includes(cmd.type))
        throw new WorkbenchError("FORBIDDEN", "customization is restricted by managed policy", { hint: "policy_disabled" });
      if ((policy?.disableAllHooks || policy?.allowManagedHooksOnly || policy?.strictPluginCategories?.includes("hooks")) && ["skill.hook_toggle", "plugin.set_hook_enabled"].includes(cmd.type))
        throw new WorkbenchError("FORBIDDEN", "hooks are restricted by managed policy", { hint: "policy_disabled" });
      if (!(cmd.type in C5_COMMAND_CHECKS)) return deps.fallback.run(accountId, cmd, ctx);
      try {
        switch (cmd.type) {
          case "task.start":
          case "task.start_all":
          case "task.do_here":
          case "task.dismiss":
            return runOrchestratorCommand(deps.orchestrator(), accountId, cmd);
          case "crossSession.release":
          case "crossSession.discard":
            return runOrchestratorCommand(deps.orchestrator(), accountId, { ...cmd, type: cmd.type === "crossSession.release" ? "message.release" : "message.discard" });
          case "session.set_inbound":
            return runOrchestratorCommand(deps.orchestrator(), accountId, { ...cmd, type: "inbound.set" });
          case "schedule.create": {
            let schedule = await deps.scheduler().create(accountId, cmd.input);
            return { scheduleId: schedule.id, schedule };
          }
          case "schedule.update":
            return deps.scheduler().update(accountId, cmd.scheduleId, cmd.patch);
          case "schedule.pause":
            return deps.scheduler().pause(accountId, cmd.scheduleId);
          case "schedule.resume":
            return deps.scheduler().resume(accountId, cmd.scheduleId);
          case "schedule.delete":
            return await deps.scheduler().delete(accountId, cmd.scheduleId), {};
          case "schedule.revoke_rule":
            return await deps.scheduler().revokeRule(accountId, cmd.scheduleId, cmd.ruleId), {};
          case "schedule.run_now": {
            let run3 = await deps.scheduler().runNow(accountId, cmd.scheduleId);
            return { runId: run3.id, run: run3 };
          }
          default: {
            let lead = deps.lead();
            if (!lead) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "project lead unavailable");
            return runProjectLeadCommand(lead, accountId, cmd);
          }
        }
      } catch (error48) {
        throw cmd.type.startsWith("schedule.") && !(error48 instanceof WorkbenchError) ? new WorkbenchError("INVALID_COMMAND", "Schedule command refused", { hint: "schedule_invalid" }) : error48;
      }
    }
  };
}
async function scheduledSessionProblem(service2, accountId, cfg) {
  if (!cfg.projectId) return { code: "project_required", message: "Select a registered project for this schedule" };
  try {
    let project2 = service2.getProject(accountId, cfg.projectId);
    if (project2.archivedAt || project2.settings.paused) return { code: "project_suspended" };
    if (project2.workspaceKind !== "local") return { code: "remote_schedule_unavailable" };
    let grants = [project2.rootPath, ...Array.isArray(project2.settings.additionalDirectories) ? project2.settings.additionalDirectories.filter((v10) => typeof v10 == "string") : []], normalize2 = (v10) => process.platform === "win32" ? path45.resolve(v10).toLowerCase() : path45.resolve(v10);
    if (cfg.additionalDirectories.some((dir) => !grants.some((g) => normalize2(g) === normalize2(dir)))) return { code: "directory_not_authorized" };
    await service2.validateSessionConfiguration(accountId, cfg);
    let models = await service2.listModels(accountId), model = cfg.model === null ? null : models?.find((m) => m.id === cfg.model);
    if (cfg.model && models && (!model || !model.available)) return { code: "model_unavailable" };
    let efforts2 = model?.efforts ?? service2.capabilities().efforts;
    return cfg.effort && !efforts2.includes(cfg.effort) ? { code: "effort_unsupported" } : null;
  } catch (error48) {
    return { code: error48 instanceof WorkbenchError ? error48.hint ?? error48.code : "validation_failed", message: "Scheduled session configuration is unavailable" };
  }
}
async function createScheduledSession(service2, input2, onFailure, activeAccountId = () => input2.accountId) {
  let problem = await scheduledSessionProblem(service2, input2.accountId, input2);
  if (problem) throw new WorkbenchError("INVALID_COMMAND", problem.message ?? problem.code, { hint: problem.code });
  if (activeAccountId() !== input2.accountId) throw new WorkbenchError("FORBIDDEN", "scheduled account is not active");
  let envelope = { v: 1, commandId: newUuid(), clientId: "scheduler", clientKind: "desktop" }, created3 = await service2.dispatchScheduledSession(input2.accountId, {
    ...envelope,
    type: "session.create",
    projectId: input2.projectId,
    title: (input2.name ?? input2.task).slice(0, 100),
    worktree: { mode: input2.worktree ? "auto" : "project_dir" },
    model: input2.model ?? await service2.startModel(input2.accountId),
    effort: input2.effort,
    permissionMode: input2.permissionMode,
    additionalDirectories: input2.additionalDirectories,
    rememberMode: !1
  }, { scheduleId: input2.scheduleId, runId: input2.runId });
  if (!created3.ok || created3.type !== "session.create") throw new WorkbenchError("INVALID_COMMAND", "Scheduled session could not be created");
  let sessionId2 = created3.data.sessionId;
  return setTimeout(() => {
    if (activeAccountId() !== input2.accountId) {
      onFailure(sessionId2);
      return;
    }
    service2.dispatch(input2.accountId, { ...envelope, commandId: newUuid(), type: "message.send", sessionId: sessionId2, text: input2.task, onBusy: "reject" }).then((result2) => {
      result2.ok || onFailure(sessionId2);
    }, () => onFailure(sessionId2));
  }, 0).unref?.(), { sessionId: sessionId2 };
}
function legacyC5Command(raw2) {
  return { v: 1, ...raw2, type: { "message.release": "crossSession.release", "message.discard": "crossSession.discard", "inbound.set": "session.set_inbound" }[String(raw2.type)] ?? raw2.type, commandId: raw2.commandId ?? newUuid() };
}
function createWave5SessionObserver(deps) {
  return (event) => {
    if (deps.computer()?.observeSessionEvent(event.sessionId, event.kind, event.payload), event.kind === "turn.completed" || event.kind === "engine.exited" || event.kind === "session.state" && ["archived", "error"].includes(event.payload.state)) {
      let failed = event.kind === "turn.completed" ? event.payload.stopReason === "error" : event.kind === "engine.exited" ? event.payload.reason === "crashed" : event.payload.state === "error";
      deps.scheduler()?.onSessionFinished(event.sessionId, failed ? "failed" : "completed");
    }
    (event.kind === "session.deleted" || event.kind === "session.state" && event.payload.state === "archived") && (event.kind === "session.deleted" && deps.deleted?.(event.accountId, event.sessionId), deps.computer()?.forgetSession(event.sessionId), deps.pullRequests()?.onSessionClosed(event.sessionId));
    deps.sessionPrs?.().observe(event);
  };
}

export { createScheduledSession, createWave5CommandHandler, createWave5SessionObserver, legacyC5Command, scheduledSessionProblem };
