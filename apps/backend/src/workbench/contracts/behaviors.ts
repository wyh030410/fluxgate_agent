// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";
import { PERMISSION_MODES } from "./permissions";

function checkBehaviorEvent(kind, payload) {
  let check3 = BEHAVIOR_EVENT_CHECKS[kind];
  return check3 ? check3(payload, `$.${kind}`) : `unknown kind ${kind}`;
}
function blockBodies(text9, tag) {
  let out2 = [], re6 = new RegExp(`<${tag}(\\s[^>]*)?>([\\s\\S]*?)(?:</${tag}\\s*>|$)`, "gi"), m;
  for (; (m = re6.exec(text9)) !== null; )
    out2.push({ attrs: m[1] ?? "", body: m[2] ?? "" }), m[0].length === 0 && re6.lastIndex++;
  return out2;
}
function clip3(s, max3) {
  let t2 = s.trim();
  return t2.length > max3 ? `${t2.slice(0, max3 - 1)}\u2026` : t2;
}
function parseSummaryBlock(text9) {
  let blocks = blockBodies(text9, SUMMARY_BLOCK_TAG), last2 = blocks[blocks.length - 1];
  if (!last2) return null;
  let recap = null, nextSteps = [], question = null, actions = [], current = null;
  for (let raw2 of last2.body.split(/\r?\n/)) {
    let line = raw2.replace(/^\s*[-*•]\s*/, "").trim();
    if (!line) continue;
    let m = /^(question|问题|actions?|options?|操作|选项|recap|summary|next(?:\s*steps?)?|总结|摘要|下一步)\s*[:：]\s*(.*)$/i.exec(line);
    if (m) {
      let label = m[1].trim(), value = m[2].trim();
      /^(question|问题)$/i.test(label) ? (current = "question", question = question ? `${question} ${value}`.trim() : value) : /^(actions?|options?|操作|选项)$/i.test(label) ? (current = "action", value && actions.push(value)) : /^(recap|summary|总结|摘要)$/i.test(label) ? (current = "recap", recap = recap ? `${recap} ${value}`.trim() : value) : (current = "next", value && nextSteps.push(value));
      continue;
    }
    current === "question" ? question = question ? `${question} ${line}` : line : current === "action" && actions.length > 0 ? actions[actions.length - 1] = `${actions[actions.length - 1]} ${line}` : current === "recap" ? recap = recap ? `${recap} ${line}` : line : current === "next" && nextSteps.length > 0 ? nextSteps[nextSteps.length - 1] = `${nextSteps[nextSteps.length - 1]} ${line}` : current === null && !recap && (recap = line, current = "recap");
  }
  let r = recap ? clip3(recap, MAX_RECAP) : null, q10 = question ? clip3(question, MAX_RECAP) : null, acts = actions.map((a) => clip3(a, MAX_STEP)).filter(Boolean).slice(0, 2);
  if (q10 && acts.length > 0)
    return { recap: r || null, nextSteps: [], question: q10, actions: acts };
  let steps = nextSteps.map((s) => clip3(s, MAX_STEP)).filter(Boolean).slice(0, 3);
  return !r && steps.length === 0 ? null : { recap: r || null, nextSteps: steps };
}
function attr(attrs, name40) {
  let m = new RegExp(`${name40}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(attrs);
  return m ? (m[2] ?? m[3] ?? "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&") : null;
}
function parseTaskBlock(text9) {
  if (typeof text9 != "string" || !text9 || (text9.match(new RegExp(`<${NEW_SESSION_TASK_TAG}(?=[\\s>/])`, "gi")) ?? []).length !== 1) return null;
  let body6 = text9.replace(/\s+$/, "");
  body6 = body6.replace(new RegExp(`\\n?[ \\t]*<${SUMMARY_BLOCK_TAG}(\\s[^>]*)?>[\\s\\S]*?</${SUMMARY_BLOCK_TAG}\\s*>$`, "i"), "").replace(/\s+$/, "");
  let m = new RegExp(`(^|\\n)( {0,3})<${NEW_SESSION_TASK_TAG}(\\s[^>]*)?>([\\s\\S]*?)</${NEW_SESSION_TASK_TAG}\\s*>$`, "i").exec(body6);
  if (!m) return null;
  let inner = m[4] ?? "";
  if (new RegExp(`</?${NEW_SESSION_TASK_TAG}`, "i").test(inner) || body6.slice(0, m.index).split(/\r?\n/).filter((line) => FENCE_LINE.test(line)).length % 2 === 1) return null;
  let prompt = clip3(inner, MAX_TASK);
  if (!prompt) return null;
  let rawTitle = attr(m[3] ?? "", "title");
  return { title: clip3(rawTitle && rawTitle.trim() ? rawTitle : prompt.split(/\r?\n/)[0], MAX_TITLE), prompt };
}
function visibleReplyText(text9) {
  let out2 = text9;
  for (let tag of [SUMMARY_BLOCK_TAG, NEW_SESSION_TASK_TAG])
    out2 = out2.replace(new RegExp(`<${tag}(\\s[^>]*)?>[\\s\\S]*?(?:</${tag}\\s*>|$)`, "gi"), "");
  let tail2 = /<([a-z-]*)$/i.exec(out2);
  return tail2 && tail2[1] !== void 0 && [SUMMARY_BLOCK_TAG, NEW_SESSION_TASK_TAG].some((t2) => t2.startsWith(tail2[1].toLowerCase())) && (out2 = out2.slice(0, tail2.index)), out2.replace(/\s+$/, "");
}
function endsWithQuestion(text9) {
  let lines = visibleReplyText(text9).split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean), last2 = lines[lines.length - 1];
  return !!(last2 && /[?？]\s*[)）*_`"”'’]*$/.test(last2));
}
let SUMMARY_BLOCK_TAG, NEW_SESSION_TASK_TAG, UNRELATED_TASK_MODES, SESSION_STATUS_LABELS, SESSION_STATUS_REASONS, SUMMARY_SUGGESTION_KEYS, TASK_SPAWN_STATUSES, nstr2, STOP_REASONS, BEHAVIOR_EVENT_CHECKS, MAX_RECAP, MAX_STEP, MAX_TITLE, MAX_TASK, FENCE_LINE;


    SUMMARY_BLOCK_TAG = "turn-summary", NEW_SESSION_TASK_TAG = "new-session-task", UNRELATED_TASK_MODES = ["ask", "new_session", "here"], SESSION_STATUS_LABELS = ["blocked", "review", "done"], SESSION_STATUS_REASONS = [
      "waiting_approval",
      "question",
      "plan_approval",
      "needs_input",
      "error",
      "limit",
      "refusal",
      "uncommitted_changes",
      "pr_open",
      "needs_review",
      "completed",
      "running",
      "interrupted",
      "disabled"
    ], SUMMARY_SUGGESTION_KEYS = ["review_changes", "commit_changes", "check_failed_command", "answer_question", "retry_turn", "continue_turn"], TASK_SPAWN_STATUSES = ["offered", "started", "failed", "dismissed"], nstr2 = c3.nullable(c3.string()), STOP_REASONS = ["end_turn", "interrupted", "error", "max_turns", "max_budget", "max_tokens", "refusal", "other"], BEHAVIOR_EVENT_CHECKS = {
      "session.status": c3.object({
        status: c3.nullable(c3.oneOf(SESSION_STATUS_LABELS)),
        reason: c3.oneOf(SESSION_STATUS_REASONS),
        source: c3.literal("rules", "model"),
        changedFiles: c3.nullable(c3.number({ min: 0, int: !0 }))
      }),
      "turn.summary": c3.object({
        userMessageId: c3.nullable(c3.uuid()),
        messageId: c3.nullable(c3.uuid()),
        source: c3.literal("model", "rules"),
        recap: c3.nullable(c3.string({ max: 1e3 })),
        nextSteps: c3.array(c3.string({ min: 1, max: 300 }), { max: 3 }),
        question: c3.optional(c3.nullable(c3.string({ max: 1e3 }))),
        actions: c3.optional(c3.array(c3.string({ min: 1, max: 300 }), { max: 2 })),
        facts: c3.object({
          stopReason: c3.oneOf(STOP_REASONS),
          durationMs: c3.nullable(c3.number({ min: 0 })),
          filesChanged: c3.array(c3.string({ min: 1, max: 1e3 }), { max: 20 }),
          filesChangedCount: c3.number({ min: 0, int: !0 }),
          commandsRun: c3.number({ min: 0, int: !0 }),
          commandsFailed: c3.number({ min: 0, int: !0 }),
          toolErrors: c3.number({ min: 0, int: !0 }),
          approvalsDenied: c3.number({ min: 0, int: !0 })
        }),
        suggestions: c3.array(c3.object({ key: c3.oneOf(SUMMARY_SUGGESTION_KEYS), detail: nstr2 }), { max: 6 })
      }),
      "task.spawned": c3.object({
        taskId: c3.uuid(),
        title: c3.string({ min: 1, max: 200 }),
        prompt: c3.string({ min: 1, max: 8e3 }),
        status: c3.oneOf(TASK_SPAWN_STATUSES),
        newSessionId: c3.nullable(c3.uuid()),
        mode: c3.oneOf(UNRELATED_TASK_MODES),
        permissionMode: c3.nullable(c3.oneOf(PERMISSION_MODES)),
        error: nstr2
      })
    };
    MAX_RECAP = 1e3, MAX_STEP = 300, MAX_TITLE = 200, MAX_TASK = 8e3;
    FENCE_LINE = /^ {0,3}(`{3,}|~{3,})/;

export { BEHAVIOR_EVENT_CHECKS, FENCE_LINE, MAX_RECAP, MAX_STEP, MAX_TASK, MAX_TITLE, NEW_SESSION_TASK_TAG, SESSION_STATUS_LABELS, SESSION_STATUS_REASONS, STOP_REASONS, SUMMARY_BLOCK_TAG, SUMMARY_SUGGESTION_KEYS, TASK_SPAWN_STATUSES, UNRELATED_TASK_MODES, attr, blockBodies, checkBehaviorEvent, clip3, endsWithQuestion, nstr2, parseSummaryBlock, parseTaskBlock, visibleReplyText };
