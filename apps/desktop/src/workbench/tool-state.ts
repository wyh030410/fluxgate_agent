// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_fs11 from "node:fs";
import * as import_node_path18 from "node:path";
import * as import_node_child_process7 from "node:child_process";
var TOOLS_STATE_FILE = "tools-state.json";
function toolsStatePath(userDataDir2) {
  return import_node_path18.default.join(userDataDir2, TOOLS_STATE_FILE);
}
function loadToolsState(userDataDir2) {
  try {
    const text = import_node_fs11.default.readFileSync(toolsStatePath(userDataDir2), "utf8");
    const v = JSON.parse(text);
    if (v && v.schema === 1 && typeof v === "object") return v;
  } catch {
  }
  return { schema: 1 };
}
function saveToolsState(userDataDir2, state2) {
  const p = toolsStatePath(userDataDir2);
  import_node_fs11.default.writeFileSync(p, JSON.stringify({ ...state2, schema: 1 }, null, 2), "utf8");
}
function envFromToolsState(state2, platform = process.platform) {
  const env = {};
  if (state2.git?.primaryExe && import_node_fs11.default.existsSync(state2.git.primaryExe)) {
    const p = state2.git.primaryExe;
    if (platform === "darwin") env.FLUXGATE_WORKBENCH_GIT_EXE = p;
    else if (/git\.exe$/i.test(p)) {
      env.FLUXGATE_WORKBENCH_GIT_EXE = p;
      // Hooks and the engine's Bash tool need Git Bash itself, not only git.exe.
      const bash = state2.git.secondaryExe;
      if (bash && /bash\.exe$/i.test(bash) && exists(bash)) {
        env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = bash;
        env.FLUXGATE_WORKBENCH_SHELL = "bash:system";
      }
    } else if (/bash\.exe$/i.test(p) && state2.git.secondaryExe && /git\.exe$/i.test(state2.git.secondaryExe)) {
      env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = p;
      env.FLUXGATE_WORKBENCH_GIT_EXE = state2.git.secondaryExe;
    }
  }
  if (state2.ffmpeg?.primaryExe && import_node_fs11.default.existsSync(state2.ffmpeg.primaryExe)) {
    env.FFMPEG_BIN = state2.ffmpeg.primaryExe;
    if (state2.ffmpeg.secondaryExe && import_node_fs11.default.existsSync(state2.ffmpeg.secondaryExe)) {
      env.FFPROBE_BIN = state2.ffmpeg.secondaryExe;
    }
  }
  return env;
}
function probeGitVersion(gitExe) {
  try {
    const out = (0, import_node_child_process7.execFileSync)(gitExe, ["--version"], { encoding: "utf8", timeout: 5e3, windowsHide: true });
    const m = /git version (\d+\.\d+(?:\.\d+)?)/.exec(out);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}
function exists(p) {
  try {
    return import_node_fs11.default.statSync(p).isFile();
  } catch {
    return false;
  }
}
function readGitRegistryPath() {
  const root = process.env.SystemRoot || "C:\\Windows";
  const regExe = import_node_path18.default.win32.join(root, "System32", "reg.exe");
  const keys = [
    "HKLM\\SOFTWARE\\GitForWindows",
    "HKCU\\SOFTWARE\\GitForWindows",
    "HKLM\\SOFTWARE\\WOW6432Node\\GitForWindows"
  ];
  for (const key of keys) {
    try {
      const out = (0, import_node_child_process7.execFileSync)(regExe, ["query", key, "/v", "InstallPath"], {
        encoding: "buffer",
        timeout: 3e3,
        windowsHide: true
      });
      const text = out.toString("utf8");
      const m = /InstallPath\s+REG_SZ\s+(.+)/i.exec(text);
      if (m) return m[1].trim();
    } catch {
    }
  }
  return null;
}
/** /usr/bin/git only leads to Apple's developer tools; started without them it opens an installation dialog. */
function appleGitReady() {
  try {
    const tools = (0, import_node_child_process7.execFileSync)("/usr/bin/xcode-select", ["-p"], { encoding: "utf8", timeout: 5e3, stdio: ["ignore", "pipe", "ignore"] }).trim();
    return exists(import_node_path18.default.posix.join(tools, "usr/bin/git"));
  } catch {
    return false;
  }
}
function detectMacGit(pathEnv = process.env.PATH ?? "", { isFile = exists, appleReady = appleGitReady, versionOf = probeGitVersion } = {}) {
  let old = null;
  // The usual folders too: Homebrew installed while the app runs is not in PATH yet.
  for (const dir of new Set([...pathEnv.split(":"), "/opt/homebrew/bin", "/usr/local/bin"])) {
    if (!import_node_path18.default.posix.isAbsolute(dir)) continue;
    const gitExe = import_node_path18.default.posix.join(dir, "git");
    if (!isFile(gitExe) || gitExe === "/usr/bin/git" && !appleReady()) continue;
    const found = { found: true, gitExe, bashExe: null, version: versionOf(gitExe), source: "path" };
    if (gitVersionOk(found.version)) return found;
    old ??= found;
  }
  return old ?? { found: false, gitExe: null, bashExe: null, version: null, source: null };
}
function detectSystemGit() {
  if (process.platform === "darwin") return detectMacGit();
  const none = { found: false, gitExe: null, bashExe: null, version: null, source: null };
  const pathEnv = process.env.PATH ?? process.env.Path ?? "";
  for (const raw of pathEnv.split(";")) {
    const dir = raw.trim().replace(/^"(.*)"$/, "$1");
    if (!dir || !import_node_path18.default.win32.isAbsolute(dir)) continue;
    const gitExe = import_node_path18.default.win32.join(dir, "git.exe");
    if (exists(gitExe)) {
      const version = probeGitVersion(gitExe);
      return { found: true, gitExe, bashExe: bashBeside(gitExe), version, source: "path" };
    }
  }
  const knownDirs = [
    "C:\\Program Files\\Git",
    "C:\\Program Files (x86)\\Git"
  ];
  for (const base of knownDirs) {
    const gitExe = import_node_path18.default.win32.join(base, "cmd", "git.exe");
    if (exists(gitExe)) {
      const version = probeGitVersion(gitExe);
      const bash = import_node_path18.default.win32.join(base, "bin", "bash.exe");
      return { found: true, gitExe, bashExe: exists(bash) ? bash : null, version, source: "known_dir" };
    }
  }
  const regPath = readGitRegistryPath();
  if (regPath) {
    const gitExe = import_node_path18.default.win32.join(regPath, "cmd", "git.exe");
    if (exists(gitExe)) {
      const version = probeGitVersion(gitExe);
      const bash = import_node_path18.default.win32.join(regPath, "bin", "bash.exe");
      return { found: true, gitExe, bashExe: exists(bash) ? bash : null, version, source: "registry" };
    }
  }
  return none;
}
function gitVersionOk(version) {
  if (!version) return false;
  const m = /^(\d+)\.(\d+)(?:\.(\d+))?/.exec(version);
  if (!m) return false;
  const [, maj, min] = m;
  return Number(maj) > 2 || Number(maj) === 2 && Number(min) >= 30;
}
/** bash.exe of the installation git.exe belongs to: <root>\cmd, <root>\bin or <root>\mingw64\bin. */
function bashBeside(gitExe) {
  const dir = import_node_path18.default.win32.dirname(gitExe);
  for (const up of [[".."], ["..", ".."]]) {
    const bash = import_node_path18.default.win32.join(dir, ...up, "bin", "bash.exe");
    if (exists(bash)) return bash;
  }
  return null;
}
/**
 * The Git record needs a new look at the computer: there is none yet, the Git it names was removed or moved,
 * or it is a system Git whose Git Bash is missing from the record (older records, a repaired installation).
 * A downloaded Git that is still there is never replaced.
 */
function gitRecordStale(state2, platform = process.platform) {
  // /usr/bin/git is there on every Mac, with or without the tools behind it.
  if (platform === "darwin") return true;
  const git = state2.git;
  if (!git?.primaryExe || !exists(git.primaryExe)) return true;
  return git.source === "system" && !(git.secondaryExe && exists(git.secondaryExe));
}
/** Looks for Git again and updates the record. Returns { changed, found } (found: what detection said). */
function refreshGitRecord(state2, detect = detectSystemGit, platform = process.platform) {
  const before = JSON.stringify(state2.git ?? null);
  const found = detect();
  const usable = found.found && found.gitExe && gitVersionOk(found.version);
  if (usable) state2.git = { source: "system", primaryExe: found.gitExe, secondaryExe: found.bashExe ?? void 0, version: found.version ?? void 0 };
  else if (platform === "darwin" || !state2.git?.primaryExe || !exists(state2.git.primaryExe)) state2.git = void 0;
  return { changed: JSON.stringify(state2.git ?? null) !== before, found, usable: Boolean(usable) };
}
/** Puts the Git of the record into the backend's environment; what an earlier record left there goes away. */
function applyToolsEnv(env, state2) {
  if (env.FLUXGATE_WORKBENCH_SHELL !== "bash:bundled") {
    delete env.FLUXGATE_WORKBENCH_GIT_EXE;
    delete env.FLUXGATE_WORKBENCH_GIT_BASH_PATH;
  }
  Object.assign(env, envFromToolsState(state2));
  // The label must say what the engine really gets: without a Git Bash path it has PowerShell only.
  if (env.FLUXGATE_WORKBENCH_SHELL && !env.FLUXGATE_WORKBENCH_GIT_BASH_PATH) env.FLUXGATE_WORKBENCH_SHELL = "powershell";
  return env;
}
function currentGitStatus(toolsState2) {
  if (toolsState2.git?.primaryExe && import_node_fs11.default.existsSync(toolsState2.git.primaryExe)) {
    const { version, source } = toolsState2.git;
    return {
      source: source === "system" ? "system" : "downloaded",
      version: version ?? null,
      path: toolsState2.git.primaryExe,
      ok: gitVersionOk(version ?? null)
    };
  }
  return { source: "none", version: null, path: null, ok: false };
}

export { TOOLS_STATE_FILE, applyToolsEnv, bashBeside, currentGitStatus, gitRecordStale, refreshGitRecord, detectMacGit, detectSystemGit, envFromToolsState, exists, gitVersionOk, loadToolsState, probeGitVersion, readGitRegistryPath, saveToolsState, toolsStatePath };
