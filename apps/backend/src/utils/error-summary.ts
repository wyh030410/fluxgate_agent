// Shared, log-safe error summaries.
//
// Never log raw error objects, stacks, or database error messages: Drizzle wraps failures as
// "Failed query: <sql>\nparams: <bound values>", and the bound values can contain prompts, keys,
// or user data. Every backend log line that describes an unexpected error goes through here.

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
function safeName(e: any): string {
  const name = safeGet(e, "name");
  if (typeof name === "string" && name) return name.slice(0, 64);
  const ctorName = safeGet(safeGet(e, "constructor"), "name");
  return typeof ctorName === "string" && ctorName ? ctorName.slice(0, 64) : "Object";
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

// Single-line, length-capped message with URL credentials (user:pass@), bearer tokens, sk-style
// keys and secret-looking query/assignment values masked.
function sanitizeErrorMessage(message: unknown): string {
  let text: string;
  try {
    text = typeof message === "string" ? message : String(message ?? "");
  } catch {
    return "[unprintable]";
  }
  text = text.split(/\r?\n/, 1)[0];
  text = text
    .replace(/\b([a-z][a-z0-9+.-]*:\/\/)[^\s\/?#@]+@/gi, "$1***@")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1***")
    .replace(/\b(sk|rk|pk)-[A-Za-z0-9_-]{8,}/g, "$1-***")
    .replace(/([?&;\s"'](?:[a-z_-]*(?:key|token|secret|password|sig|signature|credential)[a-z_-]*)["']?\s*[=:]\s*["']?)[^&\s"',;]+/gi, "$1***");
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
