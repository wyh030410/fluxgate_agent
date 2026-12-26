// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function parsePermissionRule(rule) {
  let m = RULE_RE.exec(rule.trim());
  if (!m) return null;
  let content = m[2];
  return { toolName: m[1], ruleContent: content === void 0 || content === "" ? null : content };
}
function ruleMatches2(rule, toolName, primaryInput2) {
  let parsed = parsePermissionRule(rule);
  return !parsed || parsed.toolName !== toolName ? !1 : parsed.ruleContent === null ? !0 : primaryInput2 === null ? !1 : parsed.ruleContent.endsWith(":*") ? primaryInput2.startsWith(parsed.ruleContent.slice(0, -2)) : primaryInput2 === parsed.ruleContent;
}
let PERMISSION_MODES, EFFORT_LEVELS: any, STEER_PRIORITIES, PERMISSION_REQUEST_KINDS, PERMISSION_RISKS, PERMISSION_DECISIONS, PERMISSION_SCOPES, RULE_BEHAVIORS: any, RULE_RE;

    PERMISSION_MODES = ["default", "acceptEdits", "plan", "bypassPermissions", "auto", "dontAsk"], EFFORT_LEVELS = ["low", "medium", "high", "xhigh", "max"], STEER_PRIORITIES = ["next", "now"], PERMISSION_REQUEST_KINDS = ["tool", "question", "plan", "elicitation"], PERMISSION_RISKS = ["normal", "dangerous", "outside_workspace"], PERMISSION_DECISIONS = ["allow", "deny"], PERMISSION_SCOPES = ["once", "session", "always"], RULE_BEHAVIORS = ["allow", "ask", "deny"], RULE_RE = /^([A-Za-z_][A-Za-z0-9_.:-]*)(?:\((.*)\))?$/s;

export { EFFORT_LEVELS, PERMISSION_DECISIONS, PERMISSION_MODES, PERMISSION_REQUEST_KINDS, PERMISSION_RISKS, PERMISSION_SCOPES, RULE_BEHAVIORS, RULE_RE, STEER_PRIORITIES, parsePermissionRule, ruleMatches2 };
