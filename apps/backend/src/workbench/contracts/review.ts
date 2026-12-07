// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";

let REVIEW_LINE_SIDES, REVIEW_RUN_STATUSES, REVIEW_FINDING_SEVERITIES, REVIEW_FINDING_INPUT_CHECK, REVIEW_UPDATED_PAYLOAD_CHECK, REVIEW_RUN_COMMAND_CHECK, REVIEW_DISMISS_FINDING_COMMAND_CHECK, REVIEW_FIX_FINDING_COMMAND_CHECK, REVIEW_APPLY_FIXES_COMMAND_CHECK;

    REVIEW_LINE_SIDES = ["old", "new"], REVIEW_RUN_STATUSES = ["running", "completed", "no_changes", "failed"], REVIEW_FINDING_SEVERITIES = ["high", "medium", "low", "info"], REVIEW_FINDING_INPUT_CHECK = c3.object({
      id: c3.optional(c3.uuid()),
      filePath: c3.string({ min: 1, max: 1e3 }),
      side: c3.optional(c3.oneOf(REVIEW_LINE_SIDES)),
      lineNumber: c3.optional(c3.nullable(c3.number({ int: !0, min: 1 }))),
      endLineNumber: c3.optional(c3.nullable(c3.number({ int: !0, min: 1 }))),
      severity: c3.optional(c3.oneOf(REVIEW_FINDING_SEVERITIES)),
      title: c3.string({ min: 1, max: 500 }),
      description: c3.string({ min: 1, max: 2e4 }),
      suggestion: c3.optional(c3.nullable(c3.string({ max: 2e4 }))),
      codeSnippet: c3.optional(c3.nullable(c3.string({ max: 2e4 })))
    }), REVIEW_UPDATED_PAYLOAD_CHECK = c3.object({
      reviewId: c3.uuid(),
      reviewScope: c3.literal("local"),
      isCloudService: c3.literal(!1),
      status: c3.oneOf(REVIEW_RUN_STATUSES),
      isEmptyDiff: c3.boolean(),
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
        fileCount: c3.number({ int: !0, min: 0 })
      })
    }), REVIEW_RUN_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      args: c3.optional(c3.string({ max: 2e3 })),
      findings: c3.optional(c3.array(REVIEW_FINDING_INPUT_CHECK, { max: 200 })),
      assistantText: c3.optional(c3.string({ max: 2e5 }))
    }), REVIEW_DISMISS_FINDING_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      reviewId: c3.uuid(),
      findingId: c3.uuid()
    }), REVIEW_FIX_FINDING_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      reviewId: c3.uuid(),
      findingId: c3.uuid()
    }), REVIEW_APPLY_FIXES_COMMAND_CHECK = c3.object({
      sessionId: c3.uuid(),
      reviewId: c3.uuid()
    });

export { REVIEW_APPLY_FIXES_COMMAND_CHECK, REVIEW_DISMISS_FINDING_COMMAND_CHECK, REVIEW_FINDING_INPUT_CHECK, REVIEW_FINDING_SEVERITIES, REVIEW_FIX_FINDING_COMMAND_CHECK, REVIEW_LINE_SIDES, REVIEW_RUN_COMMAND_CHECK, REVIEW_RUN_STATUSES, REVIEW_UPDATED_PAYLOAD_CHECK };
