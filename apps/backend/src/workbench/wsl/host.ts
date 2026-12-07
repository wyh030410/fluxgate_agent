// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { killProcessTree2 } from "../runners/process-tree";
import { decodeWslOutput, detectWslDistros } from "./detect";

import { spawn as spawn6 } from "node:child_process";
import path43 from "node:path";
function isValidDistroName(name40) {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name40);
}
function defaultWslExecutable(env2 = process.env) {
  let root2 = env2.SystemRoot ?? env2.SYSTEMROOT ?? "C:\\Windows";
  return { file: path43.win32.join(root2, "System32", "wsl.exe") };
}
function normalizeWslExecutable(e10) {
  let exe2 = typeof e10 == "string" ? { file: e10 } : e10 ?? defaultWslExecutable();
  if (/\.(cmd|bat)$/i.test(exe2.file))
    throw new WorkbenchError("INTERNAL", "the WSL executable must be a program, not a .cmd / .bat script", { hint: "wsl_executable_script", detail: exe2.file });
  return { file: exe2.file, prefixArgs: [...exe2.prefixArgs ?? []] };
}
function windowsSideEnv(base7, extra = {}) {
  let env2 = {};
  for (let [k2, v10] of Object.entries(base7))
    v10 !== void 0 && WINDOWS_ENV_KEEP.has(k2.toLowerCase()) && (env2[k2] = v10);
  for (let [k2, v10] of Object.entries(extra)) {
    for (let existing of Object.keys(env2)) existing.toLowerCase() === k2.toLowerCase() && delete env2[existing];
    env2[k2] = v10;
  }
  return env2;
}
let WINDOWS_ENV_KEEP, WslHost;



    WINDOWS_ENV_KEEP = /* @__PURE__ */ new Set([
      "systemroot",
      "windir",
      "systemdrive",
      "comspec",
      "pathext",
      "path",
      "temp",
      "tmp",
      "userprofile",
      "homedrive",
      "homepath",
      "appdata",
      "localappdata",
      "programdata",
      "allusersprofile",
      "public",
      "programfiles",
      "programfiles(x86)",
      "programw6432",
      "commonprogramfiles",
      "commonprogramfiles(x86)",
      "commonprogramw6432",
      "username",
      "userdomain",
      "computername",
      "os",
      "processor_architecture",
      "number_of_processors"
    ]);
    WslHost = class {
      exe;
      opts;
      constructor(opts = {}) {
        this.opts = opts, this.exe = normalizeWslExecutable(opts.executable);
      }
      /** Full argument list after the executable. */
      argv(distro, argv2, cwd) {
        if (!isValidDistroName(distro)) throw new WorkbenchError("INTERNAL", "invalid WSL distribution name", { hint: "wsl_distro_name" });
        if (argv2.length === 0) throw new WorkbenchError("INTERNAL", "nothing to execute");
        return [...this.exe.prefixArgs ?? [], "-d", distro, ...cwd ? ["--cd", cwd] : [], "--exec", ...argv2];
      }
      childEnv(extra = {}) {
        return windowsSideEnv(this.opts.baseEnv ?? process.env, extra);
      }
      /** ExecFileFn for detect.ts (`wsl.exe --list --verbose`), bound to the configured executable. */
      detectExec = (_file2, args, o) => new Promise((resolve10, reject3) => {
        let child = spawn6(this.exe.file, [...this.exe.prefixArgs ?? [], ...args], { env: this.childEnv(), windowsHide: !0, shell: !1, stdio: ["ignore", "pipe", "pipe"] }), out2 = [], err = [], timer = setTimeout(() => {
          child.kill();
        }, o.timeout);
        child.stdout.on("data", (d) => out2.push(d)), child.stderr.on("data", (d) => err.push(d)), child.on("error", (e10) => {
          clearTimeout(timer), reject3(e10);
        }), child.on("close", (code) => {
          if (clearTimeout(timer), code !== 0) {
            reject3(Object.assign(new Error(`wsl exited ${code}`), { code }));
            return;
          }
          resolve10({ stdout: Buffer.concat(out2), stderr: Buffer.concat(err) });
        });
      });
      listDistros() {
        return detectWslDistros(this.detectExec);
      }
      /** Start a long-lived program in the distro (the engine). Caller owns the child. */
      spawn(distro, argv2, o = {}) {
        return spawn6(this.exe.file, this.argv(distro, argv2, o.cwd), {
          env: this.childEnv(o.env),
          cwd: o.windowsCwd,
          windowsHide: !0,
          shell: !1,
          stdio: o.stdio ?? ["pipe", "pipe", "pipe"]
        });
      }
      /** Run one program to completion. A program that ran and failed resolves with its exit code. */
      exec(distro, argv2, o = {}) {
        return new Promise((resolve10) => {
          let child = this.spawn(distro, argv2, { cwd: o.cwd, env: o.env }), out2 = [], err = [], timedOut = !1, limit = o.timeoutMs ?? 10 * 6e4, timer = setTimeout(() => {
            timedOut = !0, child.pid && (this.opts.killTree ?? killProcessTree2)(child.pid);
          }, limit);
          child.stdout.on("data", (d) => out2.push(d)), child.stderr.on("data", (d) => err.push(d)), child.stdin.on("error", () => {
          });
          let finish = (exitCode, spawnError) => {
            clearTimeout(timer);
            let stdoutBuf = Buffer.concat(out2), stderr = `${decodeWslOutput(Buffer.concat(err))}${spawnError ? `
${spawnError.message}` : ""}`;
            resolve10({ stdout: stdoutBuf.toString("utf8"), stdoutBuf, stderr, exitCode: timedOut ? null : exitCode, timedOut });
          };
          child.on("error", (e10) => finish(null, e10)), child.on("close", (code) => finish(code)), child.stdin.end(o.stdin ?? "");
        });
      }
      /**
       * `exec` of the SSH transport, inside the distro: `/bin/sh -s` runs as is, any other command line
       * (our fixed upload receivers) runs as `/bin/sh -c <command>`. Used by the SSH preflight and the
       * pinned engine installer, which only call exec().
       */
      transport(distro) {
        return {
          exec: (command, opts = {}) => this.exec(distro, command === "/bin/sh -s" ? ["/bin/sh", "-s"] : ["/bin/sh", "-c", command], { stdin: opts.stdin, timeoutMs: opts.timeoutMs })
        };
      }
    };

export { WINDOWS_ENV_KEEP, WslHost, defaultWslExecutable, isValidDistroName, normalizeWslExecutable, windowsSideEnv };
