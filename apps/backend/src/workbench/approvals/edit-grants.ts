import { ruleMatches2 } from "../contracts/permissions";
import { FILE_WRITE_TOOLS } from "../guards";

/*
 * Which file edits may be answered without another click: "allow all edits this session" on the card, and the
 * edits still waiting when the user picks a looser mode. Only plain edits inside the working folders qualify.
 * The engine asks for protected paths (.git, .claude, .mcp.json, …) in every mode, and so do we.
 */
const EDITS_WITHOUT_ASKING = ["acceptEdits", "auto", "bypassPermissions"];

/** A card the "accept edits" mode would not have shown: normal risk, no protected path, no ask rule. */
function isPlainEdit(request: any) {
  return request.kind === "tool" && !request.host && !request.site && FILE_WRITE_TOOLS.has(request.toolName)
    && request.risk === "normal" && request.sessionMode === "acceptEdits" && request.decisionReasonType !== "safetyCheck"
    && !request.askRule && request.suppressAlways !== true && request.defaultToNo !== true;
}

/** Mode the card may switch the session to, or null when the session answer is not offered. */
function sessionGrantOf(request: any, { permissionMode, disabledModes, automation }: any) {
  return !automation && permissionMode === "default" && isPlainEdit(request) && !(Array.isArray(disabledModes) && disabledModes.includes("acceptEdits")) ? "acceptEdits" : null;
}

/** True when `mode` answers this waiting edit by itself. Commands, plans, questions, sites and hosts keep their card. */
function answeredByMode(request: any, mode: any) {
  return EDITS_WITHOUT_ASKING.includes(mode) && isPlainEdit(request);
}

/** The user's own "always ask" rule that covers a shell command, or null (the engine does not name it for commands). */
function askRuleFor(rules: any, toolName: any, input: any) {
  let command = input && typeof input == "object" && typeof input.command == "string" ? input.command.trim() : null;
  return command === null ? null : rules.find((rule: any) => ruleMatches2(rule, toolName, command)) ?? null;
}

export { answeredByMode, askRuleFor, isPlainEdit, sessionGrantOf };
