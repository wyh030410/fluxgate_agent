// @ts-nocheck
import { createHash } from "node:crypto";
import path from "node:path";
/*
 * What the user decided about single tool calls, for one engine session:
 * - a pass: one call that auto mode refused, or could not check, may run once. Only the very same call in the same
 *   folder, by the same agent or by the conversation that goes on from it, only until the
 *   turn that makes it ends, and only after every other protection of the runner had its say (local-claude.ts preToolUse).
 *   The engine's own deny and ask rules still hold for it.
 * - a note: the user's words about a call. Claude reads them together with its result.
 */

/** The check gave no verdict at all: nobody judged the call, so the user is asked instead. */
const NO_VERDICT = ["Classifier unavailable", "Auto mode could not evaluate this action", "A call in this response changed (or may have changed) after auto mode reviewed it"];
/** `tool.denied` reason codes for calls the user decided about afterwards. */
const USER_ALLOWED = "auto_mode_user_allowed", USER_DENIED = "auto_mode_user_denied";
const UNCHECKED_REASON = "The auto mode check could not be reached, so you decide.";
/** Where a pass counts. Plan mode stays read-only and dontAsk refuses, whatever was allowed before. */
const PASS_MODES = ["auto", "default", "acceptEdits"];
const NOTES_MAX = 100;
/** What a tool that would need a card gets in dontAsk mode. */
const DONT_ASK_STAYS = "This session does not ask for permission, and only the user can change its mode. Go on without plan mode.";
const DONT_ASK_MESSAGE = "This session does not ask for permission: only what was allowed beforehand runs, and this was not.";

function withoutVerdict(reason) {
  return typeof reason == "string" && NO_VERDICT.some((start) => reason.startsWith(start));
}

const sorted = (value) => Array.isArray(value) ? value.map(sorted) : value && typeof value == "object" ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, sorted(value[k])])) : value;

/** Which call it is, as a hash: the input may hold a secret. The words a command is announced with are not part of what it does. */
function callKey(tool, input) {
  let { description, ...rest } = input && typeof input == "object" ? input : {};
  return createHash("sha256").update(JSON.stringify([tool, sorted(tool === "Bash" || tool === "PowerShell" ? rest : input ?? null)])).digest("hex");
}

const sameFolder = (a, b) => a === b || !!a && !!b && path.relative(a, b) === "";

function remember(map, key, value) {
  map.set(key, value), map.size > NOTES_MAX && map.delete(map.keys().next().value);
}

class OneTimePasses {
  passes = [];
  notes = /* @__PURE__ */ new Map();
  /** The folder each of the last calls was made in. */
  cwds = /* @__PURE__ */ new Map();
  /** `key`: the call as it was made, when `input` is a copy without its secrets. Returns the function that takes the pass back. */
  grant(tool, input, { cwd, agentId, key = callKey(tool, input) } = {}) {
    let pass = { key, cwd, agentId };
    this.passes.push(pass);
    return () => {
      this.passes = this.passes.filter((p) => p !== pass);
    };
  }
  /** True once for the call that has a pass. */
  use(tool, input, mode, { cwd, agentId } = {}) {
    if (!this.passes.length || !PASS_MODES.includes(mode)) return !1;
    let key = callKey(tool, input), index = this.passes.findIndex((p) => p.key === key && sameFolder(p.cwd, cwd) && (!agentId || p.agentId === agentId));
    return index >= 0 && (this.passes.splice(index, 1), !0);
  }
  came(toolUseId, cwd) {
    remember(this.cwds, toolUseId, cwd);
  }
  cwdOf(toolUseId) {
    return this.cwds.get(toolUseId);
  }
  note(toolUseId, text) {
    remember(this.notes, toolUseId, text);
  }
  /** The notes about these calls, each given out once. */
  takeNotes(toolUseIds) {
    let found = toolUseIds.filter((id) => this.notes.has(id)).map((id) => this.notes.get(id));
    for (let id of toolUseIds) this.notes.delete(id);
    return found.join("\n\n");
  }
  clear() {
    this.passes = [];
  }
}

const allowedNote = (tool, comment) => `The user allowed the ${tool} call above and added this message for you: ${comment}`;
/** An engine that started again is in the folder of the session, not in the one it had gone to. */
const allowedElsewhere = (cwd) => `The user allows the refused call once, in the folder it was made in: ${cwd}. If you are in another folder now, change to it first with a call of its own, then make the refused call again with exactly the same input.`;
const uncheckedAllowedNote = (tool, comment) => `Auto mode's check could not be reached, so the user was asked about the ${tool} call above and allowed it once. It has not run yet: make the same call again now, with exactly the same input.${comment ? ` The user added this message for you: ${comment}` : ""}`;
const uncheckedDeniedNote = (tool, message) => `Auto mode's check could not be reached, so the user was asked about the ${tool} call above and refused it. Do not try it again in another way. ${message}`;

export { DONT_ASK_MESSAGE, DONT_ASK_STAYS, OneTimePasses, UNCHECKED_REASON, USER_ALLOWED, USER_DENIED, allowedElsewhere, allowedNote, callKey, uncheckedAllowedNote, uncheckedDeniedNote, withoutVerdict };
