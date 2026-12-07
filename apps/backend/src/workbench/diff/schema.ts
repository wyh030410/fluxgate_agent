// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";

function initWorkbenchDiffSchema(db3) {
  db3.exec(WORKBENCH_DIFF_TABLES);
}
function toRecord(row) {
  return {
    id: row.id,
    accountId: row.account_id,
    sessionId: row.session_id,
    filePath: row.file_path,
    side: row.side === "old" ? "old" : "new",
    lineNumber: row.line_number,
    diffVersion: row.diff_version,
    lineContent: row.line_content,
    hunkHeader: row.hunk_header,
    text: row.text,
    status: row.status === "stale" || row.status === "submitted" ? row.status : "draft",
    staleReason: null,
    suggestedLine: null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
let WORKBENCH_DIFF_TABLES, SqliteDiffCommentStore;

    WORKBENCH_DIFF_TABLES = `
CREATE TABLE IF NOT EXISTS workbench_diff_comments (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  file_path TEXT NOT NULL,
  side TEXT NOT NULL,
  line_number INTEGER NOT NULL,
  diff_version TEXT NOT NULL,
  line_content TEXT NOT NULL,
  hunk_header TEXT,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workbench_diff_comments_session
  ON workbench_diff_comments(account_id, session_id, status, created_at);
`;
    SqliteDiffCommentStore = class {
      db;
      constructor(db3) {
        this.db = db3, initWorkbenchDiffSchema(this.db);
      }
      create(input2) {
        let id = input2.id ?? newUuid(), now5 = input2.createdAt ?? nowIso(), status2 = input2.status ?? "draft";
        return this.db.prepare(`
      INSERT INTO workbench_diff_comments (
        id, account_id, session_id, file_path, side, line_number,
        diff_version, line_content, hunk_header, text, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
          id,
          input2.accountId,
          input2.sessionId,
          input2.filePath,
          input2.side,
          input2.lineNumber,
          input2.diffVersion,
          input2.lineContent,
          input2.hunkHeader,
          input2.text,
          status2,
          now5,
          now5
        ), this.get(input2.accountId, input2.sessionId, id);
      }
      get(accountId, sessionId2, id) {
        let row = this.db.prepare(`
      SELECT * FROM workbench_diff_comments
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).get(accountId, sessionId2, id);
        return row ? toRecord(row) : null;
      }
      list(accountId, sessionId2, opts) {
        return (opts?.includeSubmitted ? this.db.prepare(`
          SELECT * FROM workbench_diff_comments
          WHERE account_id = ? AND session_id = ?
          ORDER BY created_at ASC, rowid ASC
        `).all(accountId, sessionId2) : this.db.prepare(`
          SELECT * FROM workbench_diff_comments
          WHERE account_id = ? AND session_id = ? AND status != 'submitted'
          ORDER BY created_at ASC, rowid ASC
        `).all(accountId, sessionId2)).map(toRecord);
      }
      update(accountId, sessionId2, id, patch) {
        let current = this.get(accountId, sessionId2, id);
        if (!current) return null;
        let now5 = nowIso();
        return this.db.prepare(`
      UPDATE workbench_diff_comments
      SET side = ?, line_number = ?, diff_version = ?, line_content = ?,
          hunk_header = ?, text = ?, status = ?, updated_at = ?
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).run(
          patch.side ?? current.side,
          patch.lineNumber ?? current.lineNumber,
          patch.diffVersion ?? current.diffVersion,
          patch.lineContent ?? current.lineContent,
          patch.hunkHeader !== void 0 ? patch.hunkHeader : current.hunkHeader,
          patch.text ?? current.text,
          patch.status ?? current.status,
          now5,
          accountId,
          sessionId2,
          id
        ), this.get(accountId, sessionId2, id);
      }
      markSubmitted(accountId, sessionId2, ids2) {
        if (ids2.length === 0) return;
        let now5 = nowIso(), stmt = this.db.prepare(`
      UPDATE workbench_diff_comments
      SET status = 'submitted', updated_at = ?
      WHERE account_id = ? AND session_id = ? AND id = ?
    `);
        this.db.transaction((commentIds) => {
          for (let id of commentIds) stmt.run(now5, accountId, sessionId2, id);
        })(ids2);
      }
      delete(accountId, sessionId2, id) {
        return this.db.prepare(`
      DELETE FROM workbench_diff_comments
      WHERE account_id = ? AND session_id = ? AND id = ?
    `).run(accountId, sessionId2, id).changes > 0;
      }
    };

export { SqliteDiffCommentStore, WORKBENCH_DIFF_TABLES, initWorkbenchDiffSchema, toRecord };
