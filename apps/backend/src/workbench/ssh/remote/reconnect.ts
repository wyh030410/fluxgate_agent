// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { realClock } from "../timeouts";

let RECONNECT_SCHEDULE_MS, LONG_OUTAGE_INTERVAL_MS, MAX_UNANSWERED_PROMPTS, ReconnectController;

    RECONNECT_SCHEDULE_MS = [0, 1e3, 2e3, 5e3, 1e4, 2e4, 3e4, 6e4, 12e4], LONG_OUTAGE_INTERVAL_MS = 5 * 6e4, MAX_UNANSWERED_PROMPTS = 3, ReconnectController = class {
      constructor(o) {
        this.o = o;
        this.clock = o.clock ?? realClock, this.state = {
          phase: "connected",
          attempts: 0,
          nextAttemptAt: null,
          unansweredPrompts: 0,
          manualReason: null,
          lastError: null,
          autoEnabled: !0,
          riskUndetectablePrompts: o.interactionDetectable === !1,
          waitingForInput: !1,
          lostAt: null
        };
      }
      o;
      clock;
      timer = null;
      running = null;
      state;
      changed() {
        this.o.onChange?.({ ...this.state });
      }
      delayFor(attempt) {
        let schedule = this.o.schedule ?? RECONNECT_SCHEDULE_MS;
        return attempt < schedule.length ? schedule[attempt] : this.o.longIntervalMs ?? LONG_OUTAGE_INTERVAL_MS;
      }
      clearTimer() {
        this.timer !== null && this.clock.clearTimeout(this.timer), this.timer = null, this.state.nextAttemptAt = null;
      }
      schedule() {
        if (this.clearTimer(), this.state.phase === "connected" || this.state.phase === "manual" || !this.state.autoEnabled) return;
        let delay8 = this.delayFor(this.state.attempts);
        this.state.phase = "waiting", this.state.nextAttemptAt = this.clock.now() + delay8, this.timer = this.clock.setTimeout(() => {
          this.timer = null, this.tryNow();
        }, delay8), this.timer?.unref?.(), this.changed();
      }
      /** The connection was lost: start the automatic tries. */
      linkDown() {
        if (this.state.phase === "connected") {
          if (this.state.phase = "waiting", this.state.attempts = 0, this.state.lostAt = this.clock.now(), this.state.manualReason = null, !this.state.autoEnabled) {
            this.state.phase = "manual", this.state.manualReason = "cancelled_by_user", this.changed();
            return;
          }
          this.schedule();
        }
      }
      /** A try succeeded (also called for the very first connect). */
      connected() {
        this.clearTimer(), Object.assign(this.state, { phase: "connected", attempts: 0, unansweredPrompts: 0, manualReason: null, lastError: null, waitingForInput: !1, lostAt: null }), this.changed();
      }
      /** Retry / a message was sent: try now, also from manual mode (SSH-32). */
      retryNow() {
        return this.state.phase === "connected" ? Promise.resolve() : (this.state.phase === "manual" && (this.state.phase = "waiting", this.state.manualReason = null, this.state.unansweredPrompts = 0), this.tryNow());
      }
      /** The user switched automatic reconnect off (SSH-33 cancel control). */
      cancelAuto() {
        this.state.autoEnabled = !1, this.clearTimer(), this.state.phase !== "connected" && this.state.phase !== "connecting" && (this.state.phase = "manual", this.state.manualReason = "cancelled_by_user"), this.changed();
      }
      enableAuto() {
        this.state.autoEnabled = !0, this.state.phase === "manual" && this.state.manualReason === "cancelled_by_user" && (this.state.phase = "waiting", this.state.manualReason = null, this.schedule()), this.changed();
      }
      /** The route became known (jump hosts on Windows: prompts cannot be detected, SSH-33). */
      setInteractionDetectable(detectable) {
        this.state.riskUndetectablePrompts !== !detectable && (this.state.riskUndetectablePrompts = !detectable, this.changed());
      }
      /** The user is back at the computer (unlock / input): one more try if we stopped for prompts. */
      userActive() {
        this.state.phase === "manual" && this.state.manualReason === "prompts_unanswered" && this.retryNow();
      }
      promptRaised() {
        this.state.waitingForInput = !0, this.changed();
      }
      promptAnswered() {
        this.state.waitingForInput = !1, this.state.unansweredPrompts = 0, this.changed();
      }
      /** A prompt timed out or nobody answered it: count it (SSH-33). */
      promptUnanswered() {
        this.state.waitingForInput = !1, this.state.unansweredPrompts++, this.changed();
      }
      tryNow() {
        if (this.running) return this.running;
        this.clearTimer(), this.state.phase = "connecting", this.state.attempts++, this.changed();
        let run3 = (async () => {
          try {
            await this.o.attempt(), this.connected();
          } catch (err) {
            let kind = this.o.classify?.(err) ?? "transient", e10 = err;
            this.state.lastError = { code: typeof e10?.code == "string" ? e10.code : "SSH_FAILED", message: typeof e10?.message == "string" ? e10.message : String(err) }, this.state.waitingForInput = !1;
            let detectable = !this.state.riskUndetectablePrompts;
            if (kind === "permanent")
              this.state.phase = "manual", this.state.manualReason = "not_retryable";
            else if (kind === "needs_user" && detectable && this.state.unansweredPrompts >= (this.o.maxUnanswered ?? MAX_UNANSWERED_PROMPTS))
              this.state.phase = "manual", this.state.manualReason = "prompts_unanswered";
            else if (!this.state.autoEnabled)
              this.state.phase = "manual", this.state.manualReason = "cancelled_by_user";
            else {
              this.state.phase = "waiting", this.schedule();
              return;
            }
            this.clearTimer(), this.changed();
          } finally {
            this.running = null;
          }
        })();
        return this.running = run3, run3;
      }
      dispose() {
        this.clearTimer(), this.state.autoEnabled = !1;
      }
    };

export { LONG_OUTAGE_INTERVAL_MS, MAX_UNANSWERED_PROMPTS, RECONNECT_SCHEDULE_MS, ReconnectController };
