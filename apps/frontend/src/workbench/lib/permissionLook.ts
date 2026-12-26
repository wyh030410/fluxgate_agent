// Which pixel object and which headline a request gets, from the name of its tool.

export type PermissionKind = "command" | "edit" | "read" | "search" | "web" | "site" | "computer" | "tool" | "preview";
type Request = { toolName?: string | null; risk?: string | null };

const KINDS: Record<string, [PermissionKind, string | null]> = {
  Bash: ["command", null],
  PowerShell: ["command", null],
  Edit: ["edit", "edit"],
  MultiEdit: ["edit", "edit"],
  NotebookEdit: ["edit", "edit"],
  Write: ["edit", "write"],
  Read: ["read", "read"],
  Glob: ["search", "find"],
  Grep: ["search", "find"],
  WebFetch: ["web", "web"],
  WebSearch: ["search", "webSearch"]
};

export function permissionKind(request: Request): PermissionKind {
  const name = request.toolName ?? "";
  if (/(^|__)preview_start$/.test(name)) return "preview";
  if (/^mcp__fluxgate[-_](preview|browser)__/.test(name)) return "site";
  if (/^mcp__fluxgate[-_]computer__/.test(name)) return "computer";
  return KINDS[name]?.[0] ?? "tool";
}

/** Key below workbenchApproval.ask; null when the general headline has to do. */
export function permissionHeadline(request: Request): string | null {
  return KINDS[request.toolName ?? ""]?.[1] ?? null;
}

/** The name of a tool without the server in front of it. */
export function shortToolName(name: string): string {
  return name.startsWith("mcp__") ? name.split("__").slice(2).join("__") || name : name;
}

/** What a tool is called with, without the parts the card already shows. */
export function requestArguments(input: unknown, shown: readonly (string | null | undefined)[]): { name: string; value: string }[] {
  if (!input || typeof input !== "object" || Array.isArray(input)) return [];
  return Object.entries(input).flatMap(([name, value]) => {
    if (value === null || value === undefined || value === "" || typeof value === "string" && shown.includes(value.trim())) return [];
    return [{ name, value: typeof value === "string" ? value : JSON.stringify(value, null, 2) }];
  });
}

/** Only commands and file tools are examined, so nothing is said about the others. */
export function riskMark(request: Request): "normal" | "outside" | "dangerous" | null {
  if (request.risk === "dangerous") return "dangerous";
  if (request.risk === "outside_workspace") return "outside";
  return request.risk === "normal" && ["command", "edit", "read"].includes(KINDS[request.toolName ?? ""]?.[0] ?? "") ? "normal" : null;
}
