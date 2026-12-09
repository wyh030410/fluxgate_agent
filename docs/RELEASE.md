# Release and rollback runbook

This is the smallest release process that fits what the repository has today. There are no tags, no
GitHub Releases, no signed installers and no published update feed yet; see [Gaps](#5-gaps). Every command
below was checked locally on 2026-12-08 (macOS, Node 26, Docker 29) unless it is marked *not run*.

A release has two ends:

- **Agent**: this repository, which ships as the Windows NSIS installer.
- **Gateway**: `wyh030410/fluxgate-server`, which runs the new-api Docker image behind nginx at
  `https://fluxgate.tech`.

The desktop login and key-provisioning flow (`docs/LOGIN-FLOW.md`) only works when both ends agree on
`contracts/desktop-api.json`.

## 0. Inventory (what exists)

### Agent (this repo)

| What | Where | Notes |
| --- | --- | --- |
| Backend bundle | `apps/backend/scripts/build.mjs` → `apps/backend/build/backend.mjs` | esbuild ESM; natives (`better-sqlite3`, `sharp`) stay external |
| Electron main/preload | `apps/desktop/scripts/build.mjs` → `apps/desktop/dist/{main,preload}.js` | Update feed and keys come from the build-time env `FLUXGATE_UPDATE_SOURCES_JSON` / `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON`. When they are unset, the updater is disabled. |
| Installer | `tools/package-win/build.mjs` (`npm run dist:win`) → `release/win/release/Fluxgate-Setup-<version>-x64.exe` | Windows only (needs `electron.exe`), **unsigned** (`CSC_IDENTITY_AUTO_DISCOVERY=false`), `--publish never` |
| CI | `.github/workflows/ci.yml` | typecheck, build, test, contract (agent side), rebrand, nocheck ratchet, backend smoke (Linux), gitleaks, audit. It builds no artifacts and has no release job. |
| Contract | `contracts/desktop-api.json`, `tools/contract/check-desktop-contract.mjs` | manifest `"version": 1` |
| Smoke | `tools/smoke/backend.mjs`, `tools/smoke/electron.mjs` | Electron smoke is Windows-only |

Version markers in the agent:

| Marker | Where | Value on `main` | Used for |
| --- | --- | --- | --- |
| Desktop version | `apps/desktop/package.json` `version` | `0.6.3` | `app.getVersion()`: installer name, updater comparison, `FLUXGATE_STUDIO_VERSION` passed to the backend (`apps/desktop/src/main.ts`), `app_version` sent to `/oauth/desktop/authorize` and `/api/v1/desktop/token`, the `X-Fluxgate-Client: fluxgate-agent/<v>` header (`apps/backend/src/integration/client-identity.ts`) |
| Root version | `package.json` `version` | `0.6.2` | npm metadata only |
| Backend fallback | `DEFAULT_STUDIO_VERSION` in `apps/backend/src/integration/client-identity.ts` | `0.5.1` | Used only when `FLUXGATE_STUDIO_VERSION` is unset |
| Smoke version | `tools/smoke/backend.mjs` `FLUXGATE_STUDIO_VERSION` | `0.6.2` (hard-coded) | `/api/v1/health` `version` in smoke output |
| Runtime | `GET /api/v1/health` → `{"status":"ok","version":…}` (`apps/backend/src/index.ts`); first line of `<userData>/logs/startup.log`: `launch version=… electron=…` | | |
| Git | commit SHA; **no tags** (`git ls-remote --tags origin` is empty) | | |

Deployment entry points for the agent: the installer file only. The updater
(`apps/desktop/src/updater.ts`, `apps/desktop/src/workbench/update-sources.ts`) reads a signed
`latest.json` feed when one is compiled in. No feed is published today. The packaged user data lives in
`%APPDATA%\FluxgateAgent` (`apps/desktop/src/main.ts`; override with `FLUXGATE_STUDIO_USER_DATA`), and the
SQLite DB is `<data dir>\studio.sqlite3`. The data dir defaults to `<userData>\data` and can be moved by the user.

### Gateway (`fluxgate-server`, read with `git show origin/main:<path>`, at `f92c7e5`)

| What | Where |
| --- | --- |
| Compose (new-api + Postgres 15 + Redis 7) | `deploy/new-api/docker-compose.yml`. The image is `${NEW_API_IMAGE:-calciumion/new-api@sha256:3015ce45…f015}`, and a healthcheck greps `/api/status` for `success`. |
| Image override | `NEW_API_IMAGE` in `deploy/new-api/.env.example`, described in README "Update an application". The image is built from `src/new-api/Dockerfile`. |
| Sub2API | `deploy/sub2api/docker-compose.yml` + `docker-compose.override.yml` (Postgres 17) |
| nginx | `deploy/nginx/fluxgate`, `deploy/nginx/fluxgate-public.conf` |
| Static deploy check | `tools/deploy-check/check.sh` (`docker compose config -q` + `nginx -t`), run by `.github/workflows/repo-checks.yml` |
| Contract / e2e | `tools/contract-check/desktop-contract.mjs`, `tools/desktop-login-e2e/real-gateway.test.mjs` (supports `E2E_PRESTART_BINS` to exercise an upgrade path) |
| Version marker | `src/new-api/VERSION`, embedded via `-ldflags … common.Version=$(cat VERSION)`. It is **empty** on `main`, so the binary reports no version. |
| Migrations | GORM auto-migrations in `src/new-api/model/*migration*.go`, plus the historic `src/new-api/bin/migration_v0.*.sql` |
| Ops checklist | `docs/OPS-CHECKLIST.md`, `docs/DESKTOP-LOGIN.md` |

The default digest is the **upstream** `calciumion/new-api` image. That image does not include the
`/api/v1/desktop/*` routes from `src/new-api`. A gateway that serves desktop login must therefore run a
custom image set through `NEW_API_IMAGE`. That value is the gateway version you have to record.

## 1. Record the release

Copy [`docs/release-log.md`](release-log.md) and add one entry per release, newest first. Collect the
values like this:

```sh
# Agent: commit, desktop version, contract version
git rev-parse HEAD
node -p "require('./apps/desktop/package.json').version"
node -p "require('./contracts/desktop-api.json').version"

# Agent: installer hash (on the Windows build machine, after npm run dist:win)
certutil -hashfile release\win\release\Fluxgate-Setup-<version>-x64.exe SHA256     # Windows
shasum -a 256 release/win/release/Fluxgate-Setup-<version>-x64.exe                  # macOS/Linux copy

# Gateway: server commit, and the image it is configured with (read-only)
git -C <fluxgate-server> rev-parse origin/main
# on the server, in the new-api compose dir (not run here: production):
docker compose config --images
docker inspect --format '{{index .RepoDigests 0}}' "$(docker compose images -q new-api)"
```

Rules:

- Record the gateway image by **digest** (`name@sha256:…`), never by a mutable tag.
- Record the commit the installer was built from. `npm run dist:win` builds whatever is in the working
  tree, so build from a clean checkout (`git status --porcelain` is empty).
- Bump `apps/desktop/package.json` `version` for every installer you hand out. The updater, the gateway
  (`app_version`) and the installer file name all rely on it.
- Keep each installer and its SHA-256 next to the log entry. The previous installer is the agent's rollback.

## 2. Verify a release

### Before handing it out (build machine)

```sh
npm ci
npm run typecheck
npm run build
npm test                         # 44 tests: login flow vs mock gateway, contract, retry, pruning
npm run check:contract           # agent side
npm run check:contract -- --server <fluxgate-server dir> --ref origin/main   # agent vs server routes
node tools/rebrand.mjs --check
node tools/check-nocheck-ratchet.mjs
npm run smoke:backend            # health, integration/status, 401 without token, SPA index
# Windows only:
npm run smoke:electron -- --seconds 25 --electron-sqlite <electron-ABI better_sqlite3.node>
npm run dist:win
```

`check:contract --server` must print `desktop contract: ok`. It lists the endpoints that are still
`pending` on the server. The agent tolerates a 404 on those, but anything `implemented` must be routed by
the server ref you deploy. Run it against the **deployed** server commit, not just `origin/main`.

Gateway side (in a fluxgate-server checkout):

```sh
sh tools/deploy-check/check.sh                  # compose config + nginx -t (needs Docker)
node --test 'tools/**/*.test.mjs'               # contract + site checks
NEW_API_BIN=<built new-api> FLUXGATE_AGENT_DIR=<this checkout, with node_modules> \
  node --test tools/desktop-login-e2e/real-gateway.test.mjs     # not run here
```

### After it is out

Gateway (read-only probes; *not run here*):

```sh
curl -fsS https://fluxgate.tech/api/status | head -c 300            # success:true, same as the compose healthcheck
curl -fsS https://fluxgate.tech/api/v1/settings/public | head -c 300
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://fluxgate.tech/api/v1/desktop/token
#   expect 4xx (bad request), NOT 404. A 404 means the image has no desktop routes.
docker compose ps        # on the server: new-api "healthy"
docker compose logs --since 15m new-api | grep -iE 'panic|error' | head
```

Agent (on a test Windows machine, after installing the new installer):

1. Open `%APPDATA%\FluxgateAgent\logs\startup.log`. The newest `launch version=` line must show the new
   version, and the backend must report healthy with no `frontend-integrity: FAIL` line.
2. Sign in. The login window must open `…/oauth/desktop/authorize`. After approval, the AI settings must show
   the Anthropic "platform" row filled in (`keys/ensure` with `client_kind: studio_claude`).
3. Send one short text request through the platform key. Then log out and check that the platform row is disabled.
4. Look up `X-Fluxgate-Client: fluxgate-agent/<version>` / `app_version` in the gateway logs or the desktop
   session list to confirm the version reached the server.

## 3. Last known good and rollback

### Find the last known good (LKG)

- **Agent**: the newest entry in the release log marked `verified`, which gives the commit, version and
  installer SHA-256. Without a log, use the last `main` commit whose CI is green:
  `gh run list -R wyh030410/fluxgate_agent --branch main --workflow ci --status success --limit 5`.
  There are no tags to fall back on.
- **Gateway**: the previous image digest in the release log. The digest pinned in
  `deploy/new-api/docker-compose.yml` is the repository's baseline, but it is upstream new-api without the
  desktop routes, so it is **not** a working LKG for desktop login. Check that a digest still resolves
  before relying on it:
  `docker buildx imagetools inspect <name>@sha256:<digest>`.

### Roll back the agent

1. Get the LKG installer. If you no longer have it, rebuild it from the LKG commit (Windows):
   `git worktree add --detach ../lkg <commit> && cd ../lkg && npm ci && npm run build && npm run dist:win`.
   The rebuilt file is not byte-identical, so record its new SHA-256.
2. Install it over the current version. The **update feed cannot roll back.** The updater only offers
   versions greater than `app.getVersion()` and rejects a feed whose version is lower than the last one it
   saw (`outcome: "downgrade"` in `update-sources.ts`), so users must run the older installer by hand.
   electron-builder NSIS downgrade behaviour has not been tested here.
3. Data caveats:
   - The SQLite schema (`apps/backend/src/db/sqlite-schema.ts`) only ever adds tables and columns
     (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE … ADD COLUMN`). It has no version number and no down
     migration. An older backend ignores the extra columns. This was rehearsed (see §4): the previous
     commit's backend started cleanly on a DB created by `main`.
   - Rows rewritten by newer code are not restored. For example, stale `studio`/`studio_openai` platform
     rows are disabled and their keys blanked on startup. Back up the data dir before a downgrade if
     anything in it matters: close the app, then copy `<data dir>` and `%APPDATA%\FluxgateAgent`.
   - The encrypted session and keys (`appSettings`, protected by `userData/secret.bin`) belong to the
     machine. Rolling back keeps them, but if the older build cannot use them, the user just signs in again.

### Roll back the gateway (server operator; *not run here*)

```sh
cd /home/ubuntu/new-api                          # per deploy/new-api/.env.example
# back up FIRST (see caveats):
docker compose exec -T postgres pg_dump -U root new-api > "backup-$(date -u +%Y%m%dT%H%MZ).sql"
# set NEW_API_IMAGE=<LKG name@sha256:digest> in .env, then:
docker compose config -q && docker compose config --images
docker compose up -d new-api
docker compose ps && curl -fsS http://127.0.0.1:3000/api/status
```

Caveats:

- new-api migrates the Postgres schema forward on startup (GORM AutoMigrate and the `model/*migration*.go`
  steps). There is no down migration. An older image usually tolerates extra columns, but data migrations
  such as tokens, sessions or options are one-way. **Take a `pg_dump` before every gateway upgrade**,
  because restoring that dump is the only real rollback for a schema or data change.
- Never change `SESSION_SECRET` (or `CRYPTO_SECRET`) during a rollback. It signs every user out and can
  make stored secrets unreadable.
- Desktop sessions are bound to the user's `auth_version`, and refresh tokens rotate
  (`docs/DESKTOP-LOGIN.md`). A rollback that restores an older DB dump invalidates desktop sessions issued
  after the dump, so users have to sign in again.
- Before rolling the gateway back, check compatibility. Run
  `npm run check:contract -- --server <fluxgate-server> --ref <LKG server commit>` with the currently
  shipped agent. Any endpoint the agent marks `implemented` but the LKG server does not route breaks
  sign-in or key provisioning for users on the new agent.

## 4. Rehearse rollback

There is no shared test environment. Use these local rehearsals. They touch no server and no secrets,
and dummy values stand in for every secret.

**A. Gateway config resolves with the LKG image (static).** From a read-only export of the server repo:

```sh
S=$(mktemp -d)
git -C <fluxgate-server> archive origin/main deploy tools/deploy-check | tar -x -C "$S"
sh "$S/tools/deploy-check/check.sh"
(cd "$S/deploy/new-api" && NEW_API_IMAGE=<LKG name@sha256:digest> PG_PASSWORD=x REDIS_PASSWORD=x SESSION_SECRET=x \
  docker compose --env-file /dev/null -f docker-compose.yml config --images)
docker buildx imagetools inspect <LKG name@sha256:digest>     # exit 0 = the digest still exists
```

**B. Agent LKG builds and passes smoke.**

```sh
git worktree add --detach <tmp>/lkg <LKG commit>
cd <tmp>/lkg && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && npm run build && npm test && npm run smoke:backend
cd - && git worktree remove --force <tmp>/lkg
```

**C. Old backend on a DB written by the new one (SQLite downgrade).** Build both bundles (B), then start
each one in turn against the same data dir and probe health:

```sh
D=$(mktemp -d); mkdir -p "$D/workspace"
start() {  # $1 = path to backend.mjs, $2 = label
  ( cd "$D" && PORT=48731 FLUXGATE_STUDIO_DESKTOP=1 FLUXGATE_STUDIO_DATA_DIR="$D" SQLITE_PATH="$D/studio.sqlite3" \
    WORKSPACE_PATH="$D/workspace" FRONTEND_DIST="$PWD/apps/frontend/prebuilt" FLUXGATE_STUDIO_API_TOKEN=t \
    FLUXGATE_STUDIO_SECRET_KEY=$(openssl rand -hex 32) FLUXGATE_STUDIO_VERSION="$2" FLUXGATE_STUDIO_PACKAGED=1 \
    node "$1" > "$D/$2.log" 2>&1 & echo $! > "$D/pid" )
  for i in $(seq 60); do curl -sf http://127.0.0.1:48731/api/v1/health && break; sleep 1; done; echo
  kill "$(cat "$D/pid")"; sleep 2
}
start apps/backend/build/backend.mjs new
start <tmp>/lkg/apps/backend/build/backend.mjs old
grep -iE 'error|SqliteError' "$D/old.log"     # expect nothing
```

**D. Gateway upgrade path (not run here, needs Go builds).** In fluxgate-server, run
`real-gateway.test.mjs` with `E2E_PRESTART_BINS=<LKG binary>,<new binary>` on a fresh DB. To check a
downgrade, reverse the order to `<new>,<LKG>` and then run the test with the LKG binary.

### What was run for this document (2026-12-08)

| Command | Result |
| --- | --- |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`, `npm run typecheck`, `npm run build` | ok |
| `npm test` | 44 pass, 0 fail |
| `npm run check:contract` | `desktop contract: ok` (17 endpoints, 6 reasons) |
| `npm run check:contract -- --server …/fluxgate-server --ref origin/main` | `ok`. Server routes 12. Pending on server: billing/fallback, subscriptions, usage/{summary,trend,models,logs} |
| `node tools/rebrand.mjs --check` / `node tools/check-nocheck-ratchet.mjs` | 0 files / 618 = baseline |
| `npm run smoke:backend` | 4 × PASS, health `version: 0.6.2` |
| `node --check tools/package-win/build.mjs` | syntax ok (`dist:win` itself needs Windows) |
| Rehearsal A: `deploy-check/check.sh` on a `git archive` of server `origin/main` (`f92c7e5`) | `deploy config OK` (compose ×3, `nginx -t` ok) |
| Rehearsal A: `compose config --images` with `NEW_API_IMAGE=<pinned digest>` | exit 0, prints that digest |
| `docker buildx imagetools inspect calciumion/new-api@sha256:3015ce45…` | resolves (OCI index, linux/amd64 …); an all-zero digest exits 1 |
| `gh run list -R wyh030410/fluxgate_agent --branch main --workflow ci --status success --limit 2` | lists green `main` runs (latest `bfe2cfa`) |
| Rehearsal B on `c721a23` (previous `main` commit) | build ok, 28 tests pass, smoke 4 × PASS |
| Rehearsal C (`c721a23` backend on a DB created by `bfe2cfa`) | both healthy, no errors in the old log |

Not run: everything on `fluxgate.tech` or the server, `smoke:electron`, `dist:win`, the real-gateway
e2e, and `certutil`.

## 5. Gaps

- **No version tags or GitHub Releases** in either repo, and no changelog. Rollback targets exist only if
  someone fills in the release log.
- **Inconsistent agent versions**: desktop `0.6.3`, root `0.6.2`, backend fallback `0.5.1`, smoke
  hard-codes `0.6.2`. Also, `dist:win` names the product `Fluxgate` while `apps/desktop` says `Fluxgate Agent`.
- **Server version is empty**: `src/new-api/VERSION` is blank, so `/api/status` and the UI show no build
  version. No image is built or pushed by CI, there is no registry or naming scheme, and the compose default
  is upstream new-api without the desktop routes. The real production digest is not recorded in git.
- **No protocol version negotiation**: `contracts/desktop-api.json` has `"version": 1`, but neither side
  sends or checks it. Compatibility is only checked by `check:contract --server` and by tolerating 404 on
  `pending` endpoints. There is no minimum-agent-version gate on the gateway.
- **Unsigned installer** (no Authenticode). The updater is disabled because no feed URL or Ed25519 key is
  compiled in, so there is no signed `latest.json` publishing step. `build/frontend-manifest.json` is not
  generated, so the frontend integrity check is skipped.
- **No reproducible or CI-built installer**: `dist:win` runs by hand on one Windows machine, does not
  record its inputs, and uses `npm install` (not `npm ci`) in the staging dir.
- **No downgrade path in the updater** (by design), and NSIS downgrade has not been tested.
- **No schema version or down migrations** on either end. Gateway rollback relies on a manual `pg_dump`,
  and no backup or restore script exists.
- **No staging environment**, so the rehearsals above are local or static only.
