// Test-only bundle entry for who owns workbench rows: the integration, the account ids and the adoption
// wiring in one bundle.
export * from "./integration-entry.js";
export { claimablePendingIds, currentAccountId, localAccountId, pendingAccountIdFor } from "../src/workbench/account.js";
export { transferKind, wireLoginAdoption } from "../src/workbench/credentials/login-adoption.js";
export { clearSupersededOwner } from "../src/integration/personal-key.js";
