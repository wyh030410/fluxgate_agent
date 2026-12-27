// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { state } from "../../../routes/workbench/computer-use";
import { makeErrorBody } from "../../contracts/errors";
import { EFFORT_LEVELS } from "../../contracts/permissions";
import { WorkbenchError } from "../../errors";
import { leaseEngineAuth } from "../../keyproxy/engine-auth";
import { AsyncChannel } from "../../runners/channel";
import { mapEngineError, recordMissing } from "../../runners/error-map";
import { helperSupports } from "./protocol";
import { remoteSpecFor } from "../runner";

function assertHelperAppliesToolPolicy(spec, hello, hostLabel) {
  if (!spec.toolPolicy || helperSupports(hello, "tool_policy_2")) return;
  let limit = spec.toolPolicy === "read_only" ? "\u534F\u4F5C\u8005\u7684\u53EA\u8BFB\u9650\u5236" : "\u6267\u884C\u8005\u300C\u53EA\u6539\u5DE5\u4F5C\u6811\u3001\u4E0D\u80FD\u8DD1\u547D\u4EE4\u300D\u7684\u9650\u5236";
  throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `${hostLabel} \u4E0A\u7684\u8FDC\u7A0B\u52A9\u624B\u7248\u672C\u8F83\u65E7\uFF08${hello?.helper ?? "\u672A\u77E5\u7248\u672C"}\uFF09\uFF0C\u65E0\u6CD5\u6267\u884C${limit}\uFF0C\u5DF2\u62D2\u7EDD\u542F\u52A8\u3002\u8BF7\u7B49\u8FDC\u7A0B\u52A9\u624B\u66F4\u65B0\u540E\u518D\u8BD5\uFF08\u8FDC\u7A0B\u673A\u5668\u7A7A\u95F2\u65F6\u4F1A\u81EA\u52A8\u66F4\u65B0\uFF0C\u4E5F\u53EF\u4EE5\u91CD\u65B0\u8FDE\u63A5\uFF09\u3002`, { hint: "ssh_helper_tool_policy", detail: hello?.helper ?? null });
}
/** A helper from before the ask / deny rules would run the engine without them. */
function assertHelperAppliesRules(spec, hello, hostLabel) {
  if (!spec.askRules?.length && !spec.denyRules?.length || helperSupports(hello, "restrictive_rules")) return;
  throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `${hostLabel} 上的远程助手版本较旧（${hello?.helper ?? "未知版本"}），无法执行「拒绝」和「询问」规则，已拒绝启动。请等远程助手更新后再试（远程机器空闲时会自动更新，也可以重新连接）。`, { hint: "ssh_helper_rules", detail: hello?.helper ?? null });
}
function toolPolicyDiffers(reported, wanted) {
  return reported === void 0 ? !1 : (reported || null) !== (wanted || null);
}
function stopText(stop, host) {
  return `The task on ${host} stopped because ${{
    closed: "it was closed",
    archived: "the session was archived",
    engine_exited: "Claude Code ended on its own",
    auth_expired: "its sign-in or credential expired",
    remote_restarted: "the remote machine restarted",
    helper_stopped: "the remote machine ended the helper (for example KillUserProcesses)",
    helper_replaced: "the helper was updated",
    long_absence: "nobody connected for 30 days",
    helper_shutdown: "the helper was removed",
    unknown: "of an unknown reason"
  }[stop.reason]}. Files on the remote machine are kept; send a message to continue from the saved conversation.`;
}
let RemoteSshRunner, RemoteSshSession;








    RemoteSshRunner = class {
      constructor(o) {
        this.o = o;
      }
      o;
      kind = "ssh";
      quitting = !1;
      sessions = /* @__PURE__ */ new Set();
      capabilities() {
        return {
          kind: this.kind,
          permissionModes: ["default", "acceptEdits", "plan", "bypassPermissions"],
          efforts: [...EFFORT_LEVELS],
          steerPriorities: ["next", "now"],
          resume: !0,
          fork: !0,
          setModel: !0,
          setEffort: !0,
          contextReport: !0,
          attachments: { images: !0, pdf: !0 },
          ...this.o.capabilities,
          remote: !0
        };
      }
      /** App quit / restart (SSH-24): sessions detach instead of ending, so remote tasks keep running. */
      prepareAppQuit() {
        this.quitting = !0;
      }
      get isQuitting() {
        return this.quitting;
      }
      async start(spec) {
        if (spec.permissionMode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        let link = this.o.link;
        await link.ensureConnected(), assertHelperAppliesToolPolicy(spec, link.hello, this.o.hostLabel);
        let { auth, lease } = await leaseEngineAuth(this.o.keyProxy, spec);
        try {
          return await this.startLeased({ ...spec, auth }, lease);
        } catch (err) {
          throw lease?.revoke("boot_failed"), err;
        }
      }
      async startLeased(spec, lease) {
        let remoteSpec = (this.o.mapSpec ?? remoteSpecFor)(spec), id = remoteSpec.engineSession.engineSessionId, saved = this.o.store?.get(spec.accountId, spec.sessionId) ?? null, s = new RemoteSshSession(this, spec, remoteSpec, lease);
        this.sessions.add(s);
        try {
          if (saved && saved.helperSession === id && saved.state === "live" && saved.nonce) {
            s.cursor = saved.cursor, s.beginAttach();
            let r2 = await s.call("attach", [{ after: saved.cursor, nonce: saved.nonce }]);
            if (r2.attached && !toolPolicyDiffers(r2.toolPolicy, remoteSpec.toolPolicy))
              return s.adoptAttach(r2, { reemitPending: !0 }), s.rejoined(lease), this.audit(spec, "session_rejoin"), s;
            s.discardAttach(), r2.attached ? (await s.closeMismatchedEngine(), this.audit(spec, "session_close", "tool_policy_changed")) : s.notify("warning", `ssh.remote.stop#${r2.stop.reason}`, stopText(r2.stop, this.o.hostLabel)), s.cursor = 0;
          }
          let restarting = !!(saved && saved.helperSession === id && saved.state !== "closed"), engineSpec = restarting && remoteSpec.engineSession.mode === "new" ? { ...remoteSpec, engineSession: { mode: "resume", engineSessionId: id } } : remoteSpec;
          assertHelperAppliesRules(remoteSpec, this.o.link.hello, this.o.hostLabel), s.beginAttach();
          let allowedFolders = this.o.allowedFolders?.(spec.accountId) ?? null, r;
          try {
            r = await s.call("start", [engineSpec, { attachIfRunning: !0, after: null, ...allowedFolders ? { allowedFolders } : {} }], void 0);
          } catch (err) {
            if (!(err instanceof WorkbenchError && err.hint === "ssh_tool_policy_mismatch")) throw err;
            s.discardAttach(), await s.closeMismatchedEngine(), this.audit(spec, "session_close", "tool_policy_changed"), s.cursor = 0, s.beginAttach();
            let resumed = { ...remoteSpec, engineSession: { mode: "resume", engineSessionId: id } };
            r = await s.call("start", [resumed, { attachIfRunning: !1, after: null, ...allowedFolders ? { allowedFolders } : {} }], void 0);
          }
          if (r.rejoined && toolPolicyDiffers(r.toolPolicy, remoteSpec.toolPolicy))
            throw new WorkbenchError("ENGINE_START_FAILED", "the remote engine runs with another tool policy", { hint: "ssh_tool_policy_mismatch" });
          return s.adoptStart(r), r.rejoined ? s.rejoined(lease) : restarting && (s.publish("remote.process", { action: "restarting", reason: null }), s.notify("info", "ssh.remote.restarting", `Restarting Claude Code on ${this.o.hostLabel}\u2026`)), this.audit(spec, r.rejoined ? "session_rejoin" : "session_start"), s;
        } catch (err) {
          throw s.abandon(), err instanceof WorkbenchError ? err : new WorkbenchError("ENGINE_START_FAILED", "remote engine did not start", { detail: err?.message ?? null });
        }
      }
      audit(spec, kind, detail) {
        try {
          this.o.store?.audit(spec.accountId, kind, { connectionId: this.o.connectionId ?? null, sessionId: spec.sessionId, detail: detail ?? null });
        } catch {
        }
      }
    };
    RemoteSshSession = class {
      constructor(runner, spec, remoteSpec, lease) {
        this.runner = runner;
        this.spec = spec;
        this.lease = lease;
        this.engineSessionId = remoteSpec.engineSession.engineSessionId, runner.o.link.register(this.engineSessionId, this);
      }
      runner;
      spec;
      lease;
      kind = "ssh";
      events = new AsyncChannel();
      engineSessionId;
      cursor = 0;
      nonce = null;
      phase = "starting";
      outbox = [];
      held = /* @__PURE__ */ new Map();
      pending = /* @__PURE__ */ new Map();
      seenRequested = /* @__PURE__ */ new Set();
      turnRunning = !1;
      replayThrough = 0;
      needsRenewal = !1;
      /** The running engine does not have the ask / deny rules of `spec` yet: no message goes to it before them. */
      rulesDue = !1;
      oldEngineEnded = !1;
      renewal = null;
      alive = !1;
      sinceFlush = 0;
      unsubscribePolicy = null;
      flushing = null;
      closing = !1;
      /** 0.6.2 (B1): closing an engine that ran under another tool policy (closeMismatchedEngine). */
      replacingEngine = !1;
      endSeen = null;
      recordGone = !1;
      /** Replayed events that arrive before the attach answer is handled (so notices come first). */
      attachBuffer = null;
      get link() {
        return this.runner.o.link;
      }
      /** Current phase (status page / tests). */
      get state() {
        return this.phase;
      }
      /** Workbench session id this runner session belongs to. */
      get workbenchSessionId() {
        return this.spec.sessionId;
      }
      get accountId() {
        return this.spec.accountId;
      }
      call(op2, args = [], session = this.engineSessionId) {
        return this.link.call(op2, session, args);
      }
      publish(kind, payload) {
        this.runner.o.publish?.(this.spec.accountId, this.spec.sessionId, kind, payload);
      }
      notify(level, key, text9) {
        this.events.push({ kind: "notification", payload: { level, key, text: text9, source: "host" } });
      }
      persist(force = !1) {
        let store2 = this.runner.o.store;
        if (store2 && (this.sinceFlush++, !(!force && this.sinceFlush < (this.runner.o.cursorFlushEvery ?? 25)))) {
          this.sinceFlush = 0;
          try {
            store2.upsert(this.spec.accountId, this.spec.sessionId, {
              connectionId: this.runner.o.connectionId ?? null,
              environmentId: this.runner.o.environmentId ?? null,
              helperSession: this.engineSessionId,
              nonce: this.nonce,
              cursor: this.cursor,
              state: this.phase === "gone" ? "gone" : this.phase === "closed" ? "closed" : "live"
            });
          } catch (err) {
            this.runner.o.log?.(`remote session record not saved: ${err.message}`);
          }
        }
      }
      // ── link callbacks ────────────────────────────────────────────────────
      /** Hold replayed events until the attach answer was handled. */
      beginAttach() {
        this.attachBuffer = [];
      }
      endAttach(deliver) {
        let buf = this.attachBuffer;
        if (this.attachBuffer = null, deliver && buf) for (let b of buf) this.onEvent(b.cursor, b.e);
      }
      onEvent(cursor2, e10) {
        if (this.attachBuffer) {
          this.attachBuffer.push({ cursor: cursor2, e: e10 });
          return;
        }
        if (this.phase === "closed" || this.phase === "gone" || cursor2 <= this.cursor) return;
        this.cursor = cursor2;
        let afterSnapshot = cursor2 > this.replayThrough;
        if (e10.kind === "permission.requested") {
          if (afterSnapshot && this.pending.set(e10.payload.requestId, e10.payload), this.seenRequested.has(e10.payload.requestId)) {
            this.renewWhenIdle();
            return;
          }
          this.seenRequested.add(e10.payload.requestId);
        } else e10.kind === "permission.resolved" && afterSnapshot ? this.pending.delete(e10.payload.requestId) : e10.kind === "turn.started" && afterSnapshot ? this.turnRunning = !0 : e10.kind === "turn.completed" && afterSnapshot ? this.turnRunning = !1 : e10.kind === "engine.ready" ? this.alive = !0 : e10.kind === "engine.exited" && (this.alive = !1, this.lease?.revoke());
        let told = this.withRecordMissing(e10);
        told && this.events.push(told), this.persist(), this.needsRenewal && this.renewWhenIdle();
      }
      /** The helper over there does not know this code: a transcript that is gone comes as a failed turn and a crash. */
      withRecordMissing(e10) {
        if (e10.kind === "error" && recordMissing(e10.payload.detail)) return e10.payload.scope === "engine" ? null : (this.recordGone = !0, { ...e10, payload: { ...mapEngineError({ text: e10.payload.detail }), scope: e10.payload.scope } });
        if (e10.kind !== "turn.completed" || !this.recordGone) return e10;
        this.recordGone = !1;
        return { ...e10, payload: { ...e10.payload, errorCode: "CONVERSATION_RECORD_MISSING" } };
      }
      /** A fresh runner object joined an existing process. Link-only reconnects never come here. */
      rejoined(unused) {
        // The engine may have started before the rules of today; until it is renewed it works under these.
        this.rulesDue = !0, this.giveRules().then(() => this.flushOutbox()).catch((err) => this.runner.o.log?.(`queue not sent: ${err.message}`));
        if (!unused) {
          this.publish("remote.process", { action: "rejoined", reason: null }), this.notify("info", "ssh.remote.rejoined", `Rejoined the running task on ${this.runner.o.hostLabel}.`);
          return;
        }
        unused.revoke(), this.lease = null, this.needsRenewal = !0, this.notify("info", "ssh.remote.restarting", `Restarting Claude Code on ${this.runner.o.hostLabel}\u2026`), this.renewWhenIdle();
      }
      /** The rules that are due. An engine that cannot take them is replaced by one that starts with them. */
      async giveRules() {
        if (!this.rulesDue) return;
        try {
          await this.setRestrictiveRules({ ask: this.spec.askRules ?? [], deny: this.spec.denyRules ?? [] });
        } catch (err) {
          this.runner.o.log?.(`rules not given to the running engine: ${err.message}`);
          // Still due: they go out with the next connection.
          if (this.disconnectedError(err) || this.phase !== "live" || !this.link.connected) return;
          this.rulesDue = !1;
          // Without rules an engine that still has old ones is only stricter.
          (this.spec.askRules?.length || this.spec.denyRules?.length) && (this.needsRenewal = !0, this.renewWhenIdle());
        }
      }
      renewWhenIdle() {
        if (!this.needsRenewal || this.renewal || this.closing || this.runner.isQuitting || this.phase !== "live" || this.turnRunning || this.pending.size || this.cursor < this.replayThrough) return;
        let cursor2 = this.cursor;
        this.renewal = Promise.resolve().then(() => this.renewEngine()).catch((err) => {
          this.disconnectedError(err) || !this.link.connected || (this.events.push({ kind: "error", payload: { ...makeErrorBody("ENGINE_START_FAILED", "Could not reconnect the remote engine"), scope: "engine" } }), this.processGone({ reason: "unknown", at: null, errorCode: "ENGINE_START_FAILED", killUserProcesses: null }));
        }).finally(() => {
          this.renewal = null, this.cursor !== cursor2 && this.renewWhenIdle();
        });
      }
      async renewEngine() {
        if (!this.needsRenewal || this.closing || this.runner.isQuitting || this.phase !== "live" || this.turnRunning || this.pending.size) return;
        if (!this.oldEngineEnded) {
          if ((await this.call("close", [{ reason: "closed", ifIdleNonce: this.nonce }])).deferred) return;
          this.oldEngineEnded = !0;
        }
        if (!this.needsRenewal || this.closing || this.runner.isQuitting) return;
        let issued = await leaseEngineAuth(this.runner.o.keyProxy, this.spec);
        this.lease = issued.lease;
        try {
          if (this.closing || this.runner.isQuitting) {
            issued.lease?.revoke();
            return;
          }
          let spec = (this.runner.o.mapSpec ?? remoteSpecFor)({
            ...this.spec,
            auth: issued.auth,
            engineSession: { mode: "resume", engineSessionId: this.engineSessionId }
          });
          this.cursor = 0, this.replayThrough = 0, this.beginAttach(), assertHelperAppliesToolPolicy(spec, this.runner.o.link.hello, this.runner.o.hostLabel), assertHelperAppliesRules(spec, this.runner.o.link.hello, this.runner.o.hostLabel);
          let allowedFolders = this.runner.o.allowedFolders?.(this.spec.accountId) ?? null, started = await this.call("start", [spec, { attachIfRunning: !1, ...allowedFolders ? { allowedFolders } : {} }]);
          this.needsRenewal = !1, this.oldEngineEnded = !1, this.rulesDue = JSON.stringify([spec.askRules, spec.denyRules]) !== JSON.stringify([this.spec.askRules, this.spec.denyRules]), this.adoptStart(started), await this.giveRules(), await this.flushOutbox();
        } catch (err) {
          throw this.endAttach(!1), issued.lease?.revoke("boot_failed"), err;
        }
      }
      /**
       * 0.6.2 (B1): end the remote engine this object was about to join because it runs under another
       * tool policy. Its end notice arrives before the close answer and is not a stop of this session;
       * events of the old engine are dropped.
       */
      async closeMismatchedEngine() {
        this.replacingEngine = !0, this.beginAttach();
        try {
          await this.call("close", [{ reason: "closed" }]);
        } finally {
          this.discardAttach(), this.replacingEngine = !1;
        }
      }
      onEnd(stop) {
        if (!this.replacingEngine) {
          if (this.closing) {
            this.endSeen?.();
            return;
          }
          if (this.needsRenewal && (stop.reason === "auth_expired" || stop.reason === "engine_exited" || this.renewal && stop.reason === "closed")) {
            this.oldEngineEnded = !0, this.endPendingTurn(stop), this.renewWhenIdle();
            return;
          }
          if (this.phase === "closed") {
            this.finish();
            return;
          }
          this.processGone(stop);
        }
      }
      onDetachedElsewhere() {
        this.phase === "live" && (this.needsRenewal = !1, this.notify("warning", "ssh.remote.detached_elsewhere", "Another connection took over this session."));
      }
      onLinkDown() {
        this.phase === "live" && (this.phase = "down", this.persist(!0), this.notify("warning", "ssh.remote.disconnected", `Lost the connection to ${this.runner.o.hostLabel}. The task keeps running there; reconnecting. Sign-ins and credentials can expire while you are away.`));
      }
      async onLinkUp(hello) {
        if (this.phase !== "down" || (await this.renewal, this.closing || this.runner.isQuitting)) return;
        if (this.needsRenewal && this.oldEngineEnded) {
          let survivor = hello.sessions.find((s) => s.id === this.engineSessionId);
          if (!survivor) {
            this.phase = "live", this.renewWhenIdle();
            return;
          }
          this.nonce = survivor.nonce, this.cursor = 0, this.oldEngineEnded = !1;
        }
        this.beginAttach();
        let r;
        try {
          r = await this.call("attach", [{ after: this.cursor, nonce: this.nonce }]);
        } catch (err) {
          throw this.endAttach(!1), err;
        }
        if (!r.attached) {
          if (this.endAttach(!1), this.needsRenewal && ["closed", "engine_exited", "auth_expired"].includes(r.stop.reason)) {
            this.oldEngineEnded = !0, this.phase = "live", this.endPendingTurn(r.stop), this.replayThrough = this.cursor, this.renewWhenIdle();
            return;
          }
          this.processGone(r.stop);
          return;
        }
        this.adoptAttach(r, { reemitPending: !1 }), await this.giveRules(), this.renewWhenIdle(), this.notify("info", "ssh.remote.reconnected", `Reconnected to ${this.runner.o.hostLabel}.`), await this.flushOutbox();
      }
      // ── adopt results ─────────────────────────────────────────────────────
      adoptStart(r) {
        this.nonce = r.nonce, this.phase = "live", r.rejoined && r.attach?.attached ? (this.cursor = Math.max(this.cursor, r.attach.cursor), this.adoptAttach(r.attach, { reemitPending: !0 })) : this.endAttach(!0), this.persist(!0), this.watchPolicy();
      }
      adoptAttach(r, opts) {
        this.nonce = r.nonce, this.phase = "live", this.replayThrough = r.cursor, this.turnRunning = r.turnRunning, r.gap && this.publish("remote.output_gap", { droppedEvents: r.gap.droppedEvents }), r.gap && this.notify("warning", `ssh.remote.output_missing#${r.gap.droppedEvents}`, "Some output produced while you were disconnected may be missing here."), this.pending.clear();
        for (let p of r.pending) this.pending.set(p.requestId, p);
        this.endAttach(!0);
        for (let p of this.pending.values())
          opts.reemitPending && !this.seenRequested.has(p.requestId) && (this.seenRequested.add(p.requestId), this.events.push({ kind: "permission.requested", payload: p }));
        this.persist(!0), this.watchPolicy();
      }
      watchPolicy() {
        if (this.unsubscribePolicy) return;
        let policy = this.runner.o.policy;
        policy && (this.unsubscribePolicy = policy.onReady(() => {
          this.unsubscribePolicy = null, this.releaseHeld();
        }));
      }
      endPendingTurn(stop) {
        let resolvedAt = (/* @__PURE__ */ new Date()).toISOString();
        for (let requestId of [...this.pending.keys()])
          this.events.push({
            kind: "permission.resolved",
            payload: {
              requestId,
              decision: "cancelled",
              scope: null,
              resolvedBy: { clientId: null, kind: "system" },
              resolvedAt,
              reason: "engine_cancelled",
              rules: [],
              message: "The remote process ended; this request can no longer be answered. Send a message to continue."
            }
          });
        this.pending.clear(), this.turnRunning && (this.events.push({ kind: "error", payload: { ...makeErrorBody("ENGINE_CRASHED", "the remote task stopped", { hint: `ssh_stop_${stop.reason}`, detail: stop.errorCode }), scope: "engine" } }), this.events.push({ kind: "turn.completed", payload: { stopReason: "error", durationMs: null, durationApiMs: null, numTurns: null, usage: null, costUsd: null, errorCode: "ENGINE_CRASHED" } }), this.turnRunning = !1);
      }
      /** The remote process is gone: end what waited on it, say why, and end this session object. */
      processGone(stop) {
        this.phase === "gone" || this.phase === "closed" || (this.endPendingTurn(stop), this.notify("warning", `ssh.remote.stop#${stop.reason}`, stopText(stop, this.runner.o.hostLabel)), this.alive && this.events.push({ kind: "engine.exited", payload: { reason: "crashed", exitCode: null, signal: null } }), this.alive = !1, (this.held.size || this.outbox.some((q10) => q10.kind === "send" || q10.kind === "steer")) && this.notify("warning", "ssh.remote.messages_not_delivered", "Messages written while disconnected were not delivered because the task stopped. Send them again."), this.outbox.length = 0, this.held.clear(), this.publish("remote.process", { action: "stopped", reason: stop.reason }), this.phase = "gone", this.persist(!0), this.runner.o.store?.setState(this.spec.accountId, this.spec.sessionId, "gone", stop.reason), this.finish());
      }
      finish() {
        this.lease?.revoke(), this.link.unregister(this.engineSessionId, this), this.unsubscribePolicy?.(), this.unsubscribePolicy = null, this.runner.sessions.delete(this), this.events.close();
      }
      discardAttach() {
        this.endAttach(!1);
      }
      /** Start failed before the session existed. */
      abandon() {
        this.attachBuffer = null, this.phase = "closed", this.finish();
      }
      // ── delivery ──────────────────────────────────────────────────────────
      isMessage(q10) {
        return q10.kind === "send" || q10.kind === "steer";
      }
      async deliver(q10) {
        switch (q10.kind) {
          case "send":
            await this.call("send", [q10.msg]);
            return;
          case "steer":
            await this.call("steer", [q10.msg, q10.priority]);
            return;
          case "interrupt":
            await this.call("interrupt");
            return;
          case "respond":
            await this.call("respondPermission", [q10.requestId, q10.response]), this.pending.delete(q10.requestId);
            return;
          case "mode":
            await this.call("setPermissionMode", [q10.value]);
            return;
          case "model":
            await this.call("setModel", [q10.value]);
            return;
          case "effort":
            await this.call("setEffort", [q10.value]);
            return;
          case "context":
            await this.call("requestContextUsage");
            return;
        }
      }
      disconnectedError(err) {
        return err instanceof WorkbenchError && err.hint === "ssh_disconnected";
      }
      /** Deliver now when connected and allowed, otherwise keep it (and try to reconnect at once). */
      async submit(q10) {
        if (this.phase === "closed" || this.phase === "gone") throw new WorkbenchError("SESSION_NOT_FOUND", "remote session ended", { hint: "ssh_session_gone" });
        if (this.isMessage(q10) && !this.policyReady()) {
          this.hold(q10);
          return;
        }
        if (this.needsRenewal && (this.renewal || q10.kind !== "respond" && q10.kind !== "interrupt")) {
          this.enqueue(q10.kind === "steer" ? { kind: "send", msg: q10.msg } : q10), this.isMessage(q10) && !this.link.connected && this.link.reconnect.retryNow();
          return;
        }
        if (this.phase === "live" && this.link.connected && !(this.rulesDue && this.isMessage(q10)) && (this.outbox.length === 0 || this.needsRenewal))
          try {
            await this.deliver(q10);
            return;
          } catch (err) {
            if (!this.disconnectedError(err)) throw err;
          }
        this.enqueue(q10), this.isMessage(q10) && !(this.rulesDue && this.link.connected) && this.link.reconnect.retryNow();
      }
      enqueue(q10) {
        if (q10.kind === "mode" || q10.kind === "model" || q10.kind === "effort" || q10.kind === "interrupt" || q10.kind === "context") {
          let i = this.outbox.findIndex((x2) => x2.kind === q10.kind);
          i >= 0 && this.outbox.splice(i, 1);
        }
        this.outbox.push(q10);
      }
      policyReady() {
        return this.runner.o.policy ? this.runner.o.policy.ready() : !0;
      }
      hold(q10) {
        this.held.has(q10.msg.messageId) || (this.held.set(q10.msg.messageId, q10), this.publish("message.held", { messageId: q10.msg.messageId, reason: "policy_not_loaded" }), this.notify("warning", `ssh.remote.message_held#${q10.msg.messageId}`, `Your organization's settings haven't loaded, so your message to ${this.runner.o.hostLabel} wasn't sent. Retry to send it.`), this.watchPolicy());
      }
      /** Retry held messages now (SSH-34 Retry); each goes out once, only when the policy has loaded. */
      async retryHeld(messageId) {
        return this.policyReady() ? this.releaseHeld(messageId) : 0;
      }
      async releaseHeld(messageId) {
        let n = 0;
        for (let [id, q10] of [...this.held])
          messageId && id !== messageId || this.held.delete(id) && (n++, this.notify("info", `ssh.remote.message_released#${id}`, "Settings loaded; the held message was sent."), await this.submit(q10), this.publish("message.released", { messageId: id, reason: "policy_not_loaded" }));
        return n;
      }
      async flushOutbox() {
        if (this.flushing) return this.flushing;
        this.flushing = (async () => {
          for (; this.outbox.length && this.phase === "live" && this.link.connected; ) {
            let index = this.needsRenewal ? this.outbox.findIndex((q11) => q11.kind === "respond" || q11.kind === "interrupt") : 0;
            if (index < 0) return;
            let q10 = this.outbox[index];
            if (this.isMessage(q10) && this.rulesDue) return;
            if (this.isMessage(q10) && !this.policyReady()) {
              this.outbox.splice(index, 1), this.hold(q10);
              continue;
            }
            if (q10.kind === "respond" && !this.pending.has(q10.requestId)) {
              this.outbox.splice(index, 1);
              continue;
            }
            try {
              await this.deliver(q10), this.outbox.splice(index, 1);
            } catch (err) {
              if (this.disconnectedError(err)) return;
              this.outbox.splice(index, 1), this.runner.o.log?.(`queued ${q10.kind} failed: ${err.message}`), this.isMessage(q10) && this.events.push({ kind: "error", payload: { ...makeErrorBody("TURN_FAILED", "a message written while disconnected could not be delivered", { hint: "ssh_queued_message_failed" }), scope: "turn" } });
            }
          }
        })();
        try {
          await this.flushing;
        } finally {
          this.flushing = null;
        }
      }
      // ── RunnerSession ─────────────────────────────────────────────────────
      async send(message) {
        await this.submit({ kind: "send", msg: message });
      }
      async steer(message, priority) {
        await this.submit({ kind: "steer", msg: message, priority });
      }
      async interrupt() {
        this.phase === "closed" || this.phase === "gone" || await this.submit({ kind: "interrupt" });
      }
      async setPermissionMode(mode) {
        if (mode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        await this.submit({ kind: "mode", value: mode });
      }
      async setModel(model) {
        await this.submit({ kind: "model", value: model });
      }
      /**
       * Between two turns of an engine out of reach they wait for the connection, and the messages wait for them. Else, when
       * the remote engine cannot take them now, the caller starts it again.
       */
      async setRestrictiveRules({ ask, deny }) {
        this.spec = { ...this.spec, askRules: [...ask], denyRules: [...deny] };
        if (this.phase === "down" && (this.rulesDue = !0, !this.turnRunning)) return;
        if (this.phase !== "live" || !this.link.connected || !helperSupports(this.link.hello, "restrictive_rules")) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "the remote engine takes the rules when it starts again", { hint: "ssh_helper_rules" });
        try {
          await this.call("setRestrictiveRules", [{ ask, deny }]), this.rulesDue = !1;
        } catch (err) {
          throw this.rulesDue = this.disconnectedError(err), err;
        }
      }
      async setEffort(effort) {
        await this.submit({ kind: "effort", value: effort });
      }
      async respondPermission(requestId, response) {
        if (!this.pending.has(requestId)) return !1;
        if (this.phase === "live" && this.link.connected)
          try {
            let ok3 = await this.call("respondPermission", [requestId, response]);
            return ok3 && this.pending.delete(requestId), ok3;
          } catch (err) {
            if (!this.disconnectedError(err)) throw err;
          }
        return this.enqueue({ kind: "respond", requestId, response }), !0;
      }
      async requestContextUsage() {
        await this.submit({ kind: "context" });
      }
      async stopTask(taskId) {
        return this.phase !== "live" ? !1 : await this.call("stopTask", [taskId]);
      }
      async supportedModels() {
        if (this.phase !== "live") return null;
        try {
          return await this.call("supportedModels");
        } catch {
          return null;
        }
      }
      /**
       * End for good: archive / sign-in switch end just this engine on the remote machine (SSH-41). On app
       * quit (prepareAppQuit) it only detaches. Offline: the record waits for cleanup at the next connect.
       */
      async close() {
        if (this.phase === "closed" || this.phase === "gone") {
          this.finish();
          return;
        }
        if (this.closing) return;
        if (this.closing = !0, await this.renewal, this.runner.isQuitting) return this.detach();
        if (this.phase === "live" && this.link.connected) {
          let ended = new Promise((resolve10) => {
            this.endSeen = resolve10;
          });
          try {
            await this.call("close", [{ reason: "closed" }]), await Promise.race([ended, new Promise((r) => setTimeout(r, 3e3))]), this.runner.audit(this.spec, "session_close"), this.runner.o.store?.setState(this.spec.accountId, this.spec.sessionId, "closed", "closed");
          } catch {
            this.markCleanupPending();
          }
        } else
          this.markCleanupPending();
        this.phase = "closed", this.finish();
      }
      markCleanupPending() {
        let store2 = this.runner.o.store;
        store2 && store2.upsert(this.spec.accountId, this.spec.sessionId, {
          connectionId: this.runner.o.connectionId ?? null,
          environmentId: this.runner.o.environmentId ?? null,
          helperSession: this.engineSessionId,
          nonce: this.nonce,
          cursor: this.cursor,
          state: "cleanup_pending"
        }), this.notify("warning", "ssh.remote.cleanup_pending", `Archived while offline: the process on ${this.runner.o.hostLabel} ends at the next connection.`);
      }
      /** Leave the remote process running (app quit, SSH-24); the next start re-joins it. */
      async detach() {
        if (this.phase === "closed" || this.phase === "gone") {
          this.finish();
          return;
        }
        let live = this.phase === "live" && this.link.connected;
        if (this.persist(!0), this.phase = "closed", live)
          try {
            await Promise.race([this.call("detach"), new Promise((r) => setTimeout(r, 1e3))]);
          } catch {
          }
        this.runner.o.store?.setState(this.spec.accountId, this.spec.sessionId, "live"), this.finish();
      }
      diagnostics() {
        return { pid: null, alive: this.alive && this.phase === "live", stderrTail: "" };
      }
      /** For the status page: queued items and held messages. */
      snapshot() {
        return { phase: this.phase, cursor: this.cursor, queued: this.outbox.length, held: [...this.held.keys()], pending: [...this.pending.keys()] };
      }
    };

export { RemoteSshRunner, RemoteSshSession, assertHelperAppliesRules, assertHelperAppliesToolPolicy, stopText, toolPolicyDiffers };
