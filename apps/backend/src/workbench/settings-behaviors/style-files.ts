import fs from "node:fs";
import path from "node:path";
import { parseItem } from "../folder-setup/scan";

export type StyleFile = { id: string; name: string; description: string | null; source: string };
/** Output style files (*.md) of some folders; the first of a name wins. `id` is the value of the setting. */
export function listStyleFiles(folders: { dir: string; prefix: string; source: string }[]): StyleFile[] {
  const out = new Map<string, StyleFile>();
  for (const { dir, prefix, source } of folders) {
    let names: string[] = [];
    try { names = fs.readdirSync(dir).sort(); } catch { continue; }
    for (const file of names) if (/\.md$/i.test(file)) try {
      const item = parseItem(fs.readFileSync(path.join(dir, file), "utf8")), name = `${prefix}${item.name ?? file.replace(/\.md$/i, "")}`;
      if (name.length <= 100 && !out.has(name)) out.set(name, { id: `style:${name}`, name, description: item.description, source });
    } catch { /* Unreadable file. */ }
  }
  return [...out.values()];
}
