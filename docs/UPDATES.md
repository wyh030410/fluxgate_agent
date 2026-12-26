# In-app update check

Code: `apps/desktop/src/updater.ts` (IPC, state, messages), `apps/desktop/src/workbench/update-sources.ts`
(sources, signed feed, version order, verified download), `apps/desktop/scripts/build.mjs` (build-time channel),
`tools/update-feed/feed.mjs` (release tool), `tools/update-channel-check.mjs` (packaging gate).

## Build: declare the update channel

The update sources and the feed signing keys are compiled in (esbuild `define`). The packaged app never reads
them from the environment, the command line or the user profile at run time. Every release build declares one of:

| `FLUXGATE_UPDATE_CHANNEL` | `FLUXGATE_UPDATE_SOURCES_JSON` | `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON` | Result |
|---|---|---|---|
| `disabled` | must be unset | must be unset | no in-app check; "download from the site" answer (**0.6.4, 0.6.5**) |
| `enabled` | required | required | signed feed check |
| unset | unset | unset | development / CI build (`undeclared`); `npm run dist:win` / `dist:mac` refuse it |

The record also holds the sha256 of `dist/main.js` (written only after both bundles built; an old record is
deleted first) and, for `enabled`, the feed URLs and public keys; the packaging gate recomputes the hash and
checks that `main.js` really has no compiled-in source (`disabled`) or contains every feed URL and key
(`enabled`). Anything else fails `npm run build` (only one of the two JSON variables, `disabled` with variables, variables
without `enabled`, a value that does not parse, a non-https or non-conforming source, a key that is not an
Ed25519 SPKI). The result is written to `apps/desktop/dist/update-channel.json` and printed.

Value formats (`enabled` only):

```
FLUXGATE_UPDATE_SOURCES_JSON={"sources":[{"id":"fluxgate","baseUrl":"https://fluxgate.tech/download/","feedUrl":"https://fluxgate.tech/download/latest.json"}]}
FLUXGATE_UPDATE_PUBLIC_KEYS_JSON={"keys":[{"spki":"<base64 SPKI DER of the Ed25519 public key>"}]}
```

Rules: `baseUrl` https, ends with `/`, no query or credentials; `feedUrl` under `baseUrl`; at most 5 sources and
4 keys. The feed and installers are fetched without following redirects.

0.6.4 / 0.6.5 Windows recipe: `npm ci --ignore-scripts`, `node node_modules/electron/install.js`, `FLUXGATE_BUILD_KIND=release FLUXGATE_UPDATE_CHANNEL=disabled npm run build`, `npm run dist:win` (Node 22; kinds: docs/RELEASE.md).
In PowerShell: `$env:FLUXGATE_BUILD_KIND='release'; $env:FLUXGATE_UPDATE_CHANNEL='disabled'; npm run build`. The `package-win` CI workflow sets it.

## What the user sees

The account menu "检查更新", Settings > 关于 > "检查更新" and the workbench help page all call
`studio:update-check`. "已是最新版本" is shown only after a feed was fetched, its signature verified, and its
version is not newer than the installed one. Every other outcome is an error with its own message.

**Channel `disabled` (0.6.4, 0.6.5):** no network request is made. The answer is
"此安装包未启用自动更新，无法在本机自动判断是否有新版本。请打开官网下载页（https://fluxgate.tech/）查看当前发布的版本号；
如有新版本，下载安装包覆盖安装即可，会话、项目和素材都会保留。"
- account menu: info toast (30 s) with the button "打开官网";
- Settings > 关于: heading "未启用自动更新", the text above, buttons "打开官网" and "重试";
- Settings > 桌面应用 > 更新: one line "手动更新" with the version and "打开官网" (`WbSettingsUpdateFrame.vue`). No switch and no
  "check now": there is nothing they could do;
- workbench help: "此安装包未启用自动更新，无法在本机自动判断是否有新版本。请到官网 https://fluxgate.tech/ …".

"打开官网" calls `studio:update-open-download-page`, which takes no argument: the main process checks and
opens the fixed `https://fluxgate.tech/` in the system browser (not `FLUXGATE_SITE_ORIGIN`). The home page
shows the current release in its download section (`<p id="download">`, "Windows 0.6.3 r3" today); the
release updates it to the new version.

**Channel `enabled`:** Settings > 桌面应用 has the switch "自动更新" (`desktop.autoUpdate`). It decides only whether the app looks by
itself (20 s after the start, then every 6 hours); downloading and installing are always the user's choice. Outcomes of a check: available (version + "下载更新"), up to date, device offline, timeout,
DNS / connection refused, TLS error, feed missing (HTTP 404, a release-side problem), server 5xx, feed
signature refused, feed format invalid, newer version without an installer for this platform, installer
sha256 / size mismatch ("更新包校验失败（sha256 或大小与清单不一致），已停止更新…"). Each message ends with the
official page. Unexpected errors show a generic text; the raw error (which may contain paths) only goes to the
log.

Where the installer is checked: `downloadVerified` hashes the download and compares sha256 + byte size with the
signed feed before renaming `.partial` to the final file; `assertRunnable` checks it again in `doApply` and once
more right before `spawn` of the installer. A mismatch deletes the file and nothing is run.

## Versions

`0.6.3 < 0.6.3-r1 < 0.6.3-r4 < 0.6.4`: a `-rN` suffix is a revision of that release (newer than the plain
version); other suffixes (`-beta.1`) are pre-releases (older). One spelling per version: no leading zeros
(`-r01`, `0.06.4`), no `+build` metadata, exactly three numbers. A feed whose version does not parse is refused.
This is also the order used by the downgrade check against the last verified feed (changed from the original,
which ordered `-rN` like a SemVer pre-release and compared the installed version on the three numbers only).
Releases from 0.6.4 on bump the app version (`apps/desktop/package.json`) for every patch.

r1, r2 and r3 report 0.6.3 and were built without update sources: their "检查更新" shows "检查更新失败" and
cannot change; those users install the new package from the site over the old one.

## Release tool (only for channel `enabled`)

```
node tools/update-feed/feed.mjs keygen --private-key <path outside the repo>      # once, by the owner
node tools/update-feed/feed.mjs sign --private-key <pem> --base-url https://fluxgate.tech/download/ \
  --version 0.6.5 --asset win32-x64=Fluxgate-Setup-0.6.5-x64.exe[:Fluxgate-Setup-0.6.5-x64.exe.blockmap] --out latest.json
node tools/update-feed/feed.mjs verify --feed https://fluxgate.tech/download/latest.json --current 0.6.4 --files <dir>
```

`keygen` writes a passphrase-encrypted PKCS#8 key (aes-256-cbc) and prints only public data; move the file to the
password manager and delete it from disk. Passphrases are typed (not echoed) or read from
`FLUXGATE_UPDATE_KEY_PASSPHRASE`, never passed as arguments.

Passphrase rules:
- Prefer typing it at the prompt (`keygen` and `sign` ask when the variable is not set).
- `FLUXGATE_UPDATE_KEY_PASSPHRASE` only in an interactive, temporary shell, read without echo so the value never
  appears in the shell history, and removed right after:
  - bash: `read -rs FLUXGATE_UPDATE_KEY_PASSPHRASE && export FLUXGATE_UPDATE_KEY_PASSPHRASE` … `unset FLUXGATE_UPDATE_KEY_PASSPHRASE`
  - PowerShell 7: `$env:FLUXGATE_UPDATE_KEY_PASSPHRASE = Read-Host -MaskInput 'Passphrase'` … `Remove-Item Env:FLUXGATE_UPDATE_KEY_PASSPHRASE`
  (never `export NAME=value` with the value typed on the command line);
  never in a profile, `.env` file, script or shell history.
- Never sign in CI: the private key and its passphrase do not go to any CI system or shared machine.
- Test keys are generated in memory by the tests and never written; no test key is ever a release key. `verify` uses the same sources and keys the build
compiled in (it reads `FLUXGATE_UPDATE_SOURCES_JSON` / `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON`, or `--sources-json` /
`--public-keys-json`), refuses a redirect or non-200 answer, and runs the app's own parser and signature check.
