import { createServer } from "node:http";
import { desktopUser, studioCatalog, tokenPayload } from "./fixtures.mjs";

export { desktopUser, studioCatalog, tokenPayload };

// Fluxgate Agent is Claude-only: the gateway only issues desktop keys for "studio_claude".
// Requests for the removed kinds ("studio", "studio_openai") are recorded and rejected.
export const SUPPORTED_CLIENT_KINDS = ["studio_claude"];

// Wire format of fluxgate-server (new-api common.ApiSuccess / middleware.WriteDesktopError), see
// contracts/desktop-api.json:
//   success  200 {"success":true,"message":"","data":{...}}
//   error    4xx/5xx {"success":false,"reason":"<CODE>","message":"...", "error":"<oauth code>"?}
export function successEnvelope(data) {
  return { success: true, message: "", data };
}
export function errorEnvelope({ reason, message, error } = {}) {
  return { success: false, reason: reason || "DESKTOP_INTERNAL_ERROR", message: message || String(reason || "error").toLowerCase(), ...(error ? { error } : {}) };
}

export async function startMockGateway({ ensureResponses = {} } = {}) {
  const requests = [];
  const ensureCalls = new Map();
  let refreshes = 0;
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const parsedBody = body ? JSON.parse(body) : {};
    const url = new URL(req.url, "http://gateway.invalid");
    requests.push({ method: req.method, path: url.pathname, body: parsedBody });
    const write = (value, status, headers) => {
      res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers });
      res.end(JSON.stringify(value));
    };
    // Status >= 400 always uses the server's error envelope, like WriteDesktopError.
    const send = (value, status = 200, headers = {}) => write(status >= 400 ? errorEnvelope(value) : successEnvelope(value), status, headers);
    const fail = (status, reason, message, error) => write(errorEnvelope({ reason, message, error }), status, {});

    if (url.pathname === "/api/v1/desktop/token") {
      if (parsedBody.grant_type === "authorization_code") {
        return send(tokenPayload("access-1", "refresh-1"));
      }
      if (parsedBody.grant_type === "refresh_token") {
        refreshes += 1;
        return send(tokenPayload(`access-r${refreshes}`, `refresh-r${refreshes}`));
      }
      return fail(400, "DESKTOP_GRANT_UNSUPPORTED", "grant_type is not supported", "unsupported_grant_type");
    }
    if (url.pathname === "/api/v1/desktop/me") return send({ user: desktopUser() });
    if (url.pathname === "/api/v1/desktop/keys/ensure") {
      const kind = parsedBody.client_kind;
      const call = (ensureCalls.get(kind) || 0) + 1;
      ensureCalls.set(kind, call);
      if (!SUPPORTED_CLIENT_KINDS.includes(kind)) return fail(400, "DESKTOP_CLIENT_KIND_UNSUPPORTED", "only client_kind studio_claude is offered");
      const next = ensureResponses[kind]?.shift();
      // `raw` is kept for older callers; error statuses get the error envelope either way.
      if (next) return send(next.body ?? { reason: next.reason }, next.status, next.headers);
      return send({ key: `key-${kind}-${call}`, key_id: `id-${kind}-${call}`, client_kind: kind });
    }
    if (url.pathname === "/api/v1/desktop/studio/catalog") return send(studioCatalog(`http://${req.headers.host}`));
    if (url.pathname === "/api/v1/desktop/revoke") return send({ ok: true });
    return fail(404, "NOT_FOUND", "not found");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    requests,
    ensureCalls,
    ensureResponses,
    close: () => {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    }
  };
}
