// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildCiFixRequest, buildReviewFixRequest, normalizeAllowedReviewers, reviewCommentQualifies } from "./auto-fix";
import { GhError, ghChildEnv } from "./gh";
import { PrStore } from "./store";

import { execFile as execFile6 } from "node:child_process";
import { promisify as promisify3 } from "node:util";
function prRunnerKind(sessionRunnerKind) {
  let kind = (sessionRunnerKind ?? "").toLowerCase();
  return kind === "ssh" || kind.startsWith("ssh-") || kind.startsWith("ssh:") ? "ssh" : kind === "wsl" || kind.startsWith("wsl-") || kind.startsWith("wsl:") ? "wsl" : "local";
}
function isSafePrUrl(url2) {
  try {
    let u2 = new URL(url2);
    return u2.protocol === "https:" && !!u2.hostname && !u2.username && !u2.password;
  } catch {
    return !1;
  }
}
function computeOverallStatus(checks) {
  return checks.length === 0 ? "unknown" : checks.some((c10) => c10.status === "failed") ? "failed" : checks.some((c10) => c10.status === "pending") ? "pending" : checks.every((c10) => c10.status === "success" || c10.status === "skipped" || c10.status === "cancelled") ? "success" : "unknown";
}
function detectNewFailures(current, previous, alreadyFixed) {
  let fixedSet = new Set(alreadyFixed), prevById = new Map(previous.map((c10) => [checkId(c10), c10.status])), newFailed = [];
  for (let c10 of current) {
    if (c10.status !== "failed") continue;
    let id = checkId(c10);
    if (fixedSet.has(id)) continue;
    prevById.get(id) !== "failed" && newFailed.push(id);
  }
  return newFailed;
}
function checkId(c10) {
  return `${c10.name}::${c10.runId}`;
}
let execFileAsync3, PrError, ACTIVE_SESSION_STATES, POLL_INTERVAL_MS, REVIEW_POLL_INTERVAL_MS, PrService;



    execFileAsync3 = promisify3(execFile6), PrError = class extends Error {
      reason;
      detail;
      constructor(message, reason, detail) {
        super(message), this.name = "PrError", this.reason = reason, this.detail = detail ?? null;
      }
    }, ACTIVE_SESSION_STATES = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]);
    POLL_INTERVAL_MS = 3e4, REVIEW_POLL_INTERVAL_MS = 6e4, PrService = class {
      store;
      gh;
      sessions;
      triggerAutoFix;
      autoArchiveFn;
      onPrEvent;
      clock;
      pollIntervalMs;
      reviewPollIntervalMs;
      /** sessionId → timer handle for CI polling */
      pollingTimers = /* @__PURE__ */ new Map();
      /** sessionId → timer handle for review polling */
      reviewTimers = /* @__PURE__ */ new Map();
      gitCheckFn;
      constructor(opts) {
        this.store = new PrStore(opts.db), this.gh = opts.gh, this.sessions = opts.sessions, this.triggerAutoFix = opts.triggerAutoFix ?? (() => {
        }), this.autoArchiveFn = opts.autoArchive ?? (() => Promise.resolve()), this.onPrEvent = opts.onPrEvent ?? (() => {
        }), this.clock = opts.clock ?? (() => /* @__PURE__ */ new Date()), this.pollIntervalMs = opts.pollIntervalMs ?? POLL_INTERVAL_MS, this.reviewPollIntervalMs = opts.reviewPollIntervalMs ?? REVIEW_POLL_INTERVAL_MS, this.gitCheckFn = opts.gitCheck ?? ((cwd) => this.checkGitInCwd(cwd));
      }
      // -------------------------------------------------------------------------
      // PR-01: Create PR
      // -------------------------------------------------------------------------
      async createPr(accountId, sessionId2, opts) {
        let session = this.sessions.getSession(accountId, sessionId2), cwd = session.worktreePath ?? session.cwd, runnerKind = prRunnerKind(session.runnerKind);
        runnerKind === "ssh" || runnerKind === "wsl" ? await this.checkGhPrereqs(cwd, runnerKind) : (await this.gitCheckFn(cwd), await this.checkGhPrereqs(cwd, runnerKind));
        let result2;
        try {
          result2 = await this.gh.createPr({ cwd, title: opts.title, body: opts.body, draft: opts.draft, base: opts.base });
        } catch (err) {
          throw err instanceof GhError ? this.wrapGhError(err, runnerKind) : err;
        }
        if (!isSafePrUrl(result2.url))
          throw new PrError("gh returned a pull request URL that is not https", "unsafe_pr_url", result2.url.slice(0, 200));
        let record4 = this.store.create({
          accountId,
          sessionId: sessionId2,
          prUrl: result2.url,
          prNumber: result2.number,
          title: result2.title,
          headBranch: result2.headBranch,
          baseBranch: result2.baseBranch,
          prState: "open",
          runnerKind
        });
        return this.onPrEvent(accountId, {
          kind: "pr.created",
          sessionId: sessionId2,
          prUrl: result2.url,
          prNumber: result2.number,
          title: result2.title,
          headBranch: result2.headBranch,
          baseBranch: result2.baseBranch
        }), this.startPolling(accountId, sessionId2), record4;
      }
      async checkGitInCwd(cwd) {
        try {
          await execFileAsync3("git", ["rev-parse", "--git-dir"], {
            cwd,
            // S-06: explicit sanitized environment (no host secrets, no repository redirection).
            env: ghChildEnv(process.env),
            timeout: 5e3,
            windowsHide: !0,
            encoding: "utf8"
          });
        } catch {
          throw new PrError("No git repository in the session folder", "git_unavailable", cwd);
        }
      }
      async checkGhPrereqs(cwd, runnerKind) {
        if (!await this.gh.isAvailable()) {
          let hint = runnerKind === "ssh" ? "remote_install" : "install";
          throw new PrError(
            runnerKind === "ssh" ? "gh is not installed on the remote host; install it there first" : "gh CLI is not installed; install it from https://cli.github.com",
            runnerKind === "ssh" ? "gh_remote_unavailable" : "gh_unavailable",
            hint
          );
        }
        if (!await this.gh.isAuthenticated())
          throw new PrError(
            "Not logged in to GitHub; run `gh auth login` first",
            "gh_not_authenticated",
            "run_gh_auth_login"
          );
      }
      wrapGhError(err, runnerKind) {
        switch (err.reason) {
          case "not_found":
            return new PrError(err.message, runnerKind === "ssh" ? "gh_remote_unavailable" : "gh_unavailable");
          case "not_authenticated":
            return new PrError(err.message, "gh_not_authenticated");
          case "push_failed":
            return new PrError(err.message, "gh_push_failed", err.stderr.slice(0, 300));
          case "no_commits":
            return new PrError(err.message, "gh_no_commits");
          case "no_work_branch":
            return new PrError(err.message, "gh_no_work_branch");
          case "automerge_unsupported":
            return new PrError(err.message, "gh_automerge_unsupported");
          case "pr_already_exists":
            return new PrError(err.message, "gh_pr_exists");
          case "timeout":
          case "network_error":
            return new PrError(err.message, "gh_network_error");
          default:
            return new PrError(err.message, "unknown", err.stderr.slice(0, 300));
        }
      }
      // -------------------------------------------------------------------------
      // PR-02: CI status (polling)
      // -------------------------------------------------------------------------
      /** Get the current CI status for a session's PR. Triggers a fresh poll. */
      async getCiStatus(accountId, sessionId2) {
        if (!this.store.getBySession(accountId, sessionId2)) return null;
        await this.refreshCiStatus(accountId, sessionId2).catch(() => {
        });
        let updated = this.store.getBySession(accountId, sessionId2);
        return { status: updated.ciStatus, checks: updated.checks, lastCheckedAt: updated.lastCiCheck, isOffline: updated.isOffline };
      }
      /** Poll CI status once. Updates the store and emits events. */
      async refreshCiStatus(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4 || record4.prState !== "open") return;
        let previousChecks = record4.checks, previousFixedIds = record4.fixedCheckIds, now5 = this.clock().toISOString(), checks, prInfo = null;
        try {
          [checks, prInfo] = await Promise.all([
            this.gh.getChecks(record4.prUrl),
            this.gh.getPr(record4.prUrl)
          ]);
        } catch {
          this.store.update(accountId, sessionId2, { isOffline: !0 }), this.onPrEvent(accountId, {
            kind: "pr.ci_status",
            sessionId: sessionId2,
            prUrl: record4.prUrl,
            overallStatus: record4.ciStatus ?? "unknown",
            checks: record4.checks,
            lastCheckedAt: record4.lastCiCheck ?? now5,
            isOffline: !0
          });
          return;
        }
        let overallStatus = computeOverallStatus(checks), newlyFailedIds = detectNewFailures(checks, previousChecks, previousFixedIds), patch = {
          ciStatus: overallStatus,
          lastCiCheck: now5,
          checks,
          isOffline: !1
        };
        if (prInfo && (prInfo.state === "MERGED" ? (patch.prState = "merged", this.onPrEvent(accountId, { kind: "pr.closed", sessionId: sessionId2, prUrl: record4.prUrl, state: "merged" }), this.stopPolling(sessionId2)) : prInfo.state === "CLOSED" && (patch.prState = "closed", this.onPrEvent(accountId, { kind: "pr.closed", sessionId: sessionId2, prUrl: record4.prUrl, state: "closed" }), this.stopPolling(sessionId2))), record4.autoFix && newlyFailedIds.length > 0) {
          patch.fixedCheckIds = [...previousFixedIds, ...newlyFailedIds];
          let newIds = new Set(newlyFailedIds), failed = checks.filter((c10) => newIds.has(checkId(c10))), request = buildCiFixRequest(record4, failed);
          this.triggerAutoFix(accountId, sessionId2, request.message, request);
        }
        this.store.update(accountId, sessionId2, patch), this.onPrEvent(accountId, {
          kind: "pr.ci_status",
          sessionId: sessionId2,
          prUrl: record4.prUrl,
          overallStatus,
          checks,
          lastCheckedAt: now5,
          isOffline: !1
        }), (patch.prState === "merged" || patch.prState === "closed") && await this.maybeAutoArchive(accountId, sessionId2, record4);
      }
      startPolling(accountId, sessionId2) {
        if (this.pollingTimers.has(sessionId2)) return;
        let timer = setInterval(() => {
          this.refreshCiStatus(accountId, sessionId2).catch(() => {
          });
        }, this.pollIntervalMs);
        timer.unref && timer.unref(), this.pollingTimers.set(sessionId2, timer), this.startReviewPolling(accountId, sessionId2);
      }
      stopPolling(sessionId2) {
        let t2 = this.pollingTimers.get(sessionId2);
        t2 && (clearInterval(t2), this.pollingTimers.delete(sessionId2));
        let r = this.reviewTimers.get(sessionId2);
        r && (clearInterval(r), this.reviewTimers.delete(sessionId2));
      }
      onSessionClosed(sessionId2) {
        this.stopPolling(sessionId2);
      }
      dispose() {
        for (let id of /* @__PURE__ */ new Set([...this.pollingTimers.keys(), ...this.reviewTimers.keys()])) this.stopPolling(id);
      }
      // -------------------------------------------------------------------------
      // PR-04: Review comment auto-fix
      // -------------------------------------------------------------------------
      startReviewPolling(accountId, sessionId2) {
        if (this.reviewTimers.has(sessionId2)) return;
        let timer = setInterval(() => {
          this.refreshReviewComments(accountId, sessionId2).catch(() => {
          });
        }, this.reviewPollIntervalMs);
        timer.unref && timer.unref(), this.reviewTimers.set(sessionId2, timer);
      }
      async refreshReviewComments(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4 || !record4.autoFix || record4.prState !== "open") return;
        let since = record4.lastReviewCheck ?? record4.createdAt, comments;
        try {
          comments = await this.gh.getNewReviewComments(record4.prUrl, since);
        } catch {
          return;
        }
        let myLogin = await this.gh.whoAmI(), now5 = this.clock().toISOString(), processed = new Set(record4.processedCommentIds), newIds = [];
        for (let c10 of comments) {
          if (processed.has(c10.id) || !reviewCommentQualifies(c10, { self: myLogin, allowedReviewers: record4.allowedReviewers })) continue;
          newIds.push(c10.id), processed.add(c10.id), this.onPrEvent(accountId, {
            kind: "pr.review_comment",
            sessionId: sessionId2,
            prUrl: record4.prUrl,
            commentId: c10.id,
            body: c10.body,
            author: c10.author,
            authorAssociation: c10.authorAssociation,
            isBot: c10.isBot
          });
          let request = buildReviewFixRequest(record4, c10);
          this.triggerAutoFix(accountId, sessionId2, request.message, request);
        }
        newIds.length > 0 ? this.store.update(accountId, sessionId2, {
          processedCommentIds: [...record4.processedCommentIds, ...newIds],
          lastReviewCheck: now5
        }) : this.store.update(accountId, sessionId2, { lastReviewCheck: now5 });
      }
      // -------------------------------------------------------------------------
      // PR-03: Set auto-fix
      // -------------------------------------------------------------------------
      /**
       * Turn auto-fix on / off. `allowedReviewers` (optional) replaces the GitHub logins whose
       * review comments may start a fix turn (PR-04 / S-25); omitted = keep the current list.
       */
      setAutoFix(accountId, sessionId2, enabled, allowedReviewers) {
        let patch = { autoFix: enabled };
        if (allowedReviewers !== void 0) {
          let normalized = normalizeAllowedReviewers(allowedReviewers);
          if (!normalized)
            throw new PrError("allowed reviewers must be GitHub user logins (no bots), at most 20", "invalid_input", "allowed_reviewers");
          patch.allowedReviewers = normalized;
        }
        return this.store.update(accountId, sessionId2, patch);
      }
      // -------------------------------------------------------------------------
      // PR-05: Merge when ready
      // -------------------------------------------------------------------------
      async enableMergeWhenReady(accountId, sessionId2, strategy) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4) throw new PrError("No PR found for this session", "pr_not_found");
        if (record4.runnerKind === "ssh" || record4.runnerKind === "wsl")
          throw new PrError(
            "Merge When Ready is not supported for SSH/WSL sessions; use the GitHub website instead",
            "gh_ssh_unsupported",
            "use_github_web"
          );
        let mergeStrategy = strategy ?? record4.mergeStrategy;
        try {
          await this.gh.enableAutoMerge(record4.prUrl, mergeStrategy);
        } catch (err) {
          throw err instanceof GhError ? this.wrapGhError(err, record4.runnerKind) : err;
        }
        return this.store.update(accountId, sessionId2, { mergeWhenReady: !0, mergeStrategy });
      }
      // -------------------------------------------------------------------------
      // PR-06: Auto-archive toggle
      // -------------------------------------------------------------------------
      setAutoArchive(accountId, sessionId2, enabled) {
        return this.store.update(accountId, sessionId2, { autoArchive: enabled });
      }
      async maybeAutoArchive(accountId, sessionId2, record4) {
        if (!record4.autoArchive) return;
        let sessionInfo;
        try {
          sessionInfo = this.sessions.getSession(accountId, sessionId2);
        } catch {
          return;
        }
        if (!ACTIVE_SESSION_STATES.has(sessionInfo.state))
          try {
            await this.autoArchiveFn(accountId, sessionId2);
          } catch {
          }
      }
      // -------------------------------------------------------------------------
      // Queries
      // -------------------------------------------------------------------------
      getPr(accountId, sessionId2) {
        return this.store.getBySession(accountId, sessionId2);
      }
    };

export { ACTIVE_SESSION_STATES, POLL_INTERVAL_MS, PrError, PrService, REVIEW_POLL_INTERVAL_MS, checkId, computeOverallStatus, detectNewFailures, execFileAsync3, isSafePrUrl, prRunnerKind };
