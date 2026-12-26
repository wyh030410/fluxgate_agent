/**
 * The documents Claude opened beside the conversation (create_document): Markdown files it writes with the engine's own Write
 * and Edit, which the user can edit at the same time. Knows which files these are and whether Claude has seen what the user
 * changed. Everything is read again from the event log after a start of the app.
 */
import fs from "node:fs";
import path from "node:path";
import { WorkbenchError } from "../errors";
import { visibleHistory } from "../history";
import { storedEvents } from "../rewind";
import { canonicalizeLocalPath } from "../canonical-path";
import { restrictionsOnly } from "../folder-setup/service";

const keyOf = (file: string) => path.resolve(file).toLowerCase();
const WRITES = new Set(["Write", "Edit", "MultiEdit"]);
/** Files the engine or other agents obey: never opened as a document, whatever the title. */
const OBEYED = /^(claude|claude\.local|agents|gemini|memory|skill|copilot-instructions)\.md$/i;
const DEVICE = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;

export function documentName(title: string, asked?: string) {
  const from = (asked ? path.posix.basename(asked.replace(/\\/g, "/")) : title).replace(/\.(md|markdown)$/i, "");
  const name = from.replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g, " ").replace(/\s+/g, " ").trim().replace(/^[. ]+/, "").slice(0, 80).replace(/[. ]+$/, "") || "document";
  return DEVICE.test(name) || OBEYED.test(`${name}.md`) ? `document ${name}` : name;
}

/** `noted`: the last thing the log says is that the user edited it. After a rewind that can differ from `unseen`. */
interface Doc { path: string; unseen: boolean; told: boolean; noted: boolean }

export class SessionDocuments {
  private sessions = new Map<string, Map<string, Doc>>();
  /** Read, Write and Edit calls under way, by tool id. */
  private calls = new Map<string, { sessionId: string; name: string; path: string; whole: boolean }>();
  constructor(private readonly svc: any) {}

  /** After /clear, a rewind or their undo another part of the log counts. */
  forget(sessionId: string) {
    this.sessions.delete(sessionId);
  }
  private of(accountId: string, sessionId: string) {
    let docs = this.sessions.get(sessionId);
    if (docs) return docs;
    docs = new Map();
    if (this.svc.store.lastEvent(accountId, sessionId, ["file.shown"])) {
      const log = storedEvents(this.svc.store, accountId, sessionId);
      for (const { kind, payload } of visibleHistory(log)) {
        if (kind === "file.shown" && payload.as === "document") docs.set(keyOf(payload.files[0].path), { path: payload.files[0].path, unseen: false, told: false, noted: false });
        else if (kind === "file.edited") { const doc = docs.get(keyOf(payload.path)); if (doc) doc.unseen = !payload.seen; }
      }
      for (const { kind, payload } of log) if (kind === "file.edited") { const doc = docs.get(keyOf(payload.path)); if (doc) doc.noted = !payload.seen; }
    }
    this.sessions.set(sessionId, docs);
    return docs;
  }
  /** Reserves a name in the session's folder; the file itself comes with Claude's Write. */
  create(accountId: string, sessionId: string, cwd: string, { title, file_name: asked }: { title: string; file_name?: string }, toolUseId: string | null) {
    const docs = this.of(accountId, sessionId), root = canonicalizeLocalPath(path.resolve(cwd)), name = documentName(title, asked);
    let file = "";
    for (let i = 1; !file; i++) {
      const next = path.join(cwd, `${name}${i > 1 ? `-${i}` : ""}.md`);
      if (docs.has(keyOf(next)) || fs.lstatSync(next, { throwIfNoEntry: false })) continue;
      if (path.dirname(canonicalizeLocalPath(next)).toLowerCase() !== root.toLowerCase()) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "the document would be outside of the session folder");
      file = next;
    }
    docs.set(keyOf(file), { path: file, unseen: false, told: false, noted: false });
    this.svc.emitHostEvent(accountId, sessionId, "file.shown", { toolUseId, as: "document", title, caption: null, files: [{ path: file, name: path.basename(file), size: null, image: null }] });
    return file;
  }
  has(accountId: string, sessionId: string, file: unknown) {
    return typeof file === "string" && path.isAbsolute(file) && this.of(accountId, sessionId).has(keyOf(file));
  }
  /** The user saved the file in the app. */
  saved(accountId: string, file: string, sessionId?: string) {
    const ids = new Set<string>([...this.svc.live.values()].filter((l: any) => l.accountId === accountId).map((l: any) => l.id));
    if (sessionId) ids.add(sessionId);
    for (const id of ids) {
      const doc = this.of(accountId, id).get(keyOf(file));
      if (!doc) continue;
      doc.told = false;
      // Said again when a reading came after it that counts once more if the rewind is undone.
      if (!doc.unseen || !doc.noted) doc.unseen = doc.noted = true, this.svc.emitHostEvent(accountId, id, "file.edited", { path: doc.path, seen: false });
    }
  }
  /** What the engine did: a whole Read or a Write means that Claude knows the text. */
  observe(live: any, { kind, payload: p }: any) {
    if (kind === "tool.input") {
      const file = p.input?.file_path;
      if ((p.name === "Read" || p.name === "Write") && !p.parentToolUseId && this.has(live.accountId, live.id, file)) this.calls.set(p.toolUseId, { sessionId: live.id, name: p.name, path: file, whole: p.name === "Write" || p.input.offset == null && p.input.limit == null });
    } else if (kind === "tool.result") {
      const call = this.calls.get(p.toolUseId);
      if (!this.calls.delete(p.toolUseId) || !call?.whole || p.isError) return;
      const doc = this.of(live.accountId, live.id).get(keyOf(call.path));
      if (doc?.unseen) doc.unseen = doc.told = doc.noted = false, this.svc.emitHostEvent(live.accountId, live.id, "file.edited", { path: doc.path, seen: true, toolUseId: p.toolUseId });
    }
  }
  /** For the next message to Claude; `sent` is called when the engine has it. */
  note(accountId: string, sessionId: string) {
    const docs = [...this.of(accountId, sessionId).values()].filter((d) => d.unseen && !d.told);
    if (!docs.length) return null;
    return {
      text: docs.map((d) => `The user edited ${d.path} in the document view after you last saw it. Their version is the current one. Read the file before you answer about it or change it, and keep their changes unless they ask otherwise.`).join("\n"),
      sent: () => { for (const d of docs) d.told = true; }
    };
  }
  /** Before Write and Edit. Writing to a document needs no question; a whole new text over changes Claude has not seen is refused. */
  decide(spec: any, tool: string, input: any, mode: string): { deny?: string; allow?: string } | null {
    if (!WRITES.has(tool) || !this.has(spec.accountId, spec.sessionId, input?.file_path)) return null;
    const doc = this.of(spec.accountId, spec.sessionId).get(keyOf(input.file_path))!;
    // A file that is gone can only be written anew.
    if (tool === "Write" && doc.unseen && fs.existsSync(doc.path)) return { deny: "The user changed this document in the meantime. Read it first, then change it with Edit so that their changes stay." };
    // The engine puts deny and ask rules before this answer, but reads "Edit" as that one tool only: with any rule on writing the user is asked as ever.
    // Those of the project folder are not in the spec: the engine reads them itself.
    const folder = spec.cwd ? restrictionsOnly(spec.cwd).restrict : { deny: [], ask: [] };
    if ([...spec.denyRules ?? [], ...spec.askRules ?? [], ...folder.deny, ...folder.ask].some((rule: string) => /^(Edit|Write|MultiEdit)\b/.test(rule))) return null;
    return mode === "plan" || mode === "dontAsk" ? null : { allow: "A document Claude opened for the user in this session." };
  }
}
