// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { knownFolderScript } from "../known-folders";

import { execFileSync as execFileSync2 } from "node:child_process";
import path47 from "node:path";

// Nothing in this module runs at import time: the PowerShell Known Folder query happens on
// first use only, and any failure (timeout, missing powershell.exe, bad output) falls back
// to %ProgramData% and then C:\ProgramData instead of throwing. The desktop normally passes
// FLUXGATE_WORKBENCH_MACHINE_POLICY_PATH, so the backend rarely needs this at all.
const DEFAULT_PROGRAM_DATA = "C:\\ProgramData";

function resolveWindowsKnownFolder(options4 = {}) {
  let systemRoot3 = options4.systemRoot ?? process.env.SystemRoot ?? "C:\\Windows";
  return (options4.exec ?? ((file4, args, opts) => execFileSync2(file4, args, { ...opts, env: opts.env })))(path47.win32.join(systemRoot3, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"), [
    "-NoLogo",
    "-NoProfile",
    "-NonInteractive",
    "-Command",
    knownFolderScript("programData")
  ], {
    encoding: "utf8",
    shell: !1,
    windowsHide: !0,
    timeout: 1e4,
    maxBuffer: 8192,
    // Add-Type compiles into the temp folder; nothing else is inherited.
    env: Object.fromEntries(Object.entries({ SystemRoot: systemRoot3, TEMP: process.env.TEMP, TMP: process.env.TMP }).filter(([, v10]) => v10 !== void 0)),
    stdio: ["ignore", "pipe", "pipe"]
  }).trim();
}
function isValidKnownFolder(folder) {
  return typeof folder === "string" && /^[A-Za-z]:[\\/]/.test(folder) && !/[\x00-\x1f]/.test(folder);
}
function fallbackProgramData(env = process.env) {
  let fromEnv = env.ProgramData ?? env.PROGRAMDATA;
  return isValidKnownFolder(fromEnv) ? fromEnv : DEFAULT_PROGRAM_DATA;
}
function safeWindowsKnownFolder(options4 = {}) {
  try {
    let folder = resolveWindowsKnownFolder(options4);
    if (isValidKnownFolder(folder)) return folder;
  } catch {
    // Timeout (ETIMEDOUT), missing PowerShell, non-zero exit: use the fallback below.
  }
  return fallbackProgramData(options4.env);
}
function windowsKnownFolder() {
  return commonApplicationData ??= safeWindowsKnownFolder();
}
function resetWindowsKnownFolderCache() {
  commonApplicationData = void 0;
}
function machinePolicyPath(platform2 = process.platform, resolve10 = windowsKnownFolder) {
  if (platform2 !== "win32") return "/etc/fluxgate/workbench-policy.json";
  let folder;
  try {
    folder = resolve10();
  } catch {
    folder = void 0;
  }
  if (!isValidKnownFolder(folder)) folder = fallbackProgramData();
  return path47.win32.join(folder, "Fluxgate", "workbench-policy.json");
}
let commonApplicationData;

export { commonApplicationData, fallbackProgramData, machinePolicyPath, resetWindowsKnownFolderCache, resolveWindowsKnownFolder, safeWindowsKnownFolder, windowsKnownFolder };
