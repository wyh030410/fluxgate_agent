// Recovered mechanically from the shipped esbuild artifact.
// The backend bundle kept only knownFolderScript/IDS; resolveWindowsKnownFolder and
// queryKnownFolder survived in the Electron main bundle (which inlines this module).
// @ts-nocheck
import { execFile } from "node:child_process";
import path from "node:path";
import { WorkbenchError } from "./errors";

var IDS = {
  programData: "62AB5D82-FDC1-4DC3-A9DD-070D1D495D97",
  localAppData: "F1B32785-6FBA-4FCF-9D55-7B8E7F157091"
};
function knownFolderScript(folder) {
  return `$ErrorActionPreference='Stop'; [Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false); Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class FluxgateKnownFolder { [DllImport("shell32.dll")] public static extern int SHGetKnownFolderPath(ref Guid id, uint flags, IntPtr token, out IntPtr result); }'; $id=[Guid]'${IDS[folder]}'; $ptr=[IntPtr]::Zero; try { $hr=[FluxgateKnownFolder]::SHGetKnownFolderPath([ref]$id,0,[IntPtr]::Zero,[ref]$ptr); if($hr -ne 0){throw 'Known folder unavailable'}; [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringUni($ptr)) } finally { if($ptr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::FreeCoTaskMem($ptr)} }`;
}
function queryKnownFolder(script) {
  const systemRoot = process.env.SystemRoot ?? "C:\\Windows";
  const root = /^[A-Za-z]:\\[^<>:"|?*\x00-\x1f]+$/.test(systemRoot) ? systemRoot : "C:\\Windows";
  return new Promise((resolve4, reject) => {
    execFile(
      path.win32.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
      ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", script],
      {
        env: { SystemRoot: root, TEMP: process.env.TEMP, TMP: process.env.TMP },
        windowsHide: true,
        timeout: 1e4,
        maxBuffer: 64 * 1024,
        encoding: "utf8"
      },
      (error, stdout) => error ? reject(error) : resolve4(stdout)
    );
  });
}
async function resolveWindowsKnownFolder(folder, options = {}) {
  try {
    if ((options.platform ?? process.platform) !== "win32") throw new Error("Windows required");
    const result = (await (options.query ?? queryKnownFolder)(knownFolderScript(folder))).trim();
    if (!/^[A-Za-z]:[\\/]/.test(result) || /[\x00-\x1f<>"|?*]/.test(result) || result.slice(2).includes(":") || result.split(/[\\/]/).slice(1).some((segment) => segment === ".." || /[. ]$/.test(segment))) throw new Error("Invalid known folder");
    return path.win32.normalize(result);
  } catch (cause) {
    throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Windows known folder could not be resolved", { hint: "known_folder_unavailable", cause });
  }
}

export { IDS, knownFolderScript, queryKnownFolder, resolveWindowsKnownFolder };
