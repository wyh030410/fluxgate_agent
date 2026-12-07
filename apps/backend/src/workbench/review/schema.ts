// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";

function initWorkbenchReviewSchema(db3) {
  db3.exec(WORKBENCH_REVIEW_TABLES);
}
function toRunRecord2(row) {
  return {
    id: row.id,
    accountId: row.account_id,
    sessionId: row.session_id,
    reviewScope: "local",
    isCloudService: !1,
    commandText: row.command_text,
    status: row.status || "completed",
    isEmptyDiff: !!row.is_empty_diff,
    summary: row.summary,
    originDiffVersion: row.origin_diff_version,
    latestDiffVersion: row.latest_diff_version,
    triggerMessageId: row.trigger_message_id,
    lastFixMessageId: row.last_fix_message_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function toFindingRecord2(row) {
  let statusHistory = [];
  try {
    let parsed = JSON.parse(row.status_history_json);
    Array.isArray(parsed) && (statusHistory = parsed);
  } catch {
    statusHistory = [];
  }
  return {
    id: row.id,
    reviewId: row.review_id,
    accountId: row.account_id,
    sessionId: row.session_id,
    ordinal: row.ordinal,
    filePath: row.file_path,
    side: row.side === "old" ? "old" : "new",
    lineNumber: row.line_number,
    endLineNumber: row.end_line_number,
    severity: row.severity || "medium",
    title: row.title,
    description: row.description,
    suggestion: row.suggestion,
    codeSnippet: row.code_snippet,
    originDiffVersion: row.origin_diff_version,
    currentDiffVersion: row.current_diff_version,
    resolvedDiffVersion: row.resolved_diff_version,
    inCurrentDiff: !!row.in_current_diff,
    unlocatableReason: row.unlocatable_reason ?? null,
    hunkHeader: row.hunk_header,
    lineContent: row.line_content,
    status: row.status || "open",
    fixMessageId: row.fix_message_id,
    dismissedAt: row.dismissed_at,
    resolvedAt: row.resolved_at,
    statusHistory,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
let WORKBENCH_REVIEW_TABLES, SqliteReviewStore;

    WORKBENCH_REVIEW_TABLES = `
CREATE TABLE IF NOT EXISTS workbench_review_runs (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  review_scope TEXT NOT NULL DEFAULT 'local',
  command_text TEXT NOT NULL,
  status TEXT NOT NULL,
  is_empty_diff INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  origin_diff_version TEXT NOT NULL,
  latest_diff_version TEXT NOT NULL,
  trigger_message_id TEXT,
  last_fix_message_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_review_runs_session
  ON workbench_review_runs(account_id, session_id, created_at);

CREATE TABLE IF NOT EXISTS workbench_review_findings (
  id TEXT PRIMARY KEY,
  review_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  ordinal INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  side TEXT NOT NULL DEFAULT 'new',
  line_number INTEGER,
  end_line_number INTEGER,
  severity TEXT NOT NULL DEFAULT 'medium',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  suggestion TEXT,
  code_snippet TEXT,
  origin_diff_version TEXT NOT NULL,
  current_diff_version TEXT NOT NULL,
  resolved_diff_version TEXT,
  in_current_diff INTEGER NOT NULL DEFAULT 1,
  unlocatable_reason TEXT,
  hunk_header TEXT,
  line_content TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  fix_message_id TEXT,
  dismissed_at TEXT,
  resolved_at TEXT,
  status_history_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_review_findings_review
  ON workbench_review_findings(account_id, session_id, review_id, ordinal);
`;
    SqliteReviewStore = class {
      db;
      constructor(db3) {
        this.db = db3, initWorkbenchReviewSchema(this.db);
      }
      createRun(input2) {
        let id = input2.id ?? newUuid(), now5 = input2.createdAt ?? nowIso(), latestDiffVersion = input2.latestDiffVersion ?? input2.originDiffVersion;
        return this.db.prepare(`
      INSERT INTO workbench_review_runs (
        id, account_id, session_id, review_scope, command_text, status,
        is_empty_diff, summary, origin_diff_version, latest_diff_version,
        trigger_message_id, last_fix_message_id, created_at, updated_at
      ) VALUES (?, ?, ?, 'local', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
          id,
          input2.accountId,
          input2.sessionId,
          input2.commandText,
          input2.status,
          input2.isEmptyDiff ? 1 : 0,
          input2.summary,
          input2.originDiffVersion,
          latestDiffVersion,
          input2.triggerMessageId ?? null,
          input2.lastFixMessageId ?? null,
          now5,
          now5
        ), this.getRun(input2.accountId, input2.sessionId, id);
      }
      getRun(accountId, sessionId2, reviewId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_review_runs
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).get(accountId, sessionId2, reviewId);
        return row ? toRunRecord2(row) : null;
      }
      getLatestRun(accountId, sessionId2) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_review_runs
      WHERE account_id = ? AND session_id = ?
      ORDER BY created_at DESC, rowid DESC
      LIMIT 1
    `).get(accountId, sessionId2);
        return row ? toRunRecord2(row) : null;
      }
      listRuns(accountId, sessionId2) {
        return this.db.prepare(`
      SELECT * FROM workbench_review_runs
      WHERE account_id = ? AND session_id = ?
      ORDER BY created_at DESC, rowid DESC
    `).all(accountId, sessionId2).map(toRunRecord2);
      }
      updateRun(accountId, sessionId2, reviewId, patch) {
        let current = this.getRun(accountId, sessionId2, reviewId);
        if (!current) return null;
        let now5 = nowIso();
        return this.db.prepare(`
      UPDATE workbench_review_runs
      SET status = ?, summary = ?, latest_diff_version = ?,
          trigger_message_id = ?, last_fix_message_id = ?, updated_at = ?
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).run(
          patch.status ?? current.status,
          patch.summary ?? current.summary,
          patch.latestDiffVersion ?? current.latestDiffVersion,
          patch.triggerMessageId !== void 0 ? patch.triggerMessageId : current.triggerMessageId,
          patch.lastFixMessageId !== void 0 ? patch.lastFixMessageId : current.lastFixMessageId,
          now5,
          accountId,
          sessionId2,
          reviewId
        ), this.getRun(accountId, sessionId2, reviewId);
      }
      createFinding(input2) {
        let id = input2.id ?? newUuid(), now5 = input2.createdAt ?? nowIso(), status2 = input2.status ?? "open", currentDiffVersion = input2.currentDiffVersion ?? input2.originDiffVersion, history = input2.statusHistory ?? [
          {
            status: status2,
            at: now5,
            diffVersion: input2.originDiffVersion,
            messageId: null,
            note: "created"
          }
        ];
        return this.db.prepare(`
      INSERT INTO workbench_review_findings (
        id, review_id, account_id, session_id, ordinal, file_path, side,
        line_number, end_line_number, severity, title, description,
        suggestion, code_snippet, origin_diff_version, current_diff_version,
        resolved_diff_version, in_current_diff, unlocatable_reason,
        hunk_header, line_content, status, fix_message_id, dismissed_at,
        resolved_at, status_history_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
          id,
          input2.reviewId,
          input2.accountId,
          input2.sessionId,
          input2.ordinal,
          input2.filePath,
          input2.side,
          input2.lineNumber,
          input2.endLineNumber ?? null,
          input2.severity,
          input2.title,
          input2.description,
          input2.suggestion ?? null,
          input2.codeSnippet ?? null,
          input2.originDiffVersion,
          currentDiffVersion,
          input2.resolvedDiffVersion ?? null,
          input2.inCurrentDiff ? 1 : 0,
          input2.unlocatableReason ?? null,
          input2.hunkHeader ?? null,
          input2.lineContent ?? null,
          status2,
          input2.fixMessageId ?? null,
          input2.dismissedAt ?? null,
          input2.resolvedAt ?? null,
          JSON.stringify(history),
          now5,
          now5
        ), this.getFinding(input2.accountId, input2.sessionId, input2.reviewId, id);
      }
      getFinding(accountId, sessionId2, reviewId, findingId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_review_findings
      WHERE account_id = ? AND session_id = ? AND review_id = ? AND id = ?
    `).get(accountId, sessionId2, reviewId, findingId);
        return row ? toFindingRecord2(row) : null;
      }
      listFindings(accountId, sessionId2, reviewId) {
        return this.db.prepare(`
      SELECT * FROM workbench_review_findings
      WHERE account_id = ? AND session_id = ? AND review_id = ?
      ORDER BY ordinal ASC, rowid ASC
    `).all(accountId, sessionId2, reviewId).map(toFindingRecord2);
      }
      updateFinding(accountId, sessionId2, reviewId, findingId, patch) {
        let current = this.getFinding(accountId, sessionId2, reviewId, findingId);
        if (!current) return null;
        let now5 = nowIso();
        return this.db.prepare(`
      UPDATE workbench_review_findings
      SET side = ?, line_number = ?, current_diff_version = ?, resolved_diff_version = ?,
          in_current_diff = ?, unlocatable_reason = ?, hunk_header = ?, line_content = ?,
          status = ?, fix_message_id = ?, dismissed_at = ?, resolved_at = ?,
          status_history_json = ?, updated_at = ?
      WHERE account_id = ? AND session_id = ? AND review_id = ? AND id = ?
    `).run(
          patch.side ?? current.side,
          patch.lineNumber !== void 0 ? patch.lineNumber : current.lineNumber,
          patch.currentDiffVersion ?? current.currentDiffVersion,
          patch.resolvedDiffVersion !== void 0 ? patch.resolvedDiffVersion : current.resolvedDiffVersion,
          (patch.inCurrentDiff !== void 0 ? patch.inCurrentDiff : current.inCurrentDiff) ? 1 : 0,
          patch.unlocatableReason !== void 0 ? patch.unlocatableReason : current.unlocatableReason,
          patch.hunkHeader !== void 0 ? patch.hunkHeader : current.hunkHeader,
          patch.lineContent !== void 0 ? patch.lineContent : current.lineContent,
          patch.status ?? current.status,
          patch.fixMessageId !== void 0 ? patch.fixMessageId : current.fixMessageId,
          patch.dismissedAt !== void 0 ? patch.dismissedAt : current.dismissedAt,
          patch.resolvedAt !== void 0 ? patch.resolvedAt : current.resolvedAt,
          JSON.stringify(patch.statusHistory ?? current.statusHistory),
          now5,
          accountId,
          sessionId2,
          reviewId,
          findingId
        ), this.getFinding(accountId, sessionId2, reviewId, findingId);
      }
    };

export { SqliteReviewStore, WORKBENCH_REVIEW_TABLES, initWorkbenchReviewSchema, toFindingRecord2, toRunRecord2 };
