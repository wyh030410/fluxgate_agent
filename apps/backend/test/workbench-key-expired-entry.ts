// Test-only bundle entry for the workbench-key error mapping (410 WORKBENCH_KEY_EXPIRED vs session loss).
export { FluxgateWorkbenchKeyClient, FluxgateWorkbenchKeyManager, errorCodeFor, statusReasonFor } from "../src/integration/fluxgate-workbench-key.js";
export { buildAuthRecovery } from "../src/workbench/credentials/recovery.js";
export { WorkbenchAuthManager } from "../src/workbench/auth.js";
