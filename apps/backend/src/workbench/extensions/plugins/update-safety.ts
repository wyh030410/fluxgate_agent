// May an update be installed without anybody looking at it? Only when it changes texts: nothing that runs, nothing that
// allows itself more, no new name, option or plugin it needs. Everything else waits for the user.
import fs from "node:fs";
import path from "node:path";
import { parseItem } from "../../folder-setup/scan";

const TEXT_KINDS = new Set(["skill", "command", "agent", "style"]);
/** Files of the format itself: what they say is compared as components, options and needs. */
const FORMAT = new Set([".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"]);

function tree(root: string, rel = "", out = new Map<string, Buffer>()): Map<string, Buffer> {
  for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (e.name === ".git") continue;
    const at = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) tree(root, at, out);
    else out.set(at, e.isFile() ? fs.readFileSync(path.join(root, at)) : Buffer.from("link"));
  }
  return out;
}
/** Where the texts of a plugin are that Claude reads: the only files that may change when the plugin also runs something. */
const COMPONENT = /^(?:(?:commands|agents|output-styles)\/.+\.md|skills\/[^/]+\/SKILL\.md)$/i;
const TEXT = /\.md$|(?:^|\/)(?:licen[cs]e|notice|changelog)(?:\.txt)?$/i;
const powers = (file: Buffer | undefined) => JSON.stringify(file ? parseItem(file.toString("utf8")).powers : []);

/** A program can be told to run any file, whatever it is called: `bash setup.md`. So a file that is named there, or whose folder is, is no text. */
const names = (where: string, file: string) => file.toLowerCase().split("/").some((part) => where.includes(part));

/**
 * Same scripts, programs and data; Markdown may change as long as it runs and allows what it did before. `starts`: what
 * the plugin starts itself (hooks, servers). With any of it, only texts for Claude that nothing of the plugin names.
 */
export function onlyTextsChanged(before: string, after: string, starts: unknown[] = []): boolean {
  const a = tree(before), b = tree(after), allowed = [...a, ...b].filter(([f]) => /\.md$/i.test(f)).map(([, x]) => powers(x)).filter((p) => p !== "[]");
  const runs = starts.length > 0 || allowed.length > 0;
  const where = runs ? [JSON.stringify(starts), ...allowed, ...[...a, ...b].filter(([f]) => !TEXT.test(f) && !FORMAT.has(f)).map(([, x]) => x.toString("latin1"))].join("\n").toLowerCase() : "";
  for (const f of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(f), y = b.get(f);
    if (x && y && x.equals(y) || FORMAT.has(f)) continue;
    if (!/\.md$/i.test(f) && !/^(?:licen[cs]e|notice|changelog)(?:\.txt)?$/i.test(f)) return false;
    if (runs && (!COMPONENT.test(f) || names(where, f))) return false;
    if (powers(x) !== powers(y)) return false;
  }
  return true;
}
export interface UpdateCheck { available: boolean; runsChanged?: boolean; renamed?: unknown; setupChanged?: boolean; added?: { kind: string }[]; removed?: { kind: string }[]; preview?: { components: { kind: string; type?: string }[] } }
/** Hooks that ask a model or an address start no program. */
const starts = (c: { kind: string; type?: string }) => c.kind === "mcp" || c.kind === "lsp" || c.kind === "hook" && !c.type;
export const mayInstallByItself = (check: UpdateCheck, before: string, after: string): boolean =>
  check.available && !check.runsChanged && !check.renamed && !check.setupChanged && [...check.added ?? [], ...check.removed ?? []].every((c) => TEXT_KINDS.has(c.kind)) && onlyTextsChanged(before, after, (check.preview?.components ?? []).filter(starts));
