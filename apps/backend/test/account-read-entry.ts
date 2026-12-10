// Test-only bundle entry for read paths that must be limited to the current account
// (Security follow-up items 7-9).
export { createLocalDataService } from "../src/workbench/local-data.js";
export { WorktreeService } from "../src/workbench/worktree/service.js";
export { WorktreeStore } from "../src/workbench/worktree/store.js";
export { eventRoutes, ACCOUNT_CHECK_MS } from "../src/routes/workbench/events.js";
export { WorkbenchAttachmentService } from "../src/workbench/attachments/service.js";
