// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let BUSY4, DAY_MS, AutoArchiver;

    BUSY4 = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), DAY_MS = 864e5, AutoArchiver = class {
      opts;
      now;
      retryAfter = /* @__PURE__ */ new Map();
      timer = null;
      first = null;
      running = null;
      lastReport = null;
      constructor(opts) {
        this.opts = opts, this.now = opts.now ?? Date.now;
      }
      /** Sessions of an account that are due now (no side effects). */
      due(accountId) {
        let days = this.opts.afterDays(accountId);
        if (!(days > 0)) return [];
        let now5 = this.now(), out2 = [];
        for (let s of this.opts.directory.listSessions(accountId)) {
          if (s.archivedAt || s.state === "archived" || BUSY4.has(s.state) || s.pendingApprovals > 0 || this.opts.activity.isRunning(s.id)) continue;
          let stamps = [s.updatedAt, s.lastOpenedAt, s.createdAt].filter((t2) => !!t2).map((t2) => Date.parse(t2)).filter(Number.isFinite), seen = this.opts.activity.lastEventAt(s.id);
          seen !== null && stamps.push(seen);
          let last2 = stamps.length > 0 ? Math.max(...stamps) : now5;
          if (now5 - last2 < days * DAY_MS) continue;
          let retry = this.retryAfter.get(s.id);
          retry !== void 0 && now5 < retry || out2.push(s.id);
        }
        return out2;
      }
      /** One pass over all accounts. Concurrent calls share the running pass. */
      runOnce() {
        return this.running ??= this.pass().finally(() => {
          this.running = null;
        }), this.running;
      }
      async pass() {
        let accounts = [...new Set(this.opts.accounts())], results = [], checked = 0;
        for (let accountId of accounts) {
          let due2 = [];
          try {
            due2 = this.due(accountId);
          } catch (err) {
            this.opts.log?.(`auto-archive: list failed: ${err.message}`);
            continue;
          }
          checked += due2.length;
          for (let sessionId2 of due2) {
            let s = this.opts.directory.getSession(accountId, sessionId2);
            if (!s || BUSY4.has(s.state) || s.pendingApprovals > 0 || this.opts.activity.isRunning(sessionId2)) continue;
            try {
              await this.opts.prepareArchive?.(accountId, sessionId2);
            } catch {
            }
            let r = await this.opts.directory.command(accountId, "session.archive", { sessionId: sessionId2 }).catch((err) => ({ ok: !1, code: "INTERNAL", hint: null, message: err.message }));
            if (r.ok)
              this.retryAfter.delete(sessionId2), results.push({ sessionId: sessionId2, outcome: "archived", code: null, hint: null });
            else {
              this.retryAfter.set(sessionId2, this.now() + DAY_MS);
              let refused = r.code === "SESSION_BUSY" || /worktree|uncommitted|changes/.test(r.hint ?? "");
              results.push({ sessionId: sessionId2, outcome: refused ? "refused" : "failed", code: r.code, hint: r.hint }), this.opts.log?.(`auto-archive: ${sessionId2.slice(0, 8)} not archived (${r.code}${r.hint ? `/${r.hint}` : ""})`);
            }
          }
        }
        let report = {
          at: new Date(this.now()).toISOString(),
          accounts: accounts.length,
          checked,
          archived: results.filter((r) => r.outcome === "archived").length,
          results
        };
        return this.lastReport = report, report;
      }
      start(opts = {}) {
        if (this.timer || this.first) return;
        let tick = () => {
          this.runOnce().catch((err) => this.opts.log?.(`auto-archive pass failed: ${err.message}`));
        };
        this.first = setTimeout(() => {
          this.first = null, tick();
        }, opts.initialDelayMs ?? 12e4), this.first.unref?.(), this.timer = setInterval(tick, opts.intervalMs ?? 36e5), this.timer.unref?.();
      }
      stop() {
        this.first && clearTimeout(this.first), this.timer && clearInterval(this.timer), this.first = null, this.timer = null;
      }
    };

export { AutoArchiver, BUSY4, DAY_MS };
