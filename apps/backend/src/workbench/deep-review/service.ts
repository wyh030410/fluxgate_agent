// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { DEEP_REVIEW_DIRECTIONS, DEEP_REVIEW_PLANNED_SUBAGENT_COUNT } from "../contracts/deep-review";
import { computeDeepReviewCounts, deduplicateDeepReviewFindings, groupDeepReviewFindingsByFile } from "./dedup";
import { buildSubagentRunnerSpec, computeSubagentConcurrencyProof, formatDeepReviewSubagentPrompt, resolveReadOnlySubagentPermissionMode, runReadOnlySubagentOnRunner } from "./subagents";
import { DEEP_REVIEW_DIRECTION_DESCRIPTORS } from "./types";
import { WorkbenchError } from "../errors";
import { formatBatchFindingsFixPrompt, formatSingleFindingFixPrompt, locateFindingInDiff, normalizeReviewFilePath } from "../review/parser";

async function runDeepReviewCommand(service2, accountId, cmd) {
  let commandId = cmd.commandId, data;
  if (cmd.type === "deep_review.prepare") {
    let snap = await service2.prepareDeepReview(accountId, {
      sessionId: cmd.sessionId,
      args: typeof cmd.args == "string" ? cmd.args : void 0
    });
    data = {
      deepReviewId: snap.id,
      status: snap.status,
      usageConfirmed: snap.usageConfirmed,
      plannedSubagentCount: snap.plannedSubagentCount,
      startedSubagentCount: snap.startedSubagentCount
    };
  } else if (cmd.type === "deep_review.start") {
    let snap = await service2.startDeepReview(accountId, {
      sessionId: cmd.sessionId,
      deepReviewId: typeof cmd.deepReviewId == "string" ? cmd.deepReviewId : void 0,
      args: typeof cmd.args == "string" ? cmd.args : void 0,
      confirmed: cmd.confirmed === !0,
      commandId,
      clientId: cmd.clientId,
      clientKind: cmd.clientKind
    });
    data = {
      deepReviewId: snap.id,
      status: snap.status,
      usageConfirmed: snap.usageConfirmed,
      plannedSubagentCount: snap.plannedSubagentCount,
      startedSubagentCount: snap.startedSubagentCount,
      isIncomplete: snap.isIncomplete,
      isEmptyDiff: snap.isEmptyDiff,
      counts: snap.counts,
      concurrency: snap.concurrency
    };
  } else if (cmd.type === "deep_review.stop") {
    let res = await service2.stopDeepReview(
      accountId,
      cmd.sessionId,
      cmd.deepReviewId
    );
    data = {
      deepReviewId: res.snapshot.id,
      status: res.snapshot.status,
      stopElapsedMs: res.stopElapsedMs
    };
  } else if (cmd.type === "deep_review.finding.dismiss") {
    let res = await service2.dismissFinding(
      accountId,
      cmd.sessionId,
      cmd.deepReviewId,
      cmd.findingId
    );
    data = {
      deepReviewId: res.review.id,
      findingId: res.finding.id,
      status: res.finding.status,
      counts: res.review.counts
    };
  } else if (cmd.type === "deep_review.finding.fix") {
    let res = await service2.fixFinding(
      accountId,
      cmd.sessionId,
      cmd.deepReviewId,
      cmd.findingId,
      {
        commandId,
        clientId: cmd.clientId,
        clientKind: cmd.clientKind
      }
    );
    data = {
      deepReviewId: res.review.id,
      findingId: res.finding.id,
      status: res.finding.status,
      messageId: res.messageId,
      delivery: res.delivery,
      previousDiffVersion: res.previousDiffVersion,
      newDiffVersion: res.newDiffVersion
    };
  } else if (cmd.type === "deep_review.apply_fixes") {
    let res = await service2.applyFixes(
      accountId,
      cmd.sessionId,
      cmd.deepReviewId,
      {
        commandId,
        clientId: cmd.clientId,
        clientKind: cmd.clientKind
      }
    );
    data = {
      deepReviewId: res.review.id,
      submittedCount: res.submittedCount,
      fixedFindingIds: res.fixedFindings.map((f) => f.id),
      skippedFindingIds: res.skippedFindings.map((f) => f.id),
      messageId: res.messageId,
      delivery: res.delivery,
      previousDiffVersion: res.previousDiffVersion,
      newDiffVersion: res.newDiffVersion
    };
  }
  return data;
}
let DIRECT_SUBAGENT_RUNNER_KINDS, WorkbenchDeepReviewService;







    DIRECT_SUBAGENT_RUNNER_KINDS = /* @__PURE__ */ new Set(["fake"]), WorkbenchDeepReviewService = class {
      getService;
      getDiff;
      getReview;
      store;
      runners;
      auth;
      subagentTimeoutMs;
      turnWaitTimeoutMs;
      minOverlapHoldMs;
      subagentGuard;
      subagentRunners;
      listeners = /* @__PURE__ */ new Set();
      activeRuns = /* @__PURE__ */ new Map();
      constructor(opts) {
        this.getService = opts.service, this.getDiff = opts.diff, this.getReview = opts.review, this.store = opts.deepReviewStore, this.runners = opts.runners, this.auth = opts.auth, this.subagentTimeoutMs = opts.subagentTimeoutMs ?? 6e4, this.turnWaitTimeoutMs = opts.turnWaitTimeoutMs ?? 4e3, this.minOverlapHoldMs = opts.minOverlapHoldMs ?? 35, this.subagentGuard = opts.subagentGuard, this.subagentRunners = opts.subagentRunners ?? {};
      }
      onDeepReviewUpdated(listener) {
        return this.listeners.add(listener), () => {
          this.listeners.delete(listener);
        };
      }
      ensureSessionActive(accountId, sessionId2) {
        let session = this.getService().getSession(accountId, sessionId2), archived = session.live.state === "archived" || session.archivedAt !== null;
        return { session, archived };
      }
      emitUpdated(accountId, sessionId2, snapshot) {
        let payload = {
          deepReviewId: snapshot.id,
          linkedReviewId: snapshot.linkedReviewId,
          reviewScope: "local_deep",
          isCloudService: !1,
          isUltrareview: !1,
          status: snapshot.status,
          usageConfirmed: snapshot.usageConfirmed,
          plannedSubagentCount: snapshot.plannedSubagentCount,
          startedSubagentCount: snapshot.startedSubagentCount,
          isIncomplete: snapshot.isIncomplete,
          isEmptyDiff: snapshot.isEmptyDiff,
          autoAppliedFixes: !1,
          summary: snapshot.summary,
          originDiffVersion: snapshot.originDiffVersion,
          latestDiffVersion: snapshot.latestDiffVersion,
          counts: snapshot.counts,
          concurrency: snapshot.concurrency,
          subagents: snapshot.subagents.map((s) => ({
            id: s.id,
            direction: s.direction,
            status: s.status,
            rawFindingCount: s.rawFindingCount,
            errorMessage: s.errorMessage
          }))
        };
        for (let listener of this.listeners)
          try {
            listener({ accountId, sessionId: sessionId2, payload, snapshot });
          } catch {
          }
      }
      reconcileFindingAgainstDiff(finding, diffSnapshot) {
        let loc = locateFindingInDiff(
          {
            filePath: finding.filePath,
            side: finding.side,
            lineNumber: finding.lineNumber
          },
          diffSnapshot
        ), currentDiffVersion = loc.fileDiffVersion ?? diffSnapshot?.diffVersion ?? finding.currentDiffVersion, unlocatableReason = loc.unlocatableReason;
        return !loc.inCurrentDiff && unlocatableReason === "line_not_in_diff" && finding.inCurrentDiff && currentDiffVersion !== finding.originDiffVersion && (unlocatableReason = "diff_outdated"), {
          ...finding,
          currentDiffVersion,
          inCurrentDiff: loc.inCurrentDiff,
          unlocatableReason,
          hunkHeader: loc.hunkHeader ?? finding.hunkHeader,
          lineContent: loc.lineContent ?? finding.lineContent
        };
      }
      buildSnapshot(accountId, sessionId2, run3, diffSnapshot) {
        let subagents = this.store.listSubagents(accountId, sessionId2, run3.id), rawFindings = this.store.listRawFindings(accountId, sessionId2, run3.id), reconciledFindings = this.store.listFindings(accountId, sessionId2, run3.id).map((f) => {
          let reconciled = this.reconcileFindingAgainstDiff(f, diffSnapshot);
          return (reconciled.inCurrentDiff !== f.inCurrentDiff || reconciled.unlocatableReason !== f.unlocatableReason || reconciled.currentDiffVersion !== f.currentDiffVersion) && this.store.updateFinding(accountId, sessionId2, run3.id, f.id, {
            currentDiffVersion: reconciled.currentDiffVersion,
            inCurrentDiff: reconciled.inCurrentDiff,
            unlocatableReason: reconciled.unlocatableReason,
            hunkHeader: reconciled.hunkHeader,
            lineContent: reconciled.lineContent
          }), reconciled;
        }), latestDiffVersion = diffSnapshot.diffVersion, currentRun = run3;
        run3.latestDiffVersion !== latestDiffVersion && (currentRun = this.store.updateRun(accountId, sessionId2, run3.id, { latestDiffVersion }) ?? run3);
        let fileGroups = groupDeepReviewFindingsByFile(reconciledFindings, diffSnapshot), counts = computeDeepReviewCounts(reconciledFindings, rawFindings, fileGroups), concurrency = computeSubagentConcurrencyProof(subagents, currentRun.plannedSubagentCount);
        return {
          ...currentRun,
          counts,
          concurrency,
          subagents,
          findings: reconciledFindings,
          rawFindings,
          fileGroups
        };
      }
      /**
       * DEEPREVIEW-01: Prepare a local deep review run awaiting user usage confirmation.
       * - Clearly identifies the run as `'local_deep'` (`isCloudService: false`, `isUltrareview: false`).
       * - Lists `plannedSubagentCount: 3` and the 3 review directions.
       * - Starts **0** subagents (`startedSubagentCount: 0`) until `startDeepReview({ confirmed: true })` is called.
       */
      async prepareDeepReview(accountId, input2) {
        let { archived } = this.ensureSessionActive(accountId, input2.sessionId);
        if (archived)
          throw new WorkbenchError("SESSION_ARCHIVED", "cannot run deep review on an archived session");
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, input2.sessionId), args = (input2.args ?? "").trim(), commandText = args ? `/deep-review ${args}` : "/deep-review", run3 = this.store.createRun({
          accountId,
          sessionId: input2.sessionId,
          commandText,
          status: "pending_confirmation",
          usageConfirmed: !1,
          plannedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
          startedSubagentCount: 0,
          isIncomplete: !1,
          isEmptyDiff: diffSnapshot.isEmpty || diffSnapshot.files.length === 0,
          summary: `\u51C6\u5907\u542F\u52A8\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\uFF1A\u5C06\u5E76\u884C\u8FD0\u884C ${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u53EA\u8BFB\u5BA1\u67E5\u5B50\u4EE3\u7406\uFF08\u903B\u8F91\u4E0E\u6B63\u786E\u6027\u3001\u5B89\u5168\u4E0E\u6743\u9650\u8FB9\u754C\u3001\u6027\u80FD\u4E0E\u53EF\u7EF4\u62A4\u6027\uFF09\uFF0C\u4F1A\u6D88\u8017\u8F83\u591A\u6A21\u578B\u7528\u91CF\u3002\u786E\u8BA4\u540E\u624D\u4F1A\u542F\u52A8\u5B50\u4EE3\u7406\u3002`,
          originDiffVersion: diffSnapshot.diffVersion,
          latestDiffVersion: diffSnapshot.diffVersion
        }), snapshot = this.buildSnapshot(accountId, input2.sessionId, run3, diffSnapshot);
        return this.emitUpdated(accountId, input2.sessionId, snapshot), snapshot;
      }
      /**
       * DEEPREVIEW-01: Cancel a pending confirmation dialog before execution.
       * Guarantees `startedSubagentCount === 0` and 0 model requests.
       */
      async cancelDeepReview(accountId, sessionId2, deepReviewId) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived)
          throw new WorkbenchError("SESSION_ARCHIVED", "cannot modify deep review in an archived session");
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2), run3 = deepReviewId ? this.store.getRun(accountId, sessionId2, deepReviewId) : this.store.getLatestRun(accountId, sessionId2);
        run3 ? (run3.status === "pending_confirmation" || run3.status === "cancelled") && (run3 = this.store.updateRun(accountId, sessionId2, run3.id, {
          status: "cancelled",
          usageConfirmed: !1,
          startedSubagentCount: 0,
          summary: "\u5DF2\u53D6\u6D88\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u786E\u8BA4\uFF1A\u672A\u542F\u52A8\u4EFB\u4F55\u5BA1\u67E5\u5B50\u4EE3\u7406\uFF08\u542F\u52A8\u4EE3\u7406\u6570 0\uFF09\u3002"
        }) ?? run3) : run3 = this.store.createRun({
          id: deepReviewId,
          accountId,
          sessionId: sessionId2,
          commandText: "/deep-review",
          status: "cancelled",
          usageConfirmed: !1,
          plannedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
          startedSubagentCount: 0,
          isIncomplete: !1,
          isEmptyDiff: diffSnapshot.isEmpty,
          summary: "\u5DF2\u53D6\u6D88\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u786E\u8BA4\uFF1A\u672A\u542F\u52A8\u4EFB\u4F55\u5BA1\u67E5\u5B50\u4EE3\u7406\uFF08\u542F\u52A8\u4EE3\u7406\u6570 0\uFF09\u3002",
          originDiffVersion: diffSnapshot.diffVersion,
          latestDiffVersion: diffSnapshot.diffVersion
        });
        let snapshot = this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot);
        return this.emitUpdated(accountId, sessionId2, snapshot), snapshot;
      }
      async resolveRunnerAuth(accountId, sessionAuthMode, model) {
        return this.auth ? await this.auth.resolve(sessionAuthMode, { accountId, model }) : {
          mode: sessionAuthMode,
          configDir: "",
          baseUrl: "http://127.0.0.1:9",
          credential: { kind: "bearer", token: "fake-token" },
          smallModel: null
        };
      }
      /**
       * DEEPREVIEW-01..04: Confirm and start (or cancel if `confirmed === false`) a local deep review.
       *
       * - If `input.confirmed === false`: marks the run as `'cancelled'` with `startedSubagentCount: 0`
       *   and returns immediately without starting any subagents (`DEEPREVIEW-01`).
       * - If the working tree has no diff changes (`diffSnapshot.isEmpty`): returns an explicit `no_changes`
       *   result (`startedSubagentCount: 0`) without wasting model calls.
       * - If `input.confirmed === true` and changes exist: spawns 3 parallel read-only subagents across
       *   `correctness`, `security`, and `maintainability` (`DEEPREVIEW-02`), deduplicates all raw findings
       *   while keeping raw findings inspectable (`DEEPREVIEW-03`), preserves partial results as `'incomplete'`
       *   if 1 subagent fails (`DEEPREVIEW-04`), and never auto-applies fixes (`DEEPREVIEW-04`).
       */
      async startDeepReview(accountId, input2) {
        if (!input2.confirmed)
          return await this.cancelDeepReview(accountId, input2.sessionId, input2.deepReviewId);
        let { session, archived } = this.ensureSessionActive(accountId, input2.sessionId);
        if (archived)
          throw new WorkbenchError("SESSION_ARCHIVED", "cannot run deep review on an archived session");
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, input2.sessionId), args = (input2.args ?? "").trim(), commandText = args ? `/deep-review ${args}` : "/deep-review", run3 = input2.deepReviewId ? this.store.getRun(accountId, input2.sessionId, input2.deepReviewId) : null;
        if (diffSnapshot.isEmpty || diffSnapshot.files.length === 0) {
          run3 ? run3 = this.store.updateRun(accountId, input2.sessionId, run3.id, {
            status: "no_changes",
            usageConfirmed: !0,
            startedSubagentCount: 0,
            isEmptyDiff: !0,
            summary: "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u672A\u63D0\u4EA4\u7684\u4EE3\u7801\u6539\u52A8\uFF08\u65E0\u5DEE\u5F02\uFF09\uFF0C\u65E0\u9700\u542F\u52A8\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5B50\u4EE3\u7406\u3002"
          }) ?? run3 : run3 = this.store.createRun({
            id: input2.deepReviewId,
            accountId,
            sessionId: input2.sessionId,
            commandText,
            status: "no_changes",
            usageConfirmed: !0,
            plannedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
            startedSubagentCount: 0,
            isIncomplete: !1,
            isEmptyDiff: !0,
            summary: "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u672A\u63D0\u4EA4\u7684\u4EE3\u7801\u6539\u52A8\uFF08\u65E0\u5DEE\u5F02\uFF09\uFF0C\u65E0\u9700\u542F\u52A8\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5B50\u4EE3\u7406\u3002",
            originDiffVersion: diffSnapshot.diffVersion,
            latestDiffVersion: diffSnapshot.diffVersion
          });
          let snapshot = this.buildSnapshot(accountId, input2.sessionId, run3, diffSnapshot);
          return this.emitUpdated(accountId, input2.sessionId, snapshot), snapshot;
        }
        if (!this.runners[session.runnerKind])
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `runner ${session.runnerKind} not available`);
        let runner = this.subagentRunners[session.runnerKind] ?? (DIRECT_SUBAGENT_RUNNER_KINDS.has(session.runnerKind) ? this.runners[session.runnerKind] : void 0);
        if (!runner)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `deep review subagents need a read-guarded ${session.runnerKind} runner`, {
            hint: "deep_review_read_guard_missing"
          });
        run3 ? run3 = this.store.updateRun(accountId, input2.sessionId, run3.id, {
          status: "running",
          usageConfirmed: !0,
          startedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
          isIncomplete: !1,
          isEmptyDiff: !1,
          summary: `\u6B63\u5728\u5E76\u884C\u6267\u884C\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\uFF08${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u53EA\u8BFB\u5B50\u4EE3\u7406\u8FD0\u884C\u4E2D\uFF09\u2026`
        }) ?? run3 : run3 = this.store.createRun({
          id: input2.deepReviewId,
          accountId,
          sessionId: input2.sessionId,
          commandText,
          status: "running",
          usageConfirmed: !0,
          plannedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
          startedSubagentCount: DEEP_REVIEW_PLANNED_SUBAGENT_COUNT,
          isIncomplete: !1,
          isEmptyDiff: !1,
          summary: `\u6B63\u5728\u5E76\u884C\u6267\u884C\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\uFF08${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u53EA\u8BFB\u5B50\u4EE3\u7406\u8FD0\u884C\u4E2D\uFF09\u2026`,
          originDiffVersion: diffSnapshot.diffVersion,
          latestDiffVersion: diffSnapshot.diffVersion
        });
        let deepReviewId = run3.id, perm = resolveReadOnlySubagentPermissionMode(session.permissionMode), subagentRecords = DEEP_REVIEW_DIRECTIONS.map((direction) => {
          let desc2 = DEEP_REVIEW_DIRECTION_DESCRIPTORS.find((d) => d.direction === direction);
          return this.store.createSubagent({
            deepReviewId,
            accountId,
            sessionId: input2.sessionId,
            direction,
            title: desc2.titleZh,
            status: "running",
            parentPermissionMode: perm.parentPermissionMode,
            effectivePermissionMode: perm.effectivePermissionMode
          });
        }), execution = {
          deepReviewId,
          accountId,
          sessionId: input2.sessionId,
          aborted: !1,
          subagentSessions: /* @__PURE__ */ new Map(),
          promise: null
        };
        this.activeRuns.set(deepReviewId, execution), this.emitUpdated(accountId, input2.sessionId, this.buildSnapshot(accountId, input2.sessionId, run3, diffSnapshot));
        let runPromise = (async () => {
          let runnerAuth = await this.resolveRunnerAuth(accountId, session.authMode, session.model), subagentOutcomes = await Promise.all(
            subagentRecords.map(async (subRecord) => {
              let direction = subRecord.direction, scriptOverride = input2.subagentScripts?.[direction], startIso = nowIso(), startMs = Date.now();
              if (this.store.updateSubagent(accountId, input2.sessionId, deepReviewId, subRecord.id, {
                status: "running",
                startedAt: startIso,
                startedAtMs: startMs
              }), scriptOverride) {
                scriptOverride.delayMs && scriptOverride.delayMs > 0 && await this.sleepAbortable(scriptOverride.delayMs, () => execution.aborted);
                let spec2 = buildSubagentRunnerSpec({
                  parentSessionId: input2.sessionId,
                  accountId,
                  projectId: session.projectId ?? null,
                  cwd: session.cwd,
                  additionalDirectories: session.additionalDirectories,
                  model: session.model,
                  effort: session.effort,
                  parentPermissionMode: session.permissionMode,
                  auth: runnerAuth,
                  promptAppend: session.promptAppend
                }), promptText2 = formatDeepReviewSubagentPrompt(direction, diffSnapshot, args), outcome2 = await runReadOnlySubagentOnRunner({
                  runner,
                  spec: spec2,
                  direction,
                  promptText: promptText2,
                  diffSnapshot,
                  timeoutMs: this.subagentTimeoutMs,
                  minOverlapHoldMs: scriptOverride.durationMs ?? this.minOverlapHoldMs,
                  onSessionStarted: (rs) => {
                    execution.subagentSessions.set(direction, rs);
                  },
                  isAborted: () => execution.aborted,
                  projectId: session.projectId,
                  guardOptions: this.subagentGuard
                }), actualStartMs2 = Math.min(startMs, outcome2.startedAtMs), actualEndMs2 = Math.max(actualStartMs2 + 1, outcome2.endedAtMs), endIso2 = nowIso();
                if (execution.aborted || outcome2.status === "stopped")
                  return this.store.updateSubagent(accountId, input2.sessionId, deepReviewId, subRecord.id, {
                    status: "stopped",
                    engineSessionId: outcome2.engineSessionId,
                    startedAt: new Date(actualStartMs2).toISOString(),
                    endedAt: endIso2,
                    startedAtMs: actualStartMs2,
                    endedAtMs: actualEndMs2,
                    durationMs: actualEndMs2 - actualStartMs2,
                    rawFindingCount: 0,
                    summary: "\u5DF2\u505C\u6B62"
                  }), { subRecord, status: "stopped", findings: [] };
                if (scriptOverride.shouldFail) {
                  let errMsg = scriptOverride.errorMessage || `${subRecord.title} \u5B50\u4EE3\u7406\u6267\u884C\u5931\u8D25`;
                  return this.store.updateSubagent(accountId, input2.sessionId, deepReviewId, subRecord.id, {
                    status: "failed",
                    engineSessionId: outcome2.engineSessionId,
                    startedAt: new Date(actualStartMs2).toISOString(),
                    endedAt: endIso2,
                    startedAtMs: actualStartMs2,
                    endedAtMs: actualEndMs2,
                    durationMs: actualEndMs2 - actualStartMs2,
                    rawFindingCount: 0,
                    summary: errMsg,
                    errorCode: "SUBAGENT_FAILED",
                    errorMessage: errMsg
                  }), { subRecord, status: "failed", findings: [] };
                }
                let findings = scriptOverride.findings ?? outcome2.findings;
                return this.store.updateSubagent(accountId, input2.sessionId, deepReviewId, subRecord.id, {
                  status: "completed",
                  engineSessionId: outcome2.engineSessionId,
                  startedAt: new Date(actualStartMs2).toISOString(),
                  endedAt: endIso2,
                  startedAtMs: actualStartMs2,
                  endedAtMs: actualEndMs2,
                  durationMs: actualEndMs2 - actualStartMs2,
                  rawFindingCount: findings.length,
                  summary: `${subRecord.title}\u5B8C\u6210\uFF08\u53D1\u73B0 ${findings.length} \u9879\uFF09`,
                  errorCode: null,
                  errorMessage: null
                }), { subRecord, status: "completed", findings };
              }
              let spec = buildSubagentRunnerSpec({
                parentSessionId: input2.sessionId,
                accountId,
                projectId: session.projectId ?? null,
                cwd: session.cwd,
                additionalDirectories: session.additionalDirectories,
                model: session.model,
                effort: session.effort,
                parentPermissionMode: session.permissionMode,
                auth: runnerAuth,
                promptAppend: session.promptAppend
              }), promptText = formatDeepReviewSubagentPrompt(direction, diffSnapshot, args), outcome = await runReadOnlySubagentOnRunner({
                runner,
                spec,
                direction,
                promptText,
                diffSnapshot,
                timeoutMs: this.subagentTimeoutMs,
                minOverlapHoldMs: this.minOverlapHoldMs,
                onSessionStarted: (rs) => {
                  execution.subagentSessions.set(direction, rs);
                },
                isAborted: () => execution.aborted,
                projectId: session.projectId,
                guardOptions: this.subagentGuard
              }), actualStartMs = Math.min(startMs, outcome.startedAtMs), actualEndMs = Math.max(actualStartMs + 1, outcome.endedAtMs), endIso = nowIso();
              return this.store.updateSubagent(accountId, input2.sessionId, deepReviewId, subRecord.id, {
                status: outcome.status,
                engineSessionId: outcome.engineSessionId,
                startedAt: new Date(actualStartMs).toISOString(),
                endedAt: endIso,
                startedAtMs: actualStartMs,
                endedAtMs: actualEndMs,
                durationMs: actualEndMs - actualStartMs,
                rawFindingCount: outcome.findings.length,
                summary: outcome.summary,
                errorCode: outcome.errorCode,
                errorMessage: outcome.errorMessage
              }), {
                subRecord,
                status: outcome.status,
                findings: outcome.findings
              };
            })
          ), createdAt = nowIso(), rawRecords = [], rawOrdinal = 1;
          for (let item of subagentOutcomes)
            if (item.status === "completed")
              for (let f of item.findings)
                rawRecords.push({
                  id: f.id ?? newUuid(),
                  deepReviewId,
                  subagentId: item.subRecord.id,
                  accountId,
                  sessionId: input2.sessionId,
                  direction: item.subRecord.direction,
                  ordinal: rawOrdinal++,
                  filePath: normalizeReviewFilePath(f.filePath),
                  side: f.side === "old" ? "old" : "new",
                  lineNumber: f.lineNumber ?? null,
                  endLineNumber: f.endLineNumber ?? null,
                  severity: f.severity ?? "medium",
                  title: f.title.trim(),
                  description: f.description.trim(),
                  suggestion: f.suggestion ?? null,
                  codeSnippet: f.codeSnippet ?? null,
                  mergedIntoFindingId: null,
                  isDuplicate: !1,
                  dedupReason: "canonical",
                  createdAt
                });
          let deduped = deduplicateDeepReviewFindings({
            deepReviewId,
            accountId,
            sessionId: input2.sessionId,
            rawFindings: rawRecords,
            diffSnapshot,
            createdAt
          });
          this.store.replaceFindingsAndRaws(
            accountId,
            input2.sessionId,
            deepReviewId,
            deduped.findings,
            deduped.rawFindings
          );
          let completedCount = subagentOutcomes.filter((o) => o.status === "completed").length, failedCount = subagentOutcomes.filter((o) => o.status === "failed").length, stoppedCount = subagentOutcomes.filter((o) => o.status === "stopped").length, finalStatus = "completed", isIncomplete = !1, summary = "";
          execution.aborted || stoppedCount > 0 ? (finalStatus = "stopped", isIncomplete = !0, summary = `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5DF2\u4E2D\u6B62\uFF08\u5DF2\u5B8C\u6210 ${completedCount}/${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u5B50\u4EE3\u7406\uFF0C\u4FDD\u7559 ${deduped.findings.length} \u9879\u95EE\u9898\uFF09\u3002`) : failedCount > 0 && completedCount > 0 ? (finalStatus = "incomplete", isIncomplete = !0, summary = `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u4E0D\u5B8C\u6574\uFF08${completedCount}/${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u5B50\u4EE3\u7406\u5B8C\u6210\uFF0C${failedCount} \u4E2A\u5931\u8D25\uFF09\uFF1A\u5DF2\u4FDD\u7559\u5176\u4F59\u5B50\u4EE3\u7406\u7ED3\u679C\uFF0C\u539F\u59CB ${deduped.rawFindings.length} \u9879\u53BB\u91CD\u5F52\u5E76\u4E3A ${deduped.findings.length} \u9879\u95EE\u9898\u3002`) : failedCount === DEEP_REVIEW_PLANNED_SUBAGENT_COUNT ? (finalStatus = "failed", isIncomplete = !0, summary = `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5931\u8D25\uFF1A\u5168\u90E8 ${DEEP_REVIEW_PLANNED_SUBAGENT_COUNT} \u4E2A\u5B50\u4EE3\u7406\u5747\u672A\u5B8C\u6210\u3002`) : (finalStatus = "completed", isIncomplete = !1, summary = `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5B8C\u6210\uFF1A${completedCount} \u4E2A\u5E76\u884C\u5B50\u4EE3\u7406\u5171\u53D1\u73B0 ${deduped.rawFindings.length} \u9879\u539F\u59CB\u7ED3\u679C\uFF0C\u53BB\u91CD\u5F52\u5E76\u4E3A ${deduped.findings.length} \u9879\u95EE\u9898\uFF08\u53BB\u91CD ${deduped.counts.dedupedCount} \u9879\uFF09\u3002`);
          let updatedRun = this.store.updateRun(accountId, input2.sessionId, deepReviewId, {
            status: finalStatus,
            isIncomplete,
            summary,
            latestDiffVersion: diffSnapshot.diffVersion
          }), finalSnapshot = this.buildSnapshot(accountId, input2.sessionId, updatedRun, diffSnapshot);
          return this.emitUpdated(accountId, input2.sessionId, finalSnapshot), finalSnapshot;
        })();
        execution.promise = runPromise;
        try {
          return await runPromise;
        } finally {
          this.activeRuns.delete(deepReviewId);
        }
      }
      /**
       * Launch a deep review asynchronously and return as soon as the 3 subagent `RunnerSession`s have
       * started (used by stop-in-progress tests and live UI streaming).
       */
      async startDeepReviewInBackground(accountId, input2) {
        if (!input2.confirmed) {
          let cancelled = await this.cancelDeepReview(accountId, input2.sessionId, input2.deepReviewId);
          return {
            deepReviewId: cancelled.id,
            waitForSubagentsRunning: async () => [],
            completion: Promise.resolve(cancelled)
          };
        }
        let deepReviewId = input2.deepReviewId ?? newUuid(), completion = this.startDeepReview(accountId, {
          ...input2,
          deepReviewId
        });
        return {
          deepReviewId,
          waitForSubagentsRunning: async (minCount = DEEP_REVIEW_PLANNED_SUBAGENT_COUNT, timeoutMs = 15e3) => {
            let deadline = Date.now() + timeoutMs;
            for (; Date.now() < deadline; ) {
              let exec2 = this.activeRuns.get(deepReviewId);
              if (exec2 && exec2.subagentSessions.size >= minCount)
                return [...exec2.subagentSessions.values()];
              await new Promise((r) => setTimeout(r, 20));
            }
            let exec = this.activeRuns.get(deepReviewId);
            return exec ? [...exec.subagentSessions.values()] : [];
          },
          completion
        };
      }
      /**
       * DEEPREVIEW-04: Stop a running deep review within 2 seconds, reclaiming all owned subagent
       * process trees by reusing each subagent `RunnerSession`'s `interrupt()` + `close()` (which
       * invokes `LocalClaudeSession`'s built-in `ToolTreeGuard`, never custom `taskkill`).
       * Does not affect the main session or any other workbench session.
       */
      async stopDeepReview(accountId, sessionId2, deepReviewId) {
        this.ensureSessionActive(accountId, sessionId2);
        let t02 = Date.now(), exec = this.activeRuns.get(deepReviewId);
        if (exec && exec.accountId === accountId && exec.sessionId === sessionId2) {
          exec.aborted = !0;
          let sessions = [...exec.subagentSessions.values()];
          await Promise.all(
            sessions.map(async (rs) => {
              try {
                await rs.interrupt();
              } catch {
              }
              try {
                await rs.close();
              } catch {
              }
            })
          ), exec.promise && await Promise.race([
            exec.promise.catch(() => {
            }),
            new Promise((r) => setTimeout(r, 1800))
          ]);
        }
        let stopElapsedMs = Date.now() - t02, run3 = this.store.getRun(accountId, sessionId2, deepReviewId);
        if (!run3)
          throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let subagents = this.store.listSubagents(accountId, sessionId2, deepReviewId), now5 = nowIso(), nowMs = Date.now();
        for (let sub of subagents)
          if (sub.status === "running" || sub.status === "pending") {
            let startMs = sub.startedAtMs ?? nowMs;
            this.store.updateSubagent(accountId, sessionId2, deepReviewId, sub.id, {
              status: "stopped",
              endedAt: now5,
              endedAtMs: Math.max(startMs + 1, nowMs),
              durationMs: Math.max(1, nowMs - startMs),
              summary: "\u5DF2\u7531\u7528\u6237\u4E2D\u6B62"
            });
          }
        let updatedRun = this.store.updateRun(accountId, sessionId2, deepReviewId, {
          status: "stopped",
          isIncomplete: !0,
          stopElapsedMs,
          summary: `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5DF2\u505C\u6B62\uFF08\u8017\u65F6 ${stopElapsedMs} ms \u56DE\u6536\u5168\u90E8\u5B50\u4EE3\u7406\uFF09\u3002`
        }) ?? run3, diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2), snapshot = this.buildSnapshot(accountId, sessionId2, updatedRun, diffSnapshot);
        return this.emitUpdated(accountId, sessionId2, snapshot), { snapshot, stopElapsedMs };
      }
      async getDeepReview(accountId, sessionId2, deepReviewId) {
        this.ensureSessionActive(accountId, sessionId2);
        let run3 = this.store.getRun(accountId, sessionId2, deepReviewId);
        if (!run3)
          throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot);
      }
      async getLatestDeepReview(accountId, sessionId2) {
        this.ensureSessionActive(accountId, sessionId2);
        let run3 = this.store.getLatestRun(accountId, sessionId2);
        if (!run3) return null;
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot);
      }
      async listDeepReviews(accountId, sessionId2) {
        this.ensureSessionActive(accountId, sessionId2);
        let runs2 = this.store.listRuns(accountId, sessionId2);
        if (runs2.length === 0) return [];
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return runs2.map((run3) => this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot));
      }
      /**
       * Dismiss / ignore a single deduplicated finding (`REVIEW-03` / `DEEPREVIEW-03`).
       */
      async dismissFinding(accountId, sessionId2, deepReviewId, findingId) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot modify deep review findings in an archived session");
        let run3 = this.store.getRun(accountId, sessionId2, deepReviewId);
        if (!run3) throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let current = this.store.getFinding(accountId, sessionId2, deepReviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "deep review finding not found", { hint: "finding_not_found" });
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2), now5 = nowIso(), history = [
          ...current.statusHistory,
          {
            status: "dismissed",
            at: now5,
            diffVersion: diffSnapshot.diffVersion,
            messageId: null,
            note: "dismissed_by_user"
          }
        ];
        this.store.updateFinding(accountId, sessionId2, deepReviewId, findingId, {
          status: "dismissed",
          dismissedAt: now5,
          statusHistory: history
        });
        let review2 = this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot), updatedFinding = review2.findings.find((f) => f.id === findingId);
        return this.emitUpdated(accountId, sessionId2, review2), { review: review2, finding: updatedFinding };
      }
      async reopenFinding(accountId, sessionId2, deepReviewId, findingId) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot modify deep review findings in an archived session");
        let run3 = this.store.getRun(accountId, sessionId2, deepReviewId);
        if (!run3) throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let current = this.store.getFinding(accountId, sessionId2, deepReviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "deep review finding not found", { hint: "finding_not_found" });
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2), now5 = nowIso(), history = [
          ...current.statusHistory,
          {
            status: "open",
            at: now5,
            diffVersion: diffSnapshot.diffVersion,
            messageId: null,
            note: "reopened_by_user"
          }
        ];
        this.store.updateFinding(accountId, sessionId2, deepReviewId, findingId, {
          status: "open",
          dismissedAt: null,
          statusHistory: history
        });
        let review2 = this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot), updatedFinding = review2.findings.find((f) => f.id === findingId);
        return this.emitUpdated(accountId, sessionId2, review2), { review: review2, finding: updatedFinding };
      }
      async waitForMainSessionTurn(accountId, sessionId2, seqBefore) {
        let deadline = Date.now() + this.turnWaitTimeoutMs;
        for (; Date.now() < deadline; ) {
          if (this.getService().listEvents(accountId, sessionId2, seqBefore).some((e10) => e10.kind === "turn.completed" || e10.kind === "error"))
            return;
          await new Promise((r) => setTimeout(r, 15));
        }
      }
      /**
       * Explicit user-initiated single-item fix ("Fix this one", `REVIEW-03` & `DEEPREVIEW-04`).
       */
      async fixFinding(accountId, sessionId2, deepReviewId, findingId, opts) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot fix deep review findings in an archived session");
        if (!this.store.getRun(accountId, sessionId2, deepReviewId)) throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let current = this.store.getFinding(accountId, sessionId2, deepReviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "deep review finding not found", { hint: "finding_not_found" });
        let previousDiffVersion = (await this.getDiff().getSessionDiff(accountId, sessionId2)).diffVersion, promptText = formatSingleFindingFixPrompt(current), eventsBefore = this.getService().listEvents(accountId, sessionId2), lastSeq = eventsBefore.length > 0 ? eventsBefore[eventsBefore.length - 1].seq : 0, sendResult = await this.getService().dispatch(accountId, {
          v: 1,
          commandId: opts?.commandId ?? newUuid(),
          clientId: opts?.clientId ?? "workbench-deep-review-client",
          clientKind: opts?.clientKind ?? "desktop",
          type: "message.send",
          sessionId: sessionId2,
          text: promptText
        });
        if (!sendResult.ok)
          throw new WorkbenchError(sendResult.error.code, sendResult.error.message, {
            detail: sendResult.error.detail,
            hint: sendResult.error.hint
          });
        let messageId = sendResult.data.messageId, reqAt = nowIso(), historyAfterReq = [
          ...current.statusHistory,
          {
            status: "fix_requested",
            at: reqAt,
            diffVersion: previousDiffVersion,
            messageId,
            note: "fix_this_one"
          }
        ];
        this.store.updateFinding(accountId, sessionId2, deepReviewId, findingId, {
          status: "fix_requested",
          fixMessageId: messageId,
          statusHistory: historyAfterReq
        }), await this.waitForMainSessionTurn(accountId, sessionId2, lastSeq);
        let afterDiff = await this.getDiff().getSessionDiff(accountId, sessionId2), resolvedDiffVersion = (afterDiff.files.find((f) => f.path === current.filePath) ?? null)?.diffVersion ?? afterDiff.diffVersion, resolvedAt = nowIso(), historyAfterFixed = [
          ...historyAfterReq,
          {
            status: "fixed",
            at: resolvedAt,
            diffVersion: resolvedDiffVersion,
            messageId,
            note: "fix_completed"
          }
        ];
        this.store.updateFinding(accountId, sessionId2, deepReviewId, findingId, {
          status: "fixed",
          fixMessageId: messageId,
          resolvedDiffVersion,
          resolvedAt,
          statusHistory: historyAfterFixed
        }), this.store.updateRun(accountId, sessionId2, deepReviewId, {
          latestDiffVersion: afterDiff.diffVersion,
          lastFixMessageId: messageId
        });
        let updatedRun = this.store.getRun(accountId, sessionId2, deepReviewId), review2 = this.buildSnapshot(accountId, sessionId2, updatedRun, afterDiff), updatedFinding = review2.findings.find((f) => f.id === findingId);
        return this.emitUpdated(accountId, sessionId2, review2), {
          review: review2,
          finding: updatedFinding,
          messageId,
          delivery: sendResult.data.delivery,
          promptText,
          previousDiffVersion,
          newDiffVersion: afterDiff.diffVersion
        };
      }
      /**
       * Explicit user-initiated batch fix for remaining open findings ("Apply fixes", `REVIEW-04` & `DEEPREVIEW-04`).
       */
      async applyFixes(accountId, sessionId2, deepReviewId, opts) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot apply fixes in an archived session");
        if (!this.store.getRun(accountId, sessionId2, deepReviewId)) throw new WorkbenchError("INVALID_COMMAND", "deep review run not found", { hint: "deep_review_not_found" });
        let openFindings = this.store.listFindings(accountId, sessionId2, deepReviewId).filter((f) => f.status === "open");
        if (openFindings.length === 0)
          throw new WorkbenchError("INVALID_COMMAND", "no open deep review findings to fix", { hint: "no_open_findings" });
        let previousDiffVersion = (await this.getDiff().getSessionDiff(accountId, sessionId2)).diffVersion, promptText = formatBatchFindingsFixPrompt(openFindings), eventsBefore = this.getService().listEvents(accountId, sessionId2), lastSeq = eventsBefore.length > 0 ? eventsBefore[eventsBefore.length - 1].seq : 0, sendResult = await this.getService().dispatch(accountId, {
          v: 1,
          commandId: opts?.commandId ?? newUuid(),
          clientId: opts?.clientId ?? "workbench-deep-review-client",
          clientKind: opts?.clientKind ?? "desktop",
          type: "message.send",
          sessionId: sessionId2,
          text: promptText
        });
        if (!sendResult.ok)
          throw new WorkbenchError(sendResult.error.code, sendResult.error.message, {
            detail: sendResult.error.detail,
            hint: sendResult.error.hint
          });
        let messageId = sendResult.data.messageId, reqAt = nowIso();
        for (let finding of openFindings) {
          let historyAfterReq = [
            ...finding.statusHistory,
            {
              status: "fix_requested",
              at: reqAt,
              diffVersion: previousDiffVersion,
              messageId,
              note: "apply_fixes_batch"
            }
          ];
          this.store.updateFinding(accountId, sessionId2, deepReviewId, finding.id, {
            status: "fix_requested",
            fixMessageId: messageId,
            statusHistory: historyAfterReq
          });
        }
        await this.waitForMainSessionTurn(accountId, sessionId2, lastSeq);
        let afterDiff = await this.getDiff().getSessionDiff(accountId, sessionId2), resolvedAt = nowIso();
        for (let finding of openFindings) {
          let latestFinding = this.store.getFinding(accountId, sessionId2, deepReviewId, finding.id) ?? finding, resolvedDiffVersion = (afterDiff.files.find((f) => f.path === finding.filePath) ?? null)?.diffVersion ?? afterDiff.diffVersion, historyAfterFixed = [
            ...latestFinding.statusHistory,
            {
              status: "fixed",
              at: resolvedAt,
              diffVersion: resolvedDiffVersion,
              messageId,
              note: "apply_fixes_completed"
            }
          ];
          this.store.updateFinding(accountId, sessionId2, deepReviewId, finding.id, {
            status: "fixed",
            fixMessageId: messageId,
            resolvedDiffVersion,
            resolvedAt,
            statusHistory: historyAfterFixed
          });
        }
        this.store.updateRun(accountId, sessionId2, deepReviewId, {
          latestDiffVersion: afterDiff.diffVersion,
          lastFixMessageId: messageId
        });
        let updatedRun = this.store.getRun(accountId, sessionId2, deepReviewId), review2 = this.buildSnapshot(accountId, sessionId2, updatedRun, afterDiff), openIds = new Set(openFindings.map((f) => f.id)), fixedRecords = review2.findings.filter((f) => openIds.has(f.id)), skippedRecords = review2.findings.filter((f) => !openIds.has(f.id));
        return this.emitUpdated(accountId, sessionId2, review2), {
          review: review2,
          fixedFindings: fixedRecords,
          skippedFindings: skippedRecords,
          submittedCount: fixedRecords.length,
          messageId,
          delivery: sendResult.data.delivery,
          promptText,
          previousDiffVersion,
          newDiffVersion: afterDiff.diffVersion
        };
      }
      async sleepAbortable(ms2, isAborted3) {
        let deadline = Date.now() + ms2;
        for (; Date.now() < deadline && !isAborted3(); )
          await new Promise((r) => setTimeout(r, Math.min(20, deadline - Date.now())));
      }
    };

export { DIRECT_SUBAGENT_RUNNER_KINDS, WorkbenchDeepReviewService, runDeepReviewCommand };
