// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { nowIso } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { isWorktreeError, worktreeError } from "./errors";
import { diskSpace, isLocalAbsolutePath2, isWithin, measureUsage, pathKey, samePath3, slugify3, summarizePath, volumeOf } from "./fsutil";
import { GitClient, GitCommandError, gitDetail, gitFailureToError, isValidBranchName } from "./git";
import { copyWorktreeInclude, listIncludeCandidates } from "./include";
import { parsePorcelainZ2, statusFingerprint } from "./status";
import { WorktreeStore } from "./store";
import { RepoTrustService } from "./trust";

import { randomBytes as randomBytes13 } from "node:crypto";
import fs77 from "node:fs";
import path94 from "node:path";
function pathKeyHash(p, platform2) {
  let h = 2166136261;
  for (let ch2 of pathKey(p, platform2))
    h ^= ch2.codePointAt(0), h = Math.imul(h, 16777619) >>> 0;
  return h.toString(16).padStart(8, "0").slice(0, 6);
}
function mkdirTracked(dir) {
  let missing = [], cursor2 = path94.resolve(dir);
  for (let i = 0; i < 128 && !fs77.existsSync(cursor2); i++) {
    missing.unshift(cursor2);
    let parent = path94.dirname(cursor2);
    if (parent === cursor2) break;
    cursor2 = parent;
  }
  let created3 = [];
  try {
    for (let d of missing)
      fs77.mkdirSync(d), created3.push(d);
    if (!fs77.statSync(dir).isDirectory()) throw new Error("not a folder");
    return created3;
  } catch {
    for (let d of created3.reverse())
      try {
        fs77.rmdirSync(d);
      } catch {
      }
    return null;
  }
}
function hasValidDotGitEntry(dir) {
  let dotGit = path94.join(dir, ".git");
  try {
    let st2 = fs77.lstatSync(dotGit);
    return st2.isSymbolicLink() ? !1 : st2.isDirectory() ? fs77.statSync(path94.join(dotGit, "HEAD")).isFile() : st2.isFile() ? fs77.readFileSync(dotGit, "utf8").trimStart().startsWith("gitdir:") : !1;
  } catch {
    return !1;
  }
}
function findDotGit(start) {
  let dir = path94.resolve(start);
  for (let i = 0; i < 128; i++) {
    if (hasValidDotGitEntry(dir)) return !0;
    let parent = path94.dirname(dir);
    if (parent === dir) return !1;
    dir = parent;
  }
  return !1;
}
async function previewInit(root2) {
  let warnings = /* @__PURE__ */ new Set(), files = 0, bytes = 0, partial3 = !1;
  fs77.existsSync(path94.join(root2, ".gitignore")) || warnings.add("no_gitignore");
  let stack = [root2], deadline = Date.now() + 2e3;
  for (; stack.length; ) {
    if (files >= 2e4 || Date.now() > deadline) {
      partial3 = !0;
      break;
    }
    let dir = stack.pop(), entries;
    try {
      entries = await fs77.promises.readdir(dir, { withFileTypes: !0 });
    } catch {
      continue;
    }
    for (let e10 of entries) {
      if (e10.name === ".git") continue;
      let full = path94.join(dir, e10.name);
      if (!e10.isSymbolicLink()) {
        if (e10.isDirectory()) {
          HEAVY_DIRS.has(e10.name) && warnings.add(`large_folder:${e10.name}`), stack.push(full);
          continue;
        }
        (/^\.env(\..*)?$/i.test(e10.name) || /\.(pem|key|p12|pfx)$/i.test(e10.name)) && warnings.add("possible_secret_files"), files++;
        try {
          bytes += (await fs77.promises.lstat(full)).size;
        } catch {
        }
      }
    }
  }
  return { files, bytes, partial: partial3, warnings: [...warnings] };
}
function summarizeInclude(r) {
  return { present: r.present, copied: r.copied.length, skipped: r.skipped.length, truncated: r.truncated };
}
let PROJECT_WORKTREE_DIR, DEFAULT_RETENTION_DAYS, DAY_MS2, LIST_LIMIT, LOW_SPACE_BYTES, KeyedMutex, WorktreeService, HEAVY_DIRS;









    PROJECT_WORKTREE_DIR = ".fluxgate/worktrees", DEFAULT_RETENTION_DAYS = 30, DAY_MS2 = 1440 * 60 * 1e3, LIST_LIMIT = 200, LOW_SPACE_BYTES = 2 * 1024 * 1024 * 1024, KeyedMutex = class {
      tails = /* @__PURE__ */ new Map();
      run(key, fn) {
        let next = (this.tails.get(key) ?? Promise.resolve()).then(fn, fn), tail2 = next.catch(() => {
        });
        return this.tails.set(key, tail2), tail2.then(() => {
          this.tails.get(key) === tail2 && this.tails.delete(key);
        }), next;
      }
    }, WorktreeService = class {
      store;
      git;
      opts;
      platform;
      logger;
      /** S-02 ③ repository trust gate (null = off). */
      trust;
      mutex = new KeyedMutex();
      inflight = /* @__PURE__ */ new Map();
      usageCache = /* @__PURE__ */ new Map();
      cleanupTimer = null;
      cleanupRunning = null;
      constructor(opts) {
        this.opts = opts, this.store = new WorktreeStore(opts.db), this.git = opts.git instanceof GitClient ? opts.git : new GitClient(opts.git ?? {}), this.platform = opts.platform ?? process.platform, this.logger = opts.logger ?? console, this.trust = opts.trust === !1 ? null : opts.trust ?? new RepoTrustService({ db: opts.db, git: this.git, platform: this.platform });
      }
      /** S-02 ③: whether filter-capable git commands may run in this repository for this account. */
      async trusted(accountId, cwd) {
        if (!this.trust) return !0;
        try {
          return await this.trust.isTrusted(accountId, cwd);
        } catch (err) {
          return this.logger.warn("[workbench] repository trust check failed; treating the repository as untrusted", err?.message), !1;
        }
      }
      now() {
        return this.opts.clock?.() ?? /* @__PURE__ */ new Date();
      }
      nowIso() {
        return this.opts.clock ? this.now().toISOString() : nowIso();
      }
      get retentionDays() {
        return this.opts.retentionDays ?? DEFAULT_RETENTION_DAYS;
      }
      disk(p) {
        return (this.opts.diskSpace ?? diskSpace)(p);
      }
      async settings(accountId) {
        let s = await this.opts.settings(accountId);
        return {
          enabledByDefault: s.enabledByDefault !== !1,
          branchPrefix: typeof s.branchPrefix == "string" ? s.branchPrefix : "fluxgate/",
          root: typeof s.root == "string" && s.root.trim() ? s.root.trim() : null
        };
      }
      // ── repository inspection ────────────────────────────────────────────────
      /** Repository around `projectRoot`, or null when it is not inside one. Throws for untrusted / git errors. */
      async repoInfo(projectRoot2) {
        let top, commonDir;
        try {
          let lines = (await this.git.run(["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-common-dir"], { cwd: projectRoot2, timeoutMs: 2e4 })).stdout.split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean);
          if (lines.length < 2) return null;
          top = path94.resolve(lines[0]), commonDir = path94.resolve(lines[1]);
        } catch (err) {
          if (err instanceof GitCommandError && (err.reason === "not_repository" || /not a git repository|must be run in a work tree/i.test(err.stderr))) return null;
          throw gitFailureToError(err, "worktree_create_failed", "could not inspect the Git repository");
        }
        let head2 = (await this.git.run(["rev-parse", "-q", "--verify", "HEAD^{commit}"], { cwd: top, okCodes: [1, 128], timeoutMs: 2e4 })).stdout.trim() || null, branch = (await this.git.run(["symbolic-ref", "-q", "--short", "HEAD"], { cwd: top, okCodes: [1, 128], timeoutMs: 2e4 })).stdout.trim() || null, rel = path94.relative(top, path94.resolve(projectRoot2)), subdir = rel && !rel.startsWith("..") && !path94.isAbsolute(rel) ? rel : "";
        return { top, commonDir, head: head2 && /^[0-9a-f]{7,64}$/i.test(head2) ? head2 : null, headBranch: branch, subdir };
      }
      /** Whether the repository declares Git LFS (root `.lfsconfig`, or `filter=lfs` in root `.gitattributes`). */
      requiresLfs(top) {
        if (fs77.existsSync(path94.join(top, ".lfsconfig"))) return !0;
        try {
          return fs77.readFileSync(path94.join(top, ".gitattributes"), "utf8").split(/\r?\n/).some((line) => !line.trimStart().startsWith("#") && /(^|\s)filter=lfs(\s|$)/.test(line));
        } catch {
          return !1;
        }
      }
      async lfsReady(top) {
        return this.opts.lfsReady ? this.opts.lfsReady(top) : await this.git.lfsAvailable(top) ? (await this.git.run(["config", "--get", "filter.lfs.process"], { cwd: top, okCodes: [1] })).stdout.trim() ? !0 : !!(await this.git.run(["config", "--get", "filter.lfs.smudge"], { cwd: top, okCodes: [1] })).stdout.trim() : !1;
      }
      /** Bytes a checkout of `ref` needs (sum of blob sizes). */
      async estimateCheckoutBytes(top, ref) {
        let r = await this.git.run(["ls-tree", "-r", "-l", "--full-tree", "-z", ref], { cwd: top, timeoutMs: 6e4, maxBuffer: 268435456 }), total2 = 0;
        for (let entry2 of r.stdout.split("\0")) {
          let m = /^\S+ blob \S+\s+(\d+)\t/.exec(entry2);
          m && (total2 += Number(m[1]));
        }
        return total2;
      }
      /** Where trees of this repository go. Throws worktree_location_invalid for a bad custom root. */
      location(settings, repo) {
        if (settings.root !== null) {
          if (!isLocalAbsolutePath2(settings.root, this.platform))
            throw worktreeError("worktree_location_invalid", "worktree location must be an absolute local folder (drive letter, no network path)", { detail: settings.root });
          let root3 = path94.resolve(settings.root), folder = `${slugify3(path94.basename(repo.top), 40)}-${pathKeyHash(repo.top, this.platform)}`;
          return { kind: "custom", root: root3, container: path94.join(root3, folder) };
        }
        let root2 = path94.join(repo.top, ...PROJECT_WORKTREE_DIR.split("/"));
        return { kind: "project", root: root2, container: root2 };
      }
      async locationPreview(settings, repo) {
        let loc;
        try {
          loc = this.location(settings, repo);
        } catch {
          return { kind: "custom", container: settings.root ?? "", volume: "", freeBytes: null, totalBytes: null, estimatedBytes: null, requiredBytes: null, enough: null, problem: "worktree_location_invalid" };
        }
        let space = null;
        try {
          space = await this.disk(loc.container);
        } catch {
          space = null;
        }
        let estimated = null;
        if (repo.head)
          try {
            estimated = await this.estimateCheckoutBytes(repo.top, repo.head);
          } catch {
            estimated = null;
          }
        let required2 = estimated === null ? null : this.requiredBytes(estimated), enough = space && required2 !== null ? space.freeBytes >= required2 : null;
        return {
          kind: loc.kind,
          container: loc.container,
          volume: space?.volume ?? volumeOf(loc.container, this.platform),
          freeBytes: space?.freeBytes ?? null,
          totalBytes: space?.totalBytes ?? null,
          estimatedBytes: estimated,
          requiredBytes: required2,
          enough,
          problem: enough === !1 ? "worktree_disk_full" : null
        };
      }
      requiredBytes(estimated) {
        return Math.ceil(estimated * 1.1) + (this.opts.reserveBytes ?? 200 * 1024 * 1024);
      }
      /**
       * WT-06 / ERR-07: read-only look at a project folder (never writes, so "cancel" leaves the
       * folder untouched).
       */
      async probeProject(accountId, projectRoot2) {
        let settings = await this.settings(accountId), defaultMode = settings.enabledByDefault ? "auto" : "project_dir", bin = await this.git.resolve(), base7 = {
          git: bin ? { available: !0, path: bin.path, source: bin.source, version: bin.version } : { available: !1 },
          kind: "unknown",
          repoRoot: null,
          subdir: "",
          headBranch: null,
          headCommit: null,
          lfs: { required: !1, ready: null },
          defaultMode,
          location: null,
          include: null,
          initPreview: null
        };
        if (!bin)
          return findDotGit(projectRoot2) || (base7.initPreview = await previewInit(projectRoot2)), base7;
        let repo;
        try {
          repo = await this.repoInfo(projectRoot2);
        } catch (err) {
          return isWorktreeError(err, "git_dubious_ownership") ? { ...base7, kind: "untrusted" } : base7;
        }
        if (!repo) return { ...base7, kind: "not_repository", initPreview: await previewInit(projectRoot2) };
        let required2 = this.requiresLfs(repo.top), probe = {
          ...base7,
          kind: repo.head ? "repository" : "no_commits",
          repoRoot: repo.top,
          subdir: repo.subdir,
          headBranch: repo.headBranch,
          headCommit: repo.head,
          lfs: { required: required2, ready: required2 ? await this.lfsReady(repo.top) : null }
        };
        if (!repo.head)
          return probe.initPreview = await previewInit(repo.top), probe;
        probe.location = await this.locationPreview(settings, repo);
        try {
          let inc = await listIncludeCandidates(this.git, repo.top, this.platform);
          probe.include = { present: inc.present, candidates: inc.candidates.length, notIgnored: inc.notIgnored.length, rejected: inc.rejected };
        } catch {
          probe.include = null;
        }
        return probe;
      }
      /**
       * B4/B6 read-only folder check: determines if this folder is inside a valid Git repo (empty `.git`
       * dirs are NOT repos) and, when not, scans 1 level of direct subdirectories (no symlinks/junctions,
       * no git execution, 1.5s budget, up to 50 repos sorted by mtime desc) to detect container dirs.
       */
      async probeFolderQuick(accountId, folderPath) {
        let settings = await this.settings(accountId), abs = path94.resolve(folderPath), st2;
        try {
          st2 = fs77.lstatSync(abs);
        } catch {
          throw new WorkbenchError("PROJECT_DIR_INVALID", "folder does not exist");
        }
        if (st2.isSymbolicLink() || !st2.isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "folder is invalid");
        if (findDotGit(abs))
          return { isRepo: !0, defaultEnabled: settings.enabledByDefault, container: !1, repos: [], truncated: !1 };
        let CONTAINER_SCAN_BUDGET_MS = 1500, CONTAINER_REPO_LIMIT = 50, deadline = Date.now() + CONTAINER_SCAN_BUDGET_MS, truncated = !1, found = [], entries = [];
        try {
          entries = await fs77.promises.readdir(abs, { withFileTypes: !0 });
        } catch {
          entries = [];
        }
        for (let entry2 of entries) {
          if (Date.now() > deadline) {
            truncated = !0;
            break;
          }
          if (entry2.name === ".git" || entry2.name === "node_modules" || entry2.isSymbolicLink()) continue;
          let childPath = path94.join(abs, entry2.name), childStat;
          try {
            childStat = await fs77.promises.lstat(childPath);
          } catch {
            continue;
          }
          childStat.isSymbolicLink() || !childStat.isDirectory() || hasValidDotGitEntry(childPath) && found.push({ name: entry2.name, mtimeMs: childStat.mtimeMs });
        }
        found.sort((a, b) => b.mtimeMs - a.mtimeMs || a.name.localeCompare(b.name));
        let container = found.length >= 2;
        return found.length > CONTAINER_REPO_LIMIT && (truncated = !0), {
          isRepo: !1,
          defaultEnabled: settings.enabledByDefault,
          container,
          repos: container ? found.slice(0, CONTAINER_REPO_LIMIT) : [],
          truncated: container ? truncated : !1
        };
      }
      /**
       * WT-06 "initialize repository": `git init` (when needed) and a first commit of the folder
       * (respecting any .gitignore), only with `confirm: true`. Without it nothing is written.
       */
      /** S-02 ③ `GET /worktrees/trust?projectId=`: what in this repository needs the user's trust. */
      async trustView(accountId, projectId, projectRoot2) {
        return this.trust ? this.trust.view(accountId, projectId, path94.resolve(projectRoot2)) : { projectId, isRepo: !!findDotGit(projectRoot2), required: !1, trusted: !0, fingerprint: null, trustedAt: null, findings: [] };
      }
      /**
       * S-02 ③ `worktree.trust_repo`: the user confirmed the findings the card showed. `fingerprint`
       * (when given) must still match, otherwise CONFIRMATION_REQUIRED hint `repo_trust_changed`.
       */
      async trustRepository(accountId, projectRoot2, input2) {
        if (input2.confirm !== !0) throw new WorkbenchError("CONFIRMATION_REQUIRED", "trusting a repository needs confirm: true", { hint: "confirmation_required" });
        if (!this.trust) return { trusted: !0, fingerprint: null, trustedAt: this.nowIso() };
        let r = await this.trust.trust(accountId, path94.resolve(projectRoot2), input2.fingerprint);
        if ("changed" in r) throw new WorkbenchError("CONFIRMATION_REQUIRED", "the repository configuration changed after it was shown; review it again", { hint: "repo_trust_changed" });
        return this.logger.info?.(`[workbench] repository configuration trusted by the user ${summarizePath(projectRoot2)}`), { trusted: !0, fingerprint: r.fingerprint, trustedAt: r.trustedAt };
      }
      async initRepository(accountId, projectRoot2, opts = {}) {
        if (opts.confirm !== !0) throw worktreeError("confirmation_required", "initializing a repository needs an explicit confirmation");
        let repo = await this.repoInfo(projectRoot2);
        if (repo?.head) {
          let files = await this.countTracked(repo.top);
          return { repoRoot: repo.top, commit: repo.head, files, alreadyInitialized: !0 };
        }
        if (!repo) {
          try {
            await this.git.run(["init"], { cwd: projectRoot2, timeoutMs: 3e4 });
          } catch (err) {
            throw gitFailureToError(err, "worktree_create_failed", "git init failed");
          }
          if (repo = await this.repoInfo(projectRoot2), !repo) throw worktreeError("worktree_create_failed", "git init did not create a repository", { detail: summarizePath(projectRoot2) });
        }
        let identity2 = [], name40 = (await this.git.run(["config", "--get", "user.name"], { cwd: repo.top, okCodes: [1] })).stdout.trim(), email3 = (await this.git.run(["config", "--get", "user.email"], { cwd: repo.top, okCodes: [1] })).stdout.trim();
        name40 || identity2.push("-c", "user.name=Fluxgate Workbench"), email3 || identity2.push("-c", "user.email=workbench@localhost");
        try {
          await this.git.run(["add", "-A"], { cwd: repo.top, timeoutMs: 3e5 }), await this.git.run([...identity2, "-c", "commit.gpgsign=false", "commit", "--no-verify", "--allow-empty", "-q", "-m", "Initial commit"], { cwd: repo.top, timeoutMs: 3e5 });
        } catch (err) {
          throw gitFailureToError(err, "worktree_create_failed", "the first commit failed");
        }
        let after2 = await this.repoInfo(projectRoot2);
        if (!after2?.head) throw worktreeError("worktree_create_failed", "the first commit failed");
        return { repoRoot: after2.top, commit: after2.head, files: await this.countTracked(after2.top), alreadyInitialized: !1 };
      }
      async countTracked(top) {
        return (await this.git.run(["ls-files", "-z"], { cwd: top, timeoutMs: 6e4, maxBuffer: 268435456 })).stdout.split("\0").filter(Boolean).length;
      }
      /** WT-04: whether a branch prefix gives valid branch names (pure rules + git when available). */
      async checkBranchPrefix(prefix, cwd = process.cwd()) {
        let example = `${prefix}session-1a2b3c`;
        return isValidBranchName(example) ? await this.git.resolve() && (await this.git.run(["check-ref-format", "--branch", example], { cwd, okCodes: [1, 128] })).code !== 0 ? { ok: !1, example } : { ok: !0, example } : { ok: !1, example };
      }
      /** WT-03: read-only check of a candidate location for the settings page. */
      async checkLocation(root2) {
        if (!isLocalAbsolutePath2(root2, this.platform)) return { ok: !1, problem: "worktree_location_invalid", volume: null, freeBytes: null, totalBytes: null, exists: !1 };
        let abs = path94.resolve(root2), exists2 = !1;
        try {
          if (!fs77.statSync(abs).isDirectory()) return { ok: !1, problem: "worktree_location_unwritable", volume: volumeOf(abs, this.platform), freeBytes: null, totalBytes: null, exists: !0 };
          exists2 = !0;
        } catch {
          exists2 = !1;
        }
        let space = null;
        try {
          space = await this.disk(abs);
        } catch {
          space = null;
        }
        return space ? { ok: !0, problem: null, volume: space.volume, freeBytes: space.freeBytes, totalBytes: space.totalBytes, exists: exists2 } : { ok: !1, problem: "worktree_location_invalid", volume: volumeOf(abs, this.platform), freeBytes: null, totalBytes: null, exists: exists2 };
      }
      // ── session preparation (WT-01 .. WT-05) ─────────────────────────────────
      /**
       * C2 hook `prepareSession`: decide the session's working folder before it starts.
       * Idempotent per session; never moves an existing session (WT-02).
       */
      prepareSession(req2) {
        let key = `${req2.accountId}\0${req2.sessionId}`, running = this.inflight.get(key);
        if (running) return running;
        let p = this.prepare(req2).finally(() => this.inflight.delete(key));
        return this.inflight.set(key, p), p;
      }
      async prepare(req2) {
        let existing = this.store.getBySession(req2.accountId, req2.sessionId);
        if (existing) {
          if (req2.mode === "project_dir" || existing.state !== "active")
            throw worktreeError("worktree_already_prepared", "this session already has its working folder; it is not moved", { detail: summarizePath(existing.path) });
          return { cwd: existing.cwd, worktreePath: existing.path, branch: existing.branch, baseRef: existing.baseRef, notice: null, include: null };
        }
        let projectRoot2 = path94.resolve(req2.projectRoot), direct = { cwd: projectRoot2, worktreePath: null, branch: null, baseRef: null, notice: null, include: null }, settings = await this.settings(req2.accountId), explicit = req2.mode !== void 0;
        if ((req2.mode ?? (settings.enabledByDefault ? "auto" : "project_dir")) === "project_dir") return direct;
        if (!await this.git.resolve()) {
          if (!explicit) return { ...direct, notice: findDotGit(projectRoot2) ? "git_unavailable" : "not_git_repository" };
          throw worktreeError("git_unavailable", "Git is not available (no bundled git and none on PATH); install Git or use the project folder directly");
        }
        let repo = await this.repoInfo(projectRoot2);
        if (!repo) {
          if (!explicit) return { ...direct, notice: "not_git_repository" };
          throw worktreeError("not_git_repository", "this folder is not a Git repository: initialize one, use the folder directly, or cancel", { detail: summarizePath(projectRoot2) });
        }
        if (!repo.head) {
          if (!explicit) return { ...direct, notice: "repo_has_no_commits" };
          throw worktreeError("repo_has_no_commits", "this repository has no commit yet, so there is nothing to branch from");
        }
        let usesLfs = this.requiresLfs(repo.top);
        if (usesLfs && !await this.lfsReady(repo.top))
          throw worktreeError("git_lfs_missing", "this repository uses Git LFS: install Git LFS and run `git lfs install`, or use the project folder directly");
        if (!(await this.checkBranchPrefix(settings.branchPrefix, repo.top)).ok)
          throw worktreeError("invalid_branch_prefix", "the branch prefix does not give a valid Git branch name", { detail: settings.branchPrefix });
        if (!await this.trusted(req2.accountId, repo.top))
          return this.logger.warn(`[workbench] repository configuration not trusted yet; no worktree for ${summarizePath(repo.top)}`), { ...direct, notice: "repo_untrusted" };
        let loc = this.location(settings, repo);
        return this.mutex.run(pathKey(repo.commonDir, this.platform), () => this.create(req2, repo, loc, settings.branchPrefix, usesLfs));
      }
      async create(req2, repo, loc, prefix, usesLfs) {
        let base7 = repo.head, estimated = await this.estimateCheckoutBytes(repo.top, base7).catch(() => 0), required2 = this.requiredBytes(estimated), space;
        try {
          space = await this.disk(loc.container);
        } catch (err) {
          throw worktreeError("worktree_location_unwritable", "the worktree location cannot be read", { detail: summarizePath(loc.container), cause: err });
        }
        if (space.freeBytes < required2)
          throw worktreeError("worktree_disk_full", `not enough free space on ${space.volume} for the worktree`, { detail: `required=${required2} free=${space.freeBytes} volume=${space.volume}` });
        let createdDirs = mkdirTracked(loc.container);
        if (!createdDirs) throw worktreeError("worktree_location_unwritable", "the worktree location cannot be created", { detail: summarizePath(loc.container) });
        let rollbackDirs = () => {
          for (let d of [...createdDirs].reverse())
            try {
              fs77.rmdirSync(d);
            } catch {
            }
        };
        try {
          let probe = path94.join(loc.container, `.fluxgate-write-probe-${randomBytes13(4).toString("hex")}`);
          fs77.writeFileSync(probe, ""), fs77.unlinkSync(probe), await this.opts.faults?.onStage?.("location_ready");
        } catch (err) {
          throw rollbackDirs(), isWorktreeError(err) ? err : worktreeError("worktree_location_unwritable", "the worktree location cannot be written", { detail: summarizePath(loc.container), cause: err });
        }
        let branch = "", dir = "", stem = `${slugify3(req2.title ?? "")}-${req2.sessionId.replace(/-/g, "").slice(0, 6)}`;
        try {
          for (let i = 1; i <= 50 && !dir; i++) {
            let candidate = i === 1 ? stem : `${stem}-${i}`, candidateDir = path94.join(loc.container, candidate);
            fs77.existsSync(candidateDir) || (await this.git.run(["show-ref", "--verify", "--quiet", `refs/heads/${prefix}${candidate}`], { cwd: repo.top, okCodes: [1] })).code === 0 || (branch = `${prefix}${candidate}`, dir = candidateDir);
          }
        } catch (err) {
          throw rollbackDirs(), gitFailureToError(err, "worktree_create_failed", "creating the worktree failed");
        }
        if (!dir)
          throw rollbackDirs(), worktreeError("worktree_create_failed", "no free worktree name found");
        let added = !1;
        try {
          let args = this.platform === "win32" ? ["-c", "core.longpaths=true"] : [];
          try {
            await this.git.run([...args, "worktree", "add", "--no-track", "-b", branch, dir, base7], { cwd: repo.top, timeoutMs: 6e5, usesLfs });
          } catch (err) {
            throw err instanceof GitCommandError && /cannot lock ref/i.test(err.stderr) && /exists/i.test(err.stderr) ? worktreeError("invalid_branch_prefix", "a branch with the prefix name already exists, so the prefix cannot be used as a folder", { detail: gitDetail(err.stderr) }) : err;
          }
          added = !0, await this.opts.faults?.onStage?.("worktree_added");
          let cwd = repo.subdir ? path94.join(dir, repo.subdir) : dir;
          repo.subdir && !fs77.existsSync(cwd) && fs77.mkdirSync(cwd, { recursive: !0 });
          let include = await copyWorktreeInclude({
            git: this.git,
            repoTop: repo.top,
            worktreeTop: dir,
            platform: this.platform,
            excludePrefixes: loc.kind === "project" ? [PROJECT_WORKTREE_DIR] : [],
            maxFiles: this.opts.includeLimits?.maxFiles,
            maxBytes: this.opts.includeLimits?.maxBytes
          });
          return await this.opts.faults?.onStage?.("include_copied"), loc.kind === "project" && this.excludeProjectLocation(repo.commonDir), this.store.create({
            accountId: req2.accountId,
            sessionId: req2.sessionId,
            projectId: req2.projectId,
            repoRoot: repo.top,
            gitCommonDir: repo.commonDir,
            path: dir,
            cwd,
            locationRoot: loc.root,
            locationKind: loc.kind,
            branch,
            baseRef: base7,
            baseLabel: repo.headBranch,
            includeCopied: include.copied.length,
            createdAt: this.nowIso()
          }), this.logger.info(`[workbench] worktree created ${summarizePath(dir)} (include: ${include.copied.length} copied, ${include.skipped.length} skipped)`), { cwd, worktreePath: dir, branch, baseRef: base7, notice: null, include: summarizeInclude(include) };
        } catch (err) {
          throw await this.rollbackCreate(repo.top, dir, added, { branch, base: base7 }), rollbackDirs(), err instanceof WorkbenchError ? err : gitFailureToError(err, "worktree_create_failed", "creating the worktree failed");
        }
      }
      /**
       * Undo a partial creation: registration and folder; `newBranch` (the branch this attempt
       * created) is deleted only while it still points at its base, so no commit can be lost.
       */
      async rollbackCreate(top, dir, added, newBranch) {
        if (added)
          try {
            await this.git.run(["worktree", "remove", "--force", dir], { cwd: top, timeoutMs: 12e4 });
          } catch {
          }
        if (fs77.existsSync(dir))
          try {
            fs77.rmSync(dir, { recursive: !0, force: !0, maxRetries: 3 });
          } catch {
          }
        try {
          await this.git.run(["worktree", "prune"], { cwd: top });
        } catch {
        }
        if (newBranch)
          try {
            let tip = (await this.git.run(["rev-parse", "-q", "--verify", `refs/heads/${newBranch.branch}`], { cwd: top, okCodes: [1] })).stdout.trim();
            tip && tip === newBranch.base && await this.git.run(["branch", "-D", newBranch.branch], { cwd: top });
          } catch {
          }
        fs77.existsSync(dir) && this.logger.warn(`[workbench] worktree rollback left a folder behind ${summarizePath(dir)}`);
      }
      /** Keep in-repository trees out of the main tree's status / search (local info/exclude, not committed). */
      excludeProjectLocation(commonDir) {
        let file4 = path94.join(commonDir, "info", "exclude"), line = `/${PROJECT_WORKTREE_DIR}/`;
        try {
          let current = fs77.existsSync(file4) ? fs77.readFileSync(file4, "utf8") : "";
          if (current.split(/\r?\n/).some((l2) => l2.trim() === line)) return;
          fs77.mkdirSync(path94.dirname(file4), { recursive: !0 }), fs77.appendFileSync(file4, `${current && !current.endsWith(`
`) ? `
` : ""}# Fluxgate workbench session worktrees
${line}
`);
        } catch (err) {
          this.logger.warn("[workbench] could not add the worktree folder to info/exclude", err?.message);
        }
      }
      // ── views (WT-07) ────────────────────────────────────────────────────────
      async sessionsUsing(row) {
        if (!this.opts.sessions) return null;
        let list = await this.opts.sessions.listByProject(row.accountId, row.projectId), own = list.find((s) => s.id === row.sessionId) ?? null, sharing = list.filter((s) => s.id !== row.sessionId && (s.worktreePath && samePath3(s.worktreePath, row.path, this.platform) || isWithin(row.path, s.cwd, this.platform)));
        return { own, sharing };
      }
      retention(using) {
        if (!using || !using.own) return { retainFrom: null, dueAt: null, active: !0 };
        let all = [using.own, ...using.sharing];
        if (all.some((s) => !s.archivedAt)) return { retainFrom: null, dueAt: null, active: !0 };
        let latest = 0;
        for (let s of all)
          for (let t2 of [s.archivedAt, s.lastOpenedAt]) {
            let ms2 = t2 ? Date.parse(t2) : NaN;
            Number.isFinite(ms2) && ms2 > latest && (latest = ms2);
          }
        return latest ? { retainFrom: new Date(latest).toISOString(), dueAt: new Date(latest + this.retentionDays * DAY_MS2).toISOString(), active: !1 } : { retainFrom: null, dueAt: null, active: !1 };
      }
      async info(accountId, sessionId2) {
        let row = this.store.getBySession(accountId, sessionId2);
        return row ? this.view(row) : null;
      }
      async listForProject(accountId, projectId) {
        return Promise.all(this.store.listByAccount(accountId, { projectId }).map((r) => this.view(r)));
      }
      async view(row) {
        let ret3 = this.retention(await this.sessionsUsing(row).catch(() => null));
        return {
          sessionId: row.sessionId,
          projectId: row.projectId,
          path: row.path,
          cwd: row.cwd,
          branch: row.branch,
          baseRef: row.baseRef,
          baseLabel: row.baseLabel,
          state: row.state,
          exists: fs77.existsSync(row.path),
          locationKind: row.locationKind,
          volume: volumeOf(row.path, this.platform),
          createdAt: row.createdAt,
          removedAt: row.removedAt,
          decision: row.decision,
          cleanup: { retainFrom: ret3.retainFrom, dueAt: ret3.dueAt, note: row.cleanupNote }
        };
      }
      /** WT-07: measured usage of the tree plus free space on its volume (cached for 60 s). */
      async usage(accountId, sessionId2, opts = {}) {
        let row = this.store.getBySession(accountId, sessionId2);
        if (!row) throw worktreeError("no_worktree", "this session has no worktree");
        let key = `${accountId}\0${sessionId2}`, cached3 = this.usageCache.get(key);
        if (!opts.refresh && cached3 && Date.now() - cached3.at < 6e4) return cached3.view;
        let exists2 = fs77.existsSync(row.path), usage = exists2 ? await measureUsage(row.path, this.opts.usageLimits) : { bytes: 0, files: 0, dirs: 0, links: 0, partial: !1 }, space = null;
        try {
          space = await this.disk(row.path);
        } catch {
          space = null;
        }
        let view = {
          ...usage,
          sessionId: sessionId2,
          path: row.path,
          exists: exists2,
          volume: space?.volume ?? volumeOf(row.path, this.platform),
          freeBytes: space?.freeBytes ?? null,
          totalBytes: space?.totalBytes ?? null,
          lowSpace: space ? space.freeBytes < Math.max(LOW_SPACE_BYTES, space.totalBytes * 0.05) : !1,
          measuredAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        return this.usageCache.set(key, { at: Date.now(), view }), view;
      }
      // ── archive protection (WT-08) ───────────────────────────────────────────
      async inspect(row) {
        if (!fs77.existsSync(row.path)) return { risk: "missing", tracked: [], untracked: [], fingerprint: null, commitsAhead: null };
        if (!await this.trusted(row.accountId, row.repoRoot))
          return this.logger.warn(`[workbench] repository configuration not trusted; worktree status skipped ${summarizePath(row.path)}`), { risk: "unknown", tracked: [], untracked: [], fingerprint: null, commitsAhead: null };
        try {
          let status2 = await this.git.run(["status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignore-submodules=none"], { cwd: row.path, timeoutMs: 12e4, maxBuffer: 268435456 }), head2 = (await this.git.run(["rev-parse", "-q", "--verify", "HEAD"], { cwd: row.path, okCodes: [1] })).stdout.trim(), ahead = null;
          try {
            let r = await this.git.run(["rev-list", "--count", `${row.baseRef}..HEAD`], { cwd: row.path });
            ahead = Number(r.stdout.trim()), Number.isFinite(ahead) || (ahead = null);
          } catch {
            ahead = null;
          }
          let parsed = parsePorcelainZ2(status2.stdout);
          return { risk: parsed.tracked.length > 0 ? "tracked" : parsed.untracked.length > 0 ? "untracked_only" : "none", tracked: parsed.tracked, untracked: parsed.untracked, fingerprint: statusFingerprint(head2, status2.stdout), commitsAhead: ahead };
        } catch (err) {
          return this.logger.warn(`[workbench] worktree status failed ${summarizePath(row.path)}`, err instanceof GitCommandError ? err.reason : err?.message), { risk: "unknown", tracked: [], untracked: [], fingerprint: null, commitsAhead: null };
        }
      }
      /** WT-08: what archiving would put at risk, for the confirmation dialog. */
      async archiveCheck(accountId, sessionId2) {
        let row = this.store.getBySession(accountId, sessionId2), empty = {
          sessionId: sessionId2,
          hasWorktree: !1,
          path: null,
          branch: null,
          risk: "none",
          tracked: [],
          untracked: [],
          trackedCount: 0,
          untrackedCount: 0,
          truncated: !1,
          commitsAhead: null,
          fingerprint: null,
          sharedWithActiveSessions: 0,
          needsConfirmation: !1,
          retentionDays: this.retentionDays
        };
        if (!row || row.state !== "active") return { ...empty, hasWorktree: !!row, path: row?.path ?? null, branch: row?.branch ?? null, risk: row ? "missing" : "none" };
        let result2 = await this.inspect(row), using = await this.sessionsUsing(row).catch(() => null), shared3 = using ? using.sharing.filter((s) => !s.archivedAt).length : 0, dirty = result2.risk === "tracked" || result2.risk === "untracked_only" || result2.risk === "unknown";
        return {
          sessionId: sessionId2,
          hasWorktree: !0,
          path: row.path,
          branch: row.branch,
          risk: result2.risk,
          tracked: result2.tracked.slice(0, LIST_LIMIT),
          untracked: result2.untracked.slice(0, LIST_LIMIT),
          trackedCount: result2.tracked.length,
          untrackedCount: result2.untracked.length,
          truncated: result2.tracked.length > LIST_LIMIT || result2.untracked.length > LIST_LIMIT,
          commitsAhead: result2.commitsAhead,
          fingerprint: result2.fingerprint,
          sharedWithActiveSessions: shared3,
          needsConfirmation: dirty && shared3 === 0,
          retentionDays: this.retentionDays
        };
      }
      /**
       * WT-08: the user's choice in the archive dialog. `keep` archives and keeps every change (the
       * tree is then never deleted automatically while dirty); `discard` must carry the fingerprint
       * of the list the user saw. Used by the next `session.archive` within the TTL.
       */
      async recordArchiveDecision(accountId, sessionId2, input2) {
        let row = this.store.getBySession(accountId, sessionId2);
        if (!row || row.state !== "active") throw worktreeError("no_worktree", "this session has no worktree");
        let current = await this.inspect(row);
        if (input2.decision === "discard" && (!current.fingerprint || input2.fingerprint !== current.fingerprint))
          throw worktreeError("worktree_changes_changed", "the changes in the worktree changed since they were shown; review them again");
        return this.store.update(accountId, row.id, { decision: input2.decision, decisionFingerprint: current.fingerprint, decisionState: "pending", decisionAt: this.nowIso() }), { decision: input2.decision, fingerprint: current.fingerprint };
      }
      /**
       * Existing SessionService hook `beforeArchive` (runs after the engine stopped). A clean tree
       * archives directly; a dirty one needs a fresh decision from the archive dialog, otherwise the
       * archive is refused with hint `worktree_uncommitted_changes` and nothing changes.
       */
      async beforeArchive(record4) {
        let row = this.store.getBySession(record4.accountId, record4.id);
        if (!row || row.state !== "active") return;
        let check3 = await this.archiveCheck(record4.accountId, record4.id);
        if (!check3.needsConfirmation) {
          this.store.update(record4.accountId, row.id, { decision: null, decisionFingerprint: check3.fingerprint, decisionState: "applied", decisionAt: this.nowIso() });
          return;
        }
        let ttl = this.opts.decisionTtlMs ?? 10 * 6e4, at2 = row.decisionAt ? Date.parse(row.decisionAt) : NaN;
        if (!(row.decisionState === "pending" && Number.isFinite(at2) && this.now().getTime() - at2 <= ttl) || !row.decision)
          throw worktreeError(
            "worktree_uncommitted_changes",
            "the worktree has uncommitted changes; review them before archiving",
            { detail: `risk=${check3.risk} tracked=${check3.trackedCount} untracked=${check3.untrackedCount}` }
          );
        if (row.decision === "discard" && row.decisionFingerprint !== check3.fingerprint)
          throw worktreeError("worktree_changes_changed", "the changes in the worktree changed since they were confirmed; review them again");
        this.store.update(record4.accountId, row.id, { decisionState: "applied" });
      }
      // ── removal, rebuild and cleanup (WT-09, SESS-09) ────────────────────────
      /**
       * Remove one managed tree. Verifies it is ours, inside its controlled root and still a
       * registered worktree (a `remove_failed` retry may find the registration already pruned by
       * the first, interrupted attempt; the location check still applies).
       */
      async removeTree(row, why) {
        if (!isWithin(row.locationRoot, row.path, this.platform) || samePath3(row.path, row.repoRoot, this.platform))
          throw worktreeError("worktree_not_managed", "refusing to remove a folder outside the worktree location");
        let exists2 = fs77.existsSync(row.path);
        if (exists2) {
          let registered = await this.registeredWorktrees(row.repoRoot);
          if (row.state !== "remove_failed" && !registered.some((p) => samePath3(p, row.path, this.platform)))
            throw worktreeError("worktree_not_managed", "the folder is not a registered worktree of this repository any more; it is left alone");
          try {
            let real2 = fs77.realpathSync(row.path), realRoot = fs77.existsSync(row.locationRoot) ? fs77.realpathSync(row.locationRoot) : row.locationRoot;
            if (!isWithin(realRoot, real2, this.platform)) throw worktreeError("worktree_not_managed", "the worktree resolves outside its location");
          } catch (err) {
            if (isWorktreeError(err)) throw err;
          }
        }
        await this.opts.releaseResources?.({ accountId: row.accountId, sessionId: row.sessionId, path: row.path }).catch((err) => {
          this.logger.warn(`[workbench] releasing resources before worktree removal failed ${summarizePath(row.path)}`, err?.message);
        });
        let tip = (await this.git.run(["rev-parse", "-q", "--verify", `refs/heads/${row.branch}`], { cwd: row.repoRoot, okCodes: [1] }).catch(() => ({ stdout: "" }))).stdout.trim();
        if (exists2) {
          try {
            await this.git.run(["worktree", "remove", "--force", row.path], { cwd: row.repoRoot, timeoutMs: 12e4 });
          } catch (err) {
            this.logger.warn(`[workbench] git worktree remove failed ${summarizePath(row.path)}; trying fallback`, err instanceof GitCommandError ? err.reason : "");
          }
          if (fs77.existsSync(row.path)) {
            try {
              await this.git.run(["worktree", "prune"], { cwd: row.repoRoot });
            } catch {
            }
            try {
              fs77.rmSync(row.path, { recursive: !0, force: !0, maxRetries: 3 });
            } catch {
            }
          }
        }
        try {
          await this.git.run(["worktree", "prune"], { cwd: row.repoRoot });
        } catch {
        }
        if (fs77.existsSync(row.path))
          throw this.store.update(row.accountId, row.id, { state: "remove_failed", cleanupNote: "remove_failed" }), worktreeError("worktree_remove_failed", "the worktree folder could not be removed (files may be in use)", { detail: summarizePath(row.path) });
        let branchKept = !!tip;
        if (tip && tip === row.baseRef)
          try {
            await this.git.run(["branch", "-D", row.branch], { cwd: row.repoRoot }), branchKept = !1;
          } catch {
            branchKept = !0;
          }
        return this.store.update(row.accountId, row.id, { state: "removed", removedAt: this.nowIso(), cleanupNote: why === "cleanup" ? "cleaned" : "removed_by_user" }), this.usageCache.delete(`${row.accountId}\0${row.sessionId}`), this.logger.info(`[workbench] worktree removed (${why}) ${summarizePath(row.path)}${branchKept ? " branch kept" : ""}`), { branchKept };
      }
      async registeredWorktrees(repoRoot3) {
        return (await this.git.run(["worktree", "list", "--porcelain"], { cwd: repoRoot3 })).stdout.split(/\r?\n/).filter((l2) => l2.startsWith("worktree ")).map((l2) => path94.resolve(l2.slice(9)));
      }
      /**
       * Remove an archived session's tree now (free disk space). A dirty tree needs the fingerprint
       * of the change list the user confirmed to discard.
       */
      async removeNow(accountId, sessionId2, input2 = {}) {
        let row = this.store.getBySession(accountId, sessionId2);
        if (!row || row.state === "removed") throw worktreeError("no_worktree", "this session has no worktree on disk");
        let using = await this.sessionsUsing(row);
        if (!using?.own) throw worktreeError("session_not_archived", "the session could not be found");
        if (!using.own.archivedAt) throw worktreeError("session_not_archived", "archive the session before removing its worktree");
        if (using.sharing.some((s) => !s.archivedAt)) throw worktreeError("worktree_in_use", "another active session still works in this worktree");
        return this.mutex.run(pathKey(row.gitCommonDir, this.platform), async () => {
          if (row.state === "remove_failed") return this.removeTree(row, "remove_now");
          let check3 = await this.inspect(row);
          if (check3.risk === "unknown") throw worktreeError("worktree_uncommitted_changes", "the worktree state could not be read; it is not removed");
          if (check3.risk === "tracked" || check3.risk === "untracked_only") {
            if (!input2.fingerprint) throw worktreeError("worktree_uncommitted_changes", "the worktree has uncommitted changes; confirm discarding them first", { detail: `risk=${check3.risk}` });
            if (input2.fingerprint !== check3.fingerprint) throw worktreeError("worktree_changes_changed", "the changes changed since they were confirmed; review them again");
          }
          return this.removeTree(row, "remove_now");
        });
      }
      /**
       * SESS-09: rebuild a cleaned-up tree at the SAME path (so the session's folder does not
       * change), from the kept branch or, when it was deleted, from the original base commit.
       */
      async recreate(accountId, sessionId2) {
        let row = this.store.getBySession(accountId, sessionId2);
        if (!row) throw worktreeError("no_worktree", "this session has no worktree");
        if (row.state === "active" && fs77.existsSync(row.path))
          return { cwd: row.cwd, worktreePath: row.path, branch: row.branch, baseRef: row.baseRef, notice: null, include: null };
        if (!fs77.existsSync(row.repoRoot)) throw worktreeError("worktree_create_failed", "the original repository folder is gone", { detail: summarizePath(row.repoRoot) });
        if (fs77.existsSync(row.path)) throw worktreeError("worktree_not_managed", "a folder already exists where the worktree was; it is left alone", { detail: summarizePath(row.path) });
        if (!await this.trusted(accountId, row.repoRoot))
          throw worktreeError("repo_untrusted", "this repository's own Git configuration runs programs; confirm that you trust it before the worktree is rebuilt", { detail: summarizePath(row.repoRoot) });
        return this.mutex.run(pathKey(row.gitCommonDir, this.platform), async () => {
          let usesLfs = this.requiresLfs(row.repoRoot);
          if (usesLfs && !await this.lfsReady(row.repoRoot)) throw worktreeError("git_lfs_missing", "this repository uses Git LFS: install Git LFS and run `git lfs install`");
          let createdDirs = mkdirTracked(path94.dirname(row.path));
          if (createdDirs === null) throw worktreeError("worktree_location_unwritable", "the worktree location cannot be created", { detail: summarizePath(row.path) });
          try {
            await this.git.run(["worktree", "prune"], { cwd: row.repoRoot });
          } catch {
          }
          let tip = (await this.git.run(["rev-parse", "-q", "--verify", `refs/heads/${row.branch}`], { cwd: row.repoRoot, okCodes: [1] })).stdout.trim(), args = this.platform === "win32" ? ["-c", "core.longpaths=true"] : [], createdBranch = !1;
          try {
            tip ? await this.git.run([...args, "worktree", "add", row.path, row.branch], { cwd: row.repoRoot, timeoutMs: 6e5, usesLfs }) : (await this.git.run([...args, "worktree", "add", "--no-track", "-b", row.branch, row.path, row.baseRef], { cwd: row.repoRoot, timeoutMs: 6e5, usesLfs }), createdBranch = !0), row.cwd !== row.path && !fs77.existsSync(row.cwd) && fs77.mkdirSync(row.cwd, { recursive: !0 });
            let include = await copyWorktreeInclude({
              git: this.git,
              repoTop: row.repoRoot,
              worktreeTop: row.path,
              platform: this.platform,
              excludePrefixes: row.locationKind === "project" ? [PROJECT_WORKTREE_DIR] : [],
              maxFiles: this.opts.includeLimits?.maxFiles,
              maxBytes: this.opts.includeLimits?.maxBytes
            });
            return this.store.update(accountId, row.id, {
              state: "active",
              removedAt: null,
              decision: null,
              decisionFingerprint: null,
              decisionState: null,
              decisionAt: null,
              cleanupNote: "recreated",
              includeCopied: include.copied.length
            }), this.logger.info(`[workbench] worktree recreated ${summarizePath(row.path)}`), { cwd: row.cwd, worktreePath: row.path, branch: row.branch, baseRef: row.baseRef, notice: null, include: summarizeInclude(include) };
          } catch (err) {
            await this.rollbackCreate(row.repoRoot, row.path, !0, createdBranch ? { branch: row.branch, base: row.baseRef } : null);
            for (let d of [...createdDirs].reverse())
              try {
                fs77.rmdirSync(d);
              } catch {
              }
            throw err instanceof WorkbenchError ? err : gitFailureToError(err, "worktree_create_failed", "rebuilding the worktree failed");
          }
        });
      }
      /**
       * WT-09: one cleanup pass. A tree is removed only when every session using it is archived,
       * the later of archive / last-open time is at least `retentionDays` ago, and it is clean or
       * its discard confirmation still matches the current change list. Logs carry summaries only.
       */
      runCleanup(opts = {}) {
        return this.cleanupRunning ? this.cleanupRunning : (this.cleanupRunning = this.cleanupPass(opts.now ?? this.now()).finally(() => {
          this.cleanupRunning = null;
        }), this.cleanupRunning);
      }
      async cleanupPass(now5) {
        let report = { checked: 0, removed: [], kept: [], failed: [] };
        for (let row of this.store.listForCleanup()) {
          report.checked++;
          let summary = summarizePath(row.path), keep = (reason, note = !0) => {
            report.kept.push({ sessionId: row.sessionId, path: summary, reason }), note && this.store.update(row.accountId, row.id, { cleanupNote: reason, cleanupCheckedAt: now5.toISOString() });
          };
          try {
            let using = await this.sessionsUsing(row);
            if (!using) {
              keep("session_lookup_missing", !1);
              continue;
            }
            if (!using.own) {
              keep("session_missing");
              continue;
            }
            let ret3 = this.retention(using);
            if (ret3.active) {
              keep("session_active", !1);
              continue;
            }
            if (!ret3.dueAt || now5.getTime() < Date.parse(ret3.dueAt)) {
              keep("retention", !1);
              continue;
            }
            let result2 = await this.mutex.run(pathKey(row.gitCommonDir, this.platform), async () => {
              if (row.state === "remove_failed") return { removed: await this.removeTree(row, "cleanup") };
              let check3 = await this.inspect(row);
              return check3.risk === "unknown" ? { kept: "status_unknown" } : (check3.risk === "tracked" || check3.risk === "untracked_only") && !(row.decision === "discard" && row.decisionState === "applied" && row.decisionFingerprint === check3.fingerprint) ? { kept: "unconfirmed_changes" } : { removed: await this.removeTree(row, "cleanup") };
            });
            result2.kept ? keep(result2.kept) : result2.removed && report.removed.push({ sessionId: row.sessionId, path: summary, branchKept: result2.removed.branchKept });
          } catch (err) {
            let reason = err instanceof WorkbenchError && err.hint ? err.hint : "error";
            report.failed.push({ sessionId: row.sessionId, path: summary, reason });
            try {
              this.store.update(row.accountId, row.id, { cleanupNote: reason, cleanupCheckedAt: now5.toISOString() });
            } catch {
            }
            this.logger.warn(`[workbench] worktree cleanup failed ${summary}: ${reason}`);
          }
        }
        return (report.removed.length || report.failed.length) && this.logger.info(`[workbench] worktree cleanup: ${report.removed.length} removed, ${report.kept.length} kept, ${report.failed.length} failed`), report;
      }
      // ── privacy: clear local data (POLISH-3-DESK) ──────────────────────────
      /**
       * The trees this app created that are still registered, for the clear's plan and result.
       * Read-only and without git: the clear deletes NO worktree (clean or not; user code and
       * git-ignored files such as .env live there), it only lists them as kept. The archive cleanup
       * (runCleanup / removeNow) is unchanged.
       * Security follow-up item 7: path and branch name are listed only for `accountId` (the current
       * account); the trees of other accounts on this machine are only counted (`others`).
       */
      localDataTrees(accountId) {
        let rows = this.store.listForCleanup(), mine = rows.filter((row) => row.accountId === accountId);
        return { trees: mine.map((row) => ({ path: row.path, branch: row.branch, exists: fs77.existsSync(row.path) })), others: rows.length - mine.length };
      }
      /** Periodic cleanup (first pass after `initialDelayMs`); timers are unref'd. */
      startCleanup(opts = {}) {
        this.stopCleanup();
        let interval = opts.intervalMs ?? 360 * 60 * 1e3, tick = () => {
          this.runCleanup().catch((err) => this.logger.warn("[workbench] worktree cleanup pass failed", err?.message));
        }, first2 = setTimeout(() => {
          tick(), this.cleanupTimer = setInterval(tick, interval), this.cleanupTimer.unref?.();
        }, opts.initialDelayMs ?? 6e4);
        return first2.unref?.(), this.cleanupTimer = first2, { stop: () => this.stopCleanup() };
      }
      stopCleanup() {
        this.cleanupTimer && (clearTimeout(this.cleanupTimer), clearInterval(this.cleanupTimer), this.cleanupTimer = null);
      }
    };
    HEAVY_DIRS = /* @__PURE__ */ new Set(["node_modules", ".venv", "venv", "target", "dist", "build", ".next", ".nuxt", ".output"]);

export { DAY_MS2, DEFAULT_RETENTION_DAYS, HEAVY_DIRS, KeyedMutex, LIST_LIMIT, LOW_SPACE_BYTES, PROJECT_WORKTREE_DIR, WorktreeService, findDotGit, hasValidDotGitEntry, mkdirTracked, pathKeyHash, previewInit, summarizeInclude };
