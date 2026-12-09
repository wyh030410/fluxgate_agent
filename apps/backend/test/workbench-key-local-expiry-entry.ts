// Test-only bundle entry: workbench key local-clock expiry -> resolver error -> chat / Settings card.
export { FluxgateWorkbenchKeyClient, FluxgateWorkbenchKeyManager } from "../src/integration/fluxgate-workbench-key.js";
export { WorkbenchAuthManager } from "../src/workbench/auth.js";
export { credentialResolverFromAuth } from "../src/workbench/keyproxy/engine-auth.js";
