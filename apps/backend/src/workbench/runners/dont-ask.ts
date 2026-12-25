// "Don't ask" is a promise about the whole session: only what was allowed beforehand runs. The engine lets an agent's file
// choose a mode of its own (`permissionMode: acceptEdits`), which would let its calls through without anybody asked.
import { mcpRuleCovers } from "../always-rules";
import { parsePermissionRule } from "../contracts/permissions";
import { FILE_READ_TOOLS, FILE_WRITE_TOOLS, SHELL_TOOL_NAMES } from "../guards";

/** What no mode asks about: reading, the agent's own lists, and its way back to who started it. */
const NEVER_ASKED = ["Agent", "Task", "TaskCreate", "TaskGet", "TaskList", "TaskUpdate", "TaskOutput", "TaskStop", "TodoWrite", "ToolSearch", "SubagentHandback", "StructuredOutput"];
/** One plain command: a rule for its beginning says nothing about what is chained to it. */
const ONE_COMMAND = /^[^;&|<>`$(){}\r\n]*$/;

/** Rules that need the engine to read them (paths, domains) do not count: then the call is refused. */
function covers(rule: string, tool: string, input: any): boolean {
  if (tool.startsWith("mcp__")) return mcpRuleCovers(rule, tool);
  const parsed = parsePermissionRule(rule), content = parsed?.ruleContent ?? null;
  if (!parsed || parsed.toolName !== tool && !(parsed.toolName === "Edit" && FILE_WRITE_TOOLS.has(tool))) return false;
  if (content === null || content === "*") return true;
  const command = SHELL_TOOL_NAMES.has(tool) && typeof input?.command === "string" ? input.command.trim() : null;
  if (command === null) return false;
  const start = /^(.+?)(?::\*| \*)$/s.exec(content)?.[1];
  return start === undefined ? command === content : ONE_COMMAND.test(command) && (command === start || command.startsWith(`${start} `));
}

/** A call in a "Don't ask" session whose own mode (`mode`, as the engine reports it) could let it through although nothing allowed it. */
export function beyondDontAsk(mode: unknown, tool: string, input: unknown, allowed: string[]): boolean {
  if (typeof mode !== "string" || !mode || mode === "dontAsk" || mode === "default") return false;
  const lifted = mode === "acceptEdits" ? FILE_WRITE_TOOLS.has(tool) || SHELL_TOOL_NAMES.has(tool) : !FILE_READ_TOOLS.has(tool) && !NEVER_ASKED.includes(tool);
  return lifted && !allowed.some((rule) => covers(rule, tool, input));
}
