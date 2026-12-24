// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { endsWithQuestion } from "../contracts/behaviors";

function statusForApproval(kind) {
  return { status: "blocked", reason: kind === "question" || kind === "elicitation" ? "question" : kind === "plan" ? "plan_approval" : "waiting_approval", source: "rules", changedFiles: null };
}
function statusAtTurnEnd(input2) {
  let base7 = { source: "rules", changedFiles: input2.changedFiles };
  switch (input2.stopReason) {
    case "interrupted":
      return { ...base7, status: null, reason: "interrupted" };
    case "error":
      return { ...base7, status: "blocked", reason: "error" };
    case "max_turns":
    case "max_budget":
    case "max_tokens":
      return { ...base7, status: "blocked", reason: "limit" };
    case "refusal":
      return { ...base7, status: "blocked", reason: "refusal" };
    default:
      break;
  }
  return endsWithQuestion(input2.finalText) ? { ...base7, status: "blocked", reason: "needs_input" } : input2.changedFiles !== null && input2.changedFiles > 0 ? { ...base7, status: "review", reason: "uncommitted_changes" } : input2.prOpen ? { ...base7, status: "review", reason: "pr_open" } : { ...base7, status: "done", reason: "completed" };
}
function applyJudgeVerdict(rule, verdict) {
  return verdict ? verdict === "needs_input" ? { ...rule, status: "blocked", reason: "needs_input", source: "model" } : rule.reason === "uncommitted_changes" || rule.reason === "pr_open" ? { ...rule, source: "model" } : verdict === "review" ? { ...rule, status: "review", reason: "needs_review", source: "model" } : { ...rule, status: "done", reason: "completed", source: "model" } : rule;
}
// The small model that could double-check a label was asked directly, not through Claude Code; the rules decide alone.
const RUNNING_STATUS = { status: null, reason: "running", source: "rules", changedFiles: null };

export { RUNNING_STATUS, applyJudgeVerdict, statusAtTurnEnd, statusForApproval };
