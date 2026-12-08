// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SECRET_ENV_KEYS, STRIP_ENV_PATTERNS, fixedEngineEnv, stripEngineEnv } from "../env";

import path70 from "node:path";
function bundledGitPathDirs(gitExe) {
  let exe2 = gitExe?.trim();
  return !exe2 || !path70.win32.isAbsolute(exe2) || !/^git\.exe$/i.test(path70.win32.basename(exe2)) ? [] : [path70.win32.dirname(exe2)];
}
function prependPath(env2, dirs, platform2) {
  let clean3 = dirs.map((d) => d.trim()).filter(Boolean);
  if (clean3.length === 0) return;
  let win = platform2 === "win32", key = win ? Object.keys(env2).find((k2) => k2.toUpperCase() === "PATH") ?? "Path" : "PATH", sep4 = win ? ";" : ":", norm3 = (p) => win ? p.replace(/[\\/]+$/, "").toLowerCase() : p.replace(/\/+$/, ""), wanted = new Set(clean3.map(norm3)), rest2 = (env2[key] ?? "").split(sep4).filter((p) => p && !wanted.has(norm3(p)));
  env2[key] = [...clean3, ...rest2].join(sep4);
}
function buildTerminalEnv(opts = {}) {
  let platform2 = opts.platform ?? process.platform, { env: env2 } = stripEngineEnv(opts.base ?? process.env);
  if (opts.extra)
    for (let [key, value] of Object.entries(opts.extra))
      STRIP_ENV_PATTERNS.some((re6) => re6.test(key)) || (env2[key] = value);
  return opts.pathPrepend && prependPath(env2, opts.pathPrepend, platform2), platform2 !== "win32" && (env2.TERM = "xterm-256color", env2.COLORTERM = "truecolor"), env2;
}
function engineOnlyVariables(authMode) {
  let out2 = [];
  if (authMode === "fluxgate")
    out2.push({ name: "ANTHROPIC_AUTH_TOKEN", reason: "engine_credential" }, { name: "ANTHROPIC_BASE_URL", reason: "engine_credential" });
  else if (authMode === "anthropic_key")
    out2.push({ name: "ANTHROPIC_API_KEY", reason: "engine_credential" });
  else if (authMode === null) {
    for (let name40 of SECRET_ENV_KEYS) out2.push({ name: name40, reason: "engine_credential" });
    out2.push({ name: "ANTHROPIC_BASE_URL", reason: "engine_credential" });
  }
  for (let name40 of Object.keys(fixedEngineEnv("/"))) out2.push({ name: name40, reason: "engine_setting" });
  return out2;
}
function removedVariables(base7 = process.env) {
  let names = /* @__PURE__ */ new Set();
  for (let [key, value] of Object.entries(base7))
    value !== void 0 && STRIP_ENV_PATTERNS.some((re6) => re6.test(key)) && names.add(key);
  return [...names].sort().map((name40) => ({ name: name40, reason: "removed" }));
}
function protectedVariables(authMode, base7 = process.env) {
  let seen = /* @__PURE__ */ new Set(), out2 = [];
  for (let v10 of [...engineOnlyVariables(authMode), ...removedVariables(base7)]) {
    let key = v10.name.toUpperCase();
    seen.has(key) || (seen.add(key), out2.push(v10));
  }
  return out2;
}

export { buildTerminalEnv, bundledGitPathDirs, engineOnlyVariables, prependPath, protectedVariables, removedVariables };
