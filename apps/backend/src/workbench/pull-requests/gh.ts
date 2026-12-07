// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STRIP_ENV_PATTERNS } from "../env";
import { sanitizeGitRepositoryEnv } from "../worktree/git";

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
  return s.includes("not logged") || s.includes("not authenticated") || s.includes("gh auth login") ? "not_authenticated" : s.includes("failed to push") || s.includes("rejected") || s.includes("remote: error") ? "push_failed" : s.includes("auto-merge is not enabled") || s.includes("auto merge") || s.includes("branch protection") ? "automerge_unsupported" : s.includes("already has an open pull request") || s.includes("already exists") ? "pr_already_exists" : s.includes("connect") || s.includes("timeout") || s.includes("no such host") || s.includes("tls") || s.includes("network") ? "network_error" : exitCode === null || exitCode === 127 ? "not_found" : "unknown";
}
function mapCheckStatus(state2) {
  let s = state2.toLowerCase();
  return s === "pass" || s === "success" ? "success" : s === "fail" || s === "failure" || s === "error" ? "failed" : s === "cancel" || s === "cancelled" ? "cancelled" : s === "skip" || s === "skipped" ? "skipped" : "pending";
}
let execFileAsync2, GH_KEEP_ENV_RE, GH_FIXED_ENV, GhError, ProcessGhClient;


    execFileAsync2 = promisify2(execFile5), GH_KEEP_ENV_RE = /^(HTTPS?_PROXY|ALL_PROXY|NO_PROXY)$/i, GH_FIXED_ENV = Object.freeze({
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "core.fsmonitor",
      GIT_CONFIG_VALUE_0: "false",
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
      async run(args, cwd) {
        let workDir = cwd ?? this.defaultCwd;
        if (this.remoteExec)
          return this.remoteExec([this.ghPath, ...args], { cwd: workDir, env: ghChildEnv({}, this.extraEnv) });
        try {
          let result2 = await execFileAsync2(this.ghPath, args, {
            cwd: workDir,
            // S-06: explicit sanitized environment, never the inherited backend environment.
            env: ghChildEnv(process.env, this.extraEnv),
            timeout: this.timeoutMs,
            windowsHide: !0,
            encoding: "utf8"
          });
          return { stdout: result2.stdout, stderr: result2.stderr };
        } catch (err) {
          let e10 = err, stderr = e10.stderr ?? "", exitCode = typeof e10.code == "number" ? e10.code : null;
          if (e10.code === "ENOENT" || typeof e10.code == "string" && e10.code === "ENOENT")
            throw new GhError("gh binary not found", "not_found", "");
          let reason = classifyGhFailure(stderr, exitCode);
          throw new GhError(`gh exited with error (exit ${exitCode}): ${stderr.slice(0, 300)}`, reason, stderr);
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
      async createPr(opts) {
        let args = [
          "pr",
          "create",
          "--title",
          opts.title,
          "--body",
          opts.body ?? "",
          "--json",
          "url,number,title,headRefName,baseRefName"
        ];
        opts.draft && args.push("--draft"), opts.base && args.push("--base", opts.base);
        let { stdout, stderr } = await this.run(args, opts.cwd);
        if (!stdout.trim())
          throw new GhError("gh pr create returned empty output", classifyGhFailure(stderr, null), stderr);
        let data;
        try {
          data = JSON.parse(stdout);
        } catch {
          throw new GhError(`gh pr create: unexpected output: ${stdout.slice(0, 200)}`, "unknown", stderr);
        }
        return {
          url: String(data.url),
          number: Number(data.number),
          title: String(data.title),
          headBranch: String(data.headRefName),
          baseBranch: String(data.baseRefName)
        };
      }
      async getPr(prUrl) {
        try {
          let { stdout } = await this.run([
            "pr",
            "view",
            prUrl,
            "--json",
            "url,number,title,state,headRefName,baseRefName,isDraft,autoMergeRequest"
          ]), data = JSON.parse(stdout);
          return {
            url: String(data.url),
            number: Number(data.number),
            title: String(data.title),
            state: data.state.toUpperCase(),
            headBranch: String(data.headRefName),
            baseBranch: String(data.baseRefName),
            isDraft: !!data.isDraft,
            autoMergeEnabled: data.autoMergeRequest !== null && data.autoMergeRequest !== void 0
          };
        } catch (err) {
          if (err instanceof GhError && err.reason === "network_error") throw err;
          return null;
        }
      }
      async getChecks(prUrl) {
        let { stdout } = await this.run(["pr", "checks", prUrl, "--json", "name,state,completedAt,detailsUrl,link"]);
        return stdout.trim() ? JSON.parse(stdout).map((r, i) => ({
          name: String(r.name ?? `check-${i}`),
          runId: String(r.link ?? r.detailsUrl ?? `${r.name}-${i}`),
          status: mapCheckStatus(String(r.state ?? "pending")),
          conclusion: r.state != null ? String(r.state) : null,
          detailsUrl: r.detailsUrl ? String(r.detailsUrl) : null
        })) : [];
      }
      async getNewReviewComments(prUrl, since) {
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
      async enableAutoMerge(prUrl, strategy) {
        let strategyFlag = strategy === "squash" ? "--squash" : strategy === "rebase" ? "--rebase" : "--merge";
        await this.run(["pr", "merge", prUrl, "--auto", strategyFlag]);
      }
    };

export { GH_FIXED_ENV, GH_KEEP_ENV_RE, GhError, ProcessGhClient, classifyGhFailure, execFileAsync2, ghChildEnv, isStrippedKey, mapCheckStatus };
