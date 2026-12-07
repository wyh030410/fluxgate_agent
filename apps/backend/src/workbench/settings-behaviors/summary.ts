// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { endsWithQuestion, parseSummaryBlock } from "../contracts/behaviors";

import path88 from "node:path";
function ruleSuggestions(facts, opts) {
  let out2 = [];
  return facts.stopReason === "error" && out2.push({ key: "retry_turn", detail: null }), (facts.stopReason === "max_turns" || facts.stopReason === "max_budget" || facts.stopReason === "max_tokens") && out2.push({ key: "continue_turn", detail: null }), facts.stopReason === "end_turn" && endsWithQuestion(opts.finalText) && out2.push({ key: "answer_question", detail: null }), facts.commandsFailed > 0 && out2.push({ key: "check_failed_command", detail: opts.firstFailedCommand }), facts.filesChangedCount > 0 && (out2.push({ key: "review_changes", detail: null }), out2.push({ key: "commit_changes", detail: null })), out2.slice(0, 6);
}
function buildTurnSummary(collector, stopReason, durationMs) {
  let facts = collector.facts(stopReason, durationMs), parsed = parseSummaryBlock(collector.lastMainText), suggestions = ruleSuggestions(facts, { finalText: collector.lastMainText, firstFailedCommand: collector.firstFailedCommand });
  return parsed ? {
    userMessageId: collector.userMessageId,
    messageId: collector.lastMainMessageId,
    source: "model",
    recap: parsed.recap,
    nextSteps: parsed.nextSteps,
    ...parsed.question && parsed.actions?.length ? { question: parsed.question, actions: parsed.actions } : {},
    facts,
    suggestions
  } : { userMessageId: collector.userMessageId, messageId: null, source: "rules", recap: null, nextSteps: [], facts, suggestions };
}
let FILE_TOOLS, COMMAND_TOOLS2, MAX_FILES, TurnFactsCollector;

    FILE_TOOLS = /* @__PURE__ */ new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]), COMMAND_TOOLS2 = /* @__PURE__ */ new Set(["Bash", "PowerShell"]), MAX_FILES = 20, TurnFactsCollector = class {
      userMessageId;
      startedAt;
      cwd;
      files = /* @__PURE__ */ new Set();
      commands = /* @__PURE__ */ new Map();
      commandsRun = 0;
      commandsFailed = 0;
      toolErrors = 0;
      approvalsDenied = 0;
      firstFailedCommand = null;
      lastMainText = "";
      lastMainMessageId = null;
      /**
       * Text of the reply that ended the turn: the last main-thread text, cleared again when the main
       * thread starts another tool call after it (that text was not the final reply). Only this text
       * may carry a new-session task block (security review S-03).
       */
      finalMainText = "";
      constructor(opts) {
        this.cwd = opts.cwd, this.userMessageId = opts.userMessageId, this.startedAt = opts.startedAt;
      }
      rel(p) {
        let abs = path88.resolve(this.cwd, p), r = path88.relative(this.cwd, abs);
        return r && !r.startsWith("..") && !path88.isAbsolute(r) ? r.replace(/\\/g, "/") : p;
      }
      toolInput(toolUseId, name40, input2) {
        let obj2 = input2 && typeof input2 == "object" ? input2 : {};
        if (FILE_TOOLS.has(name40)) {
          let p = obj2.file_path ?? obj2.notebook_path ?? obj2.path;
          typeof p == "string" && p && this.files.add(this.rel(p));
        } else COMMAND_TOOLS2.has(name40) && (this.commandsRun++, this.commands.set(toolUseId, typeof obj2.command == "string" ? obj2.command : name40));
      }
      toolResult(toolUseId, isError3) {
        if (!isError3) return;
        this.toolErrors++;
        let cmd = this.commands.get(toolUseId);
        cmd !== void 0 && (this.commandsFailed++, this.firstFailedCommand ??= cmd.length > 200 ? `${cmd.slice(0, 199)}\u2026` : cmd);
      }
      denied() {
        this.approvalsDenied++;
      }
      mainText(messageId, text9) {
        this.lastMainText = text9, this.lastMainMessageId = messageId, this.finalMainText = text9;
      }
      /** The main thread started a tool call: text written before it is not the turn's final reply. */
      mainToolUse() {
        this.finalMainText = "";
      }
      facts(stopReason, durationMs) {
        let files = [...this.files];
        return {
          stopReason,
          durationMs,
          filesChanged: files.slice(0, MAX_FILES),
          filesChangedCount: files.length,
          commandsRun: this.commandsRun,
          commandsFailed: this.commandsFailed,
          toolErrors: this.toolErrors,
          approvalsDenied: this.approvalsDenied
        };
      }
    };

export { COMMAND_TOOLS2, FILE_TOOLS, MAX_FILES, TurnFactsCollector, buildTurnSummary, ruleSuggestions };
