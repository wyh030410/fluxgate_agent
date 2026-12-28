// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildCiFixRequest, buildReviewFixRequest, normalizeAllowedReviewers, reviewCommentQualifies } from "./auto-fix";
import { GhError, ghChildEnv } from "./gh";
import { gitCommand } from "../worktree/git";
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
/** Failed checks no repair has started for yet, also those that failed while the session was busy. */
function unrepairedFailures(current, alreadyFixed) {
  let fixedSet = new Set(alreadyFixed);
  return current.filter((c10) => c10.status === "failed" && !fixedSet.has(checkId(c10)));
}
function checkId(c10) {
  return `${c10.name}::${c10.runId}`;
}
let execFileAsync3, PrError, ACTIVE_SESSION_STATES, POLL_INTERVAL_MS, REVIEW_POLL_INTERVAL_MS, PrService;
/** This many pull requests are asked about at the full rate; with more, each one waits its turn (GitHub limits the calls per hour). */
const FULL_RATE_PRS = 5;
/** Comments given to one repair turn. */
const COMMENTS_PER_TURN = 20;
/** A comment that appears while GitHub is being asked, or a clock that is a little off, must not make it invisible. */
const REVIEW_OVERLAP_MS = 12e4;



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
      /** Account whose pull requests are watched; without it every account is. */
      activeAccountId;
      /** Account setting "archive after merge or close". */
      autoArchiveDefault;
      /** accountId + sessionId → running refresh, so that two of them never start two repairs */
      refreshing = /* @__PURE__ */ new Map();
      announcedComments = /* @__PURE__ */ new Set();
      /** Sessions to archive as soon as their turn ends. */
      archiveLater = /* @__PURE__ */ new Map();
      resumeTimer = null;
      constructor(opts) {
        this.store = new PrStore(opts.db), this.gh = opts.gh, this.sessions = opts.sessions, this.triggerAutoFix = opts.triggerAutoFix ?? (() => {
        }), this.autoArchiveFn = opts.autoArchive ?? (() => Promise.resolve()), this.onPrEvent = opts.onPrEvent ?? (() => {
        }), this.clock = opts.clock ?? (() => /* @__PURE__ */ new Date()), this.pollIntervalMs = opts.pollIntervalMs ?? POLL_INTERVAL_MS, this.reviewPollIntervalMs = opts.reviewPollIntervalMs ?? REVIEW_POLL_INTERVAL_MS, this.gitCheckFn = opts.gitCheck ?? ((cwd) => this.checkGitInCwd(cwd)), this.activeAccountId = opts.activeAccountId, this.autoArchiveDefault = opts.autoArchiveDefault ?? (() => !1);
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
        let record4 = this.store.replace({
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
      /**
       * Manage a pull request that was opened in the chat (`gh pr create`) like one made with the button: checks,
       * automatic repair (off) and merge controls. `prUrl` is the session's newest open one; one that is already
       * managed stays while it is open and the user has switched something on for it.
       */
      async adopt(accountId, sessionId2, prUrl) {
        let managed = this.store.getBySession(accountId, sessionId2);
        if (managed && (managed.prUrl === prUrl || managed.prState === "open" && (managed.autoFix || managed.mergeWhenReady || managed.autoArchive))) return null;
        if (!isSafePrUrl(prUrl) || !this.isWatched(accountId, sessionId2)) return null;
        let info2 = await this.gh.getPr(prUrl);
        if (!info2 || info2.state !== "OPEN") return null;
        // Asked again: the user may have used the button while GitHub answered.
        let now5 = this.store.getBySession(accountId, sessionId2);
        if (now5?.id !== managed?.id || !this.isWatched(accountId, sessionId2)) return null;
        this.stopPolling(sessionId2);
        let record4 = this.store.replace({
          accountId,
          sessionId: sessionId2,
          prUrl,
          prNumber: info2.number,
          title: info2.title,
          headBranch: info2.headBranch,
          baseBranch: info2.baseBranch,
          runnerKind: prRunnerKind(this.sessions.getSession(accountId, sessionId2).runnerKind)
        });
        return this.onPrEvent(accountId, { kind: "pr.created", sessionId: sessionId2, prUrl, prNumber: info2.number, title: info2.title, headBranch: info2.headBranch, baseBranch: info2.baseBranch }), this.startPolling(accountId, sessionId2), await this.refreshCiStatus(accountId, sessionId2).catch(() => {
        }), record4;
      }
      async checkGitInCwd(cwd) {
        try {
          await execFileAsync3(await gitCommand(), ["rev-parse", "--git-dir"], {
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
        let known = this.store.getBySession(accountId, sessionId2);
        if (!known) return null;
        known.prState === "open" && this.isWatched(accountId, sessionId2) && this.startPolling(accountId, sessionId2), await this.refreshCiStatus(accountId, sessionId2).catch(() => {
        });
        let updated = this.store.getBySession(accountId, sessionId2);
        return { status: updated.ciStatus, checks: updated.checks, lastCheckedAt: updated.lastCiCheck, isOffline: updated.isOffline };
      }
      /** Poll CI status once. Updates the store and emits events. */
      refreshCiStatus(accountId, sessionId2) {
        return this.once(`ci\0${accountId}\0${sessionId2}`, () => this.checkCi(accountId, sessionId2));
      }
      once(key, run3) {
        let running = this.refreshing.get(key);
        return running || this.refreshing.set(key, running = run3().finally(() => this.refreshing.delete(key))), running;
      }
      isActive(accountId) {
        return !this.activeAccountId || this.activeAccountId() === accountId;
      }
      /** Whether pull requests of this session are followed: the account is in use, the session exists and is not archived. */
      isWatched(accountId, sessionId2) {
        try {
          return this.isActive(accountId) && this.sessions.getSession(accountId, sessionId2).state !== "archived";
        } catch {
          return !1;
        }
      }
      async checkCi(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4 || record4.prState !== "open" || !this.isActive(accountId)) return;
        let now5 = this.clock().toISOString(), checks, prInfo = null;
        try {
          [checks, prInfo] = await Promise.all([
            this.gh.getChecks(record4.prUrl),
            this.gh.getPr(record4.prUrl)
          ]);
          // Replaced by another pull request meanwhile: this answer is about the old one.
          if (this.store.getBySession(accountId, sessionId2)?.id !== record4.id) return;
        } catch {
          if (this.store.getBySession(accountId, sessionId2)?.id !== record4.id) return;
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
        let overallStatus = computeOverallStatus(checks), patch = {
          ciStatus: overallStatus,
          lastCiCheck: now5,
          checks,
          isOffline: !1
        };
        if (prInfo && (prInfo.state === "MERGED" ? (patch.prState = "merged", this.onPrEvent(accountId, { kind: "pr.closed", sessionId: sessionId2, prUrl: record4.prUrl, state: "merged" }), this.stopPolling(sessionId2)) : prInfo.state === "CLOSED" && (patch.prState = "closed", this.onPrEvent(accountId, { kind: "pr.closed", sessionId: sessionId2, prUrl: record4.prUrl, state: "closed" }), this.stopPolling(sessionId2))));
        // Turned off on the website, or done there: the switch follows. Not when it was used while GitHub answered.
        prInfo && this.store.getBySession(accountId, sessionId2).mergeWhenReady === record4.mergeWhenReady && (patch.mergeWhenReady = prInfo.autoMergeEnabled === !0);
        this.store.update(accountId, sessionId2, patch), this.onPrEvent(accountId, {
          kind: "pr.ci_status",
          sessionId: sessionId2,
          prUrl: record4.prUrl,
          overallStatus,
          checks,
          lastCheckedAt: now5,
          isOffline: !1
        }), patch.prState === "merged" || patch.prState === "closed" ? await this.maybeAutoArchive(accountId, sessionId2) : await this.repairChecks(accountId, sessionId2, checks);
      }
      /** A repair counts as started only when the session took it; a busy session is asked again next time. */
      async repairChecks(accountId, sessionId2, checks) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4?.autoFix || record4.runnerKind !== "local") return;
        let failed = unrepairedFailures(checks, record4.fixedCheckIds);
        if (!failed.length) return;
        let request = buildCiFixRequest(record4, failed);
        await this.startRepair(accountId, sessionId2, request) && this.store.update(accountId, sessionId2, { fixedCheckIds: [...record4.fixedCheckIds, ...failed.map(checkId)] });
      }
      async startRepair(accountId, sessionId2, request) {
        try {
          return await this.triggerAutoFix(accountId, sessionId2, request.message, request), !0;
        } catch {
          return !1;
        }
      }
      /**
       * Watch the open pull requests of the account in use: after a start of the app, after a change of account and
       * after a session was restored. Runs again with every round, which also archives sessions that were busy.
       */
      resumePolling() {
        let accountId = this.activeAccountId?.();
        if (!accountId) return;
        let delay = 0;
        for (let record4 of this.store.listOpen(accountId)) {
          if (this.pollingTimers.has(record4.sessionId) || !this.isWatched(accountId, record4.sessionId)) continue;
          this.startPolling(accountId, record4.sessionId);
          let first = setTimeout(() => {
            this.refreshCiStatus(accountId, record4.sessionId).catch(() => {
            });
          }, delay);
          first.unref?.(), delay += 500;
        }
        for (let [sessionId2, owner] of [...this.archiveLater]) owner === accountId && this.maybeAutoArchive(accountId, sessionId2).catch(() => {
        });
      }
      startResuming() {
        this.resumeTimer || (this.resumePolling(), this.resumeTimer = setInterval(() => this.resumePolling(), this.pollIntervalMs), this.resumeTimer.unref?.());
      }
      startPolling(accountId, sessionId2) {
        if (this.pollingTimers.has(sessionId2)) return;
        let round = 0, timer = setInterval(() => {
          if (!this.isWatched(accountId, sessionId2)) return this.stopPolling(sessionId2);
          if (++round % Math.ceil(this.pollingTimers.size / FULL_RATE_PRS)) return;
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
        clearInterval(this.resumeTimer), this.resumeTimer = null;
        for (let id of /* @__PURE__ */ new Set([...this.pollingTimers.keys(), ...this.reviewTimers.keys()])) this.stopPolling(id);
      }
      // -------------------------------------------------------------------------
      // PR-04: Review comment auto-fix
      // -------------------------------------------------------------------------
      startReviewPolling(accountId, sessionId2) {
        if (this.reviewTimers.has(sessionId2)) return;
        let round = 0, timer = setInterval(() => {
          if (++round % Math.ceil(this.reviewTimers.size / FULL_RATE_PRS)) return;
          this.refreshReviewComments(accountId, sessionId2).catch(() => {
          });
        }, this.reviewPollIntervalMs);
        timer.unref && timer.unref(), this.reviewTimers.set(sessionId2, timer);
      }
      refreshReviewComments(accountId, sessionId2) {
        return this.once(`review\0${accountId}\0${sessionId2}`, () => this.checkReviews(accountId, sessionId2));
      }
      async checkReviews(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        // Without a reviewer the user allowed, no comment can start anything.
        if (!record4 || !record4.autoFix || record4.runnerKind !== "local" || record4.prState !== "open" || !this.isWatched(accountId, sessionId2)) return;
        let since = record4.lastReviewCheck ?? record4.createdAt, asked = new Date(this.clock().getTime() - REVIEW_OVERLAP_MS).toISOString(), comments;
        try {
          comments = await this.gh.getNewReviewComments(record4.prUrl, since);
        } catch {
          return;
        }
        let myLogin = await this.gh.whoAmI(), processed = new Set(record4.processedCommentIds), waiting = comments.filter((c10) => !processed.has(c10.id) && reviewCommentQualifies(c10, { self: myLogin, allowedReviewers: record4.allowedReviewers }));
        for (let c10 of waiting) {
          let seen = `${sessionId2}\0${c10.id}`;
          this.announcedComments.has(seen) || (this.announcedComments.add(seen), this.onPrEvent(accountId, {
            kind: "pr.review_comment",
            sessionId: sessionId2,
            prUrl: record4.prUrl,
            commentId: c10.id,
            body: c10.body,
            author: c10.author,
            authorAssociation: c10.authorAssociation,
            isBot: c10.isBot
          }));
        }
        // All of them in one turn; what the session did not take is asked for again.
        let batch = waiting.slice(0, COMMENTS_PER_TURN), started = batch.length > 0 && await this.startRepair(accountId, sessionId2, buildReviewFixRequest(record4, batch));
        let patch = started ? { processedCommentIds: [...record4.processedCommentIds, ...batch.map((c10) => c10.id)] } : {};
        waiting.length === (started ? batch.length : 0) && asked > since && (patch.lastReviewCheck = asked), this.store.update(accountId, sessionId2, patch);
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
      async disableMergeWhenReady(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4) throw new PrError("No PR found for this session", "pr_not_found");
        try {
          await this.gh.disableAutoMerge(record4.prUrl);
        } catch (err) {
          throw err instanceof GhError ? this.wrapGhError(err, "local") : err;
        }
        return this.store.update(accountId, sessionId2, { mergeWhenReady: !1 });
      }
      /** gh runs on this computer and gets the address of the pull request, so the folder may be on another one. */
      async ownsPr(prUrl) {
        if (new URL(prUrl).hostname !== "github.com") return !1;
        let [pr3, me] = await Promise.all([this.gh.getPr(prUrl).catch(() => null), this.gh.whoAmI()]);
        return !!me && pr3?.author?.toLowerCase() === me.toLowerCase();
      }
      async enableMergeWhenReady(accountId, sessionId2, strategy) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        if (!record4) throw new PrError("No PR found for this session", "pr_not_found");
        if ((record4.runnerKind === "ssh" || record4.runnerKind === "wsl") && !await this.ownsPr(record4.prUrl))
          throw new PrError(
            "In SSH/WSL sessions, Merge When Ready works only for your own pull requests on github.com",
            "gh_ssh_unsupported",
            "use_github_web"
          );
        let mergeStrategy = strategy ?? record4.mergeStrategy;
        try {
          await this.gh.enableAutoMerge(record4.prUrl, mergeStrategy);
        } catch (err) {
          throw err instanceof GhError ? this.wrapGhError(err, "local") : err;
        }
        return this.store.update(accountId, sessionId2, { mergeWhenReady: !0, mergeStrategy });
      }
      // -------------------------------------------------------------------------
      // PR-06: Auto-archive toggle
      // -------------------------------------------------------------------------
      setAutoArchive(accountId, sessionId2, enabled) {
        return this.store.update(accountId, sessionId2, { autoArchive: enabled });
      }
      async maybeAutoArchive(accountId, sessionId2) {
        this.archiveLater.delete(sessionId2);
        if (!this.store.getBySession(accountId, sessionId2)?.autoArchive && !this.archivesByDefault(accountId)) return;
        let sessionInfo;
        try {
          sessionInfo = this.sessions.getSession(accountId, sessionId2);
        } catch {
          return;
        }
        if (ACTIVE_SESSION_STATES.has(sessionInfo.state)) this.archiveLater.set(sessionId2, accountId);
        else if (sessionInfo.state !== "archived")
          try {
            await this.autoArchiveFn(accountId, sessionId2);
          } catch {
          }
      }
      // -------------------------------------------------------------------------
      // Queries
      // -------------------------------------------------------------------------
      archivesByDefault(accountId) {
        try {
          return this.autoArchiveDefault(accountId) === !0;
        } catch {
          return !1;
        }
      }
      getPr(accountId, sessionId2) {
        let record4 = this.store.getBySession(accountId, sessionId2);
        return record4 && this.shown(record4);
      }
      /** For the interface: with the account's choice about archiving. */
      shown(record4) {
        return { ...record4, autoArchiveDefault: this.archivesByDefault(record4.accountId) };
      }
    };

export { ACTIVE_SESSION_STATES, POLL_INTERVAL_MS, PrError, PrService, REVIEW_POLL_INTERVAL_MS, checkId, computeOverallStatus, execFileAsync3, isSafePrUrl, prRunnerKind, unrepairedFailures };
