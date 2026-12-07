// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path39 from "node:path";
function windowsToWsl(winPath) {
  if (!/^[A-Za-z]:[/\\]/.test(winPath) || /[\0]/.test(winPath)) return null;
  let m = path39.win32.normalize(winPath).match(/^([A-Za-z]):\\(.*)$/);
  if (!m) return null;
  let drive = m[1].toLowerCase(), rest2 = (m[2] ?? "").replace(/\\/g, "/"), out2 = rest2 ? `/mnt/${drive}/${rest2}` : `/mnt/${drive}`;
  return out2.split("/").includes("..") || !out2.startsWith(`/mnt/${drive}`) ? null : out2;
}
function wslToWindows(wslPath) {
  let m = wslPath.match(/^\/mnt\/([a-z])(?:\/(.*))?$/);
  if (!m || (m[2] ?? "").split("/").includes("..")) return null;
  let drive = m[1].toUpperCase(), rest2 = m[2] ? m[2].replace(/\//g, "\\") : "";
  return rest2 ? `${drive}:\\${rest2}` : `${drive}:\\`;
}
function windowsToWslInDistro(winPath, distroName) {
  let unc = winPath.match(/^[\\/]{2}(?:wsl\.localhost|wsl\$)[\\/]([^\\/]+)(?:[\\/](.*))?$/i);
  if (unc) {
    if (unc[1].toLowerCase() !== distroName.toLowerCase()) return null;
    let rest2 = (unc[2] ?? "").replace(/\\/g, "/").replace(/\/+$/, "");
    return rest2.split("/").some((seg) => seg === "..") || /[\0]/.test(rest2) ? null : path39.posix.normalize(`/${rest2}`);
  }
  return windowsToWsl(winPath);
}
function wslToWindowsInDistro(linuxPath, distroName) {
  if (!linuxPath.startsWith("/")) return null;
  let mnt2 = wslToWindows(linuxPath);
  return mnt2 || `\\\\wsl.localhost\\${distroName}${linuxPath.replace(/\//g, "\\")}`;
}

export { windowsToWsl, windowsToWslInDistro, wslToWindows, wslToWindowsInDistro };
