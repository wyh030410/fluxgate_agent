// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let SCHEDULE_KINDS: any, RUN_STATUSES;

    SCHEDULE_KINDS = ["once", "hourly", "daily", "weekly", "cron", "manual"], RUN_STATUSES = [
      "pending",
      // scheduled but not yet started
      "running",
      // session created, engine running
      "completed",
      // session finished normally
      "failed",
      // session failed or never started
      "skipped",
      // overlapped with a still-running previous run
      "missed",
      // catch-up eligible but `catchUp` was false, or older than the 7 day window
      "approval_pending"
      // session is blocked waiting for approval
    ];

export { RUN_STATUSES, SCHEDULE_KINDS };
