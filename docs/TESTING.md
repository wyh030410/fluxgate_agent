# Testing

## Layers

| Layer | Where | Runs in CI | Notes |
| --- | --- | --- | --- |
| Static | `npm run typecheck`, `tools/check-imports.mjs`, `tools/check-nocheck-ratchet.mjs`, `tools/rebrand.mjs --check` | yes | Most reconstructed modules carry `// @ts-nocheck`, so the free-identifier scan is the main static gate. The ratchet keeps the nocheck count from growing; lower it with `--update` after typing a module. |
| Unit | `apps/backend/test/*.test.mjs` (`node --test`) | yes | New files that match `*.test.mjs` run automatically. |
| Media retirement | `apps/backend/test/media-retired.test.mjs` | yes | Refused creation endpoints, startup retirement of unfinished image/video work, frontend patch check, boot shim, and an end-to-end upgrade of a synthetic legacy data dir (provider trap must see 0 requests). |
| Integration | `apps/backend/test/login-flow.test.mjs` | yes | Bundles `test/integration-entry.ts` with esbuild, uses an in-memory SQLite and `tools/mock-gateway`. |
| Contract | `tools/contract/check-desktop-contract.mjs`, `apps/backend/test/desktop-contract.test.mjs` | agent side yes | See below. |
| Smoke | `npm run smoke:backend` (CI, Linux), `npm run smoke:electron` (manual, Windows only, **owner consent required**: it shows the app window and swaps the shared better-sqlite3 binary; use `node tools/smoke/ui/all.mjs` instead) | backend only | |
| Cross-repo e2e | fluxgate-server `tools/desktop-login-e2e/real-gateway.test.mjs` | no | Runs this repo's integration module against a real new-api binary. |

## Mock gateway

`tools/mock-gateway/server.mjs` speaks the server's wire format:

- success: `200 {"success":true,"message":"","data":{...}}`
- error: `4xx/5xx {"success":false,"reason":"<CODE>","message":"...","error"?:"<oauth code>"}`

Error statuses always use the error envelope (as `middleware.WriteDesktopError` does). The fixtures
(`tools/mock-gateway/fixtures.mjs`: catalog, user, token payload) use the server's field types (for
example, `user.id` is a number). The cross-repo e2e can import them so the two suites stay in step.

## Desktop API contract

`contracts/desktop-api.json` lists every gateway endpoint the agent calls. For each endpoint it gives
the method, auth, and whether the server routes it (`implemented`) or does not yet (`pending`). It
also lists the reason codes the agent branches on.

- `npm run check:contract` (CI) fails when the agent source references a gateway path or reason code
  the manifest does not list, or when the manifest lists an endpoint the agent no longer uses.
- `npm run check:contract -- --server ../fluxgate-server [--ref origin/main]` reads
  `router/desktop-router.go` and the desktop sources with `git show`, without a checkout. It fails when
  an `implemented` endpoint is not routed, or when a server route is missing from the manifest. It warns
  when a `pending` endpoint has become routed.

When you add a gateway call, add it to the manifest in the same PR, and mark it `pending` until the
server ships it.

**Warning (`smoke:electron`):** it shows the app window on the desktop and swaps the shared `node_modules/better-sqlite3` binary in place (user data under `%TEMP%`). Run it only with the owner's explicit consent (`FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1`); for everyday checks use the hidden harness `node tools/smoke/ui/all.mjs` (tools/smoke/ui/README.md).
