// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { SCHEDULE_KINDS } from "../contracts/scheduler";
import { WorkbenchError, redactSecrets } from "../errors";
import { RealClock } from "./clock";
import { MANUAL_CRON_SENTINEL, ONCE_CRON_SENTINEL, kindToCron, lastFire, nextFire, nextFireForKind, nextFireTimes, parseCron } from "./cron";
import { ScheduleRules } from "./rules";
import { SchedulerStore } from "./store";
import { MAX_NAME_CHARS, MAX_TASK_CHARS, ScheduleConfigError, checkConfigShape, configProblem } from "./validate";

function validateSpec(kind, spec) {
  return kindToCron(kind, spec);
}
function configOf(s) {
  return {
    projectId: s.projectId,
    permissionMode: s.permissionMode,
    model: s.model,
    effort: s.effort,
    additionalDirectories: [...s.additionalDirectories]
  };
}
function checkText(value, field, max3) {
  if (typeof value != "string" || !value.trim()) throw new Error(`${field} is required`);
  let trimmed = value.trim();
  if (trimmed.length > max3) throw new Error(`${field} is too long (max ${max3} characters)`);
  return trimmed;
}
// Later than this counts as missed (the app was closed or the computer asleep), and a miss is caught up for a week.
const LATE_MS = 5 * 6e4, CATCH_UP_MS = 7 * 864e5, MAX_TIMER_MS = 36e5;
let SchedulerService;







    SchedulerService = class {
      onEvent;
      event(accountId, kind, payload) {
        try {
          this.onEvent?.(accountId, kind, payload);
        } catch {
        }
      }
      store;
      clock;
      createSessionFn;
      notifyFn;
      globalCatchUp;
      activeAccountFn;
      validateConfigFn;
      maxConcurrentRuns;
      staleRunMs;
      /** Cancel function for the current pending tick timer. */
      _cancelTimer = null;
      _started = !1;
      constructor(opts) {
        this.onEvent = opts.onEvent, this.store = new SchedulerStore(opts.db), this.rules = new ScheduleRules(opts.db), this.rulesTakenBack = opts.rulesTakenBack, this.clock = opts.clock ?? new RealClock(), this.createSessionFn = opts.createSession, this.notifyFn = opts.notify, this.globalCatchUp = opts.catchUp ?? !0, this.activeAccountFn = typeof opts.activeAccountId == "function" ? opts.activeAccountId : () => null, this.validateConfigFn = opts.validateConfig, this.archiveSessionFn = opts.archiveSession, this.maxConcurrentRuns = Math.max(1, Math.floor(opts.maxConcurrentRuns ?? 2)), this.staleRunMs = Math.max(6e4, opts.staleRunMs ?? 216e5);
      }
      /** The signed-in account, or null (never throws). */
      _activeAccount() {
        try {
          return this.activeAccountFn() ?? null;
        } catch {
          return null;
        }
      }
      /** Shape checks + session-service checks; throws ScheduleConfigError when refused. */
      async _checkConfig(accountId, raw2, phase) {
        let cfg = checkConfigShape(raw2), problem = await configProblem(this.validateConfigFn, accountId, cfg, phase);
        if (problem) throw new ScheduleConfigError(problem.code, problem.message);
        return cfg;
      }
      /** Record a schedule's due trigger as missed because its account is not signed in. */
      _recordInactive(sched, dueAt) {
        let triggerKey = `${sched.id}::${dueAt.toISOString()}::inactive`;
        if (!this.store.runByTriggerKey(triggerKey)) {
          let run3 = this.store.createRun({
            id: newUuid(),
            scheduleId: sched.id,
            accountId: sched.accountId,
            triggerKey,
            sessionId: null,
            status: "missed",
            triggeredAt: dueAt.toISOString(),
            startedAt: null,
            endedAt: this.clock.now().toISOString(),
            note: "account_inactive: the schedule belongs to an account that is not signed in"
          });
          this.event(sched.accountId, "schedule.run.skipped", { runId: run3.id, reason: "account_inactive" });
        }
        sched.kind === "once" ? this.store.updateSchedule(sched.accountId, sched.id, { firedOnce: !0, nextRunAt: null }) : this._setNextRunAt(sched);
      }
      // ---------------------------------------------------------------------------
      // Lifecycle
      // ---------------------------------------------------------------------------
      /**
       * Call on application startup.
       * 1. Recomputes nextRunAt for any schedule whose nextRunAt may now be in the past.
       * 2. For schedules that missed triggers within the past 7 days, optionally fires one
       *    catch-up run for the latest one (respecting the per-schedule and global catchUp setting).
       * 3. Arms the first tick timer.
       */
      async startup() {
        this._started = !0;
        let now5 = this.clock.now(), allSchedules = this._activeSchedules(), activeAccount = this._activeAccount();
        for (let sched of allSchedules) {
          if (sched.kind === "once" && sched.firedOnce) continue;
          if (!sched.nextRunAt) {
            this._setNextRunAt(sched);
            continue;
          }
          new Date(sched.nextRunAt) <= now5 && await this._runDue(sched, activeAccount);
        }
        this._armTimer();
      }
      /** Call on application shutdown. Clears all pending timers. */
      shutdown() {
        this._started = !1, this._cancelTimer?.(), this._cancelTimer = null;
      }
      // ---------------------------------------------------------------------------
      // Public CRUD
      // ---------------------------------------------------------------------------
      async create(accountId, input2) {
        let name40 = checkText(input2?.name, "name", MAX_NAME_CHARS), task = checkText(input2?.task, "task", MAX_TASK_CHARS);
        if (!SCHEDULE_KINDS.includes(input2.kind))
          throw new Error(`invalid kind: ${input2.kind}`);
        let cronExpr = validateSpec(input2.kind, input2.scheduleSpec), cfg = await this._checkConfig(accountId, input2, "create"), now5 = this.clock.now(), nextRunAt = nextFireForKind(input2.kind, input2.scheduleSpec, input2.timezone, now5), rec = this.store.createSchedule({
          id: newUuid(),
          accountId,
          name: name40,
          task,
          kind: input2.kind,
          cronExpr,
          timezone: input2.timezone,
          permissionMode: cfg.permissionMode,
          model: cfg.model,
          effort: cfg.effort,
          projectId: cfg.projectId,
          additionalDirectories: cfg.additionalDirectories,
          catchUp: input2.catchUp ?? null,
          description: String(input2.description ?? "").trim().slice(0, 500),
          worktree: input2.worktree === !0,
          status: "active",
          lastRunAt: null,
          lastRunId: null,
          nextRunAt: nextRunAt?.toISOString() ?? null,
          firedOnce: !1
        });
        return this.store.logAction({ scheduleId: rec.id, accountId, kind: "create", detail: JSON.stringify({ name: rec.name, kind: rec.kind }) }), this._started && this._armTimer(), this.event(accountId, "schedule.created", { schedule: rec }), rec;
      }
      async update(accountId, id, patch) {
        let existing = this.store.getSchedule(accountId, id);
        if (!existing) throw new Error(`schedule not found: ${id}`);
        if (existing.status === "deleted") throw new Error("cannot update a deleted schedule");
        let cronExpr = existing.cronExpr, newKind = patch.kind ?? existing.kind, newSpec = patch.scheduleSpec;
        if (newSpec !== void 0)
          cronExpr = validateSpec(newKind, newSpec);
        else if (patch.kind !== void 0 && patch.kind !== existing.kind)
          throw new Error("changing kind requires scheduleSpec");
        let name40 = patch.name !== void 0 ? checkText(patch.name, "name", MAX_NAME_CHARS) : existing.name, task = patch.task !== void 0 ? checkText(patch.task, "task", MAX_TASK_CHARS) : existing.task, cfg = await this._checkConfig(accountId, {
          projectId: patch.projectId !== void 0 ? patch.projectId : existing.projectId,
          permissionMode: patch.permissionMode ?? existing.permissionMode,
          model: patch.model !== void 0 ? patch.model : existing.model,
          effort: patch.effort !== void 0 ? patch.effort : existing.effort,
          additionalDirectories: patch.additionalDirectories ?? existing.additionalDirectories
        }, "update"), now5 = this.clock.now(), tzForNext = patch.timezone ?? existing.timezone, nextRunAt = null;
        if (existing.status === "active")
          if (newKind === "once") {
            let target = newSpec ?? existing.nextRunAt;
            target && (nextRunAt = nextFireForKind(newKind, target, tzForNext, now5));
          } else
            nextRunAt = this._computeNextRunAt(cronExpr, newKind, newSpec ?? existing.cronExpr, tzForNext, now5);
        let updated = this.store.updateSchedule(accountId, id, {
          name: name40,
          task,
          kind: newKind,
          cronExpr,
          timezone: tzForNext,
          permissionMode: cfg.permissionMode,
          model: cfg.model,
          effort: cfg.effort,
          projectId: cfg.projectId,
          additionalDirectories: cfg.additionalDirectories,
          catchUp: patch.catchUp !== void 0 ? patch.catchUp : existing.catchUp,
          description: patch.description !== void 0 ? String(patch.description).trim().slice(0, 500) : existing.description,
          worktree: patch.worktree !== void 0 ? patch.worktree === !0 : existing.worktree,
          ...newKind === "once" && nextRunAt ? { firedOnce: !1 } : {},
          nextRunAt: nextRunAt?.toISOString() ?? null
        });
        if (!updated) throw new Error("update failed");
        // Allowed for the work in the folder of before.
        existing.projectId !== updated.projectId && await this.clearRules(accountId, id);
        return this.store.logAction({ scheduleId: id, accountId, kind: "update", detail: JSON.stringify(Object.keys(patch)) }), this._started && this._armTimer(), this.event(accountId, "schedule.updated", { scheduleId: id, patch }), updated;
      }
      async pause(accountId, id) {
        let existing = this.store.getSchedule(accountId, id);
        if (!existing) throw new Error(`schedule not found: ${id}`);
        if (existing.status === "deleted") throw new Error("cannot pause a deleted schedule");
        let updated = this.store.updateSchedule(accountId, id, { status: "paused", nextRunAt: null });
        if (!updated) throw new Error("pause failed");
        return this.store.logAction({ scheduleId: id, accountId, kind: "pause", detail: null }), this._started && this._armTimer(), this.event(accountId, "schedule.updated", { scheduleId: id, patch: {} }), updated;
      }
      async resume(accountId, id) {
        let existing = this.store.getSchedule(accountId, id);
        if (!existing) throw new Error(`schedule not found: ${id}`);
        if (existing.status !== "paused") throw new Error("schedule is not paused");
        let now5 = this.clock.now(), nextRunAt = this._computeNextRunAt(existing.cronExpr, existing.kind, existing.cronExpr, existing.timezone, now5), updated = this.store.updateSchedule(accountId, id, {
          status: "active",
          nextRunAt: nextRunAt?.toISOString() ?? null
        });
        if (!updated) throw new Error("resume failed");
        return this.store.logAction({ scheduleId: id, accountId, kind: "resume", detail: null }), this._started && this._armTimer(), this.event(accountId, "schedule.updated", { scheduleId: id, patch: {} }), updated;
      }
      async delete(accountId, id) {
        if (!this.store.getSchedule(accountId, id)) throw new Error(`schedule not found: ${id}`);
        this.store.updateSchedule(accountId, id, { status: "deleted", nextRunAt: null }), this.store.logAction({ scheduleId: id, accountId, kind: "delete", detail: null }), this.event(accountId, "schedule.deleted", { scheduleId: id }), this._started && this._armTimer();
        await this.clearRules(accountId, id);
        // Its finished sessions go to the archive; one that is still running stays (archiveSession leaves it).
        for (let sessionId2 of new Set(this.store.listRuns(accountId, id, 1e3).map((r) => r.sessionId).filter(Boolean)))
          await this.archiveSessionFn?.(accountId, sessionId2)?.catch(() => {
          });
      }
      /** What the task's sessions may do without asking, from the user's "Always allow" answers in them. */
      listRules(accountId, id) {
        return this.store.getSchedule(accountId, id) ? this.rules.list(accountId, id).map(({ id: ruleId, rule, toolName, createdAt }) => ({ id: ruleId, rule, toolName, createdAt })) : [];
      }
      /** Asks again from now on; an engine at work ends its turn first. */
      async revokeRule(accountId, id, ruleId) {
        if (!this.rules.revoke(accountId, id, ruleId)) throw new WorkbenchError("INVALID_COMMAND", "this permission of the task is not there any more", { hint: "rule_not_found" });
        await this.rulesTakenBack?.(accountId, id);
      }
      async clearRules(accountId, id) {
        this.rules.clear(accountId, id) && await this.rulesTakenBack?.(accountId, id);
      }
      /** Run a schedule immediately regardless of its next scheduled time. */
      async runNow(accountId, id) {
        let existing = this.store.getSchedule(accountId, id);
        if (!existing) throw new Error(`schedule not found: ${id}`);
        if (existing.status === "deleted") throw new Error("cannot run a deleted schedule");
        let now5 = this.clock.now(), triggerKey = `${id}::${now5.toISOString()}::manual`;
        return this.store.logAction({ scheduleId: id, accountId, kind: "run_now", detail: null }), this._fireSchedule(existing, now5, triggerKey);
      }
      /**
       * INTEG calls this when a scheduled session's run is over (turn finished and the session is
       * idle, stopped, closed or failed). Ends the in-flight run and frees its slot in the global
       * cap (S-61). Returns the updated run, or null when the session was not a scheduled run.
       */
      onSessionFinished(sessionId2, outcome, note) {
        let run3 = this.store.inFlightRunForSession(sessionId2);
        if (!run3) return null;
        let updated = this.store.updateRun(run3.id, {
          status: outcome,
          endedAt: this.clock.now().toISOString(),
          note: note ? redactSecrets(note).slice(0, 500) : run3.note
        });
        return updated && this.event(updated.accountId, "schedule.run.completed", { runId: updated.id, status: updated.status, endedAt: updated.endedAt, note: updated.note }), updated;
      }
      // ---------------------------------------------------------------------------
      // Queries
      // ---------------------------------------------------------------------------
      listSchedules(accountId) {
        return this.store.listSchedules(accountId);
      }
      getSchedule(accountId, id) {
        return this.store.getSchedule(accountId, id);
      }
      listRuns(accountId, scheduleId, limit) {
        return this.store.getSchedule(accountId, scheduleId) ? this.store.listRuns(accountId, scheduleId, limit) : [];
      }
      /**
       * Preview the next `n` fire times for a cron expression + timezone.
       * Does not require an existing schedule (useful for form validation UI).
       */
      nextFireTimes(cronExpr, timezone, n, after2) {
        if (cronExpr === ONCE_CRON_SENTINEL || cronExpr === MANUAL_CRON_SENTINEL) return [];
        let parsed = parseCron(cronExpr);
        return nextFireTimes(parsed, after2 ?? this.clock.now(), timezone, n);
      }
      listActions(scheduleId, limit) {
        return this.store.listActions(scheduleId, limit);
      }
      // ---------------------------------------------------------------------------
      // Internal helpers
      // ---------------------------------------------------------------------------
      /** Mark in-flight runs older than staleRunMs as failed so they stop blocking (S-61). */
      _expireStaleRuns() {
        let now5 = this.clock.now().getTime();
        for (let run3 of this.store.listInFlightRuns()) {
          let since = Date.parse(run3.startedAt ?? run3.triggeredAt);
          if (Number.isFinite(since) && now5 - since > this.staleRunMs) {
            let updated = this.store.updateRun(run3.id, {
              status: "failed",
              endedAt: new Date(now5).toISOString(),
              note: `stale: no completion signal within ${Math.round(this.staleRunMs / 6e4)} min`
            });
            updated && this.event(updated.accountId, "schedule.run.completed", { runId: updated.id, status: updated.status, endedAt: updated.endedAt, note: updated.note });
          }
        }
      }
      _activeSchedules() {
        return this.store.listAllSchedules(!0).filter((s) => s.status === "active");
      }
      /** Active schedules of the account that will start by themselves. */
      upcomingCount(accountId) {
        return this.store.listAllSchedules().filter((s) => s.accountId === accountId && s.status === "active" && s.nextRunAt).length;
      }
      _computeNextRunAt(cronExpr, kind, spec, timezone, after2) {
        if (cronExpr === ONCE_CRON_SENTINEL || cronExpr === MANUAL_CRON_SENTINEL)
          return null;
        let parsed = parseCron(cronExpr);
        return nextFire(parsed, after2, timezone);
      }
      _setNextRunAt(sched) {
        if (sched.kind === "once" && sched.firedOnce || sched.cronExpr === ONCE_CRON_SENTINEL || sched.cronExpr === MANUAL_CRON_SENTINEL) return;
        let now5 = this.clock.now(), next = this._computeNextRunAt(sched.cronExpr, sched.kind, sched.cronExpr, sched.timezone, now5);
        this.store.updateSchedule(sched.accountId, sched.id, { nextRunAt: next?.toISOString() ?? null });
      }
      /**
       * Arms a timer that fires when the soonest due schedule needs to run.
       * Clears any existing timer first. At most an hour ahead: a timer over 24.8 days fires at once,
       * and the clock may have been changed; a tick with nothing due only arms the next one.
       */
      _armTimer() {
        this._cancelTimer?.(), this._cancelTimer = null;
        let allActive = this.store.listAllSchedules(!0).filter((s) => s.status === "active" && s.nextRunAt);
        if (allActive.length === 0) return;
        let earliest = allActive.map((s) => new Date(s.nextRunAt).getTime()).reduce((a, b) => Math.min(a, b), 1 / 0), now5 = this.clock.now().getTime(), delay8 = Math.min(MAX_TIMER_MS, Math.max(0, earliest - now5));
        this._cancelTimer = this.clock.setTimeout(() => {
          this._tick();
        }, delay8);
      }
      _catchUpOn(sched) {
        if (sched.catchUp !== null) return sched.catchUp;
        try {
          return typeof this.globalCatchUp == "function" ? this.globalCatchUp() : this.globalCatchUp;
        } catch {
          return !1;
        }
      }
      /**
       * A schedule whose time has come, at start-up or in a tick. On time: a normal run. Late: one run for the
       * latest missed time of the past week when catching up is on, otherwise a "missed" row in the history.
       */
      async _runDue(sched, activeAccount) {
        let now5 = this.clock.now(), dueAt = new Date(sched.nextRunAt);
        if (sched.accountId !== activeAccount) return this._recordInactive(sched, dueAt);
        let late = now5.getTime() - dueAt.getTime() > LATE_MS, since = new Date(Math.max(dueAt.getTime() - 1, now5.getTime() - CATCH_UP_MS)), missedAt = late ? sched.kind === "once" ? dueAt > since ? dueAt : null : lastFire(parseCron(sched.cronExpr), since, now5, sched.timezone) : null;
        if (!late) {
          let triggerKey = `${sched.id}::${sched.nextRunAt}`;
          this.store.runByTriggerKey(triggerKey) || await this._fireSchedule(sched, now5, triggerKey);
        } else if (missedAt && this._catchUpOn(sched)) {
          let triggerKey = `${sched.id}::${missedAt.toISOString()}::catchup`;
          this.store.runByTriggerKey(triggerKey) || await this._fireSchedule(sched, missedAt, triggerKey);
        } else {
          let at2 = missedAt ?? dueAt, triggerKey = `${sched.id}::${at2.toISOString()}::missed`;
          if (!this.store.runByTriggerKey(triggerKey)) {
            let run3 = this.store.createRun({
              id: newUuid(),
              scheduleId: sched.id,
              accountId: sched.accountId,
              triggerKey,
              sessionId: null,
              status: "missed",
              triggeredAt: at2.toISOString(),
              startedAt: null,
              endedAt: now5.toISOString(),
              note: missedAt ? "Catch-up disabled (schedules.catchUp=false)" : `Missed window: ${Math.round((now5.getTime() - dueAt.getTime()) / 36e5)}h ago`
            });
            this.event(sched.accountId, "schedule.run.skipped", { runId: run3.id, reason: missedAt ? "catchup_disabled" : "catchup_window_expired" });
          }
        }
        sched.kind === "once" ? this.store.updateSchedule(sched.accountId, sched.id, { firedOnce: !0, nextRunAt: null }) : this._setNextRunAt(sched);
      }
      /** Tick handler: fire all due schedules, then rearm. */
      async _tick() {
        if (!this._started) return;
        let now5 = this.clock.now(), due2 = this.store.listDueSchedules(now5.toISOString()), activeAccount = this._activeAccount();
        for (let sched of due2) {
          if (sched.kind === "once" && sched.firedOnce) {
            this.store.updateSchedule(sched.accountId, sched.id, { nextRunAt: null });
            continue;
          }
          await this._runDue(sched, activeAccount);
        }
        this._armTimer();
      }
      /**
       * Create a run record and (if `createSession` is wired) start a session.
       * Handles the overlap check: if a previous run of this schedule is still in flight, the new
       * one is recorded as `skipped`; so is a run over the global cap (S-61).
       */
      async _fireSchedule(sched, firedAt, triggerKey) {
        this._expireStaleRuns();
        let inFlightRuns = this.store.listInFlightRuns(), previous = inFlightRuns.find((r) => r.scheduleId === sched.id);
        if (previous) {
          let run4 = this.store.createRun({
            id: newUuid(),
            scheduleId: sched.id,
            accountId: sched.accountId,
            triggerKey: `${triggerKey}::skipped-${newUuid()}`,
            sessionId: null,
            status: "skipped",
            triggeredAt: firedAt.toISOString(),
            startedAt: null,
            endedAt: null,
            note: `Previous run ${previous.id} is still running (overlap prevention)`
          });
          return this.event(sched.accountId, "schedule.run.skipped", { runId: run4.id, reason: "overlap" }), run4;
        }
        let inFlight4 = inFlightRuns.length;
        if (inFlight4 >= this.maxConcurrentRuns) {
          let run4 = this.store.createRun({
            id: newUuid(),
            scheduleId: sched.id,
            accountId: sched.accountId,
            triggerKey: `${triggerKey}::skipped-${newUuid()}`,
            sessionId: null,
            status: "skipped",
            triggeredAt: firedAt.toISOString(),
            startedAt: null,
            endedAt: null,
            note: `concurrency_limit: ${inFlight4} scheduled runs already in flight (max ${this.maxConcurrentRuns})`
          });
          return this.event(sched.accountId, "schedule.run.skipped", { runId: run4.id, reason: "concurrency_limit" }), this.notifyFn?.(sched.id, "concurrency_limit", `Skipped: ${inFlight4} scheduled runs already in flight`), run4;
        }
        let runId = newUuid(), run3 = this.store.createRun({
          id: runId,
          scheduleId: sched.id,
          accountId: sched.accountId,
          triggerKey,
          sessionId: null,
          status: "pending",
          triggeredAt: firedAt.toISOString(),
          startedAt: null,
          endedAt: null,
          note: null
        });
        this.event(sched.accountId, "schedule.run.triggered", { runId, scheduleId: sched.id, triggerKey, triggeredAt: firedAt.toISOString(), kind: triggerKey.includes("::catchup") ? "catchup" : triggerKey.includes("::manual") ? "manual" : "auto" }), this.store.updateSchedule(sched.accountId, sched.id, {
          lastRunAt: firedAt.toISOString(),
          lastRunId: runId
        });
        let cfg;
        try {
          cfg = checkConfigShape(configOf(sched));
          let problem = await configProblem(this.validateConfigFn, sched.accountId, cfg, "fire");
          if (problem) throw new ScheduleConfigError(problem.code, problem.message);
        } catch (err) {
          let code = err instanceof ScheduleConfigError ? err.code : "invalid_config", note = redactSecrets(`config_rejected: ${err instanceof Error ? err.message : String(err)}`).slice(0, 500);
          return run3 = this.store.updateRun(runId, { status: "failed", endedAt: this.clock.now().toISOString(), note }) ?? run3, this.event(sched.accountId, "schedule.run.completed", { runId, status: "failed", endedAt: run3.endedAt, note: run3.note }), this.notifyFn?.(sched.id, "config_rejected", `Schedule not started: ${code}`), run3;
        }
        if (!this.createSessionFn)
          return run3;
        if (sched.accountId !== this._activeAccount())
          return run3 = this.store.updateRun(runId, { status: "failed", endedAt: this.clock.now().toISOString(), note: "account_inactive" }) ?? run3, this.event(sched.accountId, "schedule.run.completed", { runId, status: run3.status, endedAt: run3.endedAt, note: run3.note }), run3;
        let startedAt = this.clock.now().toISOString();
        run3 = this.store.updateRun(runId, { status: "running", startedAt }) ?? run3;
        try {
          let result2 = await this.createSessionFn({
            accountId: sched.accountId,
            projectId: cfg.projectId,
            name: sched.name,
            worktree: sched.worktree,
            task: sched.task,
            model: cfg.model,
            effort: cfg.effort,
            permissionMode: cfg.permissionMode,
            additionalDirectories: cfg.additionalDirectories,
            scheduleId: sched.id,
            runId
          });
          result2 ? (run3 = this.store.updateRun(runId, { sessionId: result2.sessionId }) ?? run3, this.event(sched.accountId, "schedule.run.started", { runId, sessionId: result2.sessionId, ...triggerKey.includes("::catchup") ? { catchUp: !0 } : {} })) : (run3 = this.store.updateRun(runId, {
            status: "failed",
            endedAt: this.clock.now().toISOString(),
            note: "Session creation returned null (C5 not yet wired)"
          }) ?? run3, this.notifyFn?.(sched.id, "session_create_failed", "Session creation failed"));
        } catch (err) {
          let note = redactSecrets(err instanceof Error ? err.message : String(err)).slice(0, 500);
          run3 = this.store.updateRun(runId, {
            status: "failed",
            endedAt: this.clock.now().toISOString(),
            note
          }) ?? run3, this.notifyFn?.(sched.id, "session_create_error", note);
        }
        return run3.status === "failed" && this.event(sched.accountId, "schedule.run.completed", { runId, status: run3.status, endedAt: run3.endedAt, note: run3.note }), run3;
      }
    };

export { SchedulerService, checkText, configOf, validateSpec };
