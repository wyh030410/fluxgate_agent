// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DEEP_REVIEW_READ_TOOLS, checkSubagentReadAccess } from "./read-boundary";
import { LocalClaudeRunner } from "../runners/local-claude";

function createSubagentReadBoundaryHook(boundary) {
  return async (input2) => {
    if (input2.hook_event_name !== "PreToolUse") return {};
    let toolName = input2.tool_name, reason = null;
    if (!boundary)
      reason = "no working directory";
    else if (SUBAGENT_HARMLESS_TOOLS.has(toolName))
      reason = null;
    else if (!DEEP_REVIEW_READ_TOOLS.has(toolName))
      reason = `${toolName} is not available to read-only review subagents`;
    else
      try {
        let v10 = checkSubagentReadAccess(toolName, input2.tool_input, boundary);
        reason = v10.allow ? null : v10.reason;
      } catch (err) {
        reason = `path check failed: ${String(err?.message ?? err)}`;
      }
    return reason === null ? {} : {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: `${SUBAGENT_HOOK_DENY_PREFIX} (${reason}).`
      }
    };
  };
}
function withSubagentReadBoundaryOptions(options4, hookOptions = {}) {
  let o = { ...options4 ?? {} }, cwd = typeof o.cwd == "string" && o.cwd ? o.cwd : null, dirs = Array.isArray(o.additionalDirectories) ? o.additionalDirectories.filter((d) => typeof d == "string" && !!d) : [], hook = createSubagentReadBoundaryHook(cwd ? { ...hookOptions, cwd, additionalDirectories: dirs } : null), existing = o.hooks?.PreToolUse ?? [];
  return o.hooks = { ...o.hooks ?? {}, PreToolUse: [{ hooks: [hook] }, ...existing] }, delete o.mcpServers, o;
}
function withSubagentReadBoundary(load = () => Promise.resolve().then(() => (init_sdk(), sdk_exports)), hookOptions = {}) {
  return async () => {
    let real2 = await load();
    return { ...real2, query: (params) => real2.query({ ...params, options: withSubagentReadBoundaryOptions(params.options, hookOptions) }) };
  };
}
function createDeepReviewSubagentRunner(opts = {}) {
  let { readBoundary, ...runnerOpts } = opts;
  return new LocalClaudeRunner({
    ...runnerOpts,
    toolGuard: !0,
    mcpServers: void 0,
    loadSdk: withSubagentReadBoundary(runnerOpts.loadSdk, readBoundary)
  });
}
let SUBAGENT_HARMLESS_TOOLS, SUBAGENT_HOOK_DENY_PREFIX;


    SUBAGENT_HARMLESS_TOOLS = /* @__PURE__ */ new Set(["TodoWrite"]), SUBAGENT_HOOK_DENY_PREFIX = "Deep review subagents may only read files inside the session workspace";

export { SUBAGENT_HARMLESS_TOOLS, SUBAGENT_HOOK_DENY_PREFIX, createDeepReviewSubagentRunner, createSubagentReadBoundaryHook, withSubagentReadBoundary, withSubagentReadBoundaryOptions };
