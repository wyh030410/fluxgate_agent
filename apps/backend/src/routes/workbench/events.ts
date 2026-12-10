// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { EVENT_KINDS } from "../../workbench/contracts/events";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";

var HEARTBEAT_MS = 15e3;
// Security follow-up item 8: a session stream belongs to the account that opened it. It is checked
// on every event and at least this often; once the current account differs (sign-out, another
// sign-in, a restore that lands), the stream ends and nothing more is sent on it.
var ACCOUNT_CHECK_MS = 1e3;
function cursor(raw2) {
  let n = Number(raw2);
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}
function eventRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/sessions/:id/events", (c10) => {
    let sessionId2 = c10.req.param("id"), after2 = cursor(c10.req.query("after") ?? c10.req.header("Last-Event-ID")), accountId = deps.accountId(), service2 = deps.service();
    if (!(c10.req.header("Accept") ?? "").includes("text/event-stream"))
      try {
        let limit = Math.min(cursor(c10.req.query("limit")) || 5e3, 5e3);
        return c10.json({ ok: !0, data: { events: service2.listEvents(accountId, sessionId2, after2, limit) } });
      } catch (err) {
        return errorResponse(c10, err);
      }
    try {
      service2.getSession(accountId, sessionId2), service2.markOpened(accountId, sessionId2);
    } catch (err) {
      return errorResponse(c10, err);
    }
    return streamSSE(c10, async (stream2) => {
      let queue = [], wake = null, closed = !1, notify2 = () => {
        let w = wake;
        wake = null, w?.();
      };
      stream2.onAbort(() => {
        closed = !0, notify2();
      }), await stream2.writeSSE({ event: "hello", data: JSON.stringify({ v: 1, sessionId: sessionId2, after: after2 }) });
      let accountChanged = () => {
        try {
          return deps.accountId() !== accountId;
        } catch {
          return !0;
        }
      }, unsubscribe = service2.subscribe(accountId, sessionId2, after2, (event) => {
        if (accountChanged()) {
          closed = !0, queue.length = 0, notify2();
          return;
        }
        queue.push(event), notify2();
      }), lastPing = Date.now();
      try {
        for (; !closed && !accountChanged(); ) {
          for (; queue.length > 0 && !closed; ) {
            let event = queue.shift();
            await stream2.writeSSE({ id: String(event.seq), event: "wb", data: JSON.stringify(event) });
          }
          if (closed || accountChanged()) break;
          await new Promise((resolve10) => {
            let timer = setTimeout(() => {
              wake = null, resolve10(!0);
            }, Math.min(ACCOUNT_CHECK_MS, HEARTBEAT_MS));
            wake = () => {
              clearTimeout(timer), resolve10(!1);
            };
          }) && !closed && !accountChanged() && Date.now() - lastPing >= HEARTBEAT_MS && (lastPing = Date.now(), await stream2.write(`: ping

`));
        }
      } finally {
        unsubscribe();
      }
    });
  }), app36.get("/events", (c10) => {
    if (!(c10.req.header("Accept") ?? "").includes("text/event-stream"))
      return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "the account event stream is SSE only (Accept: text/event-stream)"));
    let raw2 = (c10.req.query("kinds") ?? "").split(",").map((k2) => k2.trim()).filter(Boolean), unknown2 = raw2.filter((k2) => !Object.hasOwn(EVENT_KINDS, k2));
    if (unknown2.length > 0 || raw2.length > 64) return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "unknown event kind", { detail: unknown2.slice(0, 5).join(",") }));
    let kinds = raw2.length > 0 ? new Set(raw2) : null, service2 = deps.service();
    return streamSSE(c10, async (stream2) => {
      let queue = [], wake = null, closed = !1, notify2 = () => {
        let w = wake;
        wake = null, w?.();
      };
      stream2.onAbort(() => {
        closed = !0, notify2();
      }), await stream2.writeSSE({ event: "hello", data: JSON.stringify({ v: 1, kinds: kinds ? [...kinds] : null }) });
      let unsubscribe = service2.subscribeAll((event) => {
        kinds && !kinds.has(event.kind) || event.accountId === deps.accountId() && (queue.length >= 5e3 && queue.shift(), queue.push(event), notify2());
      });
      try {
        for (; !closed; ) {
          for (; queue.length > 0 && !closed; ) {
            let event = queue.shift();
            await stream2.writeSSE({ event: "wb", data: JSON.stringify(event) });
          }
          if (closed) break;
          await new Promise((resolve10) => {
            let timer = setTimeout(() => {
              wake = null, resolve10(!0);
            }, HEARTBEAT_MS);
            wake = () => {
              clearTimeout(timer), resolve10(!1);
            };
          }) && !closed && await stream2.write(`: ping

`);
        }
      } finally {
        unsubscribe();
      }
    });
  }), app36;
}

export { ACCOUNT_CHECK_MS, HEARTBEAT_MS, cursor, eventRoutes };
