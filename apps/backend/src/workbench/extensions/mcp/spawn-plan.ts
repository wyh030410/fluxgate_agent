// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs57 from "node:fs";
import path74 from "node:path";
function cmdUnsafeArgIndex(args) {
  return args.findIndex((a) => CMD_UNSAFE_ARG_RE.test(a));
}
function envGet3(env2, key) {
  let hit = Object.keys(env2).find((k2) => k2.toUpperCase() === key.toUpperCase());
  return hit ? env2[hit] : void 0;
}
function isFile2(p) {
  try {
    return fs57.statSync(p).isFile();
  } catch {
    return !1;
  }
}
function quoteWindowsArg(arg) {
  if (arg !== "" && !/[\s"]/.test(arg)) return arg;
  let out2 = '"', backslashes = 0;
  for (let ch2 of arg) {
    if (ch2 === "\\") {
      backslashes++;
      continue;
    }
    if (ch2 === '"') {
      out2 += "\\".repeat(backslashes * 2 + 1) + '"', backslashes = 0;
      continue;
    }
    out2 += "\\".repeat(backslashes) + ch2, backslashes = 0;
  }
  return `${out2}${"\\".repeat(backslashes * 2)}"`;
}
function quoteCmdArg(arg) {
  if (arg !== "" && !/[\s"&|<>^()!%,;=]/.test(arg)) return arg;
  let quoted = quoteWindowsArg(arg);
  return quoted.startsWith('"') ? quoted : `"${quoted}"`;
}
function resolveWindowsCommand(command, env2, cwd) {
  let exts = (envGet3(env2, "PATHEXT") || ".COM;.EXE;.BAT;.CMD").split(";").map((e10) => e10.trim().toLowerCase()).filter(Boolean), ext = path74.win32.extname(command).toLowerCase(), candidates = (p) => ext && exts.includes(ext) ? [p] : exts.map((e10) => p + e10);
  if (/[\\/]/.test(command) || path74.win32.isAbsolute(command)) {
    let full = path74.win32.resolve(cwd, command);
    return candidates(full).find(isFile2) ?? null;
  }
  let dirs = (envGet3(env2, "PATH") || "").split(";").map((d) => d.trim().replace(/^"(.*)"$/, "$1")).filter(Boolean);
  for (let dir of dirs) {
    let hit = candidates(path74.win32.join(dir, command)).find(isFile2);
    if (hit) return hit;
  }
  return null;
}
function planSpawn(command, args, env2, opts) {
  if (!command || /[\u0000\r\n]/.test(command)) return { ok: !1, reason: "invalid" };
  if ((opts.platform ?? process.platform) !== "win32") return { ok: !0, plan: { file: command, args: [...args], windowsVerbatimArguments: !1, resolved: null, viaCmd: !1 } };
  let resolved = resolveWindowsCommand(command, env2, opts.cwd);
  if (!resolved) return { ok: !1, reason: "not_found" };
  if (/^cmd(\.exe)?$/i.test(path74.win32.basename(resolved))) {
    let bad3 = cmdUnsafeArgIndex(args);
    if (bad3 >= 0) return { ok: !1, reason: "unsafe_cmd_args", index: bad3 };
    if (args.length >= 2 && /^\/c$/i.test(args[0])) {
      let inner = args[1];
      if (!CMD_BUILTINS.has(inner.toLowerCase()) && !resolveWindowsCommand(inner, env2, opts.cwd)) return { ok: !1, reason: "not_found" };
    }
  }
  let ext = path74.win32.extname(resolved).toLowerCase();
  if (ext === ".cmd" || ext === ".bat") {
    if (CMD_UNSAFE_PATH_RE.test(resolved)) return { ok: !1, reason: "unsafe_cmd_args", index: -1 };
    let bad3 = cmdUnsafeArgIndex(args);
    if (bad3 >= 0) return { ok: !1, reason: "unsafe_cmd_args", index: bad3 };
    let line = [resolved, ...args].map(quoteCmdArg).join(" ");
    return { ok: !0, plan: { file: envGet3(env2, "ComSpec") || path74.win32.join(envGet3(env2, "SystemRoot") || "C:\\Windows", "System32", "cmd.exe"), args: ["/d", "/v:off", "/s", "/c", `"${line}"`], windowsVerbatimArguments: !0, resolved, viaCmd: !0 } };
  }
  return { ok: !0, plan: { file: resolved, args: [...args], windowsVerbatimArguments: !1, resolved, viaCmd: !1 } };
}
let CMD_UNSAFE_ARG_RE, CMD_UNSAFE_PATH_RE, CMD_BUILTINS;

    CMD_UNSAFE_ARG_RE = /["%!^&|<>\r\n\u0000]/, CMD_UNSAFE_PATH_RE = /["%!\r\n\u0000]/;
    CMD_BUILTINS = /* @__PURE__ */ new Set(["assoc", "call", "cd", "chdir", "cls", "color", "copy", "date", "del", "dir", "echo", "endlocal", "erase", "exit", "for", "ftype", "goto", "if", "md", "mkdir", "mklink", "move", "path", "pause", "popd", "prompt", "pushd", "rd", "rem", "ren", "rename", "rmdir", "set", "setlocal", "shift", "start", "time", "title", "type", "ver", "verify", "vol"]);

export { CMD_BUILTINS, CMD_UNSAFE_ARG_RE, CMD_UNSAFE_PATH_RE, cmdUnsafeArgIndex, envGet3, isFile2, planSpawn, quoteCmdArg, quoteWindowsArg, resolveWindowsCommand };
