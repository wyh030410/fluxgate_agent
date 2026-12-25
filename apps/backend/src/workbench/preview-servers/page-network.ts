/** The requests of a page, for preview_network. Each belongs to the site the page showed when it was sent. */
import { originKey } from "./automation";

const NETWORK_MAX = 300;
const SECRET_PARAM = /token|secret|passw|pwd|auth|credential|session|signature|^sig$|api.?key|^key$|^code$|jwt/i;

/** Without user names, and without the values of parameters that look like a sign-in. */
function shownUrl(raw: any, max = 500) {
  let text = String(raw ?? "");
  if (/^data:/i.test(text)) return "data:…";
  try {
    const u = new URL(text);
    u.username && (u.username = "REDACTED"), u.password && (u.password = "REDACTED");
    for (const name of new Set(u.searchParams.keys())) SECRET_PARAM.test(name) && u.searchParams.set(name, "REDACTED");
    text = u.href;
  } catch {
  }
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function trackNetwork(page: any) {
  const log: { entries: any[]; next: number } = { entries: [], next: 1 }, open = new Map();
  const on = (event: any, handler: any) => page.unsubscribe.push(page.cdp.on(`Network.${event}`, handler));
  on("requestWillBeSent", (p: any) => {
    const before = open.get(p.requestId);
    p.redirectResponse && before && (before.status = p.redirectResponse.status, before.redirected = true, before.done = true, before.ended = p.timestamp);
    const document = p.type === "Document", main = document && p.frameId === page.mainFrameId;
    const entry = {
      id: `n${log.next++}`, cdpId: p.requestId, method: p.request?.method ?? "GET", url: p.request?.url ?? "", type: String(p.type ?? "Other").toLowerCase(),
      // The page itself: it belongs to the site it comes from, not to the one that is left.
      origin: main ? originKey(p.request?.url ?? "") : page.mainOrigin, frameDocument: document && !main,
      status: null, statusText: "", mimeType: "", error: null, done: false, started: p.timestamp, ended: null
    };
    open.set(p.requestId, entry), log.entries.push(entry);
    for (; log.entries.length > NETWORK_MAX; ) {
      const old = log.entries.shift();
      open.get(old.cdpId) === old && open.delete(old.cdpId);
    }
  });
  on("responseReceived", (p: any) => {
    const entry = open.get(p.requestId);
    entry && (entry.status = p.response?.status ?? null, entry.statusText = p.response?.statusText ?? "", entry.mimeType = p.response?.mimeType ?? "");
  });
  on("loadingFinished", (p: any) => {
    const entry = open.get(p.requestId);
    entry && (entry.done = true, entry.ended = p.timestamp);
  });
  on("loadingFailed", (p: any) => {
    const entry = open.get(p.requestId);
    entry && (entry.done = true, entry.ended = p.timestamp, entry.error = p.corsError ? `CORS: ${p.corsError}` : p.blockedReason ? `blocked: ${p.blockedReason}` : p.canceled ? "cancelled" : p.errorText || "failed");
  });
  return log;
}
const hasFailed = (e: any) => e.error !== null && e.error !== "cancelled" || (e.status ?? 0) >= 400;
/** Only what the approved site sent; another site's requests are never returned. */
function requestsOf(page: any, origin: any) {
  return page.network.entries.filter((e: any) => e.origin === origin);
}
function formatRequest(e: any) {
  const ms = e.ended && e.started ? ` ${Math.round((e.ended - e.started) * 1e3)} ms` : "";
  return `[${e.id}] ${e.method} ${e.error ? `FAILED (${e.error})` : e.status ?? "pending"}${e.redirected ? " redirect" : ""} ${e.type} ${shownUrl(e.url)}${ms}`;
}

export { NETWORK_MAX, formatRequest, hasFailed, requestsOf, shownUrl, trackNetwork };
