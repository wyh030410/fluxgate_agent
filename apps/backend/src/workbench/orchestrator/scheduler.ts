// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let StartScheduler;

    StartScheduler = class {
      opts;
      queues = /* @__PURE__ */ new Map();
      launching = /* @__PURE__ */ new Map();
      timer = null;
      disposed = !1;
      constructor(opts) {
        this.opts = opts;
      }
      freeSlots(accountId) {
        return Math.max(1, Math.floor(this.opts.capacity(accountId))) - this.opts.busyCount(accountId, this.launching.get(accountId) ?? /* @__PURE__ */ new Set());
      }
      /** Queue a task; it starts at once when a slot is free and nobody waits before it. */
      enqueue(accountId, taskId) {
        let queue = this.queues.get(accountId) ?? [];
        if (queue.includes(taskId) || this.launching.get(accountId)?.has(taskId)) return queue.includes(taskId) ? "queued" : "starting";
        queue.push(taskId), this.queues.set(accountId, queue), this.pump(accountId);
        let waiting = this.queues.get(accountId)?.includes(taskId) ?? !1;
        return waiting && this.ensureTimer(), waiting ? "queued" : "starting";
      }
      /** Remove a waiting task (dismissed). */
      remove(accountId, taskId) {
        let queue = this.queues.get(accountId);
        if (!queue) return !1;
        let i = queue.indexOf(taskId);
        return i < 0 ? !1 : (queue.splice(i, 1), !0);
      }
      /** 1-based position among waiting tasks of the account, null when not waiting. */
      position(accountId, taskId) {
        let i = this.queues.get(accountId)?.indexOf(taskId) ?? -1;
        return i < 0 ? null : i + 1;
      }
      waiting(accountId) {
        return [...this.queues.get(accountId) ?? []];
      }
      /** Start as many waiting tasks as there are free slots. Call when a session of the account stops running. */
      pump(accountId) {
        if (this.disposed) return;
        let queue = this.queues.get(accountId);
        for (; queue && queue.length > 0 && this.freeSlots(accountId) > 0; ) {
          let taskId = queue.shift(), set3 = this.launching.get(accountId) ?? /* @__PURE__ */ new Set();
          set3.add(taskId), this.launching.set(accountId, set3), this.opts.launch(accountId, taskId).catch((err) => this.opts.logger?.warn("[workbench] task start failed", err)).finally(() => {
            set3.delete(taskId), this.pump(accountId);
          });
        }
      }
      ensureTimer() {
        this.timer || this.disposed || (this.timer = setInterval(() => {
          let anyWaiting = !1;
          for (let [accountId, queue] of this.queues)
            queue.length !== 0 && (this.pump(accountId), (this.queues.get(accountId)?.length ?? 0) > 0 && (anyWaiting = !0));
          !anyWaiting && this.timer && (clearInterval(this.timer), this.timer = null);
        }, this.opts.pollMs ?? 2e3), this.timer.unref?.());
      }
      dispose() {
        this.disposed = !0, this.timer && clearInterval(this.timer), this.timer = null, this.queues.clear();
      }
    };

export { StartScheduler };
