// The part of a session's event log that is the conversation now: /clear, a rewind and their undo add a
// `conversation.reset` event and delete nothing. Same rules as apps/backend/src/workbench/history.ts;
// apps/backend/test/conversation-rewind.test.mjs compares the two.
const CONVERSATION_KINDS = new Set([
  "turn.started", "turn.completed", "turn.summary", "message.user", "message.delivered", "assistant.delta", "assistant.message",
  "thinking.delta", "thinking.message", "tool.started", "tool.input", "tool.progress", "tool.result", "permission.requested",
  "permission.resolved", "tasks.updated", "subagent.started", "subagent.output", "subagent.ended", "context.usage",
  "context.compaction", "prompt.suggestion", "engine.retry", "error", "notification", "shell.command", "review.updated",
  "task.spawned", "conversation.reset"
]);
function visibleHistory(events) {
  let branch = [], other = new Map(), hiddenTurn = null;
  const state = (list) => list.filter((e) => !CONVERSATION_KINDS.has(e.kind));
  for (const e of events) {
    if (e.kind !== "conversation.reset") {
      if (hiddenTurn && e.turnId === hiddenTurn && CONVERSATION_KINDS.has(e.kind)) continue;
      branch.push(e);
      continue;
    }
    const { action, resetId, messageId, trigger } = e.payload;
    if (action === "undo" || action === "redo") {
      const back = other.get(resetId);
      if (!back) continue;
      other.set(resetId, branch);
      const known = new Set(back.map((x) => x.id)), marked = back.some((x) => x.kind === "conversation.reset" && x.payload.action === "undo" && x.payload.resetId === resetId);
      branch = [...back, ...state(branch).filter((x) => !known.has(x.id))].sort((a, b) => a.seq - b.seq);
      if (action === "undo" && !marked) branch.push(e);
      continue;
    }
    const cut = action === "rewind" ? branch.findIndex((x) => x.kind === "message.user" && x.payload.messageId === messageId) : 0;
    if (cut < 0) continue;
    // The /clear prompt itself belongs to neither side.
    other.set(resetId, action === "clear" ? branch.filter((x) => !(CONVERSATION_KINDS.has(x.kind) && (e.turnId && x.turnId === e.turnId || messageId && x.payload.messageId === messageId))) : branch);
    branch = [...branch.slice(0, cut), ...state(branch.slice(cut)), e];
    // The rest of the turn that ran /clear itself says nothing to the new conversation.
    if (action === "clear" && trigger === "clear") hiddenTurn = e.turnId;
  }
  return branch;
}

export { CONVERSATION_KINDS, visibleHistory };
