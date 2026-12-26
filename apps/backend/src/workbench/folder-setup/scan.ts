// What the engine would take from a folder's own Claude setup (.claude/ and the instruction files) once the `project`
// and `local` setting sources are on. The rules below follow the bundled engine (2.1.337, measured):
//   settings.json / settings.local.json   only of the working folder itself
//   skills, commands, agents              working folder and its parents up to the repository root (without a
//                                         repository: up to the drive, never the home folder), the main checkout of a
//                                         worktree, and the skills of additional folders
//   skills in subfolders                  when Claude reads a file there
// "Powers" are the parts that act without Claude being asked first: hooks, allow rules, extra folders, tools a skill
// allows itself, commands a skill runs while it is read. They make up the fingerprint the user's trust is bound to.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { sentWith } from "../runners/http-hook";
import { frontmatter, getsCredential, ownShell, unclearHead } from "./frontmatter";

export type SetupHook = { event: string; matcher: string | null; type: string; command: string; source: string; credential?: true; headers?: string[]; sends?: string[] };
export type SetupItem = { kind: "skill" | "command" | "agent"; name: string; description: string | null; source: string; power: boolean };
export type BlockedSettings = { file: string; keys: string[] };
export type SettingsPart = { file: string; exists: boolean; blockedKeys: string[]; hooks: SetupHook[]; allow: string[]; deny: string[]; ask: string[]; directories: string[]; cleanup: boolean; keys: string[] };
export type FolderSetup = {
  cwd: string;
  /** Folder the trust belongs to: the repository root (the main checkout for a worktree), else the folder. */
  root: string;
  settings: SettingsPart;
  localSettings: SettingsPart;
  items: SetupItem[];
  truncated: boolean;
  /** Some skills or commands are not in `items`. */
  unlisted: boolean;
  /** Something is loaded that takes effect only after the user trusted the folder. */
  needsTrust: boolean;
  /** A hook, or a command a skill runs while it is read, that would inherit the engine's credential (frontmatter.ts). */
  credentialHooks: boolean;
  credentialShell: boolean;
  fingerprint: string;
  /** One hash for each power; the trust is stored as the set the user accepted. */
  powers: string[];
  /** Those of the two settings files, and all others. */
  settingsPowers: string[];
  itemPowers: string[];
  /** Hooks of the settings files alone, and of the items alone, that would inherit the credential. */
  credentialSettings: boolean;
  credentialItems: boolean;
};

/** Settings keys a folder may bring. Anything else (env, helpers, endpoints, plugins, unknown) keeps the file out. */
export const FOLDER_SETTINGS_ALLOWED_KEYS = new Set([
  "$schema", "permissions", "hooks", "disableAllHooks", "outputStyle", "language", "model", "effortLevel", "alwaysThinkingEnabled",
  "spinnerTipsEnabled", "cleanupPeriodDays", "includeCoAuthoredBy", "attribution", "includeGitInstructions", "respectGitignore", "claudeMdExcludes",
  // Both only take skills away.
  "skillOverrides", "disableBundledSkills",
  // Lists about .mcp.json: the engine never reads that file here (strictMcpConfig).
  "enableAllProjectMcpServers", "enabledMcpjsonServers", "disabledMcpjsonServers"
]);
const PERMISSION_KEYS = new Set(["allow", "deny", "ask", "additionalDirectories", "defaultMode", "disableBypassPermissionsMode", "disableAutoMode"]);
const MAX_TEXT = 512 * 1024, MAX_ITEMS = 500, MAX_WALK_DIRS = 4000, MAX_LINKED_DIRS = 1000, WALK_TTL_MS = 30_000, MAX_DEPTH = 6;
/** Frontmatter keys that only describe an item. */
const PLAIN_FRONTMATTER = new Set(["name", "description", "when_to_use", "when-to-use", "argument-hint", "arguments", "version", "license", "color", "model", "effort", "disable-model-invocation", "user-invocable", "tools", "disallowedtools", "disallowed-tools", "maxturns", "paths", "metadata", "compatibility", "context", "agent", "skills", "memory", "background"]);

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const slash = (p: string) => p.replace(/\\/g, "/");
export const pathKey = (p: string) => (process.platform === "win32" ? path.resolve(p).toLowerCase() : path.resolve(p));
const same = (a: string, b: string) => pathKey(a) === pathKey(b);

function readText(file: string): string | null {
  try {
    const st = fs.statSync(file);
    return st.isFile() && st.size <= MAX_TEXT ? fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "") : null;
  } catch {
    return null;
  }
}
const real = (p: string) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
const isDir = (p: string) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };

/** Repository top of `dir`, and its main checkout when `dir` is in a worktree that the main checkout knows about. */
export function repositoryOf(dir: string): { top: string; main: string } | null {
  for (let at = path.resolve(dir), i = 0; i < 64; i++) {
    const dotGit = path.join(at, ".git");
    if (fs.existsSync(dotGit)) {
      const link = isDir(dotGit) ? null : /^gitdir:\s*(.+?)\s*$/m.exec(readText(dotGit) ?? "")?.[1];
      if (link) {
        // The link must be confirmed from the other side: a folder cannot claim to belong to a trusted repository.
        const admin = path.resolve(at, link), common = readText(path.join(admin, "commondir"))?.trim(), back = readText(path.join(admin, "gitdir"))?.trim();
        if (common && back && same(back, dotGit)) {
          const gitDir = path.resolve(admin, common);
          // git keeps the files of its worktrees in one place; a `commondir` elsewhere may name any repository.
          if (path.basename(gitDir) === ".git" && same(path.dirname(real(admin)), path.join(real(gitDir), "worktrees"))) return { top: at, main: path.dirname(gitDir) };
        }
      }
      return { top: at, main: at };
    }
    const up = path.dirname(at);
    if (up === at) return null;
    at = up;
  }
  return null;
}

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : []);
const plain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function parseHooks(value: unknown, source: string): SetupHook[] {
  const out: SetupHook[] = [];
  if (plain(value)) for (const [event, groups] of Object.entries(value)) for (const group of Array.isArray(groups) ? groups : []) {
    if (!plain(group)) continue;
    for (const h of Array.isArray(group.hooks) ? group.hooks : []) {
      if (!plain(h)) continue;
      const text = [h.command, h.url, h.prompt, h.tool].find((x) => typeof x === "string") as string | undefined;
      out.push({ event, matcher: typeof group.matcher === "string" && group.matcher ? group.matcher : null, type: String(h.type ?? "command"), command: [text ?? JSON.stringify(h), ...strings(h.args)].join(" "), source, ...(h.type === "http" ? sentWith(h.headers, h.allowedEnvVars) : {}), ...(getsCredential(h) ? { credential: true as const } : {}) });
    }
  }
  return out;
}

function readSettings(cwd: string, name: string): SettingsPart & { raw: string } {
  const file = path.join(cwd, ".claude", name), source = `.claude/${name}`;
  const part = { file, exists: fs.existsSync(file), blockedKeys: [] as string[], hooks: [] as SetupHook[], allow: [] as string[], deny: [] as string[], ask: [] as string[], directories: [] as string[], cleanup: false, keys: [] as string[], raw: "" };
  if (!part.exists) return part;
  let data: unknown;
  try { data = JSON.parse(readText(file) ?? ""); } catch { return { ...part, blockedKeys: ["(unparsable file)"] }; }
  if (!plain(data)) return { ...part, blockedKeys: ["(not an object)"] };
  part.keys = Object.keys(data);
  part.blockedKeys = part.keys.filter((k) => !FOLDER_SETTINGS_ALLOWED_KEYS.has(k));
  if (plain(data.permissions)) {
    part.blockedKeys.push(...Object.keys(data.permissions).filter((k) => !PERMISSION_KEYS.has(k)).map((k) => `permissions.${k}`));
    part.allow = strings(data.permissions.allow);
    part.deny = strings(data.permissions.deny);
    part.ask = strings(data.permissions.ask);
    part.directories = strings(data.permissions.additionalDirectories);
  }
  if (data.disableAllHooks !== true) part.hooks = parseHooks(data.hooks, source);
  part.cleanup = data.cleanupPeriodDays !== undefined;
  part.raw = part.hooks.length ? JSON.stringify(data.hooks) : "";
  return part;
}

/** The two settings files of a folder, as they are now. */
export const settingsOf = (cwd: string): SettingsPart[] => ["settings.json", "settings.local.json"].map((name) => readSettings(cwd, name));
/** Hooks they bring. */
export const folderHooks = (cwd: string): SetupHook[] => settingsOf(cwd).filter((s) => !s.blockedKeys.length).flatMap((s) => s.hooks);

/** Name, description and the powers of one Markdown item. */
export function parseItem(text: string): { name: string | null; description: string | null; powers: string[] } {
  const { front, body } = frontmatter(text);
  const powers: string[] = [], plainValue = (v: string) => v.trim().replace(/^(["'])(.*)\1$/, "$2") || null;
  let name: string | null = null, description: string | null = null, keep = false, first = true;
  // Then a key at the top may take its value from any other line.
  const all = unclearHead(front);
  for (const line of front.split(/\r\n|[\r\n\u0085\u2028\u2029]/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const key = /^([A-Za-z][\w-]*)\s*:(.*)$/.exec(line);
    if (key) {
      keep = !PLAIN_FRONTMATTER.has(key[1].toLowerCase());
      if (key[1] === "name") name = plainValue(key[2]);
      if (key[1] === "description") description = /^\s*[|>]/.test(key[2]) ? null : plainValue(key[2]);
    } else if (first || !/^\s|^- /.test(line)) keep = true; // Not a form we read: it counts as a power.
    first = false;
    if (keep || all) powers.push(line);
  }
  // Commands that run while the text is read: !`command` and ```! blocks. An argument that is left out can complete one.
  const runs = (t: string) => [...t.matchAll(/!`[^`]*`|```!\s*[\s\S]*?```/g)].map((r) => r[0]);
  powers.push(...new Set([...runs(body), ...runs(body.replace(/\$(?:ARGUMENTS(?:\[\d+\])?|\d+|\{[\w.]+\}|[A-Za-z_]\w*)/g, ""))]));
  return { name, description, powers };
}

type Found = SetupItem & { powers: string[]; shell: ReturnType<typeof ownShell> };
class Collector {
  readonly found: Found[] = [];
  readonly root: string;
  truncated = false;
  private readonly seen = new Set<string>();
  constructor(root: string) { this.root = root; }

  /** `dir` is a folder with a .claude folder; `label` is what the user sees of it. */
  addDir(dir: string, label: string, kinds: SetupItem["kind"][] = ["skill", "command", "agent"]) {
    for (const kind of kinds) {
      const key = `${kind}\0${pathKey(dir)}`;
      if (this.seen.has(key)) continue;
      this.seen.add(key);
      this.walk(path.join(dir, ".claude", `${kind}s`), kind, [], label, 0);
    }
  }

  private walk(dir: string, kind: SetupItem["kind"], at: string[], label: string, depth: number) {
    let entries: string[];
    try { entries = fs.readdirSync(dir).sort(); } catch { return; }
    if (depth > MAX_DEPTH) { this.truncated = true; return; }
    for (const entry of entries) {
      const file = path.join(dir, entry), folder = isDir(file);
      if (folder) { if (kind !== "skill" || depth < 2) this.walk(file, kind, [...at, entry], label, depth + 1); continue; }
      if (kind === "skill" ? !/^skill\.md$/i.test(entry) || !at.length : !/\.md$/i.test(entry)) continue;
      if (this.found.length >= MAX_ITEMS) { this.truncated = true; return; }
      const text = readText(file);
      if (text === null) { this.truncated = true; continue; }
      const item = parseItem(text), asSkill = /^skill\.md$/i.test(entry);
      const base = kind === "agent" ? item.name ?? entry.replace(/\.md$/i, "") : (kind === "skill" || asSkill ? at : [...at, entry.replace(/\.md$/i, "")]).join(":");
      this.found.push({ kind, name: base, description: item.description, source: `${label}.claude/${kind}s/${[...at, entry].join("/")}`, power: item.powers.length > 0, powers: item.powers, shell: ownShell(text) });
    }
  }
}

/** "fresh" looks again now, "known" takes the last look of any age, otherwise one of the last half minute. */
export type Walk = "fresh" | "known";
const walks = new Map<string, { at: number; dirs: string[]; truncated: boolean }>();
/** Subfolders of `top` with a .claude folder of their own. */
async function nestedSetups(top: string, walk?: Walk): Promise<{ dirs: string[]; truncated: boolean }> {
  const cached = walks.get(pathKey(top));
  if (cached && walk !== "fresh" && (walk === "known" || Date.now() - cached.at < WALK_TTL_MS)) return cached;
  // Links are followed like the engine does, each target once. What lies behind them has a limit of its own: the engine
  // also asks for every folder with skills as it comes to it (skillDirsAbove).
  const out: string[] = [], links = new Set([pathKey(real(top))]), linked = new Set<string>();
  let linkBudget = MAX_LINKED_DIRS;
  const list = async (d: string) => {
    const names: string[] = [];
    for (const e of await fs.promises.readdir(d, { withFileTypes: true }).catch(() => [])) {
      if (e.isDirectory()) { names.push(e.name); continue; }
      if (!e.isSymbolicLink()) continue;
      const full = path.join(d, e.name), to = await fs.promises.realpath(full).catch(() => null);
      if (!to || /^[\\/]{2}/.test(to) || !isDir(to)) continue;
      if (e.name !== ".claude") {
        if (links.has(pathKey(to)) || path.dirname(to) === to) continue;
        links.add(pathKey(to));
        linked.add(full);
      }
      names.push(e.name);
    }
    return names;
  };
  let level = [top], count = 0, truncated = false;
  while (level.length && !truncated) {
    const next: string[] = [];
    for (let i = 0; i < level.length && !truncated; i += 64) {
      const part = level.slice(i, i + 64), names = await Promise.all(part.map(list));
      count += part.length;
      if (count > MAX_WALK_DIRS) truncated = true;
      part.forEach((dir, j) => names[j].forEach((name) => {
        if (name === ".claude") { if (!same(dir, top)) out.push(dir); return; }
        if (name === ".git") return;
        const full = path.join(dir, name);
        if (linked.has(dir) || linked.has(full)) { if (--linkBudget < 0) return; linked.add(full); }
        // Packages: their own top folders only, or every project with dependencies would be too large.
        if (path.basename(dir) === "node_modules" && !name.startsWith("@")) { if (isDir(path.join(full, ".claude"))) out.push(full); return; }
        if (path.basename(path.dirname(dir)) === "node_modules" && path.basename(dir).startsWith("@")) { if (isDir(path.join(full, ".claude"))) out.push(full); return; }
        next.push(full);
      }));
    }
    level = next;
  }
  const result = { at: Date.now(), dirs: out.sort(), truncated };
  walks.set(pathKey(top), result);
  if (walks.size > 50) walks.delete(walks.keys().next().value as string);
  return result;
}
export const forgetWalks = () => walks.clear();

/** Folders with skills between a file and the outermost of these folders it is in: the engine loads them when a tool touches the file. */
export function skillDirsAbove(file: string, roots: string[]): string[] {
  const out: string[] = [], top = roots.filter((r) => pathKey(file).startsWith(pathKey(r).replace(/[\\/]$/, "") + path.sep)).sort((a, b) => pathKey(a).length - pathKey(b).length)[0];
  if (top) for (let at = path.dirname(path.resolve(file)); !same(at, top); at = path.dirname(at)) if (isDir(path.join(at, ".claude", "skills"))) out.push(at);
  return out;
}

/** The working folder and its parents the engine looks into, nearest first. */
function setupDirs(cwd: string, repo: ReturnType<typeof repositoryOf>, home: string | null): string[] {
  const out = [path.resolve(cwd)];
  for (let at = out[0]; !(repo && same(at, repo.top)); ) {
    const up = path.dirname(at);
    if (up === at || (home && same(up, home))) break;
    out.push(at = up);
  }
  return out;
}

export async function scanFolderSetup(cwd: string, opts: { additionalDirectories?: string[]; home?: string | null; walk?: Walk; skillDirs?: string[] } = {}): Promise<FolderSetup> {
  const at = path.resolve(cwd), repo = repositoryOf(at), root = repo?.main ?? at, items = new Collector(root);
  const looked = [];
  for (const dir of [at, ...(opts.additionalDirectories ?? [])]) if (!/^[\\/]{2}/.test(dir) && isDir(dir)) looked.push({ dir, nested: await nestedSetups(dir, opts.walk) });
  // Nothing is awaited from here on: what is returned is how the files are now, not how they were before the walk.
  const settings = readSettings(at, "settings.json"), localSettings = readSettings(at, "settings.local.json");
  const label = (dir: string) => (same(dir, at) ? "" : `${slash(path.relative(at, dir))}/`);
  for (const dir of setupDirs(at, repo, opts.home ?? null)) items.addDir(dir, label(dir));
  if (repo && !same(repo.main, repo.top)) items.addDir(repo.main, `${path.basename(repo.main)}/`);
  // Folders with skills the engine came to in the meantime, also those the walk below does not reach.
  for (const dir of opts.skillDirs ?? []) items.addDir(dir, label(dir), ["skill"]);
  let truncated = false;
  for (const { dir, nested } of looked) {
    if (!same(dir, at)) items.addDir(dir, `${path.basename(dir)}/`);
    truncated ||= nested.truncated;
    for (const d of nested.dirs) items.addDir(d, `${same(dir, at) ? "" : `${path.basename(dir)}/`}${slash(path.relative(dir, d))}/`, ["skill"]);
  }
  truncated ||= items.truncated;
  const live = [settings, localSettings].filter((s) => s.blockedKeys.length === 0);
  const ofSettings = live.flatMap((s) => [...(s.raw ? [`hooks\0${s.raw}`] : []), ...s.allow.map((r) => `allow\0${r}`), ...s.directories.map((d) => `dir\0${d}`)]);
  const ofItems = [
    ...items.found.filter((i) => i.power).map((i) => `${i.kind}\0${i.name}\0${i.powers.join("\n")}`),
    ...(truncated ? ["truncated"] : [])
  ], powers = [...ofSettings, ...ofItems].sort();
  const credentialSettings = live.some((s) => s.hooks.some((h) => h.credential)), credentialItems = items.found.some((i) => i.shell.hooks);
  const strip = ({ raw: _raw, ...part }: SettingsPart & { raw: string }): SettingsPart => part;
  return {
    cwd: at, root, settings: strip(settings), localSettings: strip(localSettings), truncated, unlisted: items.truncated,
    items: items.found.map(({ powers: _powers, shell: _shell, ...item }) => item),
    credentialHooks: credentialSettings || credentialItems, credentialSettings, credentialItems,
    credentialShell: items.found.some((i) => i.shell.commands),
    needsTrust: powers.length > 0 || items.found.length > 0,
    fingerprint: sha(powers.join("\n")),
    powers: [...new Set(powers.map(sha))],
    settingsPowers: ofSettings.map(sha), itemPowers: ofItems.map(sha)
  };
}
