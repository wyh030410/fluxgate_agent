// Test-only bundle entry: real desktop auth (integration/fluxgate.ts) + the production workbench key
// wiring (createFluxgateWorkbenchKeyManager) + WorkbenchAuthManager, in one module graph.
export * from "../src/integration/fluxgate.js";
export { createFluxgateWorkbenchKeyManager } from "../src/integration/fluxgate-workbench-key.js";
export { WorkbenchAuthManager } from "../src/workbench/auth.js";
