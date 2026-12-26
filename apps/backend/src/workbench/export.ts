// The conversation as a Markdown text: what the user sees now (visibleHistory), in order, with the tools by name.
import fs from "node:fs";
import path from "node:path";
import { WorkbenchError, redactSecrets } from "./errors";
import { visibleHistory } from "./history";
import { toolTarget } from "./orchestrator/transcript";
import { storedEvents } from "./rewind";

const RESULT_MAX = 4e3;
const fence = (text: any) => {
  const ticks = "`".repeat(Math.max(3, ...[...text.matchAll(/`+/g)].map((m) => m[0].length + 1)));
  return `${ticks}\n${text}\n${ticks}`;
};
const clip = (text: any) => text.length > RESULT_MAX ? `${text.slice(0, RESULT_MAX)}\n... (${text.length - RESULT_MAX} more characters)` : text;

function renderConversation(record: any, events: any) {
  const visible = visibleHistory(events), out = [`# ${record.title || "Conversation"}`, `${record.cwd}\n${record.createdAt}`];
  const steered = new Map(), results = new Map();
  for (const e of visible) if (e.kind === "tool.result") results.set(e.payload.toolUseId, e.payload);
  let speaker: any = null;
  const say = (who: any, text: any) => { if (speaker !== who) out.push(`## ${who}`), speaker = who; if (text) out.push(text); };
  for (const e of visible) {
    const p = e.payload;
    if (p.parentToolUseId) continue;
    if (e.kind === "message.user") {
      if (steered.has(p.messageId)) continue;
      steered.set(p.messageId, true), speaker = null;
      say(p.text.startsWith("[Fluxgate automation] ") ? "Fluxgate" : "User", [p.text, ...p.attachments.map((a: any) => `[${a.name}]`)].filter(Boolean).join("\n\n"));
    } else if (e.kind === "assistant.message") say("Claude", p.text);
    else if (e.kind === "tool.input") {
      const target = toolTarget(p.name, p.input), result = results.get(p.toolUseId);
      say("Claude", `**${p.name}**${target ? `\n\n${fence(target)}` : ""}${result?.content ? `\n\n${result.isError ? "Error" : "Result"}:\n\n${fence(clip(result.content))}` : ""}`);
    } else if (e.kind === "file.shown") say("Claude", [p.caption, ...p.files.map((f: any) => `[${p.title ? `${p.title}: ` : ""}${f.name}]`)].filter(Boolean).join("\n\n"));
    else if (e.kind === "shell.command" && p.command) say("User", fence(`! ${p.command}`));
    else if (e.kind === "conversation.reset" && p.summary) speaker = null, say("Summary", p.summary), speaker = null;
    else if (e.kind === "error") say("Claude", `Error: ${p.message}`);
  }
  return `${redactSecrets(out.join("\n\n"))}\n`;
}
const fileNameOf = (title: any) => `${(title || "conversation").replace(/[<>:"/\\|?*\x00-\x1f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).replace(/[. ]+$/, "") || "conversation"}.md`;

function conversationText(svc: any, accountId: any, sessionId: any) {
  const live = svc.liveFor(accountId, sessionId);
  return { fileName: fileNameOf(live.record.title), text: renderConversation(live.record, storedEvents(svc.store, accountId, live.id)) };
}
/** `/export <file>`: a new file in the folder of the session, never over one that exists or outside of it. */
function exportConversation(svc: any, accountId: any, cmd: any) {
  const live = svc.liveFor(accountId, cmd.sessionId);
  if (live.record.runnerKind !== "local-claude" && live.record.runnerKind !== "fake") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "the folder of this session is not on this computer", { hint: "export_remote" });
  const outside = () => new WorkbenchError("INVALID_COMMAND", "the file must be in the folder of this session", { hint: "export_outside" });
  const cwd = fs.realpathSync.native(live.record.cwd), file = path.resolve(cwd, path.extname(cmd.fileName) ? cmd.fileName : `${cmd.fileName}.md`);
  let dir;
  try { dir = fs.realpathSync.native(path.dirname(file)); } catch { throw new WorkbenchError("INVALID_COMMAND", "the folder does not exist", { hint: "export_no_folder" }); }
  const rel = path.relative(cwd, dir), name = path.basename(file);
  if (rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel) || /[:\x00-\x1f]/.test(name)) throw outside();
  // Folders whose files other programs run or obey are not for a text export.
  if (rel.split(path.sep).some((part) => /^\.(git|claude)$/i.test(part))) throw outside();
  try {
    fs.writeFileSync(path.join(dir, name), conversationText(svc, accountId, live.id).text, { flag: "wx" });
  } catch (err: any) {
    if (err?.code === "EEXIST") throw new WorkbenchError("INVALID_COMMAND", "the file exists already", { hint: "export_exists" });
    throw new WorkbenchError("WORKSPACE_IO_ERROR", "the file could not be written", { hint: "export_failed" });
  }
  return { path: path.join(rel, name) };
}

export { conversationText, exportConversation, renderConversation };
