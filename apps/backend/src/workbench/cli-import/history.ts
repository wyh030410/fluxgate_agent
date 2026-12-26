// The conversation in a Claude Code transcript as workbench events, so an imported CLI session shows what was said.
import fs from "node:fs";
import { isUuid, newUuid } from "../contracts/common";
import { SdkEventMapper, ev2 } from "../runners/sdk-mapping";
import { tryParseLine } from "./scanner";

const READ_MAX = 32 * 1024 * 1024, EVENTS_MAX = 6000, TEXT_MAX = 200_000;

function readLines(filePath: any, max: any) {
  const fd = fs.openSync(filePath, "r");
  try {
    const size = fs.fstatSync(fd).size, start = Math.max(0, size - max), buffer = Buffer.alloc(size - start);
    let read = 0;
    while (read < buffer.length) {
      const n = fs.readSync(fd, buffer, read, buffer.length - read, start + read);
      if (!n) break;
      read += n;
    }
    const lines = buffer.toString("utf8", 0, read).split("\n");
    // Read from the middle, the first line is a piece of one.
    return { lines: start > 0 ? lines.slice(1) : lines, cut: start > 0 };
  } finally {
    fs.closeSync(fd);
  }
}
/** What the person typed: without the engine's own notes; a slash command as it was typed; "" for command output. */
export function userText(content: any) {
  let text = typeof content === "string" ? content : Array.isArray(content) ? content.map((b) => b?.type === "text" ? String(b.text ?? "") : b?.type === "image" ? "[image]" : "").filter(Boolean).join("\n") : "";
  if (/^\s*<(local-command-stdout|local-command-stderr|local-command-caveat|bash-stdout|bash-stderr|task-notification)>/.test(text)) return "";
  const command = /<command-name>\s*([^<]+?)\s*<\/command-name>/.exec(text);
  if (command) return `${command[1].startsWith("/") ? "" : "/"}${command[1]} ${/<command-args>([\s\S]*?)<\/command-args>/.exec(text)?.[1] ?? ""}`.trim();
  const bash = /^\s*<bash-input>([\s\S]*?)<\/bash-input>/.exec(text);
  if (bash) return `! ${bash[1].trim()}`;
  return text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim().slice(0, TEXT_MAX);
}
const isToolResult = (entry: any) => Array.isArray(entry.message?.content) && entry.message.content.some((b: any) => b?.type === "tool_result");

/** The entries of the conversation as it stands: a rewound transcript keeps its abandoned branches in the file. */
function currentBranch(entries: any) {
  const byId = new Map(entries.filter((e: any) => e.uuid).map((e: any) => [e.uuid, e]));
  const leaf = entries.findLast((e: any) => e.uuid && !e.isSidechain && (e.type === "user" || e.type === "assistant"));
  const chain = new Set(), replies = new Set();
  for (let e = leaf; e && !chain.has(e.uuid); e = byId.get(e.parentUuid ?? e.logicalParentUuid)) {
    chain.add(e.uuid);
    if (e.type === "assistant" && e.message?.id) replies.add(e.message.id);
  }
  // Tools called at the same time hang off the chain: their results and the other blocks of the same reply belong to it.
  const siblings = new Set(entries.filter((e: any) => e.type === "assistant" && !e.isSidechain && replies.has(e.message?.id)).map((e: any) => e.uuid));
  return entries.filter((e: any) => chain.has(e.uuid) || siblings.has(e.uuid) || !e.isSidechain && e.type === "user" && isToolResult(e) && (chain.has(e.parentUuid) || siblings.has(e.parentUuid)));
}

/** `[{ kind, payload, ts, turnId }]` in order, and whether older messages were left out. */
export function transcriptEvents(filePath: any, limits: { readMax?: number; eventsMax?: number } = {}) {
  const { lines, cut } = readLines(filePath, limits.readMax ?? READ_MAX), out = [], mapper = new SdkEventMapper();
  let turnId: any = null, ts = new Date(0).toISOString(), stopReason = "end_turn";
  const push = (events: any) => { for (const { kind, payload } of events) if (kind !== "turn.started" && kind !== "turn.completed" && kind !== "context.usage") out.push({ kind, payload, ts, turnId }); };
  const close = () => {
    if (turnId) out.push({ kind: "turn.completed", ts, turnId, payload: { stopReason, durationMs: null, durationApiMs: null, numTurns: null, usage: null, costUsd: null, errorCode: null } });
    turnId = null, stopReason = "end_turn";
  };
  const open = (trigger: any, userMessageId: any) => {
    turnId = newUuid();
    out.push({ kind: "turn.started", ts, turnId, payload: { trigger, userMessageId } });
  };
  for (const entry of currentBranch(lines.map(tryParseLine).filter(Boolean))) {
    if (Number.isFinite(Date.parse(entry.timestamp))) ts = new Date(entry.timestamp).toISOString();
    if (entry.type === "system" && entry.subtype === "compact_boundary") {
      close(), out.push({ ...ev2("context.compaction", { phase: "completed", trigger: entry.compactMetadata?.trigger === "manual" ? "manual" : "auto", preTokens: null, postTokens: null, error: null }), ts, turnId: null });
    } else if (entry.type === "assistant") {
      turnId ?? open("engine", null), push(mapper.map({ ...entry, session_id: void 0, parent_tool_use_id: null }));
    } else if (entry.type === "user" && isToolResult(entry)) {
      turnId ?? open("engine", null), push(mapper.map({ ...entry, session_id: void 0, parent_tool_use_id: null }));
    } else if (entry.type === "user" && !entry.isMeta && !entry.isCompactSummary && !entry.isVisibleInTranscriptOnly) {
      const text = userText(entry.message?.content);
      if (/^\[Request interrupted by user/.test(text)) {
        stopReason = "interrupted", close();
        continue;
      }
      if (!text) continue;
      const messageId = isUuid(entry.uuid) ? entry.uuid : newUuid();
      close(), out.push({ kind: "message.user", ts, turnId: null, payload: { messageId, text, attachments: [], mentions: [], delivery: "turn", priority: null, status: "sent", client: { clientId: null, kind: "desktop" }, queueItemId: null } }), open("user", messageId);
    }
  }
  close();
  const max = limits.eventsMax ?? EVENTS_MAX;
  if (out.length <= max) return { events: out, partial: cut };
  // Older messages stay out from the front, up to the start of a turn.
  const from = out.findIndex((e, i) => i >= out.length - max && e.kind === "message.user");
  return { events: from < 0 ? [] : out.slice(from), partial: true };
}
