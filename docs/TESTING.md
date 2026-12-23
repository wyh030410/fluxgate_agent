# Testing

## Layers

| Layer | Where | Runs in CI | Notes |
| --- | --- | --- | --- |
| Static | `npm run typecheck`, `tools/check-imports.mjs`, `tools/check-nocheck-ratchet.mjs`, `tools/rebrand.mjs --check` | yes | Most reconstructed modules carry `// @ts-nocheck`, so the free-identifier scan is the main static gate. The ratchet keeps the nocheck count from growing; lower it with `--update` after typing a module. |
| Unit | `apps/backend/test/*.test.mjs` (`node --test`) | yes | New files that match `*.test.mjs` run automatically. |
| Media retirement | `apps/backend/test/media-retired.test.mjs` | yes | Refused creation endpoints, startup retirement of unfinished image/video work, frontend patch check, boot shim, and an end-to-end upgrade of a synthetic legacy data dir (provider trap must see 0 requests). |
| Integration | `apps/backend/test/login-flow.test.mjs`, `usage.test.mjs`, `ownership-pending.test.mjs` | yes | The real integration modules (bundled by `test/helpers/integration.mjs`) on their own SQLite file and `tools/mock-gateway`. |
| Key secrecy | `apps/backend/test/key-secrecy.test.mjs`, UI scenario `key-canary` | first one yes | Connect with a canary key, talk, meet errors; then search files, logs and answers for the key. |
| Contract | `tools/contract/check-gateway-contract.mjs`, `apps/backend/test/gateway-contract.test.mjs` | agent side yes | See below. |
| Hidden UI | `node tools/smoke/ui/all.mjs` (tools/smoke/ui/README.md) | no | The real desktop app with hidden windows on the loopback mock. |
| qa build profile | `.github/workflows/qa-userdata.yml`, `tools/qa-userdata/run.mjs` (GitHub-hosted Windows runner only, refuses elsewhere) | by hand, or when the check itself changes | A real Electron: a qa build leaves no default user data directory in `%APPDATA%`; the commit before PR #43 must still show one. |
| Smoke | `npm run smoke:backend` (CI, Linux), `npm run smoke:electron` (manual, Windows only, **owner consent required**: it shows the app window and swaps the shared better-sqlite3 binary; use `node tools/smoke/ui/all.mjs` instead) | backend only | |

## Mock gateway

`tools/mock-gateway/server.mjs` is the only mock of the gateway: backend tests, hidden UI runs and the macOS QA run use
it. It speaks the wire format of sub2api (see the head of the file), has a few fixed synthetic keys (`MOCK_KEYS`) and
records the requests without bodies or keys. Faults: `gateway.mode`, `gateway.keys`, or over HTTP `/__mock/mode`,
`/__mock/key`.

## Gateway contract

`contracts/gateway-api.json` lists every gateway endpoint the app calls, the fields it reads and the entry error codes
it acts on.

- `npm run check:contract` (CI) fails when the app's source uses a gateway path or code that is not listed, or a
  listed one is no longer used. `gateway-contract.test.mjs` checks the mock against the same file.
- `npm run check:contract -- --live http://127.0.0.1:<port> [--key-file <file>]` checks a running sub2api (loopback
  only): without a key the public settings and the entry errors, with a test key also `/v1/usage` and `/v1/models`.
  Run it when sub2api is upgraded.

When you add a gateway call, add it to the contract in the same PR.

**Warning (`smoke:electron`):** it shows the app window on the desktop and swaps the shared `node_modules/better-sqlite3` binary in place (user data under `%TEMP%`). Run it only with the owner's explicit consent (`FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1`); for everyday checks use the hidden harness `node tools/smoke/ui/all.mjs` (tools/smoke/ui/README.md).
