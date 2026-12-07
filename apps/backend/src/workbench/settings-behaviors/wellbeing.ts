// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { LATE_NIGHT_WINDOW } from "./settings";

function minutesOf(hhmm) {
  let [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}
function defaultLocalTime(ms2) {
  let d = new Date(ms2);
  return { minutes: d.getHours() * 60 + d.getMinutes(), dateKey: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
}
let WellbeingTracker;

    WellbeingTracker = class {
      streaks = /* @__PURE__ */ new Map();
      opts;
      now;
      gapMs;
      localTime;
      constructor(opts) {
        this.opts = opts, this.now = opts.now ?? Date.now, this.gapMs = opts.gapMs ?? 10 * 6e4, this.localTime = opts.localTime ?? defaultLocalTime;
      }
      activity(accountId, at2 = this.now()) {
        let s = this.streaks.get(accountId);
        if (!s || at2 - s.lastAt > this.gapMs) {
          this.streaks.set(accountId, { streakStart: at2, lastAt: at2, breakAcks: 0, lateNightAckedNight: s?.lateNightAckedNight ?? null });
          return;
        }
        at2 > s.lastAt && (s.lastAt = at2);
      }
      /** Night key: the date the window started on (activity at 01:00 belongs to the previous evening). */
      nightKey(ms2) {
        let start = minutesOf(LATE_NIGHT_WINDOW.start), end = minutesOf(LATE_NIGHT_WINDOW.end), { minutes, dateKey } = this.localTime(ms2);
        return (start <= end ? minutes >= start && minutes < end : minutes >= start || minutes < end) ? start > end && minutes < end ? this.localTime(ms2 - (minutes + 1) * 6e4).dateKey : dateKey : null;
      }
      state(accountId) {
        let cfg = this.opts.settings(accountId), s = this.streaks.get(accountId), now5 = this.now(), active = !!(s && now5 - s.lastAt <= this.gapMs), continuousMinutes = s && active ? Math.floor((s.lastAt - s.streakStart) / 6e4) : 0, due2 = [];
        if (s && active && cfg.breakMinutes > 0 && continuousMinutes >= cfg.breakMinutes * (s.breakAcks + 1) && due2.push({ kind: "break", minutes: continuousMinutes }), s && active && cfg.lateNight) {
          let night = this.nightKey(s.lastAt);
          night && s.lateNightAckedNight !== night && due2.push({ kind: "late_night", start: LATE_NIGHT_WINDOW.start, end: LATE_NIGHT_WINDOW.end });
        }
        return {
          breakReminderMinutes: cfg.breakMinutes,
          lateNightReminder: cfg.lateNight,
          continuousMinutes,
          lastActivityAt: s ? new Date(s.lastAt).toISOString() : null,
          due: due2
        };
      }
      /** The user saw / dismissed a reminder. */
      ack(accountId, kind) {
        let s = this.streaks.get(accountId);
        if (s)
          if (kind === "break") {
            let cfg = this.opts.settings(accountId);
            cfg.breakMinutes > 0 && (s.breakAcks = Math.max(s.breakAcks + 1, Math.floor((s.lastAt - s.streakStart) / 6e4 / cfg.breakMinutes)));
          } else
            s.lateNightAckedNight = this.nightKey(s.lastAt) ?? s.lateNightAckedNight;
      }
    };

export { WellbeingTracker, defaultLocalTime, minutesOf };
