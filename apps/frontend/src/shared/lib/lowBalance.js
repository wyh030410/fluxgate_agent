/** Below this many dollars the message box says how much is left. */
export const LOW_BALANCE_USD = 2;

const DAY_MS = 24 * 3600 * 1000;

/** 'low': can be closed for a day; 'empty': always there; null: enough, or not known. */
export function balanceNotice(balance, dismissedAt = 0, now = Date.now()) {
  if (typeof balance != 'number' || !Number.isFinite(balance)) return null;
  if (balance <= 0) return 'empty';
  if (balance >= LOW_BALANCE_USD) return null;
  const age = now - dismissedAt;
  return dismissedAt > 0 && age >= 0 && age < DAY_MS ? null : 'low';
}

/** Runs at once, or, when the last run is less than `gapMs` ago, once at the end of that time. */
export function spaced(run, gapMs = 60000, clock = { now: () => Date.now(), later: (fn, ms) => setTimeout(fn, ms) }) {
  let last = -Infinity,
    waiting = false;
  const ask = () => {
    const left = last + gapMs - clock.now();
    if (left <= 0) {
      last = clock.now();
      run();
    } else if (!waiting) {
      waiting = true;
      clock.later(() => {
        waiting = false;
        ask();
      }, left);
    }
  };
  return {
    ask,
    /** The same was just done another way. */
    note() {
      last = clock.now();
    }
  };
}
