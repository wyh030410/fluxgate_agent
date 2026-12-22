# Local data and accounts

Who owns the sessions and drafts on this computer, and what happens to them when the account changes.
How connecting works: `docs/LOGIN-FLOW.md`. (References like "QA r3 D6" name the defect a rule came from.)

## D6: work written while signed out stays visible after login

**Cause.** Workbench rows belong to an account id: `local:k.<install>` while signed out,
`fluxgate:<owner>` once connected (`apps/backend/src/workbench/account.ts`). Nothing moved
signed-out work across, so after login the open session answered `SESSION_NOT_FOUND` and was
missing from the list, although its rows and scratch folder were still on disk.

**Fix.** `workbench/credentials/login-adoption.ts`, registered through
`integration/login-hooks.ts`. It runs when an account becomes current (connect, startup) and is awaited before the login is reported `done`. It is capped at 15 s and never fails the login.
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
`workbench_sessions.account_id` = `local:k.<install>`. `account_id` is set once, from the account that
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

## D7: a refused key ends the turn at once

The engine retries a 401 ten times with backoff (about 3 minutes) unless the answer carries
`x-should-retry: false`. The local key proxy (`workbench/keyproxy/proxy.ts`) sets it:

- **The gateway refused the key** (`keyEntryError`, see `docs/LOGIN-FLOW.md`): reported once to the integration, passed
  on as 401 without retry, so the card that leads to the key dialog shows at once. Only if the user connected with
  another key in the meantime may the engine retry once, with that key. The proxy never fetches a key.
- **Any other 401** (relayed upstream failure, unknown or unreadable body): the key stays; the body goes to the
  engine unchanged with status 502 and no retry, and the upstream error card shows.
- **The user's own Anthropic key**: 401 without retry.

The proxy reads at most 16 KB of the body within 3 s and forwards whatever it read. It asks for an uncompressed
answer; a compressed one is decoded only to classify it. Tests: `keyproxy-401.test.mjs`, UI scenarios `d5`, `f4`.
5xx and network errors still go through the engine's own retry policy.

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
| A is connected, online or not, also while the gateway refuses A's key | `fluxgate:<A>` | A only, forever |
| Never connected, or after a sign-out | `local:k.<install>` | The next account that connects (adopt) |
| Signed-out drafts whose adoption by A was still waiting when B connected, without A signing out | moved to `pending:fluxgate.<A>` (superseded) | A only (claim) |
| Written for the retired gateway: `fluxgate:<number>`, `pending:…`, `local:<install>` | unchanged | Nobody: kept in the database and on disk, not listed |

- `<A>` is a random id made on this computer (`integration/personal-key.ts`), not a user id of the gateway.
- A refused, unsaved or unreadable key does not hide A's sessions: A did not sign out, and the session that was open stays open. (Before
  sub2api an unverified login hid them, PR #31. There is no login to verify any more: the key was accepted when it was
  stored, and an outage or a deleted key says nothing about who sits at the computer.)
- The superseded marker (`fluxgate:superseded_owners` in app settings, account ids only) is set when an account
  replaces another one that did not sign out, and cleared once the waiting drafts were moved.
- Every transfer writes the moved session and project ids to `workbench_ownership_log`
  (reason `adopt` / `claim` / `superseded`, from, to, time). Reversing one is a matter of setting
  `account_id` back for those ids and the rows that point at them.
- Pending owners keep their settings, credentials and grants where they were written (same
  KEEP_LOCAL rule as adoption): only conversation content is claimed. Those KEEP_LOCAL rows are
  never claimed.
- **No way back for the retired gateway's rows in the app.** Nothing proves which new account they belong to. Only a
  manual change of `account_id` can move them. Isolation over a guess, on purpose.

### What moves with a session

- In every content table only rows whose session-id columns (any `*_session_id` except
  `engine_session_id`) and project-id columns point at moved sessions / projects, with at least one
  set. Saved environments move only when every project in their list moves.
- Tables with no such reference stay: `workbench_commands` (command de-duplication cache) and
  `workbench_domain_events` (notification journal).

### Files

- Queued per moved session in `workbench_adoption_files` inside the row transaction. Transferred
  right after it and on every later run (30 s retry, connect, start-up) until done. Only the error code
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
showed up in B's composer after B signed in. The
same unscoped keys are in r3 (d225358) and the frozen 0.6.4 candidate (5174f62), in
`apps/frontend/prebuilt/_nuxt/CmDYLdTq.js` (`_M` / `Wi` read and write `ol`).

**Rule.** The draft belongs to the backend's current account, `GET /api/v1/workbench/info`
`accountId` (`currentAccountId()`), never to user data cached in the renderer. Keys are `<key>@<accountId>`.

| Draft written as | Who reads it later |
|---|---|
| `fluxgate:<A>` | A only (every later sign-in of A) |
| `local:k.<install>` (signed out) | The next account that signs in, like signed-out sessions; joined after that account's own draft |
| Old unscoped key (before this fix) | Nobody: removed once on load, never read (owner unknown; PR #32 review N5) |

- While the account is unknown (before `/workbench/info` answered) nothing is written.
- In memory: the composer watches the runtime's `accountId` (synchronously); on a change it swaps in
  the new account's draft text, last folder, extra folders and drops the in-memory `__new__` draft.
  A sign-in state change (connected, key refused, sign-out) makes the runtime forget the
  account and read it again at once (`accountChanged()`); a refresh that started before the change
  cannot write the old account back. Signing out also calls it directly.
- The last folder is scoped the same way, so after a sign-out a new session no longer starts in the
  previous account's project (part of QA 0.6.4 D-6).
- Patch list: `tools/media-retire/qa064-edits.json` entries starting with `F1`, hashes pinned.
- Tests: `apps/backend/test/composer-draft-scope.test.mjs` (runs the shipped helpers),
  `tools/smoke/ui/scenarios/f1-composer-draft-accounts.cjs` (phases switch, adopt, refused, offline
  in the hidden app on the loopback mock).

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

Account name, e-mail and avatar are not stored by the renderer: they come from `integration/status`.
Keys that hold content (composer drafts, session drafts, the 3D staging draft) all use the backend
account and the same claim / adopt rules; the helpers `window.__fluxgateAccountKey` /
`window.__fluxgateClaimKey` (qfC2JFMx.js) make that available to other modules.

