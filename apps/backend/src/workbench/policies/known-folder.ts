// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { knownFolderScript } from "../known-folders";

import { execFileSync as execFileSync2 } from "node:child_process";
import path47 from "node:path";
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
function windowsKnownFolder() {
  return commonApplicationData ??= resolveWindowsKnownFolder();
}
function machinePolicyPath(platform2 = process.platform, resolve10 = windowsKnownFolder) {
  if (platform2 !== "win32") return "/etc/fluxgate/workbench-policy.json";
  let folder = resolve10();
  if (!/^[A-Za-z]:[\\/]/.test(folder) || /[\x00-\x1f]/.test(folder)) throw new Error("Known Folder resolution failed");
  return path47.win32.join(folder, "Fluxgate", "workbench-policy.json");
}
let commonApplicationData;

export { commonApplicationData, machinePolicyPath, resolveWindowsKnownFolder, windowsKnownFolder };
