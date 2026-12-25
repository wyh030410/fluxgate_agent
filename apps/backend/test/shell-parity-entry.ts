// Test-only bundle entry for shell-parity.test.mjs.
export { engineOwnedWritable } from "../src/workbench/read-boundary.js";
export { assessToolCall, preToolUseDecision } from "../src/workbench/guards.js";
export { hookShell, hostHookCallbacks } from "../src/workbench/runners/host-hooks.js";
export { buildPromptAppend } from "../src/workbench/prompt-additions.js";
export { WorktreeService } from "../src/workbench/worktree/service.js";
export { WORKTREE_NOTICES } from "../src/workbench/contracts/events.js";
export { WORKBENCH_SETTINGS } from "../src/workbench/contracts/settings.js";
