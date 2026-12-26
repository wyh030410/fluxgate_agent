// Test-only bundle entry: documents beside the conversation.
export { SessionService } from "../src/workbench/service";
export { SqliteWorkbenchStore } from "../src/workbench/store";
export { initWorkbenchSchema } from "../src/db/sqlite-schema";
export { LocalClaudeRunner } from "../src/workbench/runners/local-claude";
export { wrapRunner } from "../src/workbench/settings-behaviors/runner";
export { documentName } from "../src/workbench/files/documents";
export { PartialWrite } from "../src/workbench/runners/partial-write";
export * from "../src/workbench/files/mcp";
export { filesRoutes, createSessionFileResolver } from "../src/routes/workbench/files";
