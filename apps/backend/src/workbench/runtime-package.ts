// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../utils/provider-lock";
import { WorkbenchError } from "./errors";
import { resolveClaudeExecutable } from "./runners/process-tree";

import fs53 from "node:fs";
import path69 from "node:path";
function usableFile2(p, names, exists2) {
  let v10 = p?.trim();
  return !v10 || !path69.win32.isAbsolute(v10) || !/^[a-z]:[\\/]/i.test(v10) || !names.test(path69.win32.basename(v10)) ? null : exists2(v10) ? v10 : null;
}
function readPackagedRuntime(env2 = process.env, opts = {}) {
  let exists2 = opts.exists ?? ((f) => {
    try {
      return fs53.statSync(f).isFile();
    } catch {
      return !1;
    }
  }), raw2 = env2.FLUXGATE_WORKBENCH_RUNTIME_STATE, state2 = raw2 === "verified" || raw2 === "blocked" ? raw2 : "unchecked", problems = (env2.FLUXGATE_WORKBENCH_RUNTIME_PROBLEM ?? "").split(",").map((s) => s.trim()).filter((s) => /^[a-z-]+:[a-z_]+$/.test(s));
  state2 === "blocked" && problems.length === 0 && problems.push("manifest:unknown");
  let version4 = env2.FLUXGATE_WORKBENCH_ENGINE_VERSION?.trim(), gitBashPath = state2 === "verified" ? usableFile2(env2.FLUXGATE_WORKBENCH_GIT_BASH_PATH, /^(bash|sh)\.exe$/i, exists2) : null, gitExe = state2 === "verified" ? usableFile2(env2.FLUXGATE_WORKBENCH_GIT_EXE, /^git\.exe$/i, exists2) : null, shell3 = SHELLS.has(env2.FLUXGATE_WORKBENCH_SHELL ?? "") ? env2.FLUXGATE_WORKBENCH_SHELL : null;
  return { state: state2, problems, engineVersion: version4 && /^[0-9][0-9A-Za-z.+-]{0,40}$/.test(version4) ? version4 : null, gitBashPath, gitExe, shell: shell3 };
}
function guardedExecutableResolver(rt2, resolve10 = () => resolveClaudeExecutable(), opts = {}) {
  let statFile = opts.stat ?? ((f) => {
    try {
      let st2 = fs53.statSync(f);
      return { size: st2.size, mtimeMs: st2.mtimeMs, ino: Number(st2.ino) };
    } catch {
      return null;
    }
  }), seen = null;
  return () => {
    if (rt2.state === "blocked")
      throw new WorkbenchError("ENGINE_INTEGRITY_FAILED", "bundled engine failed its integrity check", { hint: "runtime_integrity", detail: rt2.problems.join(",") });
    let packaged = opts.packaged ?? isPackagedRelease();
    if (rt2.state === "unchecked" && packaged)
      throw new WorkbenchError("ENGINE_INTEGRITY_FAILED", "bundled engine was not verified at start-up", { hint: "runtime_unchecked", detail: "manifest:unchecked" });
    let exe2 = resolve10();
    if (rt2.state !== "verified") return exe2;
    let id = statFile(exe2.path);
    if (!id) throw new WorkbenchError("ENGINE_INTEGRITY_FAILED", "bundled engine cannot be read", { hint: "runtime_integrity", detail: "claude-code:unreadable" });
    if (!seen || seen.path !== exe2.path)
      return seen = { path: exe2.path, ...id }, exe2;
    if (seen.size !== id.size || seen.mtimeMs !== id.mtimeMs || seen.ino !== id.ino)
      throw new WorkbenchError("ENGINE_INTEGRITY_FAILED", "bundled engine changed after it was verified", { hint: "runtime_integrity", detail: "claude-code:changed_after_check" });
    return exe2;
  };
}
let SHELLS;



    SHELLS = /* @__PURE__ */ new Set(["bash:bundled", "bash:system", "bash:path", "powershell"]);

export { SHELLS, guardedExecutableResolver, readPackagedRuntime, usableFile2 };
