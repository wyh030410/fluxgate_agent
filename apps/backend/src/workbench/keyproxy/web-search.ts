/**
 * WebSearch is a request of its own: the engine sends the model one server-side tool (`web_search_…`) and the service
 * behind the gateway does the searching. A gateway that cannot do it refuses the request, breaks off, keeps failing
 * (the engine then retries for many minutes without a word) or answers as if there had been no tool (the engine then
 * reports a search without results). All of these end here in one clear error that the model and the user can read.
 */
import { withoutKey } from "./mask";

const REQUEST_LIMIT = 65536, ANSWER_LIMIT = 262144, OUTAGE_RETRIES = 2, OUTAGE_MEMORY_MS = 6e4;
const SEARCHED = /"type"\s*:\s*"(?:server_tool_use|web_search_tool_result)"/, FAILED = /"type"\s*:\s*"error"/;

/** The body of a small request, or null; what was read of a longer one goes back into the stream. */
function smallBody(req: any) {
  const length = Number(req.headers["content-length"]);
  if (!(length > 0 && length <= REQUEST_LIMIT)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const chunks: any = [];
    req.on("data", (c: any) => chunks.push(c)).once("end", () => resolve(Buffer.concat(chunks))).once("error", () => resolve(null)).once("close", () => resolve(null));
  });
}
function isWebSearch(body: any) {
  try {
    const { tools } = JSON.parse(body.toString("utf8"));
    return Array.isArray(tools) && tools.length === 1 && /^web_search_\d+$/.test(String(tools[0]?.type ?? ""));
  } catch {
    return false;
  }
}
/** The message of an error body; null for the gateway's own entry errors ({ code, message }), which are about the key or the balance. */
function relayError(text: any) {
  try {
    const v = JSON.parse(text);
    if (v?.error && typeof v.error === "object") return v.error.type === "billing_error" ? null : String(v.error.message ?? "");
    return typeof v?.code === "string" ? null : "";
  } catch {
    return "";
  }
}
function reasonOf(status: any, message: any, key: any) {
  const text = withoutKey(Buffer.from(String(message ?? "")), key).toString("utf8").replace(/\s+/g, " ").trim().slice(0, 200);
  return `${status >= 400 ? `HTTP ${status}` : "no search in the answer"}${text ? `: ${text}` : ""}`;
}
const searchMessage = (reason: any) => `The gateway did not run the web search (${reason}). Do not call WebSearch again: tell the user that web search is not available here. WebFetch still opens addresses that are known.`;

/** What an error answer to a search means: null (passed on as it is: key, balance, rate limit, or an outage worth a retry) or the final message. */
function searchFailure(rec: any, status: any, text: any, key: any) {
  if (status === 429) return null;
  const message = relayError(text);
  if (message === null) return null;
  // After a longer outage the next search fails with its first answer: the engine asks once more without streaming.
  if (status >= 500) {
    const now = Date.now(), last = rec.searchOutages;
    rec.searchOutages = { count: last && now - last.at < OUTAGE_MEMORY_MS ? last.count + 1 : 1, at: now };
    if (rec.searchOutages.count <= OUTAGE_RETRIES) return null;
  }
  return searchMessage(reasonOf(status, message, key));
}
/** Holds a 200 answer until it shows a search. Null: it does, and is untouched; else the final message. */
function missingSearch(ures: any, key: any) {
  return new Promise((resolve) => {
    const chunks: any = [];
    let size = 0;
    const text = () => Buffer.concat(chunks).toString("utf8");
    const settle = (value: any) => {
      ures.off("data", onData), ures.off("end", onEnd), ures.off("close", onEnd), ures.pause();
      value === null && chunks.length && ures.unshift(Buffer.concat(chunks));
      resolve(value);
    };
    const onData = (c: any) => {
      chunks.push(c), size += c.length;
      (size > ANSWER_LIMIT || SEARCHED.test(text())) && settle(null);
    };
    const onEnd = () => {
      const all = text(), line = FAILED.test(all) ? all.split("\n").find((l) => FAILED.test(l)) : null;
      settle(searchMessage(reasonOf(200, line ? relayError(line.replace(/^data:\s*/, "")) : "", key)));
    };
    ures.on("data", onData), ures.once("end", onEnd), ures.once("close", onEnd), ures.resume();
  });
}

export { isWebSearch, missingSearch, searchFailure, smallBody };
