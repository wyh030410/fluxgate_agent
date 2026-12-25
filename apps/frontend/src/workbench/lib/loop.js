// /loop: what was typed after it, and the intervals the dialog offers. The app itself runs the loop (backend workbench/loop.ts).
import { resolveSlash } from "./slashCommands.js";

export const LOOP_MAX_MINUTES = 1440;
/** null: Claude decides after every round. */
export const LOOP_INTERVALS = [null, 1, 5, 10, 15, 30, 60, 120, 360];

const UNITS = [[/^(?:s|secs?|seconds?|秒钟?)$/i, 1 / 60], [/^(?:m|mins?|minutes?|分钟?)$/i, 1], [/^(?:h|hrs?|hours?|小时|个小时)$/i, 60], [/^(?:d|days?|天)$/i, 1440]];
const UNIT = '(s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|d|days?|秒钟?|分钟?|个小时|小时|天)';
const minutesOf = (amount, unit) => Math.min(LOOP_MAX_MINUTES, Math.max(1, Math.ceil(Number(amount) * UNITS.find(([name]) => name.test(unit))[1])));

/** "5m check the build", "check the build every 5 minutes", "每 5 分钟 检查构建"; without a time Claude sets the pace. */
export function parseLoop(text) {
  const value = text.trim();
  const first = new RegExp(`^(?:every\\s+|每隔?\\s*)?(\\d+)\\s*${UNIT}(?![a-z\\d])[\\s,，、]*`, 'i').exec(value);
  if (first) return { minutes: minutesOf(first[1], first[2]), prompt: value.slice(first[0].length).trim() };
  const last = new RegExp(`[\\s,，]+(?:every\\s+|每隔?\\s*)(\\d+)?\\s*${UNIT}$`, 'i').exec(value);
  if (last) return { minutes: minutesOf(last[1] ?? 1, last[2]), prompt: value.slice(0, last.index).trim() };
  return { minutes: null, prompt: value };
}

export const intervalText = (t, n) => n === null ? t('workbenchLoop.self') : n % 60 ? t('workbenchLoop.every', { n }, n) : t('workbenchLoop.everyHours', { n: n / 60 }, n / 60);

/** Commands that open something in the app or end the conversation make no sense again and again. */
export const canLoop = prompt => resolveSlash(prompt).kind === 'message' && !/^\/(?:loop|goal|compact)\b/i.test(prompt);
export const wantsStop = text => /^(?:stop|off|cancel|end|停止|结束)$/i.test(text.trim());
