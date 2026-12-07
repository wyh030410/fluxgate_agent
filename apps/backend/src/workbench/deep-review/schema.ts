// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";

function initWorkbenchDeepReviewSchema(db3) {
  db3.exec(WORKBENCH_DEEP_REVIEW_TABLES);
}
function toRunRecord(row) {
  return {
    id: row.id,
    accountId: row.account_id,
    sessionId: row.session_id,
    linkedReviewId: row.linked_review_id ?? null,
    reviewScope: "local_deep",
    isCloudService: !1,
    isUltrareview: !1,
    commandText: row.command_text,
    status: row.status,
    usageConfirmed: !!row.usage_confirmed,
    plannedSubagentCount: Number(row.planned_subagent_count ?? 3),
    startedSubagentCount: Number(row.started_subagent_count ?? 0),
    isIncomplete: !!row.is_incomplete,
    isEmptyDiff: !!row.is_empty_diff,
    autoAppliedFixes: !1,
    summary: row.summary,
    originDiffVersion: row.origin_diff_version,
    latestDiffVersion: row.latest_diff_version,
    lastFixMessageId: row.last_fix_message_id ?? null,
    stopElapsedMs: row.stop_elapsed_ms !== null && row.stop_elapsed_ms !== void 0 ? Number(row.stop_elapsed_ms) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function toSubagentRecord(row) {
  return {
    id: row.id,
    deepReviewId: row.deep_review_id,
    accountId: row.account_id,
    sessionId: row.session_id,
    direction: row.direction,
    title: row.title,
    status: row.status,
    engineSessionId: row.engine_session_id ?? null,
    parentPermissionMode: row.parent_permission_mode,
    effectivePermissionMode: row.effective_permission_mode || "plan",
    readOnly: !0,
    exceedsParentPermission: !1,
    modifiedSystemPreset: !1,
    startedAt: row.started_at ?? null,
    endedAt: row.ended_at ?? null,
    startedAtMs: row.started_at_ms !== null && row.started_at_ms !== void 0 ? Number(row.started_at_ms) : null,
    endedAtMs: row.ended_at_ms !== null && row.ended_at_ms !== void 0 ? Number(row.ended_at_ms) : null,
    durationMs: row.duration_ms !== null && row.duration_ms !== void 0 ? Number(row.duration_ms) : null,
    rawFindingCount: Number(row.raw_finding_count ?? 0),
    summary: row.summary ?? null,
    errorCode: row.error_code ?? null,
    errorMessage: row.error_message ?? null
  };
}
function toRawFindingRecord(row) {
  return {
    id: row.id,
    deepReviewId: row.deep_review_id,
    subagentId: row.subagent_id,
    accountId: row.account_id,
    sessionId: row.session_id,
    direction: row.direction,
    ordinal: Number(row.ordinal),
    filePath: row.file_path,
    side: row.side === "old" ? "old" : "new",
    lineNumber: row.line_number !== null && row.line_number !== void 0 ? Number(row.line_number) : null,
    endLineNumber: row.end_line_number !== null && row.end_line_number !== void 0 ? Number(row.end_line_number) : null,
    severity: row.severity || "medium",
    title: row.title,
    description: row.description,
    suggestion: row.suggestion ?? null,
    codeSnippet: row.code_snippet ?? null,
    mergedIntoFindingId: row.merged_into_finding_id ?? null,
    isDuplicate: !!row.is_duplicate,
    dedupReason: row.dedup_reason ?? "canonical",
    createdAt: row.created_at
  };
}
function toFindingRecord(row) {
  let statusHistory = [], sources = [], directions = [];
  try {
    let parsed = JSON.parse(row.status_history_json);
    Array.isArray(parsed) && (statusHistory = parsed);
  } catch {
  }
  try {
    let parsed = JSON.parse(row.sources_json);
    Array.isArray(parsed) && (sources = parsed);
  } catch {
  }
  try {
    let parsed = JSON.parse(row.directions_json);
    Array.isArray(parsed) && (directions = parsed);
  } catch {
  }
  return {
    id: row.id,
    reviewId: row.deep_review_id,
    accountId: row.account_id,
    sessionId: row.session_id,
    ordinal: Number(row.ordinal),
    filePath: row.file_path,
    side: row.side === "old" ? "old" : "new",
    lineNumber: row.line_number !== null && row.line_number !== void 0 ? Number(row.line_number) : null,
    endLineNumber: row.end_line_number !== null && row.end_line_number !== void 0 ? Number(row.end_line_number) : null,
    severity: row.severity || "medium",
    title: row.title,
    description: row.description,
    suggestion: row.suggestion ?? null,
    codeSnippet: row.code_snippet ?? null,
    originDiffVersion: row.origin_diff_version,
    currentDiffVersion: row.current_diff_version,
    resolvedDiffVersion: row.resolved_diff_version ?? null,
    inCurrentDiff: !!row.in_current_diff,
    unlocatableReason: row.unlocatable_reason ?? null,
    hunkHeader: row.hunk_header ?? null,
    lineContent: row.line_content ?? null,
    status: row.status || "open",
    fixMessageId: row.fix_message_id ?? null,
    dismissedAt: row.dismissed_at ?? null,
    resolvedAt: row.resolved_at ?? null,
    statusHistory,
    sources,
    directions,
    mergedRawCount: Number(row.merged_raw_count ?? 1),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
let WORKBENCH_DEEP_REVIEW_TABLES, SqliteDeepReviewStore;

    WORKBENCH_DEEP_REVIEW_TABLES = `
CREATE TABLE IF NOT EXISTS workbench_deep_review_runs (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  linked_review_id TEXT,
  review_scope TEXT NOT NULL DEFAULT 'local_deep',
  command_text TEXT NOT NULL,
  status TEXT NOT NULL,
  usage_confirmed INTEGER NOT NULL DEFAULT 0,
  planned_subagent_count INTEGER NOT NULL DEFAULT 3,
  started_subagent_count INTEGER NOT NULL DEFAULT 0,
  is_incomplete INTEGER NOT NULL DEFAULT 0,
  is_empty_diff INTEGER NOT NULL DEFAULT 0,
  auto_applied_fixes INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  origin_diff_version TEXT NOT NULL,
  latest_diff_version TEXT NOT NULL,
  last_fix_message_id TEXT,
  stop_elapsed_ms INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_deep_review_runs_session
  ON workbench_deep_review_runs(account_id, session_id, created_at);

CREATE TABLE IF NOT EXISTS workbench_deep_review_subagents (
  id TEXT PRIMARY KEY,
  deep_review_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  direction TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  engine_session_id TEXT,
  parent_permission_mode TEXT NOT NULL,
  effective_permission_mode TEXT NOT NULL DEFAULT 'plan',
  started_at TEXT,
  ended_at TEXT,
  started_at_ms INTEGER,
  ended_at_ms INTEGER,
  duration_ms INTEGER,
  raw_finding_count INTEGER NOT NULL DEFAULT 0,
  summary TEXT,
  error_code TEXT,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_workbench_deep_review_subagents_run
  ON workbench_deep_review_subagents(account_id, session_id, deep_review_id);

CREATE TABLE IF NOT EXISTS workbench_deep_review_raw_findings (
  id TEXT PRIMARY KEY,
  deep_review_id TEXT NOT NULL,
  subagent_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  direction TEXT NOT NULL,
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
  merged_into_finding_id TEXT,
  is_duplicate INTEGER NOT NULL DEFAULT 0,
  dedup_reason TEXT NOT NULL DEFAULT 'canonical',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_deep_review_raw_findings_run
  ON workbench_deep_review_raw_findings(account_id, session_id, deep_review_id, ordinal);

CREATE TABLE IF NOT EXISTS workbench_deep_review_findings (
  id TEXT PRIMARY KEY,
  deep_review_id TEXT NOT NULL,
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
  sources_json TEXT NOT NULL DEFAULT '[]',
  directions_json TEXT NOT NULL DEFAULT '[]',
  merged_raw_count INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_deep_review_findings_run
  ON workbench_deep_review_findings(account_id, session_id, deep_review_id, ordinal);
`;
    SqliteDeepReviewStore = class {
      db;
      constructor(db3) {
        this.db = db3, initWorkbenchDeepReviewSchema(this.db);
      }
      createRun(input2) {
        let id = input2.id ?? newUuid(), now5 = input2.createdAt ?? nowIso(), latestDiffVersion = input2.latestDiffVersion ?? input2.originDiffVersion;
        return this.db.prepare(`
      INSERT INTO workbench_deep_review_runs (
        id, account_id, session_id, linked_review_id, review_scope, command_text,
        status, usage_confirmed, planned_subagent_count, started_subagent_count,
        is_incomplete, is_empty_diff, auto_applied_fixes, summary,
        origin_diff_version, latest_diff_version, last_fix_message_id, stop_elapsed_ms,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'local_deep', ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, NULL, NULL, ?, ?)
    `).run(
          id,
          input2.accountId,
          input2.sessionId,
          input2.linkedReviewId ?? null,
          input2.commandText,
          input2.status,
          input2.usageConfirmed ? 1 : 0,
          input2.plannedSubagentCount,
          input2.startedSubagentCount,
          input2.isIncomplete ? 1 : 0,
          input2.isEmptyDiff ? 1 : 0,
          input2.summary,
          input2.originDiffVersion,
          latestDiffVersion,
          now5,
          now5
        ), this.getRun(input2.accountId, input2.sessionId, id);
      }
      getRun(accountId, sessionId2, deepReviewId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_deep_review_runs
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).get(accountId, sessionId2, deepReviewId);
        return row ? toRunRecord(row) : null;
      }
      getLatestRun(accountId, sessionId2) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_deep_review_runs
      WHERE account_id = ? AND session_id = ?
      ORDER BY created_at DESC, rowid DESC
      LIMIT 1
    `).get(accountId, sessionId2);
        return row ? toRunRecord(row) : null;
      }
      listRuns(accountId, sessionId2) {
        return this.db.prepare(`
      SELECT * FROM workbench_deep_review_runs
      WHERE account_id = ? AND session_id = ?
      ORDER BY created_at DESC, rowid DESC
    `).all(accountId, sessionId2).map(toRunRecord);
      }
      updateRun(accountId, sessionId2, deepReviewId, patch) {
        let current = this.getRun(accountId, sessionId2, deepReviewId);
        if (!current) return null;
        let now5 = nowIso();
        return this.db.prepare(`
      UPDATE workbench_deep_review_runs
      SET linked_review_id = ?,
          status = ?,
          usage_confirmed = ?,
          started_subagent_count = ?,
          is_incomplete = ?,
          is_empty_diff = ?,
          summary = ?,
          latest_diff_version = ?,
          last_fix_message_id = ?,
          stop_elapsed_ms = ?,
          updated_at = ?
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).run(
          patch.linkedReviewId !== void 0 ? patch.linkedReviewId : current.linkedReviewId,
          patch.status ?? current.status,
          (patch.usageConfirmed !== void 0 ? patch.usageConfirmed : current.usageConfirmed) ? 1 : 0,
          patch.startedSubagentCount !== void 0 ? patch.startedSubagentCount : current.startedSubagentCount,
          (patch.isIncomplete !== void 0 ? patch.isIncomplete : current.isIncomplete) ? 1 : 0,
          (patch.isEmptyDiff !== void 0 ? patch.isEmptyDiff : current.isEmptyDiff) ? 1 : 0,
          patch.summary ?? current.summary,
          patch.latestDiffVersion ?? current.latestDiffVersion,
          patch.lastFixMessageId !== void 0 ? patch.lastFixMessageId : current.lastFixMessageId,
          patch.stopElapsedMs !== void 0 ? patch.stopElapsedMs : current.stopElapsedMs,
          now5,
          accountId,
          sessionId2,
          deepReviewId
        ), this.getRun(accountId, sessionId2, deepReviewId);
      }
      createSubagent(input2) {
        let id = input2.id ?? newUuid();
        return this.db.prepare(`
      INSERT INTO workbench_deep_review_subagents (
        id, deep_review_id, account_id, session_id, direction, title, status,
        engine_session_id, parent_permission_mode, effective_permission_mode,
        started_at, ended_at, started_at_ms, ended_at_ms, duration_ms,
        raw_finding_count, summary, error_code, error_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL)
    `).run(
          id,
          input2.deepReviewId,
          input2.accountId,
          input2.sessionId,
          input2.direction,
          input2.title,
          input2.status,
          input2.engineSessionId ?? null,
          input2.parentPermissionMode,
          input2.effectivePermissionMode
        ), this.getSubagent(input2.accountId, input2.sessionId, input2.deepReviewId, id);
      }
      getSubagent(accountId, sessionId2, deepReviewId, subagentId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_deep_review_subagents
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ? AND id = ?
    `).get(accountId, sessionId2, deepReviewId, subagentId);
        return row ? toSubagentRecord(row) : null;
      }
      listSubagents(accountId, sessionId2, deepReviewId) {
        return this.db.prepare(`
      SELECT * FROM workbench_deep_review_subagents
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ?
      ORDER BY rowid ASC
    `).all(accountId, sessionId2, deepReviewId).map(toSubagentRecord);
      }
      updateSubagent(accountId, sessionId2, deepReviewId, subagentId, patch) {
        let current = this.getSubagent(accountId, sessionId2, deepReviewId, subagentId);
        return current ? (this.db.prepare(`
      UPDATE workbench_deep_review_subagents
      SET status = ?,
          engine_session_id = ?,
          started_at = ?,
          ended_at = ?,
          started_at_ms = ?,
          ended_at_ms = ?,
          duration_ms = ?,
          raw_finding_count = ?,
          summary = ?,
          error_code = ?,
          error_message = ?
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ? AND id = ?
    `).run(
          patch.status ?? current.status,
          patch.engineSessionId !== void 0 ? patch.engineSessionId : current.engineSessionId,
          patch.startedAt !== void 0 ? patch.startedAt : current.startedAt,
          patch.endedAt !== void 0 ? patch.endedAt : current.endedAt,
          patch.startedAtMs !== void 0 ? patch.startedAtMs : current.startedAtMs,
          patch.endedAtMs !== void 0 ? patch.endedAtMs : current.endedAtMs,
          patch.durationMs !== void 0 ? patch.durationMs : current.durationMs,
          patch.rawFindingCount !== void 0 ? patch.rawFindingCount : current.rawFindingCount,
          patch.summary !== void 0 ? patch.summary : current.summary,
          patch.errorCode !== void 0 ? patch.errorCode : current.errorCode,
          patch.errorMessage !== void 0 ? patch.errorMessage : current.errorMessage,
          accountId,
          sessionId2,
          deepReviewId,
          subagentId
        ), this.getSubagent(accountId, sessionId2, deepReviewId, subagentId)) : null;
      }
      replaceFindingsAndRaws(accountId, sessionId2, deepReviewId, findings, rawFindings) {
        this.db.transaction(() => {
          this.db.prepare(`
        DELETE FROM workbench_deep_review_raw_findings
        WHERE account_id = ? AND session_id = ? AND deep_review_id = ?
      `).run(accountId, sessionId2, deepReviewId), this.db.prepare(`
        DELETE FROM workbench_deep_review_findings
        WHERE account_id = ? AND session_id = ? AND deep_review_id = ?
      `).run(accountId, sessionId2, deepReviewId);
          let insertRaw = this.db.prepare(`
        INSERT INTO workbench_deep_review_raw_findings (
          id, deep_review_id, subagent_id, account_id, session_id, direction,
          ordinal, file_path, side, line_number, end_line_number, severity,
          title, description, suggestion, code_snippet, merged_into_finding_id,
          is_duplicate, dedup_reason, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
          for (let raw2 of rawFindings)
            insertRaw.run(
              raw2.id,
              deepReviewId,
              raw2.subagentId,
              accountId,
              sessionId2,
              raw2.direction,
              raw2.ordinal,
              raw2.filePath,
              raw2.side,
              raw2.lineNumber,
              raw2.endLineNumber,
              raw2.severity,
              raw2.title,
              raw2.description,
              raw2.suggestion,
              raw2.codeSnippet,
              raw2.mergedIntoFindingId,
              raw2.isDuplicate ? 1 : 0,
              raw2.dedupReason,
              raw2.createdAt
            );
          let insertFinding = this.db.prepare(`
        INSERT INTO workbench_deep_review_findings (
          id, deep_review_id, account_id, session_id, ordinal, file_path, side,
          line_number, end_line_number, severity, title, description,
          suggestion, code_snippet, origin_diff_version, current_diff_version,
          resolved_diff_version, in_current_diff, unlocatable_reason,
          hunk_header, line_content, status, fix_message_id, dismissed_at,
          resolved_at, status_history_json, sources_json, directions_json,
          merged_raw_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
          for (let f of findings)
            insertFinding.run(
              f.id,
              deepReviewId,
              accountId,
              sessionId2,
              f.ordinal,
              f.filePath,
              f.side,
              f.lineNumber,
              f.endLineNumber,
              f.severity,
              f.title,
              f.description,
              f.suggestion,
              f.codeSnippet,
              f.originDiffVersion,
              f.currentDiffVersion,
              f.resolvedDiffVersion,
              f.inCurrentDiff ? 1 : 0,
              f.unlocatableReason,
              f.hunkHeader,
              f.lineContent,
              f.status,
              f.fixMessageId,
              f.dismissedAt,
              f.resolvedAt,
              JSON.stringify(f.statusHistory),
              JSON.stringify(f.sources),
              JSON.stringify(f.directions),
              f.mergedRawCount,
              f.createdAt,
              f.updatedAt
            );
        })();
      }
      listRawFindings(accountId, sessionId2, deepReviewId) {
        return this.db.prepare(`
      SELECT * FROM workbench_deep_review_raw_findings
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ?
      ORDER BY ordinal ASC, rowid ASC
    `).all(accountId, sessionId2, deepReviewId).map(toRawFindingRecord);
      }
      listFindings(accountId, sessionId2, deepReviewId) {
        return this.db.prepare(`
      SELECT * FROM workbench_deep_review_findings
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ?
      ORDER BY ordinal ASC, rowid ASC
    `).all(accountId, sessionId2, deepReviewId).map(toFindingRecord);
      }
      getFinding(accountId, sessionId2, deepReviewId, findingId) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_deep_review_findings
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ? AND id = ?
    `).get(accountId, sessionId2, deepReviewId, findingId);
        return row ? toFindingRecord(row) : null;
      }
      updateFinding(accountId, sessionId2, deepReviewId, findingId, patch) {
        let current = this.getFinding(accountId, sessionId2, deepReviewId, findingId);
        if (!current) return null;
        let now5 = nowIso();
        return this.db.prepare(`
      UPDATE workbench_deep_review_findings
      SET current_diff_version = ?,
          resolved_diff_version = ?,
          in_current_diff = ?,
          unlocatable_reason = ?,
          hunk_header = ?,
          line_content = ?,
          status = ?,
          fix_message_id = ?,
          dismissed_at = ?,
          resolved_at = ?,
          status_history_json = ?,
          updated_at = ?
      WHERE account_id = ? AND session_id = ? AND deep_review_id = ? AND id = ?
    `).run(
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
          deepReviewId,
          findingId
        ), this.getFinding(accountId, sessionId2, deepReviewId, findingId);
      }
    };

export { SqliteDeepReviewStore, WORKBENCH_DEEP_REVIEW_TABLES, initWorkbenchDeepReviewSchema, toFindingRecord, toRawFindingRecord, toRunRecord, toSubagentRecord };
