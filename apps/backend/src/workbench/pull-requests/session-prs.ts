// All pull requests that belong to a session, for the badges in the sidebar.
//
// `workbench_pr_items` keeps the one pull request a session manages from its details panel (automatic fixes,
// merge when ready). This list is wider and only shows state: a session may have opened several, also in the
// chat with `gh pr create`. Nothing here writes to GitHub.
import { initPrSchema } from "./schema";

export type PrState = "open" | "merged" | "closed";
export interface SessionPr { url: string; number: number; title: string; state: PrState }
/** The part of better-sqlite3 used here (its types are not installed). */
interface Database {
  exec(sql: string): unknown;
  prepare(sql: string): { run(...values: unknown[]): unknown; all(...values: unknown[]): unknown[] };
}
interface GhPr { title: string; state: string }
interface SessionEvent { accountId: string; sessionId: string; kind: string; payload: any }
interface Row { account_id: string; session_id: string; pr_url: string }

export const SESSION_PR_TABLE = "workbench_session_prs";
const REFRESH_INTERVAL_MS = 60_000;
/** Pull requests asked about per round, least recently checked first, so a long list never starts many programs. */
const REFRESH_BATCH = 10;
/** A closed pull request can be reopened on the website; asked about this often. */
const CLOSED_REFRESH_MS = 3_600_000;
const MAX_WATCHED_CALLS = 200;
const SHELL_TOOLS = new Set(["Bash", "PowerShell"]);
const GH_PR = /\bgh(?:\.exe)?["']?\s+pr\s+(create|merge|close|reopen)\b/g;

/** Address of a pull request without anything after the number, or null when it is not one. */
export function pullRequestUrl(text: string): { url: string; number: number } | null {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  const path = /^\/([\w.-]+)\/([\w.-]+)\/pull\/([1-9]\d{0,9})\/?$/.exec(url.pathname);
  if (!path || url.protocol !== "https:" || url.username || url.password) return null;
  return { url: `https://${url.host}/${path[1]}/${path[2]}/pull/${path[3]}`, number: Number(path[3]) };
}

/** `gh pr create` prints the address on a line of its own. An address inside other text is only a mention. */
export function createdPullRequests(output: string): { url: string; number: number }[] {
  const found = new Map<string, { url: string; number: number }>();
  for (const line of output.split(/\r?\n/)) {
    const pr = pullRequestUrl(line.trim());
    if (pr) found.set(pr.url, pr);
  }
  return [...found.values()];
}

export class SessionPrs {
  private readonly db: Database;
  private readonly getPr: (url: string) => Promise<GhPr | null>;
  private readonly accountId: () => string;
  private readonly now: () => string;
  /** The newest open pull request of a session, each time its state was read (the details panel manages it). */
  private readonly onOpen: (accountId: string, sessionId: string, url: string) => unknown;
  private readonly calls = new Map<string, { creates: boolean; changes: boolean }>();
  private readonly timer: NodeJS.Timeout;
  private refreshing: Promise<void> | null = null;

  constructor(opts: { db: Database; getPr: (url: string) => Promise<GhPr | null>; accountId: () => string; now?: () => string; intervalMs?: number; onOpen?: (accountId: string, sessionId: string, url: string) => unknown }) {
    this.db = opts.db;
    this.getPr = opts.getPr;
    this.accountId = opts.accountId;
    this.now = opts.now ?? (() => new Date().toISOString());
    this.onOpen = opts.onOpen ?? (() => {});
    initPrSchema(this.db);
    this.db.exec(`CREATE TABLE IF NOT EXISTS ${SESSION_PR_TABLE} (
      account_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      pr_url TEXT NOT NULL,
      pr_number INTEGER NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      -- 'open' | 'merged' | 'closed'
      pr_state TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL,
      checked_at TEXT,
      PRIMARY KEY (account_id, session_id, pr_url)
    )`);
    // Pull requests created from the details panel before this table existed.
    this.db.exec(`INSERT OR IGNORE INTO ${SESSION_PR_TABLE} (account_id, session_id, pr_url, pr_number, title, pr_state, created_at)
      SELECT account_id, session_id, pr_url, pr_number, title, pr_state, created_at FROM workbench_pr_items`);
    this.timer = setInterval(async () => {
      try {
        await this.refresh();
      } catch {
        // Tried again next round.
      }
    }, opts.intervalMs ?? REFRESH_INTERVAL_MS);
    this.timer.unref();
  }

  dispose() {
    clearInterval(this.timer);
  }

  /** { sessionId: pull requests, oldest first } */
  list(accountId: string): Record<string, SessionPr[]> {
    const rows = this.db.prepare(
      `SELECT session_id, pr_url, pr_number, title, pr_state FROM ${SESSION_PR_TABLE} WHERE account_id = ? ORDER BY created_at, pr_number`
    ).all(accountId) as { session_id: string; pr_url: string; pr_number: number; title: string; pr_state: PrState }[];
    const bySession: Record<string, SessionPr[]> = {};
    for (const row of rows)
      (bySession[row.session_id] ??= []).push({ url: row.pr_url, number: row.pr_number, title: row.title, state: row.pr_state });
    return bySession;
  }

  record(accountId: string, sessionId: string, url: string, title = "") {
    const pr = pullRequestUrl(url);
    if (!pr) return;
    this.db.prepare(
      `INSERT INTO ${SESSION_PR_TABLE} (account_id, session_id, pr_url, pr_number, title, created_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT DO UPDATE SET title = CASE WHEN excluded.title = '' THEN title ELSE excluded.title END`
    ).run(accountId, sessionId, pr.url, pr.number, title, this.now());
  }

  setState(accountId: string, sessionId: string, url: string, state: PrState) {
    const pr = pullRequestUrl(url);
    if (pr) this.db.prepare(`UPDATE ${SESSION_PR_TABLE} SET pr_state = ? WHERE account_id = ? AND session_id = ? AND pr_url = ?`).run(state, accountId, sessionId, pr.url);
  }

  /** Every event of every session: notices `gh pr …` commands that ran in the chat. */
  observe(event: SessionEvent) {
    const { accountId, sessionId, kind, payload } = event;
    if (kind === "session.deleted") {
      this.db.prepare(`DELETE FROM ${SESSION_PR_TABLE} WHERE account_id = ? AND session_id = ?`).run(accountId, sessionId);
      return;
    }
    if (kind !== "tool.input" && kind !== "tool.result") return;
    const call = `${sessionId}:${payload.toolUseId}`;
    if (kind === "tool.input") {
      const command = SHELL_TOOLS.has(payload.name) ? payload.input?.command : null;
      if (typeof command !== "string") return;
      const verbs = [...command.matchAll(GH_PR)].map((match) => match[1]);
      if (verbs.length === 0) return;
      // Calls that never got a result (engine stopped) must not pile up.
      if (this.calls.size >= MAX_WATCHED_CALLS) this.calls.delete(this.calls.keys().next().value as string);
      this.calls.set(call, { creates: verbs.includes("create"), changes: verbs.some((verb) => verb !== "create") });
      return;
    }
    const watched = this.calls.get(call);
    if (!watched) return;
    this.calls.delete(call);
    // Also after an error: in `gh pr create && npm test` the first half may have worked. A failed create prints
    // the address of the branch's existing pull request, which belongs to this session's work as well.
    if (watched.creates)
      for (const pr of createdPullRequests(String(payload.content ?? ""))) this.record(accountId, sessionId, pr.url);
    if (watched.creates || watched.changes) void this.refreshSession(accountId, sessionId).catch(() => {});
  }

  /** Asks GitHub about the open pull requests of the current account, now and then the closed ones. One round at a time. */
  refresh(): Promise<void> {
    return this.refreshing ??= this.check(this.db.prepare(
      `SELECT account_id, session_id, pr_url FROM ${SESSION_PR_TABLE} WHERE account_id = ? AND (pr_state = 'open' OR pr_state = 'closed' AND (checked_at IS NULL OR checked_at < ?)) ORDER BY checked_at IS NOT NULL, checked_at LIMIT ${REFRESH_BATCH}`
    ).all(this.accountId(), new Date(Date.parse(this.now()) - CLOSED_REFRESH_MS).toISOString()) as Row[]).finally(() => {
      this.refreshing = null;
    });
  }

  /** After a command that may have changed them, closed ones too (`gh pr reopen`). */
  refreshSession(accountId: string, sessionId: string): Promise<void> {
    return this.check(this.db.prepare(
      `SELECT account_id, session_id, pr_url FROM ${SESSION_PR_TABLE} WHERE account_id = ? AND session_id = ? ORDER BY created_at DESC LIMIT ${REFRESH_BATCH}`
    ).all(accountId, sessionId) as Row[]);
  }

  private async check(rows: Row[]) {
    for (const row of rows) {
      let pr: GhPr | null = null;
      try {
        pr = await this.getPr(row.pr_url);
      } catch {
        // Offline: keep the last known state.
      }
      const state = pr && ({ OPEN: "open", MERGED: "merged", CLOSED: "closed" } as Record<string, PrState>)[pr.state];
      // Without an answer (gh missing, not logged in, no access) only the time changes, so others get their turn.
      this.db.prepare(
        `UPDATE ${SESSION_PR_TABLE} SET checked_at = ?, pr_state = COALESCE(?, pr_state), title = COALESCE(?, title) WHERE account_id = ? AND session_id = ? AND pr_url = ?`
      ).run(this.now(), state || null, pr?.title || null, row.account_id, row.session_id, row.pr_url);
      if (state === "open" && this.newestOpen(row) === row.pr_url)
        try {
          await this.onOpen(row.account_id, row.session_id, row.pr_url);
        } catch {
          // Tried again next round.
        }
    }
  }

  private newestOpen(row: Row): string | undefined {
    return (this.db.prepare(
      `SELECT pr_url FROM ${SESSION_PR_TABLE} WHERE account_id = ? AND session_id = ? AND pr_state = 'open' ORDER BY created_at DESC, pr_number DESC LIMIT 1`
    ).all(row.account_id, row.session_id) as Row[])[0]?.pr_url;
  }
}
