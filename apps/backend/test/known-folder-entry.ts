// Test-only bundle entry for the machine-policy Known Folder resolution.
export { fallbackProgramData, machinePolicyPath, resetWindowsKnownFolderCache, resolveWindowsKnownFolder, safeWindowsKnownFolder, windowsKnownFolder } from "../src/workbench/policies/known-folder.js";
export { createManagedPolicyProvider, createPolicyDiagnosticsFn } from "../src/workbench/policies/provider.js";
export { defaultMachinePolicyPath } from "../src/workbench/policies/reader.js";
