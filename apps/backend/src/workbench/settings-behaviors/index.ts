// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SettingsBehaviors } from "./core";

function createSettingsBehaviors(opts) {
  return new SettingsBehaviors(opts);
}
let BEHAVIOR_COSTS;

















    BEHAVIOR_COSTS = {
      "sessionStatus.enabled": { requests: "none", note: "Local rules only; one `git status` in the session folder at the end of a turn." },
      "sessionStatus.modelAssist": { requests: "none", note: "No effect: every model request is made by Claude Code, so the local rules decide alone." },
      "workflows.dynamic": { requests: "none", note: "Off removes the subagent / workflow tools at the next engine start (fewer tool tokens, no parallel agents)." },
      "summaries.enabled": { requests: "none", note: "Prompt entry of about 140 tokens (cached) + roughly 30-120 output tokens per turn; off = no entry and no parsing." },
      "unrelatedTask.mode": { requests: "none", note: '"ask" and "new session" each add a prompt entry of about 200 tokens (cached); "here" adds nothing. A new session starts only when you click the task card; it costs what its task costs.' },
      outputStyle: { requests: "none", note: "Claude Code style text in the cached prompt: Explanatory about +1,200 characters, Learning about +5,000, custom = the text plus about 200 characters of framing; may lengthen replies." },
      "autoArchive.afterDays": { requests: "none", note: "Hourly local check." },
      "keepAwake.enabled": { requests: "none", note: "Electron powerSaveBlocker only while a session runs." },
      "keepAwake.schedules": { requests: "none", note: "Electron powerSaveBlocker while a schedule is active." },
      "wellbeing.breakReminderMinutes": { requests: "none", note: "Computed on this machine, nothing is sent." },
      "wellbeing.lateNightReminder": { requests: "none", note: "Computed on this machine, nothing is sent." }
    };

export { BEHAVIOR_COSTS, createSettingsBehaviors };
