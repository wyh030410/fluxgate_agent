// Engine messages that are not part of the reply: what each one becomes for the user (a notice, a goal
// change, a retracted message) and which ones are known and deliberately not shown. Pure functions; the
// mapper (sdk-mapping.ts) keeps the state.
import { redactSecrets } from "../errors";

export const NOTICE_TEXT_MAX = 4e3;

/** Messages this app knows and does not show: bookkeeping between the engine and its host. */
const QUIET = new Set([
  "command_lifecycle", "tool_use_summary", "keep_alive", "conversation_reset", "control_request_progress",
  "system/command_lifecycle", "system/hook_started", "system/hook_progress", "system/hook_response", "system/thinking_tokens",
  "system/session_state_changed", "system/commands_changed", "system/files_persisted", "system/plugin_install",
  "system/control_request_progress", "system/elicitation_complete", "system/mirror_error",
  "system/worker_shutting_down", "system/conversation_reset", "system/post_turn_summary", "system/turn_duration"
]);

export const messageName = (m: any) => m?.type === "system" ? `system/${String(m.subtype ?? "")}` : String(m?.type ?? "");
export const isQuiet = (name: any) => QUIET.has(name);
export const noticeText = (value: any) => redactSecrets(typeof value == "string" ? value : "").trim().slice(0, NOTICE_TEXT_MAX);

function notice(level: any, key: any, text: any, params?: any) {
  let clean = params ? Object.fromEntries(Object.entries(params).filter(([, v]: any) => typeof v == "string" && v).map(([k, v]: any) => [k, v.slice(0, 200)])) : null;
  return { level, key, text, source: "engine", ...clean && Object.keys(clean).length ? { params: clean } : {} };
}

const MEMORY_SCOPES = new Set(["personal", "team", "organization"]);
/** Memories the engine put before the model with this message. A file is named, a distilled text comes with its words. */
function recalled(list: any) {
  let out = [];
  for (let m of Array.isArray(list) ? list : []) {
    if (out.length >= 20 || typeof m?.path != "string" || !m.path) continue;
    let text = noticeText(m.content).slice(0, 2e3), synthesis = m.path.startsWith("<synthesis:");
    if (synthesis && !text) continue;
    out.push({ path: synthesis ? null : redactSecrets(m.path).slice(0, 1e3), scope: MEMORY_SCOPES.has(m.scope) ? m.scope : "personal", ...text ? { text } : {} });
  }
  return out;
}

/** The notification payload for one engine system message, or null when there is nothing to show. */
export function systemNotice(m: any) {
  switch (m.subtype) {
    case "informational": {
      // `info` is for the engine's own transcript view only.
      if (m.level === "info") return null;
      let text = noticeText(m.content);
      let safeguards = /^(.{1,60})'s safeguards stopped the response above\b/.exec(text);
      if (safeguards) return notice("info", "safeguards_retry", "", { from: safeguards[1] });
      return text ? notice(m.level === "warning" ? "warning" : "info", "engine_info", text) : null;
    }
    case "model_refusal_fallback": {
      let known = typeof m.original_model == "string" && typeof m.fallback_model == "string" && m.original_model && m.fallback_model;
      return known
        ? notice("warning", m.scope === "local" ? "refusal_fallback_local" : "refusal_fallback", "", { from: m.original_model, to: m.fallback_model })
        : notice("warning", "engine_info", noticeText(m.content) || "The model declined this request; another model answered.");
    }
    case "model_refusal_no_fallback":
      return typeof m.original_model == "string" && m.original_model
        ? notice("warning", "refusal_no_fallback", noticeText(m.api_refusal_explanation), { from: m.original_model })
        : notice("warning", "engine_info", noticeText(m.content) || "The model declined this request.");
    // Not in the SDK's types; Claude Code 2.1.337 sends it when options.fallbackModel answers instead.
    case "model_fallback":
      return typeof m.original_model == "string" && typeof m.fallback_model == "string"
        ? notice("warning", "model_fallback", "", { from: m.original_model, to: m.fallback_model })
        : notice("warning", "engine_info", noticeText(m.content) || "Another model answered this request.");
    case "memory_recall": {
      let memories = recalled(m.memories);
      return memories.length ? { ...notice("info", "memory_recall", ""), memories } : null;
    }
    case "session_writes_lost":
      return notice("error", Array.isArray(m.lost) && !m.lost.includes("transcript") ? "settings_writes_lost" : "session_writes_lost", "");
    default:
      return null;
  }
}

/** A WebSearch call that did not search: the gateway refused it (keyproxy/web-search.ts) or nothing was searched. A call the user denied is not one. */
export function webSearchNotice(isError: any, text: any, result: any) {
  let failed = isError
    ? /The gateway did not run the web search|^\W*API Error|issue with the selected model/i.test(text)
    : result?.searchCount === 0 || /Web search error: unavailable/i.test(text);
  return failed ? notice("warning", "web_search_unavailable", "") : null;
}

/** The answer to the command of a skill that is switched off in the settings. The engine names its own file, which the user does not have. */
export function skillOffNotice(text: any) {
  let skill = /^Skill "([^"\n]{1,200})" is disabled via skillOverrides\./.exec(text.trim())?.[1];
  return skill ? notice("warning", "skill_off", "", { skill }) : null;
}

/**
 * The /goal state. The engine reports it as `active_goal` only to its cloud host; in this app the same
 * facts arrive as its own texts, so both are read. `undefined` = the text says nothing about a goal.
 */
export function goalFromMessage(m: any) {
  let v = m.value;
  return v && typeof v == "object" && typeof v.condition == "string" && v.condition ? goal(v.condition, v.iterations, v.last_reason) : null;
}
export function goalFromEngineText(text: any) {
  let set = /^Goal set: ([\s\S]+)$/.exec(text.trim());
  if (set) return goal(set[1].trim(), 0, null);
  return /^(?:Goal cleared|No goal set)\b/.test(text.trim()) ? null : undefined;
}
export function goalFromFeedback(current: any, text: any) {
  let head = "Stop hook feedback:\n[";
  if (!current || !text.startsWith(head)) return undefined;
  let rest = text.slice(head.length), mark = `${current.condition}]: `;
  // The engine may shorten a long condition in the brackets.
  let at = rest.startsWith(mark) ? mark.length : -1;
  if (at < 0) {
    let end = rest.indexOf("]: "), short = end > 0 ? rest.slice(0, end).replace(/(?:…|\.\.\.)$/, "") : "";
    if (!short || !current.condition.startsWith(short)) return undefined;
    at = end + 3;
  }
  return goal(current.condition, current.iterations + 1, rest.slice(at));
}
function goal(condition: any, iterations: any, reason: any) {
  return { condition: redactSecrets(condition).slice(0, 2e3), iterations: Number.isFinite(iterations) && iterations > 0 ? Math.floor(iterations) : 0, lastReason: typeof reason == "string" && reason.trim() ? redactSecrets(reason.trim()).slice(0, 2e3) : null };
}

/** What a transcript entry was made of, by the engine's message uuid (multi-block messages derive theirs). */
export class EngineMessageIndex {
  byUuid = new Map();
  byPrefix = new Map();
  add(uuid: any, entry: any) {
    if (typeof uuid != "string" || !uuid) return;
    let list = this.byUuid.get(uuid);
    if (!list) {
      list = [];
      this.byUuid.set(uuid, list);
      let prefix = uuid.slice(0, 24);
      this.byPrefix.set(prefix, list);
      if (this.byUuid.size > 2e3) {
        let oldest = this.byUuid.keys().next().value;
        this.byUuid.delete(oldest), this.byPrefix.delete(oldest.slice(0, 24));
      }
    }
    list.push(entry);
  }
  /** Entries of these messages, each only once; ids nobody knows are skipped. */
  take(uuids: any) {
    let out = [];
    for (let uuid of Array.isArray(uuids) ? uuids : []) {
      if (typeof uuid != "string") continue;
      let prefix = uuid.slice(0, 24), list = this.byUuid.get(uuid) ?? this.byPrefix.get(prefix);
      if (!list) continue;
      out.push(...list), this.byUuid.delete(uuid), this.byPrefix.delete(prefix), list.length = 0;
    }
    return out;
  }
}
export function retractedPayload(entries: any) {
  return { blocks: entries.filter((e: any) => e.messageId).map(({ messageId, blockIndex }: any) => ({ messageId, blockIndex })), toolUseIds: entries.filter((e: any) => e.toolUseId).map((e: any) => e.toolUseId) };
}
