// Looks once a day for new versions in the marketplaces the user added. The first look waits until the app has started;
// a marketplace that cannot be reached is tried again an hour later. What to do with the answer is decided in marketplace.ts.
import type { PluginMarketplaces } from "./marketplace";

const HOUR = 3_600_000, FIRST = 180_000, DAY = 24 * HOUR;
export interface UpdateCheckOptions {
  marketplaces: () => PluginMarketplaces; accountId: () => string | null;
  /** Running engines take over the new version of a plugin. */
  changed: (accountId: string, change: { retiredDir: string; removeDir: (dir: string) => void }) => Promise<unknown> | void;
  removeDir: (dir: string) => void; log?: (message: string, fields?: unknown) => void;
  /** Tests: the first look after this time, and every look is due. */
  everyMs?: number;
}
/** For the UI scenarios: a shorter time, never below a second. */
export const updateCheckEvery = (env = process.env) => Number(env.FLUXGATE_PLUGIN_CHECK_MS) >= 1000 ? Number(env.FLUXGATE_PLUGIN_CHECK_MS) : undefined;

export function startUpdateChecks(opts: UpdateCheckOptions): () => void {
  let stopped = false, timer: NodeJS.Timeout;
  const run = async () => {
    try {
      const accountId = opts.accountId();
      if (accountId) for (const id of opts.marketplaces().due(accountId, opts.everyMs ? 0 : DAY)) {
        if (stopped) return;
        try {
          for (const { retiredDir } of await opts.marketplaces().look(accountId, id)) await opts.changed(accountId, { retiredDir, removeDir: opts.removeDir });
        } catch (err) {
          opts.log?.("marketplace not checked", { marketplaceId: id, error: String((err as Error)?.message ?? err).slice(0, 200) });
        }
      }
    } catch (err) {
      opts.log?.("update check failed", { error: String((err as Error)?.message ?? err).slice(0, 200) });
    } finally {
      if (!stopped) { timer = setTimeout(run, opts.everyMs ?? HOUR); timer.unref?.(); }
    }
  };
  timer = setTimeout(run, opts.everyMs ?? FIRST);
  timer.unref?.();
  return () => { stopped = true; clearTimeout(timer); };
}
