// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { PR_TABLE, initPrSchema } from "./schema";

function stringList2(v10) {
  return Array.isArray(v10) ? v10.filter((x2) => typeof x2 == "string") : [];
}
function fromRow(r) {
  let s = (v10) => String(v10), n = (v10) => v10 == null ? null : String(v10), b = (v10) => !!Number(v10), json3 = (v10, fallback) => {
    if (typeof v10 != "string" || !v10) return fallback;
    try {
      return JSON.parse(v10);
    } catch {
      return fallback;
    }
  };
  return {
    id: s(r.id),
    accountId: s(r.account_id),
    sessionId: s(r.session_id),
    prUrl: s(r.pr_url),
    prNumber: Number(r.pr_number),
    title: s(r.title),
    headBranch: s(r.head_branch),
    baseBranch: s(r.base_branch),
    prState: s(r.pr_state) || "open",
    ciStatus: n(r.ci_status) ?? null,
    lastCiCheck: n(r.last_ci_check),
    checks: json3(r.checks_json, []),
    fixedCheckIds: json3(r.fixed_check_ids_json, []),
    processedCommentIds: json3(r.processed_comment_ids_json, []),
    lastReviewCheck: n(r.last_review_check),
    isOffline: b(r.is_offline),
    autoFix: b(r.auto_fix),
    allowedReviewers: stringList2(json3(r.allowed_reviewers_json, [])),
    autoArchive: b(r.auto_archive),
    mergeWhenReady: b(r.merge_when_ready),
    mergeStrategy: s(r.merge_strategy) || "squash",
    runnerKind: s(r.runner_kind) || "local",
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at)
  };
}
let PrStore;


    PrStore = class {
      db;
      constructor(db3) {
        this.db = db3, initPrSchema(db3);
      }
      create(input2) {
        let id = newUuid(), at2 = nowIso();
        return this.db.prepare(`INSERT INTO ${PR_TABLE}
      (id, account_id, session_id, pr_url, pr_number, title, head_branch, base_branch, pr_state,
       merge_strategy, runner_kind, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)`).run(
          id,
          input2.accountId,
          input2.sessionId,
          input2.prUrl,
          input2.prNumber,
          input2.title,
          input2.headBranch,
          input2.baseBranch,
          input2.mergeStrategy ?? "squash",
          input2.runnerKind ?? "local",
          at2,
          at2
        ), this.getById(id);
      }
      /** A session manages one pull request; a new one takes the place of the one before. */
      replace(input2) {
        return this.db.prepare(`DELETE FROM ${PR_TABLE} WHERE account_id = ? AND session_id = ?`).run(input2.accountId, input2.sessionId), this.create(input2);
      }
      getById(id) {
        let r = this.db.prepare(`SELECT * FROM ${PR_TABLE} WHERE id = ?`).get(id);
        return r ? fromRow(r) : null;
      }
      getBySession(accountId, sessionId2) {
        let r = this.db.prepare(`SELECT * FROM ${PR_TABLE} WHERE account_id = ? AND session_id = ?`).get(accountId, sessionId2);
        return r ? fromRow(r) : null;
      }
      listOpen(accountId) {
        return this.db.prepare(`SELECT * FROM ${PR_TABLE} WHERE account_id = ? AND pr_state = 'open' ORDER BY created_at`).all(accountId).map(fromRow);
      }
      update(accountId, sessionId2, patch) {
        let colMap = {
          prState: "pr_state",
          ciStatus: "ci_status",
          lastCiCheck: "last_ci_check",
          checks: "checks_json",
          fixedCheckIds: "fixed_check_ids_json",
          processedCommentIds: "processed_comment_ids_json",
          lastReviewCheck: "last_review_check",
          isOffline: "is_offline",
          autoFix: "auto_fix",
          allowedReviewers: "allowed_reviewers_json",
          autoArchive: "auto_archive",
          mergeWhenReady: "merge_when_ready",
          mergeStrategy: "merge_strategy"
        }, sets = [], values2 = [];
        for (let [key, value] of Object.entries(patch)) {
          if (value === void 0) continue;
          let col = colMap[key];
          sets.push(`${col} = ?`), Array.isArray(value) ? values2.push(JSON.stringify(value)) : typeof value == "boolean" ? values2.push(value ? 1 : 0) : values2.push(value);
        }
        return sets.length === 0 ? this.getBySession(accountId, sessionId2) : (sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE ${PR_TABLE} SET ${sets.join(", ")} WHERE account_id = ? AND session_id = ?`).run(...values2, accountId, sessionId2), this.getBySession(accountId, sessionId2));
      }
    };

export { PrStore, fromRow, stringList2 };
