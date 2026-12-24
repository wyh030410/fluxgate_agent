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
const powers = (file: Buffer | undefined) => JSON.stringify(file ? parseItem(file.toString("utf8")).powers : []);

/** Same scripts, programs and data; Markdown may change as long as it runs and allows what it did before. */
export function onlyTextsChanged(before: string, after: string): boolean {
  const a = tree(before), b = tree(after);
  for (const f of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(f), y = b.get(f);
    if (x && y && x.equals(y) || FORMAT.has(f)) continue;
    if (!/\.md$/i.test(f) && !/^(?:licen[cs]e|notice|changelog)(?:\.txt)?$/i.test(f)) return false;
    if (powers(x) !== powers(y)) return false;
  }
  return true;
}
export interface UpdateCheck { available: boolean; runsChanged?: boolean; renamed?: unknown; setupChanged?: boolean; added?: { kind: string }[]; removed?: { kind: string }[] }
export const mayInstallByItself = (check: UpdateCheck, before: string, after: string): boolean =>
  check.available && !check.runsChanged && !check.renamed && !check.setupChanged && [...check.added ?? [], ...check.removed ?? []].every((c) => TEXT_KINDS.has(c.kind)) && onlyTextsChanged(before, after);
