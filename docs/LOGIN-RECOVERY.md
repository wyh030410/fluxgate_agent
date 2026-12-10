# Login recovery fixes (QA r3 D6 / D7 / D8)

Three client defects found by QA on the Windows r3 baseline (report numbering kept). Each was
reproduced against the built backend, the bundled engine and a loopback mock gateway with an
isolated data directory before it was changed.

## D6: work written while signed out stays visible after login

**Cause.** Workbench rows belong to an account id: `local:<install>` while signed out,
`fluxgate:<user>` once signed in (`apps/backend/src/workbench/account.ts`). Nothing moved
signed-out work across, so after login the open session answered `SESSION_NOT_FOUND` and was
missing from the list, although its rows and scratch folder were still on disk.

**Fix.** `workbench/credentials/login-adoption.ts`, registered through
`integration/login-hooks.ts`. It runs when an account becomes current (login, handoff, restore,
startup) and is awaited before the login is reported `done`. It is capped at 15 s and never fails the login.
- Content rows (projects, sessions, events, commands, reviews, orchestration, worktrees, …) move with
  `UPDATE OR IGNORE`. A row that collides with one the account already has stays where it is.
- Kept local and not widened onto the account: credentials and secrets, permission / trust grants
  (approvals, browser sites, preview approvals, MCP decisions, collab grants, repo trust, computer
  use), extensions (MCP servers, plugins, skill imports), schedules, SSH connection setup, and
  `workbench_settings`. A later table whose name looks like a secret or grant also stays local.
- Attachment files of moved sessions and engine transcripts are copied without overwriting, and the
  local copies stay. Nothing is deleted.
- If a signed-out session is still running, the adoption waits for it (`SESSION_BUSY`) and retries
  (30 s, bounded). The next login retries too.

**What counts as an anonymous draft.** It is decided by the owner column alone:
`workbench_sessions.account_id` = `local:<install>`. `account_id` is set once, from the account that
was current when the row was created. Only the adoption changes it.

- A session created while account A is signed in is `fluxgate:<A>` forever. Signing A out never
  turns it into a draft, and no later account can adopt it.
- Drafts written after A signs out and before B signs in are local, so they go to B, the next account
  to sign in.
- Rows tied to a session or project (`session_id` / `project_id`) move only together with an
  adopted session or project.
- Engine transcripts are copied only for the adopted sessions' `engine_session_id`.
- A local "No folder" draft joins the account's own "No folder" project, so an account never ends up
  with two.

Tests and checks:
- `login-adoption.test.mjs`: shared computer, adopted once, a signed-in session is never a draft,
  "No folder" merge.
- A run on the mock gateway with synthetic accounts A and B: 15/15 checks.

Model: whatever was done signed out joins the account that signs in next. Signing out again still
shows only `local:` work. That is the existing isolation, unchanged.

## D7: gateway 401 is answered in about a second, not after about 3 minutes

**Cause.** The local key proxy (`workbench/keyproxy/proxy.ts`) passed the gateway's 401 to the
engine unchanged. The engine treats a 401 as retryable and retried 10 times with backoff
(0.1 … 179 s), always with the same workbench key. The proxy injects that key, so the engine cannot
refresh it, and nothing asked the key manager for a new one.

**Engine boundary (Claude Code in `@anthropic-ai/claude-agent-sdk-win32-x64`).** We cannot change
its retry loop or its backoff. We control only the response the proxy hands back. The engine
honours `x-should-retry` on a 401: `false` ends the turn at once, `true` retries with a rebuilt
client. Measured: a 401 with `x-should-retry: false` gives 1 request and the error after 1.0 s.
Not covered:
- 5xx and network errors still go through the engine's own ~3 min retry policy (unchanged, and out of
  scope here).
- The official claude.ai sign-in does not go through the proxy, so its 401 handling is the engine's
  own.

**Fix.**
- **First 401 on the Fluxgate channel:** the proxy calls
  `FluxgateWorkbenchKeyManager.replaceRejectedKey`. It drops that temporary workbench key locally,
  makes no revoke call, and issues a fresh one with the desktop session, whose access token
  refreshes as before. The proxy then sends `x-should-retry: true`, and the engine's retry uses the
  new key.
- **401 again within 60 s of that refresh, a failed refresh, or the user's own Anthropic key:** the
  proxy sends `x-should-retry: false`, so the "认证失败" card with the sign-in action shows at once.
- **Platform key:** never revoked, disabled, rotated or cleared by this path.

Measured:
- permanent 401: error after 1.0 s, 2 requests, 1 workbench key issue (was 180 s, 11 requests,
  no refresh);
- 401 once: reply after 1.0 s with the new key.

## D8: a start-up restore in progress is not "signed out"

**Cause.**
- Backend: a network error or 5xx during the start-up restore dropped the in-memory account, so
  `integration/status` said `logged_in:false` and the splash showed Sign up / Log in.
- Frontend: the status was read only once at start-up and after an explicit login, so a later
  background `restore-complete` never reached the window.

**Fix.**
- **Backend:** `integration/status.restoring` is true while a stored session is being restored
  (an attempt is running or a retry is scheduled). It stays false for no session or a rejected
  (401) session, so a real sign-out still shows the sign-in page.
- **Frontend:** the edits are in `tools/media-retire/login-recovery-edits.json`, applied by
  `patch-frontend.mjs` with hashes re-pinned.
  - While restoring, the status is re-polled (2 s, later 10 s).
  - The startup splash is held for up to 15 s instead of showing the welcome page.
  - When the restore lands, the existing splash watcher enters home and overview and plans load.
  - After 15 s the welcome page (with offline entry) shows, and polling still takes the user in as
    soon as the restore completes.

## Verifying locally

The repro scripts used a copy of the QA mock gateway on loopback with an isolated
`FLUXGATE_STUDIO_DATA_DIR`. They refuse to start unless the site origin is loopback, and set
`FLUXGATE_WORKBENCH_RUNTIME_STATE=verified` (normally set by the desktop main process after its
engine manifest check). Tests: `apps/backend/test/login-adoption.test.mjs`,
`keyproxy-401.test.mjs`, `login-restore-status.test.mjs`.

## After rebasing onto a newer prebuilt / patch set

`tools/media-retire/patched-hashes.json` pins `_nuxt/qfC2JFMx.js`. If the base changes that file,
take the base's version of the hash file, run `node tools/media-retire/patch-frontend.mjs`, then
`--update-hashes`, then `--check`.

## Smoke runs: outbound targets

`tools/smoke/site-guard.mjs` (from 0.6.4) forces a loopback site origin. `npm run smoke:backend` also
preloads `tools/smoke/outbound-recorder.mjs` into the backend:

- Every outbound TCP connection, http request and fetch is recorded as host, port, method and path.
- No query strings, headers, tokens, keys or bodies are recorded. Opaque path segments are masked.
- The records go to `$FLUXGATE_SMOKE_OUTBOUND_DIR` (default `<tmp>/fluxgate-smoke-outbound`), which the
  script never deletes.
- The run fails if any target is not loopback.

Not covered: the engine (`claude.exe`) is a native process and is not recorded. Its model traffic
goes through the loopback key proxy, and its non-essential traffic is switched off by
`workbench/env.ts`.
