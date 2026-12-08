# Fluxgate desktop login contract

`POST /api/v1/desktop/token` accepts either `{ "grant_type":"authorization_code", "client_id":"fluxgate-agent", "code", "code_verifier", "redirect_uri" }` or `{ "grant_type":"refresh_token", "client_id":"fluxgate-agent", "refresh_token" }`. It returns `{ "data": { "access_token", "refresh_token", "access_expires_at", "session_expires_at", "user": { "id", "username", "email", "avatar_url" } } }`.

The desktop opens `${FLUXGATE_SITE_ORIGIN}/oauth/desktop/authorize` with a loopback `redirect_uri`, state, and S256 PKCE challenge. It then calls `GET /api/v1/desktop/me` with a bearer token, expecting `{data:{user}}`; `GET /api/v1/desktop/studio/catalog`; and `POST /api/v1/desktop/keys/ensure` with `{ "client_kind":"studio"|"studio_claude"|"studio_openai" }`, expecting `{data:{key,key_id}}`.

Key ensure retries one 429 according to `Retry-After`; retains a cached key for 5xx; removes a cached key on `409 DESKTOP_KEY_UNAVAILABLE`; and logout calls `POST /api/v1/desktop/revoke`, clears encrypted settings, and disables all platform rows.

## Related gateway conventions (renamed from the original app)

- Video generation through the platform (`provider = "fluxgate"`): the backend reads the gateway task id from the
  response header **`X-Fluxgate-Task-Id`** (originally `X-Trans-Task-Id`) and polls that task. The gateway must send
  the renamed header.
- The workbench browser MCP server is named `fluxgate-browser`; its tools are exposed to the engine as
  `mcp__fluxgate-browser__<action>` (the reconstruction had the server renamed but the tool prefix still
  `mcp__trans-browser__`, so permission prompts for browser writes would not have matched — now consistent).
- Machine policy locations: `%ProgramData%\Fluxgate\workbench-policy.json`, `HKLM\SOFTWARE\Policies\Fluxgate\Workbench`.
