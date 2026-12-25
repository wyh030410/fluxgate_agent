import { RULE_BEHAVIORS, parsePermissionRule } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { newUuid, nowIso } from "../contracts/common";

const SHELL_TOOLS = /* @__PURE__ */ new Set(["Bash", "PowerShell"]);

function invalid(message: any, hint: any) {
  return new WorkbenchError("INVALID_COMMAND", message, { hint });
}
/**
 * A rule the user typed in Settings, checked and in its stored form. Allowing a whole shell would switch every
 * question off, which is the confirmed "Bypass permissions" mode, so an allow rule must name a command.
 */
function checkUserRule(text: any, behavior: any) {
  let rule = String(text ?? "").trim();
  if (!RULE_BEHAVIORS.includes(behavior)) throw invalid("unknown rule behavior", "rule_behavior");
  if (!rule || rule.length > 500 || /[\r\n\0]/.test(rule)) throw invalid("the rule is empty or too long", "rule_invalid");
  let parsed = parsePermissionRule(rule);
  if (!parsed || /\(\s*\)$/.test(rule)) throw invalid("the rule is not in the form Tool or Tool(pattern)", "rule_invalid");
  let content = parsed.ruleContent?.trim() ?? null;
  if (behavior === "allow" && SHELL_TOOLS.has(parsed.toolName) && (content === null || /^[\s*:]*$/.test(content)))
    throw invalid("an allow rule for a shell must name a command", "rule_too_broad");
  return { rule, toolName: parsed.toolName };
}
function fromRow(r: any) {
  return { id: String(r.id), accountId: String(r.account_id), projectId: r.project_id ?? null, rule: String(r.rule), behavior: r.behavior === "ask" ? "ask" : "deny", toolName: String(r.tool_name), createdBySessionId: null, createdAt: String(r.created_at), revokedAt: r.revoked_at ?? null };
}
/**
 * Ask / deny rules live in their own table, never next to the allow rules: a version of the app that does not
 * know about behaviors reads every row of `workbench_approvals` as "allow".
 */
class RestrictiveRules {
  declare db: any;
  constructor(db: any) {
    this.db = db;
  }
  add(input: any) {
    let existing = this.db.prepare("SELECT * FROM workbench_permission_rules WHERE account_id = ? AND COALESCE(project_id, '') = COALESCE(?, '') AND rule = ? AND behavior = ? AND revoked_at IS NULL").get(input.accountId, input.projectId, input.rule, input.behavior);
    if (existing) return fromRow(existing);
    let id = newUuid();
    this.db.prepare("INSERT INTO workbench_permission_rules (id, account_id, project_id, rule, behavior, tool_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, input.accountId, input.projectId, input.rule, input.behavior, input.toolName, nowIso());
    return fromRow(this.db.prepare("SELECT * FROM workbench_permission_rules WHERE id = ?").get(id));
  }
  list(accountId: any, projectId: any) {
    return this.db.prepare("SELECT * FROM workbench_permission_rules WHERE account_id = ? AND revoked_at IS NULL AND (project_id IS NULL OR project_id = ?) ORDER BY created_at").all(accountId, projectId).map(fromRow);
  }
  /** As an engine takes them. */
  rulesFor(accountId: any, projectId: any) {
    let rows = this.list(accountId, projectId), of = (behavior: any) => rows.filter((r: any) => r.behavior === behavior).map((r: any) => r.rule);
    return { askRules: of("ask"), denyRules: of("deny") };
  }
  revoke(accountId: any, id: any) {
    return this.db.prepare("UPDATE workbench_permission_rules SET revoked_at = ? WHERE id = ? AND account_id = ? AND revoked_at IS NULL").run(nowIso(), id, accountId).changes > 0;
  }
}

export { RestrictiveRules, checkUserRule };
