// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { parsePermissionRule } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { checkUserRule } from "./user-rules";

function toView(r, project2) {
  let parsed = parsePermissionRule(r.rule);
  return {
    id: r.id,
    rule: r.rule,
    behavior: r.behavior ?? "allow",
    toolName: parsed?.toolName ?? r.toolName,
    ruleContent: parsed?.ruleContent ?? null,
    scope: r.projectId ? "project" : "all_projects",
    projectId: r.projectId,
    projectTitle: project2?.title ?? null,
    projectRoot: project2?.rootPath ?? null,
    createdAt: r.createdAt,
    createdBySessionId: r.createdBySessionId
  };
}
function compareViews(a, b) {
  if (a.scope !== b.scope) return a.scope === "all_projects" ? -1 : 1;
  let pa2 = a.projectTitle ?? "", pb2 = b.projectTitle ?? "";
  return pa2 !== pb2 ? pa2.localeCompare(pb2) : (a.projectId ?? "") !== (b.projectId ?? "") ? (a.projectId ?? "").localeCompare(b.projectId ?? "") : a.createdAt.localeCompare(b.createdAt) || a.rule.localeCompare(b.rule);
}
let ApprovalRulesService;


    ApprovalRulesService = class {
      store;
      refresher;
      applyRules;
      liveEngines;
      logger;
      constructor(opts) {
        this.store = opts.store, this.refresher = opts.refresher ?? null, this.applyRules = opts.applyRules ?? null, this.liveEngines = opts.liveEngines ?? null, this.logger = opts.logger ?? console;
      }
      /** Allow rules and the user's ask / deny rules of one project (null = the all-project ones only). */
      rows(accountId, projectId) {
        return [...this.store.listApprovalRules(accountId, projectId), ...this.store.restrictiveRules?.().list(accountId, projectId) ?? []];
      }
      /** A rule typed by the user in Settings; running sessions follow it without a restart where the runner can. */
      async add(accountId, input) {
        let { rule, toolName } = checkUserRule(input.rule, input.behavior), projectId = input.projectId ?? null;
        if (projectId !== null && !this.store.getProject(accountId, projectId)) throw new WorkbenchError("PROJECT_NOT_FOUND", "project not found");
        let entry = { accountId, projectId, rule, toolName, behavior: input.behavior, createdBySessionId: null };
        let row = input.behavior === "allow" ? this.store.addApprovalRule(entry) : this.store.restrictiveRules().add(entry), sessionsNeedingRestart = [];
        try {
          await this.applyRules?.({ accountId, projectId, rule, behavior: input.behavior });
        } catch (err) {
          this.logger.warn("[workbench] a new rule could not be applied; running engines take it when they restart", err), sessionsNeedingRestart = this.liveEngines?.(accountId, projectId) ?? [];
        }
        return { rule: this.find(accountId, row.id), sessionsNeedingRestart };
      }
      /**
       * Rules of the account. With `projectId`: the rules that apply to that project (its own +
       * all-project rules). Without: every active rule of every project (archived ones included,
       * their rules still exist) plus the all-project rules. Ordered: all-project rules first, then
       * by project title, then by creation time.
       */
      list(accountId, filter9 = {}) {
        let projects = /* @__PURE__ */ new Map();
        for (let p of this.store.listProjects(accountId, { includeArchived: !0 })) projects.set(p.id, p);
        let rows;
        if (filter9.projectId) {
          if (!projects.has(filter9.projectId)) throw new WorkbenchError("PROJECT_NOT_FOUND", "project not found");
          rows = this.rows(accountId, filter9.projectId);
        } else {
          rows = this.rows(accountId, null);
          for (let id of projects.keys()) rows.push(...this.rows(accountId, id).filter((r) => r.projectId === id));
        }
        return rows.map((r) => toView(r, r.projectId ? projects.get(r.projectId) ?? null : null)).sort(compareViews);
      }
      /** One active rule of the account, or null (revoked rules are no longer listed). */
      find(accountId, ruleId) {
        return this.list(accountId).find((r) => r.id === ruleId) ?? null;
      }
      async revoke(accountId, ruleId, opts = {}) {
        let rule = this.find(accountId, ruleId);
        if (!rule) throw new WorkbenchError("INVALID_COMMAND", "approval rule not found", { hint: "rule_not_found" });
        if (opts.projectId && rule.projectId !== null && rule.projectId !== opts.projectId)
          throw new WorkbenchError("FORBIDDEN", "the rule belongs to another project", { hint: "rule_other_project" });
        let revoked = rule.behavior === "allow" ? this.store.revokeApprovalRule(accountId, ruleId) : this.store.restrictiveRules().revoke(accountId, ruleId), enginesRefreshed = 0, sessionsNeedingRestart = [];
        if (revoked)
          if (this.refresher)
            try {
              enginesRefreshed = await this.refresher({ accountId, projectId: rule.projectId, rules: [rule.rule] });
            } catch (err) {
              this.logger.warn("[workbench] approval rule refresh failed; running engines keep the rule until they restart", err), sessionsNeedingRestart = this.liveEngines?.(accountId, rule.projectId) ?? [];
            }
          else
            sessionsNeedingRestart = this.liveEngines?.(accountId, rule.projectId) ?? [];
        return { kind: "rule", revoked, rule, site: null, enginesRefreshed, sessionsNeedingRestart };
      }
    };

export { ApprovalRulesService, compareViews, toView };
