# Agent-side reliability audit (2026-12)

Scope: `apps/backend` (Hono + drizzle + better-sqlite3 backend) and `apps/desktop` (Electron main).
Out of scope for edits here: subscriptions, billing/fallback, usage, media tasks and handoff
cross-repo features (another workstream is changing them). Items there are listed as follow-ups only.
No cross-repo contract (endpoints, request/response shapes, auth headers, event formats shared
with fluxgate-server) is changed by the "do now" items.

Ranking is impact × (1 / risk). Impact: H/M/L. Risk: chance of a regression. Effort: S (< 1 h), M (half a day), L (days).

| # | Item | Location | Impact | Risk | Effort | When |
|---|------|----------|--------|------|--------|------|
| 1 | **Handler errors never reach the JSON error handler.** Hono's `compose()` catches errors thrown by handlers and passes them to `app.onError`, so the `errorHandler2` middleware's try/catch is dead code. Every thrown error became a plain-text `500 Internal Server Error`; `StudioServiceError` reasons (402 balance, 403 paid-only, 429 retry_after) and `err.status` were lost. Register `app.onError(handleAppError)`; HTTPException keeps its own response; invalid statuses fall back to 500. | `src/middleware/logger.ts`, `src/index.ts` | H | L | S | **Done** |
| 2 | **One failing boot step kills the backend before it listens.** `index.ts` runs 11 recovery/init steps with top-level `await` before `serve()`. A logged-in user starting offline: `tryRestoreSession → refreshAccessToken → fetch` throws, the top-level await rejects, the backend exits, desktop shows the recovery screen. Each step is now isolated with `runStartupStep` (logs and continues). | `src/index.ts`, `src/utils/startup.ts` | H | L | S | **Done** |
| 3 | **Any stray unhandled promise rejection terminates the backend** (Node default `--unhandled-rejections=throw`), killing every running agent/terminal session. Install a logging `unhandledRejection` guard. `uncaughtException` keeps Node's default. | `src/utils/startup.ts`, `src/index.ts` | H | L | S | **Done** |
| 4 | **Log redaction gaps.** `logTask*` meta was printed without redaction (nested gateway bodies could carry `refresh_token`); `sanitizeValue` missed `x-api-key`, `cookie`, `secret`, `password`, and over-redacted counters (`maxTokens`, `inputTokens`). New shared `isSensitiveLogKey` (separator/case normalized); `formatMeta` redacts nested keys but keeps caller-masked fingerprints (`abcd…wxyz`). | `src/utils/task-logger.ts` | M | L | S | **Done** |
| 5 | **Test gaps** on security guard (host/origin/token/content-type), lifecycle request parsing, error mapping, startup resilience. Added unit tests + an end-to-end "restart while gateway is down" test. Fixed a parallel-test race: `login-flow.test.mjs` deleted the shared `test/.generated` root. | `apps/backend/test/*` | M | L | S | **Done** |
| 6 | `downloadFile` uses `fetch` with no timeout; a stalled CDN hangs the task forever. Add an idle/overall timeout. | `src/utils/storage.ts` (used by media generation) | M | M | S | Later (media area, coordinate) |
| 7 | Asset/engine/node downloads (`ssh/node-install.ts`, `ssh/engine-install.ts`, `services/asset-cache.ts`, `services/asset-sync.ts`) have no fetch timeout. | listed files | M | M | S | Later (asset sync is near media) |
| 8 | AI config "test connection" probe has no timeout. Route is currently unreachable (provider lock returns 403 first), so deferred. | `src/routes/aiConfigs.ts` | L | L | S | Later (when custom providers unlock) |
| 9 | `gatewayFetch` lets network errors (`TypeError: fetch failed`, `TimeoutError`) escape as raw exceptions; callers such as `refreshAccessToken` don't catch them. Convert to `{ ok:false, status:0 }` so offline is a normal state. Touches login flow; needs the login test extended. | `src/integration/fluxgate.ts` | M | M | M | Later |
| 10 | `startCacheLruFlusher`'s `setInterval` isn't `unref()`'d and there is no stop hook; same for several services. Add `unref` + register with lifecycle `beforeExit`. | `src/services/asset-cache.ts` | L | L | S | Later (asset area) |
| 11 | Startup recovery steps run serially before `serve()`; a slow step delays the desktop health check (60 s watchdog). Start listening first, then recover (requires routes to tolerate the "recovering" window). | `src/index.ts` | M | M | M | Later |
| 12 | Config validation is scattered `process.env` reads (PORT, SQLITE_PATH, FLUXGATE_SITE_ORIGIN, data dirs). Centralize in one validated config module, fail fast with a clear message (e.g. non-numeric `PORT`). | backend-wide | M | M | M | Later |
| 13 | Logging is `console.*` with ANSI colors and local time, no levels or request ids. Introduce a small structured logger (level, scope, request id) behind the existing `logTask*` API. | backend-wide | M | M | M | Later |
| 14 | 560+ modules still `// @ts-nocheck`; start with `integration/*`, `db/*`, `middleware/*`. | backend-wide | M | L | L | Later (incremental) |
| 15 | No CI: `npm test`, `npm run typecheck`, `npm run build` aren't run on PRs. Add a GitHub Actions workflow (macOS/Windows, Node 22). | `.github/workflows` | H | L | S | Later (needs owner decision on runners) |
| 16 | `npm audit` reports 10 vulnerabilities (5 high) in the dependency tree. Triage. | `package-lock.json` | M | M | M | Later |
| 17 | Desktop `startBackend`: a crashed backend after ready goes straight to the recovery screen; no automatic single restart with backoff. | `apps/desktop/src/main.ts` | M | M | M | Later |
