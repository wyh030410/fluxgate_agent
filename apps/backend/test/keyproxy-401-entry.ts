// Test-only bundle entry for the key proxy's upstream-401 handling (QA r3 D7).
export { createKeyProxy, withShouldRetry, AUTH_REFRESH_WINDOW_MS } from "../src/workbench/keyproxy/proxy.js";
export { FluxgateWorkbenchKeyManager } from "../src/integration/fluxgate-workbench-key.js";
export { mapEngineError } from "../src/workbench/runners/error-map.js";
export { decodeForClassification, withIdentityEncoding } from "../src/workbench/keyproxy/proxy.js";
