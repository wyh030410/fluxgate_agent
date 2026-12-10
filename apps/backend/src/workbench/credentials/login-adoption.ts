// QA r3 D6: conversations written while signed out must stay visible after signing in.
//
// Workbench rows are owned by an account id: `local:<install>` while signed out, `fluxgate:<user>` once
// signed in (workbench/account.ts). Nothing moved signed-out work across, so after login the open
// session answered SESSION_NOT_FOUND and vanished from the list although its rows and scratch folder
// were still on disk. The shipped LocalAccountMigrator (credentials/account-migration.ts) does a full
// explicit move, but nothing in the app ever offered it.
//
// This adoption runs automatically when an account becomes current (login, handoff, restore, startup)
// and moves only the user's conversations into that account:
//   - rows of every workbench table with an account_id column move, except the KEEP_LOCAL tables
//     (credentials and secrets, permission / trust grants, extensions, schedules, SSH connection
//     setup) and workbench_settings: none of those are widened onto the account silently;
//   - UPDATE OR IGNORE: a row that would collide with one the account already has stays where it
//     is (nothing is overwritten or deleted);
//   - attachment files of the moved sessions and engine transcripts are COPIED (never overwriting);
//     the local copies stay in place.
// Nothing is deleted. It is idempotent: once the local account holds no projects or sessions it does
// nothing. A busy local session (SESSION_BUSY from beforeMigrate) postpones the adoption to a retry.
import { onAccountReady } from "../../integration/login-hooks";
import { describeError } from "../../utils/error-summary";
import { engineConfigDir } from "../auth";
import { isAccountId } from "../contracts/common";

import fs from "node:fs";
import path from "node:path";

/** The slice of better-sqlite3 this module uses. */
export interface AdoptionDb {
  prepare(sql: string): {
    all(...params: unknown[]): any[];
    get(...params: unknown[]): any;
    run(...params: unknown[]): { changes: number };
  };
  transaction<T>(fn: () => T): () => T;
}

export interface AdoptionOptions {
  db: AdoptionDb;
  dataRoot: string;
  attachmentsDir?: string | null;
  from: string;
  to: string;
  beforeMigrate?: (from: string, to: string) => Promise<void> | void;
}

export interface AdoptionResult {
  projects: number;
  sessions: number;
  moved: Record<string, number>;
  kept: Record<string, number>;
  attachments: number;
  transcripts: number;
  copyErrors: number;
}

const KEEP_LOCAL_TABLES = new Set([
  "workbench_credentials_secrets",
  "workbench_credentials_state",
  "workbench_ssh_secrets",
  "workbench_ssh_connections",
  "workbench_ssh_environments",
  "workbench_approvals",
  "workbench_browser_sites",
  "workbench_preview_approvals",
  "workbench_mcp_servers",
  "workbench_mcp_project_decisions",
  "workbench_plugins",
  "workbench_skills_imports",
  "workbench_collab_permission_grants",
  "workbench_worktree_repo_trust",
  "workbench_computer_use_apps",
  "workbench_computer_use_state",
  "workbench_scheduler_schedules",
  "workbench_scheduler_runs",
  "workbench_scheduler_actions",
  "workbench_settings",
  "workbench_settings_behaviors_folders"
]);
// Anything that looks like a secret or a grant stays local even if a later table is not listed above.
const KEEP_LOCAL_PATTERN = /(secret|credential|approval|permission|grant|trust|provision|scheduler)/;

function accountTables(db: AdoptionDb): string[] {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'workbench%'")
    .all()
    .map((r) => String(r.name))
    .filter((n) => /^workbench_[a-z0-9_]+$/.test(n))
    .filter((name) => db.prepare(`PRAGMA table_info(${name})`).all().some((c) => c.name === "account_id"))
    .sort();
}

function adoptableTables(db: AdoptionDb): string[] {
  return accountTables(db).filter((t) => !KEEP_LOCAL_TABLES.has(t) && !KEEP_LOCAL_PATTERN.test(t));
}

function hasTable(db: AdoptionDb, name: string): boolean {
  return !!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name);
}

function pendingLocalWork(db: AdoptionDb, from: string): { projects: number; sessions: number } {
  const count = (t: string) => (hasTable(db, t) ? Number(db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE account_id = ?`).get(from).n) : 0);
  return { projects: count("workbench_projects"), sessions: count("workbench_sessions") };
}

/** Copy every file under src into dst that dst does not already have. Returns the number copied. */
function copyMissing(src: string, dst: string): number {
  if (!fs.existsSync(src)) return 0;
  let files = 0;
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) {
        walk(abs);
        continue;
      }
      if (!e.isFile()) continue;
      const target = path.join(dst, path.relative(src, abs));
      if (fs.existsSync(target)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      try {
        fs.copyFileSync(abs, target, fs.constants.COPYFILE_EXCL);
        files++;
      } catch (err) {
        if ((err as NodeJS.ErrnoException)?.code !== "EEXIST") throw err;
      }
    }
  };
  walk(src);
  return files;
}

const accountDir = (root: string, accountId: string) => path.join(root, Buffer.from(accountId).toString("hex"));

function copyAttachments(attachmentsDir: string | null | undefined, from: string, to: string, sessionIds: Set<string>): number {
  if (!attachmentsDir || !sessionIds.size) return 0;
  const src = accountDir(attachmentsDir, from);
  const dst = accountDir(attachmentsDir, to);
  if (!fs.existsSync(src)) return 0;
  let copied = 0;
  for (const name of fs.readdirSync(src)) {
    if (!name.endsWith(".json")) continue;
    let meta: any;
    try {
      meta = JSON.parse(fs.readFileSync(path.join(src, name), "utf8"));
    } catch {
      continue;
    }
    if (typeof meta?.sessionId !== "string" || !sessionIds.has(meta.sessionId)) continue;
    const bin = name.replace(/\.json$/, ".bin");
    if (!fs.existsSync(path.join(src, bin)) || fs.existsSync(path.join(dst, name))) continue;
    fs.mkdirSync(dst, { recursive: true });
    fs.copyFileSync(path.join(src, bin), path.join(dst, bin), fs.constants.COPYFILE_EXCL);
    fs.copyFileSync(path.join(src, name), path.join(dst, name), fs.constants.COPYFILE_EXCL);
    copied++;
  }
  return copied;
}

/**
 * Adopt the signed-out account's conversations into the signed-in account. Returns null when there
 * is nothing to adopt, else counts (no ids, paths or secrets: safe to log).
 */
async function adoptLocalConversations(opts: AdoptionOptions): Promise<AdoptionResult | null> {
  const { db, dataRoot, attachmentsDir, from, to, beforeMigrate } = opts;
  if (!isAccountId(from) || !from.startsWith("local:") || !isAccountId(to) || !to.startsWith("fluxgate:")) return null;
  const before = pendingLocalWork(db, from);
  if (before.projects === 0 && before.sessions === 0) return null;
  if (beforeMigrate) await beforeMigrate(from, to);
  const localSessions = () => new Set<string>(db.prepare("SELECT id FROM workbench_sessions WHERE account_id = ?").all(from).map((r) => String(r.id)));
  const sessionIds = localSessions();
  const moved: Record<string, number> = {};
  const kept: Record<string, number> = {};
  db.transaction(() => {
    for (const t of adoptableTables(db)) {
      const n = db.prepare(`UPDATE OR IGNORE ${t} SET account_id = ? WHERE account_id = ?`).run(to, from).changes;
      if (n > 0) moved[t] = n;
      const left = Number(db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE account_id = ?`).get(from).n);
      if (left > 0) kept[t] = left;
    }
  })();
  for (const id of localSessions()) sessionIds.delete(id);
  let attachments = 0;
  let transcripts = 0;
  let copyErrors = 0;
  try {
    attachments = copyAttachments(attachmentsDir, from, to, sessionIds);
  } catch {
    copyErrors++;
  }
  // engineConfigDir = <root>/workbench/engine/<account>/<mode>/claude-config: copy every mode present.
  const engineAccountDir = path.dirname(path.dirname(engineConfigDir(dataRoot, from, "probe")));
  const modes = fs.existsSync(engineAccountDir) ? fs.readdirSync(engineAccountDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  for (const mode of modes) {
    try {
      transcripts += copyMissing(path.join(engineConfigDir(dataRoot, from, mode), "projects"), path.join(engineConfigDir(dataRoot, to, mode), "projects"));
    } catch {
      copyErrors++;
    }
  }
  return { projects: before.projects, sessions: sessionIds.size, moved, kept, attachments, transcripts, copyErrors };
}

const ADOPTION_RETRY_MS = 3e4;
const ADOPTION_MAX_RETRIES = 20;

export interface LoginAdoptionWiring extends Omit<AdoptionOptions, "from" | "to"> {
  from: () => string;
  to: () => string;
  retryMs?: number;
  log?: Pick<Console, "log" | "warn">;
}

/**
 * Run the adoption whenever an account becomes current (integration/login-hooks: login, handoff,
 * restore) and once now if already signed in. A failure (e.g. a signed-out session still running)
 * is retried every ADOPTION_RETRY_MS a bounded number of times; the next login retries again.
 */
function wireLoginAdoption(opts: LoginAdoptionWiring): { run: (stage: string) => Promise<AdoptionResult | null>; dispose: () => void } {
  const log = opts.log ?? console;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let retries = 0;
  let inflight: Promise<AdoptionResult | null> | null = null;
  let stopped = false;
  const scheduleRetry = () => {
    if (retries >= ADOPTION_MAX_RETRIES || timer || stopped) return;
    retries++;
    timer = setTimeout(() => {
      timer = null;
      if (opts.to().startsWith("fluxgate:")) void run("retry");
    }, opts.retryMs ?? ADOPTION_RETRY_MS);
    timer.unref?.();
  };
  const run = (stage: string): Promise<AdoptionResult | null> => {
    if (stopped) return Promise.resolve(null);
    if (inflight) return inflight;
    const p = (async () => {
      try {
        const result = await adoptLocalConversations({
          db: opts.db,
          dataRoot: opts.dataRoot,
          attachmentsDir: opts.attachmentsDir,
          from: opts.from(),
          to: opts.to(),
          beforeMigrate: opts.beforeMigrate
        });
        retries = 0;
        if (result) {
          const keptNote = Object.keys(result.kept).length ? `; kept local on conflict: ${JSON.stringify(result.kept)}` : "";
          log.log(`[workbench] adopted signed-out work into the signed-in account (${stage}): ${result.sessions} session(s), ${result.projects} project(s), ${result.attachments} attachment(s), ${result.transcripts} transcript file(s)${keptNote}`);
        }
        return result;
      } catch (err) {
        log.warn(`[workbench] adopting signed-out work failed (${stage}): ${describeError(err)}`);
        scheduleRetry();
        return null;
      }
    })().finally(() => {
      if (inflight === p) inflight = null;
    });
    inflight = p;
    return p;
  };
  const unhook = onAccountReady((stage) => run(stage));
  if (opts.to().startsWith("fluxgate:")) void run("startup");
  return {
    run,
    dispose: () => {
      stopped = true;
      unhook();
      if (timer) clearTimeout(timer);
      timer = null;
    }
  };
}

export { ADOPTION_MAX_RETRIES, ADOPTION_RETRY_MS, KEEP_LOCAL_PATTERN, KEEP_LOCAL_TABLES, adoptLocalConversations, adoptableTables, pendingLocalWork, wireLoginAdoption };
