// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let ActivityTracker, KeepAwakeMonitor;

    ActivityTracker = class {
      sessions = /* @__PURE__ */ new Map();
      listeners = /* @__PURE__ */ new Set();
      now;
      constructor(opts = {}) {
        this.now = opts.now ?? Date.now;
      }
      entry(accountId, sessionId2) {
        let e10 = this.sessions.get(sessionId2);
        return e10 || (e10 = { accountId, turn: !1, background: /* @__PURE__ */ new Set(), lastEventAt: this.now() }, this.sessions.set(sessionId2, e10)), e10;
      }
      changed() {
        for (let l2 of [...this.listeners])
          try {
            l2();
          } catch {
          }
      }
      touch(accountId, sessionId2) {
        this.entry(accountId, sessionId2).lastEventAt = this.now();
      }
      setTurn(accountId, sessionId2, running) {
        let e10 = this.entry(accountId, sessionId2);
        e10.lastEventAt = this.now(), e10.turn !== running && (e10.turn = running, this.changed());
      }
      setBackground(accountId, sessionId2, taskId, running) {
        let e10 = this.entry(accountId, sessionId2);
        e10.lastEventAt = this.now();
        let had = e10.background.has(taskId);
        if (running && !had) e10.background.add(taskId);
        else if (!running && had) e10.background.delete(taskId);
        else return;
        this.changed();
      }
      /** Engine gone (closed / crashed): nothing of this session runs any more. */
      endSession(sessionId2) {
        let e10 = this.sessions.get(sessionId2);
        if (!e10) return;
        let wasRunning = e10.turn || e10.background.size > 0;
        e10.turn = !1, e10.background.clear(), wasRunning && this.changed();
      }
      isRunning(sessionId2) {
        let e10 = this.sessions.get(sessionId2);
        return !!(e10 && (e10.turn || e10.background.size > 0));
      }
      lastEventAt(sessionId2) {
        return this.sessions.get(sessionId2)?.lastEventAt ?? null;
      }
      runningCount() {
        let n = 0;
        for (let e10 of this.sessions.values()) (e10.turn || e10.background.size > 0) && n++;
        return n;
      }
      onChange(listener) {
        return this.listeners.add(listener), () => {
          this.listeners.delete(listener);
        };
      }
    }, KeepAwakeMonitor = class {
      version = 0;
      last = null;
      activity;
      enabled;
      remoteControl;
      /** Active schedules that have a next run, 0 unless the user wants the computer kept awake for them. */
      schedules;
      settingsPollMs;
      constructor(opts) {
        this.activity = opts.activity, this.enabled = opts.enabled, this.remoteControl = opts.remoteControl ?? (() => !1), this.schedules = opts.schedules ?? (() => 0), this.settingsPollMs = opts.settingsPollMs ?? 500;
      }
      /** Current state; bumps the version when anything changed since the last call. */
      state() {
        let enabled = !0;
        try {
          enabled = this.enabled();
        } catch {
          enabled = !1;
        }
        let running = this.activity.runningCount(), remote2 = (() => {
          try {
            return this.remoteControl();
          } catch {
            return !1;
          }
        })(), scheduled = (() => {
          try {
            return this.schedules();
          } catch {
            return 0;
          }
        })() > 0, hold = scheduled || enabled && (running > 0 || remote2), reason = enabled && running > 0 ? "running" : enabled && remote2 ? "remote_control" : scheduled ? "schedule" : enabled ? "idle" : "disabled", next = { hold, enabled, running, reason };
        return (!this.last || this.last.hold !== hold || this.last.enabled !== enabled || this.last.running !== running || this.last.reason !== reason) && (this.version++, this.last = next), { version: this.version, ...next };
      }
      /**
       * Long poll: resolves as soon as the state differs from version `since` (immediately when it
       * already does, or when `since` is null), else after `timeoutMs` with the unchanged state.
       */
      waitForChange(since, timeoutMs, signal) {
        let first2 = this.state();
        return since === null || first2.version !== since || timeoutMs <= 0 ? Promise.resolve(first2) : new Promise((resolve10) => {
          let done = !1, finish = () => {
            done || (done = !0, clearInterval(poll), clearTimeout(timer), off(), signal?.removeEventListener("abort", finish), resolve10(this.state()));
          }, check3 = () => {
            this.state().version !== since && finish();
          }, off = this.activity.onChange(check3), poll = setInterval(check3, this.settingsPollMs), timer = setTimeout(finish, timeoutMs);
          signal?.addEventListener("abort", finish);
        });
      }
    };

export { ActivityTracker, KeepAwakeMonitor };
