// Test-only bundle entry: what an engine that starts again must not lose.
export { SessionService } from "../src/workbench/service";
export { SqliteWorkbenchStore } from "../src/workbench/store";
export { initWorkbenchSchema } from "../src/db/sqlite-schema";
export { LocalClaudeRunner } from "../src/workbench/runners/local-claude";
export { wrapRunner } from "../src/workbench/settings-behaviors/runner";
export { createSideQuestionService } from "../src/workbench/side/index";
export { openGoal } from "../src/workbench/rewind";
