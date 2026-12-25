// The user's scheduled tasks as tools of a session ("run this every morning", "pause the nightly check").
// Looking is allowed; every change is asked about like any other tool call.
import { z } from "zod";
import { SCHEDULE_KINDS } from "../contracts/scheduler";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { LOOP_PACE_TOOL } from "../loop";
import { DONT_ASK } from "../contracts/mode-order";

export const SCHED_MCP_SERVER = "fluxgate_schedules";
export const SCHED_AUTO_ALLOWED_TOOLS = [`mcp__${SCHED_MCP_SERVER}__list_scheduled_tasks`, `mcp__${SCHED_MCP_SERVER}__${LOOP_PACE_TOOL}`];

const id = z.string().uuid().describe("Task id from list_scheduled_tasks.");
const fields = {
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional().describe("One line for the user: what this task is for."),
  prompt: z.string().min(1).max(32_000).describe("What the new session is asked each time. It starts without this conversation, so it must stand alone."),
  kind: z.enum(SCHEDULE_KINDS),
  schedule: z.string().max(200).optional().describe('once: "YYYY-MM-DDTHH:MM"; hourly: "M"; daily: "M H"; weekly: "M H DOW" (0 = Sunday); cron: five fields, weekdays at 9 are "0 9 * * 1-5"; manual: leave out.'),
  timezone: z.string().max(100).optional().describe("IANA name. Default: the time zone of this computer."),
  // Runs are unattended: a mode without questions can only be chosen by the user in the form.
  permission_mode: z.enum(["default", "acceptEdits", "plan"]).optional().describe("Default: default (the run waits when it needs an approval)."),
  model: z.string().max(128).optional(),
  effort: z.enum(EFFORT_LEVELS).optional(),
  worktree: z.boolean().optional().describe("Run in a separate git worktree. Default false.")
};
const view = (s: any) => ({
  id: s.id, name: s.name, ...(s.description ? { description: s.description } : {}), prompt: s.task, kind: s.kind,
  ...(["once", "manual"].includes(s.kind) ? {} : { cron: s.cronExpr }), timezone: s.timezone, status: s.status, next_run: s.nextRunAt, last_run: s.lastRunAt,
  permission_mode: s.permissionMode, model: s.model, effort: s.effort, worktree: s.worktree
});
const input = (a: any) => Object.fromEntries(Object.entries({
  name: a.name, description: a.description, task: a.prompt, kind: a.kind, scheduleSpec: a.kind === "manual" ? "manual" : a.schedule,
  timezone: a.timezone, permissionMode: a.permission_mode, model: a.model, effort: a.effort, worktree: a.worktree
}).filter(([, v]) => v !== undefined));

/** Runs of a task have a mode of their own: from a "Don't ask" session Claude makes, changes and runs only tasks in that mode. */
const stays = (c: any, a: any) => c.permissionMode?.() === DONT_ASK ? { ...a, permission_mode: DONT_ASK } : a;
function mayStart(s: any, c: any, taskId: any) {
  const task = c.permissionMode?.() === DONT_ASK ? s.getSchedule(c.accountId, taskId) : null;
  if (task && task.permissionMode !== DONT_ASK) throw new Error("This session does not ask for permission, and this task runs in another mode: only the user can change, resume or run it.");
}

export const SCHED_TOOLS = [
  { name: "list_scheduled_tasks", readOnly: true, shape: {}, description: "List the user's scheduled tasks in this app: when they run, what they ask, whether they are paused.",
    run: (s: any, c: any) => s.listSchedules(c.accountId).map(view) },
  { name: "create_scheduled_task", shape: fields, description: "Create a scheduled task: at the given times this app starts a new session in the folder of this session and sends it the prompt. Runs only happen while the app is open. Use it when the user asks for something recurring or at a later time.",
    run: async (s: any, c: any, a: any) => {
      if (a.kind !== "manual" && !a.schedule) throw new Error("schedule is required for this kind");
      return view(await s.create(c.accountId, { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, ...input(stays(c, a)), projectId: c.projectId() }));
    } },
  { name: "update_scheduled_task", shape: { id, ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.optional()])) }, description: "Change a scheduled task. Only the given fields change; kind and schedule go together.",
    run: async (s: any, c: any, { id: taskId, ...a }: any) => (mayStart(s, c, taskId), view(await s.update(c.accountId, taskId, input(stays(c, a))))) },
  { name: "pause_scheduled_task", shape: { id, paused: z.boolean().describe("true: no more runs until it is resumed; false: resume.") }, description: "Pause or resume a scheduled task.",
    run: async (s: any, c: any, a: any) => (a.paused || mayStart(s, c, a.id), view(await (a.paused ? s.pause(c.accountId, a.id) : s.resume(c.accountId, a.id)))) },
  { name: "run_scheduled_task", shape: { id }, description: "Run a scheduled task now, in its own new session.",
    run: async (s: any, c: any, a: any) => { mayStart(s, c, a.id); const r = await s.runNow(c.accountId, a.id); return { status: r.status, session_id: r.sessionId, note: r.note }; } },
  // Not a schedule: it answers the /loop of this session (workbench/loop.ts) and does nothing when none is running.
  { name: LOOP_PACE_TOOL, readOnly: true, shape: { delay_seconds: z.number().optional().describe("Seconds until the prompt runs again, 60 to 3600."), stop: z.boolean().optional().describe("true: nothing is left to do, end the loop."), reason: z.string().max(300).optional().describe("One line for the user: why then, or why it ends.") },
    description: "Only while a /loop without an interval runs in this session: say when its prompt runs again, or end it.",
    run: (_s: any, c: any, a: any) => c.loopPace(a) }
];

export async function callSchedTool(scheduler: any, caller: any, name: any, args: any) {
  const text = (value: any, isError = false) => ({ content: [{ type: "text", text: value }], ...(isError ? { isError } : {}) });
  const def = SCHED_TOOLS.find((t) => t.name === name);
  if (!def) return text(`unknown tool ${name}`, true);
  const parsed = z.object(def.shape).safeParse(args ?? {});
  if (!parsed.success) return text(`invalid input: ${parsed.error.issues.map((i) => `${i.path.join(".") || "$"} ${i.message}`).join("; ")}`, true);
  try {
    return text(JSON.stringify(await def.run(scheduler, caller, parsed.data)));
  } catch (err: any) {
    return text(String(err?.message ?? err).slice(0, 500), true);
  }
}
export function createSchedulerMcpServer(sdk: any, scheduler: any, caller: any) {
  return sdk.createSdkMcpServer({
    name: SCHED_MCP_SERVER, version: "1.0.0", alwaysLoad: false,
    tools: SCHED_TOOLS.map((def) => sdk.tool(def.name, def.description, def.shape, (args: any) => callSchedTool(scheduler, caller, def.name, args), { annotations: { readOnlyHint: !!def.readOnly, destructiveHint: false, openWorldHint: false } }))
  });
}
