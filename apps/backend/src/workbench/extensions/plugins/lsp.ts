// Language servers of plugins. The engine starts them itself from `.lsp.json` of the folder it loads the plugin from, so
// that file holds exactly the servers the user turned on, and nothing else.
import fs from "node:fs";
import path from "node:path";
// @ts-ignore: a module without types
import { MCP_ENGINE_ENV_SCRUB } from "../mcp/engine-config";
import { fillOptions, type LspServer } from "./extras";

/** What the engine's own process carries and a server must not see. */
// @ts-ignore: a module without types
const SCRUB: Record<string, string> = { ...MCP_ENGINE_ENV_SCRUB, CLAUDE_CODE_MESSAGING_TOKEN: "", CLAUDE_CODE_MESSAGING_SOCKET: "" };

/** Writes the servers in `enabled`; one that needs an option without a value is left out until it has one. */
export function writeLspConfig(engineDir: string, filesDir: string, servers: LspServer[], enabled: string[], options: Record<string, unknown>) {
  const file = path.join(engineDir, ".lsp.json"), out: Record<string, unknown> = {};
  const fill = (v: unknown): unknown => {
    if (typeof v === "string") {
      const text = fillOptions(v.replaceAll("${CLAUDE_PLUGIN_ROOT}", filesDir), options);
      if (text === null || text.includes("${")) throw new Error("open value");
      return text;
    }
    return Array.isArray(v) ? v.map(fill) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v;
  };
  for (const s of servers) {
    if (s.problem || !enabled.includes(s.id)) continue;
    try {
      const config = fill(s.config) as Record<string, unknown>;
      out[s.name] = { ...config, env: { ...config.env as object ?? {}, ...SCRUB } };
    } catch { /* Not until the option is there. */ }
  }
  if (!Object.keys(out).length) return fs.rmSync(file, { force: true });
  const next = `${file}.tmp`;
  fs.writeFileSync(next, JSON.stringify(out, null, 2));
  fs.renameSync(next, file);
}

/** Is there a program the engine could start for this command? */
export function programFound(command: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const win = process.platform === "win32", exts = win && !path.extname(command) ? (env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD").split(";") : [""], is = (f: string) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
  const any = (base: string) => exts.some((e) => is(base + e));
  if (/[\\/]/.test(command)) return any(command);
  const dirs = (env.PATH ?? env.Path ?? "").split(path.delimiter).filter(Boolean);
  return dirs.some((d) => any(path.join(d, command)));
}
