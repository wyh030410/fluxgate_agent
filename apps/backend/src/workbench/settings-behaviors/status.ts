// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { endsWithQuestion, visibleReplyText } from "../contracts/behaviors";

function statusForApproval(kind) {
  return { status: "blocked", reason: kind === "question" ? "question" : kind === "plan" ? "plan_approval" : "waiting_approval", source: "rules", changedFiles: null };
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
function clipMiddle(text9, max3) {
  if (text9.length <= max3) return text9;
  let half2 = Math.floor((max3 - 5) / 2);
  return `${text9.slice(0, half2)}
\u2026
${text9.slice(-half2)}`;
}
function createMessagesStatusJudge(opts = {}) {
  let doFetch = opts.fetch ?? fetch, timeoutMs = opts.timeoutMs ?? 1e4;
  return async (input2) => {
    let { auth } = input2;
    if (auth.credential.kind === "none") return null;
    let base7 = (auth.baseUrl ?? "https://api.anthropic.com").replace(/\/+$/, ""), headers = { "content-type": "application/json", "anthropic-version": "2023-06-01" };
    auth.credential.kind === "bearer" ? headers.authorization = `Bearer ${auth.credential.token}` : headers["x-api-key"] = auth.credential.key;
    let model = auth.smallModel ?? opts.model ?? DEFAULT_JUDGE_MODEL, content = clipMiddle([
      `User request: ${input2.userText.trim() || "(none)"}`,
      `Changed files: ${input2.changedFiles ?? "unknown"}`,
      `Final reply: ${visibleReplyText(input2.finalText).trim() || "(empty)"}`
    ].join(`
`), JUDGE_MAX_CHARS), ac2 = new AbortController(), timer = setTimeout(() => ac2.abort(), timeoutMs);
    try {
      let res = await doFetch(`${base7}/v1/messages`, {
        method: "POST",
        headers,
        redirect: "error",
        signal: ac2.signal,
        body: JSON.stringify({ model, max_tokens: JUDGE_MAX_TOKENS, system: JUDGE_SYSTEM, messages: [{ role: "user", content }] })
      });
      if (!res.ok)
        return opts.log?.(`status judge: HTTP ${res.status}`), null;
      let text9 = ((await res.json()).content ?? []).map((b) => b.type === "text" ? b.text ?? "" : "").join(" ").toLowerCase(), m = /\b(needs_input|needs input|review|done)\b/.exec(text9);
      return m ? m[1] === "done" ? "done" : m[1] === "review" ? "review" : "needs_input" : null;
    } catch (err) {
      return opts.log?.(`status judge failed: ${err?.name === "AbortError" ? "timeout" : "request error"}`), null;
    } finally {
      clearTimeout(timer);
    }
  };
}
let RUNNING_STATUS, JUDGE_MAX_CHARS, JUDGE_MAX_TOKENS, DEFAULT_JUDGE_MODEL, JUDGE_SYSTEM;

    RUNNING_STATUS = { status: null, reason: "running", source: "rules", changedFiles: null };
    JUDGE_MAX_CHARS = 1500, JUDGE_MAX_TOKENS = 5, DEFAULT_JUDGE_MODEL = "claude-haiku-5-5", JUDGE_SYSTEM = "You label the state of a coding-agent session after its turn. Answer with exactly one word: done (the request is finished), needs_input (the reply asks the user a question or waits for a decision), or review (work is finished but the user should review changes or a plan).";

export { DEFAULT_JUDGE_MODEL, JUDGE_MAX_CHARS, JUDGE_MAX_TOKENS, JUDGE_SYSTEM, RUNNING_STATUS, applyJudgeVerdict, clipMiddle, createMessagesStatusJudge, statusAtTurnEnd, statusForApproval };
