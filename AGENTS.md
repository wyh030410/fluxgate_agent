# fluxgate_agent — reconstruction plan (read first, every pass)

Owner: Ivan (wyh030410). This project is the rebuilt source of Ivan's own desktop app "Trans Agent" v0.6.2,
whose original source was lost. We reconstruct readable, buildable TypeScript source from the shipped bundles,
renamed to **fluxgate_agent** everywhere.

## Inputs (read-only, outside this repo)
- `F:\trans\_trans_extract\app\` — extracted app.asar: `dist/main.js` (Electron main, esbuild CJS), `dist/preload.js`,
  `dist/starting.html`, tray icons, `build/backend.mjs` (backend, esbuild ESM, ~16 MB incl. deps),
  `build/frontend-manifest.json`, `build/runtime-manifest.json`, `package.json`.
- `F:\trans\_trans_extract\split\{main,preload,backend}\...\*.bundled.txt` — each ORIGINAL app module's bundled code,
  split mechanically on esbuild's `// path` markers (node_modules sections removed). Paths mirror the original tree:
  `split/main/src/...` -> Electron app `src/...`; `split/backend/backend/src/...` -> backend `src/...`.
  A module may appear in several chunks separated by `/* ---- */`.
- `F:\trans\_trans_extract\resources\` — `frontend/` (built Nuxt SPA, no source maps), `extension/` (Chrome MV3
  extension, plain JS), `workspace-template/` (prompts + skills markdown), `trans-remote-host/host.mjs`,
  `workbench-w5/*.ps1|*.cs`, `licenses/` (Apache-2.0 NOTICE for ported dsh-imagegen-video + three.js MIT; keep them).
- Do NOT read or copy anything from `%APPDATA%`, user data dirs, or any secrets.

## Target layout (monorepo, npm workspaces)
- `apps/desktop/` — Electron main + preload (TypeScript, built with esbuild/tsup to `dist/`), electron-builder config.
- `apps/backend/` — backend (TypeScript, Hono + drizzle + better-sqlite3, etc.), built to `build/backend.mjs`.
- `apps/frontend/` — recovered Vue source in `src/` (see its README.md); the pinned prebuilt SPA lives in `apps/frontend/prebuilt/`
  (rebranded) and is what the desktop app serves.
- `apps/extension/` — browser extension source.
- `apps/remote-host/` — host.mjs source.
- `resources/workspace-template/`, `resources/workbench-w5/`, `resources/licenses/`.
- `docs/` — ARCHITECTURE.md, LOGIN-FLOW.md, RECONSTRUCTION-NOTES.md (what is exact vs. approximated, TODOs).

## Rules
1. Keep behavior identical. Recreate real TypeScript modules (one file per original module path), restore imports/exports
   between modules, use real npm package imports for third-party code (infer package + version from bundle banners /
   identifiers; record guesses in RECONSTRUCTION-NOTES.md). Never paste vendored node_modules code into src.
2. Rename branding everywhere: Trans Agent -> Fluxgate Agent, trans_agent/trans-agent -> fluxgate_agent/fluxgate-agent,
   Trans -> Fluxgate, TRANS_ -> FLUXGATE_, "trans-drama-studio-desktop" -> "fluxgate-agent-desktop", productName
   "Fluxgate Agent", appId com.fluxgate.agent, Trans86 -> Fluxgate, login partition/UA marks, extension names/locales,
   tray text, window titles, docs. Site origin: make it config (`FLUXGATE_SITE_ORIGIN`, default `https://fluxgate.tech`
   placeholder — Ivan will set his real Fluxgate gateway URL); no hard-coded trans86.com anywhere.
   Keep third-party attribution (dsh-imagegen-video NOTICE, three.js MIT) intact.
3. No secrets: never commit keys/tokens/.env. Public keys (update signing SPKI) become config with a placeholder
   and a note. Provide `.env.example`.
4. TOP PRIORITY feature — account login -> automatic API configuration. (SUPERSEDED since the switch to sub2api: the
   user pastes a personal API key; docs/LOGIN-FLOW.md. What follows describes the original app.) Must be reproduced exactly:
   - Desktop login window (`login-window.ts`): partition `fluxgate-login`, UA mark `FluxgateAgentLogin/<ver>`,
     460x700, allowed in-window paths `/login`, `/oauth/desktop/authorize`, callback `/callback` on 127.0.0.1.
   - Backend integration (`integration/trans*.ts`, `platform-session.ts`, `client-identity.ts`, `gateway-errors.ts`,
     `trans-crypto.ts`, `trans-workbench-key.ts` -> renamed `fluxgate*`): loopback server on 127.0.0.1:<random>/callback,
     PKCE S256 + state, authorize URL `${gateway}/oauth/desktop/authorize?client_id&redirect_uri&code_challenge&
     code_challenge_method=S256&state&install_id_hash&device_name=Fluxgate+Agent&os&app_version`,
     `POST /api/v1/desktop/token` (authorization_code + refresh_token grants), `GET /api/v1/desktop/me`,
     `POST /api/v1/desktop/keys/ensure {client_kind: studio_claude}` -> `{key,key_id}` (SUPERSEDED: the original also had
     `studio` and `studio_openai`; Ivan's later decision makes the app Claude-only — see docs/LOGIN-FLOW.md),
     writing "platform" rows into `aiServiceConfigs` (Anthropic text -> studio_claude only),
     429 retry-after once, 409 DESKTOP_KEY_UNAVAILABLE drops cached key, 5xx falls back to cache, 401 re-ensure,
     logout -> disablePlatformConfigs, session + keys encrypted in appSettings with the safeStorage-protected secret.
   - Document the exact server contract in `docs/LOGIN-FLOW.md` (request/response JSON shapes) so Ivan's Fluxgate
     gateway can implement it, and add a tiny mock gateway (`tools/mock-gateway/`, Node, no deps) + an automated test
     that runs the full login -> token -> me -> keys/ensure -> config-written flow against the mock.
5. Verify: `npm install`, typecheck, build each app, run the login-flow test. Record results in RECONSTRUCTION-NOTES.md.
   Do not build installers or download huge binaries (claude-agent-sdk exe etc. are fetched at install time; document).
6. Commit work to git in logical commits as you go (git user is already configured). Do NOT push.
