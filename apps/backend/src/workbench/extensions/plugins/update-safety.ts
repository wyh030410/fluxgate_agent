// May an update be installed without anybody looking at it? Only when nothing of the plugin runs by itself, before and after,
// and only its texts change. What a program could reach is not worked out: with anything that runs, the user is asked.
import fs from "node:fs";
import path from "node:path";
import { parseItem } from "../../folder-setup/scan";

const TEXT_KINDS = new Set(["skill", "command", "agent", "style"]);
/** Fields of a manifest that only describe the plugin. */
const DESCRIBES = new Set(["$schema", "version", "description", "author", "homepage", "repository", "license", "keywords", "category", "tags", "displayName"]);
/** The rest of what a plugin without anything that runs may name; these must stay as they are. */
const HARMLESS = new Set(["name", "commands", "agents", "skills", "outputStyles", "userConfig", "dependencies"]);
const MANIFEST = ".claude-plugin/plugin.json", CATALOGUE = ".claude-plugin/marketplace.json";
/** Read by the engine or the workbench as something that runs, whether it is switched on or not. */
const RUNS = /^(?:hooks\/hooks\.json|\.mcp\.json|\.lsp\.json|settings(?:\.local)?\.json|(?:bin|monitors|workflows)(?:\/.*)?)$/i;
/** Head lines the trust question lists because it does not know them, though they allow nothing. */
const HARMLESS_HEAD = /^(?:keep-coding-instructions:\s*(?:true|false)|(?:author|version|license):\s*[A-Za-z0-9][A-Za-z0-9 .,_-]*)\s*$/;
const DOCUMENT = /\.md$|^(?:licen[cs]e|notice|changelog)(?:\.txt)?$/i;

type Tree = Map<string, Buffer>;
/** The files as they are; null when something else is among them (a link points anywhere). */
function tree(root: string, rel = "", out: Tree = new Map()): Tree | null {
  for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (!rel && e.name === ".git") continue;
    const at = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) { if (!tree(root, at, out)) return null; }
    else if (e.isFile()) out.set(at, fs.readFileSync(path.join(root, at)));
    else return null;
  }
  return out;
}
/** Text that every program reads the same way, or null. */
function plainText(file: Buffer): string | null {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(file);
    return text.includes("\0") ? null : text;
  } catch {
    return null;
  }
}
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const undescribed = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([k]) => !DESCRIBES.has(k)));
function json(file: Buffer): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(plainText(file) ?? "");
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}
/** Nothing in these files runs, and no text allows itself a tool, brings a hook or runs a command while it is read. */
function atRest(files: Tree): boolean {
  for (const [at, file] of files) {
    if (RUNS.test(at)) return false;
    if (at.toLowerCase() === MANIFEST) {
      const manifest = json(file);
      if (!manifest || Object.keys(undescribed(manifest)).some((k) => !HARMLESS.has(k))) return false;
    } else if (/\.md$/i.test(at)) {
      const text = plainText(file);
      if (text === null || parseItem(text).powers.some((line) => !HARMLESS_HEAD.test(line))) return false;
    }
  }
  return true;
}
/** What a manifest says apart from its describing fields; null when it cannot be read. */
function meaning(at: string, file: Buffer): string | null {
  const value = json(file);
  if (!value) return null;
  const rest = undescribed(value);
  if (at === CATALOGUE && Array.isArray(rest.plugins)) rest.plugins = rest.plugins.map((p) => isObject(p) ? undescribed(p) : p);
  return JSON.stringify(rest);
}
function mayChange(at: string, x: Buffer | undefined, y: Buffer | undefined): boolean {
  if (at !== MANIFEST && at !== CATALOGUE) return DOCUMENT.test(at) && [x, y].every((f) => !f || plainText(f) !== null);
  const before = x && meaning(at, x);
  return !!before && !!y && before === meaning(at, y);
}

export interface UpdateCheck { available: boolean; runsChanged?: boolean; renamed?: unknown; setupChanged?: boolean; preview?: { components: { kind: string }[] } }
/** `had`: the parts of the installed version, `before` and `after` the folders of both. The marketplace may name parts that no file of the plugin does. */
export function mayInstallByItself(check: UpdateCheck, had: { kind: string }[], before: string, after: string): boolean {
  if (!check.available || check.runsChanged || check.renamed || check.setupChanged || !check.preview) return false;
  if (![...had, ...check.preview.components].every((c) => TEXT_KINDS.has(c.kind))) return false;
  const a = tree(before), b = tree(after);
  if (!a || !b || !atRest(a) || !atRest(b)) return false;
  return [...new Set([...a.keys(), ...b.keys()])].every((at) => {
    const x = a.get(at), y = b.get(at);
    return x && y && x.equals(y) || mayChange(at, x, y);
  });
}
