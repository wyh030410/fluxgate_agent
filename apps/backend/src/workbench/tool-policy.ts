// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isToolPolicy(value) {
  return typeof value == "string" && TOOL_POLICIES.includes(value);
}
function toolPolicyForPermission(level) {
  return level === "read_only" ? "read_only" : level === "edit_worktree" ? "edit_worktree" : null;
}
function strictestToolPolicy(policies) {
  return policies.includes("read_only") ? "read_only" : policies.includes("edit_worktree") ? "edit_worktree" : null;
}
function hasIsolation(input2) {
  if (!input2 || typeof input2 != "object") return !1;
  let value = input2.isolation;
  return value != null && value !== "" && value !== !1;
}
function toolPolicyDecision(policy, toolName, input2) {
  if (policy == null) return null;
  if (!isToolPolicy(policy)) return { decision: "deny", reason: `Denied by collaboration role permission (${String(policy)}): unknown role permission.` };
  if (!ALLOWED[policy].has(toolName)) {
    let what = policy === "read_only" ? `${toolName} writes files, runs commands, uses the network or acts outside reading. Only Read, Grep, Glob and LS are available` : `${toolName} runs commands, uses the network or acts outside reading and editing files. Only Read, Grep, Glob, LS and the file edit tools (Edit, Write, MultiEdit, NotebookEdit) are available`;
    return {
      decision: "deny",
      reason: `Denied by collaboration role permission (${policy}): ${what}; ask the leader for a higher role permission if more is required.`
    };
  }
  return SUBAGENT_TOOLS.has(toolName) && hasIsolation(input2) ? {
    decision: "deny",
    reason: `Denied by collaboration role permission (${policy}): ${toolName} with "isolation" would create a git worktree outside this session; run the subagent without isolation.`
  } : null;
}
let TOOL_POLICIES, READ_TOOLS, EDIT_TOOLS4, ENGINE_BOOKKEEPING_TOOLS, SUBAGENT_TOOLS, READ_ONLY_ALLOWED_TOOLS, EDIT_WORKTREE_ALLOWED_TOOLS, ALLOWED;

    TOOL_POLICIES = ["read_only", "edit_worktree"], READ_TOOLS = ["Read", "Grep", "Glob", "LS", "NotebookRead"], EDIT_TOOLS4 = ["Edit", "Write", "MultiEdit", "NotebookEdit"], ENGINE_BOOKKEEPING_TOOLS = [
      "Task",
      "Agent",
      "ListAgents",
      "TodoWrite",
      "TaskCreate",
      "TaskGet",
      "TaskList",
      "TaskUpdate",
      "EnterPlanMode",
      "ExitPlanMode",
      "AskUserQuestion",
      "ToolSearch"
    ], SUBAGENT_TOOLS = /* @__PURE__ */ new Set(["Task", "Agent"]), READ_ONLY_ALLOWED_TOOLS = /* @__PURE__ */ new Set([...READ_TOOLS, ...ENGINE_BOOKKEEPING_TOOLS]), EDIT_WORKTREE_ALLOWED_TOOLS = /* @__PURE__ */ new Set([...READ_TOOLS, ...EDIT_TOOLS4, ...ENGINE_BOOKKEEPING_TOOLS]), ALLOWED = {
      read_only: READ_ONLY_ALLOWED_TOOLS,
      edit_worktree: EDIT_WORKTREE_ALLOWED_TOOLS
    };

export { ALLOWED, EDIT_TOOLS4, EDIT_WORKTREE_ALLOWED_TOOLS, ENGINE_BOOKKEEPING_TOOLS, READ_ONLY_ALLOWED_TOOLS, READ_TOOLS, SUBAGENT_TOOLS, TOOL_POLICIES, hasIsolation, isToolPolicy, strictestToolPolicy, toolPolicyDecision, toolPolicyForPermission };
