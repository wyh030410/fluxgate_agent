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
export { PAGE_TOOL_NAMES } from "../src/workbench/preview-servers/page-tools.js";
export { parseKey } from "../src/workbench/preview-servers/page-actions.js";
export { shownUrl } from "../src/workbench/preview-servers/page-network.js";
export { PREVIEW_AUTO_ALLOWED, PREVIEW_TOOL_NAMES } from "../src/workbench/preview-servers/mcp-tools.js";
export { classifyBrowserAction } from "../src/workbench/browser/site-policy.js";
export { createPreviewAutomationHost } from "../../desktop/src/workbench/preview-automation.js";
export { createParentPortBrowserHost } from "../src/workbench/preview-servers/browser-host.js";
export { fitEmulation, parseUserSize, readIcon, userHeight } from "../../desktop/src/workbench/browser-emulation.js";
export { detectSensitiveAction } from "../src/workbench/browser/sensitive.js";
