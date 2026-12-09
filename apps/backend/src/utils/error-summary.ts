// Shared, log-safe error summaries.
//
// Never log raw error objects, stacks, or database error messages: Drizzle wraps failures as
// "Failed query: <sql>\nparams: <bound values>", and the bound values can contain prompts, keys,
// or user data. Every backend log line that describes an unexpected error goes through here.

import { redactFreeText, toSingleLine } from "./redact-text";

type ErrorSummary = { name: string; code?: string; status?: number; message?: string };

const MAX_MESSAGE_CHARS = 200;
const DB_DETAILS_OMITTED = "[database error details omitted]";

// Error objects can come from anywhere (rejected promises, third-party libraries, hostile
// proxies). Every property read is guarded so summarizing can never throw.
function safeGet(obj: any, key: string): unknown {
  try {
    return obj == null ? undefined : obj[key];
  } catch {
    return undefined;
  }
}
// Error names are attacker-controllable too (e.name = "x\nrefresh_token=..."): first line only,
// redacted like messages, length-capped.
function cleanName(name: string): string {
  return redactFreeText(toSingleLine(name, "first")).trim().slice(0, 64);
}
function safeName(e: any): string {
  const name = safeGet(e, "name");
  const cleaned = typeof name === "string" ? cleanName(name) : "";
  if (cleaned) return cleaned;
  const ctorName = safeGet(safeGet(e, "constructor"), "name");
  const ctorCleaned = typeof ctorName === "string" ? cleanName(ctorName) : "";
  return ctorCleaned || "Object";
}
function* causeChain(err: any) {
  for (let e = err, depth = 0; e && typeof e === "object" && depth < 5; e = safeGet(e, "cause"), depth++) yield e;
}

function isDatabaseError(err: any): boolean {
  for (const e of causeChain(err)) {
    if (/Drizzle|Sqlite|Database/i.test(safeName(e))) return true;
    const code = safeGet(e, "code");
    if (typeof code === "string" && /^SQLITE_/.test(code)) return true;
    const message = safeGet(e, "message");
    if (typeof message === "string" && /^Failed query:|\bparams:/m.test(message)) return true;
  }
  return false;
}

function firstCode(err: any): string | undefined {
  for (const e of causeChain(err)) {
    const code = safeGet(e, "code");
    if (typeof code === "string" && /^[A-Za-z0-9_.:-]{1,64}$/.test(code)) return code;
  }
  return undefined;
}

// Single-line, length-capped message (first line only; every line terminator counts) with secrets
// masked by the shared free-text redactor (utils/redact-text.ts, also used by task-logger).
function sanitizeErrorMessage(message: unknown): string {
  let text: string;
  try {
    text = typeof message === "string" ? message : String(message ?? "");
  } catch {
    return "[unprintable]";
  }
  text = redactFreeText(toSingleLine(text, "first"));
  return text.length > MAX_MESSAGE_CHARS ? `${text.slice(0, MAX_MESSAGE_CHARS)}…` : text;
}

function summarizeError(err: unknown): ErrorSummary {
  try {
    if (err === null || err === undefined) return { name: String(err) };
    if (typeof err === "string") return { name: "string", message: sanitizeErrorMessage(err) };
    if (typeof err !== "object" && typeof err !== "function") return { name: typeof err, message: sanitizeErrorMessage(typeof err === "symbol" ? "[symbol]" : String(err)) };
    const e = err as any;
    const out: ErrorSummary = { name: safeName(e) };
    const code = firstCode(e);
    if (code) out.code = code;
    const status = safeGet(e, "status");
    if (Number.isInteger(status)) out.status = status as number;
    if (isDatabaseError(e)) out.message = DB_DETAILS_OMITTED;
    else {
      const message = safeGet(e, "message");
      if (typeof message === "string" && message) out.message = sanitizeErrorMessage(message);
    }
    return out;
  } catch {
    return { name: "UnprintableError" };
  }
}

function describeError(err: unknown): string {
  try {
    const s = summarizeError(err);
    const tags = [s.code && `code=${s.code}`, s.status !== undefined && `status=${s.status}`].filter(Boolean).join(" ");
    return `${s.name}${s.message ? `: ${s.message}` : ""}${tags ? ` (${tags})` : ""}`;
  } catch {
    return "UnprintableError";
  }
}

export { DB_DETAILS_OMITTED, describeError, isDatabaseError, safeGet, sanitizeErrorMessage, summarizeError };
export type { ErrorSummary };
