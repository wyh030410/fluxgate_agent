# Signing in

The gateway is an unpatched [sub2api](https://github.com/Wei-Shaw/sub2api) (checked against v0.2.26). The app
has no account session with it: **signed in = a personal API key is stored on this computer.** The user signs in on
the website and allows the app there, or pastes a key; every feature uses that one key.

`contracts/gateway-api.json` is the machine-readable list of what the app needs from the gateway
(`npm run check:contract`); this page explains the behaviour.

## Signing in through the website

Every sign-in entry opens one dialog (`apps/frontend/public/personal-key.js`, which also holds all of its texts in
Chinese and English). Its first screen has one button. When no account has ever connected on this computer, there is
nothing to read or choose first and the browser opens at once. Otherwise, with a `reconnect_reason` and without network
the dialog waits for the click:

1. The app listens on a random port of 127.0.0.1 and makes a P-256 key pair and a random state for this one attempt
   (`integration/web-login.ts`). The browser opens `<site>/connect.html#p=<port>&k=<public key>&s=<state>&x=<expiry, seconds>`
   (`&l=en` for English); what is behind
   the `#` is never sent to a server.
2. The page (fluxgate-server, `site/src/pages/connect.tsx`) uses the session of the website; a signed-out visitor signs
   in or registers first and comes back by itself. It shows the account and its balance and asks. After "允许" it takes
   the user's active key named `Fluxgate Agent` if its group is still open to them, or creates one in the Claude group.
3. The page encrypts `{ key, user }` for the public key (ECDH, HKDF-SHA256 with the state as salt, AES-256-GCM with the
   state as additional data) and opens `http://127.0.0.1:<port>/login?s=&e=&d=`. History and logs hold ciphertext only,
   and the private key is gone when the attempt ends. A login is never handed to `fluxgate://`: any program can register it.
4. The app checks state, host and content, then connects as with a pasted key and sends the browser to
   `<site>/connect.html#done` or `#failed`. The window that asked comes to the front (`studio:show-window`), also for the
   question below; not after an error. Windows may only let its button in the taskbar blink.

An attempt ends after one answer, after 10 minutes, when it is cancelled or when another one starts. `user` is the id on
the website. A salted digest of it is kept with the local account, so the same person finds their sessions with a new
key and another person starts empty. The question below is only asked when an account here has never signed in this way,
or when the user ticks "重新选择本机会话的使用者" to correct an earlier answer. It never offers, and the backend never
accepts, an account of another website user. A cancelled or replaced attempt stores nothing, also while its key is checked.

## Pasting a key

"改用 API 密钥" in the same dialog leads to the other way:

1. open `<site>/keys` in the browser and sign in or register (sub2api sends a signed-out visitor to `/login` and
   back; after an e-mail registration it lands on `/dashboard`, so the dialog says to click "API 密钥" there);
2. create an ordinary key named `Fluxgate Agent`, or use the existing one, and copy it;
3. paste it and click "连接".

The app itself never creates, changes, disables or deletes a key; only the page of the website creates one, after the
user allowed it. Signing out forgets the local copy only.

## What the app requests

All requests go to `https://fluxgate.tech`. Only development and qa builds read `FLUXGATE_SITE_ORIGIN` (https or loopback, docs/RELEASE.md).
The address always comes from there, never from a stored row. Redirects are
refused, because they would carry the key along.

| Request | Auth | Used for |
|---|---|---|
| `GET /v1/usage` | key | checking a pasted key; balance, limits and spending |
| `GET /v1/models` | key | the model list (on connect, at start, hourly, after a model was reported missing) |
| `POST /v1/messages`, `/v1/messages/count_tokens` | key | conversations; the workbench engine goes through the local key proxy |
| `GET /api/v1/settings/public` | none | the site's contact text; whether the gateway can be reached |

Amounts are US dollars (`GET /v1/usage`: `balance`, `actual_cost`). A key of a subscription group has no
`balance`; its limits are shown instead and the balance stays empty. The list of single requests is not shown in
the app: "打开网页用量页" opens `<site>/usage`.

## Local API

- `POST /api/v1/integration/connect` `{ key, account?, choose? }` → `{ ok: true }` or `{ ok: false, code }`:
  `FORMAT`, `INVALID_KEY`, `UNREACHABLE`, `UNCONFIRMED` (an answer that is neither a usage answer nor an error
  about the key), `SUPERSEDED` (signed out or connected elsewhere meanwhile), or `CHOOSE_ACCOUNT` with
  `accounts: [{ owner, hint, last_used_at, has_key }]`. Nothing is stored unless `ok` is true. No answer repeats the key.
  `account` (an owner or `"new"`) is the answer to that question and always counts; `choose: true` asks it again for a
  known key.
- `POST /api/v1/integration/login` → `{ id, url }` starts an attempt; `GET …/login/:id` → `{ state: "waiting" | "checking" |
  "expired" }` or `{ state: "finished", result }` with `result` as above; `POST …/login/:id/account` `{ account }` answers
  `CHOOSE_ACCOUNT`; `POST …/login/:id/cancel`. None of them ever shows the key.
- `GET /api/v1/integration/status` → `{ logged_in, account, reconnect, reconnect_reason, key_storage, local_accounts }`.
  `reconnect`: the user has not signed out, but there is no usable key. `reconnect_reason`: `refused` by the gateway,
  `not_saved` (no safe storage, the app was restarted) or `unreadable`. `key_storage`: `disk` or `session`.

## Errors of the gateway

`integration/gateway-client.ts` (`keyEntryError`) decides by status **and** body, never by status alone:

- The key check in front of `/v1` answers `{"code":"<CODE>","message":"…"}`. `INVALID_API_KEY`,
  `API_KEY_DISABLED`, `USER_NOT_FOUND`, `USER_INACTIVE` (401) and `API_KEY_EXPIRED` (403) mean that the key can no
  longer be used: the app forgets it, keeps whose data it was, and asks to connect again. It is not sent again.
  `API_KEY_REQUIRED` only says that no key arrived and changes nothing.
- `{"type":"error","error":{…}}` is a failure behind the gateway. A 401 of this kind says nothing about the key; the
  workbench shows an upstream error. A 404 with `model_not_found` (no account of the group has
  the model) or `not_found_error` means the model is not available: the list is read again.
- Balance, quota, group and subscription codes (`INSUFFICIENT_BALANCE`, `API_KEY_QUOTA_EXHAUSTED`, `GROUP_*`,
  `SUBSCRIPTION_*`) have their own messages (`integration/gateway-errors.ts`).

Errors can also arrive after HTTP 200, as an unnamed `{"type":"error"}` frame in the stream. `integration/stream-errors.ts`
gives them the reason and text of the same error as a status. Quick chat, copilot and script tasks fail with that reason,
keep the text received so far and do not ask again; a quick chat without `message_stop` failed too. The workbench engine
reads its stream itself: the key proxy only masks the key there.

There is no retry loop. A failed model refresh is tried again after 30 s, 2 min and 10 min, then hourly. An outage
does not sign anyone out.

## Where the key is

- Stored in `appSettings` (`fluxgate:key`), AES-256-GCM, with a secret that the desktop shell protects through the
  operating system (`safeStorage`, `apps/desktop/src/secret-key.ts`). Where the system offers none, the key is not
  written: it lasts until the app exits, and the dialog says so. The workbench's own Anthropic keys are not saved then
  either.
- Whose data it is (`fluxgate:owners`: random ids, the last four characters and a salted scrypt digest of each key) is
  stored separately and in clear, so a key that cannot be read never makes the app forget the accounts.
- Error texts of the gateway are cleaned of keys before they are shown or stored (`withoutKeys`).
- The key proxy replaces the key in error bodies and in the event stream before the engine sees them, also when they are
  compressed (`workbench/keyproxy/mask.ts`). The model's own output (`content_block_*`) and an unknown compression, which
  the proxy never asks for, are passed on as they are.
- Keys that earlier versions stored in platform rows or settings are removed at the start, then the database is compacted.
- Rows in `aiServiceConfigs` for platform models have an empty `apiKey`; the key is added to a request when it is sent.
- The engine never gets it: it talks to the local key proxy with a lease token.
- Not in logs, crash reports, answers to the UI, or the engine's configuration directory. Checked with a canary
  key by `apps/backend/test/key-secrecy.test.mjs` and by the UI scenario `key-canary` (whole profile, logs, output).

## Whose local data

The gateway does not say which user a key belongs to, so it cannot be derived. Each account on this computer gets a
random id (`integration/personal-key.ts`):

- a key used here before belongs to the same account again;
- a key this computer does not know, while other accounts exist, is a question to the user: "is it the same person
  with a new key, or a new user?". Nothing is guessed. Guessing "same" would show one person's sessions to
  another, guessing "new" would hide a user's own sessions after a key change. The app asks for a confirmation;
- a wrong answer can be changed: sign out, connect with the same key, tick 重新选择这把密钥的使用者. The key then belongs
  to the account chosen last. Sessions stay with the account they were written for;
- data of the retired gateway (`fluxgate:<number>` and similar) matches no account. It stays on disk and in the
  database, unchanged, and is shown to nobody.

Known limits: whoever uses the same OS login can pick another person's entry, and can read the files anyway.
Separate people should use separate OS users. Dramas and quick chats of the studio are not separated by account
(they never were). Details of who gets what: `docs/LOGIN-RECOVERY.md`.
