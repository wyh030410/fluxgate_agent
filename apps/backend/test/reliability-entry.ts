// Test-only bundle entry for the backend reliability helpers (no database import).
export { handleAppError, normalizeErrorStatus, errorHandler2 } from "../src/middleware/logger.js";
export { installSecurity, localGuard, securityOptionsFromEnv } from "../src/middleware/security.js";
export { installProcessGuards, onUnhandledRejection, runStartupStep } from "../src/utils/startup.js";
export { describeError, isDatabaseError, sanitizeErrorMessage, summarizeError } from "../src/utils/error-summary.js";
export { formatMeta, isSensitiveLogKey, logTaskWarn, redactSensitive, redactUrl, sanitizeValue } from "../src/utils/task-logger.js";
export { isSensitiveTextKey, redactFreeText, toSingleLine } from "../src/utils/redact-text.js";
export { parseLifecycleRequest, BACKEND_SHUTDOWN_BUDGET_MS } from "../src/workbench/lifecycle.js";
export { StudioServiceError } from "../src/integration/gateway-errors.js";
export { Hono } from "hono";
export { HTTPException } from "hono/http-exception";
