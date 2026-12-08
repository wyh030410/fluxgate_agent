// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

function wslEngineExecArgv(home, crossing, engine, args) {
  if (!/^\/[^\0\n]*$/.test(home)) throw new WorkbenchError("INTERNAL", "invalid Linux home");
  if (!engine.startsWith("/")) throw new WorkbenchError("INTERNAL", "the engine path must be absolute inside the distro");
  for (let n of crossing) if (!/^[A-Z_][A-Z0-9_]*$/.test(n)) throw new WorkbenchError("INTERNAL", `invalid variable name ${n}`);
  return ["/usr/bin/env", ...WSL_PRE_SHELL_UNSET.flatMap((n) => ["-u", n]), "/bin/sh", "-c", WSL_ENGINE_EXEC_SCRIPT, WSL_EXEC_NAME, home, crossing.join(" "), engine, ...args];
}
function crossesIntoWsl(name40) {
  return ENGINE_VAR.test(name40) && !WINDOWS_ONLY.has(name40);
}
function wslLaunchEnv(engineEnv, marker40) {
  if (!/^[0-9a-f]{32}$/.test(marker40)) throw new WorkbenchError("INTERNAL", "invalid WSL session marker");
  let windows = {}, crossing = [];
  for (let [k2, v10] of Object.entries(engineEnv))
    v10 === void 0 || !crossesIntoWsl(k2) || /[\0]/.test(v10) || (windows[k2] = v10, crossing.push(k2));
  return windows[WSL_MARKER_ENV] = marker40, crossing.includes(WSL_MARKER_ENV) || crossing.push(WSL_MARKER_ENV), crossing.sort(), windows.WSLENV = crossing.map((n) => `${n}/u`).join(":"), { windows, crossing };
}
function isLoopbackHost2(hostname3) {
  return hostname3 === "127.0.0.1" || hostname3 === "localhost" || hostname3 === "[::1]" || hostname3 === "::1";
}
function endpointForWsl(url2, net7) {
  let u2;
  try {
    u2 = new URL(url2);
  } catch {
    return { url: url2, rewritten: !1 };
  }
  if (!isLoopbackHost2(u2.hostname)) return { url: url2, rewritten: !1 };
  if (net7.mode === "mirrored") return { url: url2, rewritten: !1 };
  if (net7.mode === "none")
    throw new WorkbenchError("ENGINE_START_FAILED", "the WSL distribution has no network to reach this computer", { hint: "wsl_host_unreachable", detail: "networkingMode none" });
  if (!net7.hostIp || !/^\d{1,3}(\.\d{1,3}){3}$/.test(net7.hostIp))
    throw new WorkbenchError("ENGINE_START_FAILED", "could not find this computer's address from inside WSL", { hint: "wsl_host_unreachable", detail: `networking mode ${net7.mode}` });
  return u2.hostname = net7.hostIp, { url: u2.toString().replace(/\/$/, url2.endsWith("/") ? "/" : ""), rewritten: !0 };
}
let WSL_MARKER_ENV, WSL_EXEC_NAME, WSL_ENGINE_PATH, WSL_PRE_SHELL_UNSET, WSL_KEEP_FIXED, WSL_ENGINE_EXEC_SCRIPT, WINDOWS_ONLY, ENGINE_VAR;

    WSL_MARKER_ENV = "FLUXGATE_WSL_SESSION", WSL_EXEC_NAME = "fluxgate-wsl-exec", WSL_ENGINE_PATH = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", WSL_PRE_SHELL_UNSET = ["BASH_ENV", "ENV", "LD_PRELOAD", "LD_LIBRARY_PATH"], WSL_KEEP_FIXED = ["HOME", "PATH", "LANG", "USER", "LOGNAME", "SHELL", "WSL_DISTRO_NAME"], WSL_ENGINE_EXEC_SCRIPT = [
      ": FLUXGATE_SCRIPT=wsl_engine_exec",
      "IFS=' '",
      `for __fluxgate_n in $(env | sed -n 's/^\\([A-Za-z_][A-Za-z0-9_]*\\)=.*/\\1/p' | tr '\\n' ' '); do case " ${WSL_KEEP_FIXED.join(" ")} $2 " in *" $__fluxgate_n "*) ;; *) unset "$__fluxgate_n" 2>/dev/null;; esac; done`,
      'HOME="$1"',
      `PATH=${WSL_ENGINE_PATH}`,
      "LANG=C.UTF-8",
      "export HOME PATH LANG",
      "shift 2",
      'exec "$@"'
    ].join("; ");
    WINDOWS_ONLY = /* @__PURE__ */ new Set(["CLAUDE_CODE_GIT_BASH_PATH", "CLAUDE_SECURESTORAGE_CONFIG_DIR"]), ENGINE_VAR = /^(ANTHROPIC_[A-Z0-9_]+|CLAUDE_[A-Z0-9_]+|CLAUDECODE|DISABLE_[A-Z0-9_]+|API_TIMEOUT_MS|MAX_THINKING_TOKENS|MAX_MCP_OUTPUT_TOKENS|MCP_TIMEOUT|MCP_TOOL_TIMEOUT|BASH_DEFAULT_TIMEOUT_MS|BASH_MAX_TIMEOUT_MS|BASH_MAX_OUTPUT_LENGTH|FLUXGATE_WSL_SESSION)$/;

export { ENGINE_VAR, WINDOWS_ONLY, WSL_ENGINE_EXEC_SCRIPT, WSL_ENGINE_PATH, WSL_EXEC_NAME, WSL_KEEP_FIXED, WSL_MARKER_ENV, WSL_PRE_SHELL_UNSET, crossesIntoWsl, endpointForWsl, isLoopbackHost2, wslEngineExecArgv, wslLaunchEnv };
