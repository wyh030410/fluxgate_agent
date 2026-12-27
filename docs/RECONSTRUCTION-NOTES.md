# Reconstruction notes — pass 1

Completed: monorepo scaffold; runnable desktop entry, hardened Fluxgate login-window controller, recovered source artifact for all 58 split `main/src` and `preload/src` modules, backend login/integration slice, mock gateway and test. The six backend modules inlined by the original Electron main are represented by the clean backend integration slice rather than copied into Electron code.

Partial: the recovered desktop artifacts retain esbuild's flattened scope; their original import graph requires a later pass. Backend routes beyond auth and the remaining backend modules are TODO. The current backend persistence is an in-memory compatibility implementation; replace it with the recovered Drizzle/better-sqlite schema in a later pass.

Dependencies are inferred as TypeScript, esbuild, Electron, Hono, Drizzle ORM and better-sqlite3. `npm install` and npm-script invocation could not complete in this sandbox because process spawning is denied (`EPERM`), even with its cache relocated; the no-dependency login-flow test passed directly with Node's TypeScript stripping. No signing key is included; configure one externally.

## Pass 3

- Replaced the obsolete stub-only login test with a test bundle of the reconstructed integration modules.  It exercises loopback PKCE callback, authorization-code exchange, `/me`, catalog sync, `aiServiceConfigs` platform rows, refresh, 429 retry, 401 key re-ensure, 409 cached-key removal, and logout disablement against `tools/mock-gateway`.
- `FLUXGATE_SITE_ORIGIN` now configures the site/gateway origin (default: `https://fluxgate.tech`), and the test asserts that it controls the authorization URL.
- Added real `drizzle-orm`, `dotenv`, `zod`, Hono, and Hono Node-server package declarations needed by the recovered database and build paths.  `npm run typecheck`, `npm test`, and `npm run build` pass on this checkout.
- Restored and rebranded the extracted prebuilt SPA, extension, remote host, workspace template, workbench helpers, and licenses into their target layout. Development desktop and backend static paths now point at `apps/frontend/prebuilt`.
- The built backend smoke launch still stops before binding a port because several mechanically split workbench/agent modules retain missing third-party imports (first unresolved runtime symbol: `Workspace` in `src/agents/skills.ts`). This is a reconstruction gap, not a gateway/login failure; do not ship until those original imports have been restored.
- `@ts-nocheck` is still present in mechanically recovered backend integration/db/routes modules. The repository-level typecheck passes because those files are explicitly exempt; restoring their declarations remains a follow-up reconstruction task.

## Pass 5 (Claude Code)

### Imports restored — `tools/fix-imports.mjs`
- Free identifiers are found with the TypeScript checker ("Cannot find name", @ts-nocheck disabled;
  `tools/fix-imports/free-idents.mjs`). Each one is looked up in the original bundle: esbuild keeps top-level
  names unique, so the `// path` section that declares it identifies the owner (acorn index of
  `build/backend.mjs`, `dist/main.js`, `dist/preload.js`; diagnostic: `tools/fix-imports/bundle-defs.mjs`).
  - app module → relative import, export added in the owner (declarations that only survived in another bundle,
    e.g. `appRestartDecision` in `ssh/remote/lifecycle.ts`, are copied from `split/main`);
  - `node_modules/<pkg>` → package import; the public subpath/export name is probed from the installed package's
    `exports` map (e.g. `Hono2`→`hono#Hono`, `streamSSE`→`hono/streaming`, `Agent`→`@mastra/core/agent`,
    `RequestContext`→`@mastra/core/di`, `createOpenAI2`→`@ai-sdk/openai#createOpenAI`); overrides only for
    `external_exports`→`zod#z` and `v4_default`→`uuid#v4`. Renamed bindings are renamed back where safe.
  - esbuild runtime patterns: `Promise.resolve().then(() => (init_x(), x_exports))` → `import("…")`;
    `__toESM(require_x(), 1)` → `import * as x_module`; unused `x_exports` namespace objects removed.
- Result: 142 files updated, 0 unresolved. `apps/backend/src/workbench/known-folders.ts` was merged by hand with the
  Electron-bundle copy (`resolveWindowsKnownFolder`, `queryKnownFolder`).
- Dependency versions taken from the bundle (VERSION constants / paths): drizzle-orm 0.45.1, zod 4.6.2 (zod/v4 core
  version 4.6.2), @ai-sdk/openai 3.0.48, @ai-sdk/anthropic 3.0.142, @ai-sdk/google 3.0.53,
  @anthropic-ai/claude-agent-sdk 0.3.329, @mastra/core 1.87.0, hono 4.13.23, @hono/node-server 2.1.11; electron 37.10.3
  (from the original exe). **Guesses**: uuid 13.0.0 (bundle has `uuid/dist-node`, i.e. ≥13), diff 8.0.2 (`libesm`
  layout, 8.x/9.x), mammoth 1.11.0, fluent-ffmpeg 2.1.3 (no version string in the bundle).
- Build: the backend bundles all pure-JS deps like the original (only better-sqlite3/sharp external) with the same
  createRequire banner; the old banner hacks (`Hono2`, `external_exports`, `__export`) are gone. Desktop update
  feed / Ed25519 keys are esbuild `define`s fed from `FLUXGATE_UPDATE_SOURCES_JSON` / `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON`
  (unset → updater disabled).

### Verified
- `npm run build` ✅, `npm test` ✅ (login → token → me → keys/ensure → platform rows, refresh, 429/401/409, logout),
  `npm run typecheck` ✅ (tsc + `tools/check-imports.mjs` free-identifier scan over all reconstructed modules).
- `npm run smoke:backend` ✅: backend launched with the env `startBackend()` uses (temp data dir, random port, API
  token, secret key, packaged mode): `/api/v1/health` 200, `/api/v1/integration/status` 200 (logged_in=false),
  same without `X-Studio-Token` → 401, `/` serves the prebuilt SPA.
- (Warning: `smoke:electron` shows the app window and swaps the shared better-sqlite3 binary; owner consent only, see README.)
- `npm run smoke:electron -- --seconds 25 --electron-sqlite <electron build of better_sqlite3.node>` ✅: Electron 37
  starts, safeStorage secret generated, backend forked via utilityProcess and healthy, SPA loaded and rendered, all
  frontend API calls 200, no errors in stdout/stderr/startup.log.
  - Electron-ABI better-sqlite3: `cd node_modules/better-sqlite3 && node ../prebuild-install/bin.js --runtime
    electron --target 37.10.3` (back up the Node build first; the smoke script swaps and restores it).
  - npm's install-script policy skipped `electron`'s postinstall and its `extract-zip` silently fails on Node 26:
    the binary was extracted manually with `tar -xf <electron cache zip> -C node_modules/electron/dist` plus
    `path.txt` = `electron.exe`.
- Desktop dev paths now follow the monorepo (backend bundle `apps/backend/build`, templates/helpers in `resources/`,
  remote host `apps/remote-host`); desktop build copies `starting.html` and tray icons into `dist/`.

### Rename — `tools/rebrand.mjs`
- Ordered word-boundary rules over sources, extension, remote host, prebuilt frontend, resources (337 product-name
  strings, 46 identifiers, header `X-Fluxgate-Task-Id`, tool prefix `mcp__fluxgate-browser__`, `__fluxgate*` page
  globals, `FLUXGATE` env-prefix filters, `FluxgateAgent` data dir). `node tools/rebrand.mjs --check` reports 0.
- Fixed along the way: the browser MCP server was already `fluxgate-browser` while the tool prefix said
  `trans-browser`; the prebuilt `fluxgate-stage-host.*.css` was referenced but still named `trans-*`.
- Left verbatim on purpose: `resources/licenses` (third-party attribution), docs describing the original app.

### Still open
- Reconstructed modules keep `// @ts-nocheck`; typecheck guards resolution/free identifiers, not types.
- Packaging (electron-builder, `build/frontend-manifest.json` hash manifest for the integrity check, unpacked
  native modules, claude-agent-sdk native binary) is not set up.
- Gateway: Ivan's server must implement the desktop endpoints (LOGIN-FLOW.md) and send `X-Fluxgate-Task-Id`.

## Pass 6 (Claude Code) — Claude-only

Ivan's decision: Fluxgate Agent offers only Claude. This intentionally diverges from the original app, which provisioned
three desktop key kinds (`studio` for image/video, `studio_claude`, `studio_openai`).

- `utils/provider-lock.ts`: `PLATFORM_CLIENT_KIND = "studio_claude"`; `parsePlatformClientKind` returns it only for
  Anthropic text platform rows (explicit `client_kind` studio_claude or none), else `null`.
- `integration/fluxgate.ts`: `SUPPORTED_CLIENT_KINDS = ["studio_claude"]`; `computeRequiredClientKinds`, `syncPlatformConfigs`
  (Claude entries only, media blocks removed), `ensureClientKey` / `reensurePlatformKeyOn401` / `getStudioKey` (other kinds
  → null, no request), key cache load/save; new `disableRemovedKindPlatformRows()` (startup in `tryRestoreSession` + each
  sync) disables and blanks stale `studio`/`studio_openai` platform rows. Legacy `fluxgate:studio_key` no longer migrated.
- Routing: `services/ai.ts` locked platform providers `text:["anthropic"], image:[], video:[]` and rows must resolve to a
  platform kind; `copilot/platform.ts` channel list = studio_claude rows only; `video-model-catalog.ts` lists no platform
  video models; `generation.ts` media 401 re-ensure removed; `asset-sync.ts` platform asset sync disabled (it used the
  media key and must not receive the Claude key).
- Not changed: the prebuilt SPA still has a usage-log filter/label for `client_kind==="studio"` (display only, no Vue
  source); workbench keys use their own `/desktop/workbench/keys/*` endpoints (no client kinds).
- Tests: mock gateway rejects removed kinds (400); login test seeds stale image/video/openai platform rows + a user row and
  asserts only `studio_claude` is ensured, stale rows disabled with blank keys, user row untouched.

## Pass 7 (Claude Code) — image/video media creation retired

Ivan's decision: the whole image/video creation feature set is removed. Text features, login, the code workbench,
ordinary attachments and every already generated asset stay. Single switch: `apps/backend/src/services/media-retired.ts`.

What ships (checked in `tools/package-win|package-mac`): `apps/frontend/prebuilt` (→ `resources/frontend`),
`apps/desktop/dist` (from `apps/desktop/src`), `apps/backend/build/backend.mjs` (from `apps/backend/src`). All three changed.

- Backend, HTTP: `mediaCreationGate()` (mounted first on `/api/v1`) answers `410 {reason:"MEDIA_CREATION_DISABLED"}` for
  `POST /tasks`, `/tasks/:id/recover`, `/quick/sessions/:id/media`, `/quick/sessions/:id/workflow-run`,
  `/quick/messages/:id/workflow-rerun`, `/director/projects` (new project), `/director/shots/:id/generate`,
  `/covers/episodes/:id/generate`, `/characters|scenes|props/:id/generate-image`, `/characters/batch-generate-images`;
  `POST /quick/sessions` with kind image/video/ecom/outfit → 410. Reading, opening, exporting, deleting, favoriting,
  importing, merging/exporting existing clips and the text "generate-prompt" endpoints stay open.
- Backend, services (defense in depth): `assertMediaCreationEnabled()` in `generateImage`, `generateVideo`, `createTask`,
  `processTask`, `pollTask`, `recoverVideoTask` and the adapter registry (`getImageAdapter`/`getVideoAdapter`);
  `enqueueQuickMediaJobs` fails jobs instead of queueing them, `dispatch` is a no-op; `resumeInterruptedTasks` never
  re-polls, it marks leftover `processing` tasks failed.
- Backend, startup: `retireInterruptedMediaWork` runs before every resume step and marks unfinished image/video work
  failed (`sys_task` error_code `media_creation_disabled`; quick messages incl. e-commerce/outfit workflow messages with
  their queue flags stripped; director takes; image_results; episode_covers). UPDATE only, idempotent, skips missing
  tables/columns. Rows whose sys_task already completed with a local file are left for the existing local reconcile.
- Backend, settings: module visibility only ever returns `chat` and `drama` (`all`, `visible`, `defaults`); old stored
  preferences / server defaults that list media modules fall back to them; existing director projects / media sessions no
  longer re-enable their module. Their history stays listed in the sidebar and openable.
- Frontend (`tools/media-retire/patch-frontend.mjs`, idempotent, `--check` runs in the test suite): every HTML shell loads
  `media-retired.css` (hides media-only entry points by data-testid) and `media-retired.js` (drops stored image/video
  auto-send hand-offs in sessionStorage, rewrites prefills to text, redirects `/dev/media-chat` for deep links and in-app
  navigation, hides remaining media-only buttons by exact label); module-visibility fallbacks are text-only; the
  QuickComposer is locked to text mode; the director shot context menu has no generate/regenerate/continue.
  `/quick/:id` (any kind) and `/director/:id` stay reachable as viewers of existing media.
- Desktop: `workbench/frontend-cache.ts` clears the HTTP cache once when the bundled frontend changes (the app port is
  stable, patched chunks keep their names); the backend now sends `Cache-Control: no-cache` for frontend files.
- Tests: `apps/backend/test/media-retired.test.mjs` (gate table, SQLite retirement, frontend patch check, boot shim in a
  VM, end-to-end upgrade of a synthetic legacy data dir with a provider trap), `apps/desktop/test/frontend-cache.test.mjs`.
  `startup-resilience.test.mjs` now probes app.onError via `PUT /director/projects/1` (the POST is retired).
- Page controls (second round): every control on the drama, episode (assets / storyboard / video / export) and director
  pages that reached a retired endpoint is no longer rendered (`tools/media-retire/page-edits.json`, applied by the same
  patcher; a removed button becomes the comment vnode of a false v-if): material card / editor / episode drawer "generate
  image", batch character/scene/prop images (+ their separator), asset-library generate-all / retry-failed / image-model
  link, video generate / regenerate / batch videos / restore-failed / restore-download / new generation, task-panel restore
  (re-poll), cover-studio generate, the drama "导演台" (new director project) button, the director shot footer (count /
  model tip / generate) and the shot context-menu generate / regenerate / continue items (removed from the item list, so
  no leading or doubled separators remain). Empty-state copy that pointed at removed buttons is reworded. Kept: text
  storyboards and prompts, uploads, diagnostics, existing assets, merges ("拼接所选"), director export, cover compose.
  The static map of handler → retired endpoint was built from the API call sites (characters/scenes/props generate-image,
  batch images, tasks generate/recover, covers generate, director generateShot/createProject).
  `media-retired.test.mjs` parses the patched chunks and fails if any vnode handler is still wired to one of them.
- Desktop: frontend files of the app origin always revalidate (`installFrontendRevalidation`, request
  `Cache-Control: no-cache`, 304 when unchanged). The one-time clear alone missed this case, reproduced in Electron:
  after upgrading, an older version run on the same profile re-caches its files without Cache-Control and the stamp is
  unchanged on the next launch, so the old shell (without the shim) was replayed.
- Not changed / residual: prompt-polish for image/video (`POST /quick/polish`, text LLM) stays; user-configured image/video
  AI service rows are kept but inert; generate-only parameter fields (cover templates/count, video model/resolution
  pickers) still render but start nothing; "去生成" on unbound storyboard references only jumps to the assets tab.
- Third round (checked, kept): on the video page "重新生成" (`yi` → dialog → `_i`) re-runs the text storyboard breaker
  (`POST /agent/storyboard_breaker/chat`, mode rule) and then fills missing video prompts; "批量补齐提示词" (`bi`) is
  `POST /episodes/:id/generate-video-prompts` (mastra text agent, polled via `video-prompts-status`); "N 生成中" (`Lo`)
  only toggles the task-list filter on existing task state; the drama page "继续创作" is the stage-6 tab (switches stage;
  inside, "续写剧情" goes to the plan stage in append mode and "下一集" navigates to the episode). None reaches a
  retired endpoint, so all four stay.
- Cover studio thumbnails (pre-existing, not a regression): completed covers show the spinner forever and the preview
  canvas draws no art because `GET /covers/episodes/:id` returns raw drizzle rows (`artUrl`/`imageUrl`) while the SPA
  reads `art_url`/`image_url` (its fallback branch for a completed row without either is the spinner). Same in the
  original shipped bundle and chunk. Compared in Electron on one data dir written by the pre-retirement code (login vs
  mock gateway → real cover generate task → compose → select): e2a64b0 and 6fbeeef render identically; the files and
  `/static-thumb` thumbnails themselves serve 200. Also upstream: opened from the production-stage menu, the studio
  mounts with `open` already true and its non-immediate `watch(open)` skips the first load (a second open loads).

## Pass 8 (Claude Code) — 0.6.4: update check, mode buttons, top-up, sign-in fixes

Owner findings on Windows r3 (built from d225358 = main e2a64b0 + the pass 7 commits) and QA's r3 baseline.

- Update check (docs/UPDATES.md): r3 was built without FLUXGATE_UPDATE_SOURCES_JSON / _PUBLIC_KEYS_JSON, so the
  updater was off and studio:update-check returned `{status:"idle", disabled:true}`; the account menu showed a bare
  "检查更新失败" (no request was made). 0.6.4 (app version bump) ships without a feed by owner decision: the check says
  the package cannot tell whether a newer version exists and offers "打开官网" (main process opens the fixed
  https://fluxgate.tech/). Builds must declare FLUXGATE_UPDATE_CHANNEL=disabled|enabled; packaging refuses an
  undeclared build and re-checks the staged main.js. Feed path kept and hardened (per-cause messages, `-rN` revision
  order, one spelling per version, tools/update-feed/feed.mjs). Tests: apps/desktop/test/update-*.test.mjs.
- "生图/视频/短剧" mode buttons removed (header/rail switch not rendered, no "new drama"); the sidebar/rail entry is
  "历史作品" only for profiles with past create-mode work (media-retired.js checks dramas / quick sessions / director
  projects), so existing dramas, sessions and assets stay reachable.
- Top-up: every entry (account menu 充值 / 查看所有套餐, account page, billing 充值（联系开发者微信） / 购买, insufficient-balance
  dialog, workbench recharge action) shows the dismissible "请联系开发者 微信：wyh17808353591" (contact-developer.js).
  Root cause of "no reaction": the SPA's site constant was https://fluxgate.com (rebrand slip), rejected by the
  open-external allowlist. The site is now https://fluxgate.tech everywhere, "Sign up" opens /sign-up, and
  patch-frontend --check refuses fluxgate.com in the SPA.
- Sign-in: Settings > 账户 "退出登录" uses the account-menu sign-out (was only a workbench-key revoke); error-card
  "登录/重新登录" start the sign-in; "取消登录" closes the sign-in window; sign-out also blanks the local platform-key copy
  (the key is never revoked/rotated by the client); --fluxgate-handoff counts only before "--".
- Next-prompt suggestions off by default (each one is a separately billed model request); r3 rows: none -> off,
  explicit true/false kept; with suggestions on, a stop ends the engine so no suggestion request follows.
- Fixes: cover thumbnails (art_url/image_url aliases), greeting by local time.
- Frontend edits live in tools/media-retire/*-edits.json; every patched file is pinned (patched-hashes.json).

## Pass 9 (Claude Code) — QA 0.6.4 phase-1 defects (D-1 … D-12) and the f783566 retest (F1 … F4)

Frontend changes are all in `tools/media-retire/qa064-edits.json` (plus in-place updates of entries in
`suggestion-edits.json`, `auth-edits.json`, `shell-edits.json`) and `apps/frontend/prebuilt/contact-developer.js`,
pinned in `patched-hashes.json`; `patch-frontend.mjs --check` passes. Backend: `services/media-retired.ts`
(POST /dramas 410), `workbench/service.ts` (suggestion condition and running sessions),
`integration/fluxgate.ts` + `routes/integration.ts` (restore retries), `workbench/keyproxy/proxy.ts`
(entry-rejection classifier).

| Item | Fix |
|---|---|
| D-1 | 历史作品 "+" / new menu / create dialogs create no director, drama or media project; backend refuses POST /dramas |
| D-2 | top-up dialog: the rest of the key press that opened / closed it is swallowed; Enter / Space keep it open |
| D-3 | the dialog overlay takes pointer events even when Settings set `pointer-events:none` on `<body>` |
| D-4 | in-app sign-in keeps the 正在登录 dialog open with its error |
| D-5 | error card 登录 / 重新登录 start the sign-in also when signed in |
| D-6 | after sign-out: draft in 无文件夹, send shows 需要登录; an open session of the previous user goes home |
| D-7 | 输入建议 toggle and explanation in Settings > 默认值与权限 (embedded); Code tab copy aligned |
| D-8 | engine asked for suggestions only when the window shows them (suggestions on and summaries off) |
| D-9 | a changed suggestion setting ends engines started with the other value (idle now, busy after the turn) |
| D-11 | 打开官网 shows the address to copy; an error when opening failed |
| D-12 | 关于更新 copy for a build without in-app updates |
| F1 | composer draft / last folder per backend account; in-memory swap; claim / adopt rules (docs/LOGIN-RECOVERY.md) |
| F2 | workbench client accepts `pending:` account ids; offline empty list explains itself |
| F3 | restore retries 5 s / 15 s / 30 s / 60 s with jitter; immediate retry on online / focus / retry, coalesced |
| F4 | key replaced only on the gateway's entry-rejection envelope; other 401s pass on as 502 without retry |
| O1 | no leftover AUTH_REQUIRED composer error after sign-in |

Hidden UI harness: `tools/smoke/ui` (README there). `node tools/smoke/ui/all.mjs --work <dir> --electron-sqlite <file>`
runs every scenario with fresh synthetic profiles on a loopback mock; windows hidden, native dialogs and
openExternal intercepted, Chromium's own networking off, any non-loopback target fails a run.

## Pass 10 (Claude Code) — sub2api with a personal API key

The retired gateway and its desktop protocol are gone; there is no compatibility layer. Contract: docs/LOGIN-FLOW.md,
`contracts/gateway-api.json`. Passes 5 to 9 describe parts that no longer exist.

- Backend `integration/`: `gateway-client.ts` (requests, entry errors), `personal-key.ts` (encrypted key, local accounts),
  `platform-models.ts` (rows from `/v1/models`), `usage.ts` (`/v1/usage` to what the UI shows), `fluxgate.ts` (facade). All
  typed. `workbench/credentials/fluxgate-channel.ts` gives the engines the same key through the local key proxy.
- Removed: login window, PKCE, loopback callback, refresh / revoke, restore retries, handoff argument, `keys/ensure`, workbench
  keys, catalog sync, fallback billing, request list, `new_api_error` detection, CNY amounts.
- Frontend: `personal-key.js` and `tools/media-retire/personal-key-edits.mjs` (applied before the other edit lists). Voice input
  is hidden; the backend route is still there, the gateway has no transcription endpoint.
- Left in place although unused with this gateway: `services/asset-sync.ts` and the platform video task code, because they are
  interwoven with showing media made earlier (Pass 7).
- `generated-module-table.json` and `tools/reconstruct` document the original conversion and still name removed modules.
- Request logging redacts a field named `key` too: the connect request would have put the key into the log.

## Pass 11 (Claude Code) — errors inside a stream, test harness, no tool downloads

- `integration/stream-errors.ts`: errors after HTTP 200 (docs/LOGIN-FLOW.md). Tests: `stream-errors.test.mjs` with the mock
  gateway's `stream-…` modes, whose frames are the ones QA captured.
- `workbench/keyproxy/mask.ts`: the key proxy masks the key in streams and in compressed error bodies.
- Settings > 通用 > Git 工具: "重新检测" instead of "下载 Git" (`tools/media-retire/git-tool-edits.json`). `patch-frontend.mjs --check`
  (part of `npm test`) fails when a page can call the tool downloads of the desktop bridge again. The bridge still has them.
- Test builds refuse the data directory of an installed Fluxgate however its path is written (`apps/desktop/src/qa-build.ts`);
  packaged runs need the owner's approval (`tools/smoke/ui/packaged/approval.mjs`).

## Pass 12 (Claude Code) — every model request goes through the built-in Claude Code

Owner decision: the gateway serves Claude Code only, and nothing in the app may pose as it.

- Quick text chat, the drama assistant, the script AI tasks (planning, rewriting, review, extraction, storyboard advice, prompts,
  polish) and the model-assisted status judge are gone from the UI, without a notice. Their code partly remains, unreachable.
- `services/engine-only.ts`: 410 `DIRECT_MODEL_DISABLED` for the routes that would start such a request, and a last check in each
  old sender before the network. Test: `engine-only.test.mjs`; screens: UI scenario `r1`.
- Old dramas, director projects and image/video sessions still open, can be edited by hand and exported. Text chats are kept in the
  database but not listed. Script tasks that were cut off are closed at the start.
- The changes are in `apps/frontend/src` only; the pinned `prebuilt` copy still has the old controls.

## Pass 13 (Claude Code) — no first-run tour, one menu for model and effort

- The five-step tour and its entries in the help menus are removed. The settings key `onboarding.workbenchTourSeen` stays in the
  contract; nothing reads it. UI scenario `t1`.
- `shared/WorkbenchModelPicker.vue`: one button for model and effort. The menu lists the newest model of each Claude family
  (`shared/lib/modelMenu.js`); older ones are under "更多模型". Several providers or channels keep the nested lists. UI scenario `mm`.
- The usage ring is a bar; the popover shows the balance first.
- "联系支持" always lists the developer's WeChat (`shared/SupportDialog.vue`); the site's `contact_info` follows when it differs.
- Settings: pixel drawings in the list (`PixelSettingIcon.vue`) and the pet with a line per page (`SettingsPetBanner.vue`). UI scenario `st`.
- The pet (`workbench/composer-pet.png`) is the first drawing, unchanged; the sheet repeats its ten moods for each accessory (Santa hat,
  straw hat, beret, witch hat, cat ears, headphones), 60 x 90 a frame. `ComposerPet.vue` puts one on now and then; Settings names its own
  (`styles/pixel-pet.css`). She is never shown twice at once.
- The new chat page picks snow, sun (`workbench/SunShine.vue`) or neither; the pet may wear the Santa or the straw hat with it. UI scenario `we`.
- "跳过权限确认" can be chosen in a session that was open before the setting was turned on: its engine is restarted
  (`restartForBypass` in `workbench/service.ts`); it used to be refused with "暂不支持". UI scenarios `bp`, `bp-busy`.
- The account menu uses the pixel drawings too (`PixelSettingIcon.vue`), and the top-up window (`public/contact-developer.js`) looks like the support dialog.
- Every text up to 24 px is one pixel larger; the sidebar is 340 px wide (260 to 480) and widths saved before gain 40 px.
- Dark colours are warm (charcoal, cream, the orange of the pet as `--wb-primary`): the token blocks of `styles/global.css`, and the
  window colour `#171412` in `window-theme.ts`, `starting.html`, `launch-recovery.ts` and `index.html`.
- Interface changes are in `apps/frontend/src` only, like Pass 12.

## Pass 14 (Claude Code) — finished files open, PDF preview works, thinking animation

- Links to local files in a reply open (`workbench/lib/fileLinks.js`): PDF, image, video and web page in the preview; Office and archive
  files are shown in their folder. Network shares are refused. Test: `file-links.test.mjs`; UI scenario `fl`.
- "输出内容" also lists files that a script made: those a finished turn names and that exist on disk.
- A chat without a folder previews from its own folder (`ownFolder`).
- PDF preview never worked in the shipped app: the bridge lookup returned nothing, and pdf.js's worker was missing. It is in
  `public/pdfjs` (pdfjs-dist 6.5.438, Apache-2.0, the legacy build: Electron 37 lacks `Uint8Array.toHex`), same version as `vendor/pdfjs.js`;
  update both together. Each draw has its own canvas and only the last one is shown; the page follows the width of the pane.
- `ThinkingSpark.vue`: pixel spark, a changing word and the time, instead of the spinner. Still with reduced motion. UI scenario `ts`.
- Interface changes are in `apps/frontend/src` and `public` only.

## Transcript: find, colours, formulas, images, edits
- Find in the open conversation: Ctrl+F (`WorkbenchFindBar.vue`, `lib/findInTranscript.js`) searches the model, not the page, and marks with the
  CSS Custom Highlight API. UI scenario `fi` (200 messages made by `tools/smoke/ui/seed-conversation.mjs`).
- `lib/highlight.js` colours the languages for which no lezer parser is bundled. `classHighlighter` was not exported by `vendor/lezer-common.js`,
  so TypeScript, JSON, Python … had no colours in the source interface; fixed.
- `lib/math.js` turns TeX into MathML; what it does not know is shown as it was written. No library, no fonts.
- `tool.result` may carry `diff` (the engine's `structuredPatch`) and `images` (ids in the attachment store; the bytes never enter the event log).
- Mermaid diagrams are not drawn: the package is not installed.
- Tests: `transcript-text.test.mjs`, `tool-result.test.mjs`; UI scenarios `tx`, `dp` (diff pane), `fi`.

## Panels like the Claude desktop app (Claude Code)

- Browser pane: files of the project open from a read-only server on 127.0.0.1 (`preview-servers/project-files.ts`); a website is allowed
  once, for the session (24 h) or always; each click and each text on a website is asked for in every permission mode. The pane was never
  drawn before (closed dialogs leave an empty frame over the window) and now opens when Claude opens a page. A page behind another view
  has the size of a window, so that clicks land. UI scenarios `ps`, `ph`; test `browser-approvals.test.mjs`.
- Pull requests: one that `gh pr create` opens in the chat is managed; all are followed after a restart, without opening the session;
  "就绪后合并" can be turned off; the setting for auto archive holds for all. Repairs never push. The Auto-fix switch is the
  user's own allowance for file edits of a repair, also in a "Don't ask" session; repairs get no commands in any mode. UI scenario `pn` (fake gh:
  `tools/smoke/ui/fake-gh.mjs`), test `pull-requests.test.mjs`.
- Details list the changes with their branch; the plan has a panel where selected text gets a comment, sent as "keep planning"; the open
  panels of a session come back after a restart (`workbench/lib/paneLayoutStore.js`), without starting a terminal. UI scenario `pn`.
- One top row for the whole window: with panels open their tabs stand in it, and every web page is a tab of its own there. The panels
  (`.wb-pane.is-top` in `WorkbenchSessionLayout.vue`) are placed over the title bar and stay where they are in the document;
  `workbench/lib/topRow.js` tells the title bar how much they take, `shared/lib/windowButtons.js` how wide the buttons of the window are.
  Where that row is not free (drawer, two sessions side by side, a banner, columns too narrow, macOS) the tabs have a row of their own.
  "+" opens panels, pages and terminals; with no panel open the button "面板" does (`PanelsOpenButton.vue`). A panel offers its pages with
  `workbench/lib/paneTabs.js`. Everything in the row must be `no-drag`, else Windows swallows the clicks: `pw` computes it.
  `workbench/lib/tabFit.js` shares the row out: shorter page names first, then panels as icons, then whole tabs left out, which the list of
  all tabs has. The search opens panels through `workbench/lib/panelOpener.js`. UI scenario `tr`.
- Room for the panels: `workbench/lib/paneRoom.js` (by default two thirds of the space beside the sidebar while the conversation keeps
  420 px, at least 560 px, no largest width; widths dragged before that rule are not taken over; the details make way and stand beside the panels only when asked for; panels lie in a
  drawer below 920 px beside the sidebar). Pixel drawings: `workbench/lib/paneArt.js`. The page widths above a page (`setSize`) use Electron's own
  device emulation, not the debugger, so that Claude's page tools stay free to attach. While panels are open,
  the notice that stays until it is closed is a line above the message box (`workbench/lib/toastPlace.js`), so it covers no button. UI scenario `pw`.

## Sessions and schedules as in the official app (Claude Code)

- Titles: `workbench/auto-title.ts` asks a small model once, after the first finished turn or an accepted plan; a name given by hand
  stays. Setting `sessionTitles.enabled`. A click on the title in the header renames.
- A new session works in the project folder; a worktree is a choice (`worktree.enabledByDefault` is false).
- Closing the app marks running turns (`QUIT_MARK` in `workbench/service.ts`); they go on when the session is opened again. After a crash
  nothing starts by itself.
- `/resume`, the button beside "New session" and the search palette list the terminal's sessions (`cli-import/scanner.ts`);
  `session.resume_cli` copies one with its messages (`cli-import/history.ts`). The terminal's files are only read.
- The search palette also searches in what was said (`GET /sessions/search`), archived sessions included.
- Schedules: a form with pickers, manual tasks, a description, one catch-up for the latest missed time of the last seven days, reasons in
  the history. The model has its own tools (`scheduler/mcp.ts`): only listing is allowed without a question.
- Tests: `sessions-parity.test.mjs`, `turn-notices.test.mjs`; UI scenarios `se`, `sc`, `rq`.

## Start-up time and memory (Claude Code)

Measured in the hidden harness on one Windows 11 PC, medians, milliseconds after the main process started
(`tools/smoke/ui/measure-startup.mjs`; the times come from `logs/startup.log`):

| | before | after |
| --- | --- | --- |
| backend process started | 1413 | 859 |
| backend answers | 2706 | 1679 |
| page loaded | 3124 | 1879 |
| memory of the backend | about 201 MB | about 133 MB |
| backend bundle | 24.6 MB | 8.9 MB |

- `agents/framework.ts` replaces `@mastra/core`, which only the retired agents used; the start page has no minimum time any more.
- Each used session has an engine process of about 300 MB. `workbench/idle-engines.ts` ends one that has had nothing to do for 15 minutes
  (60 with MCP servers of its own) unless the session is on screen, works, waits or has a goal or a background task. Ten used sessions:
  10 engines with 3470 MB, afterwards 1 with 318 MB; the next message resumes the conversation and reaches the gateway in about 1.4 s.
  `FLUXGATE_WORKBENCH_IDLE_ENGINE_MS` (at least 10 s) changes the waiting time for tests.
- Not changed: the installed size, of which the engine (claude.exe) is about half.
- Tests: `agent-framework.test.mjs`, `idle-engines.test.mjs`; UI scenario `ie`.

## Limits of a session (Claude Code)

- The card of a read outside the project offers "本会话允许此文件夹" (`approvals/folder-grant.ts`): the folder joins the session, as "Add folder"
  does. Not offered for the home folder and above, hidden, system and protected folders, network paths, ask rules, automation and remote
  sessions. A refused write outside shows a notice with "Add folder"; writes there are never allowed from a card.
- `GET /workbench/info` has `runnerModes`: WSL and SSH sessions show only the permission modes they take. Auto and bypass stay off there.
- The command check's reasons are texts of the interface (`workbench/lib/guardReasons.js`); a new reason in the backend needs one there.
- `memory_recall` of the engine is a notice with the memories (`MemoryRecall.vue`); the file is read through the project memory route.
- The preview tools tell the model the value of auto-verify now, so that the switch counts in a running session.
- The first close to the tray is explained once by a system notification (`userData/tray-hint-shown`).
- Search, the lead overview and the session tools read `visibleHistory()`; `tool.denied` belongs to the conversation too.
- Tests: `folder-grant`, `lead-history`, `sessions-parity`, `engine-messages`, `browser-approvals` (backend), `tray-hint` (desktop); UI scenario `lm`.

## MCP as in the official app (Claude Code)

- Sign-in: `extensions/mcp/oauth.ts` (discovery, registration or a typed client id, PKCE, state, callback on 127.0.0.1) and `auth.ts`
  (tokens sealed in `workbench_mcp_oauth`, renewal). The engine gets a ready Authorization header through `setMcpServers`.
- A running local session: `runners/live-mcp.ts` reports status (`mcp.status`), reconnects, switches a server off and on, and takes
  changed settings without a restart. `setMcpServers` always gets the full set, the app's own servers included. SSH and WSL sessions
  still offer a restart. The engine remembers a switched-off server per folder.
- A server's question (elicitation): permission kind `elicitation`, `runners/elicitation.ts`, `WorkbenchElicitationCard.vue`.
- `@server:uri` is read by the manager (`readMentions`) and sent along with the message; prompts are commands `mcp__server__prompt`.
- Tool rules in the settings are ordinary permission rules `mcp__server__tool`.
- `.mcp.json`: `WorkbenchProjectMcpCard.vue` asks per server, in the session and on the new-session page of a known project.
- Tests: `mcp-live.test.mjs` with the servers in `tools/mock-mcp`; UI scenarios `mc`, `mo`.

## Plugin marketplaces and updates (Claude Code)

- `extensions/plugins/marketplace.ts`: a marketplace is a Git repository (`owner/repo[@ref]`, https or ssh address) or a folder with
  `.claude-plugin/marketplace.json`. It is fetched only on a click (add, refresh, view, check for an update): `git-source.ts`, one commit, no
  hooks, submodules or links. Entries that leave the repository, contain links or need npm/pip are refused. The names of the official
  marketplaces are accepted only from github.com/anthropics; the official one is suggested, not added.
- Installing needs the hash of the content that was previewed. Hooks stay off and MCP servers are adopted one by one, as before.
- An update shows the difference; a hook stays on only when its command is unchanged. Idle conversations load the change with `reloadPlugins()`;
  busy ones after their turn; other enabled hooks need a new engine, which starts with the next message.
- `custom-paths.ts`: `commands`, `agents` (replace the default folder) and `skills` (add to it). Language servers, output styles, user options
  and dependencies of plugins are not supported.
- Interface: "+" > Plugins > Add plugins, and Settings > Plugins. Tests: `plugin-marketplaces.test.mjs` (Git on 127.0.0.1); UI scenario `pl`.

## Skills, sub-agents, hooks and instruction files (Claude Code)

- Settings > Plugins > Skills / Agents: write one's own (`extensions/skills/library.ts`, routes `/library/*`). Personal ones are in
  `workbench/skills/<account>/library` and reach the engine like an import; project ones are files in `.claude/` and wait for the trust of the folder.
- Visibility of a skill is the setting `skills.overrides` = the engine's `skillOverrides`. It applies in running engines
  (`refreshSkills`: `applyFlagSettings` + `reloadSkills`). Skills of plugins and of an import limited to projects have no switch: the engine ignores
  the setting for them. A list of skills that a conversation has already sent stays in its history; the skill itself is refused.
- A new sub-agent needs a new engine: idle ones end and the next message resumes the conversation. Sub-agents work with workflows off
  (`DYNAMIC_WORKFLOW_TOOLS` is `Workflow` only).
- Hooks without a time limit get 600 s as in Claude Code. Hooks of an import or plugin that cannot run are listed with the reason; an import made
  before this change has no such list until it is updated.
- `engine.ready.memoryFiles` is in the details (Environment) and under `/memory`. The engine sometimes reads its instruction files before it knows our
  InstructionsLoaded hook and never reports them; the files that it is known to load are listed then. It reads them once: after a save in the
  files panel an idle engine ends (`needsRestartFor`), unless background work runs in it.
- Tests: `library.test.mjs`; UI scenario `sk`.

## Browser tools, web search, computer use and the extension (Claude Code)

- Built-in browser: Claude also has scroll, keys, page sizes (mobile / dark), wait, requests, hover, drag, tabs and scripts
  (`preview-servers/page-*.ts`, desktop `browser-emulation.ts`, `preview-network.ts`). On a website each of the acting ones is asked
  for; a script is shown in full and is never run on a page with purchase, sign-up or captcha controls. Requests come without
  headers, cookies and bodies sent. A picture of a page is taken at its full size, also of one that stands still in a window nobody sees
  (`capture` in `preview-automation.ts`). Test `browser-page-tools.test.mjs`, UI scenario `bt`.
- WebSearch runs on the gateway. When it refuses, is down (third 5xx in a row) or answers without having searched, `keyproxy/web-search.ts`
  ends the search with one clear message and the user sees a notice; without it the engine retried for minutes or passed an empty
  answer off as a search. The mock's mode `search` = ok | ignored | error-frame | <status>. Test `web-search-gateway.test.mjs`, UI `ws`.
- Computer use has `zoom` and `open_application` (`computer-use/app-tools.ts`). An app is opened only from the Start menu's own list,
  without arguments, after the usual access prompt for the program behind the name, by the desktop's shell. The hidden UI runs always
  use the fake desktop. Tests `computer-use-tools.test.mjs`, UI `ca`. After a change of the helper script update `HELPER_SHA256`.
- Chrome extension: a site that comes up again offers "for this session" (24 h, opening pages only; `chrome/session-sites.ts`). Clicks
  and entries keep asking. Test `extension-sites.test.mjs`, UI `cx` (`scenarios/fake-extension.cjs` stands in for the extension).

### Cards of the websites Claude opened

- When a website was opened by its address, `preview-servers/page-cards.ts` publishes the durable host event `page.opened`
  `{ toolUseId, url, title, image }` after the tool has answered. Local pages keep the dev-server card. The event is part of
  the conversation (a rewind or /clear hides it), but not of what the engine, the export or a carried conversation gets.
- The picture is the top of the visible page (865 : 315, WebP, at most 120 KB). It needs the site gate's leave to read the
  page, checked before and after it is taken. There is none when the page has a field for a password, a code
  by SMS or a card, a sign-in or payment frame, or the address of a sign-in or checkout page (`pageIsSensitive`), when the page changed, or when it takes too long, as for a
  tab that was never on the screen (a side session beside its lead). The
  next preview tool waits for it at most 1.2 s, so that it shows the page as it was opened.
- Pictures are in the attachment store with `purpose: "page"`: they cannot be sent as an attachment and are deleted with the
  session or its project. A fork has the cards too, with the pictures of the session it came from until that one is deleted.
- `WebPageCard.vue` stands above the group of tool calls it belongs to; a page opened again before the user writes again
  has one card. `pageCards.js` also finds the tab that shows the page: the address counts with its "?" part (without tracking
  parameters) and with "#/…". A side session beside its lead shows the cards; Open works there like a link.
- The prompt entry `show-web-sources` is added when an engine starts with the browser tools (`withPreviewAllowRules`), not to
  the stored prompt of the session. The panel now comes up while the page loads.
- The folded line of tool calls names the first three kinds and counts the rest.
- Test `page-cards.test.mjs`, UI scenario `wc`.

## Tasks, background, panel groups (Claude Code)

- Tasks panel (`panels/tasks/TasksPane.vue`, state in `workbench/lib/backgroundTasks.js`): the output of the open task is read again every
  two seconds while it runs and the panel is seen; a subagent shows its formatted conversation. Opened from the details and the panel menu.
- `task.background` moves one running command or subagent to the background by its tool id (`LocalClaudeSession.backgroundTool`). The engine
  accepts a command only some seconds after its start, so the call is repeated for up to 8 s. The button appears after 4 s
  (`RunInBackgroundButton.vue`), only for sessions on this computer; Ctrl+B stays with the sidebar.
- `session.set_ultracode`: kept on the session, sent as a start setting and with every change of effort (an effort sent alone turns it
  off). Offered for models with the level xhigh, on this computer, while dynamic workflows are on; also before the first message.
- Panels stand in one or two groups (`workbench/lib/paneGroups.js`): a tab is dragged to the lower half with pointer events or moved with
  Alt+Up/Down. The panel bodies keep their place in the document and are arranged with flex `order`, so that nothing in them starts again.
- Pull request card: folded list of the checks (`PrChecks.vue`), the failed ones first.
- `keepAwake.schedules` (off by default, machine): an active schedule of the account in use keeps the computer awake, independent of
  `keepAwake.enabled`. The switch is in the settings and in the schedule dialog.
- Tests: `background-tasks.test.mjs`; UI scenarios `tp` (needs Git Bash), `sp` (fake gh).

## Conversation: summaries, /loop, subagent sessions, thinking, model switch (Claude Code)

- Summarize from a message on or up to it (`workbench/summarize.ts`): choices of the rewind dialog; undo brings the whole conversation back.
  Test `conversation-rewind.test.mjs`, UI scenarios `sz`, `rw`. Claude's task list (`<config>/tasks/<engine session>`) goes along to the new
  engine session (`workbench/engine-tasks.ts`); a fork right after a summary has the summary, without its undo. Test `conversation-carry.test.mjs`.
- `/loop` (`workbench/loop.ts`): repeats a prompt in the open session, with an interval (at least a minute) or at Claude's own pace (tool
  `set_loop_pace`). It ends with stop, an error, the archive, the sign-out and the app; nothing of it is kept on disk. The engine's own
  scheduler stays off. Test `conversation-loop.test.mjs`, UI scenario `lp`.
- A subagent for a whole session: `workbench_sessions.agent`, sent as the SDK option `agent`, only on this computer. The permission mode stays
  the session's. The engine goes on without a missing subagent and says nothing, so the app says it. These sessions
  run with `systemPrompt.snapshot: false`: the engine would otherwise replay the first system prompt, with the text of a subagent that was
  since changed or removed. A subagent whose tool list lacks `set_loop_pace` needs an interval for `/loop`. Test `session-agent.test.mjs`, UI `ag`.
- Thinking off or with a budget (`models/engine-thinking.ts`): a list read from engine 2.1.337, only for models that really follow
  `MAX_THINKING_TOKENS`. Check it when the engine is updated: `session-thinking.test.mjs` compares it with the requests.
  The interface no longer offers the choice (owner decision, as in the official app); only the effort in the model menu stays.
- `models.askBeforeSwitch` (off by default, account): the engine's dialog `refusal_fallback_prompt` as a card (`runners/model-switch.ts`, kind
  `elicitation`, mode `model_switch`). Off, the engine switches by itself as before.
  A side question cannot ask: it stays with the model and says so. The engine's compaction switches without its dialog, so the rewind summary
  runs with `CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK`; `/compact` and the automatic compaction of the session itself still switch silently. The session then names the model that answers and goes on
  with it, also when the gateway's list does not have it (`engineChoseModel`); a model the policy forbids is refused at the next start. Test `model-switch.test.mjs`, UI scenario `ms`.

## Shell: shortcut, company network, /context after a restart (Claude Code)

- `desktop.globalShortcut` (machine, null = off): registered by the main process (`workbench/global-shortcut.ts`), at least two modifier keys, given
  back on change, off and quit. The rule for a combination stands in three places that a test compares (`global-shortcut.test.mjs`).
  Pressed, main shows the window and the page (`shared/lib/globalShortcut.js`) opens a new session; an open question is left alone.
  The hidden harness replaces Electron's `globalShortcut` completely (`ui.shortcuts`).
- Company certificates (`workbench/company-network.ts`, routes `/workbench/company-network`): rows `network.companyCa` and
  `network.clientCertificate` of the machine settings, outside the settings contract, so no import or `settings.set` writes them. They are
  read at every start before the first request. The authority is copied as PEM to `<data>/workbench/network/company-ca.pem` for the engine
  (`NODE_EXTRA_CA_CERTS`), npm installs of MCP servers and the downloads of the main process (`own-authorities.ts`). The client certificate
  is shown by our own requests and by the engine (`CLAUDE_CODE_CLIENT_CERT`/`_KEY`). The password of a key is kept encrypted and never given to
  the engine: Claude Code passes `CLAUDE_CODE_CLIENT_KEY_PASSPHRASE` on to every command it runs. The embedded browser uses the Windows store.
- `context.request` has `start`: a typed /context starts an engine that has ended, without a model request and quietly when it cannot; the
  popover of the ring still shows the last report. A report that is not fresh says so.
- Spell check stays off: Electron on Windows downloads dictionaries from Google when Windows has no speller for the language.
- A first connection that fails because of a certificate: `/integration/reachability` answers `certificate`, and the start screen leads to
  these settings. UI scenario `tc`.
- Tests: `company-network.test.mjs`, `engine-restart.test.mjs`, `global-shortcut.test.mjs`, `updater-state.test.mjs`; UI scenario `ds`.

## End of the conversation, many terminals, long diffs (Claude Code)

- Never write `X:has(...) Y` with X = `body`, `.sh-shell` or another ancestor of the whole page: the browser then styles every element below X
  anew whenever one is added anywhere (1.2 s with a diff of 5000 lines open, 25 ms without). Set a class instead, as `has-page-pet` and
  `is-drawer-open` do. UI scenario `dp` measures it.
- The conversation follows its end until the user leaves it with the wheel, a key, the scrollbar or a selection. A change of `scrollTop` alone
  says nothing: the browser moves the text itself when rows are left out from the 80th on. UI scenario `ec`.
- A terminal keeps its text from the start and is drawn when its tab is first seen. `vendor/xterm.js` has two changes against the original, both
  marked there: no selection is drawn out of sight, and the scroll area is measured when a terminal that has text is drawn. UI scenario `mt`.
- The diff pane shows the text first; colours are worked out in pieces and set only near the view.
- `workbench/lib/pageTools.ts` names the app's own browser tools; `page-tool-names.test.mjs` fails for a new tool without a name.
- The hidden UI harness draws about one frame a second. Scrolling and size changes are seen after `capturePage()`; for a terminal the wheel event
  needs `wheelTicksY`.

## Pass 14: signing in through the website, the context panel (0.9.0)

- **Sign-in.** The first screen of `personal-key.js` opens `/connect.html` of the site in the browser; the page hands over the
  key of the account, encrypted for this one attempt. Protocol and tests: docs/LOGIN-FLOW.md, `web-login.test.mjs`, scenario `wl`.
- **No units that measure a glyph** (`ch`, `ex`, ...) in the interface: once one was used, Chromium styles the whole page anew for
  every change, and a long diff became slow (scenario `dp`). `apps/desktop/test/style-units.test.mjs` guards it.
- **Context panel.** `contextReportEvent` passes on the kind and id of each row, what the rows hold (MCP tools by server) and
  from how many tokens the engine compacts. The engine's `rawMaxTokens` is the limit in force, not the model's: that one comes from
  the totals of a turn (`modelUsage`), which in turn do not know the threshold; the reducer keeps both apart. The threshold is `autoCompactWindow` / `autoCompactEnabled`
  of the advanced settings (`/settings-behaviors/auto-compact`), for all sessions of the account: an idle engine starts again
  with it at once, a busy one after its turn, one with work in the
  background once that has ended (changing it in a running engine was tried: `applyFlagSettings` accepts it without effect). WSL gets
  it too; SSH hosts do not, so the menu is not shown there. The account's balance is one line below. Scenario `cx` drives a conversation over
  the threshold and checks that the engine compacts by itself, and that it does not with "off".
- Not known: which sizes the official menu offers; ours are 100k to 1M, up to what the model can hold.

## Parity: what still differs (Claude Code)

Owner decisions:
- Bypass asks as little as the official app (owner decision 2026-12-25): dangerous commands, writes outside the folder and actions on external
  websites run. The user's own ask/deny rules, the refusal of catastrophic commands, paying / signing up / CAPTCHAs and the first use of an app
  stay. An agent whose file gives itself bypass does not get this; the session must be in that mode.
  `workbench/delete-targets.ts` follows a command (cd, variables, wildcards, pipes, loops, nested shells, .NET) to what it deletes: a drive root,
  the home folder, a system folder or everything directly inside one is refused in every mode; a recursive delete whose target the text does not
  tell still asks in bypass. Disk tools are judged there as well, behind `sudo -n`, `wsl`, loops and Start-Process. On macOS and Linux a mounted
  drive (/Volumes/x, /mnt/x, /media/user/x) counts as a drive; below the second level of /var, /usr and /Library only a card or nothing follows.
  It is a safety net: script files and most other programs are not seen, only rimraf and Python / Node code written in the command itself
  (`delete-code.ts`; variables, loops, the home folder). `delete-filters.ts` tells whether a filter (find, grep, Where-Object) still lets the
  protected folder through. The forms are listed in `delete-forms.test.mjs`; add new ones there.
  A click is judged by the control around the element (`clickable` in the page probe), a drag like a click. A button counts when its label asks
  for paying or an account (`asksFor` in browser/sensitive.ts), any other element, a link too, only when its whole label starts that (`startsWhat`);
  ids and class names count only for a button without a label. Enter in a field is judged by the button of its form or beside it. In a frame, also
  one of another site, the app asks the page in there what is hit (`Page.evaluateInFrames`, direct frames only); if none answers the address of the
  frame decides. A page script is held back only when it can act. Addresses of the home network (10.x, 172.16-31.x, 192.168.x) and `.test` names count
  as the user's own shop: his pay buttons can be tried there, everything else is asked as on a website. Labels in other languages than English and
  Chinese are not read. Frames of other sites are missing in the debugger's tree; the app adds
  their addresses (`otherFrames`). A visible CAPTCHA keeps clicks, drags and scripts of its page for the user, not typing; unseen ones do not.
  The engine never takes back its refusal of outside writes while it runs, so with "allow bypass" on it starts without it and the guard asks
  in the other modes, also in the folder for temporary files; the session's own memory and scratchpad go
  through, and plans in plan mode.
- Auto still asks before recursive deletes, `git reset --hard`, force push and the like, and for each click and text on an external website.
  Kept on purpose.
- Auto mode: each check is an extra billed request, and it was never tried against the real gateway. The same holds for web search.
- Auto and Bypass are not offered in WSL and SSH sessions.
- Hooks that call an MCP tool do not run: the engine calls the tool past every rule and card. WorktreeCreate/WorktreeRemove do not run either.
- Repairs of pull requests commit but never push; comments by GitHub Apps are ignored.
- No code signature, no ARM64 build, no update feed.
- Agent SDK 0.3.337; newer versions need a download and new integrity pins. Mermaid diagrams need the package `mermaid`.
- A project settings file with `env`, a helper command or an unknown key switches off that project's skills, commands and agents.

Not built or not possible here:
- The document beside the conversation is Markdown, not Word: marks show while the cursor is inside a formatted span. Its text can arrive in bursts:
  the engine's switch for fine-grained tool streaming is off, because no real gateway was asked yet whether it takes `eager_input_streaming`.
- Rewind and summaries in WSL and SSH sessions, a fork over SSH (no such machine to test with). SSH and WSL were tested with stand-ins only.
- The command sandbox for macOS and WSL. Spell check (needs dictionary downloads). A status line script. A preview of Office files.
- Attachments such as xlsx, pptx and zip are refused with a reason. A client certificate with a password is not used by Claude's own web fetching.
- `/compact` and the automatic compaction can still switch the model without the card of "Ask before switching models".
