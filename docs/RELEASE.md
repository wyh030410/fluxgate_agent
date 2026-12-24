# Release and rollback runbook

This is the smallest release process that fits what the repository has today. There are no tags, no
GitHub Releases, no signed installers and no published update feed yet; see [Gaps](#5-gaps). Every command
below was checked locally on 2026-12-08 (macOS, Node 26, Docker 29) unless it is marked *not run*.

A release has two ends:

- **Agent**: this repository, which ships as the Windows NSIS installer.
- **Gateway**: sub2api behind nginx at `https://fluxgate.tech`, deployed from `wyh030410/fluxgate-server`. Its runbook
  (deploy, backup, rollback) is in that repository.

The app only works with a gateway that fulfils `contracts/gateway-api.json` (`docs/LOGIN-FLOW.md`). A version for
sub2api must not reach users before the site has switched to it, and versions up to 0.6.x (made for the retired
gateway) stop working at the switch: see "Switch to sub2api" below.

## 0. Inventory (what exists)

### Agent (this repo)

| What | Where | Notes |
| --- | --- | --- |
| Backend bundle | `apps/backend/scripts/build.mjs` → `apps/backend/build/backend.mjs` | esbuild ESM; natives (`better-sqlite3`, `sharp`) stay external |
| Electron main/preload | `apps/desktop/scripts/build.mjs` → `apps/desktop/dist/{main,preload}.js` | Update feed and keys come from the build-time env `FLUXGATE_UPDATE_SOURCES_JSON` / `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON`. When they are unset, the updater is disabled. |
| Installer | `tools/package-win/build.mjs` (`npm run dist:win`) → `release/win/release/Fluxgate-Setup-<version>-x64.exe` | Windows only (needs `electron.exe`), **unsigned** (`CSC_IDENTITY_AUTO_DISCOVERY=false`), `--publish never` |
| CI | `.github/workflows/ci.yml` | typecheck, build, test, contract (agent side), rebrand, nocheck ratchet, backend smoke (Linux), gitleaks, audit. It builds no artifacts and has no release job. |
| Contract | `contracts/gateway-api.json`, `tools/contract/check-gateway-contract.mjs` | | |
| Smoke | `tools/smoke/backend.mjs`, `tools/smoke/electron.mjs` | Electron smoke is Windows-only |

Version markers in the agent:

| Marker | Where | Value on `main` | Used for |
| --- | --- | --- | --- |
| Desktop version | `apps/desktop/package.json` `version` | `0.6.3` | `app.getVersion()`: installer name, updater comparison, `FLUXGATE_STUDIO_VERSION` passed to the backend (`apps/desktop/src/main.ts`), the `X-Fluxgate-Client: fluxgate-agent/<v>` header (`apps/backend/src/integration/client-identity.ts`) |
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

### Build kinds

Every package is built as a declared kind, `FLUXGATE_BUILD_KIND`, set for `npm run build` (`tools/build-kind.mjs`).
`dist:win` and `dist:mac` refuse a build without one.

| | `release` | `qa` |
| --- | --- | --- |
| Site | fixed: https://fluxgate.tech; `FLUXGATE_SITE_ORIGIN` is not in the code | `FLUXGATE_SITE_ORIGIN` works, https or this computer (http loopback) only |
| `fluxgate://` links | registered at start, as before | never registered |
| Data directory | `%APPDATA%\FluxgateAgent`, as before | must be given in `FLUXGATE_STUDIO_USER_DATA`; does not start without, nor inside, around or through a link to an installed Fluxgate or its data. Full paths on a drive only. The same for a data directory named in the profile's `storage-config.json` or chosen in the settings |
| Crash dumps | as before | in the data directory, never uploaded |
| Installer | `Fluxgate-Setup-<version>-x64.exe` | `Fluxgate-Setup-<version>-qa-<commit>-x64.exe` |

The kind and the site address are compile-time constants, the only two lines in which the bundles differ. Renaming a
file changes nothing. `@mastra/core` with its telemetry (PostHog) is no longer part of the bundle; the constant that switched it off stays.

**For a release**, from the merge commit: run the `package-win` workflow with kind `release` (its default), or by hand
`FLUXGATE_BUILD_KIND=release FLUXGATE_UPDATE_CHANNEL=disabled npm run build`, then `npm run dist:win`. Then check the
finished package without starting it, on the `resources` directory of `win-unpacked` or of the extracted installer:

```sh
node tools/build-kind.mjs <resources>          # must print: build kind: release; … the site is fixed
cd apps/backend && FLUXGATE_RELEASE_PACKAGE=<resources> node --test test/site-origin.test.mjs
```

The second command runs the package's own backend under Node with `FLUXGATE_SITE_ORIGIN` set to other addresses,
connects a made-up key and fails unless every request was meant for https://fluxgate.tech. The requests are recorded
and answered inside the process; nothing is sent.

### Switch to sub2api (once)

- Order: switch the site first, then publish the first version for sub2api. Between the two nobody can work with the
  app: older versions no longer reach an account, the new one is not out. Keep the gap short: have the package
  built and checked against the isolated stack before the switch.
- Older versions call `POST /api/v1/desktop/token` at start. sub2api answers 404, which they take for an outage: they try
  again every minute at most, for as long as they run. If the web server answers this path with 401 instead, they
  forget the old session, stop, and show the sign-in page. Signing in there cannot work any more.
- No older version updates itself: 0.6.3 r1-r3 have no update source and the 0.6.4 / 0.6.5 candidates were built with
  the update channel off (docs/UPDATES.md). Their users install the new version by hand from the home page, over the
  old one. `latest.json` is only read by builds with the channel `enabled`.
- `/downloads/fluxgate-agent/tools/` (Git and ffmpeg, only older versions ask for them) and the installer must be served as
  static files: sub2api answers unknown paths with its web page (status 200).
- After installing the new version users connect once with a personal API key. Local sessions of older versions stay on the
  disk but are not shown (docs/LOGIN-FLOW.md, "Whose local data"). The download page should say both.

### Known limits of this version (for the release notes)

- 工作台对话在上游故障时会由引擎自动重发，最多约 12 次请求，有上限；余额不足时显示正确，且不重复扣费。
- 没装 Git 的用户打开本身是 Git 仓库的文件夹时，建会话会报「找不到 Git」。解决办法：改选「直接使用项目文件夹」，或安装 Git。
- 新安装的应用里 ffmpeg 不可用，只影响旧作品的视频拼接和导出。
- 应用内不提供 Git 和 ffmpeg 下载。
- 用户自行安装 Git 之后，要重启 Fluxgate 才能用上；设置里点重新检测只会提示已检测到 Git，重启应用后生效。

## 1. Record the release

Copy [`docs/release-log.md`](release-log.md) and add one entry per release, newest first. Collect the
values like this:

```sh
# Agent: commit, desktop version, contract version
git rev-parse HEAD
node -p "require('./apps/desktop/package.json').version"
node -p "require('./contracts/gateway-api.json').version"

# Agent: installer hash (on the Windows build machine, after npm run dist:win)
certutil -hashfile release\win\release\Fluxgate-Setup-<version>-x64.exe SHA256     # Windows
shasum -a 256 release/win/release/Fluxgate-Setup-<version>-x64.exe                  # macOS/Linux copy

```

Rules:

- Record the commit the installer was built from. `npm run dist:win` builds whatever is in the working
  tree, so build from a clean checkout (`git status --porcelain` is empty).
- Bump `apps/desktop/package.json` `version` for every installer you hand out. The updater, the gateway logs
  (`X-Fluxgate-Client`) and the installer file name all rely on it.
- Keep each installer and its SHA-256 next to the log entry. The previous installer is the agent's rollback.

## 2. Verify a release

### Before handing it out (build machine)

```sh
npm ci
npm run typecheck
npm run build
npm test
npm run check:contract           # app side; -- --live http://127.0.0.1:<port> checks an isolated sub2api
node tools/rebrand.mjs --check
node tools/check-nocheck-ratchet.mjs
npm run smoke:backend            # health, integration/status, 401 without token, SPA index
# Windows only:
npm run smoke:electron -- --seconds 25 --electron-sqlite <electron-ABI better_sqlite3.node>
npm run dist:win
```

### After it is out

Agent (on a test Windows machine, after installing the new installer):

1. Open `%APPDATA%\FluxgateAgent\logs\startup.log`. The newest `launch version=` line must show the new
   version, and the backend must report healthy with no `frontend-integrity: FAIL` line.
2. Connect with a personal API key. The model list must fill and the account menu must show the balance.
3. Send one short message. Then sign out: the account is gone from the app, the key still works on the website.

## 3. Last known good and rollback

### Find the last known good (LKG)

- **Agent**: the newest entry in the release log marked `verified`, which gives the commit, version and
  installer SHA-256. Without a log, use the last `main` commit whose CI is green:
  `gh run list -R wyh030410/fluxgate_agent --branch main --workflow ci --status success --limit 5`.
  There are no tags to fall back on.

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
   - The encrypted key (`appSettings`, protected by `userData/secret.bin`) belongs to the machine. A version made for the
     retired gateway cannot use it (and cannot sign in at all).


## 4. Rehearse rollback

There is no shared test environment. Use these local rehearsals. They touch no server and no secrets,
and dummy values stand in for every secret.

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

### What was run for this document (2026-12-08)

| Command | Result |
| --- | --- |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`, `npm run typecheck`, `npm run build` | ok |
| `npm test` | 44 pass, 0 fail |
| `node tools/rebrand.mjs --check` / `node tools/check-nocheck-ratchet.mjs` | 0 files / 618 = baseline |
| `npm run smoke:backend` | 4 × PASS, health `version: 0.6.2` |
| `node --check tools/package-win/build.mjs` | syntax ok (`dist:win` itself needs Windows) |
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
- **Unsigned installer** (no Authenticode). The updater is disabled because no feed URL or Ed25519 key is
  compiled in, so there is no signed `latest.json` publishing step. `build/frontend-manifest.json` is not
  generated, so the frontend integrity check is skipped.
- **No reproducible or CI-built installer**: `dist:win` runs by hand on one Windows machine, does not
  record its inputs, and uses `npm install` (not `npm ci`) in the staging dir.
- **No downgrade path in the updater** (by design), and NSIS downgrade has not been tested.
- **No schema version or down migrations** on either end. Gateway rollback relies on a manual `pg_dump`,
  and no backup or restore script exists.
- **No staging environment**, so the rehearsals above are local or static only.
