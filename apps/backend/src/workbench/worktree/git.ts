// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isValidGitBranchName } from "../contracts/settings";
import { STRIP_ENV_PATTERNS, stripEngineEnv } from "../env";
import { WorkbenchError, redactSecrets } from "../errors";
import { worktreeError } from "./errors";

import { execFile as execFile2 } from "node:child_process";
import fs21 from "node:fs";
import os2 from "node:os";
import path24 from "node:path";
function sanitizeGitRepositoryEnv(source) {
  let sanitized = {};
  for (let [key, value] of Object.entries(source)) {
    let isIndexedConfigEntry = /^GIT_CONFIG_(?:KEY|VALUE)_\d+$/.test(key);
    value !== void 0 && !GIT_REPOSITORY_ENV_KEYS.has(key) && !isIndexedConfigEntry && (sanitized[key] = value);
  }
  return sanitized;
}
function classifyGitFailure(stderr, opts = {}) {
  let lower = stderr.toLowerCase();
  return lower.includes("could not lock") || lower.includes("unable to lock") || lower.includes(".lock") && lower.includes("file exists") ? "locked" : lower.includes("dubious ownership") || lower.includes("safe.directory") ? "dubious_ownership" : lower.includes("no space left on device") || lower.includes("not enough space on the disk") || lower.includes("enospc") || lower.includes("disk quota exceeded") ? "disk_full" : lower.includes("git-lfs") || lower.includes("filter-process") || lower.includes("smudge filter") || lower.includes("lfs") && (lower.includes("not") || opts.usesLfs) ? "lfs" : lower.includes("not a git repository") ? "not_repository" : lower.includes("permission denied") || lower.includes("access is denied") || lower.includes("operation not permitted") ? "permission" : "other";
}
function gitDetail(stderr, max3 = 300) {
  return redactSecrets(stderr.replace(/\s+/g, " ").trim()).slice(0, max3);
}
function isRepositorySelector(key) {
  let upper = key.toUpperCase();
  return GIT_REPOSITORY_ENV_KEYS.has(upper) || /^GIT_CONFIG_(?:KEY|VALUE)_\d+$/.test(upper);
}
function buildGitEnv(base7 = process.env, extra, opts = {}) {
  let { env: stripped } = stripEngineEnv(base7), env2 = {};
  for (let [key, value] of Object.entries(sanitizeGitRepositoryEnv(stripped)))
    isRepositorySelector(key) || (env2[key] = value);
  Object.assign(env2, GIT_FIXED_ENV), opts.noSystemConfig && (env2.GIT_CONFIG_NOSYSTEM = "1");
  for (let [key, value] of Object.entries(extra ?? {}))
    typeof value != "string" || STRIP_ENV_PATTERNS.some((re6) => re6.test(key)) || isRepositorySelector(key) || (env2[key] = value);
  return env2;
}
function isExecutableFile(file4, win) {
  try {
    return fs21.statSync(file4).isFile() ? (win || fs21.accessSync(file4, fs21.constants.X_OK), !0) : !1;
  } catch {
    return !1;
  }
}
function findSystemGit(env2, opts = {}) {
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path24.win32 : path24.posix, pathValue = win ? Object.entries(env2).find(([k2, v10]) => k2.toUpperCase() === "PATH" && typeof v10 == "string")?.[1] : env2.PATH;
  if (!pathValue) return null;
  // The usual places on a Mac, for an app whose PATH does not name them.
  (opts.platform ?? process.platform) === "darwin" && (pathValue += ":/opt/homebrew/bin:/usr/local/bin");
  let norm3 = (p) => {
    let r = P2.resolve(p).replace(/[\\/]+$/, "");
    return win ? r.toLowerCase() : r;
  }, own = norm3(opts.cwd ?? process.cwd()), isFile4 = opts.isFile ?? ((file4) => isExecutableFile(file4, win)), seen = /* @__PURE__ */ new Set();
  for (let raw2 of pathValue.split(win ? ";" : ":")) {
    let dir = raw2.trim().replace(/^"(.*)"$/, "$1");
    if (!dir || !P2.isAbsolute(dir) || win && !/^(?:[A-Za-z]:[\\/]|[\\/]{2})/.test(dir)) continue;
    let key = norm3(dir);
    if (key === own || seen.has(key)) continue;
    seen.add(key);
    let file4 = P2.join(P2.resolve(dir), win ? "git.exe" : "git");
    if (file4 !== opts.skip && isFile4(file4)) return file4;
  }
  return null;
}
/** Whether Apple's command line tools are there. `xcode-select -p` only prints the folder and never opens a dialog. */
function appleGitReady(env2) {
  return new Promise((resolve10) => {
    execFile2("/usr/bin/xcode-select", ["-p"], { cwd: os2.tmpdir(), env: env2, timeout: 5e3, encoding: "utf8" }, (err, stdout) => {
      let dir = String(stdout ?? "").trim();
      resolve10(!err && dir.startsWith("/") && isExecutableFile(path24.posix.join(dir, "usr/bin/git"), !1));
    });
  });
}
/** findSystemGit without the /usr/bin/git of a Mac that has no command line tools: starting it opens Apple's installer. */
async function findWorkingGit(env2, opts = {}) {
  let found = findSystemGit(env2, opts);
  if ((opts.platform ?? process.platform) !== "darwin" || found !== APPLE_GIT || await (opts.appleGitReady ?? appleGitReady)(env2)) return found;
  return findSystemGit(env2, { ...opts, skip: APPLE_GIT });
}
/** What to start where plain "git" is meant: that name, on a Mac the file of a git that works. */
async function gitCommand(env2 = process.env, opts = {}) {
  if ((opts.platform ?? process.platform) !== "darwin") return "git";
  let file4 = await findWorkingGit(env2, opts);
  if (!file4) throw Object.assign(new Error("git is not installed"), { code: "ENOENT" });
  return file4;
}
function isEmptyRealDir(dir) {
  try {
    let st2 = fs21.lstatSync(dir);
    return st2.isDirectory() && !st2.isSymbolicLink() && fs21.readdirSync(dir).length === 0;
  } catch {
    return !1;
  }
}
function gitLfsAvailable(git2, cwd = os2.tmpdir()) {
  return git2.lfsAvailable(cwd);
}
function packagedGitOptions(rt2, extra = {}) {
  return { ...extra, bundledCandidates: rt2.gitExe ? [rt2.gitExe] : [] };
}
function gitFailureToError(err, fallback, message) {
  if (err instanceof WorkbenchError) return err;
  if (!(err instanceof GitCommandError)) {
    let code = err?.code;
    return code === "ENOSPC" ? worktreeError("worktree_disk_full", "not enough free disk space", { cause: err }) : code === "EACCES" || code === "EPERM" ? worktreeError("worktree_location_unwritable", "permission denied while writing the worktree", { cause: err }) : worktreeError(fallback, message, { detail: redactSecrets(String(err?.message ?? err)).slice(0, 300), cause: err });
  }
  let detail = gitDetail(err.stderr);
  switch (err.reason) {
    case "locked":
      return worktreeError("git_repo_locked", "the Git repository is locked by another Git process; try again when it finishes", { detail, cause: err });
    case "lfs":
      return worktreeError("git_lfs_missing", "this repository needs Git LFS; install Git LFS and run `git lfs install`", { detail, cause: err });
    case "dubious_ownership":
      return worktreeError("git_dubious_ownership", "Git does not trust this folder (safe.directory); mark it safe in Git first", { detail, cause: err });
    case "disk_full":
      return worktreeError("worktree_disk_full", "not enough free disk space", { detail, cause: err });
    case "permission":
      return worktreeError("worktree_location_unwritable", "permission denied while writing the worktree", { detail, cause: err });
    case "spawn":
      return worktreeError("git_unavailable", "Git could not be started", { detail, cause: err });
    default:
      return worktreeError(fallback, message, { detail, cause: err });
  }
}
function isValidBranchName(name40) {
  return isValidGitBranchName(name40);
}
let APPLE_GIT = "/usr/bin/git", GIT_REPOSITORY_ENV_KEYS, GitCommandError, GIT_FIXED_ENV, GIT_NO_EXTERNAL_DIFF, DEFAULT_EMPTY_HOOKS_DIR, DEFAULT_TIMEOUT_MS, GitClient;




    GIT_REPOSITORY_ENV_KEYS = /* @__PURE__ */ new Set([
      "GIT_ALTERNATE_OBJECT_DIRECTORIES",
      "GIT_COMMON_DIR",
      "GIT_CONFIG",
      "GIT_CONFIG_COUNT",
      "GIT_CONFIG_PARAMETERS",
      "GIT_DIR",
      "GIT_GRAFT_FILE",
      "GIT_IMPLICIT_WORK_TREE",
      "GIT_INDEX_FILE",
      "GIT_NAMESPACE",
      "GIT_NO_REPLACE_OBJECTS",
      "GIT_OBJECT_DIRECTORY",
      "GIT_PREFIX",
      "GIT_QUARANTINE_PATH",
      "GIT_REPLACE_REF_BASE",
      "GIT_SHALLOW_FILE",
      "GIT_WORK_TREE"
    ]);
    GitCommandError = class extends Error {
      exitCode;
      stderr;
      reason;
      constructor(message, exitCode, stderr, reason) {
        super(message), this.name = "GitCommandError", this.exitCode = exitCode, this.stderr = stderr, this.reason = reason;
      }
    };
    GIT_FIXED_ENV = {
      GIT_TERMINAL_PROMPT: "0",
      GCM_INTERACTIVE: "never",
      GIT_OPTIONAL_LOCKS: "0",
      LC_ALL: "C",
      LANGUAGE: "C"
    };
    GIT_NO_EXTERNAL_DIFF = ["--no-ext-diff", "--no-textconv"], DEFAULT_EMPTY_HOOKS_DIR = "fluxgate-workbench-git-no-hooks", DEFAULT_TIMEOUT_MS = 6e4;
    GitClient = class {
      opts;
      cached = null;
      lfsCached = null;
      emptyHooks = null;
      constructor(opts = {}) {
        this.opts = opts;
      }
      /** The scrubbed environment git runs with (S-02). Never log it. */
      env() {
        return buildGitEnv(this.opts.env ?? process.env, this.opts.extraEnv, { noSystemConfig: this.opts.noSystemConfig });
      }
      /**
       * core.hooksPath value: a folder that holds no hook. Checked on every call; if something was
       * planted in it (or it became a link / cannot be created), a fresh private folder is used.
       * Last resort: the null device, which git also treats as "no hooks".
       */
      hooksDir() {
        let current = this.emptyHooks ?? path24.resolve(this.opts.hooksPath ?? path24.join(os2.tmpdir(), DEFAULT_EMPTY_HOOKS_DIR));
        if (isEmptyRealDir(current)) return this.emptyHooks = current;
        try {
          if (!fs21.existsSync(current) && (fs21.mkdirSync(current, { recursive: !0 }), isEmptyRealDir(current)))
            return this.emptyHooks = current;
        } catch {
        }
        for (let prefix of [`${current}-`, path24.join(os2.tmpdir(), `${DEFAULT_EMPTY_HOOKS_DIR}-`)])
          try {
            let fresh = fs21.mkdtempSync(prefix);
            if (isEmptyRealDir(fresh)) return this.emptyHooks = fresh;
          } catch {
          }
        return process.platform === "win32" ? "NUL" : "/dev/null";
      }
      /**
       * `-c` switches that precede every command (S-02): no fsmonitor hook, hooks only from an
       * empty folder, no untracked cache, no file:// transport; paths printed unquoted.
       */
      hardeningArgs() {
        return [
          "-c",
          "core.quotepath=off",
          "-c",
          "core.fsmonitor=false",
          "-c",
          `core.hooksPath=${this.hooksDir()}`,
          "-c",
          "core.untrackedCache=false",
          "-c",
          "protocol.file.allow=never"
        ];
      }
      /** The git executable to use, or null when none works (cached). */
      async resolve(force = !1) {
        let cacheMs = this.opts.cacheMs ?? 3e5;
        if (!force && this.cached && Date.now() - this.cached.at < cacheMs) return this.cached.binary;
        let candidates = [];
        this.opts.gitPath && path24.isAbsolute(this.opts.gitPath) && candidates.push({ path: this.opts.gitPath, source: "configured" });
        for (let p of this.opts.bundledCandidates ?? []) p && path24.isAbsolute(p) && fs21.existsSync(p) && candidates.push({ path: p, source: "bundled" });
        let system = await findWorkingGit(this.opts.env ?? process.env);
        system && candidates.push({ path: system, source: "system" });
        let found = null;
        for (let cand of candidates) {
          let version4 = await this.version(cand.path);
          if (version4) {
            found = { path: cand.path, source: cand.source, version: version4 };
            break;
          }
        }
        return this.cached = { at: Date.now(), binary: found }, found;
      }
      version(file4) {
        return new Promise((resolve10) => {
          execFile2(file4, ["--version"], { cwd: os2.tmpdir(), env: this.env(), timeout: 1e4, windowsHide: !0, encoding: "utf8" }, (err, stdout) => {
            if (err) return resolve10(null);
            let m = /git version\s+(\S+)/.exec(String(stdout));
            resolve10(m ? m[1] : null);
          });
        });
      }
      /** The binary or a `git_unavailable` error (ERR-07). */
      async binary() {
        let bin = await this.resolve();
        if (!bin) throw worktreeError("git_unavailable", "Git is not available (no bundled git and none on PATH)");
        return bin;
      }
      /**
       * Run git with an argument array (hardening switches first). Resolves for exit code 0 and for
       * codes listed in `okCodes`; otherwise rejects with GitCommandError (reason classified from stderr).
       */
      async run(args, opts) {
        let r = await this.runBuffer(args, opts);
        return { stdout: r.stdout.toString("utf8"), stderr: r.stderr, code: r.code };
      }
      /** Same as run() with the raw stdout bytes (file contents from `git show`). */
      async runBuffer(args, opts) {
        let bin = await this.binary();
        return new Promise((resolve10, reject3) => {
          let child = execFile2(bin.path, [...this.hardeningArgs(), ...args], {
            cwd: opts.cwd,
            env: this.env(),
            timeout: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS,
            windowsHide: !0,
            maxBuffer: opts.maxBuffer ?? 67108864,
            encoding: "buffer"
          }, (err, stdout, stderr) => {
            let out2 = Buffer.isBuffer(stdout) ? stdout : Buffer.from(String(stdout ?? "")), errText = Buffer.isBuffer(stderr) ? stderr.toString("utf8") : String(stderr ?? "");
            if (!err) return resolve10({ stdout: out2, stderr: errText, code: 0 });
            let e10 = err;
            if (typeof e10.code == "number" && opts.okCodes?.includes(e10.code)) return resolve10({ stdout: out2, stderr: errText, code: e10.code });
            let reason;
            e10.killed || e10.signal === "SIGTERM" ? reason = "timeout" : typeof e10.code == "string" ? reason = "spawn" : reason = classifyGitFailure(errText, { usesLfs: opts.usesLfs });
            let exit = typeof e10.code == "number" ? e10.code : null;
            reject3(new GitCommandError(`git ${args[0] ?? ""} failed (${reason})`, exit, errText, reason));
          });
          opts.input !== void 0 && (child.stdin?.on("error", () => {
          }), child.stdin?.end(opts.input));
        });
      }
      /** Whether git-lfs is installed for this git (cached for a minute). */
      async lfsAvailable(cwd) {
        if (this.lfsCached && Date.now() - this.lfsCached.at < 6e4) return this.lfsCached.ok;
        let ok3 = !1;
        try {
          await this.run(["lfs", "version"], { cwd, timeoutMs: 1e4 }), ok3 = !0;
        } catch {
          ok3 = !1;
        }
        return this.lfsCached = { at: Date.now(), ok: ok3 }, ok3;
      }
    };

export { APPLE_GIT, DEFAULT_EMPTY_HOOKS_DIR, DEFAULT_TIMEOUT_MS, GIT_FIXED_ENV, GIT_NO_EXTERNAL_DIFF, GIT_REPOSITORY_ENV_KEYS, GitClient, GitCommandError, appleGitReady, buildGitEnv, classifyGitFailure, findSystemGit, findWorkingGit, gitCommand, gitDetail, gitFailureToError, gitLfsAvailable, isEmptyRealDir, isExecutableFile, isRepositorySelector, isValidBranchName, packagedGitOptions, sanitizeGitRepositoryEnv };
