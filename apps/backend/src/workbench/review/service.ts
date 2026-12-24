// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { computeReviewCounts, formatBatchFindingsFixPrompt, formatCodeReviewPrompt, formatSingleFindingFixPrompt, groupFindingsByFile, locateFindingInDiff, normalizeReviewFilePath, parseReviewOutput, reconcileFindingWithDiff } from "./parser";

let WorkbenchReviewService;





    WorkbenchReviewService = class {
      getService;
      getDiff;
      reviewStore;
      turnWaitTimeoutMs;
      listeners = /* @__PURE__ */ new Set();
      constructor(opts) {
        this.getService = opts.service, this.getDiff = opts.diff, this.reviewStore = opts.reviewStore, this.turnWaitTimeoutMs = opts.turnWaitTimeoutMs ?? 4e3;
      }
      /** Subscribe to review run / finding state updates. */
      onReviewUpdated(listener) {
        return this.listeners.add(listener), () => {
          this.listeners.delete(listener);
        };
      }
      ensureSessionActive(accountId, sessionId2) {
        let session = this.getService().getSession(accountId, sessionId2);
        return { archived: session.live.state === "archived" || session.archivedAt !== null };
      }
      emitUpdated(accountId, sessionId2, snapshot) {
        let payload = {
          reviewId: snapshot.id,
          reviewScope: "local",
          isCloudService: !1,
          status: snapshot.status,
          isEmptyDiff: snapshot.isEmptyDiff,
          summary: snapshot.summary,
          originDiffVersion: snapshot.originDiffVersion,
          latestDiffVersion: snapshot.latestDiffVersion,
          counts: snapshot.counts
        };
        for (let listener of this.listeners)
          try {
            listener({ accountId, sessionId: sessionId2, payload, snapshot });
          } catch {
          }
      }
      /**
       * Wait until the session finishes the turn triggered by `messageId` (used with FakeRunner / LocalClaudeRunner).
       */
      async waitForTurnAfterMessage(accountId, sessionId2, seqBefore) {
        let deadline = Date.now() + this.turnWaitTimeoutMs;
        for (; Date.now() < deadline; ) {
          let events3 = this.getService().listEvents(accountId, sessionId2, seqBefore);
          if (events3.some((e10) => e10.kind === "turn.completed" || e10.kind === "error"))
            return { assistantTexts: events3.filter((e10) => e10.kind === "assistant.message" && !e10.payload.parentToolUseId).map((e10) => e10.payload.text) };
          await new Promise((r) => setTimeout(r, 15));
        }
        return { assistantTexts: this.getService().listEvents(accountId, sessionId2, seqBefore).filter((e10) => e10.kind === "assistant.message" && !e10.payload.parentToolUseId).map((e10) => e10.payload.text) };
      }
      /**
       * Build a full `ReviewRunSnapshot` reconciled against the current `SessionDiffSnapshot`.
       */
      buildSnapshot(accountId, sessionId2, run3, diffSnapshot) {
        let reconciledFindings = this.reviewStore.listFindings(accountId, sessionId2, run3.id).map((f) => {
          let reconciled = reconcileFindingWithDiff(f, diffSnapshot);
          return (reconciled.inCurrentDiff !== f.inCurrentDiff || reconciled.unlocatableReason !== f.unlocatableReason || reconciled.currentDiffVersion !== f.currentDiffVersion) && this.reviewStore.updateFinding(accountId, sessionId2, run3.id, f.id, {
            currentDiffVersion: reconciled.currentDiffVersion,
            inCurrentDiff: reconciled.inCurrentDiff,
            unlocatableReason: reconciled.unlocatableReason,
            hunkHeader: reconciled.hunkHeader,
            lineContent: reconciled.lineContent
          }), reconciled;
        }), latestDiffVersion = diffSnapshot.diffVersion, currentRun = run3;
        run3.latestDiffVersion !== latestDiffVersion && (currentRun = this.reviewStore.updateRun(accountId, sessionId2, run3.id, { latestDiffVersion }) ?? run3);
        let fileGroups = groupFindingsByFile(reconciledFindings, diffSnapshot), counts = computeReviewCounts(reconciledFindings, fileGroups);
        return {
          ...currentRun,
          counts,
          findings: reconciledFindings,
          fileGroups
        };
      }
      /**
       * Execute `/code-review` on a local session (`REVIEW-01`):
       * - If the session has no working-tree changes (`diffSnapshot.isEmpty`), creates and returns an
       *   explicit `no_changes` (`isEmptyDiff: true`) review card result without calling the model.
       * - If the session has changes, dispatches `/code-review` (unless `findings` or `assistantText`
       *   are already supplied), parses findings, locates each finding in the current diff hunks,
       *   groups findings by file into a Code Review Card, and persists the run.
       */
      async runCodeReview(accountId, input2) {
        let { archived } = this.ensureSessionActive(accountId, input2.sessionId);
        if (archived)
          throw new WorkbenchError("SESSION_ARCHIVED", "cannot run /code-review on an archived session");
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, input2.sessionId), args = (input2.args ?? "").trim(), commandText = args ? `/code-review ${args}` : "/code-review";
        if (diffSnapshot.isEmpty || diffSnapshot.files.length === 0) {
          let noChangesRun = this.reviewStore.createRun({
            accountId,
            sessionId: input2.sessionId,
            commandText,
            status: "no_changes",
            isEmptyDiff: !0,
            summary: input2.summary?.trim() || "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u672A\u63D0\u4EA4\u7684\u4EE3\u7801\u6539\u52A8\uFF08\u65E0\u5DEE\u5F02\uFF09\uFF0C\u65E0\u9700\u6267\u884C\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u3002",
            originDiffVersion: diffSnapshot.diffVersion,
            latestDiffVersion: diffSnapshot.diffVersion,
            triggerMessageId: null
          }), snapshot2 = this.buildSnapshot(accountId, input2.sessionId, noChangesRun, diffSnapshot);
          return this.emitUpdated(accountId, input2.sessionId, snapshot2), snapshot2;
        }
        let rawFindings = [], summary = input2.summary?.trim() ?? "", triggerMessageId = null;
        if (input2.findings && input2.findings.length > 0)
          rawFindings = input2.findings, summary || (summary = `\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u5728 ${new Set(rawFindings.map((f) => normalizeReviewFilePath(f.filePath))).size} \u4E2A\u6587\u4EF6\u4E2D\u53D1\u73B0 ${rawFindings.length} \u9879\u95EE\u9898\u3002`);
        else if (typeof input2.assistantText == "string" && input2.assistantText.trim()) {
          let parsed = parseReviewOutput(input2.assistantText, diffSnapshot);
          rawFindings = parsed.findings, summary || (summary = parsed.summary);
        } else {
          let eventsBefore = this.getService().listEvents(accountId, input2.sessionId), lastSeq = eventsBefore.length > 0 ? eventsBefore[eventsBefore.length - 1].seq : 0, promptText = formatCodeReviewPrompt(diffSnapshot, args), sendResult = await this.getService().dispatch(accountId, {
            v: 1,
            commandId: input2.commandId ?? newUuid(),
            clientId: input2.clientId ?? "workbench-review-client",
            clientKind: input2.clientKind ?? "desktop",
            type: "message.send",
            sessionId: input2.sessionId,
            text: promptText
          });
          if (!sendResult.ok)
            throw new WorkbenchError(sendResult.error.code, sendResult.error.message, {
              detail: sendResult.error.detail,
              hint: sendResult.error.hint
            });
          triggerMessageId = sendResult.data.messageId;
          let { assistantTexts } = await this.waitForTurnAfterMessage(accountId, input2.sessionId, lastSeq), combinedAssistantText = assistantTexts.join(`

`), parsed = parseReviewOutput(combinedAssistantText, diffSnapshot);
          rawFindings = parsed.findings, summary || (summary = parsed.summary);
        }
        let run3 = this.reviewStore.createRun({
          accountId,
          sessionId: input2.sessionId,
          commandText,
          status: "completed",
          isEmptyDiff: !1,
          summary: summary || "\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\u3002",
          originDiffVersion: diffSnapshot.diffVersion,
          latestDiffVersion: diffSnapshot.diffVersion,
          triggerMessageId
        }), createdAt = nowIso();
        rawFindings.forEach((item, index) => {
          let normPath = normalizeReviewFilePath(item.filePath), loc = locateFindingInDiff(
            {
              filePath: normPath,
              side: item.side,
              lineNumber: item.lineNumber
            },
            diffSnapshot
          ), originVer = loc.fileDiffVersion ?? diffSnapshot.diffVersion, initialHistory = [
            {
              status: "open",
              at: createdAt,
              diffVersion: originVer,
              messageId: triggerMessageId,
              note: "reported_by_code_review"
            }
          ];
          this.reviewStore.createFinding({
            id: item.id,
            reviewId: run3.id,
            accountId,
            sessionId: input2.sessionId,
            ordinal: index + 1,
            filePath: normPath,
            side: loc.side,
            lineNumber: loc.lineNumber,
            endLineNumber: item.endLineNumber ?? null,
            severity: item.severity ?? "medium",
            title: item.title.trim(),
            description: item.description.trim(),
            suggestion: item.suggestion ?? null,
            codeSnippet: item.codeSnippet ?? null,
            originDiffVersion: originVer,
            currentDiffVersion: originVer,
            resolvedDiffVersion: null,
            inCurrentDiff: loc.inCurrentDiff,
            unlocatableReason: loc.unlocatableReason,
            hunkHeader: loc.hunkHeader,
            lineContent: loc.lineContent,
            status: "open",
            statusHistory: initialHistory,
            createdAt
          });
        });
        let snapshot = this.buildSnapshot(accountId, input2.sessionId, run3, diffSnapshot);
        return this.emitUpdated(accountId, input2.sessionId, snapshot), snapshot;
      }
      /** Get a specific review run snapshot reconciled with the session's current diff. */
      async getReview(accountId, sessionId2, reviewId) {
        this.ensureSessionActive(accountId, sessionId2);
        let run3 = this.reviewStore.getRun(accountId, sessionId2, reviewId);
        if (!run3)
          throw new WorkbenchError("INVALID_COMMAND", "review run not found", { hint: "review_not_found" });
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot);
      }
      /** Get the latest review run snapshot for a session, or null if none exists. */
      async getLatestReview(accountId, sessionId2) {
        this.ensureSessionActive(accountId, sessionId2);
        let run3 = this.reviewStore.getLatestRun(accountId, sessionId2);
        if (!run3) return null;
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot);
      }
      /** List all review run snapshots for a session (newest first). */
      async listReviews(accountId, sessionId2) {
        this.ensureSessionActive(accountId, sessionId2);
        let runs2 = this.reviewStore.listRuns(accountId, sessionId2);
        if (runs2.length === 0) return [];
        let diffSnapshot = await this.getDiff().getSessionDiff(accountId, sessionId2);
        return runs2.map((run3) => this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot));
      }
      /**
       * Dismiss / ignore a single finding (`REVIEW-03`).
       * Marks the finding as `'dismissed'` and appends a traceable entry to `statusHistory`.
       */
      async dismissFinding(accountId, sessionId2, reviewId, findingId) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot modify review findings in an archived session");
        let run3 = this.reviewStore.getRun(accountId, sessionId2, reviewId);
        if (!run3) throw new WorkbenchError("INVALID_COMMAND", "review run not found", { hint: "review_not_found" });
        let current = this.reviewStore.getFinding(accountId, sessionId2, reviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "review finding not found", { hint: "finding_not_found" });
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
        this.reviewStore.updateFinding(accountId, sessionId2, reviewId, findingId, {
          status: "dismissed",
          dismissedAt: now5,
          statusHistory: history
        });
        let review2 = this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot), updatedFinding = review2.findings.find((f) => f.id === findingId);
        return this.emitUpdated(accountId, sessionId2, review2), { review: review2, finding: updatedFinding };
      }
      /**
       * Reopen a previously dismissed finding back to `'open'`.
       */
      async reopenFinding(accountId, sessionId2, reviewId, findingId) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot modify review findings in an archived session");
        let run3 = this.reviewStore.getRun(accountId, sessionId2, reviewId);
        if (!run3) throw new WorkbenchError("INVALID_COMMAND", "review run not found", { hint: "review_not_found" });
        let current = this.reviewStore.getFinding(accountId, sessionId2, reviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "review finding not found", { hint: "finding_not_found" });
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
        this.reviewStore.updateFinding(accountId, sessionId2, reviewId, findingId, {
          status: "open",
          dismissedAt: null,
          statusHistory: history
        });
        let review2 = this.buildSnapshot(accountId, sessionId2, run3, diffSnapshot), updatedFinding = review2.findings.find((f) => f.id === findingId);
        return this.emitUpdated(accountId, sessionId2, review2), { review: review2, finding: updatedFinding };
      }
      /**
       * Single-item fix ("Fix this one", `REVIEW-03`):
       * Submits ONLY the specified finding to `SessionService.dispatch` (`message.send`),
       * waits for the turn to complete, refreshes the diff, and updates the finding's status
       * to `'fixed'` with full diffVersion and messageId traceability.
       */
      async fixFinding(accountId, sessionId2, reviewId, findingId, opts) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot fix review findings in an archived session");
        if (!this.reviewStore.getRun(accountId, sessionId2, reviewId)) throw new WorkbenchError("INVALID_COMMAND", "review run not found", { hint: "review_not_found" });
        let current = this.reviewStore.getFinding(accountId, sessionId2, reviewId, findingId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "review finding not found", { hint: "finding_not_found" });
        let previousDiffVersion = (await this.getDiff().getSessionDiff(accountId, sessionId2)).diffVersion, promptText = formatSingleFindingFixPrompt(current), eventsBefore = this.getService().listEvents(accountId, sessionId2), lastSeq = eventsBefore.length > 0 ? eventsBefore[eventsBefore.length - 1].seq : 0, sendResult = await this.getService().dispatch(accountId, {
          v: 1,
          commandId: opts?.commandId ?? newUuid(),
          clientId: opts?.clientId ?? "workbench-review-client",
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
        this.reviewStore.updateFinding(accountId, sessionId2, reviewId, findingId, {
          status: "fix_requested",
          fixMessageId: messageId,
          statusHistory: historyAfterReq
        }), await this.waitForTurnAfterMessage(accountId, sessionId2, lastSeq);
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
        this.reviewStore.updateFinding(accountId, sessionId2, reviewId, findingId, {
          status: "fixed",
          fixMessageId: messageId,
          resolvedDiffVersion,
          resolvedAt,
          statusHistory: historyAfterFixed
        }), this.reviewStore.updateRun(accountId, sessionId2, reviewId, {
          latestDiffVersion: afterDiff.diffVersion,
          lastFixMessageId: messageId
        });
        let updatedRun = this.reviewStore.getRun(accountId, sessionId2, reviewId), review2 = this.buildSnapshot(accountId, sessionId2, updatedRun, afterDiff), updatedFinding = review2.findings.find((f) => f.id === findingId);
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
       * Fix all open findings ("Apply fixes", `REVIEW-04`):
       * - Filters findings for `status === 'open'` only (dismissed and already-fixed items are skipped).
       * - If 0 open findings remain, throws `INVALID_COMMAND` (`hint: 'no_open_findings'`).
       * - Synthesizes one batch prompt containing ONLY the open findings and dispatches `message.send`.
       * - Refreshes the diff snapshot after the turn and updates the fixed findings with `resolvedDiffVersion`,
       *   `fixMessageId`, and `statusHistory` so every original finding's status is traceable.
       */
      async applyFixes(accountId, sessionId2, reviewId, opts) {
        let { archived } = this.ensureSessionActive(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot apply fixes in an archived session");
        if (!this.reviewStore.getRun(accountId, sessionId2, reviewId)) throw new WorkbenchError("INVALID_COMMAND", "review run not found", { hint: "review_not_found" });
        let allFindings = this.reviewStore.listFindings(accountId, sessionId2, reviewId), openFindings = allFindings.filter((f) => f.status === "open"), skippedFindings = allFindings.filter((f) => f.status !== "open");
        if (openFindings.length === 0)
          throw new WorkbenchError("INVALID_COMMAND", "no open review findings to fix", { hint: "no_open_findings" });
        let previousDiffVersion = (await this.getDiff().getSessionDiff(accountId, sessionId2)).diffVersion, promptText = formatBatchFindingsFixPrompt(openFindings), eventsBefore = this.getService().listEvents(accountId, sessionId2), lastSeq = eventsBefore.length > 0 ? eventsBefore[eventsBefore.length - 1].seq : 0, sendResult = await this.getService().dispatch(accountId, {
          v: 1,
          commandId: opts?.commandId ?? newUuid(),
          clientId: opts?.clientId ?? "workbench-review-client",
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
          this.reviewStore.updateFinding(accountId, sessionId2, reviewId, finding.id, {
            status: "fix_requested",
            fixMessageId: messageId,
            statusHistory: historyAfterReq
          });
        }
        await this.waitForTurnAfterMessage(accountId, sessionId2, lastSeq);
        let afterDiff = await this.getDiff().getSessionDiff(accountId, sessionId2), resolvedAt = nowIso();
        for (let finding of openFindings) {
          let latestFinding = this.reviewStore.getFinding(accountId, sessionId2, reviewId, finding.id) ?? finding, resolvedDiffVersion = (afterDiff.files.find((f) => f.path === finding.filePath) ?? null)?.diffVersion ?? afterDiff.diffVersion, historyAfterFixed = [
            ...latestFinding.statusHistory,
            {
              status: "fixed",
              at: resolvedAt,
              diffVersion: resolvedDiffVersion,
              messageId,
              note: "apply_fixes_completed"
            }
          ];
          this.reviewStore.updateFinding(accountId, sessionId2, reviewId, finding.id, {
            status: "fixed",
            fixMessageId: messageId,
            resolvedDiffVersion,
            resolvedAt,
            statusHistory: historyAfterFixed
          });
        }
        this.reviewStore.updateRun(accountId, sessionId2, reviewId, {
          latestDiffVersion: afterDiff.diffVersion,
          lastFixMessageId: messageId
        });
        let updatedRun = this.reviewStore.getRun(accountId, sessionId2, reviewId), review2 = this.buildSnapshot(accountId, sessionId2, updatedRun, afterDiff), openIds = new Set(openFindings.map((f) => f.id)), fixedRecords = review2.findings.filter((f) => openIds.has(f.id)), skippedRecords = review2.findings.filter((f) => !openIds.has(f.id));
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
    };

export { WorkbenchReviewService };
