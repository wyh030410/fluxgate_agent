// Test-only bundle entry for the GitHub CLI client and the pull request service on top of it.
export { GhError, ProcessGhClient, classifyGhFailure } from "../src/workbench/pull-requests/gh.js";
export { PrService } from "../src/workbench/pull-requests/service.js";
export { initPrSchema } from "../src/workbench/pull-requests/schema.js";
export { prErrorResponse } from "../src/routes/workbench/pull-requests.js";
