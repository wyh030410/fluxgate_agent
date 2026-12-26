// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../../db/index";
import { McpManager } from "./manager";
import { McpStore } from "./store";

function createMcpService(opts) {
  let { db: db3, secretKey, ...rest2 } = opts;
  return new McpManager({ ...rest2, store: new McpStore(db3, { secretKey }) });
}
function mcpRunnerOption(manager, opts) {
  return async (spec) => {
    let projectId = null;
    try {
      projectId = opts.projectOf(spec.accountId, spec.sessionId);
    } catch {
      projectId = null;
    }
    try {
      await manager.prepare(spec.accountId, projectId);
      let built = manager.engineServers(spec.accountId, projectId);
      return manager.noteEngineStart(spec.sessionId, spec.accountId, projectId, built), Object.keys(built.servers).length > 0 ? built.servers : void 0;
    } catch (err) {
      opts.log?.(`mcp servers not attached: ${String(err?.message ?? err).slice(0, 200)}`), manager.noteEngineStart(spec.sessionId, spec.accountId, projectId, { servers: {}, skipped: [], fingerprint: "error" });
      return;
    }
  };
}

/** For the runner: do the user's allow rules hold for this tool of the server that has the name now (manager.ruleHolds)? */
function mcpRuleCheck(manager, opts) {
  return (spec, toolName) => {
    try {
      let projectId = opts.projectOf(spec.accountId, spec.sessionId);
      return manager.ruleHolds(spec.accountId, projectId, toolName, opts.rules(spec.accountId, projectId, spec.sessionId));
    } catch (err) {
      return opts.log?.(`MCP rules not checked: ${String(err?.message ?? err).slice(0, 200)}`), !1;
    }
  };
}

export { mcpRuleCheck, createMcpService, mcpRunnerOption };
