# Fluxgate desktop login contract

`POST /api/v1/desktop/token` accepts either `{ "grant_type":"authorization_code", "client_id":"fluxgate-agent", "code", "code_verifier", "redirect_uri" }` or `{ "grant_type":"refresh_token", "client_id":"fluxgate-agent", "refresh_token" }`. It returns `{ "data": { "access_token", "refresh_token", "access_expires_at", "session_expires_at", "user": { "id", "username", "email", "avatar_url" } } }`.

The desktop opens `${FLUXGATE_SITE_ORIGIN}/oauth/desktop/authorize` with a loopback `redirect_uri`, state, and S256 PKCE challenge. It then calls `GET /api/v1/desktop/me` with a bearer token, expecting `{data:{user}}`; `GET /api/v1/desktop/studio/catalog`; and `POST /api/v1/desktop/keys/ensure` with `{ "client_kind":"studio_claude" }`, expecting `{data:{key,key_id}}`.

## Claude-only key provisioning (Ivan's decision, 2026-12)

Fluxgate Agent offers **only Claude**. The single client kind is `studio_claude`; the original app's `studio`
(image/video media) and `studio_openai` (OpenAI-protocol text) kinds were removed and are never requested.

- Ensure is called for `studio_claude` only, and only when the catalog has `platform_text_enabled` and at least one
  `platform_text` entry with `client_kind:"studio_claude"` and `protocol:"anthropic"` (or no protocol).
- Catalog sync writes "platform" rows into `aiServiceConfigs` only for those entries: `serviceType:"text"`,
  `provider:"anthropic"`, `settings:{platform:true, catalog_id, client_kind:"studio_claude", …}`. Catalog `image`,
  `video` and non-Claude `platform_text` entries are ignored — no platform key and no platform row; image/video and
  other providers behave as user-configured (or none, while the provider lock is on).
- Migration: on startup and on every catalog sync, stored platform rows whose kind is not `studio_claude` (explicit
  `client_kind` `studio`/`studio_openai`, or legacy rows without `client_kind` that are not Anthropic text) are set
  `isActive=false` with `apiKey=""`. Cached keys for removed kinds in `fluxgate:client_keys` are ignored and dropped on
  the next write; the legacy `fluxgate:studio_key` is no longer migrated.
- 401 re-ensure applies only to `studio_claude` rows. Platform asset-library sync (`/studio/v1/assets/*`, which used
  the media key) is disabled. The gateway may reject other kinds (the mock answers `400 CLIENT_KIND_UNSUPPORTED`).

Key ensure retries one 429 according to `Retry-After`; retains a cached key for 5xx; removes a cached key on `409 DESKTOP_KEY_UNAVAILABLE`; and logout calls `POST /api/v1/desktop/revoke`, clears encrypted settings, and disables all platform rows and blanks their local `apiKey` copy (0.6.4). The platform key itself is never revoked, disabled or rotated by the client: it stays valid on the gateway, and the next sign-in of the same user gets it back from `keys/ensure`.

Concurrency rules (client-side only; no wire change):
- Every login, handoff and logout bumps an auth epoch. Login/handoff/restore pass the epoch they captured to the catalog
  sync, which does nothing for an ended generation and rechecks the epoch after every await before a key or platform-row
  write, so a late `/me` from a login that a logout superseded never syncs with the old token or re-enables rows.
- Refresh is single-flight per epoch: an older generation's flight is never joined and only clears the slot if the slot
  still holds that same promise.
- Logout with no live access token while a refresh is in flight waits for that refresh and revokes with the token it was
  issued (otherwise the stale refresh token would 401 after rotation and the new session would stay live server-side).

## Related gateway conventions (renamed from the original app)

- Video generation through the platform (`provider = "fluxgate"`): the backend reads the gateway task id from the
  response header **`X-Fluxgate-Task-Id`** (originally `X-Trans-Task-Id`) and polls that task. The gateway must send
  the renamed header.
- The workbench browser MCP server is named `fluxgate-browser`; its tools are exposed to the engine as
  `mcp__fluxgate-browser__<action>` (the reconstruction had the server renamed but the tool prefix still
  `mcp__trans-browser__`, so permission prompts for browser writes would not have matched — now consistent).
- Machine policy locations: `%ProgramData%\Fluxgate\workbench-policy.json`, `HKLM\SOFTWARE\Policies\Fluxgate\Workbench`.
