// The one place that says which deny and ask rules an engine works under. Every engine of the workbench (main session,
// restart, side question, deep review, scheduled run, WSL, SSH) starts through `guard`, so none can start without them,
// and `apply` brings a change to those that run. The rules of the project folder itself are read where the engine starts
// (folder-setup), next to these: they need no trust, because they only restrict.
import { WorkbenchError } from "../errors";

export type Rules = { askRules: string[]; denyRules: string[] };
/** Where rules come from: what the user added in Settings, what an import brought. A source that cannot be read throws. */
export type RuleSource = (accountId: string, projectId: string | null) => Rules;
type Session = { close(): Promise<unknown>; setRestrictiveRules?(rules: { ask: string[]; deny: string[] }): Promise<unknown> };
type Spec = { accountId: string; sessionId: string; projectId?: string | null; [key: string]: unknown };
type Runner = { kind: string; capabilities(): unknown; start(spec: any): Promise<any> };
type Running = { accountId: string; projectId: string | null; session: Session };

const same = (a: Rules, b: Rules) => JSON.stringify([a.askRules, a.denyRules]) === JSON.stringify([b.askRules, b.denyRules]);

export class EngineRestrictions {
  private readonly sources: RuleSource[];
  private readonly running = new Map<string, Running>();
  constructor(sources: RuleSource[]) { this.sources = sources; }

  rulesFor(accountId: string, projectId: string | null): Rules {
    const all = this.sources.map((source) => source(accountId, projectId));
    return { askRules: [...new Set(all.flatMap((r) => r.askRules))], denyRules: [...new Set(all.flatMap((r) => r.denyRules))] };
  }

  /** The runner, with the rules of `spec.projectId` (null: a session without a project) in every start. */
  guard(runner: Runner): Runner {
    return {
      kind: runner.kind,
      capabilities: () => runner.capabilities(),
      start: async (full: Spec) => {
        const { projectId, ...spec } = full, { accountId, sessionId } = spec;
        if (projectId === undefined) throw new WorkbenchError("INTERNAL", "engine start without the project its rules belong to");
        const given = this.rulesFor(accountId, projectId), session: Session = await runner.start({ ...spec, ...given });
        const entry: Running = { accountId, projectId, session }, close = session.close;
        session.close = () => {
          if (this.running.get(sessionId) === entry) this.running.delete(sessionId);
          return close.call(session);
        };
        this.running.set(sessionId, entry);
        // A rule that was added while the engine started.
        if (!same(given, this.rulesFor(accountId, projectId)) && !(await this.push(entry))) throw new WorkbenchError("SESSION_BUSY", "a rule changed while the engine started; send the message again");
        return session;
      }
    };
  }

  /** The rules changed: engines that run get them now, except those the caller takes care of. */
  async apply(accountId: string, except: (sessionId: string) => boolean = () => false) {
    await Promise.all([...this.running].filter(([id, e]) => e.accountId === accountId && !except(id)).map(([, e]) => this.push(e)));
  }

  /** An engine that cannot take the rules does not go on without them. */
  private async push({ accountId, projectId, session }: Running) {
    try {
      if (!session.setRestrictiveRules) throw new Error("no live rules");
      const { askRules, denyRules } = this.rulesFor(accountId, projectId);
      await session.setRestrictiveRules({ ask: askRules, deny: denyRules });
      return true;
    } catch {
      await session.close().catch(() => {});
      return false;
    }
  }
}
