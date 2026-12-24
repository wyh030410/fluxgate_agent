// Test-only bundle entry: computer-use helper check, browser approvals, project pages and pull requests of the panes.
export { HELPER_SHA256, WindowsDesktopDriver, helperDigest } from "../src/workbench/computer-use/windows-driver.js";
export { FLUXGATE_SURFACE_TITLE_RE } from "../src/workbench/computer-use/apps.js";
export { createBrowserToolGate, sitePermissionPrompt } from "../src/workbench/browser/gate.js";
export { PreviewToolkit } from "../src/workbench/preview-servers/mcp-tools.js";
export { ProjectFiles, projectPathOf, resolveProjectFile } from "../src/workbench/preview-servers/project-files.js";
export { GhError, ProcessGhClient } from "../src/workbench/pull-requests/gh.js";
export { PrService } from "../src/workbench/pull-requests/service.js";
export { initPrSchema } from "../src/workbench/pull-requests/schema.js";
export { SessionPrs } from "../src/workbench/pull-requests/session-prs.js";
