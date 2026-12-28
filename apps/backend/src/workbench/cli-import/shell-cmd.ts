// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STRIP_ENV_PATTERNS, childProcessEnv } from "../env";

import { spawn as spawn14 } from "node:child_process";
import fs69 from "node:fs";
import path85 from "node:path";
function isBlockedCommand(cmd, platform2 = process.platform) {
  return (platform2 === "win32" ? BLOCKED_CMD_PATTERNS : BLOCKED_POSIX_CMD_PATTERNS).some((p) => p.test(cmd));
}
function buildShellEnv(cwd) {
  let env2 = {};
  for (let [key, value] of Object.entries(process.env))
    value !== void 0 && (STRIP_ENV_PATTERNS.some((p) => p.test(key)) || (env2[key] = value));
  return env2.PWD = cwd, env2;
}
function systemRoot2() {
  let env2 = process.env.SystemRoot ?? process.env.SYSTEMROOT ?? "";
  return /^[A-Za-z]:\\[^\0]*$/.test(env2) ? env2 : "C:\\Windows";
}
function system32Tool(...parts) {
  if (process.platform !== "win32") return parts[parts.length - 1];
  let full = path85.join(systemRoot2(), "System32", ...parts);
  return fs69.existsSync(full) ? full : parts[parts.length - 1];
}
function powershellPath() {
  return system32Tool("WindowsPowerShell", "v1.0", "powershell.exe");
}
function taskkillPath() {
  return system32Tool("taskkill.exe");
}
function powershellArgs2(command) {
  return ["-NoProfile", "-NonInteractive", "-Command", command];
}
/** The user's own shell; one that takes no `-lc`, like tcsh, is replaced by zsh or sh. */
function posixShell(env2 = process.env, exists2 = fs69.existsSync) {
  let own = env2.SHELL;
  return own && /^\/(?:.*\/)?(?:zsh|bash|sh|dash|ksh|fish)$/.test(own) && exists2(own) ? own : exists2("/bin/zsh") ? "/bin/zsh" : "/bin/sh";
}
/** The program and arguments of a `!` command. Off Windows it gets a process group, so that the time limit ends all of it. */
function shellLaunch(command, platform2 = process.platform, env2 = process.env, exists2) {
  if (platform2 === "win32") return { name: "PowerShell", file: powershellPath(), args: powershellArgs2(command), detached: !1 };
  let file4 = posixShell(env2, exists2);
  return { name: file4, file: file4, args: ["-lc", command], detached: !0 };
}
function killTree(pid) {
  if (process.platform !== "win32") {
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
    }
    return;
  }
  try {
    let p = spawn14(taskkillPath(), ["/T", "/F", "/PID", String(pid)], {
      stdio: "ignore",
      detached: !1,
      windowsHide: !0,
      // S-06: explicit, scrubbed environment (no host secrets / engine credentials).
      env: childProcessEnv()
    });
    p.on("error", () => {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
      }
    }), p.unref();
  } catch {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
    }
  }
}
let SHELL_CMD_TIMEOUT_MS, SHELL_CMD_MAX_OUTPUT, BLOCKED_CMD_PATTERNS, BLOCKED_POSIX_CMD_PATTERNS, ShellCmdRunner;

    SHELL_CMD_TIMEOUT_MS = 3e4, SHELL_CMD_MAX_OUTPUT = 1e5, BLOCKED_CMD_PATTERNS = [
      // Block reading process environment via WMI or Get-Process
      /\bGet-Process\b.*-IncludeUserName/i,
      /\b(gwmi|Get-WmiObject|Get-CimInstance)\b.*Win32_Process/i,
      // Block reading the Node.js parent process environment
      /\[System\.Environment\]::GetEnvironmentVariables\(\)/i
    ];
    // The same for a POSIX shell: `ps e`, `ps -E` and /proc show the environment of other processes.
    BLOCKED_POSIX_CMD_PATTERNS = [
      /(?:^|[|;&(\n])\s*(?:\/bin\/)?ps\s+[a-z]*e[a-z]*(?:\s|$)/,
      /(?:^|[|;&(\n])\s*(?:\/bin\/)?ps\s(?:[^|;&\n]*\s)?-[A-Za-z]*E/,
      /\/proc\/[^\s/]+\/environ\b/
    ];
    ShellCmdRunner = class {
      constructor(timeoutMs = SHELL_CMD_TIMEOUT_MS, maxOutput = SHELL_CMD_MAX_OUTPUT) {
        this.timeoutMs = timeoutMs;
        this.maxOutput = maxOutput;
      }
      timeoutMs;
      maxOutput;
      /**
       * Execute `!<command>` in cwd. Never throws; errors are encoded in the result.
       * @param command - The raw command string (without the leading `!`).
       * @param cwd - Absolute path of the session working directory.
       */
      async run(command, cwd) {
        if (isBlockedCommand(command))
          return {
            output: "[blocked] This command pattern is not permitted in the workbench shell.",
            exitCode: null,
            timedOut: !1,
            durationMs: 0,
            cwd
          };
        let env2 = buildShellEnv(cwd), start = Date.now(), launch = shellLaunch(command);
        return new Promise((resolve10) => {
          let stdout = "", stderr = "", totalBytes = 0, truncated = !1, timedOut = !1, child = spawn14(
            launch.file,
            launch.args,
            {
              cwd,
              env: env2,
              detached: launch.detached,
              stdio: ["ignore", "pipe", "pipe"],
              windowsHide: !0
            }
          ), timer = setTimeout(() => {
            timedOut = !0, child.pid !== void 0 && killTree(child.pid);
            // A process that left the group could hold the pipes open for ever.
            launch.detached && (child.stdout?.destroy(), child.stderr?.destroy());
          }, this.timeoutMs), handleData = (chunk2, dest) => {
            if (truncated) return;
            let str16 = typeof chunk2 == "string" ? chunk2 : chunk2.toString("utf8"), remaining = this.maxOutput - totalBytes;
            if (str16.length >= remaining) {
              let slice2 = str16.slice(0, remaining);
              dest === "out" ? stdout += slice2 : stderr += slice2, totalBytes += slice2.length, truncated = !0;
            } else
              dest === "out" ? stdout += str16 : stderr += str16, totalBytes += str16.length;
          };
          child.stdout?.on("data", (chunk2) => handleData(chunk2, "out")), child.stderr?.on("data", (chunk2) => handleData(chunk2, "err")), child.on("close", (code) => {
            clearTimeout(timer);
            let durationMs = Date.now() - start, output = "";
            stdout && (output += stdout), stderr && (output && (output += `
`), output += stderr), truncated && (output += `
[output truncated at ${this.maxOutput} bytes]`), resolve10({ output, exitCode: timedOut ? null : code, timedOut, durationMs, cwd });
          }), child.on("error", (err) => {
            clearTimeout(timer), resolve10({
              output: `[error] Failed to start ${launch.name}: ${err.message}`,
              exitCode: null,
              timedOut: !1,
              durationMs: Date.now() - start,
              cwd
            });
          });
        });
      }
    };

export { BLOCKED_CMD_PATTERNS, BLOCKED_POSIX_CMD_PATTERNS, SHELL_CMD_MAX_OUTPUT, SHELL_CMD_TIMEOUT_MS, ShellCmdRunner, buildShellEnv, isBlockedCommand, killTree, posixShell, powershellArgs2, powershellPath, shellLaunch, system32Tool, systemRoot2, taskkillPath };
