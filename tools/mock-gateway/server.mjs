import { createServer } from "node:http";

// Fluxgate Agent is Claude-only: the gateway only issues desktop keys for "studio_claude".
// Requests for the removed kinds ("studio", "studio_openai") are recorded and rejected.
export const SUPPORTED_CLIENT_KINDS = ["studio_claude"];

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
    const send = (value, status = 200, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify({ data: value }));
    };
    const sendRaw = (value, status = 200, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify(value));
    };

    if (url.pathname === "/api/v1/desktop/token") {
      if (parsedBody.grant_type === "authorization_code") {
        return send(tokenPayload("access-1", "refresh-1"));
      }
      if (parsedBody.grant_type === "refresh_token") {
        refreshes += 1;
        return send(tokenPayload(`access-r${refreshes}`, `refresh-r${refreshes}`));
      }
    }
    if (url.pathname === "/api/v1/desktop/me") return send({ user: user() });
    if (url.pathname === "/api/v1/desktop/keys/ensure") {
      const kind = parsedBody.client_kind;
      const call = (ensureCalls.get(kind) || 0) + 1;
      ensureCalls.set(kind, call);
      if (!SUPPORTED_CLIENT_KINDS.includes(kind)) return sendRaw({ reason: "CLIENT_KIND_UNSUPPORTED" }, 400);
      const next = ensureResponses[kind]?.shift();
      if (next) return next.raw ? sendRaw(next.body ?? { reason: next.reason }, next.status, next.headers) : send(next.body ?? { reason: next.reason }, next.status, next.headers);
      return send({ key: `key-${kind}-${call}`, key_id: `id-${kind}-${call}` });
    }
    if (url.pathname === "/api/v1/desktop/studio/catalog") {
      return send({
        // The catalog still advertises media and OpenAI entries (as an older gateway would) so the
        // test can assert the desktop ignores them and only provisions the Claude entry.
        version: "1", enabled: true, platform_text_enabled: true,
        gateway_base_url: `http://${req.headers.host}`,
        image: [{ id: "image-a", label: "Image A" }],
        video: [{ id: "video-a", label: "Video A" }],
        platform_text: [
          { id: "claude-a", protocol: "anthropic", client_kind: "studio_claude", model: "claude-a" },
          { id: "openai-a", protocol: "openai", client_kind: "studio_openai", model: "openai-a" }
        ]
      });
    }
    if (url.pathname === "/api/v1/desktop/revoke") return send({ ok: true });
    return send({ error: "not_found" }, 404);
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

function user() { return { id: "u1", username: "Ada", email: "a***@example.test" }; }
function tokenPayload(access_token, refresh_token) {
  return { access_token, refresh_token, access_expires_at: new Date(Date.now() + 3_600_000).toISOString(), session_expires_at: new Date(Date.now() + 86_400_000).toISOString(), user: user() };
}
