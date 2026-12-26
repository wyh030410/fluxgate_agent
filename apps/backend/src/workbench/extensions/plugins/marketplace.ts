// Plugin marketplaces the user added: a repository (one fetched commit) or a folder. They are fetched on the
// user's action, and once a day to see what is new (update-checks.ts). A chosen plugin goes through the same preview, hash check and copy as one from a folder.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { newUuid, nowIso } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import type { GitSource } from "./git-source";
import type { PluginsManager } from "./manager";
import type { PluginDependency } from "./extras";
import { mayInstallByItself } from "./update-safety";
import { satisfies } from "./version-range";
import { type Catalogue, type CatalogueItem, type PluginEntry, isReservedFor, parseMarketplaceSource, readCatalogue } from "./marketplace-format";
import { isInside2, refuse, removeManagedDir } from "./snapshot";

interface Row { id: string; account_id: string; name: string; kind: "github" | "git" | "folder"; label: string; url: string | null; ref: string | null; commit_sha: string | null; root_dir: string; added_at: string; updated_at: string; auto_update: number; checked_at: string | null }
interface Db { prepare(sql: string): { get(...a: unknown[]): any; all(...a: unknown[]): any[]; run(...a: unknown[]): any } }
interface Plugin { id: string; name: string; source: string; version: string; contentHash: string; commit: string | null; scope: string; projectId: string | null; enabledHookIds: string[]; components: Component[]; installDir: string; enabled: boolean; options: unknown[]; dependencies: PluginDependency[]; update: { available?: boolean } | null }
interface Component { kind: string; name?: string; id?: string; event?: string; matcher?: string; command?: string; url?: string; transport?: string; args?: string[]; env?: { key: string; value: string | null; masked: string | null }[]; digest?: string; sends?: string[]; supported: boolean }
export interface PluginOrigin { dir: string; key: string; commit: string | null; entry: PluginEntry }
interface Preview { contentHash: string; name: string; version: string; components: Component[]; options: unknown[]; dependencies: PluginDependency[] }
/** A plugin another one needs. `install`: comes along; `ok` / `off`: is there; the rest keeps the plugin from working. */
export interface Need extends PluginDependency { state: "ok" | "off" | "install" | "missing" | "marketplace" | "version"; key?: string; marketplaceId?: string; preview?: Preview }
type Manager = InstanceType<typeof PluginsManager>;
export interface MarketplaceOptions { db: Db; dataDir: string; plugins: () => Manager; git: GitSource; allowed?: (accountId: string) => boolean; log?: (message: string, fields?: unknown) => void }

const summary = (r: Row, c: Catalogue | null, problem: string | null) => ({ id: r.id, name: r.name, kind: r.kind, label: r.label, commit: r.commit_sha, owner: c?.owner ?? null, description: c?.description ?? null, pluginCount: c?.plugins.length ?? 0, updatedAt: r.updated_at, checkedAt: r.checked_at, autoUpdate: r.auto_update === 1, problem });
const labelOf = (c: Component) => c.kind === "hook" ? `${c.event}${c.matcher ? ` · ${c.matcher}` : ""}: ${c.command}${(c.sends ?? []).map((n) => ` · $${n}`).join("")}` : c.kind === "mcp" ? `${c.name}: ${[c.command ?? c.url ?? "", ...c.args ?? []].join(" ")}${(c.env ?? []).map((p) => ` · ${p.key}=${p.value ?? p.masked}`).join("")}` : c.kind === "lsp" && c.command ? `${c.name}: ${[c.command, ...c.args ?? []].join(" ")}` : `${c.name}`;
const identity = (c: Component) => c.kind === "hook" || c.kind === "lsp" ? `${c.kind}:${c.id}` : c.kind === "mcp" ? `mcp:${c.name}:${c.transport}:${c.digest ?? ""}` : `${c.kind}:${c.name}`;

export class PluginMarketplaces {
  private running = new Map<string, Promise<unknown>>();
  private root: string;
  constructor(private opts: MarketplaceOptions) {
    this.root = path.resolve(opts.dataDir);
    opts.plugins(); // creates the tables
    fs.mkdirSync(this.root, { recursive: true });
    // What an interrupted fetch left.
    for (const d of fs.readdirSync(this.root)) if (d.startsWith(".staging-")) removeManagedDir(path.join(this.root, d), this.root);
  }
  private rows(accountId: string): Row[] {
    return this.opts.db.prepare("SELECT * FROM workbench_plugin_marketplaces WHERE account_id = ? ORDER BY name").all(accountId);
  }
  private row(accountId: string, id: string): Row {
    const r = this.opts.db.prepare("SELECT * FROM workbench_plugin_marketplaces WHERE id = ? AND account_id = ?").get(id, accountId) as Row | undefined;
    if (!r) throw new WorkbenchError("EXTENSION_NOT_FOUND", "marketplace not found", { hint: "marketplace_not_found" });
    return r;
  }
  private assertAllowed(accountId: string) {
    if (this.opts.allowed && !this.opts.allowed(accountId)) throw new WorkbenchError("FORBIDDEN", "customization is restricted by managed policy", { hint: "policy_disabled" });
  }
  /** One change of a marketplace at a time: two fetches must not replace the same folder. */
  private async alone<T>(key: string, work: () => Promise<T>): Promise<T> {
    const before = this.running.get(key) ?? Promise.resolve(), mine = before.catch(() => {}).then(work);
    this.running.set(key, mine);
    try {
      return await mine;
    } finally {
      if (this.running.get(key) === mine) this.running.delete(key);
    }
  }
  private staging = () => path.join(this.root, `.staging-${newUuid()}`);
  private home = (r: { id: string }) => path.join(this.root, r.id);

  /** The marketplaces with everything they offer, read from the fetched copy (or the folder). */
  list(accountId: string) {
    const installed = this.opts.plugins().list(accountId, null) as unknown as Plugin[], plugins: unknown[] = [];
    const marketplaces = this.rows(accountId).map((r) => {
      let c: Catalogue | null = null, problem: string | null = null;
      try {
        c = readCatalogue(r.root_dir);
      } catch (err) {
        problem = err instanceof WorkbenchError ? (err as { hint?: string }).hint ?? "marketplace_file_invalid" : "marketplace_file_invalid";
      }
      for (const { entry: _e, source: _s, ...p } of c?.plugins ?? []) plugins.push({ ...p, marketplaceId: r.id, marketplace: r.name, installed: installed.filter((i) => i.source === `${p.name}@${r.name}`).map((i) => ({ pluginId: i.id, scope: i.scope, projectId: i.projectId, version: i.version })) });
      return summary(r, c, problem);
    });
    return { marketplaces, plugins };
  }

  async add(accountId: string, input: { source?: string; folder?: string }) {
    this.assertAllowed(accountId);
    if (input.folder) {
      const dir = (this.opts.plugins() as any).resolveSource(input.folder) as string, st = fs.lstatSync(dir, { throwIfNoEntry: false });
      if (!st?.isDirectory() || st.isSymbolicLink()) throw refuse("plugin_contains_link", "choose the real folder");
      const c = readCatalogue(dir);
      return this.save(accountId, c, { kind: "folder", label: dir, url: null, ref: null, commit: null, dir });
    }
    const src = parseMarketplaceSource(input.source), stage = this.staging();
    try {
      const commit = await this.opts.git.download(src, stage), c = readCatalogue(stage);
      return this.save(accountId, c, { ...src, commit, dir: stage });
    } finally {
      removeManagedDir(stage, this.root);
    }
  }
  private save(accountId: string, c: Catalogue, src: { kind: Row["kind"]; label: string; url: string | null; ref: string | null; commit: string | null; dir: string }) {
    this.checkName(c.name, src);
    if (this.rows(accountId).some((r) => r.name.toLowerCase() === c.name.toLowerCase())) throw refuse("marketplace_exists", "a marketplace with this name was already added");
    const id = newUuid(), now = nowIso();
    let dir = src.dir;
    if (src.kind !== "folder") {
      dir = path.join(this.home({ id }), "repo");
      fs.mkdirSync(path.dirname(dir), { recursive: true });
      fs.renameSync(src.dir, dir);
    }
    this.opts.db.prepare("INSERT INTO workbench_plugin_marketplaces (id, account_id, name, kind, label, url, ref, commit_sha, root_dir, added_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(id, accountId, c.name, src.kind, src.label, src.url, src.ref, src.commit, dir, now, now);
    return summary(this.row(accountId, id), c, null);
  }
  private checkName(name: string, src: { url: string | null }) {
    if (isReservedFor(name, src)) throw refuse("marketplace_name_reserved", "this name belongs to the official marketplaces");
  }

  /** Fetch the marketplace again. Tells which of its installed plugins have changed. */
  async refresh(accountId: string, id: string) {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      const r = await this.fetchAgain(accountId, id), updates = await this.compareAll(accountId, r);
      return { marketplace: summary(this.row(accountId, id), readCatalogue(r.root_dir), null), updates };
    });
  }
  /** Which installed plugins of a marketplace have another version there; remembered with the plugin. */
  private async compareAll(accountId: string, r: Row): Promise<string[]> {
    const updates: string[] = [], store = (this.opts.plugins() as any).store;
    for (const p of this.installedFrom(accountId, r)) {
      try {
        const origin = await this.locate(r, p.source, false), available = origin ? (this.opts.plugins() as any).preview(p.source, origin).contentHash !== p.contentHash : await this.changedElsewhere(r, p);
        if (available) updates.push(p.id);
        if (available !== !!p.update?.available) store.setUpdate(p.id, available ? { available: true } : null);
      } catch (err) {
        this.opts.log?.("update not compared", { pluginId: p.id, error: String((err as Error)?.message ?? err) });
      }
    }
    this.opts.db.prepare("UPDATE workbench_plugin_marketplaces SET checked_at = ? WHERE id = ?").run(nowIso(), r.id);
    return updates;
  }
  /** Marketplaces that were not looked at for `ageMs`. */
  due(accountId: string, ageMs: number): string[] {
    if (this.opts.allowed && !this.opts.allowed(accountId)) return [];
    return this.rows(accountId).filter((r) => !(Date.now() - Date.parse(r.checked_at ?? r.updated_at) < ageMs)).map((r) => r.id);
  }
  setAutoUpdate(accountId: string, id: string, enabled: boolean) {
    this.assertAllowed(accountId);
    this.row(accountId, id);
    this.opts.db.prepare("UPDATE workbench_plugin_marketplaces SET auto_update = ? WHERE id = ?").run(enabled ? 1 : 0, id);
    return { marketplaceId: id, autoUpdate: enabled };
  }
  /**
   * The daily look. Fetches only when the repository has moved. In a marketplace the user allowed it for, updates of
   * plugins without anything that runs are installed when only texts change (update-safety.ts); the answer lists the versions they replaced.
   */
  async look(accountId: string, id: string): Promise<{ pluginId: string; retiredDir: string }[]> {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      let r = this.row(accountId, id);
      if (r.kind !== "folder" && await this.opts.git.head({ url: r.url!, ref: r.ref, sha: null }, this.root) !== r.commit_sha) r = await this.fetchAgain(accountId, id);
      const updates = await this.compareAll(accountId, r), done: { pluginId: string; retiredDir: string }[] = [], plugins = this.opts.plugins() as any;
      if (this.row(accountId, id).auto_update === 1) for (const pluginId of updates) {
        try {
          const plugin = plugins.get(accountId, pluginId) as Plugin | null, origin = plugin && await this.locate(r, plugin.source, true);
          if (!plugin || !origin) continue;
          const check = this.compare(plugin, origin);
          if (!check.available || !mayInstallByItself(check, plugin.components, path.join(plugin.installDir, "files"), origin.dir)) continue;
          done.push({ pluginId, retiredDir: plugins.update(accountId, pluginId, check.preview!.contentHash, origin).retiredDir });
          plugins.store.setUpdate(pluginId, { updatedAt: nowIso() });
        } catch (err) {
          this.opts.log?.("update not installed", { pluginId, error: String((err as Error)?.message ?? err) });
        }
      }
      this.dropCache(r);
      return done;
    });
  }
  private async fetchAgain(accountId: string, id: string): Promise<Row> {
    const r = this.row(accountId, id);
    let commit: string | null = null;
    if (r.kind === "folder") {
      if (readCatalogue(r.root_dir).name !== r.name) throw refuse("marketplace_renamed", "the marketplace has another name now");
    } else {
      const stage = this.staging(), repo = path.join(this.home(r), "repo"), old = path.join(this.home(r), `old-${newUuid().slice(0, 8)}`);
      try {
        commit = await this.opts.git.download({ url: r.url!, ref: r.ref, sha: null }, stage);
        if (readCatalogue(stage).name !== r.name) throw refuse("marketplace_renamed", "the marketplace has another name now");
        this.row(accountId, id); // removed meanwhile?
        if (fs.existsSync(repo)) fs.renameSync(repo, old);
        try {
          fs.renameSync(stage, repo);
        } catch (err) {
          if (fs.existsSync(old)) fs.renameSync(old, repo);
          throw err;
        }
      } finally {
        removeManagedDir(stage, this.root);
        removeManagedDir(old, this.root);
      }
    }
    this.opts.db.prepare("UPDATE workbench_plugin_marketplaces SET commit_sha = ?, updated_at = ? WHERE id = ?").run(commit, nowIso(), id);
    return this.row(accountId, id);
  }
  private installedFrom(accountId: string, r: Row): Plugin[] {
    return (this.opts.plugins().list(accountId, null) as unknown as Plugin[]).filter((p) => p.source.endsWith(`@${r.name}`) && !path.isAbsolute(p.source));
  }
  /** A plugin that lives in a repository of its own: the commit the marketplace names, or its branch now, is not the installed one. */
  private async changedElsewhere(r: Row, p: Plugin): Promise<boolean> {
    const s = readCatalogue(r.root_dir).plugins.find((i) => `${i.name}@${r.name}` === p.source)?.source;
    if (s?.kind !== "git") return false;
    const now = s.sha ?? await this.opts.git.head(s, this.root);
    return !!now && now !== p.commit;
  }

  /** Removing a marketplace uninstalls what came from it, as in Claude Code. */
  async remove(accountId: string, id: string) {
    return this.alone(id, async () => {
      const r = this.row(accountId, id), removed = this.installedFrom(accountId, r).map((p) => p.id);
      for (const pluginId of removed) this.opts.plugins().uninstall(accountId, pluginId);
      this.opts.db.prepare("DELETE FROM workbench_plugin_marketplaces WHERE id = ?").run(id);
      // A folder the user chose is only read; `home` exists for fetched ones.
      removeManagedDir(this.home(r), this.root);
      return { removed };
    });
  }

  /**
   * The folder of one plugin. One that lives in another repository is fetched when `fetch` says so ("cached": only if the
   * copy from the preview is gone); without fetching the answer is null.
   */
  private async locate(r: Row, key: string, fetch: boolean | "cached"): Promise<PluginOrigin | null> {
    const item = readCatalogue(r.root_dir).plugins.find((i) => `${i.name}@${r.name}` === key) as CatalogueItem | undefined;
    if (!item) throw new WorkbenchError("EXTENSION_NOT_FOUND", "the marketplace no longer has this plugin", { hint: "marketplace_plugin_gone" });
    if (!item.source) throw refuse(item.problem ?? "invalid_source", "this plugin cannot be installed");
    let repo = r.root_dir, commit = r.commit_sha;
    const s = item.source;
    if (s.kind === "git") {
      if (!fetch) return null;
      const cache = path.join(this.home(r), "plugins", crypto.createHash("sha256").update(JSON.stringify([item.name, s.url, s.ref, s.sha])).digest("hex").slice(0, 24)), head = path.join(cache, "commit");
      if (fetch !== "cached" || !fs.existsSync(head)) {
        removeManagedDir(cache, this.root);
        fs.writeFileSync(head, await this.opts.git.download(s, path.join(cache, "repo")));
      }
      repo = path.join(cache, "repo");
      commit = fs.readFileSync(head, "utf8");
    }
    const dir = s.path ? path.join(repo, ...s.path.split("/")) : repo;
    if (dir !== repo && !isInside2(dir, repo)) throw refuse("path_outside_marketplace", "the plugin is outside the marketplace");
    if (!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) throw new WorkbenchError("EXTENSION_NOT_FOUND", "plugin folder not found", { hint: "marketplace_plugin_missing_folder" });
    // A folder above the plugin may be a link as well: then the real place is somewhere else.
    if (dir !== repo && !isInside2(fs.realpathSync(dir), fs.realpathSync(repo))) throw refuse("plugin_contains_link", "plugin folder is a link");
    if (repo !== r.root_dir || r.kind !== "folder") if (await this.opts.git.hasLinks(repo, s.path || null)) throw refuse("plugin_contains_link", "plugin contains links");
    return { dir, key, commit, entry: item.entry };
  }
  private dropCache(r: Row) {
    removeManagedDir(path.join(this.home(r), "plugins"), this.root);
  }
  async preview(accountId: string, id: string, name: string, projectId: string | null = null) {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      const r = this.row(accountId, id), origin = (await this.locate(r, `${name}@${r.name}`, true))!;
      const preview = (this.opts.plugins() as any).preview(origin.key, origin) as Preview;
      return { ...preview, commit: origin.commit, needs: (await this.needs(accountId, r, preview, projectId, true, new Set([origin.key]))).map((n) => n.preview ? { ...n, preview: { ...n.preview, options: undefined } } : n) };
    });
  }
  /** What a plugin needs, the deepest first: that is the order in which it is installed. */
  private async needs(accountId: string, r: Row, plugin: Preview, projectId: string | null, fetch: true | "cached", seen: Set<string>): Promise<Need[]> {
    const out: Need[] = [], installed = (this.opts.plugins().list(accountId, projectId) as unknown as Plugin[]).filter((p) => p.scope !== "project" || p.projectId === projectId);
    for (const d of plugin.dependencies) {
      const row = d.marketplace ? this.rows(accountId).find((x) => x.name === d.marketplace) : r, key = `${d.name}@${row?.name ?? d.marketplace}`;
      if (!row) { out.push({ ...d, state: "marketplace" }); continue; }
      if (seen.has(key)) continue;
      seen.add(key);
      if (seen.size > 20) throw refuse("plugin_too_large", "the plugin needs too many others");
      const have = installed.find((p) => p.source === key), need = { ...d, key, marketplaceId: row.id };
      if (have) { out.push({ ...need, state: d.version && !satisfies(have.version, d.version) ? "version" : have.enabled ? "ok" : "off" }); continue; }
      try {
        const origin = (await this.locate(row, key, fetch))!, preview = { ...(this.opts.plugins() as any).preview(key, origin), commit: origin.commit } as Preview;
        if (d.version && !satisfies(preview.version, d.version)) { out.push({ ...need, state: "version" }); continue; }
        out.push(...await this.needs(accountId, row, preview, projectId, fetch, seen), { ...need, state: "install", preview });
      } catch (err) {
        if ((err as { code?: string }).code === "NETWORK_ERROR" || (err as { hint?: string }).hint === "plugin_too_large") throw err;
        out.push({ ...need, state: "missing" });
      }
    }
    return out;
  }
  /** `along`: the plugins it needs that the user saw in the preview, each with its content hash. */
  async install(accountId: string, id: string, name: string, scope: string, projectId: string | null, expectedContentHash: string, along: { key: string; expectedContentHash: string }[] = []) {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      const r = this.row(accountId, id), origin = (await this.locate(r, `${name}@${r.name}`, "cached"))!;
      const plugins = this.opts.plugins() as any, needs = await this.needs(accountId, r, plugins.preview(origin.key, origin), scope === "project" ? projectId : null, "cached", new Set([origin.key]));
      const broken = needs.find((n) => ["missing", "marketplace", "version"].includes(n.state)), come = needs.filter((n) => n.state === "install"), done: string[] = [];
      if (broken) throw refuse("plugin_dependency_missing", `needs ${broken.name}, which cannot be installed`);
      if (come.length !== along.length || come.some((n) => along.find((a) => a.key === n.key)?.expectedContentHash !== n.preview!.contentHash)) throw refuse("plugin_source_changed", "the plugins it needs are not the ones of the preview");
      try {
        for (const n of come) {
          const row = this.row(accountId, n.marketplaceId!), from = (await this.locate(row, n.key!, "cached"))!;
          done.push(plugins.install(accountId, n.key, undefined, scope, projectId, n.preview!.contentHash, from).id);
          if (row.id !== r.id) this.dropCache(row);
        }
        const plugin = plugins.install(accountId, origin.key, undefined, scope, projectId, expectedContentHash, origin);
        this.dropCache(r);
        return { ...plugins.get(accountId, plugin.id), along: done.map((i) => plugins.get(accountId, i)) };
      } catch (err) {
        // All or nothing: what was only there for this plugin goes again.
        for (const i of done) plugins.uninstall(accountId, i);
        throw err;
      }
    });
  }

  private installed(accountId: string, pluginId: string): { plugin: Plugin; row: Row | null } {
    const plugin = this.opts.plugins().get(accountId, pluginId) as unknown as Plugin | null;
    if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
    if (path.isAbsolute(plugin.source)) return { plugin, row: null };
    const row = this.rows(accountId).find((r) => plugin.source.endsWith(`@${r.name}`));
    if (!row) throw new WorkbenchError("EXTENSION_NOT_FOUND", "the marketplace of this plugin was removed", { hint: "marketplace_not_found" });
    return { plugin, row };
  }
  /** What the plugin's source holds now, compared with the installed copy. */
  async checkUpdate(accountId: string, pluginId: string) {
    this.assertAllowed(accountId);
    const { plugin, row } = this.installed(accountId, pluginId);
    if (!row) return this.compare(plugin, null);
    return this.alone(row.id, async () => {
      const r = await this.fetchAgain(accountId, row.id), check = this.compare(plugin, await this.locate(r, plugin.source, true));
      if (check.available !== !!plugin.update?.available) (this.opts.plugins() as any).store.setUpdate(plugin.id, check.available ? { available: true } : null);
      return check;
    });
  }
  private compare(plugin: Plugin, origin: PluginOrigin | null) {
    const plugins = this.opts.plugins() as any, preview = plugins.preview(plugin.source, origin) as Preview;
    if (preview.contentHash === plugin.contentHash) return { available: false };
    const before = new Set(plugin.components.map(identity)), after = new Set(preview.components.map(identity));
    const added = preview.components.filter((c) => !before.has(identity(c))), removed = plugin.components.filter((c) => !after.has(identity(c))), brief = (c: Component) => ({ kind: c.kind, label: labelOf(c) });
    return {
      available: true, preview: { ...preview, commit: origin?.commit ?? null, needs: plugins.needsOf({ ...plugin, dependencies: preview.dependencies }) }, fromVersion: plugin.version, renamed: preview.name === plugin.name ? null : { from: plugin.name, to: preview.name }, added: added.map(brief), removed: removed.map(brief),
      runsChanged: [...added, ...removed].some((c) => c.kind === "hook" || c.kind === "mcp" || c.kind === "lsp"), hooksKept: plugin.enabledHookIds.filter((h) => after.has(`hook:${h}`)).length,
      setupChanged: JSON.stringify([preview.options, preview.dependencies]) !== JSON.stringify([plugin.options, plugin.dependencies])
    };
  }
  async update(accountId: string, pluginId: string, expectedContentHash: string) {
    this.assertAllowed(accountId);
    const { plugin, row } = this.installed(accountId, pluginId);
    if (!row) return this.opts.plugins().update(accountId, plugin.id, expectedContentHash);
    return this.alone(row.id, async () => {
      const done = this.opts.plugins().update(accountId, plugin.id, expectedContentHash, await this.locate(row, plugin.source, "cached"));
      this.dropCache(row);
      return done;
    });
  }
}
