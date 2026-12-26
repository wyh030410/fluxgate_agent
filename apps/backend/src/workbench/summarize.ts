// "Summarize from here" and "Summarize up to here" of the rewind list. The built-in Claude Code has both in its terminal
// only; what it offers a host is /compact, for a whole conversation. So a second engine runs /compact on a copy of the
// part to fold (a fork, so the transcript of the session is never touched), and the session moves to a new engine session
// made of that summary and the untouched entries of the other part:
//   up to M:  the copy that ended before M, compacted, followed by the entries from M on
//   from M:   the entries before M, followed by the summary
// Like a rewind this is one `conversation.reset`, so undo goes back to the complete old transcript.
import fs from "node:fs";
import path from "node:path";
import { newUuid } from "./contracts/common";
import { engineDirectories } from "./contracts/runner";
import { carryTasks, currentTasks } from "./engine-tasks";
import { WorkbenchError } from "./errors";
import { assertIdle, assertSupported, endEngine, engineSourceOf, forkOrigin, moveTo, openGoal, targetOf, transcriptFile } from "./rewind";

const SUMMARY_TIMEOUT_MS = 10 * 60_000, QUOTE_MAX = 600, FOCUS_MAX = 2000;
/** What the engine says of a compaction that the model's safety check stopped. */
const DECLINED = /safeguards|usage policy|\/legal\/aup/i;
const failed = (hint: any, message = "the conversation could not be summarized") => new WorkbenchError("INVALID_COMMAND", message, { hint });

type Entry = Record<string, any>;
function readTranscript(file: string): Entry[] {
  const out = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) if (line.trim()) try { out.push(JSON.parse(line)); } catch { /* a torn last line */ }
  return out;
}
/** Entries of the conversation as it stands now: a session that was rewound and not used since ends at an earlier entry. */
function currentEntries(entries: Entry[], leaf: string | null): Entry[] {
  const at = leaf ? entries.findLastIndex((e: any) => e.uuid === leaf) : -1;
  return at < 0 ? entries : entries.slice(0, at + 1);
}
const promptIndex = (entries: Entry[], messageId: string) => entries.findIndex((e) => e.type === "user" && e.uuid === messageId);
const isBoundary = (e: Entry) => e.type === "system" && e.subtype === "compact_boundary";
const isMessage = (e: Entry) => typeof e.uuid === "string" && "parentUuid" in e;

/** Which of the two is possible at this prompt; `reason` when neither is. */
function summaryChoices(entries: Entry[], messageId: string) {
  const at = promptIndex(entries, messageId);
  if (at < 0) return { from: false, upTo: false, reason: "message" };
  // Claude no longer has the single messages from before a compaction, only their summary.
  if (entries.slice(at).some(isBoundary)) return { from: false, upTo: false, reason: "compacted" };
  const said = (list: Entry[]) => list.some((e) => e.type === "assistant" && !e.isSidechain);
  return { from: said(entries.slice(at)), upTo: said(entries.slice(entries.findLastIndex(isBoundary) + 1, at)), reason: null };
}

const summaryText = (entry: Entry) => {
  const text = typeof entry.message?.content === "string" ? entry.message.content : (entry.message?.content ?? []).map((c: any) => c.text ?? "").join("\n");
  const found = /(?:^|\n)Summary:\n([\s\S]*?)(?:\n\n(?:If you need specific details from before compaction|Recent messages are preserved|Continue the conversation from)|$)/.exec(text);
  return (found?.[1] || text).trim();
};

/** The compacted copy, then everything from the prompt on, exactly as it was. */
function joinUpTo(folded: Entry[], entries: Entry[], messageId: string, id: string, whole: [string, string]): Entry[] {
  const at = promptIndex(entries, messageId), tail = entries.slice(at), kept = new Set(tail.filter(isMessage).map((e) => e.uuid));
  const leaf = folded.findLast((e: any) => e.type === "last-prompt")?.leafUuid ?? folded.findLast(isMessage)?.uuid;
  // The checkpoints of the files that belong to the kept prompts can stand before them.
  const checkpoints = entries.slice(0, at).filter((e) => e.type.startsWith("file-history-") && kept.has(e.messageId));
  const head = folded.map((e) => e.isCompactSummary && typeof e.message?.content === "string"
    // Its last lines tell Claude to go on without a word; here the conversation itself goes on. And the full
    // transcript it names is not the copy, which goes away, but the one the copy was made of.
    ? { ...e, message: { ...e.message, content: e.message.content.replace(/\nContinue the conversation from where it left off[\s\S]*$/, "").replaceAll(...whole) } } : e);
  return [...head.filter((e) => e.type !== "last-prompt"), ...checkpoints, ...tail.map((e) => isMessage(e) && !kept.has(e.parentUuid) ? { ...e, parentUuid: leaf } : e)]
    .map((e) => "sessionId" in e ? { ...e, sessionId: id } : e);
}
/** Everything before the prompt exactly as it was, then the summary of the rest as one entry. */
function joinFrom(entries: Entry[], messageId: string, summary: string, id: string): Entry[] {
  const at = promptIndex(entries, messageId), prompt = entries[at], before = entries.slice(0, at), like = before.findLast(isMessage) ?? prompt;
  const { cwd, userType, entrypoint, version, gitBranch } = like;
  const entry = {
    parentUuid: prompt.parentUuid ?? null, isSidechain: false, type: "user", isCompactSummary: true, uuid: newUuid(), timestamp: new Date().toISOString(),
    message: { role: "user", content: `The user had the part of the conversation that came after this point replaced by a summary. It covers what was said and done there; files changed there are still changed.\n\nSummary:\n${summary}` },
    userType, entrypoint, cwd, sessionId: id, version, gitBranch
  };
  return [...before.filter((e) => e.type !== "last-prompt").map((e) => "sessionId" in e ? { ...e, sessionId: id } : e), entry];
}

/** What /compact is told. */
function instructions(direction: string, quote: string, focus: string) {
  const parts = direction === "from" ? [
    `Summarize only the later part of the conversation: everything from the user message quoted below on. The messages before it stay in the conversation as they are, so do not repeat them.\n<message>\n${quote.length > QUOTE_MAX ? `${quote.slice(0, QUOTE_MAX)}…` : quote}\n</message>`
  ] : [];
  if (focus) parts.push(focus);
  return parts.join("\n\n");
}

/** Run /compact on a copy of the conversation in an engine of its own; resolves when the summary is written. */
async function compactCopy(svc: any, live: any, engineSession: any, command: string, signal: AbortSignal) {
  const record = live.record, runner = svc.helperRunners[record.runnerKind];
  const auth = await svc.auth.resolve(record.authMode, { accountId: live.accountId, model: record.model });
  const rs = await runner.start({
    // Like a side question: an engine without rights of its own, under the rules of the same project.
    sessionId: newUuid(), accountId: live.accountId, projectId: record.projectId ?? null, cwd: record.cwd,
    additionalDirectories: engineDirectories(record.cwd, record.additionalDirectories, svc.platform).slice(1),
    ...record.agent ? { agent: record.agent } : {}, model: record.model, effort: record.effort, permissionMode: "default", allowBypassPermissions: false, allowRules: [],
    auth, promptAppend: record.promptAppend, engineSession, promptSuggestions: false,
    // /compact hands a declined summary to another model without a question, so whoever wants to be asked gets none.
    noModelSwitch: svc.setting(live.accountId, "models.askBeforeSwitch") === true,
    autoMemoryDirectory: svc.store.sessionMemoryDir?.(live.accountId, live.id, runner.kind, auth.configDir)
  });
  let timer: any, stop: any;
  const ended = new Promise((_, reject) => {
    timer = setTimeout(() => reject(failed("summarize_failed", "the summary took too long")), SUMMARY_TIMEOUT_MS);
    stop = () => reject(failed("summarize_cancelled", "the summary was cancelled"));
    signal.aborted ? stop() : signal.addEventListener("abort", stop, { once: true });
  });
  ended.catch(() => {});
  const events = rs.events[Symbol.asyncIterator]();
  try {
    await Promise.race([rs.send({ messageId: newUuid(), blocks: [{ type: "text", text: command }] }), ended]);
    let done = false, error = null, declined = false;
    for (;;) {
      const { done: over, value: event } = await Promise.race([events.next(), ended]);
      if (over || event.kind === "engine.exited") throw failed("summarize_failed");
      if (event.kind === "permission.requested") rs.respondPermission(event.payload.requestId, { decision: "deny", message: "Only a summary is written here." }).catch(() => {});
      else if (event.kind === "error") error = event.payload;
      else if (event.kind === "context.compaction" && event.payload.phase !== "started") done = event.payload.phase === "completed", declined = DECLINED.test(event.payload.error ?? "");
      else if (event.kind === "turn.completed") {
        if (done) return;
        if (declined) throw failed("summarize_declined", "the model declined to write the summary; choose another model and try again");
        const p = event.payload, code = error?.code ?? p.error?.code;
        if (code) throw new WorkbenchError(code, "the conversation could not be summarized", { hint: error?.hint ?? p.error?.hint ?? null });
        throw failed("summarize_failed");
      }
    }
  } finally {
    clearTimeout(timer), signal.removeEventListener("abort", stop);
    if (signal.aborted) await rs.interrupt().catch(() => {});
    await rs.close().catch(() => {});
  }
}

function originOf(svc: any, live: any) {
  const from = forkOrigin(svc.store, live.record), configDir = svc.auth.configDirFor(live.accountId, live.record.authMode);
  const file = from && transcriptFile(configDir, from);
  if (!file) return null;
  const leaf = live.record.engineVersion ? null : engineSourceOf(svc.store, live.record)?.atEngineRef ?? null;
  return { from, leaf, file, configDir, entries: () => currentEntries(readTranscript(file), leaf) };
}
function previewSummary(svc: any, live: any, messageId: any) {
  const origin = originOf(svc, live);
  if (!origin) return { from: false, upTo: false, reason: "message" };
  if (openGoal(svc.store, live.record)) return { from: false, upTo: false, reason: "goal" };
  return summaryChoices(origin.entries(), messageId);
}
/** The last entry of the conversation, for a copy of it that is only made later. */
const lastEntry = (svc: any, live: any) => originOf(svc, live)?.entries().findLast((e: any) => isMessage(e) && !e.isSidechain)?.uuid ?? null;
const removeSession = (configDir: any, file: any, id: any) => {
  for (const p of [file, file && path.join(path.dirname(file), id), path.join(configDir, "file-history", id)]) if (p) fs.rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
};

async function summarizeConversation(svc: any, accountId: any, cmd: any) {
  const live = svc.liveFor(accountId, cmd.sessionId);
  assertIdle(svc, live), assertSupported(svc, live);
  const target = targetOf(svc, live, cmd.messageId), choices = previewSummary(svc, live, cmd.messageId);
  if (!(cmd.direction === "from" ? choices.from : choices.upTo)) throw failed(choices.reason === "message" ? "message_not_found" : `summarize_${choices.reason ?? "nothing"}`);
  const controller = new AbortController(), since = live.seq;
  let settle: any, helper: any = null;
  live.summarizing = { cancel: () => (controller.abort(), live.summarizing?.done), done: new Promise((resolve) => { settle = resolve; }) };
  live.closing = true;
  try {
    // The sign-in method may have been switched since the last message: the transcript moves along first.
    await svc.followAuthModeSwitch(live);
    const origin = originOf(svc, live)!, id = newUuid(), entries = origin.entries(), prompt = entries[promptIndex(entries, cmd.messageId)];
    helper = { id, configDir: origin.configDir };
    const atEngineRef = cmd.direction === "from" ? origin.leaf : prompt.parentUuid;
    const command = `/compact ${instructions(cmd.direction, target.payload.text, (cmd.focus ?? "").trim().slice(0, FOCUS_MAX))}`.trim();
    await compactCopy(svc, live, { mode: "fork", engineSessionId: id, fromEngineSessionId: origin.from, atEngineRef }, command, controller.signal);
    const made = transcriptFile(origin.configDir, id), folded = made ? readTranscript(made) : [], written = folded.findLast((e: any) => e.isCompactSummary);
    if (!written) throw failed("summarize_failed");
    // An answer of a background task may have come in between; it would be missing in what follows.
    if (live.busy || live.starting || svc.store.lastEvent(accountId, live.id, ["turn.started"])?.seq > since) throw new WorkbenchError("SESSION_BUSY", "the conversation went on in the meantime", { hint: "turn_running" });
    if (controller.signal.aborted) throw failed("summarize_cancelled");
    await endEngine(svc, live);
    const summary = summaryText(written), next = newUuid(), now = origin.entries();
    const joined = cmd.direction === "from" ? joinFrom(now, cmd.messageId, summary, next) : joinUpTo(folded, now, cmd.messageId, next, [id, origin.from]);
    const history = (session: any) => path.join(origin.configDir, "file-history", session);
    if (fs.existsSync(history(origin.from))) fs.cpSync(history(origin.from), history(next), { recursive: true });
    const target2 = path.join(path.dirname(made), `${next}.jsonl`);
    fs.writeFileSync(`${target2}.tmp`, `${joined.map((e) => JSON.stringify(e)).join("\n")}\n`), fs.renameSync(`${target2}.tmp`, target2);
    // Tasks are work, like files: a summary does not change them, wherever they were made.
    const tasks = currentTasks(svc.store, live.record);
    carryTasks(origin.configDir, origin.from, next, tasks);
    const version = live.record.engineVersion ?? joined.findLast((e: any) => e.version)?.version ?? "unknown";
    moveTo(svc, live, { engineSessionId: next, engineVersion: version, source: null }, { resetId: newUuid(), action: "summarize", messageId: cmd.messageId, direction: cmd.direction, summary });
    if (JSON.stringify(currentTasks(svc.store, live.record)) !== JSON.stringify(tasks)) svc.emit(live, "tasks.updated", { items: tasks, toolUseId: null });
    // Like in Claude Code: "from here" folds the prompt too, so it comes back to be sent again or changed.
    return { prompt: cmd.direction === "from" ? { text: target.payload.text, attachments: target.payload.attachments } : null };
  } finally {
    if (helper) try { removeSession(helper.configDir, transcriptFile(helper.configDir, helper.id), helper.id); } catch (err: any) { svc.logger.warn("[workbench] a summary copy was not removed", err?.code ?? "unknown"); }
    live.closing = false, live.summarizing = null, settle();
  }
}

export { joinFrom, joinUpTo, lastEntry, previewSummary, summarizeConversation, summaryChoices, summaryText };
