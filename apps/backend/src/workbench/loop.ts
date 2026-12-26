// /loop: the same prompt again and again in an open session, every so many minutes or when Claude says it is worth it.
// The app runs it, not the engine (whose own timer tools stay off, runners/local-claude.ts): a loop lives in memory only,
// sends its prompt like the user does, under the same permission mode and approvals, and never while the session is busy.
// Every round costs usage, so a loop ends rather than going on: with the app, the session, a stopped round, an error that
// comes back, a change of the conversation, after a day, and when Claude does not ask for another round.
import { errorInfo } from "./contracts/errors";
import { WorkbenchError } from "./errors";

export const LOOP_MIN_MINUTES = 1, LOOP_MAX_MINUTES = 24 * 60;
const MINUTE = 60_000, MAX_AGE_MS = 24 * 60 * MINUTE, RETRY_BUSY_MS = 5000, MAX_WAIT_MS = 30_000, MAX_FAILURES = 3;
/** The user ended it, or the session with it. */
const QUIET = new Set(["stopped", "session_closed"]);
/** Self-paced: what Claude may choose, in seconds. */
export const LOOP_PACE_MIN_S = 60, LOOP_PACE_MAX_S = 3600;
/** Trying again does not help against these: the user has to do something first. */
const NEEDS_USER = new Set(["auth", "billing"]);

type View = { prompt: string; everyMinutes: number | null; rounds: number; nextAt: string | null; note: string | null };
type Loop = {
  accountId: string; sessionId: string; prompt: string; everyMinutes: number | null; startedAt: number; rounds: number; nextAt: number | null; note: string | null;
  running: boolean; roundAt: number; failures: number; pace: { delayMs: number } | "stop" | null; timer: ReturnType<typeof setTimeout> | null;
};
type Live = { id: string; accountId: string; busy: boolean; starting: unknown; closing: boolean; state: string; queue: unknown[]; record: { runnerKind: string; agent?: string | null } };
type Service = {
  liveFor(accountId: string, sessionId: string): Live;
  assertNotArchived(live: Live): void;
  isBusyState(state: string): boolean;
  emit(live: Live, kind: string, payload: unknown): unknown;
  sendMessage(...args: unknown[]): Promise<unknown>;
  store: { lastEvent(accountId: string, sessionId: string, kinds: string[]): { payload: any } | null };
  logger: { warn(...args: unknown[]): void };
};

export const LOOP_PACE_TOOL = "set_loop_pace";
const paceNote = (tool: string) => `[/loop] This prompt repeats in this session until it is done. Before you end this turn, call the tool ${tool}: with delay_seconds (${LOOP_PACE_MIN_S} to ${LOOP_PACE_MAX_S}) for when it should run again, or with stop when there is nothing left to do. Every round costs the user usage, so wait as long as makes sense. Without the call the loop ends. If the tool is not loaded, find it with ToolSearch first.`;

export class SessionLoops {
  private readonly loops = new Map<string, Loop>();
  private readonly svc: Service;
  private readonly opts: { toolName: string; minuteMs?: number; retryMs?: number };
  constructor(svc: Service, opts: { toolName: string; minuteMs?: number; retryMs?: number }) { this.svc = svc, this.opts = opts; }
  private get minute() { return this.opts.minuteMs ?? MINUTE; }

  count(accountId: string) { return [...this.loops.values()].filter((l) => l.accountId === accountId).length; }
  private view(loop: Loop): View {
    return { prompt: loop.prompt, everyMinutes: loop.everyMinutes, rounds: loop.rounds, nextAt: loop.nextAt === null ? null : new Date(loop.nextAt).toISOString(), note: loop.note };
  }
  private publish(loop: Loop, reason: string) { this.tell(loop, this.view(loop), reason); }
  private tell(loop: { accountId: string; sessionId: string }, view: View | null, reason: string) {
    try { this.svc.emit(this.svc.liveFor(loop.accountId, loop.sessionId), "loop.updated", { loop: view, reason }); } catch (err) { this.svc.logger.warn("[workbench] loop state not shown", (err as Error)?.message); }
  }

  /** Why it ended, as a line of the conversation. */
  private say(loop: { accountId: string; sessionId: string }, reason: string) {
    try { this.svc.emit(this.svc.liveFor(loop.accountId, loop.sessionId), "notification", { level: reason === "failed" ? "warning" : "info", key: `loop_${reason}`, text: `The loop ended (${reason}).`, source: "host" }); } catch { /* the session is gone */ }
  }

  /** One loop per session: a new one replaces the old one. The first round starts at once, or when the running turn is over. */
  start(accountId: string, sessionId: string, prompt: string, everyMinutes: number | null) {
    const live = this.svc.liveFor(accountId, sessionId);
    this.svc.assertNotArchived(live);
    if (live.closing) throw new WorkbenchError("SESSION_BUSY", "session is reserved");
    // Only an engine on this computer has the tool Claude answers with.
    if (everyMinutes === null && (live.record.runnerKind !== "local-claude" || this.lacksPace(live, this.svc.store.lastEvent(accountId, sessionId, ["engine.ready"])?.payload))) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "a loop here needs an interval", { hint: "loop_needs_interval" });
    this.drop(sessionId);
    const loop: Loop = { accountId, sessionId, prompt, everyMinutes, startedAt: Date.now(), rounds: 0, nextAt: Date.now(), note: null, running: false, roundAt: 0, failures: 0, pace: null, timer: null };
    this.loops.set(sessionId, loop), this.publish(loop, "started"), this.arm(loop, 0);
    return {};
  }
  /** The tool list of the subagent that runs the session leaves the tool out: Claude could never ask for another round. */
  private lacksPace(live: Live, ready: any) {
    const server = /^mcp__(.+?)__/.exec(this.opts.toolName)?.[1];
    return !!live.record.agent && !!ready?.mcpServers.some((s: any) => s.name === server && s.status === "connected") && !ready.tools.includes(this.opts.toolName);
  }
  stop(sessionId: string, reason = "stopped") {
    const loop = this.drop(sessionId);
    if (loop) this.tell(loop, null, reason), QUIET.has(reason) || this.say(loop, reason);
    return !!loop;
  }
  private drop(sessionId: string) {
    const loop = this.loops.get(sessionId);
    if (!loop) return null;
    if (loop.timer) clearTimeout(loop.timer);
    this.loops.delete(sessionId);
    return loop;
  }
  /** The app ends or the user signs out: nothing goes on by itself. */
  stopAll(match: (loop: { accountId: string; sessionId: string }) => boolean = () => true, reason = "closed") {
    for (const loop of [...this.loops.values()]) if (match(loop)) this.stop(loop.sessionId, reason);
  }
  /** A loop that was open when the app ended without a word is over. */
  recover(live: Live) {
    if (!this.loops.has(live.id) && this.svc.store.lastEvent(live.accountId, live.id, ["loop.updated"])?.payload.loop) this.tell({ accountId: live.accountId, sessionId: live.id }, null, "closed"), this.say({ accountId: live.accountId, sessionId: live.id }, "closed");
  }

  private arm(loop: Loop, ms: number) {
    if (loop.timer) clearTimeout(loop.timer);
    // Short steps: after the computer slept the time that is left is counted anew.
    loop.timer = setTimeout(() => void this.due(loop), Math.min(ms, MAX_WAIT_MS));
    loop.timer.unref?.();
  }
  private async due(loop: Loop) {
    if (this.loops.get(loop.sessionId) !== loop || loop.running || loop.nextAt === null) return;
    if (Date.now() - loop.startedAt > MAX_AGE_MS / MINUTE * this.minute) return void this.stop(loop.sessionId, "expired");
    const left = loop.nextAt - Date.now();
    if (left > 0) return this.arm(loop, left);
    let live: Live;
    try { live = this.svc.liveFor(loop.accountId, loop.sessionId); } catch { return void this.drop(loop.sessionId); }
    if (live.state === "archived") return void this.stop(loop.sessionId, "session_closed");
    // What the user does goes first: a running turn, an open question, waiting messages.
    if (live.busy || live.starting || live.closing || live.queue.length || this.svc.isBusyState(live.state)) return this.arm(loop, this.opts.retryMs ?? RETRY_BUSY_MS);
    Object.assign(loop, { running: true, roundAt: Date.now(), rounds: loop.rounds + 1, nextAt: null, pace: null });
    this.publish(loop, "round");
    try {
      await this.svc.sendMessage(loop.accountId, loop.sessionId, loop.prompt, [], [], { clientId: null, kind: "system" }, null, null, {}, "reject", undefined, loop.everyMinutes === null ? paceNote(this.opts.toolName) : null);
    } catch (err) {
      this.svc.logger.warn("[workbench] a loop round did not start", (err as { code?: string })?.code ?? (err as Error)?.name);
      this.ended(loop, "error", (err as { code?: string })?.code ?? null);
    }
  }
  private ended(loop: Loop, stopReason: string, errorCode: string | null) {
    if (this.loops.get(loop.sessionId) !== loop || !loop.running) return;
    loop.running = false;
    if (stopReason === "interrupted") return void this.stop(loop.sessionId, "interrupted");
    if (stopReason === "error") {
      loop.failures++;
      if (loop.failures >= MAX_FAILURES || errorCode && NEEDS_USER.has(errorInfo(errorCode)?.category ?? "")) return void this.stop(loop.sessionId, "failed");
      // The next try is no sooner than usual.
      loop.nextAt = Math.max(loop.roundAt + (loop.everyMinutes ?? 5) * this.minute, Date.now() + this.minute);
    } else {
      loop.failures = 0;
      if (loop.everyMinutes === null) {
        if (loop.pace === "stop") return void this.stop(loop.sessionId, "finished");
        if (!loop.pace) return void this.stop(loop.sessionId, "no_pace");
        loop.nextAt = Date.now() + loop.pace.delayMs;
      } else loop.nextAt = Math.max(loop.roundAt + loop.everyMinutes * this.minute, Date.now() + LOOP_MIN_MINUTES * this.minute);
    }
    this.publish(loop, "waiting"), this.arm(loop, loop.nextAt - Date.now());
  }

  /** What happens in the sessions. */
  observe(event: { sessionId: string; kind: string; payload: any }) {
    const loop = this.loops.get(event.sessionId);
    if (!loop) return;
    if (event.kind === "turn.completed") this.ended(loop, event.payload.stopReason, event.payload.errorCode ?? null);
    // The first engine of the session tells its tools only now.
    else if (event.kind === "engine.ready") { if (loop.everyMinutes === null && this.lacksPace(this.svc.liveFor(loop.accountId, loop.sessionId), event.payload)) this.stop(loop.sessionId, "needs_interval"); }
    // Another conversation is not what the loop was started in.
    else if (event.kind === "conversation.reset") this.stop(loop.sessionId, "reset");
  }
  /** Claude's own answer to "when again?" (a tool of the session, only while a round of a self-paced loop runs). */
  pace(accountId: string, sessionId: string, answer: { delay_seconds?: number; stop?: boolean; reason?: string }) {
    const loop = this.loops.get(sessionId);
    if (!loop || loop.accountId !== accountId || loop.everyMinutes !== null || !loop.running) throw new Error("no loop without an interval is running in this session");
    loop.note = answer.reason?.trim().slice(0, 300) || null;
    if (answer.stop) return loop.pace = "stop", { loop: "ends with this turn" };
    if (!answer.delay_seconds) throw new Error("give delay_seconds or stop");
    const seconds = Math.min(LOOP_PACE_MAX_S, Math.max(LOOP_PACE_MIN_S, Math.round(answer.delay_seconds)));
    loop.pace = { delayMs: seconds / 60 * this.minute };
    return { next_round_in_seconds: seconds };
  }
}
