// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs55 from "node:fs";
import path71 from "node:path";
function powershellArgs(loadProfile = !0) {
  return ["-NoLogo", ...loadProfile ? [] : ["-NoProfile"], "-NoExit", "-Command", POWERSHELL_UTF8_INIT];
}
function cmdArgs() {
  return ["/K", "chcp 65001>nul"];
}
function envValue2(env2, name40) {
  let key = Object.keys(env2).find((k2) => k2.toUpperCase() === name40);
  return key ? env2[key] : void 0;
}
function resolveDefaultShell(opts = {}) {
  let platform2 = opts.platform ?? process.platform, env2 = opts.env ?? process.env, exists2 = opts.exists ?? ((f) => {
    try {
      return fs55.statSync(f).isFile();
    } catch {
      return !1;
    }
  });
  if (platform2 === "win32") {
    let root2 = envValue2(env2, "SYSTEMROOT") || envValue2(env2, "WINDIR") || "C:\\Windows", powershell = path71.win32.join(root2, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
    if (exists2(powershell)) return { file: powershell, args: powershellArgs(opts.loadProfile !== !1), kind: "powershell" };
    let comspec = envValue2(env2, "COMSPEC");
    return { file: comspec && exists2(comspec) ? comspec : path71.win32.join(root2, "System32", "cmd.exe"), args: cmdArgs(), kind: "cmd" };
  }
  let shell3 = envValue2(env2, "SHELL");
  if (shell3 && exists2(shell3)) {
    let base7 = path71.posix.basename(shell3);
    return { file: shell3, args: base7 === "zsh" || base7 === "bash" ? ["-l"] : [], kind: "posix" };
  }
  return { file: "/bin/sh", args: [], kind: "posix" };
}
let POWERSHELL_UTF8_INIT;

    POWERSHELL_UTF8_INIT = "[Console]::InputEncoding=[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false);$OutputEncoding=[Console]::OutputEncoding";

export { POWERSHELL_UTF8_INIT, cmdArgs, envValue2, powershellArgs, resolveDefaultShell };
