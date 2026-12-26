// Skills and sub-agents the user writes in the app. Personal ones live in the account's own library folder, laid out
// like a Claude config folder, and reach the engine the same way as an account-wide import; project ones are files of
// the project (.claude/skills/<name>/SKILL.md, .claude/agents/<name>.md), which count once the user trusts the folder.
import fs from "node:fs";
import path from "node:path";
import * as errors from "../../errors";
import type { ImportRecord } from "./deliver";

const WorkbenchError = (errors as Record<string, any>).WorkbenchError as new (code: string, message: string, more?: object) => Error;
export type LibraryKind = "skill" | "agent";
export type LibraryItem = { name: string; description: string; body: string; tools: string | null; model: string | null };
export type LibraryInput = { name: string; description: string; body: string; tools?: string | null; model?: string | null };
export const BUNDLED_ID = "bundled", LIBRARY_ID = "library", LIBRARY_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/, MAX_BODY = 200_000;
/** Names that are already on disk may be freer than those the app gives. */
const FILE_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
const FRONT = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/, OURS = ["name", "description", "tools", "model"];

const fail = (hint: string, message: string, code = "INVALID_COMMAND") => new WorkbenchError(code, message, { hint });
const lstat = (p: string) => { try { return fs.lstatSync(p); } catch { return null; } };

/** The value of a frontmatter line (with its continuation lines), as far as we write and commonly meet it. */
function scalar(first: string, more: string[]): string {
  const v = first.trim();
  if (/^[|>][+-]?$/.test(v)) return more.map((l) => l.trim()).join(v[0] === "|" ? "\n" : " ").trim();
  if (/^"[\s\S]*"$/.test(v)) try { return String(JSON.parse(v)); } catch { return v.slice(1, -1); }
  if (/^'[\s\S]*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
  if (!v && more.every((l) => /^\s*-\s/.test(l))) return more.map((l) => l.replace(/^\s*-\s+/, "").trim()).join(", ");
  return [v, ...more.map((l) => l.trim())].join(" ").trim();
}
type Block = { key: string | null; lines: string[] };
function blocks(front: string): Block[] {
  const out: Block[] = [];
  for (const line of front ? front.split(/\r?\n/) : []) {
    const key = /^([A-Za-z][\w-]*)\s*:/.exec(line);
    if (key || !out.length) out.push({ key: key?.[1] ?? null, lines: [line] });
    else out[out.length - 1].lines.push(line);
  }
  return out;
}
export function readItem(text: string, name: string): LibraryItem {
  const m = FRONT.exec(text), list = blocks(m?.[1] ?? "");
  const value = (key: string) => { const b = list.find((x) => x.key === key); return b ? scalar(b.lines[0].slice(b.lines[0].indexOf(":") + 1), b.lines.slice(1)) : ""; };
  return { name, description: value("description"), tools: value("tools") || null, model: value("model") || null, body: (m ? text.slice(m[0].length) : text).replace(/^(?:\r?\n)+/, "").trimEnd() };
}
/** Quoted unless the text means the same to YAML without quotes. */
const yaml = (v: string) => (/^[\p{L}][\p{L}\p{N} ,.()/_-]*$/u.test(v) && !/^(?:true|false|null|yes|no|on|off|y|n)$/i.test(v) && !/\s$/.test(v) ? v : JSON.stringify(v));
/** The file text; frontmatter lines the form does not show are kept as they were. */
export function writeItem(kind: LibraryKind, input: LibraryInput, before: string | null): string {
  const old = blocks(FRONT.exec(before ?? "")?.[1] ?? ""), description = input.description.replace(/\s+/g, " ").trim();
  // The name of an existing agent is what it is called by; the form cannot change it.
  const oldName = old.find((b) => b.key === "name")?.lines, set: Record<string, string | null> = { name: input.name, description, ...(kind === "agent" ? { tools: input.tools?.trim() || null, model: input.model?.trim() || null } : {}) };
  const lines = [...(oldName ?? [`name: ${yaml(input.name)}`]), `description: ${yaml(description)}`];
  for (const key of ["tools", "model"]) if (set[key]) lines.push(`${key}: ${yaml(set[key] as string)}`);
  for (const b of old) if (!b.key || !OURS.includes(b.key) || !(b.key in set)) lines.push(...b.lines);
  return `---\n${lines.join("\n")}\n---\n\n${input.body.trim()}\n`;
}

/** Below `root`: where the item is. No part of the way may be a link, or a project could lead us out of its folder. */
function locate(root: string, kind: LibraryKind, id: string) {
  if (!FILE_NAME_RE.test(id) || RESERVED.test(id) || /[. ]$/.test(id)) throw fail("library_name", "invalid name");
  const parts = kind === "skill" ? ["skills", id, "SKILL.md"] : ["agents", `${id}.md`];
  return { file: path.join(root, ...parts), dir: path.join(root, ...parts.slice(0, -1)) };
}
function refuseLinks(base: string, target: string) {
  let at = base;
  for (const part of path.relative(base, target).split(path.sep)) {
    at = path.join(at, part);
    if (lstat(at)?.isSymbolicLink()) throw fail("library_link", "the path leads through a link");
  }
}

/** `base` is trusted to be what it says (project folder, account folder); `root` is the config folder below it. */
export type LibraryRoot = { base: string; root: string };
export const projectRoot = (cwd: string): LibraryRoot => ({ base: cwd, root: path.join(cwd, ".claude") });

export function readLibraryItem(at: LibraryRoot, kind: LibraryKind, id: string): LibraryItem {
  const { file } = locate(at.root, kind, id);
  refuseLinks(at.base, file);
  const st = lstat(file);
  if (!st?.isFile()) throw fail("library_missing", "not found", "EXTENSION_NOT_FOUND");
  if (st.size > MAX_BODY * 4) throw fail("library_too_large", "too large to edit here");
  return readItem(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""), id);
}
export function saveLibraryItem(at: LibraryRoot, kind: LibraryKind, input: LibraryInput, editing: boolean): string {
  if (!editing && (!LIBRARY_NAME_RE.test(input.name) || input.name.length > 64)) throw fail("library_name", "use lowercase letters, digits and hyphens");
  const { file, dir } = locate(at.root, kind, input.name);
  refuseLinks(at.base, file);
  if (!input.description.trim()) throw fail("library_description", "a description is required");
  if (!input.body.trim()) throw fail("library_body", "instructions are required");
  const st = lstat(file);
  if (editing && !st?.isFile()) throw fail("library_missing", "not found", "EXTENSION_NOT_FOUND");
  if (!editing && (st || (kind === "skill" && lstat(dir)))) throw fail("library_exists", "there is one with this name already");
  const text = writeItem(kind, input, editing ? fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "") : null), tmp = `${file}.${process.pid}.tmp`;
  fs.mkdirSync(dir, { recursive: true });
  refuseLinks(at.base, dir);
  try { fs.writeFileSync(tmp, text, "utf8"); fs.renameSync(tmp, file); } catch (err) { fs.rmSync(tmp, { force: true }); throw err; }
  return file;
}
export function removeLibraryItem(at: LibraryRoot, kind: LibraryKind, id: string) {
  const { file, dir } = locate(at.root, kind, id);
  refuseLinks(at.base, file);
  if (!lstat(file)?.isFile()) throw fail("library_missing", "not found", "EXTENSION_NOT_FOUND");
  if (kind === "skill") fs.rmSync(dir, { recursive: true, force: true });
  else fs.rmSync(file, { force: true });
}

/** The personal library as one more account-wide record, or null while it is empty. */
export function libraryRecord(root: string): (ImportRecord & { skills: string[]; agents: string[] }) | null {
  const names = (dir: string, take: (e: fs.Dirent) => string | null) => { try { return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).map(take).filter((n): n is string => !!n).sort(); } catch { return []; } };
  const skills = names("skills", (e) => (e.isDirectory() && lstat(path.join(root, "skills", e.name, "SKILL.md"))?.isFile() ? e.name : null));
  const agents = names("agents", (e) => (e.isFile() && /\.md$/i.test(e.name) ? e.name.slice(0, -3) : null));
  return skills.length || agents.length ? { id: LIBRARY_ID, scope: "user", projectId: null, importedAt: "", sourceDir: root, dir: root, skills, agents } : null;
}

/** Skills that come with the engine, as running engines report them. One that is switched off is no longer reported. */
/** The skills shipped in resources/builtin-skills, delivered like an account-wide import; null without the folder. */
export function bundledRecord(dir: string | undefined): (ImportRecord & { skills: string[] }) | null {
  if (!dir || !path.isAbsolute(dir)) return null;
  let names: string[];
  try { names = fs.readdirSync(path.join(dir, "skills")).filter((n) => lstat(path.join(dir, "skills", n, "SKILL.md"))?.isFile()); } catch { return null; }
  return names.length ? { id: BUNDLED_ID, scope: "user", projectId: null, importedAt: "", sourceDir: dir, dir, skills: names } : null;
}

export class BuiltinSkills {
  private readonly file: string;
  private readonly ready = new Map<string, { version: string; skills: Set<string> }>();
  constructor(file: string) { this.file = file; }
  list(): { version: string; items: { name: string; description: string }[] } {
    try { const d = JSON.parse(fs.readFileSync(this.file, "utf8")); if (Array.isArray(d?.items)) return d; } catch { /* None yet. */ }
    return { version: "", items: [] };
  }
  observe(event: { sessionId: string; kind: string; payload: any }) {
    if (event.kind === "engine.ready") {
      this.ready.set(event.sessionId, { version: String(event.payload.engineVersion ?? ""), skills: new Set(event.payload.skills ?? []) });
      if (this.ready.size > 200) this.ready.delete(this.ready.keys().next().value as string);
    }
    const from = this.ready.get(event.sessionId);
    if (event.kind !== "engine.commands" || !from) return;
    const old = this.list(), kept = old.version === from.version ? old.items : [];
    const now = event.payload.commands.filter((c: any) => c.builtin && from.skills.has(c.name)).map((c: any) => ({ name: c.name, description: c.description }));
    const items = [...now, ...kept.filter((k) => !now.some((n: any) => n.name === k.name))].sort((a, b) => (a.name < b.name ? -1 : 1));
    if (!now.length || JSON.stringify({ version: from.version, items }) === JSON.stringify(old)) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify({ version: from.version, items }));
  }
}
