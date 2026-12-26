// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { clip4 } from "./types";

function str9(v10) {
  return typeof v10 == "string" && v10.trim() ? v10 : null;
}
function baseName(path107) {
  let parts = path107.split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] ?? path107;
}
function activityOf(name40, input2, editedFiles) {
  let i = input2 && typeof input2 == "object" ? input2 : {};
  if (name40 === "Bash" || name40 === "PowerShell") {
    let command = str9(i.command);
    return { kind: "command", detail: command ? clip4(command.split(/\r?\n/)[0].trim(), 80) : null, count: null };
  }
  if (EDIT_TOOLS2.has(name40)) return { kind: "edit", detail: null, count: Math.max(1, editedFiles) };
  if (name40 === "Read") {
    let p = str9(i.file_path) ?? str9(i.path);
    return { kind: "read", detail: p ? clip4(baseName(p), 60) : null, count: null };
  }
  if (name40 === "Grep" || name40 === "Glob") {
    let q10 = str9(i.pattern) ?? str9(i.query);
    return { kind: "search", detail: q10 ? clip4(q10, 60) : null, count: null };
  }
  if (name40 === "WebFetch" || name40 === "WebSearch") {
    let q10 = str9(i.url) ?? str9(i.query);
    return { kind: "web", detail: q10 ? clip4(q10, 80) : null, count: null };
  }
  if (name40 === "Task" || name40 === "Agent") {
    let d = str9(i.description);
    return { kind: "subagent", detail: d ? clip4(d, 60) : null, count: null };
  }
  return { kind: "tool", detail: clip4(name40.replace(/^mcp__[^_]+(?:_[^_]+)*__/, ""), 60), count: null };
}
function editedPath(input2) {
  let i = input2 && typeof input2 == "object" ? input2 : {};
  return str9(i.file_path) ?? str9(i.notebook_path) ?? str9(i.path);
}
function deriveSideStatus(events2, opts) {
  let now5 = opts.now ?? Date.now(), replyMax = opts.replyMax ?? 200, startedAt = null, updatedAt = null, activeMs = 0, openTurn = null, lastTurnId = null, lastStop = null, tasks3 = null, openTools = /* @__PURE__ */ new Map(), editedThisTurn = /* @__PURE__ */ new Set(), lastReply = null, turnReply = null, pending = /* @__PURE__ */ new Map(), lastErrorAfterTurn = !1;
  for (let e10 of events2)
    switch (startedAt || (startedAt = e10.ts), updatedAt = e10.ts, e10.kind) {
      case "turn.started":
        openTurn = { id: e10.turnId, startedMs: Date.parse(e10.ts) || now5 }, openTools.clear(), editedThisTurn = /* @__PURE__ */ new Set(), turnReply = null, lastErrorAfterTurn = !1;
        break;
      case "turn.completed": {
        let started = openTurn?.startedMs ?? null;
        activeMs += e10.payload.durationMs ?? (started !== null ? Math.max(0, (Date.parse(e10.ts) || now5) - started) : 0), lastTurnId = e10.turnId ?? openTurn?.id ?? lastTurnId, lastStop = e10.payload.stopReason, turnReply && (lastReply = turnReply), openTurn = null, openTools.clear();
        break;
      }
      case "tool.started":
        e10.payload.parentToolUseId === null && openTools.set(e10.payload.toolUseId, { name: e10.payload.name, input: null });
        break;
      case "tool.input":
        if (e10.payload.parentToolUseId === null && (openTools.set(e10.payload.toolUseId, { name: e10.payload.name, input: e10.payload.input }), EDIT_TOOLS2.has(e10.payload.name))) {
          let p = editedPath(e10.payload.input);
          p && editedThisTurn.add(p.toLowerCase());
        }
        break;
      case "tool.result":
        openTools.delete(e10.payload.toolUseId);
        break;
      case "assistant.message":
        e10.payload.parentToolUseId === null && e10.payload.text.trim() && (turnReply = e10.payload.text.trim(), openTurn || (lastReply = turnReply));
        break;
      case "tasks.updated": {
        let items = e10.payload.items;
        tasks3 = items.length ? { done: items.filter((t2) => t2.status === "completed").length, total: items.length } : null;
        break;
      }
      case "permission.requested":
        pending.set(e10.payload.requestId, e10.payload.kind === "question" || e10.payload.kind === "elicitation" ? "question" : e10.payload.kind === "plan" ? "plan" : "approval");
        break;
      case "permission.resolved":
        pending.delete(e10.payload.requestId);
        break;
      case "error":
        e10.payload.scope !== "turn" && (lastErrorAfterTurn = !0);
        break;
      default:
        break;
    }
  openTurn && (activeMs += Math.max(0, now5 - openTurn.startedMs));
  let busy = BUSY.has(opts.state) || openTurn !== null, waiting = opts.pendingApprovals > 0 || opts.state === "waiting_approval", status2;
  waiting ? status2 = "needs_you" : busy ? status2 = "running" : opts.resolved ? status2 = "resolved" : opts.state === "error" || lastErrorAfterTurn || lastStop !== null && ERROR_STOPS.has(lastStop) ? status2 = "error" : lastStop === "interrupted" ? status2 = "stopped" : status2 = "idle";
  let activity = null;
  if (status2 === "running") {
    let open2 = [...openTools.values()].pop();
    activity = open2 ? activityOf(open2.name, open2.input, editedThisTurn.size) : { kind: "working", detail: null, count: null };
  }
  let waitingFor = status2 === "needs_you" ? [...pending.values()].pop() ?? "approval" : null, reply = lastReply ?? turnReply;
  return {
    status: status2,
    waitingFor,
    tasks: tasks3,
    activity,
    activeMs,
    startedAt,
    updatedAt,
    lastReply: reply ? clip4(reply.replace(/\s+/g, " ").trim(), replyMax) : null,
    lastTurnId,
    lastStopReason: lastStop
  };
}
function replyOfTurn(events2, turnId) {
  let text9 = null;
  for (let e10 of events2)
    e10.kind === "assistant.message" && e10.payload.parentToolUseId === null && (turnId === null || e10.turnId === turnId) && e10.payload.text.trim() && (text9 = e10.payload.text.trim());
  return text9;
}
let BUSY, ERROR_STOPS, EDIT_TOOLS2;

    BUSY = /* @__PURE__ */ new Set(["starting", "running", "stopping"]), ERROR_STOPS = /* @__PURE__ */ new Set(["error", "max_tokens", "max_turns", "max_budget", "refusal"]), EDIT_TOOLS2 = /* @__PURE__ */ new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

export { BUSY, EDIT_TOOLS2, ERROR_STOPS, activityOf, baseName, deriveSideStatus, editedPath, replyOfTurn, str9 };
