// Shared, log-safe error summaries.
//
// Never log raw error objects, stacks, or database error messages: Drizzle wraps failures as
// "Failed query: <sql>\nparams: <bound values>", and the bound values can contain prompts, keys,
// or user data. Every backend log line that describes an unexpected error goes through here.

type ErrorSummary = { name: string; code?: string; status?: number; message?: string };

const MAX_MESSAGE_CHARS = 200;
const DB_DETAILS_OMITTED = "[database error details omitted]";

function isDatabaseError(err: any): boolean {
  for (let e = err, depth = 0; e && typeof e === "object" && depth < 5; e = e.cause, depth++) {
    const name = String(e.name || e.constructor?.name || "");
    if (/Drizzle|Sqlite|Database/i.test(name)) return true;
    if (typeof e.code === "string" && /^SQLITE_/.test(e.code)) return true;
    if (typeof e.message === "string" && /^Failed query:|\bparams:/m.test(e.message)) return true;
  }
  return false;
}

function firstCode(err: any): string | undefined {
  for (let e = err, depth = 0; e && typeof e === "object" && depth < 5; e = e.cause, depth++)
    if (typeof e.code === "string" && /^[A-Za-z0-9_.:-]{1,64}$/.test(e.code)) return e.code;
  return undefined;
}

// Single-line, length-capped message with bearer tokens, sk-style keys and secret-looking
// query/assignment values masked.
function sanitizeErrorMessage(message: unknown): string {
  let text = String(message ?? "").split(/\r?\n/, 1)[0];
  text = text
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1***")
    .replace(/\b(sk|rk|pk)-[A-Za-z0-9_-]{8,}/g, "$1-***")
    .replace(/([?&;\s"'](?:[a-z_-]*(?:key|token|secret|password|sig|signature|credential)[a-z_-]*)["']?\s*[=:]\s*["']?)[^&\s"',;]+/gi, "$1***");
  return text.length > MAX_MESSAGE_CHARS ? `${text.slice(0, MAX_MESSAGE_CHARS)}…` : text;
}

function summarizeError(err: unknown): ErrorSummary {
  if (err === null || err === undefined) return { name: String(err) };
  if (typeof err === "string") return { name: "string", message: sanitizeErrorMessage(err) };
  if (typeof err !== "object") return { name: typeof err, message: sanitizeErrorMessage(String(err)) };
  const e = err as any;
  const out: ErrorSummary = { name: String(e.name || e.constructor?.name || "Object").slice(0, 64) };
  const code = firstCode(e);
  if (code) out.code = code;
  if (Number.isInteger(e.status)) out.status = e.status;
  if (isDatabaseError(e)) out.message = DB_DETAILS_OMITTED;
  else if (typeof e.message === "string" && e.message) out.message = sanitizeErrorMessage(e.message);
  return out;
}

function describeError(err: unknown): string {
  const s = summarizeError(err);
  const tags = [s.code && `code=${s.code}`, s.status !== undefined && `status=${s.status}`].filter(Boolean).join(" ");
  return `${s.name}${s.message ? `: ${s.message}` : ""}${tags ? ` (${tags})` : ""}`;
}

export { DB_DETAILS_OMITTED, describeError, isDatabaseError, sanitizeErrorMessage, summarizeError };
export type { ErrorSummary };
