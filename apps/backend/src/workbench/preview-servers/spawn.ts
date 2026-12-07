// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../../utils/provider-lock";
import { WorkbenchError } from "../errors";

import fs49 from "node:fs";
import path64 from "node:path";
function envGet2(env2, key, win) {
  if (!win) return env2[key];
  let hit = Object.keys(env2).find((k2) => k2.toUpperCase() === key.toUpperCase());
  return hit === void 0 ? void 0 : env2[hit];
}
function isFile(p) {
  try {
    return fs49.statSync(p).isFile();
  } catch {
    return !1;
  }
}
function resolveExecutable(command, opts) {
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path64.win32 : path64.posix, exts = win ? (envGet2(opts.env, "PATHEXT", !0) || DEFAULT_PATHEXT).split(";").filter(Boolean).map((e10) => e10.toLowerCase()) : [""], hasExt = win && exts.includes(P2.extname(command).toLowerCase()), candidates = (base7) => win ? hasExt ? [base7] : exts.map((e10) => base7 + e10) : [base7];
  if ((win ? /[\\/]/.test(command) : command.includes("/")) || P2.isAbsolute(command)) {
    let base7 = P2.resolve(opts.cwd, command);
    return candidates(base7).find(isFile) ?? null;
  }
  let dirs = (envGet2(opts.env, "PATH", win) ?? "").split(win ? ";" : ":").filter(Boolean);
  for (let dir of dirs) {
    let clean3 = dir.replace(/^"|"$/g, "");
    for (let c10 of candidates(P2.join(clean3, command))) if (isFile(c10)) return c10;
  }
  return null;
}
function escapeCmdArgument(arg, batch) {
  let s = arg;
  return s = s.replace(/(\\*)"/g, '$1$1\\"'), s = s.replace(/(\\*)$/, "$1$1"), s = `"${s}"`, s = s.replace(CMD_META, "^$1"), batch && (s = s.replace(CMD_META, "^$1")), s;
}
function escapeCmdCommand(file4) {
  return file4.replace(CMD_META, "^$1");
}
function spawnPlanFor(resolved, args, opts) {
  if ((opts.platform ?? process.platform) === "win32" && /\.(cmd|bat)$/i.test(resolved)) {
    let comspec = envGet2(opts.env, "ComSpec", !0), cmd = comspec && /cmd\.exe$/i.test(comspec) && isFile(comspec) ? comspec : path64.join(envGet2(opts.env, "SystemRoot", !0) ?? "C:\\Windows", "System32", "cmd.exe"), line = [escapeCmdCommand(resolved), ...args.map((a) => escapeCmdArgument(a, !0))].join(" ");
    return { file: cmd, args: ["/d", "/s", "/c", `"${line}"`], windowsVerbatimArguments: !0, extraEnv: {}, via: "cmd-shim" };
  }
  return { file: resolved, args: [...args], windowsVerbatimArguments: !1, extraEnv: {}, via: "direct" };
}
function resolveNodeRuntime(opts) {
  let electron = isPackagedRelease() || (opts.electron ?? !!process.versions.electron);
  if (!opts.preferBuiltin || electron) {
    let onPath = resolveExecutable("node", opts);
    if (onPath && !/\.(cmd|bat)$/i.test(onPath)) return { file: onPath, extraEnv: {}, source: "path" };
  }
  if (electron) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Node.js is required on PATH to run this preview program", { hint: "preview_node_unavailable" });
  return { file: process.execPath, extraEnv: {}, source: "builtin" };
}
function isHostEnvKey(key) {
  let k2 = key.toUpperCase();
  return HOST_ENV_EXACT.has(k2) || HOST_ENV_PREFIXES.some((p) => k2.startsWith(p));
}
function buildServerEnv(base7, launchEnv, port3, opts = {}) {
  let win = (opts.platform ?? process.platform) === "win32", out2 = {};
  for (let [k2, v10] of Object.entries(base7))
    v10 === void 0 || isHostEnvKey(k2) || (out2[k2] = v10);
  let set3 = (key, value) => {
    if (win) for (let k2 of Object.keys(out2)) k2.toUpperCase() === key.toUpperCase() && delete out2[k2];
    out2[key] = value;
  };
  for (let [k2, v10] of Object.entries(launchEnv)) set3(k2, v10);
  for (let [k2, v10] of Object.entries(opts.extra ?? {})) set3(k2, v10);
  return set3("PORT", String(port3)), out2;
}
let DEFAULT_PATHEXT, CMD_META, HOST_ENV_EXACT, HOST_ENV_PREFIXES;


    DEFAULT_PATHEXT = ".COM;.EXE;.BAT;.CMD";
    CMD_META = /([()\][%!^"`<>&|;, *?])/g;
    HOST_ENV_EXACT = /* @__PURE__ */ new Set([
      "PORT",
      "SQLITE_PATH",
      "WORKSPACE_PATH",
      "FRONTEND_DIST",
      "FFMPEG_BIN",
      "FFPROBE_BIN",
      "CLAUDECODE",
      "CLAUDE_CONFIG_DIR",
      // Electron internals of the host process (a user's own Electron app must not run as Node).
      "ELECTRON_RUN_AS_NODE",
      "ELECTRON_NO_ATTACH_CONSOLE",
      "ELECTRON_NO_ASAR"
    ]), HOST_ENV_PREFIXES = ["FLUXGATE_", "HUOBAO_", "CLAUDE_CODE_", "CLAUDE_AGENT_SDK_"];

export { CMD_META, DEFAULT_PATHEXT, HOST_ENV_EXACT, HOST_ENV_PREFIXES, buildServerEnv, envGet2, escapeCmdArgument, escapeCmdCommand, isFile, isHostEnvKey, resolveExecutable, resolveNodeRuntime, spawnPlanFor };
