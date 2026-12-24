// What the schedule form shows (day, time, folder) and what the scheduler stores (kind, spec, IANA zone).

export const FORM_KINDS = ['manual', 'once', 'hourly', 'daily', 'weekdays', 'weekly', 'cron'];
export const systemTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const validTimezone = timeZone => {
  try {
    return !!new Intl.DateTimeFormat('en', { timeZone });
  } catch {
    return false;
  }
};
const pad = n => String(n).padStart(2, '0');
const WEEKDAYS = /^(\d+) (\d+) \* \* 1-5$/;

/** Wall-clock date and time of an instant in a zone, as the date and time inputs want them. */
export function wallClock(iso, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  }).formatToParts(new Date(iso)).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}
/** The repeat setting as the form names it: a cron "M H * * 1-5" is "weekdays". */
export const formKind = schedule => schedule.kind === 'cron' && WEEKDAYS.test(schedule.cronExpr) ? 'weekdays' : schedule.kind;

/** Date, time, minute, weekday and cron text for the form; of a schedule, or the start values of a new one. */
export function timeFields(schedule, timeZone) {
  const next = wallClock(schedule?.kind === 'once' && schedule.nextRunAt || Date.now() + 3600000, timeZone),
    fields = { kind: schedule ? formKind(schedule) : 'daily', date: next.date, time: '09:00', minute: '0', day: '1', cron: '0 9 * * 1-5' };
  if (!schedule) return fields;
  const [minute, hour,,, day] = schedule.cronExpr.split(/\s+/);
  if (schedule.kind === 'once') fields.time = next.time;
  else if (schedule.kind === 'hourly') fields.minute = minute;
  else if (schedule.kind === 'cron') fields.cron = schedule.cronExpr;
  if (['daily', 'weekdays', 'weekly'].includes(fields.kind)) fields.time = `${pad(hour)}:${pad(minute)}`;
  if (fields.kind === 'weekly') fields.day = day;
  return fields;
}
/** Kind, spec and the cron text for the preview; null while something is missing or out of range. */
export function toSpec({ kind, date, time, minute, day, cron }) {
  const [hour, min] = String(time ?? '').split(':').map(Number), clock = Number.isInteger(hour) && Number.isInteger(min);
  switch (kind) {
    case 'manual': return { kind, scheduleSpec: 'manual' };
    case 'once': return date && clock ? { kind, scheduleSpec: `${date}T${pad(hour)}:${pad(min)}` } : null;
    case 'hourly': return /^\d{1,2}$/.test(String(minute).trim()) && Number(minute) < 60 ? { kind, scheduleSpec: String(Number(minute)), cronExpr: `${Number(minute)} * * * *` } : null;
    case 'daily': return clock ? { kind, scheduleSpec: `${min} ${hour}`, cronExpr: `${min} ${hour} * * *` } : null;
    case 'weekdays': return clock ? { kind: 'cron', scheduleSpec: `${min} ${hour} * * 1-5`, cronExpr: `${min} ${hour} * * 1-5` } : null;
    case 'weekly': return clock ? { kind, scheduleSpec: `${min} ${hour} ${day}`, cronExpr: `${min} ${hour} * * ${day}` } : null;
    default: return cron.trim() ? { kind: 'cron', scheduleSpec: cron.trim(), cronExpr: cron.trim() } : null;
  }
}
/** The scheduler's stored note as a text key; null when it is free text (an error message). */
export function noteKey(note) {
  const found = [
    [/^Previous run .* still running/, 'overlap'], [/^concurrency_limit/, 'busy'], [/^account_inactive/, 'account'],
    [/^Catch-up disabled/, 'catchUpOff'], [/^Missed window/, 'tooLate'], [/^stale:/, 'stale'], [/^message_start_failed/, 'messageFailed'],
    [/^Session creation returned null/, 'sessionFailed'], [/^config_rejected: .*(project|folder)/i, 'folder'], [/^config_rejected/, 'config']
  ].find(([pattern]) => pattern.test(note));
  return found ? `sched.notes.${found[1]}` : null;
}
