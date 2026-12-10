// Test-only bundle entry for the signed-out -> signed-in conversation adoption (QA r3 D6).
export { AdoptionTargetChanged, adoptLocalConversations, adoptableTables, processFileTransfers, wireLoginAdoption, KEEP_LOCAL_TABLES } from "../src/workbench/credentials/login-adoption.js";
export { runAccountReadyHooks } from "../src/integration/login-hooks.js";
export { engineConfigDir } from "../src/workbench/auth.js";
