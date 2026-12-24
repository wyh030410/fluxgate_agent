// Test-only bundle entry: background tasks, Ultracode and the state that keeps the computer awake.
export { LocalClaudeRunner, LocalClaudeSession } from "../src/workbench/runners/local-claude.js";
export { ActivityTracker, KeepAwakeMonitor } from "../src/workbench/settings-behaviors/activity.js";
export { SchedulerService } from "../src/workbench/scheduler/service.js";
export { parseCommand } from "../src/workbench/contracts/commands.js";
