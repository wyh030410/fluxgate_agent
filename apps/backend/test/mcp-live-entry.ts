// Test-only bundle entry: MCP servers in running sessions, their sign-in and their questions.
export { SessionService } from "../src/workbench/service";
export { SqliteWorkbenchStore } from "../src/workbench/store";
export { initWorkbenchSchema } from "../src/db/sqlite-schema";
export { LocalClaudeRunner } from "../src/workbench/runners/local-claude";
export { wrapRunner } from "../src/workbench/settings-behaviors/runner";
export { createMcpService, mcpRuleCheck, mcpRunnerOption } from "../src/workbench/extensions/mcp/index";
export { challengeParam } from "../src/workbench/extensions/mcp/oauth";
export { elicitationContent, elicitationInput } from "../src/workbench/runners/elicitation";
export { engineCommands } from "../src/workbench/runners/engine-commands";
export { childApprovalAction } from "../src/workbench/collab/child-approval";
export { createDomainCommandHandler } from "../src/workbench/integration-w4";
export { ApprovalRulesService } from "../src/workbench/approvals/rules";
