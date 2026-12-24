import { promises as fs } from "node:fs";
import path from "node:path";

/** One entry of the `@` file search: a path inside the workspace, with `/` separators. */
export interface FileMatch {
  path: string;
  type: "file" | "dir";
}

export const FILE_SEARCH_LIMIT_MAX = 200;
const LIST_MAX = 200_000;
const WALK_MAX = 50_000;
const WALK_SKIP = new Set([".git", "node_modules", ".hg", ".svn", "__pycache__", ".venv"]);
const CACHE_MS = 5_000;

interface GitRunner {
  run(args: string[], opts: { cwd: string; timeoutMs?: number; maxBuffer?: number }): Promise<{ stdout: string }>;
}

/** Folders are not listed by git; they are the parents of the files it knows. */
export function withFolders(files: string[]): FileMatch[] {
  const folders = new Set<string>();
  for (const file of files) {
    let at = file.lastIndexOf("/");
    while (at > 0) {
      const folder = file.slice(0, at);
      if (folders.has(folder)) break;
      folders.add(folder);
      at = folder.lastIndexOf("/");
    }
  }
  return [...[...folders].map((p) => ({ path: p, type: "dir" as const })), ...files.map((p) => ({ path: p, type: "file" as const }))];
}

/** How well `query` (lower case) fits a path; null when its letters do not occur in order. Higher is better. */
export function fileScore(candidate: string, query: string): number | null {
  const full = candidate.toLowerCase();
  const name = full.slice(full.lastIndexOf("/") + 1);
  const tail = candidate.length / 1000 + candidate.split("/").length / 10;
  if (name === query || full === query) return 1000 - tail;
  if (name.startsWith(query)) return 900 - tail;
  if (full.startsWith(query)) return 800 - tail;
  if (name.includes(query)) return 700 - tail;
  if (full.includes(query)) return 600 - tail;
  // Letters in order: fewer gaps and starts of words count more; first inside the name, then the whole path.
  for (const [text, base] of [[name, 400], [full, 200]] as const) {
    let from = 0;
    let gaps = 0;
    let starts = 0;
    let previous = -1;
    let ok = true;
    for (const letter of query) {
      const at = text.indexOf(letter, from);
      if (at < 0) {
        ok = false;
        break;
      }
      if (previous >= 0) gaps += at - previous - 1;
      if (at === 0 || /[/._\- ]/.test(text[at - 1]!)) starts += 1;
      previous = at;
      from = at + 1;
    }
    if (ok) return base + Math.min(starts * 8, 80) - Math.min(gaps, 100) - tail;
  }
  return null;
}

/** Best `limit` entries for a query. An empty query gives the shallowest entries, folders first. */
export function rankFiles(entries: FileMatch[], query: string, limit: number): FileMatch[] {
  const wanted = query.trim().replace(/\\/g, "/").toLowerCase();
  const byPath = (a: FileMatch, b: FileMatch) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  if (!wanted) {
    const depth = (p: string) => p.split("/").length;
    return [...entries].sort((a, b) => depth(a.path) - depth(b.path) || (a.type === b.type ? 0 : a.type === "dir" ? -1 : 1) || byPath(a, b)).slice(0, limit);
  }
  const hits: { entry: FileMatch; score: number }[] = [];
  for (const entry of entries) {
    const score = fileScore(entry.path, wanted);
    if (score !== null) hits.push({ entry, score });
  }
  return hits.sort((a, b) => b.score - a.score || byPath(a.entry, b.entry)).slice(0, limit).map((hit) => hit.entry);
}

/** Files of a folder without git: no links followed, dependency folders left out, bounded. */
async function walk(root: string): Promise<FileMatch[]> {
  const out: FileMatch[] = [];
  const queue = [""];
  while (queue.length > 0 && out.length < WALK_MAX) {
    const folder = queue.shift()!;
    const items = await fs.readdir(path.join(root, folder), { withFileTypes: true }).catch(() => []);
    for (const item of items) {
      const rel = folder ? `${folder}/${item.name}` : item.name;
      if (item.isDirectory()) {
        if (WALK_SKIP.has(item.name)) continue;
        out.push({ path: rel, type: "dir" });
        queue.push(rel);
      } else if (item.isFile()) out.push({ path: rel, type: "file" });
      if (out.length >= WALK_MAX) break;
    }
  }
  return out;
}

const cache = new Map<string, { at: number; list: Promise<FileMatch[]> }>();

/**
 * Everything the `@` menu can offer in a local folder: the files git knows plus the untracked ones that
 * are not ignored, or a bounded walk for a folder without git. Kept for a few seconds while the user types.
 */
export function workspaceEntries(root: string, git: GitRunner | null): Promise<FileMatch[]> {
  const now = Date.now();
  for (const [key, entry] of cache) if (now - entry.at > CACHE_MS) cache.delete(key);
  const known = cache.get(root);
  if (known) return known.list;
  const list = (async () => {
    if (git) {
      try {
        const { stdout } = await git.run(["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, timeoutMs: 20_000, maxBuffer: 268_435_456 });
        const files = [...new Set(stdout.split("\0").filter(Boolean))].slice(0, LIST_MAX);
        if (files.length > 0) return withFolders(files);
      } catch {
        // Not a repository, or git is not usable here: walk the folder instead.
      }
    }
    return walk(root);
  })();
  cache.set(root, { at: now, list });
  return list;
}
