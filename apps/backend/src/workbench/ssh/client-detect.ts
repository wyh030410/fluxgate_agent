// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sshChildEnv } from "./transport";

import { execFile as execFile9 } from "node:child_process";
import fs41 from "node:fs";
import path52 from "node:path";
function defaultRunVersion(env2) {
  return (file4) => new Promise((resolve10) => {
    execFile9(file4, ["-V"], { timeout: 5e3, windowsHide: !0, env: sshChildEnv(env2) }, (err, stdout, stderr) => {
      resolve10({ stdout: String(stdout ?? ""), stderr: String(stderr ?? ""), failed: !!err && !stderr });
    });
  });
}
function envGet(env2, name40) {
  let key = Object.keys(env2).find((k2) => k2.toLowerCase() === name40.toLowerCase());
  return key ? env2[key] : void 0;
}
function findOnPath(name40, opts) {
  let win = opts.platform === "win32", sep4 = win ? ";" : ":", dirs = (envGet(opts.env, "PATH") ?? "").split(sep4).map((d) => d.trim().replace(/^"(.*)"$/, "$1")).filter(Boolean), exts = win ? (envGet(opts.env, "PATHEXT") ?? ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean) : [""], join6 = win ? path52.win32.join : path52.posix.join;
  for (let dir of dirs)
    for (let ext of exts) {
      let file4 = join6(dir, name40.endsWith(ext.toLowerCase()) || !ext ? name40 : `${name40}${ext.toLowerCase()}`);
      if (opts.exists(file4)) return file4;
    }
  return null;
}
function parseSshVersion(text9) {
  let m = /OpenSSH_(for_Windows_)?(\d+)\.(\d+)/.exec(text9);
  return m ? { windowsBuild: !!m[1], version: [Number(m[2]), Number(m[3])] } : { windowsBuild: !1, version: null };
}
function atLeast(v10, min3) {
  return v10[0] > min3[0] || v10[0] === min3[0] && v10[1] >= min3[1];
}
async function detectOpenSshClient(opts = {}) {
  let platform2 = opts.platform ?? process.platform, env2 = opts.env ?? process.env, exists2 = opts.exists ?? ((f) => {
    try {
      return fs41.statSync(f).isFile();
    } catch {
      return !1;
    }
  }), runVersion = opts.runVersion ?? defaultRunVersion(env2), win = platform2 === "win32", minimum = win ? WINDOWS_MIN : POSIX_MIN, list = [{ path: findOnPath("ssh", { platform: platform2, env: env2, exists: exists2 }), source: "path" }];
  if (win) {
    let systemRoot3 = envGet(env2, "SystemRoot") ?? "C:\\Windows", programFiles = envGet(env2, "ProgramFiles") ?? "C:\\Program Files";
    list.push({ path: path52.win32.join(systemRoot3, "System32", "OpenSSH", "ssh.exe"), source: "system32" }), list.push({ path: path52.win32.join(programFiles, "OpenSSH", "ssh.exe"), source: "program_files" });
  }
  let candidates = [], seen = /* @__PURE__ */ new Set(), chosen = null;
  for (let item of list) {
    if (!item.path) {
      candidates.push({ path: "ssh", source: item.source, exists: !1, versionText: null, version: null, passed: !1, reason: "not_found" });
      continue;
    }
    let key = win ? item.path.toLowerCase() : item.path;
    if (seen.has(key)) continue;
    if (seen.add(key), !exists2(item.path)) {
      candidates.push({ path: item.path, source: item.source, exists: !1, versionText: null, version: null, passed: !1, reason: "not_found" });
      continue;
    }
    if (chosen) {
      candidates.push({ path: item.path, source: item.source, exists: !0, versionText: null, version: null, passed: !1, reason: "ok" });
      continue;
    }
    let r = await runVersion(item.path), text9 = `${r.stderr}
${r.stdout}`.trim(), parsed = parseSshVersion(text9), reason = "ok";
    r.failed && !parsed.version ? reason = "exec_failed" : parsed.version ? win && !parsed.windowsBuild ? reason = "not_windows_build" : atLeast(parsed.version, minimum) || (reason = "too_old") : reason = "unparsable";
    let cand = {
      path: item.path,
      source: item.source,
      exists: !0,
      versionText: text9.split(/\r?\n/)[0] ?? null,
      version: parsed.version,
      passed: reason === "ok",
      reason
    };
    candidates.push(cand), cand.passed && (chosen = cand);
  }
  let logLine = chosen ? `${win ? "Windows OpenSSH client" : "OpenSSH client"}: ${chosen.path} ${chosen.version.join(".")}` : win ? "no usable Windows OpenSSH client" : "no usable OpenSSH client";
  return { platform: platform2, minimum, candidates, chosen, logLine };
}
let WINDOWS_MIN, POSIX_MIN;

    WINDOWS_MIN = [9, 4], POSIX_MIN = [7, 6];

export { POSIX_MIN, WINDOWS_MIN, atLeast, defaultRunVersion, detectOpenSshClient, envGet, findOnPath, parseSshVersion };
