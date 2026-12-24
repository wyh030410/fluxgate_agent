// Plugin marketplaces the user added: a repository (one fetched commit) or a folder. Everything here happens on the user's
// action; nothing is fetched by itself. A chosen plugin goes through the same preview, hash check and copy as one from a folder.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { newUuid, nowIso } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import type { GitSource } from "./git-source";
import type { PluginsManager } from "./manager";
import { type Catalogue, type CatalogueItem, type PluginEntry, isReservedFor, parseMarketplaceSource, readCatalogue } from "./marketplace-format";
import { isInside2, refuse, removeManagedDir } from "./snapshot";

interface Row { id: string; account_id: string; name: string; kind: "github" | "git" | "folder"; label: string; url: string | null; ref: string | null; commit_sha: string | null; root_dir: string; added_at: string; updated_at: string }
interface Db { prepare(sql: string): { get(...a: unknown[]): any; all(...a: unknown[]): any[]; run(...a: unknown[]): any } }
interface Plugin { id: string; name: string; source: string; version: string; contentHash: string; commit: string | null; scope: string; projectId: string | null; enabledHookIds: string[]; components: Component[]; installDir: string }
interface Component { kind: string; name?: string; id?: string; event?: string; matcher?: string; command?: string; url?: string; transport?: string; args?: string[]; env?: { key: string; value: string | null; masked: string | null }[]; digest?: string; supported: boolean }
export interface PluginOrigin { dir: string; key: string; commit: string | null; entry: PluginEntry }
type Manager = InstanceType<typeof PluginsManager>;
export interface MarketplaceOptions { db: Db; dataDir: string; plugins: () => Manager; git: GitSource; allowed?: (accountId: string) => boolean; log?: (message: string, fields?: unknown) => void }

const summary = (r: Row, c: Catalogue | null, problem: string | null) => ({ id: r.id, name: r.name, kind: r.kind, label: r.label, commit: r.commit_sha, owner: c?.owner ?? null, description: c?.description ?? null, pluginCount: c?.plugins.length ?? 0, updatedAt: r.updated_at, problem });
const labelOf = (c: Component) => c.kind === "hook" ? `${c.event}${c.matcher ? ` · ${c.matcher}` : ""}: ${c.command}` : c.kind === "mcp" ? `${c.name}: ${[c.command ?? c.url ?? "", ...c.args ?? []].join(" ")}${(c.env ?? []).map((p) => ` · ${p.key}=${p.value ?? p.masked}`).join("")}` : `${c.name}`;
const identity = (c: Component) => c.kind === "hook" ? `hook:${c.id}` : c.kind === "mcp" ? `mcp:${c.name}:${c.transport}:${c.digest ?? ""}` : `${c.kind}:${c.name}`;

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
      const r = await this.fetchAgain(accountId, id), updates: string[] = [];
      for (const p of this.installedFrom(accountId, r)) {
        try {
          const origin = await this.locate(r, p.source, false);
          if (origin ? this.opts.plugins().preview(p.source, origin).contentHash !== p.contentHash : this.pinnedElsewhere(r, p)) updates.push(p.id);
        } catch (err) {
          this.opts.log?.("update not compared", { pluginId: p.id, error: String((err as Error)?.message ?? err) });
        }
      }
      return { marketplace: summary(r, readCatalogue(r.root_dir), null), updates };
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
  /** A plugin that lives in a repository of its own: the marketplace names a commit, and it is not the installed one. */
  private pinnedElsewhere(r: Row, p: Plugin): boolean {
    const s = readCatalogue(r.root_dir).plugins.find((i) => `${i.name}@${r.name}` === p.source)?.source;
    return s?.kind === "git" && !!s.sha && s.sha !== p.commit;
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
  async preview(accountId: string, id: string, name: string) {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      const r = this.row(accountId, id), origin = (await this.locate(r, `${name}@${r.name}`, true))!;
      return { ...this.opts.plugins().preview(origin.key, origin), commit: origin.commit };
    });
  }
  async install(accountId: string, id: string, name: string, scope: string, projectId: string | null, expectedContentHash: string) {
    this.assertAllowed(accountId);
    return this.alone(id, async () => {
      const r = this.row(accountId, id), origin = (await this.locate(r, `${name}@${r.name}`, "cached"))!;
      const plugin = this.opts.plugins().install(accountId, origin.key, undefined, scope, projectId, expectedContentHash, origin);
      this.dropCache(r);
      return plugin;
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
    const { plugin, row } = this.installed(accountId, pluginId), compare = (origin: PluginOrigin | null) => {
      const preview = this.opts.plugins().preview(plugin.source, origin) as { contentHash: string; name: string; version: string; components: Component[] };
      if (preview.contentHash === plugin.contentHash) return { available: false };
      const before = new Set(plugin.components.map(identity)), after = new Set(preview.components.map(identity));
      const added = preview.components.filter((c) => !before.has(identity(c))), removed = plugin.components.filter((c) => !after.has(identity(c))), brief = (c: Component) => ({ kind: c.kind, label: labelOf(c) });
      return {
        available: true, preview: { ...preview, commit: origin?.commit ?? null }, fromVersion: plugin.version, renamed: preview.name === plugin.name ? null : { from: plugin.name, to: preview.name }, added: added.map(brief), removed: removed.map(brief),
        runsChanged: [...added, ...removed].some((c) => c.kind === "hook" || c.kind === "mcp"), hooksKept: plugin.enabledHookIds.filter((h) => after.has(`hook:${h}`)).length
      };
    };
    if (!row) return compare(null);
    return this.alone(row.id, async () => {
      const r = await this.fetchAgain(accountId, row.id);
      return compare(await this.locate(r, plugin.source, true));
    });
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
