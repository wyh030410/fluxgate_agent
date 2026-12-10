// Image/video media creation has been retired from Fluxgate Agent (owner decision, 2026-12).
//
// What stays: text features (script rewrite, review, planning, storyboard text, prompt text), login,
// the code workbench, ordinary attachments, and every asset that was already generated (records,
// files, exports). What goes: creating, dispatching, retrying, polling or resuming image/video
// generation, plus the director (video canvas), image/video quick chats, and the e-commerce /
// outfit image workflows as entry points.
//
// This module is the single switch. Everything that could start media generation checks it:
//   - mediaCreationGate(): HTTP middleware answering 410 for the creation endpoints,
//   - assertMediaCreationEnabled(): service-level guard (generation, adapters, polling),
//   - retireInterruptedMediaWork(): startup step that marks unfinished media work from an older
//     version as failed with error code `media_creation_disabled` instead of resuming it. Rows are
//     only updated, never deleted, so history and generated files stay intact.
import type { Context, MiddlewareHandler } from "hono";

export const MEDIA_CREATION_ENABLED = false;
/** `reason` on HTTP 410 responses. */
export const MEDIA_CREATION_DISABLED_REASON = "MEDIA_CREATION_DISABLED";
/** `sys_task.error_code` for media work retired at startup. */
export const MEDIA_RETIRED_ERROR_CODE = "media_creation_disabled";
export const MEDIA_RETIRED_MESSAGE = "图片/视频创作功能已下线，历史素材仍可查看、打开和导出";

/** Modules the UI may still show. The rest stay valid ids (old settings parse) but are never visible. */
export const ENABLED_MODULES: readonly string[] = ["chat", "drama"];
export const RETIRED_MODULES: readonly string[] = ["image", "video", "director", "ecom", "outfit"];
/** quick_sessions.kind values that only exist to create media. */
export const MEDIA_SESSION_KINDS: readonly string[] = ["image", "video", "ecom", "outfit"];

export class MediaCreationDisabledError extends Error {
  readonly status = 410;
  readonly reason = MEDIA_CREATION_DISABLED_REASON;
  constructor(message: string = MEDIA_RETIRED_MESSAGE) {
    super(message);
    this.name = "MediaCreationDisabledError";
  }
}

export function assertMediaCreationEnabled(): void {
  if (!MEDIA_CREATION_ENABLED) throw new MediaCreationDisabledError();
}

export function isEnabledModule(id: unknown): boolean {
  return typeof id === "string" && ENABLED_MODULES.includes(id);
}

export function isMediaSessionKind(kind: unknown): boolean {
  return typeof kind === "string" && MEDIA_SESSION_KINDS.includes(kind);
}

export function mediaCreationDisabledBody() {
  return { code: 410, message: MEDIA_RETIRED_MESSAGE, reason: MEDIA_CREATION_DISABLED_REASON };
}

export function mediaCreationDisabledResponse(c: Context) {
  return c.json(mediaCreationDisabledBody(), 410);
}

// Endpoints (relative to /api/v1) that create or re-dispatch image/video generation.
// Reading, opening, exporting, deleting, favoriting and importing existing media stay open, and so
// does work inside an existing project (episodes, text, storyboards); only new projects are refused.
const RETIRED_ROUTES: ReadonlyArray<readonly [method: string, pattern: RegExp]> = [
  ["POST", /^\/tasks$/], // new image/video task (storyboard frames, batch video, ...)
  ["POST", /^\/tasks\/[^/]+\/recover$/], // re-poll an interrupted video task
  ["POST", /^\/quick\/sessions\/[^/]+\/media$/], // quick image/video generation (+ retry)
  ["POST", /^\/quick\/sessions\/[^/]+\/workflow-run$/], // e-commerce / outfit image sets
  ["POST", /^\/quick\/messages\/[^/]+\/workflow-rerun$/],
  ["POST", /^\/director\/projects$/], // new director (video canvas) project
  ["POST", /^\/dramas$/], // new short-drama project (QA 0.6.4 D-1: only past dramas stay viewable)
  ["POST", /^\/director\/shots\/[^/]+\/generate$/], // director image/video takes
  ["POST", /^\/covers\/episodes\/[^/]+\/generate$/], // AI cover art
  ["POST", /^\/characters\/[^/]+\/generate-image$/],
  ["POST", /^\/characters\/batch-generate-images$/],
  ["POST", /^\/scenes\/[^/]+\/generate-image$/],
  ["POST", /^\/props\/[^/]+\/generate-image$/]
];

const API_PREFIX = "/api/v1";

export function isRetiredMediaRoute(method: string, path: string): boolean {
  let p = path.startsWith(API_PREFIX + "/") ? path.slice(API_PREFIX.length) : path;
  p = p.replace(/\/+$/, "") || "/";
  const m = method.toUpperCase();
  return RETIRED_ROUTES.some(([rm, re]) => rm === m && re.test(p));
}

export function mediaCreationGate(): MiddlewareHandler {
  return async (c, next) => {
    if (!MEDIA_CREATION_ENABLED && isRetiredMediaRoute(c.req.method, c.req.path)) return mediaCreationDisabledResponse(c);
    await next();
  };
}

// --- startup retirement of unfinished media work --------------------------------------------

/** Minimal better-sqlite3 surface used here (keeps this module free of the db singleton). */
export interface SqliteLike {
  prepare(sql: string): {
    run(...params: unknown[]): { changes: number };
    all(...params: unknown[]): unknown[];
  };
  transaction<T>(fn: () => T): () => T;
}

export interface RetireResult {
  sysTasks: number;
  quickMessages: number;
  directorTakes: number;
  imageResults: number;
  episodeCovers: number;
}

const TERMINAL_TASK_STATUSES = ["completed", "failed", "cancelled", "canceled"];
const ACTIVE_ROW_STATUSES = ["pending", "processing", "queued", "polling", "submitting", "running"];
// Rows whose generation already finished locally are left alone: the normal resume steps only
// copy the saved local file into the row (no network, no new generation).
const finishedTask = (col: string) =>
  `EXISTS (SELECT 1 FROM sys_task t WHERE t.id = ${col} AND t.status = 'completed' AND t.local_path IS NOT NULL AND t.local_path <> '')`;
const list = (values: readonly string[]) => values.map((v) => `'${v}'`).join(", ");
const QUEUE_PARAM_KEYS = ["queued", "polishing", "waiting_anchor"];

function tableColumns(sqlite: SqliteLike, table: string): Set<string> {
  try {
    return new Set((sqlite.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((r) => r.name));
  } catch {
    return new Set();
  }
}

function stripQueueFlags(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw) return typeof raw === "string" ? raw : null;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return raw;
    let changed = false;
    for (const k of QUEUE_PARAM_KEYS) if (k in v) { delete v[k]; changed = true; }
    return changed ? JSON.stringify(v) : raw;
  } catch {
    return raw;
  }
}

/**
 * Marks image/video work an older version left unfinished (queued, processing, polling, waiting)
 * as failed so nothing resumes or re-dispatches it. Idempotent; only UPDATEs; tables or columns
 * missing from an old database are skipped.
 */
export function retireInterruptedMediaWork(sqlite: SqliteLike, nowIso: string = new Date().toISOString()): RetireResult {
  const result: RetireResult = { sysTasks: 0, quickMessages: 0, directorTakes: 0, imageResults: 0, episodeCovers: 0 };
  const run = () => {
    const task = tableColumns(sqlite, "sys_task");
    const hasTasks = task.has("status") && task.has("type");
    if (hasTasks) {
      result.sysTasks = sqlite.prepare(
        `UPDATE sys_task SET status = 'failed', error_code = ?, error_msg = ?, updated_at = ?
         WHERE type IN ('image', 'video') AND (status IS NULL OR status NOT IN (${list(TERMINAL_TASK_STATUSES)}))`
      ).run(MEDIA_RETIRED_ERROR_CODE, MEDIA_RETIRED_MESSAGE, nowIso).changes;
    }
    const done = (col: string) => (hasTasks ? `AND NOT ${finishedTask(col)}` : "");

    const qm = tableColumns(sqlite, "quick_messages");
    if (qm.has("status") && qm.has("kind")) {
      const rows = sqlite.prepare(
        `SELECT id, params FROM quick_messages
         WHERE status IN (${list(ACTIVE_ROW_STATUSES)})
           AND (kind IN ('image', 'video') OR params LIKE '%"workflow"%')
           ${qm.has("task_id") ? done("quick_messages.task_id") : ""}`
      ).all() as { id: number; params: unknown }[];
      const upd = sqlite.prepare(`UPDATE quick_messages SET status = 'failed', error = ?, params = ?, updated_at = ? WHERE id = ?`);
      for (const r of rows) result.quickMessages += upd.run(MEDIA_RETIRED_MESSAGE, stripQueueFlags(r.params), nowIso, r.id).changes;
    }

    const dt = tableColumns(sqlite, "director_takes");
    if (dt.has("status")) {
      result.directorTakes = sqlite.prepare(
        `UPDATE director_takes SET status = 'failed', error = ?, updated_at = ?
         WHERE status IN (${list(ACTIVE_ROW_STATUSES)}) ${dt.has("task_id") ? done("director_takes.task_id") : ""}`
      ).run(MEDIA_RETIRED_MESSAGE, nowIso).changes;
    }

    const ir = tableColumns(sqlite, "image_results");
    if (ir.has("status")) {
      result.imageResults = sqlite.prepare(
        `UPDATE image_results SET status = 'failed', error = ?, updated_at = ?
         WHERE status IN (${list(ACTIVE_ROW_STATUSES)}) ${ir.has("task_id") ? done("image_results.task_id") : ""}`
      ).run(MEDIA_RETIRED_MESSAGE, nowIso).changes;
    }

    const ec = tableColumns(sqlite, "episode_covers");
    if (ec.has("status")) {
      result.episodeCovers = sqlite.prepare(
        `UPDATE episode_covers SET status = 'failed', error = ?, updated_at = ?
         WHERE status IN (${list(ACTIVE_ROW_STATUSES)}) ${ec.has("task_id") ? done("episode_covers.task_id") : ""}`
      ).run(MEDIA_RETIRED_MESSAGE, nowIso).changes;
    }
  };
  sqlite.transaction(run)();
  return result;
}
