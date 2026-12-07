// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "../contracts/common";

let DIFF_FILE_STATUSES2, DIFF_LINE_SIDES, DIFF_STATS_PAYLOAD_CHECK, DIFF_COMMENT_ITEM_CHECK, DIFF_COMMENTS_SUBMIT_PAYLOAD_CHECK;

    DIFF_FILE_STATUSES2 = ["added", "modified", "deleted", "renamed", "copied", "untracked"], DIFF_LINE_SIDES = ["old", "new"], DIFF_STATS_PAYLOAD_CHECK = c3.object({
      diffVersion: c3.string({ min: 1, max: 128 }),
      totalAdditions: c3.number({ int: !0, min: 0 }),
      totalDeletions: c3.number({ int: !0, min: 0 }),
      files: c3.array(c3.object({
        path: c3.string({ min: 1, max: 1e3 }),
        oldPath: c3.nullable(c3.string({ min: 1, max: 1e3 })),
        status: c3.oneOf(DIFF_FILE_STATUSES2),
        additions: c3.number({ int: !0, min: 0 }),
        deletions: c3.number({ int: !0, min: 0 }),
        isBinary: c3.boolean(),
        diffVersion: c3.string({ min: 1, max: 128 })
      }), { max: 5e3 })
    }), DIFF_COMMENT_ITEM_CHECK = c3.object({
      id: c3.optional(c3.uuid()),
      filePath: c3.string({ min: 1, max: 1e3 }),
      side: c3.oneOf(DIFF_LINE_SIDES),
      lineNumber: c3.number({ int: !0, min: 1 }),
      diffVersion: c3.string({ min: 1, max: 128 }),
      lineContent: c3.optional(c3.string({ max: 2e4 })),
      hunkHeader: c3.optional(c3.nullable(c3.string({ max: 500 }))),
      text: c3.string({ min: 1, max: 2e4 })
    }), DIFF_COMMENTS_SUBMIT_PAYLOAD_CHECK = c3.object({
      sessionId: c3.uuid(),
      comments: c3.optional(c3.array(DIFF_COMMENT_ITEM_CHECK, { max: 200 })),
      commentIds: c3.optional(c3.array(c3.uuid(), { max: 200 }))
    });

export { DIFF_COMMENTS_SUBMIT_PAYLOAD_CHECK, DIFF_COMMENT_ITEM_CHECK, DIFF_FILE_STATUSES2, DIFF_LINE_SIDES, DIFF_STATS_PAYLOAD_CHECK };
