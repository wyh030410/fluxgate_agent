// Test-only bundle entry for account ownership of workbench work (pending owners, claims, superseded
// sessions): the real integration module, account resolution and adoption wiring in one bundle.
export * from "../src/integration/fluxgate.js";
export { db } from "../src/db/index.js";
export { claimablePendingIds, currentAccountId, localAccountId, pendingAccountId, pendingAccountIdFor } from "../src/workbench/account.js";
export { adoptLocalConversations, transferKind, wireLoginAdoption } from "../src/workbench/credentials/login-adoption.js";
export { runAccountReadyHooks } from "../src/integration/login-hooks.js";
export { engineConfigDir } from "../src/workbench/auth.js";
