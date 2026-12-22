// Test-only bundle entry for how the key proxy reads the gateway's 401 / 403 answers.
export { createKeyProxy, decodeForClassification, withIdentityEncoding, withShouldRetry } from "../src/workbench/keyproxy/proxy.js";
export { mapEngineError } from "../src/workbench/runners/error-map.js";
export { buildAuthRecovery } from "../src/workbench/credentials/recovery.js";
