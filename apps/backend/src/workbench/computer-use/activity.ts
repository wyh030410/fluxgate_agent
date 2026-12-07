// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { randomUUID as randomUUID15 } from "node:crypto";
let ActivityHub;

    ActivityHub = class {
      seq = 1;
      enabled = !1;
      active = null;
      pending = [];
      hidden = [];
      hotkeySuspendId = null;
      waiters = /* @__PURE__ */ new Set();
      subscribers = /* @__PURE__ */ new Set();
      acks = /* @__PURE__ */ new Map();
      acked = /* @__PURE__ */ new Set();
      hotkeyAcks = /* @__PURE__ */ new Map();
      snapshot() {
        return {
          seq: this.seq,
          enabled: this.enabled,
          active: this.active ? { ...this.active } : null,
          pendingAccess: this.pending.map((p) => ({ ...p })),
          hotkey: { armed: this.active !== null, suspendId: this.hotkeySuspendId },
          hidden: this.hidden.map((h) => ({ ...h }))
        };
      }
      bump() {
        this.seq++;
        let snap = this.snapshot();
        for (let w of [...this.waiters])
          this.waiters.delete(w), w(snap);
        for (let subscriber of this.subscribers)
          try {
            subscriber(snap);
          } catch {
          }
      }
      subscribe(listener) {
        return this.subscribers.add(listener), () => {
          this.subscribers.delete(listener);
        };
      }
      /** Resolves immediately when seq > after, else on the next change or after timeoutMs. */
      wait(after2, timeoutMs, signal) {
        return this.seq > after2 || timeoutMs <= 0 ? Promise.resolve(this.snapshot()) : new Promise((resolve10) => {
          let finish = (s) => {
            clearTimeout(timer), this.waiters.delete(waiter), signal?.removeEventListener("abort", onAbort), resolve10(s);
          }, waiter = (s) => finish(s), onAbort = () => finish(this.snapshot()), timer = setTimeout(() => finish(this.snapshot()), timeoutMs);
          timer.unref?.(), this.waiters.add(waiter), signal?.addEventListener("abort", onAbort, { once: !0 });
        });
      }
      setEnabled(enabled) {
        this.enabled !== enabled && (this.enabled = enabled, this.bump());
      }
      current() {
        return this.active ? { ...this.active } : null;
      }
      /** Publish what is operated now; returns the key the indicator must acknowledge. */
      begin(activity) {
        let prev = this.active;
        return prev && prev.sessionId === activity.sessionId && prev.appId === activity.appId && prev.windowTitle === activity.windowTitle ? (prev.action !== activity.action && (this.active = { ...prev, action: activity.action }, this.bump()), { ...this.active }) : (this.acked.clear(), this.active = { ...activity, key: randomUUID15(), since: (/* @__PURE__ */ new Date()).toISOString() }, this.bump(), { ...this.active });
      }
      end(sessionId2) {
        if (!this.active || sessionId2 && this.active.sessionId !== sessionId2) return !1;
        this.active = null, this.acked.clear(), this.hotkeySuspendId = null;
        for (let resolve10 of this.hotkeyAcks.values()) resolve10();
        return this.hotkeyAcks.clear(), this.bump(), !0;
      }
      /** The indicator showed `key` (any subscriber may ack; unknown keys are ignored). */
      ack(key) {
        if (!this.active || this.active.key !== key) return !1;
        this.acked.add(key);
        let list = this.acks.get(key) ?? [];
        this.acks.delete(key);
        for (let resolve10 of list) resolve10();
        return !0;
      }
      isAcked(key) {
        return this.acked.has(key);
      }
      /** Wait until `key` is acknowledged; false on timeout / abort. */
      waitAck(key, timeoutMs, signal) {
        return this.acked.has(key) ? Promise.resolve(!0) : new Promise((resolve10) => {
          let settled = !1, finish = (ok3) => {
            if (settled) return;
            settled = !0, clearTimeout(timer), signal?.removeEventListener("abort", onAbort);
            let list2 = this.acks.get(key);
            if (list2) {
              let i = list2.indexOf(onAck);
              i >= 0 && list2.splice(i, 1);
            }
            resolve10(ok3);
          }, onAck = () => finish(!0), onAbort = () => finish(!1), timer = setTimeout(() => finish(!1), timeoutMs);
          timer.unref?.();
          let list = this.acks.get(key) ?? [];
          list.push(onAck), this.acks.set(key, list), signal?.addEventListener("abort", onAbort, { once: !0 });
        });
      }
      /**
       * Ask the desktop to release the global Esc. Resolves true when acknowledged, false on
       * timeout (no desktop attached: nothing holds the key, so the caller may proceed).
       */
      suspendHotkey(timeoutMs) {
        let id = randomUUID15();
        this.hotkeySuspendId = id, this.bump();
        let acked = new Promise((resolve10) => {
          let timer = setTimeout(() => {
            this.hotkeyAcks.delete(id), resolve10(!1);
          }, timeoutMs);
          timer.unref?.(), this.hotkeyAcks.set(id, () => {
            clearTimeout(timer), resolve10(!0);
          });
        });
        return { id, acked };
      }
      ackHotkey(id) {
        let resolve10 = this.hotkeyAcks.get(id);
        return resolve10 ? (this.hotkeyAcks.delete(id), resolve10(), !0) : !1;
      }
      resumeHotkey(id) {
        this.hotkeySuspendId === id && (this.hotkeySuspendId = null, this.hotkeyAcks.delete(id), this.bump());
      }
      addAccess(req2) {
        this.pending.push(req2), this.bump();
      }
      removeAccess(requestId) {
        let before2 = this.pending.length;
        this.pending = this.pending.filter((p) => p.requestId !== requestId), this.pending.length !== before2 && this.bump();
      }
      setHidden(list) {
        this.hidden = list.map((h) => ({ ...h })), this.bump();
      }
      /** Wake every long-poll (shutdown). */
      close() {
        this.subscribers.clear();
        let snap = this.snapshot();
        for (let w of [...this.waiters])
          this.waiters.delete(w), w(snap);
      }
    };

export { ActivityHub };
