// How imported configuration reaches the engine. Account-wide imports become files of the engine's own config folder
// (so a skill is /name, as in ~/.claude); imports limited to one project go into a plugin folder and, for
// instructions, into the system prompt of that project's sessions.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { frontmatterHas } from "../../folder-setup/frontmatter";
import { treeHash } from "./items";

export const IMPORT_FOLDERS = ["skills", "commands", "agents", "output-styles", "rules"] as const;
const MANIFEST = ".fluxgate-imports.json";
export type ImportRecord = {
  id: string; scope: "user" | "project"; projectId: string | null; importedAt: string; sourceDir: string;
  /** Folder with the copy, laid out like a Claude config folder. Older records list single files instead. */
  dir?: string | null; skillFilePaths?: string[]; agentFilePaths?: string[]; memoryFilePath?: string | null;
};
type Entry = { rel: string; from: string };

const isFile = (p: string) => { try { return fs.lstatSync(p).isFile(); } catch { return false; } };
const text = (p: string) => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
function files(dir: string, rel = ""): Entry[] {
  let list: fs.Dirent[];
  try { list = fs.readdirSync(path.join(dir, rel), { withFileTypes: true }); } catch { return []; }
  return list.sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((e) => {
    const at = rel ? `${rel}/${e.name}` : e.name;
    return e.isDirectory() ? files(dir, at) : e.isFile() ? [{ rel: at, from: path.join(dir, at) }] : [];
  });
}
/** The thing that is replaced as a whole: a skill folder, or a single file. */
const unit = (rel: string) => (rel.startsWith("skills/") ? rel.split("/").slice(0, 2).join("/") : rel);

/** Files of one record below IMPORT_FOLDERS, without items that would start commands or servers by themselves. */
export function recordFiles(rec: ImportRecord): Entry[] {
  const list = rec.dir
    ? IMPORT_FOLDERS.flatMap((folder) => files(rec.dir as string, folder))
    : [
        ...(rec.skillFilePaths ?? []).map((from) => ({ rel: `skills/${path.basename(from).replace(/\.md$/i, "")}/SKILL.md`, from })),
        ...(rec.agentFilePaths ?? []).map((from) => ({ rel: `agents/${path.basename(from)}`, from }))
      ].filter((e) => isFile(e.from));
  const refused = new Set(list.filter((e) => /\.md$/i.test(e.rel) && (!e.rel.startsWith("skills/") || /^skills\/[^/]+\/SKILL\.md$/.test(e.rel)) && frontmatterHas(text(e.from), ["hooks", "mcpServers"])).map((e) => unit(e.rel)));
  return list.filter((e) => !refused.has(unit(e.rel)));
}

/** All files of the records, the newest record first; an item is taken whole from the first record that has it. */
function merged(records: ImportRecord[]): Entry[] {
  const owner = new Map<string, string>();
  return records.flatMap((rec) => recordFiles(rec).filter((e) => {
    const key = unit(e.rel).toLowerCase();
    if (!owner.has(key)) owner.set(key, rec.id);
    return owner.get(key) === rec.id;
  }));
}

const memoryDir = (rec: ImportRecord) => (rec.dir && isFile(path.join(rec.dir, "memory", "CLAUDE.md")) ? path.join(rec.dir, "memory") : null);

/** Brings the engine's config folder in line with the account-wide imports; touches only files it wrote itself. */
export function syncEngineConfig(configDir: string, records: ImportRecord[], log: (m: string) => void = () => {}) {
  const manifestFile = path.join(configDir, MANIFEST);
  let old: { key: string; files: string[] } = { key: "", files: [] };
  try {
    const data = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    if (typeof data?.key === "string" && Array.isArray(data.files)) old = { key: data.key, files: data.files.filter((f: unknown) => typeof f === "string" && !f.split("/").includes("..") && !path.isAbsolute(f)) };
  } catch { /* First time. */ }
  if (!records.length && !old.files.length) return;
  const wanted = merged(records), notes: { rel: string; text: string }[] = [];
  for (const rec of records) {
    const dir = memoryDir(rec), legacy = !rec.dir && rec.memoryFilePath && isFile(rec.memoryFilePath) ? rec.memoryFilePath : null;
    if (!dir && !legacy) continue;
    if (dir) wanted.push(...files(dir).map((e) => ({ rel: `imported/${rec.id}/${e.rel}`, from: e.from })));
    else wanted.push({ rel: `imported/${rec.id}/CLAUDE.md`, from: legacy as string });
    notes.push({ rel: `rules/imported-${rec.id}.md`, text: `@../imported/${rec.id}/CLAUDE.md\n` });
  }
  const key = createHash("sha256").update(JSON.stringify([...wanted.map((e) => { const st = fs.statSync(e.from); return [e.rel, e.from, st.size, st.mtimeMs]; }), ...notes])).digest("hex");
  if (key === old.key && old.files.every((f) => fs.existsSync(path.join(configDir, f)))) return;
  const own = new Set(old.files), next = [...wanted.map((e) => e.rel), ...notes.map((n) => n.rel)], foreign = new Set<string>();
  // Never over a file that is there for another reason.
  for (const rel of next) if (!own.has(rel) && fs.existsSync(path.join(configDir, rel))) foreign.add(unit(rel));
  if (foreign.size) log(`${foreign.size} imported item(s) not copied: the engine folder already has them`);
  const keep = next.filter((rel) => !foreign.has(unit(rel)));
  fs.mkdirSync(configDir, { recursive: true });
  // Written first: after a crash the list still names every file that may have been written.
  fs.writeFileSync(manifestFile, JSON.stringify({ key: "", files: [...new Set([...old.files, ...keep])] }));
  for (const rel of old.files) if (!keep.includes(rel)) removeWithEmptyParents(configDir, rel);
  for (const e of wanted) if (!foreign.has(unit(e.rel))) { const to = path.join(configDir, ...e.rel.split("/")); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(e.from, to); }
  for (const n of notes) if (!foreign.has(n.rel)) { const to = path.join(configDir, ...n.rel.split("/")); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, n.text); }
  fs.writeFileSync(manifestFile, JSON.stringify({ key, files: keep }));
}
function removeWithEmptyParents(root: string, rel: string) {
  fs.rmSync(path.join(root, ...rel.split("/")), { force: true });
  for (let parts = rel.split("/").slice(0, -1); parts.length; parts = parts.slice(0, -1)) try { fs.rmdirSync(path.join(root, ...parts)); } catch { return; }
}

/** Plugin folder with the imports of one project, or null. The folder name is its content, so running engines keep theirs. */
export function projectPluginDir(root: string, records: ImportRecord[]): string | null {
  const list = merged(records).filter((e) => !e.rel.startsWith("rules/"));
  if (!list.length) return null;
  const key = createHash("sha256").update(JSON.stringify(list.map((e) => { const st = fs.statSync(e.from); return [e.rel, e.from, st.size, st.mtimeMs]; }))).digest("hex").slice(0, 24);
  const dir = path.join(root, `p-${key}`);
  if (fs.existsSync(path.join(dir, ".claude-plugin", "plugin.json"))) return dir;
  const staging = `${dir}.tmp-${process.pid}-${Date.now()}`;
  for (const e of list) { const to = path.join(staging, ...e.rel.split("/")); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(e.from, to); }
  fs.mkdirSync(path.join(staging, ".claude-plugin"), { recursive: true });
  fs.writeFileSync(path.join(staging, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "fluxgate-skills", version: "1.0.0", description: "Configuration imported into the Fluxgate workbench" }, null, 2));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.renameSync(staging, dir);
  return dir;
}

/** Imported instructions of one project, for the system prompt. */
export function projectInstructions(records: ImportRecord[]): string {
  return records.flatMap((rec) => {
    const dir = memoryDir(rec), memory = dir ? files(dir) : !rec.dir && rec.memoryFilePath && isFile(rec.memoryFilePath) ? [{ rel: "CLAUDE.md", from: rec.memoryFilePath }] : [];
    const rules = recordFiles(rec).filter((e) => e.rel.startsWith("rules/") && /\.md$/i.test(e.rel));
    return [...memory, ...rules].map((e) => `Contents of ${e.rel} (the user's instructions for this project):\n\n${text(e.from).trim()}`);
  }).join("\n\n");
}

export { treeHash };
