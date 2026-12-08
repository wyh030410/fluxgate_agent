# CLAUDE.md — handoff for Claude Code (read fully before doing anything)

Owner: Ivan (GitHub wyh030410). Private repo: https://github.com/wyh030410/fluxgate_agent (branch `main`).
Earlier work was done by Codex in 4 passes; you are taking over. `AGENTS.md` holds the original plan and rules — they still apply.

## Goal
Ivan wrote the Electron desktop app **"Trans Agent" v0.6.2** (AI short-drama studio: script rewrite, story review, episode
planning, storyboard breakdown, image/video prompt generation, 3D staging, browser-extension workbench, computer use, Claude
Agent SDK engine). He lost the source. We reconstruct readable, buildable source from the shipped bundles, renamed to
**fluxgate_agent** everywhere (package, product "Fluxgate Agent", identifiers, strings, file names, headers, docs), with the
SAME behavior.

**Core feature (top priority, must keep working):** user logs into their account and the app automatically provisions and
configures that user's API keys. Full contract in `docs/LOGIN-FLOW.md`. Summary: loopback server `127.0.0.1:<rand>/callback`,
login window → `${FLUXGATE_SITE_ORIGIN}/oauth/desktop/authorize` (PKCE S256 + state + install_id_hash/device/os/version),
`POST /api/v1/desktop/token` (authorization_code / refresh_token), `GET /api/v1/desktop/me`,
`POST /api/v1/desktop/keys/ensure {client_kind: studio|studio_claude|studio_openai}` → `{key,key_id}` → "platform" rows in
SQLite `aiServiceConfigs` (image/video→studio, anthropic→studio_claude, else studio_openai); 429 retry once, 409
DESKTOP_KEY_UNAVAILABLE drops cache, 5xx uses cache, 401 re-ensure, logout disables platform rows; session+keys encrypted in
`appSettings` with a safeStorage-protected secret (`userData/secret.bin`).

## Paths (on this PC)
- Repo: `F:\trans\fluxgate_agent` — npm workspaces:
  - `apps/backend/` — 561 reconstructed modules under `src/` (Hono + drizzle + better-sqlite3 + @mastra/core + ai-sdk …),
    `scripts/build.mjs` (esbuild → `build/backend.mjs`), `test/login-flow.test.mjs`.
  - `apps/desktop/` — 58 reconstructed Electron main/preload modules, `scripts/build.mjs`, `starting.html`, assets.
  - `apps/frontend/prebuilt/` — rebranded prebuilt Nuxt SPA (no Vue source yet). `apps/extension/`, `apps/remote-host/`.
  - `resources/` — workspace-template (prompts/skills), workbench-w5 scripts, licenses (keep Apache/MIT attribution).
  - `tools/reconstruct/reconstruct.mjs` — the converter that generated src from bundles (it DROPPED many cross-module and
    third-party imports — root cause of current crashes). `tools/mock-gateway/server.mjs` — mock Fluxgate gateway.
  - `docs/LOGIN-FLOW.md`, `docs/RECONSTRUCTION-NOTES.md`, `docs/ARCHITECTURE.md`, `docs/generated-module-table.json`.
- Ground truth (read-only, outside repo): `F:\trans\_trans_extract\`
  - `app/build/backend.mjs` (original backend bundle, esbuild ESM, deps inlined), `app/dist/main.js`, `app/dist/preload.js`,
    `app/package.json`, `app/build/runtime-manifest.json`.
  - `split/{backend,main,preload}/…/*.bundled.txt` — each original module's code, split on esbuild `// path` markers.
  - `resources/` — copies of original frontend/extension/templates.
  - Original install: `F:\trans\Trans Agent\` (do not modify).
- Run logs/prompts: `F:\trans\_codex_runs\` (pass1-4 prompts + logs; your logs go here too).

## History
- Pass 1 (Codex): scaffold, docs, mock gateway, login test (against hand-written stubs).
- Pass 2 (Codex): wrote tools/reconstruct; generated all 561 backend + 58 desktop modules; build passes.
- Pass 3 (Codex): login test now runs against the reconstructed integration modules and passes; restored frontend
  prebuilt/extension/remote-host/templates/licenses; FLUXGATE_SITE_ORIGIN config; commits 5c70585, 3d797a0.
- Pass 4 (Codex, hit usage limit early) + manual: added `@mastra/core` dep, `import { LocalFilesystem, Workspace } from
  "@mastra/core/workspace"` in agents/skills.ts, `import { createTool } from "@mastra/core/tools"` in 8 agents/tools/*.ts,
  marked those external in apps/backend/scripts/build.mjs. Commit 4020b84.

## Current status (at handoff)
- `npm run build` ✅  `npm test` ✅ (1/1, login→token→me→keys/ensure→platform rows, refresh, 429/401/409, logout)
- `npm run typecheck` ❌ — e.g. `apps/backend/src/agents/tools/storyboard-tools.ts: Cannot find name 'eq'` (drizzle) and more.
- Built backend crashes at startup: `ReferenceError: Agent is not defined` (next missing import after Workspace/createTool).
  Expect many more: the converter dropped cross-module imports and esbuild-renamed third-party bindings (eq, and, Agent,
  z, tool, generateText, …). Fix them SYSTEMATICALLY, not one by one.
- Desktop (Electron) app never launched yet.
- Rename residue: ~145 bare "Trans" in 64 files (mostly Chinese user-facing strings/comments like "Trans 网关"),
  header `X-Trans-Task-Id`, `createTransWorkbenchKeyManager`, tool prefix `mcp__trans-browser__`. (Words like
  transport/transform/transcript are fine.) Rename rules live in tools/reconstruct.
- Server side: Ivan's gateway (private repo wyh030410/fluxgate-server) must implement the 4 desktop endpoints; default
  `FLUXGATE_SITE_ORIGIN` is placeholder `https://fluxgate.example`. Update-signing public key is a placeholder. Out of scope here.

## Prioritized next steps
1. Write `tools/fix-imports.mjs` (acorn/TS compiler API): for every module in apps/backend/src and apps/desktop/src, find
   free identifiers; resolve each to (a) a top-level export of another app module → add relative import (+ export it there),
   or (b) a third-party package binding — determine the package by locating the identifier's defining section in the
   original bundle (`// ../node_modules/<pkg>/…` markers in F:\trans\_trans_extract\app\build\backend.mjs) → add the package
   import, dependency in package.json (pin to the version in the bundle), and either bundle it or mark external.
   Iterate until esbuild bundling + a static free-identifier scan show nothing unresolved and `node build/backend.mjs` starts.
2. Smoke test backend the way dist/main.js spawns it (same env vars, temp data dir, random port): health/status endpoint,
   login-status endpoint, prebuilt frontend index. Then launch Electron (`npx electron apps/desktop`) ~20s, capture logs, kill.
3. Restore `npm run typecheck`.
4. Finish rename (strings, comments, header, identifiers, tool prefix) consistently across backend/desktop/frontend/extension.
5. Keep `npm test` green; update docs/RECONSTRUCTION-NOTES.md; commit after each milestone. Never commit secrets/.env,
   node_modules, build outputs, binaries. Do NOT push (the orchestrator pushes). Stay inside F:\trans\fluxgate_agent
   (write) and F:\trans\_trans_extract (read).
