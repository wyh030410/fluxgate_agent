# Fluxgate Agent

Reconstruction of the Fluxgate Agent desktop application from its shipped bundles.

Install dependencies with `npm install`, then run `npm run typecheck`, `npm run build`, and `npm test`.
Set `FLUXGATE_SITE_ORIGIN` to the Fluxgate gateway before running a desktop build. The interface source is in `apps/frontend/src` (see `apps/frontend/README.md`); the desktop serves `apps/frontend/dist` when it has been built, otherwise the prebuilt copy.

## Development

Use Node 22 (`.nvmrc`; Electron 37 ships Node 22 and the backend bundle targets `node22`). On a machine
without the Electron binary, `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` is enough for everything except
`smoke:electron`, `dist:win` and `dist:mac`.

**Warning (`smoke:electron`):** it shows the app window on the desktop and swaps the shared `node_modules/better-sqlite3` binary in place (user data under `%TEMP%`). Run it only with the owner's explicit consent (`FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1`); for everyday checks use the hidden harness `node tools/smoke/ui/all.mjs` (tools/smoke/ui/README.md).

Packaging (manual, `--publish never`): `npm run dist:win` builds the unsigned NSIS installer on Windows;
`npm run dist:mac` builds `FluxgateAgent.app` as dmg + zip per arch (`-- --arch arm64|x64`) on a Mac, ad-hoc
signed unless `FLUXGATE_MAC_IDENTITY` (and `FLUXGATE_MAC_NOTARIZE=1`) are set; see `tools/package-mac/build.mjs`.
The macOS release checklist (signing, notarization, cold start, upload to fluxgate.tech/download) is
`docs/RELEASE-MACOS.md`.

| Command | What it checks |
| --- | --- |
| `npm run typecheck` | `tsc` plus the free-identifier scan (`tools/check-imports.mjs`) |
| `npm run build` | esbuild bundles for backend and desktop |
| `npm test` | every `apps/backend/test/*.test.mjs` (login flow against the mock gateway, contract, retry, pruning) |
| `npm run check:contract` | app ↔ gateway contract (`contracts/gateway-api.json`); add `-- --live http://127.0.0.1:<port>` to check a running sub2api |
| `npm run smoke:backend` | starts the built backend like Electron does and probes health, auth and the SPA |
| `node tools/rebrand.mjs --check` | no leftover pre-rename identifiers |
| `node tools/check-nocheck-ratchet.mjs` | the number of `// @ts-nocheck` modules does not grow |

CI (`.github/workflows/ci.yml`) runs all of these on Ubuntu and Windows, plus gitleaks over the full
history and a report-only `npm audit`. See `docs/TESTING.md` for the test layers.

Releasing, verifying and rolling back (agent installer and gateway image): see
[`docs/RELEASE.md`](docs/RELEASE.md), with the log template in [`docs/release-log.md`](docs/release-log.md).
