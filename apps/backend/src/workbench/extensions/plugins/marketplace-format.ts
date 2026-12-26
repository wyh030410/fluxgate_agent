// Plugin marketplaces: how the user may write a source, and what .claude-plugin/marketplace.json may contain. No I/O
// besides reading that one file. Format: https://code.claude.com/docs/en/plugin-marketplaces
import fs from "node:fs";
import path from "node:path";
import { isDir, isFile3, isObject5, isValidComponentName, readJson3, str12 } from "./installer";
import { isInside2, refuse } from "./snapshot";

export interface GitRef { url: string; ref: string | null; sha: string | null }
export type MarketplaceSource = ({ kind: "github" | "git"; label: string } & GitRef);
/** What a marketplace entry says about the plugin's parts; the installer reads it together with plugin.json. */
export interface PluginEntry {
  name: string; version?: string; description?: string; author?: string; license?: string; strict: boolean;
  commands?: unknown; agents?: unknown; skills?: unknown; hooks?: unknown; mcpServers?: unknown; outputStyles?: unknown; lspServers?: unknown; dependencies?: unknown;
}
export type EntrySource = { kind: "path"; path: string } | ({ kind: "git"; path: string | null } & GitRef);
export interface CatalogueItem {
  name: string; description: string | null; version: string | null; author: string | null; category: string | null; homepage: string | null; keywords: string[];
  sourceText: string; source: EntrySource | null; problem: string | null; entry: PluginEntry;
}
export interface Catalogue { name: string; owner: string | null; description: string | null; plugins: CatalogueItem[] }

export const OFFICIAL_MARKETPLACE = "anthropics/claude-plugins-official";
/** Names only repositories of github.com/anthropics may use, as in Claude Code: a copy must not pose as the official one. */
const RESERVED = new Set(["claude-code-marketplace", "claude-code-plugins", "claude-plugins-official", "claude-plugins-community", "anthropic-marketplace", "anthropic-plugins", "agent-skills", "anthropic-agent-skills", "knowledge-work-plugins", "life-sciences"]);
const MAX_CATALOGUE_BYTES = 4 * 1024 * 1024, MAX_PLUGINS = 2000;
const REPO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/;
const REF = /^(?!-)(?!.*(?:\.\.|@\{|\/\/))[A-Za-z0-9._/-]{1,200}$/, SHA = /^[0-9a-f]{40}$/i;

/** An address git may fetch from: https and ssh, plain http only on this computer. Returns null or the reason. */
export function gitUrlProblem(raw: string): string | null {
  if (/[\s\0-\x1f\x7f]/.test(raw) || raw.startsWith("-")) return "marketplace_source_invalid";
  if (/^[A-Za-z0-9._-]+@[A-Za-z0-9][A-Za-z0-9.-]*:(?![/\\]{2})[^\\]+$/.test(raw)) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return "marketplace_source_invalid";
  }
  if (!/^[A-Za-z0-9[]/.test(u.hostname) || u.search || u.hash) return "marketplace_source_invalid";
  if (u.password || u.protocol !== "ssh:" && u.username) return "marketplace_credentials_in_url";
  if (u.protocol === "https:" || u.protocol === "ssh:") return null;
  if (u.protocol === "http:") return ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname) ? null : "marketplace_https_required";
  return "marketplace_source_invalid";
}
const githubUrl = (repo: string) => `https://github.com/${repo.replace(/\.git$/, "")}.git`;
function checkedRef(ref: string | undefined): string | null {
  if (ref === undefined || ref === "") return null;
  if (!REF.test(ref)) throw refuse("marketplace_source_invalid", "invalid branch or tag");
  return ref;
}
/** What the user typed: owner/repo, owner/repo@ref, or a git address, optionally with #ref. */
export function parseMarketplaceSource(text: unknown): MarketplaceSource {
  if (typeof text !== "string" || !text.trim() || text.length > 1000) throw refuse("marketplace_source_invalid", "source is required");
  const raw = text.trim(), short = /^([^@#\s]+)(?:[@#](\S+))?$/.exec(raw);
  if (short && REPO.test(short[1])) {
    const ref = checkedRef(short[2]), repo = short[1].replace(/\.git$/, "");
    return { kind: "github", url: githubUrl(repo), ref, sha: null, label: ref ? `${repo}@${ref}` : repo };
  }
  if (/^(?:[A-Za-z]:[\\/]|[\\/.~])/.test(raw)) throw refuse("marketplace_pick_folder", "folders are chosen with the folder picker");
  const hash = raw.indexOf("#"), url = hash < 0 ? raw : raw.slice(0, hash), problem = gitUrlProblem(url);
  if (problem) throw refuse(problem, "not a usable git address");
  if (/\.json$/i.test(url)) throw refuse("marketplace_json_url", "the address of a file is not supported");
  return { kind: "git", url, ref: hash < 0 ? null : checkedRef(raw.slice(hash + 1)), sha: null, label: raw };
}
export function isReservedFor(name: string, source: { url?: string | null }): boolean {
  return RESERVED.has(name.toLowerCase()) && !/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)anthropics\//i.test(source.url ?? "");
}

/** Where a plugin of the catalogue comes from. `problem` names why it cannot be installed. */
function entrySource(raw: unknown, pluginRoot: string): { source: EntrySource | null; text: string; problem: string | null } {
  const bad = (problem: string, text = "") => ({ source: null, text, problem });
  if (typeof raw === "string") {
    const rel = raw.trim();
    if (!rel || path.isAbsolute(rel) || /^[\\/]|^[A-Za-z]:|\0/.test(rel) || rel.split(/[\\/]/).includes("..")) return bad("path_outside_marketplace", rel.slice(0, 200));
    const joined = /^\.[\\/]?/.test(rel) || !pluginRoot ? rel : `${pluginRoot}/${rel}`, clean = joined.split(/[\\/]/).filter((p) => p && p !== ".").join("/");
    return { source: { kind: "path", path: clean }, text: `./${clean}`, problem: null };
  }
  if (!isObject5(raw)) return bad("invalid_source");
  const o = raw as Record<string, unknown>, type = o.source, ref = str12(o.ref, 200) ?? null, sha = str12(o.sha, 64) ?? null;
  if (type === "npm" || type === "pip") return bad("package_source_not_supported", `${String(type)}: ${str12(o.package, 200) ?? ""}`);
  let url = type === "github" ? str12(o.repo, 200) : type === "url" || type === "git-subdir" ? str12(o.url, 1000) : undefined;
  if (!url) return bad("invalid_source");
  if (REPO.test(url)) url = githubUrl(url);
  else if (type === "github") return bad("invalid_source", url);
  if (gitUrlProblem(url) || ref && !REF.test(ref) || sha && !SHA.test(sha)) return bad("invalid_source", url);
  let sub: string | null = null;
  if (type === "git-subdir" || o.path !== undefined) {
    const rel = str12(o.path, 500);
    if (!rel || path.isAbsolute(rel) || /^[\\/]|^[A-Za-z]:/.test(rel) || rel.split(/[\\/]/).includes("..")) return bad("path_outside_marketplace", url);
    sub = rel.split(/[\\/]/).filter((p) => p && p !== ".").join("/") || null;
  }
  return { source: { kind: "git", url, ref, sha: sha?.toLowerCase() ?? null, path: sub }, text: url.replace(/^https:\/\//, "").replace(/\.git$/, "") + (sub ? `/${sub}` : ""), problem: null };
}
const authorOf = (v: unknown) => typeof v === "string" ? str12(v, 200) : isObject5(v) ? str12((v as { name?: unknown }).name, 200) : undefined;

export function readCatalogue(root: string): Catalogue {
  const dir = path.join(root, ".claude-plugin"), file = path.join(dir, "marketplace.json");
  if (!isDir(root) || !isDir(dir) || !isFile3(file) || !isInside2(fs.realpathSync(file), fs.realpathSync(root))) throw refuse("marketplace_file_missing", "no .claude-plugin/marketplace.json found");
  let raw: Record<string, any>;
  try {
    raw = readJson3(file, MAX_CATALOGUE_BYTES);
  } catch {
    throw refuse("marketplace_file_invalid", "marketplace.json cannot be read");
  }
  if (!isObject5(raw) || !isValidComponentName(raw.name) || !Array.isArray(raw.plugins)) throw refuse("marketplace_file_invalid", "marketplace.json needs a name and a list of plugins");
  const pluginRoot = typeof raw.metadata?.pluginRoot === "string" ? raw.metadata.pluginRoot : "", seen = new Set<string>(), plugins: CatalogueItem[] = [];
  for (const p of raw.plugins.slice(0, MAX_PLUGINS)) {
    // A second plugin of the same name could not be told apart from the first.
    if (!isObject5(p) || !isValidComponentName(p.name) || seen.has(p.name)) continue;
    seen.add(p.name);
    const s = entrySource(p.source, pluginRoot), text = (v: unknown, max: number) => str12(v, max) ?? null;
    const entry: PluginEntry = { name: p.name, version: str12(p.version, 64), description: str12(p.description, 1000), author: authorOf(p.author), license: str12(p.license, 100), strict: p.strict !== false };
    for (const key of ["commands", "agents", "skills", "hooks", "mcpServers", "outputStyles", "lspServers", "dependencies"] as const) if (p[key] !== undefined) entry[key] = p[key];
    plugins.push({
      name: p.name, description: text(p.description, 1000), version: text(p.version, 64), author: authorOf(p.author) ?? null, category: text(p.category, 60),
      homepage: typeof p.homepage === "string" && /^https:\/\//.test(p.homepage) ? p.homepage.slice(0, 500) : null,
      keywords: [...Array.isArray(p.keywords) ? p.keywords : [], ...Array.isArray(p.tags) ? p.tags : []].filter((k): k is string => typeof k === "string").map((k) => k.slice(0, 60)).slice(0, 20),
      sourceText: s.text.slice(0, 300), source: s.source, problem: s.problem, entry
    });
  }
  return { name: raw.name, owner: authorOf(raw.owner) ?? null, description: str12(raw.metadata?.description, 500) ?? str12(raw.description, 500) ?? null, plugins };
}
