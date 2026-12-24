// The parts of a Claude config folder that can be imported beside loose skill and agent files: skill folders
// (SKILL.md with its supporting files), commands in subfolders, output styles and rules. Links are never followed.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type ItemFile = { rel: string; full: string; size: number };
export type SourceItem = { kind: "skill" | "command" | "agent" | "style" | "rule"; name: string; relPath: string; files: ItemFile[]; main: ItemFile };
export const ITEM_LIMITS = { files: 500, bytes: 20 * 1024 * 1024, fileBytes: 5 * 1024 * 1024, depth: 8 };
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._ -]{0,63}$/, RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
const validName = (n: string) => SEGMENT.test(n) && !RESERVED.test(n) && !/[. ]$/.test(n);
const lstat = (p: string) => { try { return fs.lstatSync(p); } catch { return null; } };
const names = (dir: string) => { const st = lstat(dir); if (!st?.isDirectory() || st.isSymbolicLink()) return []; try { return fs.readdirSync(dir).sort(); } catch { return []; } };

/** All files of a skill folder, or a reason why it cannot be taken as a whole. */
function treeFiles(root: string): ItemFile[] | "links_skipped" | "too_large_skipped" {
  const out: ItemFile[] = [];
  let bytes = 0, problem: "links_skipped" | "too_large_skipped" | null = null;
  const walk = (dir: string, rel: string, depth: number) => {
    for (const name of names(dir)) {
      if (problem) return;
      if (name === ".git" || name === "node_modules" || name === "__pycache__") continue;
      const full = path.join(dir, name), st = lstat(full), at = rel ? `${rel}/${name}` : name;
      if (!st) continue;
      if (st.isSymbolicLink()) problem = "links_skipped";
      else if (st.isDirectory()) { if (depth >= ITEM_LIMITS.depth) problem = "too_large_skipped"; else walk(full, at, depth + 1); }
      else if (st.isFile()) {
        bytes += st.size;
        if (st.size > ITEM_LIMITS.fileBytes || bytes > ITEM_LIMITS.bytes || out.length >= ITEM_LIMITS.files) problem = "too_large_skipped";
        else out.push({ rel: at, full, size: st.size });
      }
    }
  };
  walk(root, "", 0);
  return problem ?? out;
}

/** Everything importable below `source`; `warn` gets the reasons why something was left out. */
export function listItems(source: string, warn: (key: string) => void): SourceItem[] {
  const out: SourceItem[] = [];
  const single = (kind: SourceItem["kind"], full: string, relPath: string, name: string) => {
    const st = lstat(full);
    if (st?.isSymbolicLink()) return warn("links_skipped");
    if (!st?.isFile() || st.size > ITEM_LIMITS.fileBytes) return;
    const file = { rel: path.basename(full), full, size: st.size };
    out.push({ kind, name, relPath, files: [file], main: file });
  };
  for (const name of names(path.join(source, "skills"))) {
    const full = path.join(source, "skills", name), st = lstat(full);
    if (st?.isSymbolicLink()) { warn("links_skipped"); continue; }
    if (!st?.isDirectory()) continue; // Loose skills/*.md files are read by scanner.ts.
    if (!lstat(path.join(full, "SKILL.md"))) continue;
    if (!validName(name)) { warn("invalid_names_skipped"); continue; }
    const files = treeFiles(full);
    if (typeof files === "string") { warn(files); continue; }
    const main = files.find((f) => f.rel === "SKILL.md");
    if (main) out.push({ kind: "skill", name, relPath: `skills/${name}`, files, main });
  }
  const nested = (kind: "command" | "rule", folder: string, at: string[]) => {
    for (const name of names(path.join(source, folder, ...at))) {
      const full = path.join(source, folder, ...at, name), st = lstat(full);
      if (st?.isSymbolicLink()) { warn("links_skipped"); continue; }
      const stem = st?.isDirectory() ? name : name.replace(/\.md$/i, "");
      if (!st?.isDirectory() && stem === name) continue;
      if (!validName(stem)) { warn("invalid_names_skipped"); continue; }
      if (st?.isDirectory()) { if (at.length < 4) nested(kind, folder, [...at, name]); } else single(kind, full, [folder, ...at, name].join("/"), [...at, stem].join(":"));
    }
  };
  nested("command", "commands", []);
  nested("rule", "rules", []);
  for (const name of names(path.join(source, "output-styles"))) {
    const stem = name.replace(/\.md$/i, "");
    if (stem !== name) { if (validName(stem)) single("style", path.join(source, "output-styles", name), `output-styles/${name}`, stem); else warn("invalid_names_skipped"); }
  }
  return out;
}

export function copyItem(item: SourceItem, dest: string) {
  for (const f of item.files) {
    const st = lstat(f.full);
    if (!st?.isFile() || st.isSymbolicLink() || st.size > ITEM_LIMITS.fileBytes) throw new Error(`cannot read ${item.relPath}/${f.rel}`);
    const to = item.kind === "skill" ? path.join(dest, item.relPath, ...f.rel.split("/")) : path.join(dest, ...item.relPath.split("/"));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(f.full, to);
  }
}

/** `@file` references of a CLAUDE.md to files inside the same folder, followed through those files. */
export function memoryImports(source: string, text: string): string[] {
  const out = new Set<string>(), root = path.resolve(source);
  const read = (body: string, dir: string, depth: number) => {
    for (const m of body.matchAll(/(?:^|\s)@((?:~[\\/]\.claude[\\/]|\.{1,2}[\\/])?[\w][\w./\\ -]*?\.(?:md|txt))(?=\s|$)/gm)) {
      const full = m[1].startsWith("~") ? path.resolve(root, m[1].slice(10)) : path.resolve(dir, m[1]), rel = path.relative(root, full).replace(/\\/g, "/"), st = lstat(full);
      if (rel.startsWith("..") || path.isAbsolute(rel) || out.has(rel) || !st?.isFile() || st.size > 512 * 1024 || out.size >= 50) continue;
      if (fs.realpathSync(full) !== path.join(fs.realpathSync(root), ...rel.split("/"))) continue;
      out.add(rel);
      if (depth < 4) read(fs.readFileSync(full, "utf8"), path.dirname(full), depth + 1);
    }
  };
  read(text, root, 0);
  return [...out];
}

/** Hash of the files below `dir` (names and content). */
export function treeHash(dir: string): string {
  const hash = createHash("sha256");
  const walk = (at: string, rel: string) => {
    for (const name of names(at)) {
      const full = path.join(at, name), st = lstat(full), r = `${rel}/${name}`;
      if (st?.isDirectory()) walk(full, r);
      else if (st?.isFile()) hash.update(`${r}\0${st.size}\0`).update(fs.readFileSync(full));
    }
  };
  walk(dir, "");
  return hash.digest("hex");
}
