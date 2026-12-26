// A permission rule in plain words. The engine's notation says little to somebody who does not write rules, and "always
// allow" surprises when it remembered one exact command only.

export type RuleWords = {
  /** Key below workbenchApproval.what. */
  key: "exact" | "prefix" | "pattern" | "allCommands" | "domain" | "path" | "tool" | "mcpTool" | "mcpServer" | "other";
  text: string;
  tool: string;
  server: string;
};

const SHELLS = new Set(["Bash", "PowerShell"]);
const FILES = new Set(["Read", "Edit", "Write", "MultiEdit", "NotebookEdit", "Glob", "Grep"]);

export function ruleWords(rule: string): RuleWords {
  const match = /^([^()]+)(?:\(([\s\S]*)\))?$/.exec(rule.trim());
  if (!match) return { key: "other", text: rule.trim(), tool: "", server: "" };
  const tool = match[1]!.trim(), text = match[2]?.trim() ?? "", words = { text, tool, server: "" };
  if (tool.startsWith("mcp__")) {
    const [server = "", ...rest] = tool.slice(5).split("__"), name = rest.join("__");
    return name && name !== "*" ? { key: "mcpTool", text, tool: name, server } : { key: "mcpServer", text, tool: "", server };
  }
  if (SHELLS.has(tool)) {
    if (!text || text === "*" || text === ":*") return { ...words, key: "allCommands" };
    if (text.endsWith(":*")) return { ...words, key: "prefix", text: text.slice(0, -2) };
    return { ...words, key: text.includes("*") ? "pattern" : "exact" };
  }
  if (!text) return { ...words, key: "tool" };
  if (text.startsWith("domain:")) return { ...words, key: "domain", text: text.slice(7) };
  return { ...words, key: FILES.has(tool) ? "path" : "other" };
}
