// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { parsePermissionRule } from "../contracts/permissions";
import { WorkbenchError } from "../errors";

function toView(r, project2) {
  let parsed = parsePermissionRule(r.rule);
  return {
    id: r.id,
    rule: r.rule,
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
      liveEngines;
      logger;
      constructor(opts) {
        this.store = opts.store, this.refresher = opts.refresher ?? null, this.liveEngines = opts.liveEngines ?? null, this.logger = opts.logger ?? console;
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
          rows = this.store.listApprovalRules(accountId, filter9.projectId);
        } else {
          rows = [...this.store.listApprovalRules(accountId, null)];
          for (let id of projects.keys()) rows.push(...this.store.listApprovalRules(accountId, id).filter((r) => r.projectId === id));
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
        let revoked = this.store.revokeApprovalRule(accountId, ruleId), enginesRefreshed = 0, sessionsNeedingRestart = [];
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
