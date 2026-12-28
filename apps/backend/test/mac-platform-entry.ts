// Test-only bundle entry for mac-platform.test.mjs.
export { CliImportService } from "../src/workbench/cli-import/service.js";
export { ShellCmdRunner, isBlockedCommand, posixShell, shellLaunch } from "../src/workbench/cli-import/shell-cmd.js";
export { killProcessTree2, parsePosixProcesses } from "../src/workbench/runners/process-tree.js";
export { findWorkingGit, gitCommand } from "../src/workbench/worktree/git.js";
export { createWorkbenchDiagnostics } from "../src/workbench/diagnostics.js";
export { systemStatus } from "../src/workbench/computer-use/system.js";
