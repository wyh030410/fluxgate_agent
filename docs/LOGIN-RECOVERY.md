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
- Attachment files of moved sessions and engine transcripts are moved: copied without overwriting,
  compared byte for byte, then removed at the old owner. A different file already at the new owner
  is a conflict and both are kept. The move is queued in the same transaction as the rows
  (`workbench_adoption_files`) and retried until complete (see "Ownership hardening" below).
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
  `FluxgateWorkbenchKeyManager.replaceRejectedKey`. It drops that temporary workbench key locally
  and issues a fresh one with the desktop session, whose access token refreshes as before. It makes
  no revoke call: the gateway deletes the installation's old token when it issues the new key, so
  the dropped key is already gone on the server. A client revoke would also be unsafe here: the
  gateway revokes by the installation's binding row (reused across re-issues) without checking the
  token, so a revoke arriving after the re-issue could mark the new binding revoked (its renewals
  then fail with WORKBENCH_KEY_REVOKED). This relies on the gateway cleaning up the old token at
  issue (fluxgate-server). A background revoke added in PR #31 was removed again for this reason.
  The proxy then sends `x-should-retry: true`, and the engine's retry uses the new key.
- **401 again within 60 s of that refresh, a failed refresh, or the user's own Anthropic key:** the
  proxy sends `x-should-retry: false`, so the "认证失败" card with the sign-in action shows at once.
  The 60 s window is kept per key-proxy lease (one engine process), not per account: a new engine
  run gets a new lease, so a gateway that keeps rejecting gets one new workbench key per engine run
  (QA f783566 O2). That is the code's behaviour and is kept: a run is a user action, not a loop.
- **Which 401 counts (QA f783566 F4).** Only the gateway's own entry rejection of the workbench key
  replaces it. On the native `POST /v1/messages` path fluxgate-server (11b3976) answers 401 both for
  an entry rejection (TokenAuth refused an invalid, expired or deleted token) and for an upstream that
  finally failed (relay). The proxy reads at most 16 KB of the 401 body (3 s), forwards whatever it
  read unchanged, and treats it as an entry rejection only if the body is exactly
  `{"error":{"type":"new_api_error","code":"","message":<string>}}`: no top-level `type`, no other
  top-level field, `error.code` empty. Never by status alone, message text (it is localized and
  carries a request id) or `x-should-retry` (neither path sets it).
  - Entry rejection: replaced once as above; persisting, the authentication failure card.
  - A relay envelope (top-level `"type":"error"`, inner type varies by upstream), any other or
    unreadable body, `count_tokens` / `models`: the key and the sign-in stay as
    they are; the body goes to the engine unchanged with status 502 and `x-should-retry: false`, so
    the turn ends at once with the upstream error card (`UPSTREAM_ERROR`), not "sign in again".
  - The user's own Anthropic key: unchanged (401, no retry; that key is invalid).
  - The personal platform key is never read, replaced, revoked or rotated by any of this.
  - Compression (PR #32 review N1): the proxy sends `accept-encoding: identity` on `POST /v1/messages`,
    and a 401 body that is compressed anyway (gzip, deflate, br) is decoded only to classify it,
    with at most 16 KB of output; the engine still receives the original bytes and headers.
  - Assumptions: the current gateway protocol, and no wrapping proxy between the app and the
    gateway. The rule is not applied to OpenAI-compatible paths or wrapped requests (their 401s are
    "unknown"). Classifying reliably across those needs an explicit local-auth error code from the
    gateway (for example a fixed `error.code` for "workbench key rejected").
  - Tests: `keyproxy-401.test.mjs` (entry, relay and unknown shapes; key issue count; what the
    engine gets; streamed bodies; only `/v1/messages`).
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
  - After 15 s the welcome page shows, and polling still takes the user in as soon as the restore
    completes. Its "离线进入" link is shown only when the browser is offline, `integration/status`
    could not be read, the gateway reachability check fails, or a sign-in failed (`PW` in
    `qfC2JFMx.js`). When the gateway answers but only the session refresh fails (5xx on
    `/desktop/token`), the page offers Log in without the offline link (QA f783566 O4).
  - Backend retry schedule: see "Restore retries" below (QA f783566 F3).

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

## Ownership hardening (Security follow-up to PR #30)

### Who owns a row

`account_id` is set once, from `currentAccountId()` (`apps/backend/src/workbench/account.ts`) when
the row is created, and changed only by the transfers below.

| State when the work is written | Owner (`account_id`) | Who gets it later |
|---|---|---|
| Signed in as A | `fluxgate:<A>` | A only, forever |
| Never signed in, or after an explicit sign-out | `local:<install>` | The next account that signs in (adopt) |
| A's session is stored but not live (start-up restore running, offline, gateway 5xx) | `pending:fluxgate.<A>` | A only (claim), when A signs in or the restore lands. Never B. Not listed for anyone else meanwhile |
| A session stored by an older build (user unknown) is not live | `pending:session.<tag>` | Only the restore of that very stored session (claim). Otherwise isolated: not adopted, not deleted, not listed |
| Local drafts still on the machine when B's login replaces A's never-signed-out session | moved to `pending:<A>` (superseded) | A only |
| A's session rejected by the gateway (401) or expired | session cleared: treated as signed out | Later drafts are `local:` and go to the next sign-in |

- The stored session records its user (`userId`, written at login, handoff, refresh and restore).
  A session saved by an older build gets a random `ownerTag` once.
- The superseded marker (`fluxgate:superseded_owners` in app settings, account ids only) is set
  when a login replaces a stored session of another or an unknown user, and cleared once the local
  drafts were moved to that user's pending account.
- Every transfer writes the moved session and project ids to `workbench_ownership_log`
  (reason `adopt` / `claim` / `superseded`, from, to, time). Reversing one is a matter of setting
  `account_id` back for those ids and the rows that point at them.
- Pending owners keep their settings, credentials and grants where they were written (same
  KEEP_LOCAL rule as adoption): only conversation content is claimed. Those KEEP_LOCAL rows are
  never claimed.
- **No recovery path for `pending:session.<tag>`.** Once the older-build session that owns it is
  replaced by a new login (by anyone, A included) or cleared, nothing can prove whose it was. The
  content is then isolated for good: kept on disk and in the database, never adopted, never
  listed, and the app has no way to get it back. Only a manual change guided by
  `workbench_ownership_log` can move it. This is a deliberate trade-off (isolation over a guess); a
  recovery tool limited to the proven owner could be added later.

### What moves with a session

- In every content table only rows whose session-id columns (any `*_session_id` except
  `engine_session_id`) and project-id columns point at moved sessions / projects, with at least one
  set. Saved environments move only when every project in their list moves.
- Tables with no such reference stay: `workbench_commands` (command de-duplication cache) and
  `workbench_domain_events` (notification journal).

### Files

- Queued per moved session in `workbench_adoption_files` inside the row transaction. Transferred
  right after it and on every later run (30 s retry, login, start-up) until done. Only the error code
  is stored, never a path.
- Copy to a temporary name, compare with the source, fsync, put in place with a hard link (fails
  if the target exists; an exclusive copy where links are not available), fsync the target and its
  directory (not on Windows), then remove the source. An existing target is never replaced: an
  identical file counts as done; a different one is a conflict, and the source is moved beside it
  as `<name>.conflict-<time>-<pid>` (both kept, nothing left at the old owner).
- The rows of one session run in order: a later row waits until every earlier row of the same
  session is done (a session moved local -> pending -> account ends with its files at the account).
- On every retry after an account change, the superseded owners are read again before the new
  account claims or adopts anything.

### Races and reads

- The target account is re-checked after `beforeMigrate` and inside the transaction. If it changed,
  nothing is written and the run starts over for the account that is current now.
- A session event stream ends when the current account changes (checked on every event and every
  second).
- An attachment bound to a session is readable only while that session belongs to the reading
  account.
- `/local-data` names only the current account's worktrees; others are counted.

## Composer drafts follow the account (QA f783566 F1)

**Cause.** The workbench composer kept the unsent text of a new session under one fixed
localStorage key (`fluxgate.workbench.newSessionDraft`, and the last folder under
`fluxgate.workbench.lastFolder`), and kept it in memory across sign-in changes. Text typed by A
(for example offline, as `pending:fluxgate.<A>`) showed up in B's composer after B signed in. The
same unscoped keys are in r3 (d225358) and the frozen 0.6.4 candidate (5174f62), in
`apps/frontend/prebuilt/_nuxt/CmDYLdTq.js` (`_M` / `Wi` read and write `ol`).

**Rule.** The draft belongs to the backend's current account, `GET /api/v1/workbench/info`
`accountId` (`currentAccountId()`: `fluxgate:<id>`, `pending:fluxgate.<id>`, `pending:session.<tag>`,
`local:<install>`), never to user data cached in the renderer. Keys are `<key>@<accountId>`.

| Draft written as | Who reads it later |
|---|---|
| `fluxgate:<A>` | A only (every later sign-in of A) |
| `pending:fluxgate.<A>` | A only: moved to `fluxgate:<A>` when A is current (restore landed or A signed in) |
| `pending:session.<tag>` | Nobody: kept, never moved (the renderer cannot prove the claim; same isolation as the rows) |
| `local:<install>` (signed out) | The next account that signs in, like signed-out sessions; joined after that account's own draft |
| Old unscoped key (before this fix) | Nobody: removed once on load, never read (owner unknown; PR #32 review N5) |

- While the account is unknown (before `/workbench/info` answered) nothing is written.
- In memory: the composer watches the runtime's `accountId` (synchronously); on a change it swaps in
  the new account's draft text, last folder, extra folders and drops the in-memory `__new__` draft.
  A sign-in state change (login done, restore landed, sign-out) makes the runtime forget the
  account and read it again at once (`accountChanged()`); a refresh that started before the change
  cannot write the old account back. Signing out also calls it directly.
- The last folder is scoped the same way, so after a sign-out a new session no longer starts in the
  previous account's project (part of QA 0.6.4 D-6).
- Patch list: `tools/media-retire/qa064-edits.json` entries starting with `F1`, hashes pinned.
- Tests: `apps/backend/test/composer-draft-scope.test.mjs` (runs the shipped helpers),
  `tools/smoke/ui/scenarios/f1-composer-draft-accounts.cjs` (phases switch, adopt, offline-1..3 in
  the hidden app on the loopback mock with synthetic accounts).

### Renderer storage inventory (main window, default session)

| Store | Key | Content | Per account? |
|---|---|---|---|
| localStorage | `fluxgate.workbench.newSessionDraft@<account>` | unsent new-session text | yes (this fix) |
| localStorage | `fluxgate.workbench.lastFolder@<account>` | last folder path / project id | yes (this fix) |
| localStorage | `fluxgate.workbench.newSessionDraft`, `…lastFolder` | left by older builds | removed on load, never read |
| localStorage | `fluxgate:workbench:child-draft:<account>:<sessionId>` | unsent text + attachment ids of one session | yes (PR #32 review N6): account in the key; a `local:` / `pending:fluxgate.<id>` draft of the session moves to the account the backend now serves it to; account-less keys of older builds removed on load |
| localStorage | `fluxgate-agent:stage3d-draft@<account>` | 3D staging draft (content, up to 256 KB) | yes (N6), same claim / adopt rules; the unscoped key of older builds is removed on load (3D staging is a retired media feature) |
| localStorage | `fluxgate.workbench.session-sidebar.v1` | sidebar grouping / sorting and the order as an array of session / project ids | no: ids only, no titles; the list itself comes per account from the backend |
| localStorage | `fluxgate.workbench.sidebar-collab.v2` | expanded collaboration parents and member ids | no: ids only |
| localStorage | `fluxgate-agent:wb-tour:v1:<identifier>` | "1" once a tour was seen; the key name carries the caller's identifier (`anonymous` when empty) | no: a seen-flag, no content |
| localStorage | `fluxgate-agent:quick-media-params`, `fluxgate-agent:director-shot-defaults`, `fluxgate-agent:director-project-defaults:<id>` | generation parameters / director defaults | no: preferences of retired media features |
| localStorage | `fluxgate-workbench:files:auto-save`, `fluxgate-workbench:files:tree-width` | file panel preferences | no (preferences) |
| localStorage | `fluxgate-agent:<stage>` (plan / rewrite / assets / storyboard / production / continue view state) | drama stage view state | no: studio view state, ids only |
| localStorage | `workbench.content.read.[account, session, kind]` | read markers | yes (already) |
| localStorage | `studio:sidebar:expandedProjects` | expanded project ids (no titles) | no: ids only, the list itself is per account |
| localStorage | `fluxgate-agent:locale` / `theme` / `ui-zoom` / `lite` / `update-card-snooze` / `shell-mode` / `shell-sidebar-width` / `shell-sidebar-collapsed` / `shell-sidebar-filter` / `sidebar-collapsed` / `workbench:panel:*` / `workbench:selected-sb`, `studio:copilot:width` / `openByStage` | interface preferences | no (preferences) |
| localStorage | `fluxgate-agent:last-drama`, `drama:<id>:stage`, `timeline-collapsed:<id>`, `asset-facets:*`, `asset-portrait-ack` | studio (drama / quick) view state | no: studio data (dramas, quick sessions) is not account-scoped in the backend either |
| sessionStorage | `quick:pending`, `quick:prefill` | home composer hand-off (cleared on use and on restart) | no: transient; the media shim drops media hand-offs |
| sessionStorage | `quick:composer-origin-rect`, `nuxt:reload`, `nuxt:reload:state`, `studio:splash-done`, the welcome page's "1" flags | interface | no |
| IndexedDB, Cache Storage, service workers, cookies | none used (checked in exercised profiles) | | |
| `fluxgate-login` partition | sign-in window | wiped every time the window opens | n/a |

Account name, e-mail and avatar are not stored by the renderer: they come from `integration/status`.
Keys that hold content (composer drafts, session drafts, the 3D staging draft) all use the backend
account and the same claim / adopt rules; the helpers `window.__fluxgateAccountKey` /
`window.__fluxgateClaimKey` (qfC2JFMx.js) make that available to other modules.

## Restore retries (QA f783566 F3)

**Cause.** A failed start-up restore was retried after 5 s, 15 s, 60 s, 300 s and then every 900 s,
so a gateway that came back was noticed up to ~5 min later (QA measured 4 min 51 s). The window's
own status polling was already quick; the delay was the backend backoff.

**Fix.**
- Backoff: 5 s, 15 s, 30 s, then every 60 s. Each delay is shortened by up to 20 % at random, so
  many installations that lost the same gateway do not retry in step; no delay exceeds 60 s.
- `POST /api/v1/integration/restore/retry` (`retryRestoreNow`): starts the scheduled retry at once.
  The window calls it when the network comes back (`online`) and when it gets focus (at most once per
  5 s), and the workbench banner's retry button calls it. The backend acts only while a retry is
  scheduled for a stored session; concurrent calls share the attempt in flight, attempt starts are
  at least 10 s apart for window focus / network back and 3 s for the retry button (PR #32 review), and a failed attempt continues the backoff where it was. Signed in, signed out
  or a rejected session: the call does nothing.
- Measured (hidden app, loopback mock): 3 refresh attempts in 25 s of outage; signed in 0.3 s after
  the gateway came back and the `online` event fired; 10 focus / online events afterwards sent no
  request. Tests: `restore-retry-now.test.mjs` (schedule and jitter bounds; 20 concurrent triggers
  send one refresh; "too soon" spacing; recovery before the 60 s timer), `restore-retry.test.mjs`,
  `tools/smoke/ui/scenarios/f3-restore-retry.cjs`.

## Offline entry during a restore (QA f783566 F2)

**Cause.** Since PR #30/#31 the backend's account is `pending:fluxgate.<id>` (or
`pending:session.<tag>`) while a stored session is not live. The prebuilt workbench client accepted
only `fluxgate:` / `local:` ids, refused `/workbench/info` and every event as a protocol error, and the
workbench showed "无法连接到工作台服务" / "无法加载会话列表" while the backend answered 200. The client
pattern now accepts `pending:` (`qa064-edits.json` entry F2; test `workbench-account-id.test.mjs`).

**What the list shows offline (decision, unchanged rule).** In the pending state the lists show only
the pending owner's rows: what was written since "离线进入". A's sessions from before (owned by
`fluxgate:<A>`) stay hidden until the restore lands or A signs in, because the session has not been
verified by the gateway yet and the full content of a signed-in account is not shown without that
(PR #31 rule, confirmed for 0.6.4). So that this does not look like lost data, the empty list says:
"登录恢复后会显示你之前的会话，数据没有丢失。现在写的内容也会归你。"
