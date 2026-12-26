// Which events of a session belong to the conversation the user sees now. /clear, a rewind and their undo do not
// delete anything: each adds a durable `conversation.reset` event, and readers of the log apply it with
// visibleHistory(). The interface has the same rules (apps/frontend/src/shared/lib/conversationHistory.js);
// test/conversation-rewind.test.mjs runs one table against both.
let CONVERSATION_KINDS = /* @__PURE__ */ new Set([
  "turn.started", "turn.completed", "turn.summary", "message.user", "message.delivered", "assistant.delta", "assistant.message",
  "thinking.delta", "thinking.message", "tool.started", "tool.input", "tool.progress", "tool.writing", "tool.result", "tool.denied", "permission.requested",
  "permission.resolved", "tasks.updated", "subagent.started", "subagent.output", "subagent.ended", "context.usage",
  "context.compaction", "prompt.suggestion", "engine.retry", "error", "notification", "shell.command", "review.updated",
  "task.spawned", "page.opened", "file.shown", "conversation.reset", "message.retracted", "message.held", "message.released", "remote.output_gap", "remote.process"
]);
/** Messages typed after a /clear that was still waiting: the ones the engine did not answer before it cleared. */
function sentAfterClear(branch: any, reset: any) {
  const from = reset.payload.messageId ? branch.findIndex((x: any) => x.kind === "message.user" && x.payload.messageId === reset.payload.messageId) : -1;
  if (from < 0) return [];
  const rest = branch.slice(from + 1), answered = new Set();
  for (const x of rest) if (x.turnId !== reset.turnId) {
    if (x.kind === "message.delivered") answered.add(x.payload.messageId);
    else if (x.kind === "turn.started") answered.add(x.payload.userMessageId);
  }
  const sent = new Set(rest.filter((x: any) => x.kind === "message.user" && !answered.has(x.payload.messageId)).map((x: any) => x.payload.messageId));
  return rest.filter((x: any) => (x.kind === "message.user" || x.kind === "message.delivered") && sent.has(x.payload.messageId));
}
/** Without what the engine took back (a reply that was refused and answered again). */
function withoutRetracted(events: any) {
  const blocks = new Set(), tools = new Set();
  for (const e of events) if (e.kind === "message.retracted") {
    for (const b of e.payload.blocks) blocks.add(`${b.messageId}:${b.blockIndex}`);
    for (const id of e.payload.toolUseIds) tools.add(id);
  }
  if (!blocks.size && !tools.size) return events;
  return events.filter(({ kind, payload: p }: any) => !(/^(assistant|thinking)\./.test(kind) && blocks.has(`${p.messageId}:${p.blockIndex}`) || (kind.startsWith("tool.") || kind === "permission.requested" || kind === "page.opened" || kind === "file.shown") && tools.has(p.toolUseId)));
}
/** Without "Claude has read the document" when the reading itself is no longer part of the conversation. */
function withoutUnread(events: any) {
  const results = new Set();
  for (const e of events) if (e.kind === "tool.result") results.add(e.payload.toolUseId);
  return events.filter(({ kind, payload: p }: any) => !(kind === "file.edited" && p.seen && p.toolUseId && !results.has(p.toolUseId)));
}
const isCopiedSummary = (e: any) => e.kind === "conversation.reset" && e.payload.action === "summarize" && e.payload.messageId === null;
function visibleHistory(events: any) {
  let branch: any[] = [], other = /* @__PURE__ */ new Map(), hiddenTurn = null;
  // A message that waited for a /clear stands behind it, although the log has it before.
  const place = /* @__PURE__ */ new Map(), at = (e: any) => place.get(e.id) ?? e.seq;
  const said = (messageId: any) => branch.some((x) => x.kind === "message.user" && x.payload.messageId === messageId);
  const state = (list: any) => list.filter((e: any) => !CONVERSATION_KINDS.has(e.kind));
  for (const e of events) {
    if (e.kind !== "conversation.reset") {
      if (hiddenTurn && e.turnId === hiddenTurn && CONVERSATION_KINDS.has(e.kind) && e.kind !== "message.user" && !(e.kind === "message.delivered" && said(e.payload.messageId))) continue;
      branch.push(e);
      continue;
    }
    const { action, resetId, messageId, trigger, direction } = e.payload;
    if (action === "undo" || action === "redo") {
      const back = other.get(resetId);
      if (!back) continue;
      other.set(resetId, branch);
      const known = new Set(back.map((x: any) => x.id)), marked = back.some((x: any) => x.kind === "conversation.reset" && x.payload.action === "undo" && x.payload.resetId === resetId);
      branch = [...back, ...state(branch).filter((x: any) => !known.has(x.id))].sort((a, b) => at(a) - at(b));
      if (action === "undo" && !marked) branch.push(e);
      continue;
    }
    // Copied into a fork: the fork begins with the summary, and there is no other side to go back to.
    if (isCopiedSummary(e)) {
      branch.push(e);
      continue;
    }
    // The part up to a message became a summary that stands where it was; the rest stays, but not how full the context was.
    if (action === "summarize" && direction === "up_to") {
      const from = branch.findIndex((x) => x.kind === "message.user" && x.payload.messageId === messageId);
      if (from < 0) continue;
      other.set(resetId, branch);
      const next = at(branch[from]);
      place.set(e.id, from ? (at(branch[from - 1]) + next) / 2 : next - 0.5);
      branch = [...state(branch.slice(0, from)), e, ...branch.slice(from).filter((x) => x.kind !== "context.usage")];
      continue;
    }
    const cut = action === "rewind" || action === "summarize" ? branch.findIndex((x) => x.kind === "message.user" && x.payload.messageId === messageId) : 0;
    if (cut < 0) continue;
    const waiting = action === "clear" ? sentAfterClear(branch, e) : [];
    waiting.forEach((x: any, i: any) => place.set(x.id, e.seq + (i + 1) / (waiting.length + 1)));
    // The /clear prompt itself belongs to neither side.
    other.set(resetId, action === "clear" ? branch.filter((x) => !waiting.includes(x) && !(CONVERSATION_KINDS.has(x.kind) && (e.turnId && x.turnId === e.turnId || messageId && x.payload.messageId === messageId))) : branch);
    branch = [...branch.slice(0, cut), ...state(branch.slice(cut)), e, ...waiting];
    // The rest of the turn that ran /clear itself says nothing to the new conversation.
    if (action === "clear" && trigger === "clear") hiddenTurn = e.turnId;
  }
  return withoutUnread(withoutRetracted(branch));
}

const isSaid = (e: any) => (e.kind === "message.user" || e.kind === "assistant.message") && !e.payload.parentToolUseId;
/** The last message of the conversation, and the summary when that is newer: then Claude knows more than up to the message. */
function newestOf(history: any) {
  const summary = history.findLastIndex((e: any) => e.kind === "conversation.reset" && e.payload.action === "summarize"), said = history.findLastIndex(isSaid);
  return { messageId: history[said]?.payload.messageId ?? null, summary: summary > said ? history[summary] : null };
}

/** What visibleHistory() needs of the log to say which messages are in the conversation. */
let SAID_KINDS = ["message.user", "message.delivered", "message.retracted", "turn.started", "assistant.message", "conversation.reset"];

export { CONVERSATION_KINDS, SAID_KINDS, isCopiedSummary, newestOf, visibleHistory };
