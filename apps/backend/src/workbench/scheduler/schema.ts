// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SCHEDULE_RULES_SCHEMA } from "./rules";
function initSchedulerSchema(db3) {
  db3.exec(`
    CREATE TABLE IF NOT EXISTS workbench_scheduler_schedules (
      id              TEXT NOT NULL PRIMARY KEY,
      account_id      TEXT NOT NULL,
      name            TEXT NOT NULL,
      task            TEXT NOT NULL,
      kind            TEXT NOT NULL,     -- once | hourly | daily | weekly | cron | manual
      cron_expr       TEXT NOT NULL,     -- 5-field cron, ONCE_CRON_SENTINEL or MANUAL_CRON_SENTINEL
      timezone        TEXT NOT NULL,
      permission_mode TEXT NOT NULL,
      model           TEXT,
      effort          TEXT,
      project_id      TEXT,
      additional_dirs TEXT NOT NULL DEFAULT '[]',  -- JSON array of paths
      catch_up        INTEGER,           -- NULL = use global setting; 1 = on; 0 = off
      status          TEXT NOT NULL,     -- active | paused | deleted
      last_run_at     TEXT,
      last_run_id     TEXT,
      next_run_at     TEXT,              -- pre-computed ISO timestamp
      fired_once      INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wss_account_status
      ON workbench_scheduler_schedules(account_id, status);

    CREATE INDEX IF NOT EXISTS idx_wss_next_run
      ON workbench_scheduler_schedules(next_run_at)
      WHERE status = 'active' AND next_run_at IS NOT NULL;

    CREATE TABLE IF NOT EXISTS workbench_scheduler_runs (
      id            TEXT NOT NULL PRIMARY KEY,
      schedule_id   TEXT NOT NULL REFERENCES workbench_scheduler_schedules(id),
      account_id    TEXT NOT NULL,
      trigger_key   TEXT NOT NULL UNIQUE,  -- scheduleId::triggeredAt dedup key
      session_id    TEXT,
      status        TEXT NOT NULL,         -- pending | running | completed | failed | skipped | missed | approval_pending
      triggered_at  TEXT NOT NULL,
      started_at    TEXT,
      ended_at      TEXT,
      note          TEXT,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wsr_schedule
      ON workbench_scheduler_runs(schedule_id, triggered_at DESC);

    CREATE INDEX IF NOT EXISTS idx_wsr_account
      ON workbench_scheduler_runs(account_id, triggered_at DESC);

    CREATE TABLE IF NOT EXISTS workbench_scheduler_actions (
      id          TEXT NOT NULL PRIMARY KEY,
      schedule_id TEXT NOT NULL REFERENCES workbench_scheduler_schedules(id),
      account_id  TEXT NOT NULL,
      kind        TEXT NOT NULL,   -- create | update | pause | resume | delete | run_now
      detail      TEXT,            -- JSON summary (no secrets)
      created_at  TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wsa_schedule
      ON workbench_scheduler_actions(schedule_id, created_at DESC);
  `);
  // Added later: databases of earlier versions get the columns here.
  let columns = new Set(db3.prepare("PRAGMA table_info(workbench_scheduler_schedules)").all().map((c10) => c10.name));
  columns.has("description") || db3.exec("ALTER TABLE workbench_scheduler_schedules ADD COLUMN description TEXT NOT NULL DEFAULT ''");
  for (let sql2 of SCHEDULE_RULES_SCHEMA) db3.exec(sql2);
  columns.has("worktree") || db3.exec("ALTER TABLE workbench_scheduler_schedules ADD COLUMN worktree INTEGER NOT NULL DEFAULT 0");
}

export { initSchedulerSchema };
