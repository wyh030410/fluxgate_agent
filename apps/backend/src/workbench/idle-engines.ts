// Every session that was used has an engine process of its own (about 300 MB). An engine that has had nothing to do for a
// while ends; the next message starts it again and resumes the conversation, as after a restart of the app.
// It stays while the session is on screen or could still go on by itself.
export const IDLE_ENGINE_MS = 15 * 60_000;
/** An MCP server started for the session (a browser, say) may hold a state the user comes back to. */
export const IDLE_ENGINE_WITH_SERVERS_MS = 60 * 60_000;
const CHECK_EVERY_MS = 60_000;
/** Another waiting time (at least 10 s) from the environment: the hidden UI run cannot wait 15 minutes. Only affects memory use. */
export function idleEngineMsOf(env: Record<string, string | undefined>): number | undefined {
  const ms = Number(env.FLUXGATE_WORKBENCH_IDLE_ENGINE_MS);
  return ms > 0 ? Math.max(ms, 10_000) : undefined;
}

type Runner = { idleHold?(): string | null };
type Live = { id: string; accountId: string; seq: number; state: string; busy: boolean; runner: Runner | null; starting: unknown; closing: boolean; pending: Map<string, unknown>; queue: unknown[]; listeners: Set<unknown> };
type Service = { live: Map<string, Live>; closeRunner(live: Live): Promise<void> };

export class IdleEngines {
  #seen = new Map<string, { runner: Runner; seq: number; since: number }>();
  #timer: NodeJS.Timeout | null = null;
  constructor(private readonly opts: {
    service: () => Service;
    /** Something outside the service still needs the engine of this session. */
    inUse?: (accountId: string, sessionId: string) => boolean;
    idleMs?: number;
    now?: () => number;
    log?: (message: string) => void;
  }) {}
  start(everyMs = Math.min(CHECK_EVERY_MS, this.opts.idleMs ?? CHECK_EVERY_MS)): void {
    this.#timer ??= setInterval(() => void this.check(), everyMs).unref();
  }
  stop(): void {
    if (this.#timer) clearInterval(this.#timer);
    this.#timer = null;
  }
  #hold(live: Live): string | null {
    if (live.listeners.size > 0) return "on screen";
    if (live.busy || live.starting || live.closing || live.state !== "idle" && live.state !== "error") return "busy";
    if (live.pending.size > 0 || live.queue.length > 0) return "waiting";
    // An engine that cannot say what it still does (a remote one) is left alone.
    if (!live.runner?.idleHold) return "unknown";
    const own = live.runner.idleHold();
    if (own && own !== "servers") return own;
    return this.opts.inUse?.(live.accountId, live.id) ? "in use" : null;
  }
  /** Returns the ids of the sessions whose engine was ended. */
  async check(): Promise<string[]> {
    const now = (this.opts.now ?? Date.now)(), ended: string[] = [], service = this.opts.service();
    for (const live of service.live.values()) {
      if (!live.runner) {
        this.#seen.delete(live.id);
        continue;
      }
      const seen = this.#seen.get(live.id);
      if (this.#hold(live) || seen?.runner !== live.runner || seen.seq !== live.seq) {
        this.#seen.set(live.id, { runner: live.runner, seq: live.seq, since: now });
        continue;
      }
      const limit = this.opts.idleMs ?? (live.runner.idleHold?.() === "servers" ? IDLE_ENGINE_WITH_SERVERS_MS : IDLE_ENGINE_MS);
      if (now - seen.since < limit) continue;
      this.#seen.delete(live.id);
      ended.push(live.id);
      await service.closeRunner(live).catch((err) => this.opts.log?.(`ending an idle engine failed: ${String(err?.message ?? err)}`));
    }
    if (ended.length > 0) this.opts.log?.(`${ended.length} idle engine(s) ended`);
    return ended;
  }
}
