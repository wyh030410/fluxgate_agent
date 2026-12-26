// Rewind, /clear and their undo.
//
// A conversation position is { engineSessionId, engineVersion, source }: engineVersion null means that the engine
// has not written this session yet, and source says where it starts ({ engineSessionId, atEngineRef }: a copy of
// that conversation up to that entry; null: empty). A rewind never cuts the engine's own transcript: it moves the
// session to a new engine session that starts as such a copy, so the old one stays complete for "undo", and the
// file checkpoints of the kept messages come along (the engine takes them over with --fork-session).
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { newUuid } from "./contracts/common";
import { WorkbenchError } from "./errors";
import { isCopiedSummary, visibleHistory } from "./history";
import { previewSummary } from "./summarize";

const PAGE = 2e4, REWIND_TIMEOUT_MS = 3e4;

/** Every stored event of a session (the store returns pages). */
function storedEvents(store: any, accountId: any, sessionId: any, kinds?: any) {
  let out = [], afterSeq = 0;
  for (;;) {
    const page = store.listEvents(accountId, sessionId, { afterSeq, limit: PAGE, ...(kinds ? { kinds } : {}) });
    for (const e of page) out.push(e);
    if (page.length < PAGE) return out;
    afterSeq = page.at(-1).seq;
  }
}

/** Where the engine session of a record that has not run yet starts; null = empty conversation. */
function engineSourceOf(store: any, record: any) {
  if (record.engineVersion) return null;
  const reset = store.lastEvent(record.accountId, record.id, ["conversation.reset"]);
  if (reset && reset.payload.engine.engineSessionId === record.engineSessionId) return reset.payload.engine.source;
  const created = store.lastEvent(record.accountId, record.id, ["session.created"]);
  if (created?.payload.engineSource) return created.payload.engineSource;
  if (!record.parentSessionId || !record.forkFromMessageId) return null;
  // Forks made before the source was stored: the parent as it was when the fork was made.
  const parent = store.getSession(record.accountId, record.parentSessionId);
  const events = parent ? storedEvents(store, record.accountId, parent.id, ["message.user", "assistant.message", "conversation.reset"]) : [];
  const cut = events.find((e) => e.kind !== "conversation.reset" && e.payload.messageId === record.forkFromMessageId);
  const later = events.find((e) => e.kind === "conversation.reset" && Date.parse(e.ts) > Date.parse(record.createdAt));
  const from = later ? later.payload.previous.engineSessionId : parent?.engineVersion ? parent.engineSessionId : null;
  if (!cut || !from) throw new WorkbenchError("SESSION_LOAD_FAILED", "the conversation this session was forked from is gone", { hint: "fork_source_missing" });
  return { engineSessionId: from, atEngineRef: (cut.kind === "assistant.message" ? cut.payload.engineRef : cut.payload.messageId) ?? null };
}
const positionOf = (store: any, record: any) => ({ engineSessionId: record.engineSessionId, engineVersion: record.engineVersion ?? null, source: engineSourceOf(store, record) });
/** The engine session a fork or a side question of this record copies; null = nothing has been said yet. */
const forkOrigin = (store: any, record: any) => record.engineVersion ? record.engineSessionId : record.engineSessionId ? engineSourceOf(store, record)?.engineSessionId ?? null : null;

/**
 * The /goal that the engine of this record finds in its conversation when it starts (it goes on with it without a word):
 * the last one reported, and after a rewind, an undo or a fork the one from where the conversation continues.
 */
function openGoal(store: any, record: any, before = Infinity): any {
  const events = storedEvents(store, record.accountId, record.id, ["goal.updated", "conversation.reset"]).filter((e) => !isCopiedSummary(e));
  const seqOf = (sessionId: any, messageId: any) => storedEvents(store, record.accountId, sessionId, ["message.user", "assistant.message"]).find((e) => e.payload.messageId === messageId)?.seq ?? 0;
  let cutAt = null;
  for (;;) {
    const last = events.findLast((e: any) => e.seq < before);
    if (!last) break;
    if (last.kind === "goal.updated") return last.payload.goal;
    const { action, resetId, messageId } = last.payload;
    // A conversation is only summarized while no goal is open.
    if (action === "clear" || action === "summarize") return null;
    cutAt = action === "rewind" ? messageId : null;
    before = cutAt ? seqOf(record.id, messageId) : events.findLast((e: any) => e.seq < last.seq && e.payload.resetId === resetId)?.seq ?? 0;
  }
  const parent = record.parentSessionId && record.forkFromMessageId ? store.getSession(record.accountId, record.parentSessionId) : null;
  // A fork can be rewound into the part it has from its parent.
  return parent ? openGoal(store, parent, cutAt && seqOf(parent.id, cutAt) || seqOf(parent.id, record.forkFromMessageId)) : null;
}

/** Every engine session this session may go back to (they move along when its folder or sign-in changes). */
function engineSessionIds(store: any, record: any) {
  const ids = new Set(), add = (p: any) => { if (p.engineVersion) ids.add(p.engineSessionId); if (p.source) ids.add(p.source.engineSessionId); };
  add(positionOf(store, record));
  for (const e of storedEvents(store, record.accountId, record.id, ["conversation.reset"])) add(e.payload.engine), add(e.payload.previous);
  return ids;
}

/** Where the engine keeps the transcript of this session (one per folder the session was in). */
function transcriptFiles(configDir: any, engineSessionId: any) {
  if (!/^[0-9a-f-]{36}$/i.test(engineSessionId)) return [];
  const projects = path.join(configDir, "projects");
  try { return fs.readdirSync(projects, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(projects, d.name, `${engineSessionId}.jsonl`)).filter((file) => fs.existsSync(file)); } catch { return []; }
}
/** The one written last. */
const transcriptFile = (configDir: any, engineSessionId: any) => transcriptFiles(configDir, engineSessionId).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] ?? null;
/** Whether anything was said in a transcript; its beginning is enough. */
function hasConversation(file: any) {
  const fd = fs.openSync(file, "r");
  try {
    const head = Buffer.alloc(1 << 20);
    return /"type":"(?:user|assistant)"/.test(head.toString("utf8", 0, fs.readSync(fd, head, 0, head.length, 0)));
  } finally { fs.closeSync(fd); }
}

/**
 * The entry a prompt follows in the engine's transcript: { parent: uuid | null }, or null when the prompt is not an
 * entry of its own (sent into a running turn, or not written).
 */
async function promptParent(configDir: any, engineSessionId: any, messageId: any) {
  for (const file of transcriptFiles(configDir, engineSessionId)) {
    const input = fs.createReadStream(file, "utf8");
    try {
      for await (const line of readline.createInterface({ input, crlfDelay: Infinity })) {
        if (!line.includes(messageId)) continue;
        let entry;
        try { entry = JSON.parse(line); } catch { continue; }
        if (entry.type === "user" && entry.uuid === messageId) return { parent: entry.parentUuid ?? entry.logicalParentUuid ?? null };
      }
    } finally { input.destroy(); }
  }
  return null;
}

/** Rewind, undo and preview of one SessionService (`svc`). */
const isBusy = (svc: any, live: any) => live.busy || !!live.starting || live.closing || svc.isBusyState(live.state);
function assertIdle(svc: any, live: any) {
  svc.assertNotArchived(live);
  if (isBusy(svc, live)) throw new WorkbenchError("SESSION_BUSY", "a turn is running; stop it first", { hint: "turn_running" });
}
function assertSupported(svc: any, live: any) {
  if (!svc.capabilities(live.record.runnerKind).rewind) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "this session cannot be rewound", { hint: "rewind_unsupported" });
}
function targetOf(svc: any, live: any, messageId: any) {
  const found = visibleHistory(storedEvents(svc.store, live.accountId, live.id)).find((e: any) => e.kind === "message.user" && e.payload.messageId === messageId);
  if (!found) throw new WorkbenchError("INVALID_COMMAND", "message not found in this conversation", { hint: "message_not_found" });
  return found;
}
/** Position of the conversation right before the prompt; null = the prompt cannot be cut at. */
async function positionBefore(svc: any, live: any, messageId: any) {
  const from = forkOrigin(svc.store, live.record);
  const cut = from && await promptParent(svc.auth.configDirFor(live.accountId, live.record.authMode), from, messageId);
  return cut ? { engineSessionId: newUuid(), engineVersion: null, source: cut.parent ? { engineSessionId: from, atEngineRef: cut.parent } : null } : null;
}
async function rewindFiles(svc: any, live: any, messageId: any, dryRun: any) {
  const rs = await svc.ensureRunner(live, "idle");
  if (!rs.rewindFiles) return { canRewind: false };
  let timer;
  try {
    return await Promise.race([rs.rewindFiles(messageId, { dryRun }), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), REWIND_TIMEOUT_MS); })]);
  } catch (err) {
    svc.logger.warn("[workbench] file rewind failed", err);
    return { canRewind: false };
  } finally { clearTimeout(timer); }
}
const filesOf = (r: any) => ({ changed: r.filesChanged?.length ?? 0, insertions: r.insertions ?? 0, deletions: r.deletions ?? 0, skipped: r.skippedLinks ?? 0 });

async function previewRewind(svc: any, accountId: any, cmd: any) {
  const live = svc.liveFor(accountId, cmd.sessionId);
  assertIdle(svc, live), assertSupported(svc, live), targetOf(svc, live, cmd.messageId);
  // Ends with the engine when the conversation goes back or is summarized.
  const background = live.runner?.backgroundCount?.() ?? 0;
  const conversation = await positionBefore(svc, live, cmd.messageId) !== null, r = await rewindFiles(svc, live, cmd.messageId, true);
  return { conversation, background, summarize: previewSummary(svc, live, cmd.messageId), code: r.canRewind === true, files: (r.filesChanged ?? []).slice(0, 200).map((f: any) => { const rel = path.relative(live.record.cwd, f); return !rel || rel.startsWith("..") || path.isAbsolute(rel) ? f : rel; }), ...filesOf(r) };
}

/** End the engine and its event stream, so nothing of the old position arrives after the switch. */
async function endEngine(svc: any, live: any) {
  const pump = live.pump;
  if (live.runner) await svc.closeRunner(live), await pump?.catch(() => {});
}
function moveTo(svc: any, live: any, engine: any, payload: any, title?: any) {
  const previous = positionOf(svc.store, live.record), previousTitle = live.record.titleSource === "auto" ? live.record.title ?? "" : null;
  svc.updateRecord(live, { engineSessionId: engine.engineSessionId, engineVersion: engine.engineVersion, lastErrorCode: null });
  svc.documents.forget(live.id);
  svc.emit(live, "conversation.reset", { messageId: null, trigger: null, files: null, ...payload, engine, previous, previousTitle });
  if (previousTitle !== null && typeof title == "string" && title !== previousTitle) svc.updateRecord(live, { title }), svc.emit(live, "session.renamed", { title, source: "auto" });
  if (live.state === "error") svc.setState(live, "idle", "conversation_reset");
}

async function rewindSession(svc: any, accountId: any, cmd: any) {
  const live = svc.liveFor(accountId, cmd.sessionId);
  assertIdle(svc, live), assertSupported(svc, live);
  const target = targetOf(svc, live, cmd.messageId), conversation = cmd.scope !== "code", code = cmd.scope !== "conversation";
  const position = conversation ? await positionBefore(svc, live, cmd.messageId) : null;
  if (conversation && !position) throw new WorkbenchError("INVALID_COMMAND", "the conversation cannot be cut at this message", { hint: "rewind_not_a_checkpoint" });
  if (code) await svc.ensureRunner(live, "idle");
  assertIdle(svc, live);
  live.closing = true;
  try {
    let files: any = null;
    if (code) {
      // The dry run has the numbers; the real run only says whether it worked.
      const plan = await rewindFiles(svc, live, cmd.messageId, true), done = plan.canRewind ? await rewindFiles(svc, live, cmd.messageId, false) : plan;
      if (!done.canRewind) throw new WorkbenchError("INVALID_COMMAND", "the files cannot be restored to this message", { hint: "rewind_files_failed" });
      files = { ...filesOf(plan), skipped: done.skippedLinks ?? 0 };
    }
    if (conversation) await endEngine(svc, live), moveTo(svc, live, position, { resetId: newUuid(), action: "rewind", messageId: cmd.messageId, files });
    else svc.emit(live, "notification", { level: files.skipped ? "warning" : "info", key: "files_rewound", text: String(files.changed - files.skipped), source: "host" });
    return { files, prompt: conversation ? { text: target.payload.text, attachments: target.payload.attachments } : null };
  } finally { live.closing = false; }
}

/** Switch between the two sides of a /clear or a rewind (undo, then redo, then undo …). */
async function restoreConversation(svc: any, accountId: any, cmd: any) {
  const live = svc.liveFor(accountId, cmd.sessionId);
  assertIdle(svc, live);
  const last = storedEvents(svc.store, accountId, live.id, ["conversation.reset"]).findLast((e: any) => e.payload.resetId === cmd.resetId);
  if (!last || isCopiedSummary(last) || !visibleHistory(storedEvents(svc.store, accountId, live.id)).some((e: any) => e.kind === "conversation.reset" && e.payload.resetId === cmd.resetId))
    throw new WorkbenchError("INVALID_COMMAND", "nothing to restore", { hint: "reset_not_found" });
  live.closing = true;
  try {
    await endEngine(svc, live);
    moveTo(svc, live, last.payload.previous, { resetId: cmd.resetId, action: last.payload.action === "undo" ? "redo" : "undo" }, last.payload.previousTitle);
    return {};
  } finally { live.closing = false; }
}

/** A message sent while /clear waited is the first one of the new conversation and names it. */
function titleFromWaiting(svc: any, live: any) {
  if (live.record.titleSource !== "auto" || live.record.title) return;
  const text = svc.firstUserText(live.accountId, live.id).trim(), title = text && svc.autoTitle(text);
  if (title) svc.rename(live, title, "auto");
}
/** The engine moved to another session by itself (/clear, /new, /reset). */
function engineSessionChanged(svc: any, live: any, p: any) {
  if (p.engineSessionId === live.record.engineSessionId) return;
  const engine = { engineSessionId: p.engineSessionId, engineVersion: p.engineVersion ?? "unknown", source: null };
  if (p.reset) moveTo(svc, live, engine, { resetId: newUuid(), action: "clear", trigger: p.trigger, messageId: p.messageId }, ""), titleFromWaiting(svc, live);
  else svc.updateRecord(live, { engineSessionId: engine.engineSessionId, engineVersion: engine.engineVersion });
}

export { assertIdle, assertSupported, endEngine, engineSessionChanged, engineSessionIds, engineSourceOf, forkOrigin, hasConversation, moveTo, openGoal, previewRewind, promptParent, restoreConversation, rewindSession, storedEvents, targetOf, transcriptFile };
