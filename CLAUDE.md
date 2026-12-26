# CLAUDE.md — handoff for Claude Code (read fully before doing anything)

Owner: Ivan (GitHub wyh030410). Private repo: https://github.com/wyh030410/fluxgate_agent (branch `main`).
Earlier work was done by Codex in 4 passes; you are taking over. `AGENTS.md` holds the original plan and rules — they still apply.

## Goal
Ivan wrote the Electron desktop app **"Trans Agent" v0.6.2** (AI short-drama studio: script rewrite, story review, episode
planning, storyboard breakdown, image/video prompt generation, 3D staging, browser-extension workbench, computer use, Claude
Agent SDK engine). He lost the source. We reconstruct readable, buildable source from the shipped bundles, renamed to
**fluxgate_agent** everywhere (package, product "Fluxgate Agent", identifiers, strings, file names, headers, docs), with the
SAME behavior.

**Core feature (top priority, must keep working):** the user signs in through the website (since 0.9.0; pasting a personal API
key still works) and every feature works with the key of that account. The gateway is an unpatched sub2api. Full contract in `docs/LOGIN-FLOW.md`. Summary: one dialog
(`apps/frontend/prebuilt/personal-key.js`) leads to `<site>/keys` and takes the pasted key; `GET /v1/usage` checks it before
it is stored (encrypted in `appSettings` with a safeStorage-protected secret, `userData/secret.bin`); `GET /v1/models` fills the
"platform" rows in SQLite `aiServiceConfigs` (Anthropic text only, without the key). A key the gateway refuses is forgotten and
the user is asked to connect again; the app never creates, changes or deletes keys. Local data belongs to a random account
id made on this computer (`docs/LOGIN-RECOVERY.md`). The key must never reach logs, crash reports or files in clear
(`key-secrecy.test.mjs`, UI scenario `key-canary`).

## Paths (on this PC)
- Repo: `F:\trans\fluxgate_agent` — npm workspaces:
  - `apps/backend/` — 561 reconstructed modules under `src/` (Hono + drizzle + better-sqlite3 + @mastra/core + ai-sdk …),
    `scripts/build.mjs` (esbuild → `build/backend.mjs`), `test/login-flow.test.mjs`.
  - `apps/desktop/` — 58 reconstructed Electron main/preload modules, `scripts/build.mjs`, `starting.html`, assets.
  - `apps/frontend/prebuilt/` — rebranded prebuilt Nuxt SPA (pinned; tests read it). `apps/frontend/src/` — its recovered Vue source, see `apps/frontend/README.md`. `apps/extension/`, `apps/remote-host/`.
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
- Pass 5 (Claude Code): tools/fix-imports.mjs restored all dropped imports (0 unresolved); deps pinned from the bundle;
  backend starts; Electron app launches end-to-end; typecheck restored (+ tools/check-imports.mjs); rename finished with
  tools/rebrand.mjs. Commits 8301f74, 144df01, d45005e, b8b6ccc (+ docs). Details: docs/RECONSTRUCTION-NOTES.md "Pass 5".

- Pass 6 (Claude Code): Claude-only — removed the `studio` and `studio_openai` client kinds (key cache, ensure, catalog
  sync, routing/provider lock, 401 re-ensure, media re-ensure, asset sync); stale platform rows of removed kinds are
  disabled + key blanked. Mock gateway + login test updated. See docs/LOGIN-FLOW.md "Claude-only key provisioning".

- Pass 7 (Claude Code): image/video media creation retired (owner decision). Single switch
  `apps/backend/src/services/media-retired.ts` (410 gate, service guards, startup retirement of unfinished media work,
  text-only module visibility); prebuilt frontend patched by `tools/media-retire/patch-frontend.mjs` (re-run it after
  replacing the prebuilt SPA). Existing assets stay viewable/exportable. Details: docs/RECONSTRUCTION-NOTES.md "Pass 7".

- Pass 8 (Claude Code): 0.6.4 — update check answers without a feed (build declares FLUXGATE_UPDATE_CHANNEL,
  docs/UPDATES.md), "生图/视频/短剧" mode buttons removed ("历史作品" only with past work), top-up entries show the
  developer contact, site fixed to fluxgate.tech, sign-in/sign-out fixes, suggestions off by default. Details:
  docs/RECONSTRUCTION-NOTES.md "Pass 8". Test launches must use a loopback FLUXGATE_SITE_ORIGIN (tools/smoke/site-guard.mjs).

- Pass 9 (Claude Code): QA 0.6.4 phase-1 defects D-1…D-12 and f783566 retest F1…F4 (composer drafts per
  account, pending account ids, restore retries, entry-rejection classifier). Frontend edits in
  tools/media-retire/qa064-edits.json. Hidden UI acceptance harness tools/smoke/ui (all.mjs runs every scenario,
  loopback only, no visible windows). Details: docs/RECONSTRUCTION-NOTES.md "Pass 9", docs/LOGIN-RECOVERY.md.

- Pass 10 (Claude Code): switch to sub2api — personal API key instead of the desktop login, workbench keys and catalog;
  amounts in USD; voice input hidden; everything of the retired gateway protocol removed without a compatibility layer.
  Passes above that mention `/api/v1/desktop/*`, `studio_claude` or restore retries describe removed code. Details:
  docs/RECONSTRUCTION-NOTES.md "Pass 10".

- Pass 12 (Claude Code): every model request goes through the built-in Claude Code; quick text chat, the drama assistant, the
  script AI tasks and the status judge are removed from the UI and refused by the backend (`services/engine-only.ts`).
  Details: docs/RECONSTRUCTION-NOTES.md "Pass 12".

- Pass 13 (Claude Code): parity with the Code tab of the official desktop app, branch `feat/harness-parity` (not pushed, not
  published). 182 differences were listed, 157 are closed; the rest is in "Parity: what still differs" at the end of
  docs/RECONSTRUCTION-NOTES.md. All deny/ask rules live in `workbench/approvals/restrictions.ts`; project setup takes effect
  only after the folder is trusted (`workbench/folder-setup/`). After a change of sdk-mapping, engine-notices or host-hooks
  run `node tools/remote-host/sync-engine-messages.mjs`. Never use `git stash` with several worktrees: the list is shared.

- Pass 14 (Claude Code): 0.9.0 — signing in through the website (`integration/web-login.ts`, `/connect.html` of the site,
  docs/LOGIN-FLOW.md); the context panel of the official app with the threshold of automatic compaction
  (`workbench/ContextUsageBody.vue`, `lib/contextRows.js`). Details: docs/RECONSTRUCTION-NOTES.md "Pass 14".

## Current status
- `npm run build` ✅  `npm test` ✅ (login flow vs mock gateway)  `npm run typecheck` ✅ (tsc + free-identifier scan).
- `npm run smoke:backend` ✅ — backend launched like main.ts startBackend (temp data dir, random port): health,
  integration/status (login state), 401 without X-Studio-Token, prebuilt SPA index.
- **Do not run `smoke:electron` without the owner's explicit consent:** it shows the app window on the desktop and swaps the
  shared better-sqlite3 binary in place; it refuses to start unless `FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1`. Everyday checks:
  `node tools/smoke/ui/all.mjs` (hidden windows, loopback mock, tools/smoke/ui/README.md).
- `npm run smoke:electron -- --seconds 25 --electron-sqlite <electron-ABI better_sqlite3.node>` (historical, pass 5) — Electron 37.10.3
  starts, forks backend, renders the SPA, all API calls 200, no errors. Needs the Electron binary in
  node_modules/electron/dist (npm skips its postinstall; extract-zip fails on Node 26 → extract the cached zip with tar)
  and an Electron build of better-sqlite3 (prebuild-install --runtime electron --target 37.10.3); see notes.
- Rename: `node tools/rebrand.mjs --check` → 0 residue (licenses/docs about the original intentionally untouched).
- Reconstructed modules still carry `// @ts-nocheck` (types not restored). After regenerating with tools/reconstruct,
  run `npm run fix-imports` and `node tools/rebrand.mjs`.
- Server side: sub2api, deployed from the private repo wyh030410/fluxgate-server; default `FLUXGATE_SITE_ORIGIN` is `https://fluxgate.tech`;
  update feed/public keys are build-time env (FLUXGATE_UPDATE_SOURCES_JSON / FLUXGATE_UPDATE_PUBLIC_KEYS_JSON). Out of scope.

## Prioritized next steps
1. Packaging: electron-builder config (asar + unpacked better-sqlite3/sharp/claude-agent-sdk native, extraResources for
   frontend/workspace-template/workbench-w5/fluxgate-remote-host), generate build/frontend-manifest.json for the
   frontend integrity check, `@electron/rebuild` instead of the manual better-sqlite3 swap.
2. Exercise connecting with a real test key against an isolated sub2api (docs/TESTING.md, `check:contract -- --live`).
3. Gradually drop `// @ts-nocheck` (start with integration/*, db/*) and restore types.
4. Keep `npm test`, `npm run typecheck`, smoke scripts green; commit per milestone; never commit secrets/.env,
   node_modules, build outputs, binaries. Do NOT push (the orchestrator pushes). Stay inside F:\trans\fluxgate_agent
   (write) and F:\trans\_trans_extract (read).

## Workbench tools
The local Claude runner exposes the Claude Code tool surface, managed MCP servers, browser automation, and computer use.
See `docs/TOOLS.md` for the code-backed inventory, permissions, filesystem boundaries, MCP routes, and known gateway caveat
for Anthropic server-side `WebSearch`. Copilot chat and pipeline/domain agents no longer run (Pass 12).
