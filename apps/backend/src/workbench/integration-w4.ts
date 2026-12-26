// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { folderHandle } from "./contracts/commands";
import { WORKBENCH_ERRORS } from "./contracts/errors";
import { WorkbenchError } from "./errors";
import { fieldErrorsOf } from "./extensions/mcp/manager";
import { prepareThinkingLaunch } from "./models/thinking";

import { createHash as createHash29 } from "node:crypto";
import fs73 from "node:fs";
import path90 from "node:path";
function payloadOf(cmd) {
  let { v: _v2, commandId: _c2, clientId: _ci, clientKind: _ck, ...rest2 } = cmd;
  return rest2;
}
function unavailable(what) {
  return new WorkbenchError("CAPABILITY_UNAVAILABLE", `${what} is not available`, { hint: `${what}_unavailable` });
}
function domainError(error48) {
  let code = error48?.code && Object.hasOwn(WORKBENCH_ERRORS, error48.code) ? error48.code : "INVALID_COMMAND";
  return new WorkbenchError(code, error48?.message ?? "command failed", { hint: error48?.hint ?? null, ...error48?.detail ? { detail: error48.detail } : {} });
}
async function withMcpFields(run3) {
  try {
    return await run3();
  } catch (err) {
    let fields = fieldErrorsOf(err);
    throw fields && err instanceof WorkbenchError ? new WorkbenchError(err.code, err.message, { detail: err.detail, hint: err.hint, fields }) : err;
  }
}
function engineProjectDirName(cwd) {
  return path90.resolve(cwd).replace(/[^a-zA-Z0-9]/g, "-");
}
/** The folder an import reads: one the user picked, the one of an earlier import, or the user's own Claude Code folder. */
async function importSource(accountId, ref, deps) {
  if (ref.home === !0) {
    if (!deps.home) throw unavailable("skill");
    return deps.home();
  }
  if (ref.recordId) {
    let record4 = deps.skills.get(accountId, ref.recordId);
    if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", "skills import record not found");
    return record4.sourceDir;
  }
  if (typeof ref.folderHandle != "string" || !ref.folderHandle) throw new WorkbenchError("INVALID_COMMAND", "folderHandle is required", { hint: "client_paths_not_accepted" });
  if (!deps.resolveFolder) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
  return deps.resolveFolder(accountId, ref.folderHandle);
}
function createDomainCommandHandler(deps) {
  let need = (get3, what) => {
    if (!get3) throw unavailable(what);
    return get3();
  }, pluginsChanged = (accountId, change) => deps.pluginsChanged ? deps.pluginsChanged(accountId, change) : deps.extensionsChanged?.(accountId);
  return {
    async run(accountId, cmd, ctx) {
      let p = payloadOf(cmd);
      switch (cmd.type) {
        case "shell.run": {
          let r = await need(deps.cliImport, "shell").runShellCommand(accountId, { commandId: cmd.commandId, sessionId: cmd.sessionId, command: cmd.command }), { duplicate: _d2, ...event } = r;
          return event;
        }
        case "mcp.add":
        case "mcp.update":
        case "mcp.remove":
        case "mcp.set_enabled":
        case "mcp.test":
        case "mcp.install":
        case "mcp.import_desktop":
        case "mcp.oauth_start":
        case "mcp.oauth_cancel":
        case "mcp.oauth_sign_out":
        case "mcp.project_decide": {
          let mcp3 = need(deps.mcp, "mcp");
          return withMcpFields(() => mcp3.dispatch(accountId, { type: cmd.type, ...p }));
        }
        case "skill.import": {
          let skills2 = need(deps.skills, "skill");
          let { folderHandle: folderHandle2, recordId, home, ...request } = cmd.request, sourceDir = await importSource(accountId, { folderHandle: folderHandle2, recordId, home }, { skills: skills2, resolveFolder: deps.resolveFolder, home: deps.claudeHome }), r = skills2.dispatch(accountId, { type: "skill.import", commandId: cmd.commandId, request: { ...request, sourceDir } });
          if (!r.ok) throw domainError(r.error);
          await deps.extensionsChanged?.(accountId);
          return { record: r.record ?? null };
        }
        case "skill.remove":
        case "skill.hook_toggle": {
          let r = need(deps.skills, "skill").dispatch(accountId, { type: cmd.type, commandId: cmd.commandId, ...p });
          if (!r.ok) throw domainError(r.error);
          await deps.extensionsChanged?.(accountId);
          return { record: r.record ?? null };
        }
        case "plugin.marketplace_add": {
          let folder = cmd.folderHandle === void 0 ? void 0 : await importSource(accountId, cmd, deps);
          return { marketplace: await need(deps.marketplaces, "plugin").add(accountId, { source: cmd.source, folder }) };
        }
        case "plugin.marketplace_refresh":
          return need(deps.marketplaces, "plugin").refresh(accountId, cmd.marketplaceId);
        case "plugin.marketplace_set_auto":
          return need(deps.marketplaces, "plugin").setAutoUpdate(accountId, cmd.marketplaceId, cmd.enabled);
        case "plugin.marketplace_remove": {
          let r = await need(deps.marketplaces, "plugin").remove(accountId, cmd.marketplaceId);
          return r.removed.length && await pluginsChanged(accountId), r;
        }
        case "plugin.update": {
          let { plugin, retiredDir } = await need(deps.marketplaces, "plugin").update(accountId, cmd.pluginId, cmd.expectedContentHash);
          return await pluginsChanged(accountId, { retiredDir, removeDir: (dir) => deps.plugins().removeVersion(dir) }), { plugin };
        }
        case "plugin.install": {
          if (cmd.marketplaceId !== void 0) {
            let { along, ...plugin } = await need(deps.marketplaces, "plugin").install(accountId, cmd.marketplaceId, cmd.pluginName, cmd.scope, cmd.projectId ?? null, cmd.expectedContentHash, cmd.along);
            return await pluginsChanged(accountId), { plugin, along };
          }
          let plugins2 = need(deps.plugins, "plugin"), source = cmd.source;
          if (cmd.folderHandle !== void 0) {
            if (!deps.resolveFolder) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
            source = await deps.resolveFolder(accountId, cmd.folderHandle);
          }
          let r = plugins2.dispatch(accountId, {
            type: "plugin.install",
            commandId: cmd.commandId,
            source,
            version: cmd.version,
            scope: cmd.scope,
            projectId: cmd.projectId ?? null,
            expectedContentHash: cmd.expectedContentHash
          });
          if (!r.ok) throw domainError(r.error);
          await pluginsChanged(accountId);
          return { plugin: r.plugin ?? null };
        }
        case "plugin.set_enabled":
        case "plugin.uninstall":
        case "plugin.set_hook_enabled":
        case "plugin.set_lsp_enabled":
        case "plugin.set_options": {
          let r = need(deps.plugins, "plugin").dispatch(accountId, { type: cmd.type, commandId: cmd.commandId, ...p });
          if (!r.ok) throw domainError(r.error);
          await pluginsChanged(accountId);
          return { plugin: r.plugin ?? null };
        }
        case "plugin.adopt_mcp": {
          let plugins2 = need(deps.plugins, "plugin"), mcp3 = need(deps.mcp, "mcp"), input2 = plugins2.mcpCandidateInput(accountId, cmd.pluginId, cmd.serverName, cmd.name);
          return withMcpFields(() => mcp3.dispatch(accountId, { type: "mcp.add", server: { ...input2, enabled: !1 } }));
        }
        case "review.run": {
          let snap = await need(deps.review, "review").runCodeReview(accountId, {
            sessionId: cmd.sessionId,
            args: cmd.args,
            findings: cmd.findings,
            assistantText: cmd.assistantText,
            // A fresh id for the inner message.send: the outer commandId is still running (it would wait for itself).
            clientId: cmd.clientId,
            clientKind: cmd.clientKind
          });
          return {
            reviewId: snap.id,
            status: snap.status,
            isEmptyDiff: snap.isEmptyDiff,
            counts: snap.counts,
            originDiffVersion: snap.originDiffVersion,
            latestDiffVersion: snap.latestDiffVersion
          };
        }
        case "review.finding.dismiss":
        case "review.finding.reopen": {
          let review2 = need(deps.review, "review"), res = cmd.type === "review.finding.dismiss" ? await review2.dismissFinding(accountId, cmd.sessionId, cmd.reviewId, cmd.findingId) : await review2.reopenFinding(accountId, cmd.sessionId, cmd.reviewId, cmd.findingId);
          return { reviewId: res.review.id, findingId: res.finding.id, status: res.finding.status, counts: res.review.counts };
        }
        case "review.finding.fix": {
          let res = await need(deps.review, "review").fixFinding(accountId, cmd.sessionId, cmd.reviewId, cmd.findingId, { clientId: cmd.clientId, clientKind: cmd.clientKind });
          return {
            reviewId: res.review.id,
            findingId: res.finding.id,
            status: res.finding.status,
            messageId: res.messageId,
            delivery: res.delivery,
            previousDiffVersion: res.previousDiffVersion,
            newDiffVersion: res.newDiffVersion
          };
        }
        case "review.apply_fixes": {
          let res = await need(deps.review, "review").applyFixes(accountId, cmd.sessionId, cmd.reviewId, { clientId: cmd.clientId, clientKind: cmd.clientKind });
          return {
            reviewId: res.review.id,
            submittedCount: res.submittedCount,
            fixedFindingIds: res.fixedFindings.map((f) => f.id),
            skippedFindingIds: res.skippedFindings.map((f) => f.id),
            messageId: res.messageId,
            delivery: res.delivery,
            previousDiffVersion: res.previousDiffVersion,
            newDiffVersion: res.newDiffVersion
          };
        }
        case "folders.pin":
        case "folders.remove": {
          let folders = need(deps.behaviors, "behaviors").folders;
          if (!folders) throw unavailable("behaviors");
          if (!(cmd.type === "folders.pin" ? folders.pin(accountId, cmd.path, cmd.pinned) : folders.remove(accountId, cmd.path))) throw new WorkbenchError("INVALID_COMMAND", "not a folder of this account's projects or sessions", { hint: "folder_unknown" });
          return cmd.type === "folders.pin" ? { path: cmd.path, pinned: cmd.pinned } : { path: cmd.path };
        }
        case "auto_archive.run": {
          let archiver = need(deps.behaviors, "behaviors").autoArchive;
          if (!archiver) throw unavailable("behaviors");
          let report = await archiver.runOnce();
          return { archived: report.archived, skipped: Math.max(0, report.checked - report.archived) };
        }
        case "task.start_offered": {
          let r = await need(deps.behaviors, "behaviors").startOfferedTask(accountId, cmd.sessionId, cmd.taskId);
          return { newSessionId: r.newSessionId, permissionMode: r.permissionMode, duplicate: r.duplicate };
        }
        case "task.dismiss_offered":
          return need(deps.behaviors, "behaviors").dismissOfferedTask(accountId, cmd.sessionId, cmd.taskId), { dismissed: !0 };
      }
      throw new WorkbenchError("INVALID_COMMAND", `not a domain command: ${cmd.type}`, { detail: ctx.session?.id ?? null });
    },
    cliDescribe: (projectHash, cliSessionId) => need(deps.cliImport, "cli_import").describe(projectHash, cliSessionId),
    cliHistory: (accountId, authMode, cmd) => need(deps.cliImport, "cli_import").history(accountId, authMode, cmd.projectHash, cmd.cliSessionId),
    /** With `reuse`, a copy no session refers to any more (its session was deleted) is taken as it is. */
    async cliImport(accountId, cmd, session, reuse = !1) {
      if (reuse && need(deps.cliImport, "cli_import").findImported(accountId, session.authMode, cmd.projectHash, cmd.cliSessionId)) return { engineSessionId: cmd.cliSessionId };
      let r = await need(deps.cliImport, "cli_import").importCli(accountId, { commandId: cmd.commandId, sessionId: cmd.sessionId, cliSessionId: cmd.cliSessionId, projectHash: cmd.projectHash });
      if (deps.configDirFor) {
        let configDir = deps.configDirFor(accountId, session.authMode), from = path90.join(configDir, "projects", cmd.projectHash, `${r.engineSessionId}.jsonl`), dirName = engineProjectDirName(session.cwd), to2 = path90.join(configDir, "projects", dirName, `${r.engineSessionId}.jsonl`);
        dirName !== cmd.projectHash && fs73.existsSync(from) && !fs73.existsSync(to2) && (fs73.mkdirSync(path90.dirname(to2), { recursive: !0 }), fs73.copyFileSync(from, to2, fs73.constants.COPYFILE_EXCL));
      }
      return { engineSessionId: r.engineSessionId };
    }
  };
}
function withSessionExtras(runner, extras) {
  return {
    kind: runner.kind,
    capabilities: () => runner.capabilities(),
    async start(spec) {
      let more = await extras(spec), session = await runner.start({ ...spec, ...more }), reload = session.reloadPlugins;
      // The runner compares; what the session should have now comes from the same place as at its start.
      return reload && (session.reloadPlugins = async () => reload.call(session, await extras(spec))), session;
    }
  };
}
function environmentHook(env2) {
  return {
    resolve(accountId, environmentId) {
      let resolved = env2().session(accountId, environmentId);
      return {
        projectId: resolved.projectId ?? null,
        cwd: resolved.cwd ?? null,
        additionalDirectories: [...resolved.additionalDirectories ?? []],
        worktree: typeof resolved.worktree == "boolean" ? resolved.worktree : null
      };
    },
    pin(accountId, sessionId2, environmentId) {
      let svc = env2();
      svc.pinSession(accountId, sessionId2, svc.session(accountId, environmentId ?? void 0), environmentId);
    },
    forget(accountId, sessionId2) {
      env2().forgetSession(accountId, sessionId2);
    }
  };
}
function thinkingCheck(reviewed) {
  return {
    async check(req2) {
      let list = await reviewed({ accountId: req2.accountId, authMode: req2.authMode, runnerKind: req2.runnerKind }), subject = list?.find((m) => m.id === req2.model) ?? (req2.model === null ? list?.find((m) => m.isDefault) : void 0) ?? {
        id: req2.model ?? "default",
        efforts: [],
        capabilities: { vision: null, pdf: null, auto: null, thinking: { kind: "unknown" } },
        review: null
      };
      if (!subject.review && !subject.capabilities.thinking.builtin && req2.selection.mode !== "default") return { ok: !1, reason: "capability_unknown" };
      let plan = prepareThinkingLaunch(subject, req2.selection, { engineStarted: req2.engineStarted, current: req2.current ?? void 0 });
      return plan.ok ? { ok: !0, env: plan.env } : { ok: !1, reason: plan.reason };
    }
  };
}
async function thinkingEnvFor(check3, record4, log2) {
  let selection = record4.thinking;
  if (!selection || selection.mode === "default") return null;
  let verdict = await check3.check({
    accountId: record4.accountId,
    authMode: record4.authMode,
    runnerKind: record4.runnerKind,
    model: record4.model,
    selection,
    engineStarted: !1,
    current: null
  });
  return verdict.ok ? Object.keys(verdict.env).length > 0 ? verdict.env : null : (log2?.(`thinking choice of session ${record4.id} not applied at engine start: ${verdict.reason}`), null);
}
function engineHookCommands(pluginHooks, importedHooks) {
  let out2 = pluginHooks.map((h) => ({ id: h.id, event: h.event, matcher: h.matcher ?? null, command: h.command, timeoutSec: h.timeoutSec ?? null, pluginRoot: h.pluginRoot, ...h.spec ? { spec: h.spec } : {}, ...h.optionEnv ? { optionEnv: h.optionEnv, rev: h.rev } : {} }));
  for (let h of importedHooks)
    out2.push({ id: h.spec ? h.id : createHash29("sha256").update(`${h.event}\0${h.matcher ?? ""}\0${h.command}`).digest("hex"), ...h.spec ? { spec: h.spec } : {}, event: h.event, matcher: h.matcher ?? null, command: h.command, timeoutSec: h.timeoutSec ?? null, pluginRoot: null });
  return out2;
}
function sessionOf(service2, accountId, sessionId2) {
  try {
    return service2().getSession(accountId, sessionId2);
  } catch {
    return null;
  }
}





export { createDomainCommandHandler, domainError, engineHookCommands, engineProjectDirName, environmentHook, importSource, payloadOf, sessionOf, thinkingCheck, thinkingEnvFor, unavailable, withMcpFields, withSessionExtras };
