// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DEV_CORS_ORIGINS, isGuarded } from "../../middleware/security";
import { TERMINAL_CLOSE_CODES, TERMINAL_WS_PATH, TERMINAL_WS_PROTOCOL, parseClientMessage } from "../contracts/terminal";
import { WorkbenchError } from "../errors";
import { acceptWebSocket, isValidWebSocketKey, parseSubprotocols, rejectUpgrade2 } from "./ws";

function header3(req2, name40) {
  let v10 = req2.headers[name40];
  return Array.isArray(v10) ? v10[0] : v10;
}
function upgradeOriginAllowed(req2, security) {
  let host = (header3(req2, "host") ?? "").trim().toLowerCase(), originRaw = header3(req2, "origin"), origin = originRaw === void 0 ? void 0 : originRaw.trim().toLowerCase();
  return isGuarded(security) ? (/* @__PURE__ */ new Set([`127.0.0.1:${security.port}`, `localhost:${security.port}`])).has(host) ? origin === void 0 || origin === `http://${host}` : !1 : origin === void 0 ? !0 : origin === `http://${host}` || DEV_CORS_ORIGINS.includes(origin);
}
function createTerminalUpgradeHandler(deps) {
  let log2 = deps.log ?? ((line) => console.warn(line)), refuse2 = (socket, status2, reason, extra) => {
    log2(`[workbench-terminal] upgrade refused (${status2} ${reason})`), rejectUpgrade2(socket, status2, extra);
  };
  return (req2, socket, head2) => {
    let rawUrl = req2.url ?? "", qIndex = rawUrl.indexOf("?");
    if ((qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl) !== TERMINAL_WS_PATH) return !1;
    if (socket.on("error", () => {
    }), qIndex >= 0)
      return refuse2(socket, 400, "query_not_allowed"), !0;
    if (req2.method !== "GET")
      return refuse2(socket, 400, "bad_method"), !0;
    if (!upgradeOriginAllowed(req2, deps.security))
      return refuse2(socket, 403, "forbidden_origin"), !0;
    if ((header3(req2, "upgrade") ?? "").toLowerCase() !== "websocket" || !(header3(req2, "connection") ?? "").toLowerCase().split(",").map((s) => s.trim()).includes("upgrade"))
      return refuse2(socket, 400, "not_websocket"), !0;
    if (header3(req2, "sec-websocket-version") !== "13")
      return refuse2(socket, 426, "bad_version", { "Sec-WebSocket-Version": "13" }), !0;
    if (!isValidWebSocketKey(header3(req2, "sec-websocket-key")))
      return refuse2(socket, 400, "bad_key"), !0;
    let offered = parseSubprotocols(req2.headers["sec-websocket-protocol"]), tickets = offered.filter((p) => p.startsWith("tt."));
    if (!offered.includes(TERMINAL_WS_PROTOCOL) || tickets.length !== 1)
      return refuse2(socket, 401, "ticket_missing"), !0;
    let binding = deps.tickets().consume(tickets[0].slice("tt.".length));
    if (!binding)
      return refuse2(socket, 401, "ticket_invalid"), !0;
    let account2;
    try {
      account2 = deps.accountId();
    } catch {
      account2 = "";
    }
    if (!account2 || account2 !== binding.accountId)
      return refuse2(socket, 401, "ticket_account"), !0;
    let manager = deps.manager();
    try {
      manager.get(binding.accountId, binding.terminalId);
    } catch (err) {
      return err instanceof WorkbenchError ? (refuse2(socket, 404, "terminal_gone"), !0) : (refuse2(socket, 500, "internal"), !0);
    }
    let conn = acceptWebSocket(req2, socket, head2, TERMINAL_WS_PROTOCOL, deps.ws), attachment = null;
    try {
      attachment = manager.attach(binding.accountId, binding.terminalId, {
        send: (msg) => conn.send(JSON.stringify(msg)),
        close: (code, reason) => conn.close(code, reason)
      });
    } catch {
      return conn.close(TERMINAL_CLOSE_CODES.terminalClosed, "closed"), !0;
    }
    let att2 = attachment;
    return conn.on("message", (text9) => {
      let msg = parseClientMessage(text9);
      if (!msg) {
        conn.send(JSON.stringify({ type: "error", code: "INVALID_COMMAND", message: "invalid terminal message" }));
        return;
      }
      msg.type === "input" ? att2.input(msg.data) : att2.resize(msg.cols, msg.rows);
    }), conn.on("drain", () => att2.drained()), conn.on("close", () => att2.detach()), !0;
  };
}
function attachTerminalUpgrade(server2, deps, opts = {}) {
  let handler = createTerminalUpgradeHandler(deps);
  return server2.on("upgrade", (req2, socket, head2) => {
    handler(req2, socket, head2) || opts.passThrough || rejectUpgrade2(socket, 404);
  }), handler;
}

export { attachTerminalUpgrade, createTerminalUpgradeHandler, header3, upgradeOriginAllowed };
