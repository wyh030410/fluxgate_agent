// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function connectPlan(input2) {
  return input2.configured !== null && input2.configured > 0 ? { attempts: [{ seconds: input2.configured, pauseDuringJumpPrompts: !1 }], connectTimeoutOption: null, noSecondTryAfterPrompt: !1 } : input2.platform !== "win32" && input2.viaJumpOrProxy && !input2.maxSessionsOne && !input2.automatic ? {
    attempts: [
      { seconds: 30, pauseDuringJumpPrompts: !0 },
      { seconds: 90, pauseDuringJumpPrompts: !0 }
    ],
    connectTimeoutOption: 30,
    noSecondTryAfterPrompt: !0
  } : { attempts: [{ seconds: 30, pauseDuringJumpPrompts: !1 }], connectTimeoutOption: 30, noSecondTryAfterPrompt: !1 };
}
let realClock, ConnectDeadline;

    realClock = {
      now: () => Date.now(),
      setTimeout: (fn, ms2) => setTimeout(fn, ms2),
      clearTimeout: (h) => clearTimeout(h)
    }, ConnectDeadline = class {
      constructor(clock, attempt, onExpire) {
        this.clock = clock;
        this.attempt = attempt;
        this.onExpire = onExpire;
        this.remaining = attempt.seconds * 1e3, this.arm();
      }
      clock;
      attempt;
      onExpire;
      handle = null;
      remaining;
      startedAt = 0;
      finished = !1;
      paused = !1;
      arm() {
        this.startedAt = this.clock.now(), this.handle = this.clock.setTimeout(() => {
          this.finished || this.paused || (this.finished = !0, this.onExpire());
        }, this.remaining);
      }
      /** Stop counting while a ProxyJump prompt is open (no-op when the attempt counts every wait). */
      pause() {
        this.finished || this.paused || !this.attempt.pauseDuringJumpPrompts || (this.paused = !0, this.clock.clearTimeout(this.handle), this.remaining -= this.clock.now() - this.startedAt);
      }
      resume() {
        this.finished || !this.paused || (this.paused = !1, this.arm());
      }
      done() {
        this.finished = !0, this.clock.clearTimeout(this.handle);
      }
    };

export { ConnectDeadline, connectPlan, realClock };
