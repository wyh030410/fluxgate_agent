// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { parseCommand } from "../contracts/commands";
import { WorkbenchError, toErrorBody } from "../errors";
import { resolveStartChoice } from "./defaults";
import { SessionService } from "../service";

let ProjectSessionService;




    ProjectSessionService = class extends SessionService {
      constructor(options4) {
        let runners = {};
        for (let [kind, runner] of Object.entries(options4.runners))
          runners[kind] = { kind: runner.kind, capabilities: () => runner.capabilities(), start(spec) {
            let row = options4.store.getSession(spec.accountId, spec.sessionId);
            if (!row) throw new WorkbenchError("SESSION_NOT_FOUND", "Session no longer exists");
            options4.store.assertActive(spec.accountId, row.projectId);
            let project2 = options4.store.project(spec.accountId, row.projectId), effectiveSpec = !spec.automation && project2.workspaceKind === "local" && !project2.noFolder && runner.kind !== "ssh" && runner.kind !== "wsl" && row.runnerKind !== "ssh" && row.runnerKind !== "wsl" ? { ...spec, autoMemoryDirectory: options4.store.resolveProjectMemoryDir(spec.accountId, row.projectId, spec.auth.configDir) } : spec, snapshot = options4.store.sessionOptions(spec.accountId, spec.sessionId), startWithOptions = options4.store.providers.startWithOptions, side2 = snapshot && startWithOptions && options4.store.connection.prepare("SELECT 1 FROM workbench_orchestrator_roles WHERE account_id=? AND session_id=? AND role='side'").get(spec.accountId, spec.sessionId);
            return snapshot && startWithOptions ? startWithOptions(runner, effectiveSpec, { environmentId: snapshot.environmentId, pluginIds: side2 ? snapshot.pluginIds : [] }) : runner.start(effectiveSpec);
          } };
        super({ ...options4, runners }), this.projects = options4.store;
      }
      projects;
      /**
       * 0.6.2 S4: no session / project choice. The account default (applied by SessionService) wins when
       * the model offers it; otherwise the catalog's server default effort for that model.
       */
      catalogDefaultEffort(account2, entry2) {
        let accountEffort = this.getSettings(account2).account["defaults.effort"];
        return typeof accountEffort == "string" && entry2?.efforts?.includes(accountEffort) ? null : entry2?.defaultEffort ?? null;
      }
      async dispatch(account2, raw2) {
        let parsed = parseCommand(raw2);
        if (!parsed.ok) return super.dispatch(account2, raw2);
        let c10 = parsed.command;
        if (this.projects.getCommandType(c10.commandId)) return super.dispatch(account2, raw2);
        try {
          if (c10.type === "session.create") {
            if (c10.noFolder === !0 || !c10.projectId) {
              let catalog2 = { models: await this.listModels(account2), runnerEfforts: this.capabilities().efforts }, choice4 = resolveStartChoice(catalog2, { model: c10.model, effort: c10.effort }, { model: null, effort: null }), accountModel2 = this.getSettings(account2).account["defaults.model"], catalogModel2 = !choice4.model && !accountModel2 ? catalog2.models?.find((m) => m.available && m.isDefault)?.id ?? catalog2.models?.find((m) => m.available)?.id ?? null : null, resolvedModel2 = choice4.model ?? catalogModel2, resolvedEntry2 = resolvedModel2 ? catalog2.models?.find((m) => m.id === resolvedModel2) ?? null : null, resolvedEffort2 = choice4.effort ?? this.catalogDefaultEffort(account2, resolvedEntry2);
              return super.dispatch(account2, {
                ...c10,
                ...c10.model === void 0 && resolvedModel2 !== null ? { model: resolvedModel2 } : {},
                ...c10.effort === void 0 && resolvedEffort2 !== null ? { effort: resolvedEffort2 } : {},
                ...c10.worktree ? {} : { worktree: { mode: "project_dir" } }
              });
            }
            let p = this.projects.assertActive(account2, c10.projectId), defaults2 = this.projects.defaults.get(account2, c10.projectId), catalog = { models: await this.listModels(account2), runnerEfforts: this.capabilities().efforts }, choice3 = resolveStartChoice(catalog, { model: c10.model, effort: c10.effort }, defaults2.lead), accountModel = this.getSettings(account2).account["defaults.model"], catalogModel = !choice3.model && !accountModel ? catalog.models?.find((m) => m.available && m.isDefault)?.id ?? catalog.models?.find((m) => m.available)?.id ?? null : null, resolvedModel = choice3.model ?? catalogModel, resolvedEntry = resolvedModel ? catalog.models?.find((m) => m.id === resolvedModel) ?? null : null, resolvedEffort = choice3.effort ?? this.catalogDefaultEffort(account2, resolvedEntry);
            return super.dispatch(account2, {
              ...c10,
              ...c10.model === void 0 && resolvedModel !== null ? { model: resolvedModel } : {},
              ...c10.effort === void 0 && resolvedEffort !== null ? { effort: resolvedEffort } : {},
              ...c10.environmentId === void 0 && p.environmentId ? { environmentId: p.environmentId } : {},
              ...c10.permissionMode === void 0 && defaults2.permissionMode ? { permissionMode: defaults2.permissionMode } : {},
              ...!c10.worktree && p.useWorktree !== null ? { worktree: { mode: p.useWorktree ? "auto" : "project_dir" } } : {}
            });
          }
          if ("sessionId" in c10) {
            let record4 = this.projects.getSession(account2, c10.sessionId);
            if (!record4) throw new WorkbenchError("SESSION_NOT_FOUND", "Session not found");
            ["session.resume", "session.fork", "message.send", "message.steer", "queue.add", "diff.comments.submit", "permission.respond"].includes(c10.type) && this.projects.assertActive(account2, record4.projectId);
          }
          return super.dispatch(account2, raw2);
        } catch (err) {
          return { ok: !1, commandId: c10.commandId, type: c10.type, error: toErrorBody(err) };
        }
      }
    };

export { ProjectSessionService };
