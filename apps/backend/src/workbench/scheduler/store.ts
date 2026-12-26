// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { initSchedulerSchema } from "./schema";

function rowToSchedule(row) {
  let additionalDirectories = [];
  try {
    additionalDirectories = JSON.parse(row.additional_dirs);
  } catch {
  }
  return {
    id: row.id,
    accountId: row.account_id,
    name: row.name,
    task: row.task,
    kind: row.kind,
    cronExpr: row.cron_expr,
    timezone: row.timezone,
    permissionMode: row.permission_mode,
    model: row.model,
    effort: row.effort,
    projectId: row.project_id,
    additionalDirectories,
    catchUp: row.catch_up === null ? null : row.catch_up !== 0,
    status: row.status,
    lastRunAt: row.last_run_at,
    lastRunId: row.last_run_id,
    nextRunAt: row.next_run_at,
    firedOnce: row.fired_once !== 0,
    description: row.description,
    worktree: row.worktree !== 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function rowToRun(row) {
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    accountId: row.account_id,
    triggerKey: row.trigger_key,
    sessionId: row.session_id,
    status: row.status,
    triggeredAt: row.triggered_at,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function rowToAction(row) {
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    accountId: row.account_id,
    kind: row.kind,
    detail: row.detail,
    createdAt: row.created_at
  };
}
let SchedulerStore;



    SchedulerStore = class {
      db;
      constructor(db3) {
        this.db = db3, initSchedulerSchema(db3);
      }
      // ---- Schedules -----------------------------------------------------------
      createSchedule(input2) {
        let now5 = nowIso(), rec = { ...input2, createdAt: now5, updatedAt: now5 };
        return this.db.prepare(`
      INSERT INTO workbench_scheduler_schedules
        (id, account_id, name, task, kind, cron_expr, timezone, permission_mode,
         model, effort, project_id, additional_dirs, catch_up, status,
         last_run_at, last_run_id, next_run_at, fired_once, created_at, updated_at,
         description, worktree)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
          rec.id,
          rec.accountId,
          rec.name,
          rec.task,
          rec.kind,
          rec.cronExpr,
          rec.timezone,
          rec.permissionMode,
          rec.model,
          rec.effort,
          rec.projectId,
          JSON.stringify(rec.additionalDirectories),
          rec.catchUp === null ? null : rec.catchUp ? 1 : 0,
          rec.status,
          rec.lastRunAt,
          rec.lastRunId,
          rec.nextRunAt,
          rec.firedOnce ? 1 : 0,
          rec.createdAt,
          rec.updatedAt,
          rec.description ?? "",
          rec.worktree ? 1 : 0
        ), rec;
      }
      getSchedule(accountId, id) {
        let row = this.db.prepare(
          "SELECT * FROM workbench_scheduler_schedules WHERE id=? AND account_id=?"
        ).get(id, accountId);
        return row ? rowToSchedule(row) : null;
      }
      listSchedules(accountId, includeDeleted = !1) {
        let sql2 = includeDeleted ? "SELECT * FROM workbench_scheduler_schedules WHERE account_id=? ORDER BY created_at ASC" : "SELECT * FROM workbench_scheduler_schedules WHERE account_id=? AND status != ? ORDER BY created_at ASC";
        return (includeDeleted ? this.db.prepare(sql2).all(accountId) : this.db.prepare(sql2).all(accountId, "deleted")).map(rowToSchedule);
      }
      /**
       * List ALL schedules regardless of account_id.
       * Used by the scheduler's tick loop which must look across all accounts in the process.
       */
      listAllSchedules(includeDeleted = !1) {
        let sql2 = includeDeleted ? "SELECT * FROM workbench_scheduler_schedules ORDER BY created_at ASC" : "SELECT * FROM workbench_scheduler_schedules WHERE status != 'deleted' ORDER BY created_at ASC";
        return this.db.prepare(sql2).all().map(rowToSchedule);
      }
      /**
       * List active schedules whose next_run_at is at or before `atOrBefore`.
       * Used by the scheduler's tick loop to find due schedules.
       */
      listDueSchedules(atOrBefore) {
        return this.db.prepare(`
      SELECT * FROM workbench_scheduler_schedules
      WHERE status = 'active' AND next_run_at IS NOT NULL AND next_run_at <= ?
    `).all(atOrBefore).map(rowToSchedule);
      }
      updateSchedule(accountId, id, patch) {
        let existing = this.getSchedule(accountId, id);
        if (!existing) return null;
        let merged = { ...existing, ...patch, updatedAt: nowIso() };
        return this.db.prepare(`
      UPDATE workbench_scheduler_schedules SET
        name=?, task=?, kind=?, cron_expr=?, timezone=?, permission_mode=?,
        model=?, effort=?, project_id=?, additional_dirs=?, catch_up=?,
        status=?, last_run_at=?, last_run_id=?, next_run_at=?, fired_once=?, updated_at=?, description=?, worktree=?
      WHERE id=? AND account_id=?
    `).run(
          merged.name,
          merged.task,
          merged.kind,
          merged.cronExpr,
          merged.timezone,
          merged.permissionMode,
          merged.model,
          merged.effort,
          merged.projectId,
          JSON.stringify(merged.additionalDirectories),
          merged.catchUp === null ? null : merged.catchUp ? 1 : 0,
          merged.status,
          merged.lastRunAt,
          merged.lastRunId,
          merged.nextRunAt,
          merged.firedOnce ? 1 : 0,
          merged.updatedAt,
          merged.description ?? "",
          merged.worktree ? 1 : 0,
          merged.id,
          merged.accountId
        ), merged;
      }
      // ---- Runs ----------------------------------------------------------------
      createRun(input2) {
        let now5 = nowIso(), rec = { ...input2, createdAt: now5, updatedAt: now5 };
        return this.db.prepare(`
      INSERT INTO workbench_scheduler_runs
        (id, schedule_id, account_id, trigger_key, session_id, status,
         triggered_at, started_at, ended_at, note, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
          rec.id,
          rec.scheduleId,
          rec.accountId,
          rec.triggerKey,
          rec.sessionId,
          rec.status,
          rec.triggeredAt,
          rec.startedAt,
          rec.endedAt,
          rec.note,
          rec.createdAt,
          rec.updatedAt
        ), rec;
      }
      getRun(id) {
        let row = this.db.prepare("SELECT * FROM workbench_scheduler_runs WHERE id=?").get(id);
        return row ? rowToRun(row) : null;
      }
      /**
       * Check whether a run with the given trigger_key already exists.
       * Used to prevent duplicate runs on re-delivery of the same tick.
       */
      runByTriggerKey(triggerKey) {
        let row = this.db.prepare("SELECT * FROM workbench_scheduler_runs WHERE trigger_key=?").get(triggerKey);
        return row ? rowToRun(row) : null;
      }
      listRuns(accountId, scheduleId, limit = 50) {
        return this.db.prepare(`
      SELECT * FROM workbench_scheduler_runs
      WHERE account_id=? AND schedule_id=?
      ORDER BY triggered_at DESC LIMIT ?
    `).all(accountId, scheduleId, limit).map(rowToRun);
      }
      /** Latest run for a schedule (across all statuses). */
      latestRun(scheduleId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_scheduler_runs
      WHERE schedule_id=? ORDER BY triggered_at DESC LIMIT 1
    `).get(scheduleId);
        return row ? rowToRun(row) : null;
      }
      /** Runs in flight (running / approval_pending) across all schedules and accounts (S-61 cap). */
      listInFlightRuns() {
        return this.db.prepare(`
      SELECT * FROM workbench_scheduler_runs
      WHERE status IN ('running', 'approval_pending')
      ORDER BY triggered_at ASC
    `).all().map(rowToRun);
      }
      /** The in-flight run that started this session, if any. */
      inFlightRunForSession(sessionId2) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_scheduler_runs
      WHERE session_id=? AND status IN ('running', 'approval_pending')
      ORDER BY triggered_at DESC LIMIT 1
    `).get(sessionId2);
        return row ? rowToRun(row) : null;
      }
      updateRun(id, patch) {
        let existing = this.getRun(id);
        if (!existing) return null;
        let merged = { ...existing, ...patch, updatedAt: nowIso() };
        return this.db.prepare(`
      UPDATE workbench_scheduler_runs
      SET session_id=?, status=?, started_at=?, ended_at=?, note=?, updated_at=?
      WHERE id=?
    `).run(merged.sessionId, merged.status, merged.startedAt, merged.endedAt, merged.note, merged.updatedAt, merged.id), merged;
      }
      // ---- Actions (audit log) -------------------------------------------------
      logAction(input2) {
        let rec = { id: newUuid(), ...input2, createdAt: nowIso() };
        return this.db.prepare(`
      INSERT INTO workbench_scheduler_actions (id, schedule_id, account_id, kind, detail, created_at)
      VALUES (?,?,?,?,?,?)
    `).run(rec.id, rec.scheduleId, rec.accountId, rec.kind, rec.detail, rec.createdAt), rec;
      }
      listActions(scheduleId, limit = 100) {
        return this.db.prepare(`
      SELECT * FROM workbench_scheduler_actions
      WHERE schedule_id=? ORDER BY created_at DESC LIMIT ?
    `).all(scheduleId, limit).map(rowToAction);
      }
    };

export { SchedulerStore, rowToAction, rowToRun, rowToSchedule };
