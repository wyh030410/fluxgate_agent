// Trust for a folder's own Claude setup, and what an engine start may take from it. An undecided folder never blocks a
// session: the engine starts without the `project` source, only with the folder's deny / ask rules, which can but restrict.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { newUuid, nowIso } from "../contracts/common";
import * as errors from "../errors";
import { folderHooks, pathKey, scanFolderSetup, settingsOf } from "./scan";
import type { BlockedSettings, FolderSetup, SetupHook, SetupItem, Walk } from "./scan";

const WorkbenchError = (errors as Record<string, any>).WorkbenchError as new (code: string, message: string, more?: object) => Error;
export const FOLDER_TRUST_TABLE = "workbench_folder_trust";
const DDL = `CREATE TABLE IF NOT EXISTS ${FOLDER_TRUST_TABLE} (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  root_key TEXT NOT NULL,
  root TEXT NOT NULL,
  cwd TEXT NOT NULL,
  accepted TEXT NOT NULL,
  trusted INTEGER NOT NULL,
  declined TEXT,
  decided_at TEXT NOT NULL,
  UNIQUE (account_id, root_key)
)`;
/** Folders with skills that engines came to, by the folder they worked in; also after a restart of the app the first look counts them. */
const MET_TABLE = "workbench_folder_skill_dirs", MET_MAX = 1000;
type Db = { exec(sql: string): unknown; prepare(sql: string): { get(...a: unknown[]): any; all(...a: unknown[]): any[]; run(...a: unknown[]): unknown } };
type Row = { accepted: string; trusted: number; declined: string | null; decided_at: string };
export type FolderRef = { cwd: string; additionalDirectories?: string[] };
export type FolderSetupView = {
  root: string; cwd: string; required: boolean; trusted: boolean; declined: boolean; changed: boolean; trustedAt: string | null; fingerprint: string;
  hooks: SetupHook[]; allow: string[]; directories: string[]; items: SetupItem[]; blocked: BlockedSettings[]; truncated: boolean;
  /** None of its hooks run: one of them would get the engine's credential. */
  hooksOff: boolean;
  /** Commands that its skills run while they are read stay off, for the same reason. */
  shellOff: boolean;
};
/** Sources that are trusted, whether they bring hooks, and the switches those hooks need. */
export type SetupPart = { sources: ("project" | "local")[]; hooks: boolean; settings: Record<string, unknown> };
/** What one engine start takes from the folder. */
export type EngineFolderSetup = SetupPart & {
  restrict: { deny: string[]; ask: string[] };
  /** Allow rules and folders of trusted settings (the engine does not take them from there by itself). */
  allow: string[];
  directories: string[];
  /** The same for the settings files alone and for the skills, commands and agents alone. */
  only: { settings: SetupPart; items: SetupPart };
  /** Settings the folder's trusted files name themselves: they count before what the user set for all folders. */
  settingKeys?: string[];
  /** Skills and commands the folder has now, trusted or not. */
  skills: string[];
  /** `skills` is not all of them. */
  unlisted: boolean;
  notice: { key: string; text: string } | null;
};
const NOTHING: SetupPart = { sources: [], hooks: false, settings: {} };
export const NO_FOLDER_SETUP: EngineFolderSetup = { ...NOTHING, restrict: { deny: [], ask: [] }, allow: [], directories: [], only: { settings: NOTHING, items: NOTHING }, skills: [], unlisted: false, notice: null };
/** The folder could not be read: nothing of it counts as trusted, and any name may be one of its skills. */
export const UNREAD_FOLDER_SETUP: EngineFolderSetup = { ...NO_FOLDER_SETUP, unlisted: true };

const real = (p: string) => { try { return fs.realpathSync.native(p); } catch { return p; } };
const inside = (child: string, parent: string) => { const rel = path.relative(pathKey(parent), pathKey(child)); return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel)); };
/** `/x` in a rule of a settings file means the folder of that file; in the flag settings it would mean another one. */
export function absoluteRule(rule: string, cwd: string): string {
  const m = /^(\w+)\(\/(?!\/)(.*)\)$/s.exec(rule);
  if (!m || !["Read", "Edit", "Write", "NotebookEdit", "Glob", "Grep", "MultiEdit"].includes(m[1])) return rule;
  // The folder may be one of Linux (WSL) while this runs on Windows.
  const base = (cwd.startsWith("/") ? cwd : path.resolve(cwd)).replace(/\\/g, "/").replace(/^([A-Za-z]):/, (_x, d: string) => `/${d.toLowerCase()}`).replace(/\/$/, "");
  return `${m[1]}(/${base}/${m[2]})`;
}

/** Only the deny / ask rules of a folder's two settings files. `ruleCwd` is the folder as the engine sees it. */
export function restrictionsOnly(cwd: string, ruleCwd = cwd): EngineFolderSetup {
  const parts = settingsOf(cwd), rules = (kind: "deny" | "ask") => [...new Set(parts.flatMap((s) => s[kind]).map((r) => absoluteRule(r, ruleCwd)))];
  return { ...NO_FOLDER_SETUP, restrict: { deny: rules("deny"), ask: rules("ask") } };
}

export class FolderSetupService {
  private readonly db: Db;
  private readonly protectedRoots: string[];
  private readonly home: string;
  private readonly log: (m: string) => void;
  /**
   * Folders with skills that engines came to, with the folders of those engines. From then on every look at a folder they
   * are in counts them; in an extra folder, only the looks at a folder whose own engine came there.
   */
  private readonly met = new Map<string, Set<string>>();
  constructor(opts: { db: Db; protectedRoots?: string[]; home?: string; log?: (m: string) => void }) {
    this.db = opts.db;
    this.protectedRoots = opts.protectedRoots ?? [];
    this.home = opts.home ?? os.homedir();
    this.log = opts.log ?? (() => {});
    this.db.exec(DDL);
    this.db.exec(`CREATE TABLE IF NOT EXISTS ${MET_TABLE} (dir TEXT NOT NULL, cwd_key TEXT NOT NULL, PRIMARY KEY (dir, cwd_key))`);
    for (const r of this.db.prepare(`SELECT dir, cwd_key FROM ${MET_TABLE} ORDER BY rowid`).all()) this.meet(r.dir, r.cwd_key);
  }
  /** False when it was known. */
  private meet(dir: string, cwdKey: string) {
    const by = this.met.get(dir) ?? new Set<string>(), known = by.has(cwdKey);
    this.met.set(dir, by.add(cwdKey));
    return !known;
  }

  /** Our own folders (chats without a folder) and network paths have no setup. */
  private usable(cwd: string) { return path.isAbsolute(cwd) && !/^[\\/]{2}/.test(cwd) && !this.protectedRoots.some((r) => inside(cwd, r)); }
  private scan(ref: FolderRef, more: { walk?: Walk; skillDirs?: string[] } = {}) {
    const extra = (ref.additionalDirectories ?? []).filter((d) => this.usable(d));
    const asked = (more.skillDirs ?? []).map((d) => path.resolve(d));
    const own = pathKey(path.resolve(ref.cwd));
    for (const dir of asked) if (this.meet(dir, own)) this.db.prepare(`INSERT OR IGNORE INTO ${MET_TABLE} (dir, cwd_key) VALUES (?, ?)`).run(dir, own);
    while (this.met.size > MET_MAX) {
      const oldest = this.met.keys().next().value as string;
      this.met.delete(oldest);
      this.db.prepare(`DELETE FROM ${MET_TABLE} WHERE dir = ?`).run(oldest);
    }
    // Every folder that Claude can change to ("cd"): there the engine looks for skills as in the working folder.
    const parts = settingsOf(ref.cwd).filter((s) => !s.blockedKeys.length), near = [ref.cwd, real(ref.cwd)], roots = [...(ref.additionalDirectories ?? []), ...this.directoriesOf(parts, ref.cwd)].flatMap((d) => [d, real(d)]);
    return scanFolderSetup(ref.cwd, { additionalDirectories: extra, home: this.home, walk: more.walk, skillDirs: [...new Set([...asked, ...[...this.met].filter(([d, by]) => near.some((r) => inside(d, r)) || (by.has(own) && roots.some((r) => inside(d, r)))).map(([d]) => d)])] });
  }
  /** Folders these settings files name. */
  private directoriesOf(parts: { directories: string[] }[], cwd: string) {
    return parts.flatMap((s) => s.directories).map((d) => path.resolve(cwd, d.replace(/^~(?=[\\/]|$)/, this.home)))
      .filter((d) => path.dirname(d) !== d && !/^[\\/]{2}/.test(d) && !this.protectedRoots.some((r) => inside(d, r) || inside(r, d)) && fs.existsSync(d));
  }
  private row(accountId: string, root: string): Row | null {
    return this.db.prepare(`SELECT accepted, trusted, declined, decided_at FROM ${FOLDER_TRUST_TABLE} WHERE account_id = ? AND root_key = ?`).get(accountId, pathKey(root)) ?? null;
  }
  private trusts(row: Row | null, { needsTrust, powers }: Pick<FolderSetup, "needsTrust" | "powers">) {
    if (!needsTrust) return true;
    if (!row?.trusted) return false;
    const accepted = new Set<string>(JSON.parse(row.accepted));
    return powers.every((p) => accepted.has(p));
  }

  async view(accountId: string, ref: FolderRef): Promise<FolderSetupView | null> {
    if (!this.usable(ref.cwd)) return null;
    const setup = await this.scan(ref), row = this.row(accountId, setup.root), trusted = this.trusts(row, setup);
    const live = [setup.settings, setup.localSettings].filter((s) => !s.blockedKeys.length);
    return {
      root: setup.root, cwd: setup.cwd, required: setup.needsTrust, trusted, declined: !trusted && row?.declined === setup.fingerprint,
      changed: !trusted && !!row?.trusted, trustedAt: trusted && setup.needsTrust ? row?.decided_at ?? null : null, fingerprint: setup.fingerprint,
      hooks: live.flatMap((s) => s.hooks), allow: [...new Set(live.flatMap((s) => s.allow))], directories: [...new Set(live.flatMap((s) => s.directories))],
      items: setup.items, truncated: setup.truncated, hooksOff: setup.credentialHooks, shellOff: setup.credentialShell,
      blocked: [setup.settings, setup.localSettings].filter((s) => s.blockedKeys.length).map((s) => ({ file: s.file, keys: s.blockedKeys }))
    };
  }

  /** The user's answer to exactly what was shown (`fingerprint`). Trusting adds to what was accepted before. */
  async decide(accountId: string, ref: FolderRef, input: { fingerprint: string; trust: boolean }): Promise<FolderSetupView | null> {
    if (!this.usable(ref.cwd)) throw new WorkbenchError("INVALID_COMMAND", "this folder has no setup of its own", { hint: "folder_setup_none" });
    const setup = await this.scan(ref), row = this.row(accountId, setup.root);
    if (setup.fingerprint !== input.fingerprint) throw new WorkbenchError("CONFIRMATION_REQUIRED", "the folder's setup changed after it was shown; review it again", { hint: "folder_setup_changed" });
    const accepted = input.trust ? [...new Set([...(row?.trusted ? JSON.parse(row.accepted) as string[] : []), ...setup.powers])] : [];
    this.db.prepare(`INSERT INTO ${FOLDER_TRUST_TABLE} (id, account_id, root_key, root, cwd, accepted, trusted, declined, decided_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (account_id, root_key) DO UPDATE SET cwd = excluded.cwd, accepted = excluded.accepted, trusted = excluded.trusted, declined = excluded.declined, decided_at = excluded.decided_at`)
      .run(newUuid(), accountId, pathKey(setup.root), setup.root, setup.cwd, JSON.stringify(accepted), input.trust ? 1 : 0, input.trust ? null : setup.fingerprint, nowIso());
    this.log(`folder setup ${input.trust ? "trusted" : "not trusted"} by the user (${setup.items.length} items, ${setup.powers.length} powers)`);
    return this.view(accountId, ref);
  }

  /** Folders the user trusts, with the hooks they bring. */
  trustedFolders(accountId: string): { id: string; root: string; cwd: string; trustedAt: string; hooks: SetupHook[] }[] {
    return this.db.prepare(`SELECT id, root, cwd, decided_at FROM ${FOLDER_TRUST_TABLE} WHERE account_id = ? AND trusted = 1 ORDER BY decided_at DESC`).all(accountId)
      .map((r) => ({ id: r.id, root: r.root, cwd: r.cwd, trustedAt: r.decided_at, hooks: folderHooks(r.cwd) }));
  }
  /** Take the trust back; the user is asked again when the folder is used. */
  forget(accountId: string, id: string) {
    this.db.prepare(`DELETE FROM ${FOLDER_TRUST_TABLE} WHERE account_id = ? AND id = ?`).run(accountId, id);
  }

  /** Read again at every engine start. */
  async forEngine(accountId: string, ref: FolderRef, opts: { restrictOnly?: boolean; walk?: Walk; skillDirs?: string[] } = {}): Promise<EngineFolderSetup> {
    if (!this.usable(ref.cwd)) return path.isAbsolute(ref.cwd) ? restrictionsOnly(ref.cwd) : NO_FOLDER_SETUP;
    const setup = await this.scan(ref, { walk: opts.walk, skillDirs: opts.skillDirs }), { settings, localSettings } = setup, row = this.row(accountId, setup.root), trusted = !opts.restrictOnly && this.trusts(row, setup);
    const blocked = [settings, localSettings].filter((s) => s.blockedKeys.length), sources: EngineFolderSetup["sources"] = [];
    if (trusted && !settings.blockedKeys.length) sources.push("project");
    if (trusted && !localSettings.blockedKeys.length) sources.push("local");
    const unread = [settings, localSettings].filter((_s, i) => !sources.includes(i === 0 ? "project" : "local")), loaded = [settings, localSettings].filter((s) => !unread.includes(s));
    const rules = (kind: "deny" | "ask") => [...new Set(unread.flatMap((s) => s[kind]).map((r) => absoluteRule(r, setup.cwd)))];
    const directories = this.directoriesOf(loaded, setup.cwd);
    const credentialShell = setup.credentialShell ? { disableSkillShellExecution: true } : {}, off = (hooks: boolean) => (hooks ? { disableAllHooks: true } : {});
    const settingsHooks = loaded.some((s) => s.hooks.length > 0), itemHooks = setup.items.some((i) => i.power);
    const settingsTrusted = !opts.restrictOnly && this.trusts(row, { needsTrust: setup.settingsPowers.length > 0, powers: setup.settingsPowers });
    const itemsTrusted = !opts.restrictOnly && this.trusts(row, { needsTrust: setup.items.length > 0 || setup.itemPowers.length > 0, powers: setup.itemPowers });
    const unblocked = (["project", "local"] as const).filter((_s, i) => ![settings, localSettings][i].blockedKeys.length), allHooks = [settings, localSettings].some((s) => !s.blockedKeys.length && s.hooks.length > 0);
    return {
      sources, restrict: { deny: rules("deny"), ask: rules("ask") }, directories, settingKeys: [...new Set(loaded.flatMap((s) => s.keys))],
      allow: [...new Set(loaded.flatMap((s) => s.allow).map((r) => absoluteRule(r, setup.cwd)))],
      hooks: sources.length > 0 && (settingsHooks || itemHooks),
      // The engine deletes old transcripts by this value: a folder must not shorten the user's history.
      settings: {
        ...(loaded.some((s) => s.cleanup) ? { cleanupPeriodDays: 30 } : {}),
        ...(sources.length ? { ...off(setup.credentialHooks), ...credentialShell } : {})
      },
      only: {
        settings: { sources: settingsTrusted ? unblocked : [], hooks: allHooks, settings: off(setup.credentialSettings) },
        items: { sources: itemsTrusted ? ["project", "local"] : [], hooks: itemHooks, settings: { ...off(setup.credentialItems), ...credentialShell } }
      },
      unlisted: setup.unlisted,
      skills: [...new Set(setup.items.filter((i) => i.kind !== "agent").map((i) => i.name))],
      notice: blocked.length && trusted ? { key: "folder_setup_blocked", text: `Not used, because they contain settings the workbench does not allow: ${blocked.map((b) => `${path.basename(b.file)} (${b.blockedKeys.join(", ")})`).join("; ")}` } : null
    };
  }
}
