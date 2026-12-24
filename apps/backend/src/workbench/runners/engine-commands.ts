/** The slash commands the engine reports (SDK `SlashCommand`), as sent to the window in `engine.commands`. */
export interface EngineCommand {
  name: string;
  description: string;
  argumentHint: string;
  aliases: string[];
  builtin: boolean;
}

export const ENGINE_COMMANDS_MAX = 500;
const DESCRIPTION_MAX = 400;
const NAME_MAX = 200;

const line = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Clean copy of the engine's list: single-line texts of bounded length, no duplicate names. */
export function engineCommands(list: unknown): EngineCommand[] {
  if (!Array.isArray(list)) return [];
  const out = new Map<string, EngineCommand>();
  for (const item of list) {
    // A prompt of an MCP server is listed as "server:prompt (MCP)"; the name the engine takes everywhere has no space.
    const name = line(item?.name, NAME_MAX).replace(/^\//, "").replace(/^([^\s:]+):(\S+) \(MCP\)$/, (_m, server, prompt) => `mcp__${server.replace(/[^A-Za-z0-9_-]/g, "_")}__${prompt}`);
    if (!name || /\s/.test(name) || out.has(name)) continue;
    out.set(name, {
      name,
      description: line(item.description, DESCRIPTION_MAX),
      argumentHint: line(item.argumentHint, NAME_MAX),
      aliases: Array.isArray(item.aliases) ? item.aliases.map((a: unknown) => line(a, NAME_MAX)).filter(Boolean).slice(0, 20) : [],
      builtin: item.builtin === true
    });
    if (out.size >= ENGINE_COMMANDS_MAX) break;
  }
  return [...out.values()];
}
