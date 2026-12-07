// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";

let DEEP_REVIEW_DIRECTIONS, DEEP_REVIEW_PLANNED_SUBAGENT_COUNT, DEEP_REVIEW_RUN_STATUSES, DEEP_REVIEW_SUBAGENT_STATUSES, DEEP_REVIEW_PREPARE_COMMAND_CHECK, DEEP_REVIEW_START_COMMAND_CHECK, DEEP_REVIEW_STOP_COMMAND_CHECK, DEEP_REVIEW_DISMISS_FINDING_COMMAND_CHECK, DEEP_REVIEW_FIX_FINDING_COMMAND_CHECK, DEEP_REVIEW_APPLY_FIXES_COMMAND_CHECK, DEEP_REVIEW_UPDATED_PAYLOAD_CHECK;

    DEEP_REVIEW_DIRECTIONS = ["correctness", "security", "maintainability"], DEEP_REVIEW_PLANNED_SUBAGENT_COUNT = 3, DEEP_REVIEW_RUN_STATUSES = [
      "pending_confirmation",
      "cancelled",
      "running",
      "completed",
      "incomplete",
      "no_changes",
      "stopped",
      "failed"
    ], DEEP_REVIEW_SUBAGENT_STATUSES = [
      "pending",
      "running",
      "completed",
      "failed",
      "stopped"
    ], DEEP_REVIEW_PREPARE_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      args: c3.optional(c3.string({ max: 2e3 }))
    }), DEEP_REVIEW_START_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      deepReviewId: c3.optional(c3.uuid()),
      args: c3.optional(c3.string({ max: 2e3 })),
      confirmed: c3.boolean()
    }), DEEP_REVIEW_STOP_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      deepReviewId: c3.uuid()
    }), DEEP_REVIEW_DISMISS_FINDING_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      deepReviewId: c3.uuid(),
      findingId: c3.uuid()
    }), DEEP_REVIEW_FIX_FINDING_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      deepReviewId: c3.uuid(),
      findingId: c3.uuid()
    }), DEEP_REVIEW_APPLY_FIXES_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      deepReviewId: c3.uuid()
    }), DEEP_REVIEW_UPDATED_PAYLOAD_CHECK = c3.object({
      deepReviewId: c3.uuid(),
      linkedReviewId: c3.nullable(c3.uuid()),
      reviewScope: c3.literal("local_deep"),
      isCloudService: c3.literal(!1),
      isUltrareview: c3.literal(!1),
      status: c3.oneOf(DEEP_REVIEW_RUN_STATUSES),
      usageConfirmed: c3.boolean(),
      plannedSubagentCount: c3.number({ int: !0, min: 1, max: 10 }),
      startedSubagentCount: c3.number({ int: !0, min: 0, max: 10 }),
      isIncomplete: c3.boolean(),
      isEmptyDiff: c3.boolean(),
      autoAppliedFixes: c3.literal(!1),
      summary: c3.string({ max: 2e4 }),
      originDiffVersion: c3.string({ min: 1, max: 128 }),
      latestDiffVersion: c3.string({ min: 1, max: 128 }),
      counts: c3.object({
        totalCount: c3.number({ int: !0, min: 0 }),
        openCount: c3.number({ int: !0, min: 0 }),
        fixedCount: c3.number({ int: !0, min: 0 }),
        dismissedCount: c3.number({ int: !0, min: 0 }),
        locatableCount: c3.number({ int: !0, min: 0 }),
        unlocatableCount: c3.number({ int: !0, min: 0 }),
        fileCount: c3.number({ int: !0, min: 0 }),
        rawTotalCount: c3.number({ int: !0, min: 0 }),
        dedupedCount: c3.number({ int: !0, min: 0 })
      }),
      concurrency: c3.object({
        plannedSubagentCount: c3.number({ int: !0, min: 0 }),
        startedSubagentCount: c3.number({ int: !0, min: 0 }),
        completedSubagentCount: c3.number({ int: !0, min: 0 }),
        failedSubagentCount: c3.number({ int: !0, min: 0 }),
        stoppedSubagentCount: c3.number({ int: !0, min: 0 }),
        overlappingPairCount: c3.number({ int: !0, min: 0 }),
        maxConcurrentSubagents: c3.number({ int: !0, min: 0 }),
        hasParallelOverlap: c3.boolean()
      }),
      subagents: c3.array(
        c3.object({
          id: c3.uuid(),
          direction: c3.oneOf(DEEP_REVIEW_DIRECTIONS),
          status: c3.oneOf(DEEP_REVIEW_SUBAGENT_STATUSES),
          rawFindingCount: c3.number({ int: !0, min: 0 }),
          errorMessage: c3.nullable(c3.string({ max: 2e3 }))
        }),
        { max: 10 }
      )
    });

export { DEEP_REVIEW_APPLY_FIXES_COMMAND_CHECK, DEEP_REVIEW_DIRECTIONS, DEEP_REVIEW_DISMISS_FINDING_COMMAND_CHECK, DEEP_REVIEW_FIX_FINDING_COMMAND_CHECK, DEEP_REVIEW_PLANNED_SUBAGENT_COUNT, DEEP_REVIEW_PREPARE_COMMAND_CHECK, DEEP_REVIEW_RUN_STATUSES, DEEP_REVIEW_START_COMMAND_CHECK, DEEP_REVIEW_STOP_COMMAND_CHECK, DEEP_REVIEW_SUBAGENT_STATUSES, DEEP_REVIEW_UPDATED_PAYLOAD_CHECK };
