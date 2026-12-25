// Component paths a manifest names itself (plugin.json or the marketplace entry). As in Claude Code: `commands`, `agents` and
// `outputStyles` replace the default folder, `skills` adds to it. Names follow the engine: a file is its base name, a folder's files too.
import fs from "node:fs";
import path from "node:path";
import { parseItem } from "../../folder-setup/scan";
import { addUnknown, collectCommands, isDir, isFile3, isValidComponentName, markdownProblem, readText, relPosix, resolveInside } from "./installer";

type Kind = "commands" | "agents" | "skills" | "outputStyles";
interface Item { name: string; description?: string; path: string | null; problem?: string }
interface Context { root: string; components: Record<string, Item[] | undefined> }
const MAX = 500;

function push(ctx: Context, kind: Kind, name: string, full: string) {
  const rel = relPosix(ctx.root, full), list = ctx.components[kind] ??= [];
  if (list.some((i) => i.path === rel)) return;
  if (!isValidComponentName(name)) return addUnknown(ctx, rel, "invalid_name");
  if (list.some((i) => i.name === name)) return addUnknown(ctx, rel, "duplicate_name");
  if (list.length >= MAX) return;
  const md = markdownProblem(full) as { description?: string; problem?: string };
  list.push({ name, ...md.description ? { description: md.description } : {}, path: md.problem ? null : rel, ...md.problem ? { problem: md.problem } : {} });
}
function skillName(dir: string, root: string): string {
  let named: string | null = null;
  try {
    named = parseItem(readText(path.join(dir, "SKILL.md"), 1024 * 1024)).name;
  } catch {}
  return named && isValidComponentName(named) ? named : dir === root ? "skill" : path.basename(dir);
}
/** One `commands` / `agents` / `skills` / `outputStyles` field: a path or a list of paths. */
export function collectCustomPaths(ctx: Context, kind: Kind, value: unknown, origin: string): void {
  const paths = typeof value === "string" ? [value] : Array.isArray(value) ? value.slice(0, MAX) : null;
  if (!paths) return addUnknown(ctx, origin, "custom_path_not_supported");
  for (const p of paths) {
    const root = kind === "skills" && typeof p === "string" && /^\.[\\/]?$/.test(p), full = root ? ctx.root : resolveInside(ctx.root, p) as string | null;
    if (!full) addUnknown(ctx, `${origin}:${String(p).slice(0, 100)}`, "path_outside_plugin");
    else if (kind !== "skills" && isFile3(full) && full.endsWith(".md")) push(ctx, kind, path.basename(full, ".md"), full);
    else if (!isDir(full)) addUnknown(ctx, `${origin}:${String(p).slice(0, 100)}`, "missing_file");
    else if (kind === "commands") collectCommands(ctx, full, []);
    else if (kind === "agents" || kind === "outputStyles") {
      for (const f of fs.readdirSync(full).sort()) if (f.endsWith(".md") && isFile3(path.join(full, f))) push(ctx, kind, f.slice(0, -3), path.join(full, f));
    } else if (isFile3(path.join(full, "SKILL.md"))) push(ctx, kind, skillName(full, ctx.root), path.join(full, "SKILL.md"));
    else for (const d of fs.readdirSync(full).sort()) if (isFile3(path.join(full, d, "SKILL.md"))) push(ctx, kind, d, path.join(full, d, "SKILL.md"));
  }
}
