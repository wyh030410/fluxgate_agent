// Chats without a folder share one memory folder. Before that, the engine kept one per chat (each chat has a working
// folder of its own); this moves such a folder into the shared one. The source is only read.
import fs from "node:fs";
import path from "node:path";

const INDEX = "MEMORY.md";
const MEMORY_LIMIT = 1024 * 1024; // as in ./files
const MAX_COPIES = 999;

/** The content of a plain file, or null for a link or a file over the limit. */
function readPlain(file: string): Buffer | null {
  const before = fs.lstatSync(file);
  if (!before.isFile() || before.nlink !== 1 || before.size > MEMORY_LIMIT) return null;
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
  try {
    const opened = fs.fstatSync(fd);
    return opened.ino === before.ino && opened.dev === before.dev && opened.size <= MEMORY_LIMIT ? fs.readFileSync(fd) : null;
  } finally {
    fs.closeSync(fd);
  }
}

/** Store `bytes` under `name`, or under a free name when another chat already has one; returns the name used. */
function place(target: string, name: string, bytes: Buffer): string | null {
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  for (let n = 1; n <= MAX_COPIES; n++) {
    const candidate = n === 1 ? name : `${stem}-${n}${ext}`;
    const file = path.join(target, candidate);
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, bytes, { flag: "wx" });
      return candidate;
    }
    if (readPlain(file)?.equals(bytes)) return candidate;
  }
  return null;
}

/** Point the links of one index line at the names the files got in the shared folder. */
function relink(line: string, renamed: Map<string, string>): string {
  return line.replace(/\]\((?:\.\/)?([^()]+)\)/g, (link, name: string) => {
    const now = renamed.get(name) ?? renamed.get(name.replaceAll("%20", " "));
    return now ? `](${now.replaceAll(" ", "%20")})` : link;
  });
}

/**
 * Copy the memory in `source` into `target`. Running it again adds nothing. A file that cannot be read or stored does
 * not stop the others. Returns the names that are in `target` now, and the error of the first one that failed.
 */
export function mergeChatMemory(target: string, source: string): { stored: string[]; error: unknown } {
  const done: string[] = [];
  let error: unknown = null;
  const names = fs.readdirSync(source, { withFileTypes: true })
    .filter((f) => f.isFile() && !f.name.startsWith(".") && f.name.length <= 190 && /\.md$/i.test(f.name))
    .map((f) => f.name)
    .sort();
  const renamed = new Map<string, string>();
  for (const name of names) {
    if (name === INDEX) continue;
    try {
      const bytes = readPlain(path.join(source, name));
      const stored = bytes && place(target, name, bytes);
      if (!stored) continue;
      done.push(name);
      if (stored !== name) renamed.set(name, stored);
    } catch (e) {
      error ??= e;
    }
  }
  try {
    if (names.includes(INDEX) && mergeIndex(target, path.join(source, INDEX), renamed)) done.push(INDEX);
  } catch (e) {
    error ??= e;
  }
  return { stored: done, error };
}

/** Append the lines of the index `source` that the index of `target` does not have yet; false when it cannot take them. */
function mergeIndex(target: string, source: string, renamed: Map<string, string>): boolean {
  const added = readPlain(source)?.toString("utf8");
  const index = path.join(target, INDEX);
  const current = fs.existsSync(index) ? readPlain(index)?.toString("utf8") : "";
  if (added === undefined || current === undefined) return false;
  const known = new Set(current.split(/\r?\n/).map((l) => l.trim()));
  const lines = added.split(/\r?\n/).map((l) => relink(l, renamed)).filter((l) => l.trim() && !known.has(l.trim()));
  if (!lines.length) return true;
  const merged = `${current}${current && !current.endsWith("\n") ? "\n" : ""}${lines.join("\n")}\n`;
  if (Buffer.byteLength(merged) > MEMORY_LIMIT) return false;
  fs.writeFileSync(index, merged);
  return true;
}
