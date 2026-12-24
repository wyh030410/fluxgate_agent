// Settings > Desktop: a key combination that works in every program and brings up a new session. Off until the user
// turns it on. Only this one combination is ever registered or given back; Esc belongs to computer-use.ts.
export interface GlobalShortcutApi {
  register(accelerator: string, run: () => void): boolean;
  unregister(accelerator: string): void;
}
/** off: none is chosen. on: ours. taken: another program (or Windows) has it. */
export interface GlobalShortcutStatus { accelerator: string | null; state: "off" | "on" | "taken" }

const KEY = /^(?:[A-Z]|[0-9]|F(?:[1-9]|1[0-2])|Space)$/;
/** Same rule as in the settings contract: two of the modifier keys, so that nothing one types or copies with is taken away. */
export function isGlobalShortcut(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const parts = value.split("+"), key = parts.pop()!;
  return KEY.test(key) && parts.length >= 2 && parts.every((p, i) => ["Ctrl", "Alt", "Shift", "Cmd"].indexOf(p) > (i ? ["Ctrl", "Alt", "Shift", "Cmd"].indexOf(parts[i - 1]) : -1));
}

export function createGlobalShortcut(ctx: { api: GlobalShortcutApi; onPressed: () => void; log?: (line: string) => void }) {
  let wanted: string | null = null, held: string | null = null, paused = false;
  const release = () => {
    if (!held) return;
    try { ctx.api.unregister(held); } catch {}
    held = null;
  };
  const settle = () => {
    if (held && (paused || held !== wanted)) release();
    if (!wanted || paused || held) return;
    let ok = false;
    try {
      ok = ctx.api.register(wanted, () => { if (held && !paused) ctx.onPressed(); });
    } catch (err) {
      ctx.log?.(`shortcut: ${(err as Error)?.message ?? err}`);
    }
    if (ok) held = wanted;
  };
  const status = (): GlobalShortcutStatus => ({ accelerator: wanted, state: !wanted ? "off" : held || paused ? "on" : "taken" });
  return {
    /** The saved combination. Also called again later: one that was taken may be free by then. */
    apply(value: unknown): GlobalShortcutStatus {
      const next = isGlobalShortcut(value) ? value : null, before = status().state, changed = next !== wanted;
      wanted = next;
      settle();
      const now = status();
      if (changed || before !== now.state) ctx.log?.(`shortcut: ${now.state}`);
      return now;
    },
    /** While the user presses a new combination in the settings, the old one must not fire. */
    pause(value: boolean): GlobalShortcutStatus {
      paused = value;
      settle();
      return status();
    },
    status,
    dispose() {
      wanted = null;
      release();
    }
  };
}
