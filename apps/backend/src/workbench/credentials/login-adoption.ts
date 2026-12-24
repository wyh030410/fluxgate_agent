// QA r3 D6: conversations written while signed out must stay visible after signing in.
//
// Workbench rows are owned by an account id: `local:<install>` while signed out, `fluxgate:<user>` once
// signed in (workbench/account.ts). Nothing moved signed-out work across, so after login the open
// session answered SESSION_NOT_FOUND and vanished from the list although its rows and scratch folder
// were still on disk. The shipped LocalAccountMigrator (credentials/account-migration.ts) does a full
// explicit move, but nothing in the app ever offered it.
//
// This adoption runs automatically when an account becomes current (login, start-up)
// and moves only the user's conversations into that account:
//   - the draft sessions and folder projects move, and in every other workbench table with an
//     account_id column only the rows that point at a moved session or project (any column holding a
//     session id or project id, see relatedRowsWhere); rows that point at nothing stay. The
//     KEEP_LOCAL tables (credentials and secrets, permission / trust grants, extensions, schedules,
//     SSH connection setup) and workbench_settings never move: none of those are widened onto the
//     account silently;
//   - UPDATE OR IGNORE: a row that would collide with one the account already has stays where it
//     is (nothing is overwritten or deleted);
//   - attachment files of the moved sessions and engine transcripts are MOVED to the new owner:
//     copied without overwriting, compared byte for byte, then removed at the old owner (a file the
//     new owner already has with different bytes is a conflict: both are kept). The move is queued
//     in the same transaction as the rows (workbench_adoption_files) and retried until every file is
//     there (processFileTransfers).
// No user data is lost: a file leaves the old owner only once the new owner has the same bytes. It is idempotent: once the local account holds no draft sessions or folder
// projects it does nothing (see adoptLocalConversations for what counts as a draft). A busy local session (SESSION_BUSY from beforeMigrate) postpones the adoption to a retry.
//
// Pending owners (workbench/account.ts). An adoption can be postponed (a busy session). If another account
// connects before it is done, without the first one (N) having signed out, the drafts are N's, not the new
// account's. The same transfer then runs in two more directions:
//   - superseded: local -> pending:fluxgate.N when the other account connects;
//   - claim:      pending:fluxgate.N -> fluxgate:N when N is connected again (only N; never another account).
// Every transfer writes the moved session and project ids to workbench_ownership_log (reason, from,
// to, time), so it can be traced and reversed. Pending rows are never deleted and are shown only
// while their own pending owner is current.
import { onAccountReady } from "../../integration/login-hooks";
import { describeError } from "../../utils/error-summary";
import { engineConfigDir } from "../auth";
import { mergeChatMemory } from "../projects/chat-memory";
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
  /**
   * Re-checked after beforeMigrate and inside the transaction: false (the account changed) gives up
   * this transfer with AdoptionTargetChanged before anything is written.
   */
  targetStillCurrent?: (to: string) => boolean;
  /** Test seam for the file transfer (default: fs.copyFileSync without overwrite). */
  fileOps?: FileOps;
}

/** The target account is no longer current: the transfer was abandoned before writing anything. */
class AdoptionTargetChanged extends Error {
  code = "ADOPTION_TARGET_CHANGED";
  constructor() {
    super("the signed-in account changed during the adoption; nothing was moved");
  }
}

export type TransferKind = "adopt" | "claim" | "superseded";

export interface AdoptionResult {
  kind: TransferKind;
  projects: number;
  sessions: number;
  moved: Record<string, number>;
  kept: Record<string, number>;
  attachments: number;
  transcripts: number;
  copyErrors: number;
  /** Moved sessions whose files could not all be transferred yet (retried later). */
  filesPending: number;
}

const KEEP_LOCAL_TABLES = new Set([
  "workbench_credentials_secrets",
  "workbench_credentials_state",
  "workbench_ssh_secrets",
  "workbench_ssh_connections",
  "workbench_ssh_environments",
  "workbench_approvals",
  "workbench_permission_rules",
  "workbench_browser_sites",
  "workbench_preview_approvals",
  "workbench_mcp_servers",
  "workbench_mcp_project_decisions",
  "workbench_mcp_oauth",
  "workbench_plugins",
  "workbench_skills_imports",
  "workbench_collab_permission_grants",
  "workbench_worktree_repo_trust",
  "workbench_computer_use_apps",
  "workbench_computer_use_state",
  "workbench_scheduler_schedules",
  "workbench_scheduler_runs",
  "workbench_scheduler_actions",
  "workbench_scheduler_rules",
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

const isNoFolderSettings = (raw: unknown) => {
  try {
    return JSON.parse(String(raw ?? "{}"))?.noFolder === true;
  } catch {
    return false;
  }
};

/**
 * Anonymous drafts waiting for an account: sessions owned by the local account, and folder projects
 * owned by it. The app-managed "No folder" project of the local account is only a container: on its
 * own (without sessions) it is not work to adopt.
 */
function pendingLocalWork(db: AdoptionDb, from: string): { projects: number; sessions: number } {
  if (!hasTable(db, "workbench_sessions") || !hasTable(db, "workbench_projects")) return { projects: 0, sessions: 0 };
  const sessions = Number(db.prepare("SELECT COUNT(*) AS n FROM workbench_sessions WHERE account_id = ?").get(from).n);
  const projects = db.prepare("SELECT settings_json FROM workbench_projects WHERE account_id = ?").all(from).filter((r) => !isNoFolderSettings(r.settings_json)).length;
  return { projects, sessions };
}

// ---- files of the moved sessions -------------------------------------------------------------------
// Attachment files and engine transcripts live on disk per account. The database part of a transfer
// is one transaction; the files cannot be part of it, so the transaction also queues one row per
// moved session in workbench_adoption_files, and the files are transferred from that queue:
// right after the transaction, and again on every later run (retry timer, next login, start-up)
// until each row is done. A row is done only when every file of its session is at the new owner:
// a file that cannot be copied now (busy, disk full, permission) leaves the row pending with the
// error code and the attempt count; nothing is ever overwritten. Rows are processed in order, so a
// session moved twice (local -> pending -> account) has its files follow both steps.
const FILE_QUEUE_DDL = "CREATE TABLE IF NOT EXISTS workbench_adoption_files (id INTEGER PRIMARY KEY AUTOINCREMENT, from_account TEXT NOT NULL, to_account TEXT NOT NULL, session_id TEXT NOT NULL, engine_session_id TEXT, created_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT, done_at TEXT, outcome TEXT)";

export interface FileOps {
  copyFile(src: string, dst: string): void;
  removeFile(file: string): void;
  /** Put `tmp` at `dst` only if `dst` does not exist: true placed, false `dst` exists (never replaced). */
  linkNew?(tmp: string, dst: string): boolean;
  /** Flush a file (or, where the platform allows, a directory) to disk. */
  sync?(target: string, isDir: boolean): void;
}

/**
 * Security review of PR #31, N6: the source is removed only after the new owner's copy is on disk,
 * so a power loss right after the move cannot lose both. Files are fsynced; directories too where
 * the platform supports it (Windows cannot open a directory for fsync: skipped there).
 */
function syncToDisk(target: string, isDir: boolean): void {
  if (isDir && process.platform === "win32") return;
  let fd: number | null = null;
  try {
    fd = fs.openSync(target, isDir ? "r" : "r+");
    fs.fsyncSync(fd);
  } catch (err) {
    // a directory that cannot be opened / synced on this file system is not an error
    if (!isDir) throw err;
  } finally {
    if (fd !== null) fs.closeSync(fd);
  }
}

const errCode = (err: unknown) => (err as NodeJS.ErrnoException)?.code;

/**
 * Security review of PR #31, N3: no check-then-rename window. A hard link fails with EEXIST when the
 * target exists, so an existing file is never replaced. Where hard links are not available (some
 * file systems), an exclusive copy (COPYFILE_EXCL, also EEXIST) is used instead.
 */
function linkNewFile(tmp: string, dst: string): boolean {
  try {
    fs.linkSync(tmp, dst);
    return true;
  } catch (err) {
    if (errCode(err) === "EEXIST") return false;
    if (!["EPERM", "ENOTSUP", "EXDEV", "ENOSYS", "EINVAL"].includes(String(errCode(err)))) throw err;
  }
  try {
    fs.copyFileSync(tmp, dst, fs.constants.COPYFILE_EXCL);
    return true;
  } catch (err) {
    if (errCode(err) === "EEXIST") return false;
    throw err;
  }
}

const realFileOps: FileOps = { copyFile: (src, dst) => fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL), removeFile: (file) => fs.rmSync(file, { force: true }), linkNew: linkNewFile, sync: syncToDisk };

export interface FileTransferResult {
  attachments: number;
  transcripts: number;
  conflicts: number;
  errors: number;
  pending: number;
}

const accountDir = (root: string, accountId: string) => path.join(root, Buffer.from(accountId).toString("hex"));

function sameBytes(a: string, b: string): boolean {
  const sa = fs.statSync(a), sb = fs.statSync(b);
  if (sa.size !== sb.size) return false;
  return fs.readFileSync(a).equals(fs.readFileSync(b));
}

/**
 * Move one file to `dst`: copied to a temporary name, compared byte for byte with the source, put in
 * place only if `dst` does not exist (linkNew: an existing file is never replaced), and only then is
 * the source removed. A copy that does not match fails (nothing placed, source kept, retried). An
 * existing `dst` with identical bytes counts as already transferred (the source is removed); with
 * different bytes it is a conflict: both are kept, the source moved to a side name next to `dst`.
 */
function placeFile(src: string, dst: string, ops: FileOps, sidecar = true): "copied" | "same" | "conflict" {
  let how: "copied" | "same" | "conflict";
  if (fs.existsSync(dst)) how = sameBytes(src, dst) ? "same" : "conflict";
  else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const tmp = `${dst}.adopt-${process.pid}-${Date.now()}.tmp`;
    try {
      ops.copyFile(src, tmp);
      if (!sameBytes(src, tmp)) throw Object.assign(new Error("copy does not match its source"), { code: "EIO" });
      (ops.sync ?? syncToDisk)(tmp, false); // the link shares these synced bytes
      how = (ops.linkNew ?? linkNewFile)(tmp, dst) ? "copied" : sameBytes(src, dst) ? "same" : "conflict";
    } finally {
      try {
        fs.rmSync(tmp, { force: true });
      } catch {}
    }
  }
  if (how === "conflict") {
    // Security review of PR #31, N4: the new owner already has a different file under this name.
    // Both are kept, but not at the old owner: the source moves next to it under a side name
    // (`<name>.conflict-<time>-<pid>`), with the same verified, never-replacing placement.
    if (sidecar) placeFile(src, `${dst}.conflict-${Date.now()}-${process.pid}`, ops, false);
    return "conflict";
  }
  // N6: the new owner's file and its directory entry are on disk before the source goes.
  (ops.sync ?? syncToDisk)(dst, false);
  (ops.sync ?? syncToDisk)(path.dirname(dst), true);
  // Security follow-up item 4: the copy at the old owner is removed once the new owner has the same bytes,
  // so the next signed-out user (or another account) finds nothing of the moved session there.
  ops.removeFile(src);
  return how;
}

/** Remove the folders a moved transcript left empty (up to, not including, `stop`). */
function pruneEmptyDirs(dir: string, stop: string): void {
  for (let d = dir; d.length > stop.length && d.startsWith(stop); d = path.dirname(d)) {
    try {
      if (fs.readdirSync(d).length) return;
      fs.rmdirSync(d);
    } catch {
      return;
    }
  }
}

interface FileStep {
  kind: "attachment" | "transcript";
  src: string;
  dst: string;
  /** For transcripts: the projects/ folder, so emptied sub-folders can be pruned. */
  root?: string;
  /** For an attachment's .json: its .bin, which must have moved first (Security review N9). */
  after?: string;
}

/** The files of one moved session: its attachments (.bin before .json) and its engine transcripts. */
function filesOfSession(dataRoot: string, attachmentsDir: string | null | undefined, from: string, to: string, sessionId: string, engineId: string | null): FileStep[] {
  const steps: FileStep[] = [];
  if (attachmentsDir) {
    const src = accountDir(attachmentsDir, from), dst = accountDir(attachmentsDir, to);
    if (fs.existsSync(src)) {
      for (const name of fs.readdirSync(src)) {
        if (!name.endsWith(".json")) continue;
        let meta: any;
        try {
          meta = JSON.parse(fs.readFileSync(path.join(src, name), "utf8"));
        } catch {
          continue;
        }
        if (meta?.sessionId !== sessionId) continue;
        // .bin before .json; the .json (which names the session) is moved last, so an interrupted
        // move is found again by the next run.
        const bin = name.replace(/\.json$/, ".bin");
        if (fs.existsSync(path.join(src, bin))) steps.push({ kind: "attachment", src: path.join(src, bin), dst: path.join(dst, bin) });
        steps.push({ kind: "attachment", src: path.join(src, name), dst: path.join(dst, name), after: path.join(src, bin) });
      }
    }
  }
  if (engineId) {
    // engineConfigDir = <root>/workbench/engine/<account>/<mode>/claude-config: every mode present.
    const engineAccountDir = path.dirname(path.dirname(engineConfigDir(dataRoot, from, "probe")));
    const modes = fs.existsSync(engineAccountDir) ? fs.readdirSync(engineAccountDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
    for (const mode of modes) {
      const src = path.join(engineConfigDir(dataRoot, from, mode), "projects");
      const dst = path.join(engineConfigDir(dataRoot, to, mode), "projects");
      if (!fs.existsSync(src)) continue;
      // files or folders under projects/ whose name (without extension) is the session's engine id
      const walk = (dir: string, matched: boolean) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const abs = path.join(dir, e.name);
          const hit = matched || e.name.replace(/\.[^.]*$/, "") === engineId;
          if (e.isDirectory()) walk(abs, hit);
          else if (e.isFile() && hit && !/\.adopt-\d+-\d+\.tmp$/.test(e.name)) steps.push({ kind: "transcript", src: abs, dst: path.join(dst, path.relative(src, abs)), root: src });
        }
      };
      walk(src, false);
    }
  }
  return steps;
}

/**
 * Transfer the files of every queued session that is not done yet (oldest first). Safe to call any
 * time and repeatedly. Returns counts only (no ids or paths: safe to log).
 */
// A signed-out "No folder" project whose chats join the account's own one: its memory joins too, so the account keeps it
// and the next signed-out user does not get it. Queued like the session files: session_id is this prefix and the project
// the memory leaves, engine_session_id the project it goes to.
const MEMORY_ROW = "memory:";

function moveChatMemory(dataRoot: string, src: string, dst: string): void {
  const folder = (id: string) => path.join(dataRoot, "workbench", "projects", id, "memory");
  const source = folder(src);
  if (!fs.existsSync(source)) return;
  fs.mkdirSync(folder(dst), { recursive: true });
  const { stored, error } = mergeChatMemory(folder(dst), source);
  for (const name of stored) fs.rmSync(path.join(source, name), { force: true });
  if (error) throw error;
}

function processFileTransfers(opts: { db: AdoptionDb; dataRoot: string; attachmentsDir?: string | null; fileOps?: FileOps }): FileTransferResult {
  const { db, dataRoot, attachmentsDir } = opts;
  const ops = opts.fileOps ?? realFileOps;
  const out: FileTransferResult = { attachments: 0, transcripts: 0, conflicts: 0, errors: 0, pending: 0 };
  if (!hasTable(db, "workbench_adoption_files")) return out;
  const rows = db.prepare("SELECT id, from_account, to_account, session_id, engine_session_id FROM workbench_adoption_files WHERE done_at IS NULL ORDER BY id").all();
  // Security review of PR #31, N1: the rows of one session are a chain (local -> pending:A, then
  // pending:A -> fluxgate:A). A later row runs only when every earlier row of the same session is
  // done; otherwise it would find nothing at its source, finish as "ok", and the earlier row would
  // later leave the files at the intermediate owner.
  const blocked = new Set<string>();
  for (const r of rows) {
    const memory = String(r.session_id).startsWith(MEMORY_ROW);
    const chain = memory ? MEMORY_ROW : String(r.session_id); // memory: each step's target is the next one's source
    if (blocked.has(chain)) {
      out.pending++;
      continue;
    }
    let errorCode: string | null = null;
    let conflicts = 0;
    // Security review of PR #31, N9: the .json is how the next run finds an attachment. If its .bin
    // could not be moved, the .json stays too, so the pair is found and retried together.
    const failed = new Set<string>();
    try {
      if (memory) moveChatMemory(dataRoot, String(r.session_id).slice(MEMORY_ROW.length), String(r.engine_session_id));
      else for (const step of filesOfSession(dataRoot, attachmentsDir, String(r.from_account), String(r.to_account), String(r.session_id), r.engine_session_id ? String(r.engine_session_id) : null)) {
        if (step.after && failed.has(step.after)) continue;
        try {
          const how = placeFile(step.src, step.dst, ops);
          if (step.root && how !== "conflict") pruneEmptyDirs(path.dirname(step.src), step.root);
          if (how === "conflict") conflicts++;
          else if (how === "copied") {
            if (step.kind === "transcript") out.transcripts++;
            else if (step.src.endsWith(".bin")) out.attachments++;
          }
        } catch (err) {
          failed.add(step.src);
          errorCode ??= String((err as NodeJS.ErrnoException)?.code ?? "EIO");
        }
      }
    } catch (err) {
      errorCode ??= String((err as NodeJS.ErrnoException)?.code ?? "EIO");
    }
    out.conflicts += conflicts;
    if (errorCode) {
      blocked.add(chain);
      out.errors++;
      out.pending++;
      db.prepare("UPDATE workbench_adoption_files SET attempts = attempts + 1, last_error = ? WHERE id = ?").run(errorCode, r.id);
    } else {
      db.prepare("UPDATE workbench_adoption_files SET attempts = attempts + 1, last_error = NULL, done_at = ?, outcome = ? WHERE id = ?").run(new Date().toISOString(), conflicts ? `conflicts:${conflicts}` : "ok", r.id);
    }
  }
  return out;
}

/**
 * Which ownership transfers exist (anything else does nothing):
 *   local:*             -> fluxgate:*   adopt (anonymous drafts join the account that signs in)
 *   pending:fluxgate.N  -> fluxgate:N   claim (only the same user)
 *   local:*             -> pending:*    superseded (another account replaced an owner that never signed out)
 */
function transferKind(from: string, to: string): TransferKind | null {
  if (!isAccountId(from) || !isAccountId(to)) return null;
  if (to.startsWith("fluxgate:")) {
    if (from.startsWith("local:")) return "adopt";
    return from.startsWith("pending:fluxgate.") && to === `fluxgate:${from.slice("pending:fluxgate.".length)}` ? "claim" : null;
  }
  if (to.startsWith("pending:fluxgate.")) return from.startsWith("local:") ? "superseded" : null;
  return null;
}

const OWNERSHIP_LOG_DDL = "CREATE TABLE IF NOT EXISTS workbench_ownership_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, reason TEXT NOT NULL, kind TEXT NOT NULL, row_id TEXT NOT NULL, from_account TEXT NOT NULL, to_account TEXT NOT NULL)";

// Columns that hold a workbench session id, whatever their name (session_id, from_session_id,
// child_session_id, created_by_session_id, …). engine_session_id is the engine's own id, not one.
const SESSION_REF_COLUMN = /(^|_)session_id$/;
const PROJECT_REF_COLUMN = /(^|_)project_id$/;
// Tables that point at projects inside a JSON array instead of a column.
const JSON_PROJECT_REFS: Record<string, string> = { workbench_environments_saved: "projects" };

/**
 * The rows of a content table that belong to the moved sessions / projects, as a WHERE fragment
 * (account_id is checked by the caller), or null when the table has no reference to a session or
 * project and so nothing ties its rows to what moves:
 *   - every session-id column must be NULL or a moved session, every project-id column NULL, a moved
 *     project or the remapped "No folder" project, and at least one of them must be set (a row that
 *     points at nothing is account-level data, not part of a conversation);
 *   - a JSON project list (saved environments) moves only when it is non-empty and every project in
 *     it moves.
 * Tables with no reference at all (the command de-duplication cache workbench_commands, the account
 * notification journal workbench_domain_events) stay where they were written.
 */
function relatedRowsWhere(table: string, cols: Set<string>): string | null {
  const jsonCol = JSON_PROJECT_REFS[table];
  if (jsonCol && cols.has(jsonCol)) {
    return `json_valid(${jsonCol}) AND json_type(${jsonCol}) = 'array' AND json_array_length(${jsonCol}) > 0 AND NOT EXISTS (SELECT 1 FROM json_each(${table}.${jsonCol}) j WHERE j.value NOT IN (SELECT id FROM adopt_projects))`;
  }
  const sessionCols = [...cols].filter((c) => SESSION_REF_COLUMN.test(c) && c !== "engine_session_id");
  const projectCols = [...cols].filter((c) => PROJECT_REF_COLUMN.test(c));
  if (!sessionCols.length && !projectCols.length) return null;
  const parts = [
    ...sessionCols.map((c) => `(${c} IS NULL OR ${c} IN (SELECT id FROM adopt_sessions))`),
    ...projectCols.map((c) => `(${c} IS NULL OR ${c} IN (SELECT id FROM adopt_projects) OR ${c} IN (SELECT src FROM adopt_remap))`),
    `(${[...sessionCols, ...projectCols].map((c) => `${c} IS NOT NULL`).join(" OR ")})`
  ];
  return parts.join(" AND ");
}

const columnsOf = (db: AdoptionDb, table: string) => new Set<string>(db.prepare(`PRAGMA table_info(${table})`).all().map((c) => String(c.name)));

/**
 * Adopt the signed-out account's drafts into the signed-in account. Returns null when there is
 * nothing to adopt, else counts (no ids, paths or secrets: safe to log).
 *
 * What counts as an anonymous draft is decided by the owner column alone: a workbench_sessions row
 * whose account_id is the local account (`local:<install>`). account_id is written once, from the
 * account current at creation (workbench/account.ts currentAccountId), and only this adoption changes
 * it. A session created while account A was signed in is `fluxgate:<A>` forever: signing A out
 * never turns it into a draft, and no later account can adopt it. Other rows move only together with
 * an adopted session or project: every column that holds a session id (whatever its name) or a
 * project id must point at one that moves (relatedRowsWhere), so a stray local row that points at
 * another account's session is never carried along, and rows that point at nothing stay.
 */
async function adoptLocalConversations(opts: AdoptionOptions): Promise<AdoptionResult | null> {
  const { db, dataRoot, attachmentsDir, from, to, beforeMigrate } = opts;
  const kind = transferKind(from, to);
  if (!kind) return null;
  const before = pendingLocalWork(db, from);
  if (before.projects === 0 && before.sessions === 0) return null;
  if (beforeMigrate) await beforeMigrate(from, to);
  // Security follow-up item 6: beforeMigrate can take seconds (engines winding down). If the
  // account changed meanwhile (sign-out, another login), nothing moves; the next run starts over.
  const assertTarget = () => {
    if (opts.targetStillCurrent && !opts.targetStillCurrent(to)) throw new AdoptionTargetChanged();
  };
  assertTarget();
  const sessionRows = db.prepare("SELECT id, engine_session_id AS engine FROM workbench_sessions WHERE account_id = ?").all(from);
  const projectRows = db.prepare("SELECT id, settings_json FROM workbench_projects WHERE account_id = ?").all(from);
  // One "No folder" project per account (SessionService.ensureNoFolderProject): drafts of the local
  // one join the account's own instead of adding a second one. The emptied local container stays.
  const targetNoFolder = db.prepare("SELECT id, settings_json FROM workbench_projects WHERE account_id = ? ORDER BY archived_at IS NOT NULL, created_at").all(to).find((r) => isNoFolderSettings(r.settings_json))?.id ?? null;
  const remap = new Map<string, string>();
  const projectIds = new Set<string>();
  for (const p of projectRows) {
    if (isNoFolderSettings(p.settings_json) && targetNoFolder) remap.set(String(p.id), String(targetNoFolder));
    else projectIds.add(String(p.id));
  }
  const sessionIds = new Set<string>(sessionRows.map((r) => String(r.id)));
  const moved: Record<string, number> = {};
  const kept: Record<string, number> = {};
  db.transaction(() => {
    assertTarget(); // checked again inside the transaction, right before anything is written
    db.prepare("CREATE TEMP TABLE IF NOT EXISTS adopt_sessions (id TEXT PRIMARY KEY)").run();
    db.prepare("CREATE TEMP TABLE IF NOT EXISTS adopt_projects (id TEXT PRIMARY KEY)").run();
    db.prepare("CREATE TEMP TABLE IF NOT EXISTS adopt_remap (src TEXT PRIMARY KEY, dst TEXT NOT NULL)").run();
    db.prepare("DELETE FROM adopt_sessions").run();
    db.prepare("DELETE FROM adopt_projects").run();
    db.prepare("DELETE FROM adopt_remap").run();
    for (const id of sessionIds) db.prepare("INSERT INTO adopt_sessions (id) VALUES (?)").run(id);
    for (const id of projectIds) db.prepare("INSERT INTO adopt_projects (id) VALUES (?)").run(id);
    for (const [src, dst] of remap) db.prepare("INSERT INTO adopt_remap (src, dst) VALUES (?, ?)").run(src, dst);
    db.prepare(OWNERSHIP_LOG_DDL).run();
    const projectExpr = "COALESCE((SELECT dst FROM adopt_remap WHERE src = project_id), project_id)";
    for (const t of adoptableTables(db)) {
      const cols = columnsOf(db, t);
      let sql: string;
      if (t === "workbench_projects") sql = "UPDATE OR IGNORE workbench_projects SET account_id = ? WHERE account_id = ? AND id IN (SELECT id FROM adopt_projects)";
      else if (t === "workbench_sessions") sql = `UPDATE OR IGNORE workbench_sessions SET account_id = ?, project_id = ${projectExpr} WHERE account_id = ?`;
      else {
        const where = relatedRowsWhere(t, cols);
        if (!where) {
          // Nothing ties these rows to a moved session or project: they stay where they were written.
          const left = Number(db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE account_id = ?`).get(from).n);
          if (left > 0) kept[t] = left;
          continue;
        }
        sql = `UPDATE OR IGNORE ${t} SET account_id = ?${cols.has("project_id") ? `, project_id = ${projectExpr}` : ""} WHERE account_id = ? AND ${where}`;
      }
      const n = db.prepare(sql).run(to, from).changes;
      if (n > 0) moved[t] = n;
      const left = Number(db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE account_id = ?`).get(from).n);
      if (left > 0) kept[t] = left;
    }
    const at = new Date().toISOString();
    db.prepare(FILE_QUEUE_DDL).run();
    const queue = db.prepare("INSERT INTO workbench_adoption_files (from_account, to_account, session_id, engine_session_id, created_at) VALUES (?, ?, ?, ?, ?)");
    for (const r of db.prepare("SELECT id, engine_session_id AS engine FROM workbench_sessions WHERE account_id = ? AND id IN (SELECT id FROM adopt_sessions)").all(to)) queue.run(from, to, String(r.id), r.engine ? String(r.engine) : null, at);
    for (const [src, dst] of remap) queue.run(from, to, `${MEMORY_ROW}${src}`, dst, at);
    const logRow = db.prepare("INSERT INTO workbench_ownership_log (at, reason, kind, row_id, from_account, to_account) VALUES (?, ?, ?, ?, ?, ?)");
    for (const r of db.prepare("SELECT id FROM workbench_sessions WHERE account_id = ? AND id IN (SELECT id FROM adopt_sessions)").all(to)) logRow.run(at, kind, "session", String(r.id), from, to);
    for (const r of db.prepare("SELECT id FROM workbench_projects WHERE account_id = ? AND id IN (SELECT id FROM adopt_projects)").all(to)) logRow.run(at, kind, "project", String(r.id), from, to);
  })();
  // The emptied local "No folder" container is kept on purpose, not because of a conflict.
  if (remap.size && kept.workbench_projects) {
    kept.workbench_projects -= remap.size;
    if (kept.workbench_projects <= 0) delete kept.workbench_projects;
  }
  const stillLocal = new Set<string>(db.prepare("SELECT id FROM workbench_sessions WHERE account_id = ?").all(from).map((r) => String(r.id)));
  for (const id of stillLocal) sessionIds.delete(id);
  const files = processFileTransfers({ db, dataRoot, attachmentsDir, fileOps: opts.fileOps });
  return { kind, projects: before.projects, sessions: sessionIds.size, moved, kept, attachments: files.attachments, transcripts: files.transcripts, copyErrors: files.errors, filesPending: files.pending };
}

const ADOPTION_RETRY_MS = 3e4;
const ADOPTION_MAX_RETRIES = 20;

export interface SupersededOwner {
  /** pending:<previous owner> the signed-out drafts go to. */
  accountId: string;
  /** Called once those drafts were moved (the marker is cleared). */
  done: () => void;
}

export interface LoginAdoptionWiring extends Omit<AdoptionOptions, "from" | "to"> {
  /** The local (signed-out) account. */
  from: () => string;
  /** The current account. */
  to: () => string;
  /** Pending owners the current Fluxgate account may claim (workbench/account.ts claimablePendingIds). */
  claimable?: (to: string) => string[];
  /** Previous owners another account replaced without a sign-out. */
  superseded?: () => SupersededOwner[];
  retryMs?: number;
  log?: Pick<Console, "log" | "warn">;
}

/**
 * Run the transfers whenever an account becomes current (integration/login-hooks: login,
 * start-up) and once now. Order: superseded drafts go to their previous owner first, then the current
 * account claims its own pending work, then it adopts the anonymous drafts. A failure (e.g. a
 * signed-out session still running) is retried every ADOPTION_RETRY_MS a bounded number of times;
 * the next login retries again.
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
      void run("retry");
    }, opts.retryMs ?? ADOPTION_RETRY_MS);
    timer.unref?.();
  };
  const run = (stage: string): Promise<AdoptionResult | null> => {
    if (stopped) return Promise.resolve(null);
    if (inflight) return inflight;
    const transfer = async (from: string, to: string) => {
      // A pending owner from a superseded session is fixed; an account target must still be current.
      const targetStillCurrent = to.startsWith("fluxgate:") ? (t: string) => opts.to() === t : undefined;
      const result = await adoptLocalConversations({ db: opts.db, dataRoot: opts.dataRoot, attachmentsDir: opts.attachmentsDir, from, to, beforeMigrate: opts.beforeMigrate, fileOps: opts.fileOps, targetStillCurrent });
      if (result) {
        const keptNote = Object.keys(result.kept).length ? `; left in place (conflict or not tied to a moved session): ${JSON.stringify(result.kept)}` : "";
        const what = result.kind === "claim" ? "claimed own pending work into the signed-in account" : result.kind === "superseded" ? "moved signed-out drafts to the pending account of the previous owner, who never signed out" : "adopted signed-out work into the signed-in account";
        log.log(`[workbench] ${what} (${stage}): ${result.sessions} session(s), ${result.projects} project(s), ${result.attachments} attachment(s), ${result.transcripts} transcript file(s)${keptNote}`);
      }
      return result;
    };
    // Files still queued from an earlier transfer (or the one just made) that could not be placed yet.
    const flushFiles = () => {
      const files = processFileTransfers({ db: opts.db, dataRoot: opts.dataRoot, attachmentsDir: opts.attachmentsDir, fileOps: opts.fileOps });
      if (files.attachments || files.transcripts) log.log(`[workbench] transferred files of moved sessions (${stage}): ${files.attachments} attachment(s), ${files.transcripts} transcript file(s)`);
      if (files.pending) log.warn(`[workbench] files of ${files.pending} moved session(s) could not be transferred yet (${stage}); retrying`);
      return files.pending;
    };
    const p = (async () => {
      try {
        flushFiles();
        const local = opts.from();
        let result: AdoptionResult | null = null;
        // The account may change while a transfer waits in beforeMigrate: start over for the account
        // that is current now (a login hook that joined this run must not be lost), a few times at most.
        // Every attempt re-reads the superseded owners first (Security PR #31 review N2): a login that
        // replaced the previous session during the wait has just written one, and the local drafts
        // must go to that previous owner's pending account before the new account adopts anything.
        for (let attempt = 0; ; attempt++) {
          for (const s of opts.superseded?.() ?? []) {
            await transfer(local, s.accountId);
            s.done();
          }
          const to = opts.to();
          if (!to.startsWith("fluxgate:")) break;
          try {
            for (const pending of opts.claimable?.(to) ?? []) await transfer(pending, to);
            result = await transfer(local, to);
            break;
          } catch (err) {
            if (!(err instanceof AdoptionTargetChanged) || attempt >= 2) throw err;
            log.warn(`[workbench] the signed-in account changed during the adoption (${stage}); nothing was moved, starting over`);
          }
        }
        if (flushFiles() > 0) scheduleRetry();
        else retries = 0;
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
  void run("startup");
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

export { AdoptionTargetChanged, ADOPTION_MAX_RETRIES, ADOPTION_RETRY_MS, KEEP_LOCAL_PATTERN, KEEP_LOCAL_TABLES, FILE_QUEUE_DDL, OWNERSHIP_LOG_DDL, adoptLocalConversations, processFileTransfers, adoptableTables, pendingLocalWork, transferKind, wireLoginAdoption };
