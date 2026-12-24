// The user's MCP servers of a running engine: their status, reconnecting, switching one off, and taking a new set
// without a restart. Servers that live in this process (preview, browser, sessions) are passed along and never shown.
import * as errors from "../errors";

export interface McpServerStatus {
  name: string;
  status: string;
  error: string | null;
  tools: { name: string; description: string | null; readOnly?: true; destructive?: true }[];
}
type Config = Record<string, any>;
type Servers = Record<string, Config>;
interface Query {
  mcpServerStatus(): Promise<any[]>;
  reconnectMcpServer(name: string): Promise<void>;
  toggleMcpServer(name: string, enabled: boolean): Promise<void>;
  setMcpServers(servers: Servers): Promise<{ errors?: Record<string, string> }>;
}
const inProcess = (config: Config) => config?.type === "sdk";
const POLL_MS = 400, POLLS = 60;

export class LiveMcp {
  /** Named in a setMcpServers call: from then on the engine drops them when a later call leaves them out. */
  private named = new Set<string>();
  private chain: Promise<unknown> = Promise.resolve();
  private last = "";
  private asking: Promise<void> | null = null;

  constructor(private query: Query, private servers: Servers, private opts: { exited(): boolean; emit(servers: McpServerStatus[]): void; log(line: string): void }) {}

  /** Servers that run as processes of the engine and end with it. */
  hasProcesses(): boolean {
    return Object.values(this.servers).some((c) => c && (c.type === "stdio" || (c.type === undefined && !!c.command)));
  }
  private names(): string[] {
    return Object.keys(this.servers).filter((name) => !inProcess(this.servers[name]));
  }
  private clean(text: unknown): string | null {
    if (typeof text !== "string" || !text) return null;
    let out = text;
    for (const config of Object.values(this.servers)) for (const v of Object.values({ ...config.env, ...config.headers })) if (typeof v === "string" && v.length >= 4) out = out.split(v).join("***");
    return errors.redactSecrets(out).slice(0, 300);
  }
  async status(): Promise<McpServerStatus[]> {
    const names = this.names();
    if (!names.length) return [];
    const all = await this.query.mcpServerStatus();
    return names.flatMap((name) => {
      const s = all.find((x) => x?.name === name);
      return s ? [{
        name,
        status: String(s.status),
        error: this.clean(s.error),
        tools: (Array.isArray(s.tools) ? s.tools : []).slice(0, 500).map((t: any) => ({
          name: String(t.name).slice(0, 200),
          description: typeof t.description === "string" ? t.description.slice(0, 300) : null,
          ...(t.annotations?.readOnly === true ? { readOnly: true as const } : t.annotations?.destructive === true ? { destructive: true as const } : {})
        }))
      }] : [];
    });
  }
  /** Tells the window when something changed; goes on asking while a server is still connecting. */
  report(): Promise<void> {
    if (!this.names().length && !this.last) return Promise.resolve();
    return this.asking ??= (async () => {
      try {
        for (let i = 0; i < POLLS && !this.opts.exited(); i++) {
          const servers = await this.status(), now = JSON.stringify(servers);
          if (this.opts.exited()) return;
          if (now !== this.last) this.last = now, this.opts.emit(servers);
          if (!servers.some((s) => s.status === "pending")) return;
          await new Promise((r) => setTimeout(r, POLL_MS));
        }
      } catch (err) {
        this.opts.log(`MCP status not available: ${this.clean(String((err as Error)?.message ?? err))}`);
      } finally {
        this.asking = null;
      }
    })();
  }
  /** One change at a time; a failed one does not hold up the next. */
  private serial<T>(run: () => Promise<T>): Promise<T> {
    const next = this.chain.then(run, run);
    this.chain = next.catch(() => {});
    return next;
  }
  private async control(name: string, run: () => Promise<unknown>): Promise<void> {
    if (!this.names().includes(name)) throw new (errors.WorkbenchError as any)("INVALID_COMMAND", "this session has no such MCP server", { hint: "mcp_server_not_found" });
    await this.serial(async () => {
      try {
        await run();
      } catch (err) {
        throw new (errors.WorkbenchError as any)("INVALID_COMMAND", "the MCP server did not connect", { hint: "mcp_connect_failed", detail: this.clean(String((err as Error)?.message ?? err)) });
      } finally {
        await this.asking;
        await this.report();
      }
    });
  }
  reconnect(name: string): Promise<void> {
    return this.control(name, () => this.query.reconnectMcpServer(name));
  }
  toggle(name: string, enabled: boolean): Promise<void> {
    return this.control(name, () => this.query.toggleMcpServer(name, enabled));
  }
  /**
   * Takes the servers of `next`; unchanged ones go on undisturbed. The engine replaces only what it was given this
   * way before, so a server from its start has to be named once before it can be left out.
   */
  sync(next: Servers): Promise<boolean> {
    return this.serial(async () => {
      const old = this.servers, ours = Object.fromEntries(Object.entries(old).filter(([, c]) => inProcess(c))), theirs = Object.fromEntries(Object.entries(next).filter(([name, c]) => !inProcess(c) && !ours[name]));
      const changed = Object.keys(theirs).filter((name) => JSON.stringify(theirs[name]) !== JSON.stringify(old[name])), gone = this.names().filter((name) => !theirs[name]), unnamed = gone.filter((name) => !this.named.has(name));
      if (!changed.length && !gone.length) return false;
      const pick = (source: Servers, names: Iterable<string>) => Object.fromEntries([...names].filter((n) => source[n]).map((n) => [n, source[n]]));
      if (unnamed.length) await this.query.setMcpServers({ ...ours, ...pick(old, [...this.named, ...unnamed]) });
      for (const name of [...changed, ...unnamed]) this.named.add(name);
      const set = pick(theirs, this.named), result = await this.query.setMcpServers({ ...ours, ...set });
      this.named = new Set(Object.keys(set));
      this.servers = { ...ours, ...theirs };
      for (const [name, error] of Object.entries(result?.errors ?? {})) this.opts.log(`MCP server ${name}: ${this.clean(error)}`);
      await this.asking;
      await this.report();
      return true;
    });
  }
}
