// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { clip4 } from "./types";

function str10(v10) {
  return typeof v10 == "string" ? v10 : null;
}
function toolTarget(name40, input2) {
  if (!input2 || typeof input2 != "object") return null;
  let o = input2;
  return COMMAND_TOOLS.has(name40) ? str10(o.command) : str10(o.file_path) ?? str10(o.notebook_path) ?? str10(o.path) ?? str10(o.pattern) ?? str10(o.url) ?? str10(o.query);
}
function orchestratorMessageId(e10) {
  if (e10.kind !== "message.user") return null;
  let id = e10.payload.client.clientId;
  return typeof id == "string" && id.startsWith("orch:") ? id.slice(5) : null;
}
function transcriptLines(events2) {
  let out2 = [];
  for (let e10 of events2) {
    let text9 = null;
    switch (e10.kind) {
      case "session.created":
        text9 = `[session created] ${e10.payload.title || "(untitled)"} in ${e10.payload.cwd}${e10.payload.branch ? ` (branch ${e10.payload.branch})` : ""}`;
        break;
      case "session.renamed":
        text9 = `[renamed] ${e10.payload.title}`;
        break;
      case "message.user":
        text9 = `${orchestratorMessageId(e10) ? "[message from another session]" : "[user]"} ${e10.payload.text}`;
        break;
      case "assistant.message":
        e10.payload.parentToolUseId || (text9 = `[assistant] ${e10.payload.text}`);
        break;
      case "tool.input": {
        if (e10.payload.parentToolUseId) break;
        let target = toolTarget(e10.payload.name, e10.payload.input);
        text9 = `[tool ${e10.payload.name}]${target ? ` ${target}` : ""}`;
        break;
      }
      case "tool.result":
        e10.payload.isError && !e10.payload.parentToolUseId && (text9 = `[tool error] ${e10.payload.content}`);
        break;
      case "diff.stats":
        text9 = `[changed files] ${e10.payload.files.map((f) => `${f.path} (+${f.additions ?? "?"} -${f.deletions ?? "?"})`).join(", ")}`;
        break;
      case "turn.completed":
        text9 = `[turn ended: ${e10.payload.stopReason}${e10.payload.errorCode ? ` ${e10.payload.errorCode}` : ""}]`;
        break;
      case "error":
        text9 = `[error ${e10.payload.code}] ${e10.payload.message}`;
        break;
      default:
        break;
    }
    text9 && out2.push({ seq: e10.seq, text: clip4(text9.replace(/\r\n/g, `
`), LINE_MAX) });
  }
  return out2;
}
function renderTranscript(events2, opts) {
  let lines = transcriptLines(events2);
  opts.beforeSeq && (lines = lines.filter((l2) => l2.seq < opts.beforeSeq));
  let picked = lines.slice(-opts.limit), total2 = 0, start = picked.length;
  for (; start > 0 && total2 + picked[start - 1].text.length + 1 <= TRANSCRIPT_MAX; )
    total2 += picked[start - 1].text.length + 1, start--;
  let kept = picked.slice(start), earlier = lines.length > kept.length && kept.length > 0 ? kept[0].seq : null;
  return { text: kept.map((l2) => `#${l2.seq} ${l2.text}`).join(`
`), nextBeforeSeq: earlier, lines: kept.length };
}
function terms(query) {
  return query.toLowerCase().split(/\s+/).map((t2) => t2.trim()).filter(Boolean);
}
function matchesAll(text9, ts2) {
  let lower = text9.toLowerCase();
  return ts2.every((t2) => lower.includes(t2));
}
function snippetAround(text9, ts2, radius = 80) {
  let lower = text9.toLowerCase(), at2 = Math.max(0, lower.indexOf(ts2[0] ?? "")), start = Math.max(0, at2 - radius), end = Math.min(text9.length, at2 + (ts2[0]?.length ?? 0) + radius);
  return `${start > 0 ? "\u2026" : ""}${text9.slice(start, end).replace(/\s+/g, " ")}${end < text9.length ? "\u2026" : ""}`;
}
function collectEvidence(title2, events2, query, max3 = 5) {
  let ts2 = terms(query);
  if (ts2.length === 0) return { score: 0, evidence: [] };
  let found = [];
  matchesAll(title2, ts2) && found.push({ kind: "title", seq: 0, target: null, snippet: clip4(title2, 200) });
  let seenFiles = /* @__PURE__ */ new Set();
  for (let e10 of events2)
    if (e10.kind === "tool.input") {
      let target = toolTarget(e10.payload.name, e10.payload.input);
      if (!target) continue;
      EDIT_TOOLS3.has(e10.payload.name) && matchesAll(target, ts2) ? (seenFiles.has(target) || found.push({ kind: "file_change", seq: e10.seq, target, snippet: `${e10.payload.name} ${target}` }), seenFiles.add(target)) : COMMAND_TOOLS.has(e10.payload.name) && matchesAll(target, ts2) && found.push({ kind: "command", seq: e10.seq, target: clip4(target, 300), snippet: clip4(target, 200) });
    } else if (e10.kind === "diff.stats")
      for (let f of e10.payload.files) {
        let p = f.path;
        matchesAll(p, ts2) && !seenFiles.has(p) && (seenFiles.add(p), found.push({ kind: "file_change", seq: e10.seq, target: p, snippet: `${f.status} ${p} (+${f.additions ?? "?"} -${f.deletions ?? "?"})` }));
      }
    else if (e10.kind === "message.user" || e10.kind === "assistant.message" && !e10.payload.parentToolUseId) {
      let text9 = e10.payload.text;
      matchesAll(text9, ts2) && found.push({ kind: "message", seq: e10.seq, target: null, snippet: clip4(snippetAround(text9, ts2), 240) });
    }
  return found.sort((a, b) => SCORE[b.kind] - SCORE[a.kind] || b.seq - a.seq), { score: found.reduce((s, x2) => s + SCORE[x2.kind], 0), evidence: found.slice(0, max3) };
}
let EDIT_TOOLS3, COMMAND_TOOLS, LINE_MAX, TRANSCRIPT_MAX, SCORE;

    EDIT_TOOLS3 = /* @__PURE__ */ new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]), COMMAND_TOOLS = /* @__PURE__ */ new Set(["Bash", "PowerShell"]), LINE_MAX = 1200, TRANSCRIPT_MAX = 24e3;
    SCORE = { file_change: 4, command: 2, title: 3, message: 1 };

export { COMMAND_TOOLS, EDIT_TOOLS3, LINE_MAX, SCORE, TRANSCRIPT_MAX, collectEvidence, matchesAll, orchestratorMessageId, renderTranscript, snippetAround, str10, terms, toolTarget, transcriptLines };
