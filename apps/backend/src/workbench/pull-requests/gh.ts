// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STRIP_ENV_PATTERNS } from "../env";
import { gitCommand, sanitizeGitRepositoryEnv } from "../worktree/git";
import { createdPullRequests } from "./session-prs";

import { execFile as execFile5 } from "node:child_process";
import { promisify as promisify2 } from "node:util";
function isStrippedKey(key) {
  return !GH_KEEP_ENV_RE.test(key) && STRIP_ENV_PATTERNS.some((re6) => re6.test(key));
}
function ghChildEnv(base7 = process.env, extra = {}) {
  let env2 = {};
  for (let source of [base7, extra])
    for (let [key, value] of Object.entries(sanitizeGitRepositoryEnv(source)))
      isStrippedKey(key) || (env2[key] = value);
  return { ...env2, ...GH_FIXED_ENV };
}
function classifyGhFailure(stderr, exitCode) {
  let s = stderr.toLowerCase();
  if (s.includes("must first push the current branch")) return "not_pushed";
  if (s.includes("no commits between")) return "no_commits";
  if (s.includes("same as base branch") || s.includes("must be on a branch named differently") || s.includes("not on any branch")) return "no_work_branch";
  return s.includes("not logged") || s.includes("not authenticated") || s.includes("gh auth login") ? "not_authenticated" : s.includes("failed to push") || s.includes("rejected") || s.includes("remote: error") ? "push_failed" : s.includes("auto-merge is not enabled") || s.includes("auto merge") || s.includes("branch protection") ? "automerge_unsupported" : s.includes("already has an open pull request") || s.includes("already exists") ? "pr_already_exists" : s.includes("connect") || s.includes("timeout") || s.includes("no such host") || s.includes("tls") || s.includes("network") ? "network_error" : exitCode === null || exitCode === 127 ? "not_found" : "unknown";
}
/** `bucket` is gh's own summary of the many check states: pass, fail, pending, skipping or cancel. */
function mapCheckStatus(bucket) {
  return { pass: "success", fail: "failed", skipping: "skipped", cancel: "cancelled" }[String(bucket).toLowerCase()] ?? "pending";
}
/** Host of a remote address, https or ssh (`git@host:owner/repo`); null for a local folder. */
function remoteHost(address) {
  return (/^(?:https?|ssh):\/\/(?:[^@/]*@)?([^:/]+)/i.exec(address) ?? /^[\w.-]+@([^:/]+):/.exec(address))?.[1].toLowerCase() ?? null;
}
let PUSH_TIMEOUT_MS = 12e4, OFFLINE_RE = /could not (?:resolve|connect)|failed to connect|connection (?:was )?(?:timed out|refused|reset|aborted)|operation timed out|SSL_ERROR_SYSCALL|unexpected eof|empty reply from server|network is unreachable/i, execFileAsync2, GH_KEEP_ENV_RE, GH_FIXED_ENV, GhError, ProcessGhClient;


    execFileAsync2 = promisify2(execFile5), GH_KEEP_ENV_RE = /^(HTTPS?_PROXY|ALL_PROXY|NO_PROXY)$/i, GH_FIXED_ENV = Object.freeze({
      GIT_CONFIG_COUNT: "2",
      GIT_CONFIG_KEY_0: "core.fsmonitor",
      GIT_CONFIG_VALUE_0: "false",
      // No hooks of the repository, neither with our git calls nor with those gh makes (like worktree/git.ts).
      GIT_CONFIG_KEY_1: "core.hooksPath",
      GIT_CONFIG_VALUE_1: "/dev/null",
      GIT_TERMINAL_PROMPT: "0",
      GH_PROMPT_DISABLED: "1"
    });
    GhError = class extends Error {
      reason;
      stderr;
      constructor(message, reason, stderr = "") {
        super(message), this.name = "GhError", this.reason = reason, this.stderr = stderr;
      }
    };
    ProcessGhClient = class {
      ghPath;
      remoteExec;
      extraEnv;
      defaultCwd;
      timeoutMs;
      constructor(opts = {}) {
        this.ghPath = opts.ghPath ?? "gh", this.remoteExec = opts.remoteExec, this.extraEnv = opts.env ?? {}, this.defaultCwd = opts.defaultCwd, this.timeoutMs = opts.timeoutMs ?? 3e4;
      }
      run(args, cwd) {
        return this.exec(this.ghPath, args, cwd, this.timeoutMs);
      }
      async exec(file, args, cwd, timeout) {
        let workDir = cwd ?? this.defaultCwd;
        if (this.remoteExec)
          return this.remoteExec([file, ...args], { cwd: workDir, env: ghChildEnv({}, this.extraEnv) });
        try {
          let result2 = await execFileAsync2(file === "git" ? await gitCommand() : file, args, {
            cwd: workDir,
            // S-06: explicit sanitized environment, never the inherited backend environment.
            env: ghChildEnv(process.env, this.extraEnv),
            timeout,
            windowsHide: !0,
            encoding: "utf8"
          });
          return { stdout: result2.stdout, stderr: result2.stderr };
        } catch (err) {
          let e10 = err, stderr = e10.stderr ?? "", exitCode = typeof e10.code == "number" ? e10.code : null;
          if (e10.code === "ENOENT" || typeof e10.code == "string" && e10.code === "ENOENT")
            throw new GhError(`${file} not found`, "not_found", "");
          if (e10.killed) throw new GhError(`${file} did not finish within ${timeout / 1e3} s`, "timeout", stderr);
          let reason = classifyGhFailure(stderr, exitCode);
          throw new GhError(`${file} exited with error (exit ${exitCode}): ${stderr.slice(0, 300)}`, reason, stderr);
        }
      }
      async isAvailable() {
        try {
          return await this.run(["--version"]), !0;
        } catch {
          return !1;
        }
      }
      async isAuthenticated() {
        try {
          let { stdout } = await this.run(["auth", "status"]);
          return stdout.includes("Logged in") || stdout.includes("oauth_token");
        } catch {
          return !1;
        }
      }
      async whoAmI() {
        try {
          let { stdout } = await this.run(["api", "user", "--jq", ".login"]);
          return stdout.trim() || null;
        } catch {
          return null;
        }
      }
      /** Trimmed output of a git command, or "" when it fails. */
      async git(args, cwd) {
        try {
          return (await this.exec("git", args, cwd, 1e4)).stdout.trim();
        } catch {
          return "";
        }
      }
      /**
       * Without a terminal gh refuses to create a pull request for a branch that is not fully pushed. Creating one
       * includes publishing that branch, so it is pushed here: only this branch, under its own name, never forced
       * and never the branch the pull request goes into.
       */
      async pushBranch(cwd, base) {
        let branch = await this.git(["symbolic-ref", "--quiet", "--short", "HEAD"], cwd);
        if (!branch) throw new GhError("no branch is checked out", "no_work_branch");
        let repo = JSON.parse((await this.run(["repo", "view", "--json", "url,defaultBranchRef"], cwd)).stdout || "{}"), target = repo.defaultBranchRef?.name, host = /^https:\/\/([\w.-]+)\//.exec(repo.url ?? "")?.[1];
        if (!target || !host) throw new GhError("the default branch of the repository is unknown", "unknown");
        if ([target, base, "main", "master"].includes(branch)) throw new GhError(`refusing to push ${branch}`, "no_work_branch");
        let remote = await this.pushRemote(cwd, branch, host);
        // "" (the remote branch was never fetched) says nothing, "0" means there is nothing to propose yet.
        if (await this.git(["rev-list", "--count", `refs/remotes/${remote}/${base || target}..HEAD`], cwd) === "0")
          throw new GhError("the branch has no new commits", "no_commits");
        // Over https as the account gh is logged in with, whatever git itself has stored. ssh ignores this.
        let helper = `credential.https://${host}.helper`, login = ["-c", `${helper}=`, "-c", `${helper}=!"${this.ghPath}" auth git-credential`];
        try {
          await this.exec("git", [...login, "push", "--set-upstream", remote, `HEAD:refs/heads/${branch}`], cwd, PUSH_TIMEOUT_MS);
        } catch (err) {
          if (!(err instanceof GhError) || ["not_found", "timeout"].includes(err.reason)) throw err;
          throw new GhError(err.message, OFFLINE_RE.test(err.stderr) ? "network_error" : "push_failed", err.stderr);
        }
        // gh looks here to see that the branch is pushed; a single-branch or shallow clone does not keep it.
        await this.git(["update-ref", `refs/remotes/${remote}/${branch}`, "HEAD"], cwd);
      }
      /** The remote the branch belongs to: what git is configured to use, else the user's own `origin`. */
      async pushRemote(cwd, branch, host) {
        let config = (key) => this.git(["config", "--get", key], cwd), remotes = (await this.git(["remote"], cwd)).split(/\r?\n/).filter(Boolean), usable = remotes;
        // Several remotes: only those on the host of the pull request. An ssh alias has no dot in its name.
        if (remotes.length > 1) {
          let hosts = await Promise.all(remotes.map(async (name40) => remoteHost(await config(`remote.${name40}.pushurl`) || await config(`remote.${name40}.url`))));
          usable = remotes.filter((_, i) => hosts[i] && (hosts[i] === host || hosts[i] === `ssh.${host}` || !hosts[i].includes(".")));
        }
        // A branch made from upstream/main names that remote too, but only as its starting point.
        let from = await config(`branch.${branch}.remote`), tracksItself = await config(`branch.${branch}.merge`) === `refs/heads/${branch}`;
        let wanted = await config(`branch.${branch}.pushRemote`) || await config("remote.pushDefault") || (tracksItself ? from : "");
        let remote = wanted ? usable.find((name40) => name40 === wanted) : ["origin", from].find((name40) => usable.includes(name40)) ?? (usable.length === 1 ? usable[0] : null);
        if (!remote) throw new GhError("no git remote to push this branch to", "push_failed");
        return remote;
      }
      async createPr(opts) {
        let args = ["pr", "create", "--title", opts.title, "--body", opts.body ?? ""], result2;
        opts.draft && args.push("--draft"), opts.base && args.push("--base", opts.base);
        try {
          result2 = await this.run(args, opts.cwd);
        } catch (err) {
          if (!(err instanceof GhError) || err.reason !== "not_pushed") throw err;
          await this.pushBranch(opts.cwd, opts.base), result2 = await this.run(args, opts.cwd);
        }
        // gh prints only the address; the rest is read back.
        let created3 = createdPullRequests(result2.stdout).at(-1);
        if (!created3)
          throw new GhError(`gh pr create: unexpected output: ${result2.stdout.slice(0, 200)}`, "unknown", result2.stderr);
        // The pull request exists from here on: a failed lookup must not look like a failed creation.
        let pr3 = await this.getPr(created3.url).catch(() => null);
        return {
          url: created3.url,
          number: created3.number,
          title: pr3?.title ?? opts.title,
          headBranch: pr3?.headBranch ?? await this.git(["symbolic-ref", "--quiet", "--short", "HEAD"], opts.cwd),
          baseBranch: pr3?.baseBranch ?? opts.base ?? ""
        };
      }
      async getPr(prUrl) {
        try {
          let { stdout } = await this.run([
            "pr",
            "view",
            prUrl,
            "--json",
            "url,number,title,state,headRefName,baseRefName,isDraft,autoMergeRequest,author"
          ]), data = JSON.parse(stdout);
          return {
            url: String(data.url),
            number: Number(data.number),
            title: String(data.title),
            state: data.state.toUpperCase(),
            headBranch: String(data.headRefName),
            baseBranch: String(data.baseRefName),
            author: data.author?.login ? String(data.author.login) : null,
            isDraft: !!data.isDraft,
            autoMergeEnabled: data.autoMergeRequest !== null && data.autoMergeRequest !== void 0
          };
        } catch (err) {
          if (err instanceof GhError && err.reason === "network_error") throw err;
          return null;
        }
      }
      async getChecks(prUrl) {
        let stdout;
        try {
          ({ stdout } = await this.run(["pr", "checks", prUrl, "--json", "name,state,bucket,link"]));
        } catch (err) {
          // A repository without checks is an error for gh, not for us.
          if (err instanceof GhError && /no checks reported/i.test(err.stderr)) return [];
          throw err;
        }
        return stdout.trim() ? JSON.parse(stdout).map((r, i) => ({
          name: String(r.name ?? `check-${i}`),
          runId: String(r.link || `${r.name}-${i}`),
          status: mapCheckStatus(r.bucket),
          conclusion: r.state ? String(r.state) : null,
          detailsUrl: r.link ? String(r.link) : null
        })) : [];
      }
      /** What reviewers wrote since then: summaries of reviews, comments on lines and comments in the conversation. */
      async getNewReviewComments(prUrl, since) {
        return (await Promise.all([this.newReviews(prUrl, since), this.newComments(prUrl, since, "pulls"), this.newComments(prUrl, since, "issues")])).flat();
      }
      async newComments(prUrl, since, kind) {
        let url = new URL(prUrl), [, owner, repo, , number] = url.pathname.split("/"), stdout;
        try {
          ({ stdout } = await this.run(["api", "--hostname", url.hostname, "--method", "GET", `repos/${owner}/${repo}/${kind}/${number}/comments`, "-f", `since=${new Date(since).toISOString()}`, "-f", "per_page=100", "--paginate", "--jq", ".[] | {id, body, path, line, author_association, created_at, user: {login: .user.login, type: .user.type}} | tojson"]));
        } catch (err) {
          // Offline: asked again as a whole. A token without access to this part leaves the other parts working.
          if (err instanceof GhError && ["network_error", "timeout"].includes(err.reason)) throw err;
          return [];
        }
        return stdout.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line)).filter((c10) => Date.parse(c10.created_at) > Date.parse(since)).map((c10) => ({
          id: `${kind === "pulls" ? "line" : "conversation"}:${c10.id}`,
          body: String(c10.body ?? ""),
          author: String(c10.user?.login ?? ""),
          authorAssociation: String(c10.author_association ?? "NONE"),
          isBot: c10.user?.type !== "User",
          submittedAt: String(c10.created_at),
          state: "COMMENTED",
          path: c10.path ? String(c10.path) : null,
          line: Number.isInteger(c10.line) ? c10.line : null
        }));
      }
      async newReviews(prUrl, since) {
        let { stdout } = await this.run(["pr", "view", prUrl, "--json", "reviews"]);
        if (!stdout.trim()) return [];
        let reviews = JSON.parse(stdout).reviews ?? [], sinceTs = new Date(since).getTime();
        return reviews.filter((r) => new Date(String(r.submittedAt ?? r.createdAt ?? 0)).getTime() > sinceTs).map((r) => {
          let actor = r.author ?? {};
          return {
            id: String(r.id ?? r.submittedAt ?? crypto.randomUUID()),
            body: String(r.body ?? ""),
            author: String(actor.login ?? ""),
            authorAssociation: String(r.authorAssociation ?? "NONE"),
            isBot: actor.type === "Bot" || actor.is_bot === !0 || String(actor.login ?? "").endsWith("[bot]"),
            submittedAt: String(r.submittedAt ?? r.createdAt ?? (/* @__PURE__ */ new Date()).toISOString()),
            state: String(r.state ?? "COMMENTED")
          };
        });
      }
      async disableAutoMerge(prUrl) {
        await this.run(["pr", "merge", prUrl, "--disable-auto"]);
      }
      async enableAutoMerge(prUrl, strategy) {
        let strategyFlag = strategy === "squash" ? "--squash" : strategy === "rebase" ? "--rebase" : "--merge";
        await this.run(["pr", "merge", prUrl, "--auto", strategyFlag]);
      }
    };

export { GH_FIXED_ENV, GH_KEEP_ENV_RE, GhError, ProcessGhClient, classifyGhFailure, execFileAsync2, ghChildEnv, isStrippedKey, mapCheckStatus };
