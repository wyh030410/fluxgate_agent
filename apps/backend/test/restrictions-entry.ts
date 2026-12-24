// @ts-nocheck
// Test-only bundle entry for restrictions.test.mjs.
export { EngineRestrictions } from "../src/workbench/approvals/restrictions";
export { LocalClaudeRunner } from "../src/workbench/runners/local-claude";
export { WslClaudeRunner } from "../src/workbench/wsl/claude-runner";
export { decideSubagentPermission } from "../src/workbench/deep-review/subagents";
export { FolderSetupService, restrictionsOnly } from "../src/workbench/folder-setup/service";
export { RemoteSshSession, assertHelperAppliesRules } from "../src/workbench/ssh/remote/remote-runner";
