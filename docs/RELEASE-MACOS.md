# macOS release checklist (manual channel: https://fluxgate.tech/download/)

This is a checklist for a **manual** macOS release of Fluxgate Agent. Both architectures are released: `arm64` (Apple Silicon) and `x64` (Intel; Apple Silicon users who pick it run it under Rosetta). Every step is done once per architecture unless it says otherwise.

It was written against `origin/main` at `14d66b9`, which contains #22 (`npm run dist:mac`) and #23 (the 120 s launch watchdog for translated x64 processes).

The Windows release is **unchanged**. Its files, its link and its `SHA256SUMS.txt` lines stay as they are; macOS is only added next to them.

> Never put credential values in this file, in commands that get logged, or in PRs. Identities, team IDs and notarytool profiles are referenced **by name only**.

Use these placeholders throughout:

| Placeholder | Meaning |
|---|---|
| `<ver>` | `version` from `apps/desktop/package.json` (the artifact names use it) |
| `<arch>` | `arm64` or `x64` |
| `<IDENTITY>` | the Developer ID Application identity name, e.g. `Developer ID Application: <Name> (<TEAMID>)` |
| `<TEAMID>` | the 10-character Apple team ID |
| `<PROFILE>` | the notarytool keychain profile name |
| `R` | `release/mac/release` (the dist:mac output directory) |

---

## 0. Without an Apple certificate (ad-hoc signed packages)

The workflow `package-mac` builds these; sections 1 to 6 are for signed and notarized packages only.

- `node tools/package-mac/installer.mjs --dir <release dir>` writes `install-mac.sh` with the version and the SHA-256 of
  both zips. It belongs to exactly these zips: publish the three files together under `/client/`, the script last.
- People install and update with `curl -fsSL https://fluxgate.tech/client/install-mac.sh | sh`. A file fetched by curl
  has no quarantine mark, so macOS does not stop the first start. A dmg from a browser is stopped: System Settings >
  Privacy & Security > Open Anyway.
- Every new build has another signature, so macOS asks once more for the keychain. There is no automatic update.
- Not there on a Mac: computer use.
- `tools/package-mac/qa/install-test.sh` tests the line on a GitHub runner, not on a Mac somebody uses.

## 1. Preconditions

- [ ] **Release Mac:** Apple Silicon, macOS 13 or later.
  - Rosetta 2 installed (`softwareupdate --install-rosetta --agree-to-license`), needed for the x64 runs.
  - No personal Fluxgate Agent install in use (see the Keychain note in §6).
  - Running the x64 cold start on a real Intel Mac as well is recommended.
- [ ] **Xcode Command Line Tools:**
  - `xcode-select -p` prints a path.
  - `pkgutil --pkg-info=com.apple.pkg.CLTools_Executables | grep version` shows 14 or later. This checklist was prepared with 16.4.
  - `xcrun notarytool --version` and `xcrun stapler` both run.
- [ ] **Developer ID Application identity** is in the login keychain. The name is enough here:
  ```sh
  security find-identity -v -p codesigning     # expect: "Developer ID Application: <Name> (<TEAMID>)"
  ```
  Record `<IDENTITY>` and `<TEAMID>` in the release notes (names only).
- [ ] **notarytool keychain profile** `<PROFILE>` exists (created once by the owner with `xcrun notarytool store-credentials <PROFILE> …`). Confirm it **without printing secrets**:
  ```sh
  xcrun notarytool history --keychain-profile "<PROFILE>" >/dev/null && echo "profile <PROFILE> works"
  ```
- [ ] **Node 22** (`.nvmrc`), e.g. `export PATH=/opt/homebrew/opt/node@22/bin:$PATH`. Then a clean checkout:
  ```sh
  git switch main && git pull && git log --oneline -1   # record the commit
  npm ci && npm run typecheck && npm run build && npm test
  ```
- [ ] **Network** to github.com (Electron zips, better-sqlite3 prebuilds, electron-builder tools) and to Apple's notary service. Downloads from GitHub can be slow or flaky; `dist:mac` already retries the better-sqlite3 prebuild download.

## 2. Build (signed + notarized `.app`, dmg + zip, both arches)

Env vars, by name:

| Var | Value |
|---|---|
| `FLUXGATE_MAC_IDENTITY` | `<IDENTITY>` (unset means ad-hoc, for tests only) |
| `FLUXGATE_MAC_NOTARIZE` | `1`: electron-builder notarizes and staples each `.app` |
| `APPLE_KEYCHAIN_PROFILE` | `<PROFILE>` (read by electron-builder's notarization) |
| `FLUXGATE_BUILD_KIND` | `release` (docs/RELEASE.md, "Build kinds"); `dist:mac` refuses a build without it |
| `FLUXGATE_UPDATE_CHANNEL` | `disabled` for this manual release (see §12 and docs/UPDATES.md); `npm run build` must declare it or `dist:mac` refuses the build. `FLUXGATE_UPDATE_SOURCES_JSON` / `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON` stay unset |

```sh
FLUXGATE_MAC_IDENTITY="<IDENTITY>" FLUXGATE_MAC_NOTARIZE=1 APPLE_KEYCHAIN_PROFILE="<PROFILE>" \
  npm run dist:mac            # both arches; or: npm run dist:mac -- --arch arm64   /   -- --arch x64
```

- [ ] Outputs exist for both arches:
  - `R/Fluxgate-<ver>-mac-arm64.dmg` and `R/Fluxgate-<ver>-mac-x64.dmg`
  - matching `.zip` files and `.blockmap` files
  - `R/mac-arm64/FluxgateAgent.app` and `R/mac/FluxgateAgent.app`

  The bundle **must** be named `FluxgateAgent.app`: the in-app updater relies on that name.
- [ ] The build log shows `signing … identityName=Developer ID Application: …` and a notarization step for each arch, not "skipped macOS notarization".
- [ ] **Do not launch** the new apps yet. The first launch is cold run 1 in §6.

## 3. Signing verification (each arch, `.app`)

```sh
APP=R/mac-arm64/FluxgateAgent.app      # x64: R/mac/FluxgateAgent.app
codesign --verify --deep --strict --verbose=2 "$APP"
codesign -dv --verbose=4 "$APP" 2>&1 | grep -E "Authority|TeamIdentifier|flags|Timestamp|Identifier|Runtime"
codesign -d --entitlements - --xml "$APP" | plutil -p -
```

- [ ] The verify step prints `valid on disk` and `satisfies its Designated Requirement`.
- [ ] `Authority=Developer ID Application: <Name> (<TEAMID>)`, then `Developer ID Certification Authority`, then `Apple Root CA`.
- [ ] `TeamIdentifier=<TEAMID>`, `Identifier=com.fluxgate.agent`, and a secure `Timestamp=` is present.
- [ ] `flags=0x10000(runtime)` (hardened runtime), and **not** `adhoc`.
- [ ] Entitlements are exactly those in `tools/package-mac/entitlements.mac.plist`: `cs.allow-jit`, `cs.allow-unsigned-executable-memory`, `cs.disable-library-validation`, `network.client`, `network.server`, `device.audio-input`, `automation.apple-events`.
- [ ] The native modules are signed by the same team and match the arch:
  ```sh
  for f in $(find "$APP/Contents/Resources/app.asar.unpacked" -name "*.node"); do file "$f"; codesign -dv "$f" 2>&1 | grep TeamIdentifier; done
  ```
  Expect arm64 or x86_64 to match `<arch>`, and `TeamIdentifier=<TEAMID>`.

## 4. Notarization (each arch: the `.app` is done by the build; the dmg is done here)

electron-builder notarizes and staples the `.app`, then builds the dmg and zip from the stapled app. It does **not** sign or notarize the dmg itself, so do that now:

```sh
DMG=R/Fluxgate-<ver>-mac-<arch>.dmg
codesign --sign "<IDENTITY>" --timestamp "$DMG"
codesign --verify --verbose=2 "$DMG"
xcrun notarytool submit "$DMG" --keychain-profile "<PROFILE>" --wait      # note the submission id
xcrun notarytool log <submission-id> --keychain-profile "<PROFILE>" notary-<arch>.json
xcrun stapler staple "$DMG"
xcrun stapler validate "$DMG"
xcrun stapler validate "R/<mac-arm64|mac>/FluxgateAgent.app"
```

- [ ] `submit` ends with `status: Accepted`.
- [ ] The log JSON has `"status": "Accepted"` and an `"issues"` list that is empty or contains only warnings you have reviewed.
- [ ] `stapler validate` prints `The validate action worked!` for the dmg **and** the app.
- [ ] Keep `notary-arm64.json` and `notary-x64.json` with the release notes; they contain no secrets.

## 5. Gatekeeper (each arch)

```sh
spctl -a -vvv -t install "R/Fluxgate-<ver>-mac-<arch>.dmg"
spctl -a -vvv "R/<mac-arm64|mac>/FluxgateAgent.app"
syspolicy_check distribution "R/<mac-arm64|mac>/FluxgateAgent.app"
```

- [ ] dmg: `accepted`, `source=Notarized Developer ID`, origin `Developer ID Application: … (<TEAMID>)`.
  - If `-t install` reports the dmg is not an installer package, also run `spctl -a -vvv -t open --context context:primary-signature <dmg>`, which must report accepted.
- [ ] app: `accepted`, `source=Notarized Developer ID`.
- [ ] `syspolicy_check distribution` passes with no "Notary Ticket Missing" or other fatal errors.

## 6. Cold start (3 cold runs per arch; x64 runs under Rosetta on Apple Silicon)

Tool: `tools/package-mac/coldstart.mjs`. Each run:
- refuses to start unless `FLUXGATE_SITE_ORIGIN` is set to a loopback mock gateway (the app would otherwise fall back to the production site); the address is passed to the app explicitly;
- copies the app to a temp dir;
- uses a **fresh user-data dir** (`FLUXGATE_STUDIO_USER_DATA`) and a **pinned port** (default 47790, inside the app's 47760–47799 range, so no other local instance can collide);
- times main.js start, watchdog start, backend spawn, backend listening, `/api/v1/health` 200 (100 ms poll), loadURL and render, all from the app's `startup.log`;
- stops at `launch: application rendered` or a launch-recovery page.

Rosetta's translation cache can't be cleared without root, so cold runs work like this:
- **Run 1** uses the freshly built, signed app unmodified. It has never been launched, so it is genuinely cold.
- **Runs 2–3** use copies re-signed ad hoc with a unique identifier. That produces new Mach-O bytes, so there is no cached translation. These copies are for timing only.

**Keychain note:** the app keeps `FluxgateAgent Safe Storage` in the login keychain, bound to the signing identity. An ad-hoc re-signed copy triggers an access prompt that stalls the launch. `--reset-keychain-item` deletes the item before each run without reading its value. Use it only on a Mac with no personal Fluxgate Agent install, because that install would lose its saved sign-in.

```sh
node tools/mock-gateway/server.mjs --port 47811 --log coldstart-gateway.jsonl &   # loopback mock gateway
export FLUXGATE_SITE_ORIGIN=http://127.0.0.1:47811
node tools/package-mac/coldstart.mjs --app R/mac-arm64/FluxgateAgent.app --label arm64-<ver> --runs 3 --resign after-first --reset-keychain-item
node tools/package-mac/coldstart.mjs --app R/mac/FluxgateAgent.app       --label x64-<ver>   --runs 3 --resign after-first --reset-keychain-item
```

- [ ] Both commands exit 0, meaning every run rendered.
- [ ] arm64: `watchdog_used` is well under 30 s. Reference: about 2.2 s cold and warm on an M-series Mac, with main.js at about 2–4 s cold.
- [ ] x64: `translated: true`, and the startup log says `running under ARM64 translation (Rosetta); startup deadline 120 s`.
  - `watchdog_used` must be under 120 s. Reference: 31–36 s cold, with main.js at about 35–40 s because Rosetta translates Electron first. Warm runs use about 21–23 s.
- [ ] `health_200` is non-null in every run.
- [ ] Attach `release/mac/coldstart/*.jsonl`, plus the per-run `*.startup.log` and `*.stdout.log`, to the release notes. Record the load average shown.

## 7. SHA-256 and the `-latest-` copies

Files to publish (dmg only; the zips are only for future auto-update, §12):

| Versioned file | `-latest-` copy |
|---|---|
| `Fluxgate-<ver>-mac-arm64.dmg` | `Fluxgate-latest-mac-arm64.dmg` |
| `Fluxgate-<ver>-mac-x64.dmg` | `Fluxgate-latest-mac-x64.dmg` |
| `Fluxgate-Setup-<winver>-x64.exe` (existing, unchanged) | `Fluxgate-Setup-latest-x64.exe` (existing, unchanged) |

```sh
cd R && shasum -a 256 Fluxgate-<ver>-mac-arm64.dmg Fluxgate-<ver>-mac-x64.dmg | tee SHA256SUMS.mac.txt
stat -f "%z %N" Fluxgate-<ver>-mac-*.dmg       # sizes for the page (MB = bytes / 1048576, as the Windows "123 MB" is)
```

- [ ] Record the hashes and sizes. The server-side `SHA256SUMS.txt` is regenerated in §8 so that it holds the Windows lines unchanged plus four macOS lines (versioned and `-latest-` for each arch).

## 8. Upload and links

The server layout comes from fluxgate-server `deploy/nginx/fluxgate`:
- nginx serves `location ^~ /download/` from `/var/www/fluxgate/download/`;
- files go out as `application/octet-stream` with `Cache-Control: public, max-age=300`;
- the directory listing is off.

Uploads go over SSH, the same way as the Windows installer (fluxgate-server PR #5 and its README "Publish a static page"). Upload the files **before** changing the page.

The operator uses the release host they have already verified: an SSH config alias whose host key is in `known_hosts`. The examples call that alias `lightsail`. Keep strict host key checking on: never pass `StrictHostKeyChecking=no` or `UserKnownHostsFile=/dev/null`, and never accept a changed host key without checking it. The alias lives in the operator's own `~/.ssh/config`; don't copy its key path or address into scripts, logs or this file.

```sh
scp R/Fluxgate-<ver>-mac-arm64.dmg R/Fluxgate-<ver>-mac-x64.dmg lightsail:/tmp/
ssh lightsail
  D=/var/www/fluxgate/download; TS=$(date +%Y%m%d-%H%M%S)
  sudo cp $D/SHA256SUMS.txt /home/ubuntu/backups/SHA256SUMS.txt.$TS
  sudo cp /var/www/fluxgate/home.html /home/ubuntu/backups/home.html.$TS
  for a in arm64 x64; do
    sudo install -m 644 /tmp/Fluxgate-<ver>-mac-$a.dmg $D/Fluxgate-<ver>-mac-$a.dmg
    sudo install -m 644 $D/Fluxgate-<ver>-mac-$a.dmg  $D/Fluxgate-latest-mac-$a.dmg
  done
  cd $D && sha256sum Fluxgate-Setup-*-x64.exe Fluxgate-<ver>-mac-*.dmg Fluxgate-latest-mac-*.dmg | sudo tee SHA256SUMS.txt
  diff <(grep Setup /home/ubuntu/backups/SHA256SUMS.txt.$TS) <(grep Setup SHA256SUMS.txt) && echo "Windows lines unchanged"
  sha256sum -c SHA256SUMS.txt
```

- [ ] Windows lines are unchanged. Today both `Fluxgate-Setup-0.6.3-x64.exe` and `Fluxgate-Setup-latest-x64.exe` are `302651cc50250360b7e8f437db60522eedd29025cfe75a984082d5bbe400a2c5`.
- [ ] `sha256sum -c` reports OK for every line, and the macOS hashes match §7.

**Page edits** go in a fluxgate-server PR to `web/home.html` (and `docs/SITE-NAV.md`). Keep every Windows link and its text exactly as they are:
1. **Hero actions** (`<div class="actions">`, after the existing Windows button): add two labelled links.
   ```html
   <a class="btn plain" href="/download/Fluxgate-latest-mac-arm64.dmg" download>下载 macOS 版（Apple 芯片）</a>
   <a class="btn plain" href="/download/Fluxgate-latest-mac-x64.dmg" download>下载 macOS 版（Intel 芯片）</a>
   ```
2. **`os-line`:** keep `Windows 10/11 64 位 · v0.6.3 · 123 MB` and replace `macOS 版 <span class="soon-tag">即将推出</span>` with `macOS 13 或更高 · v<ver> · Apple 芯片 <arm64 MB> MB / Intel 芯片 <x64 MB> MB`. Add a short hint: 不确定是哪种芯片？点屏幕左上角苹果菜单 → 关于本机，查看“芯片”或“处理器”。
3. **Step 1 (下载客户端), the feature card "Windows 已支持，macOS 即将推出", and the FAQ "客户端支持哪些系统？":**
   - Replace "macOS 版即将推出" with the same two links (Apple 芯片 / Intel 芯片) and the version.
   - Add the first-launch note: macOS asks "是否确定要打开" for downloaded apps → click 打开.
   - Optionally update the lede to "用 Windows 或 macOS 客户端登录".
4. **`docs/SITE-NAV.md`:** add a row "Home: macOS download CTAs → `/download/Fluxgate-latest-mac-{arm64,x64}.dmg`".
5. Run `node --test tools/site-check` in fluxgate-server.

Deploy after review:
```sh
scp web/home.html lightsail:/tmp/fluxgate-home.html
ssh lightsail 'sudo install -m 644 /tmp/fluxgate-home.html /var/www/fluxgate/home.html'
```

No nginx change is required: `.dmg` downloads as octet-stream, and the links carry `download`. Optionally, later, extend the `.exe` attachment rule to `\.(exe|dmg)$` (run `nginx -t` before reloading).

## 9. Real download verification (each arch, from the public URLs)

```sh
for f in Fluxgate-latest-mac-arm64.dmg Fluxgate-latest-mac-x64.dmg Fluxgate-<ver>-mac-arm64.dmg Fluxgate-<ver>-mac-x64.dmg SHA256SUMS.txt Fluxgate-Setup-latest-x64.exe; do
  echo "== $f"; curl -sSI "https://fluxgate.tech/download/$f" | grep -iE "^HTTP|content-length|content-type"
done
```

- [ ] Every URL returns `HTTP/1.1 200`.
- [ ] Each dmg `Content-Length` equals its local size from §7.
- [ ] The Windows exe still returns `129365680` (or its current size), unchanged.
- [ ] Download each dmg the way users will, by clicking the new links on https://fluxgate.tech/#download **in Safari**. That sets the quarantine attribute; curl does not.
  ```sh
  xattr -p com.apple.quarantine ~/Downloads/Fluxgate-latest-mac-<arch>.dmg          # must exist
  shasum -a 256 ~/Downloads/Fluxgate-latest-mac-<arch>.dmg                           # == SHA256SUMS.txt line
  curl -sS https://fluxgate.tech/download/SHA256SUMS.txt | grep latest-mac-<arch>
  spctl -a -vvv -t install ~/Downloads/Fluxgate-latest-mac-<arch>.dmg               # accepted, Notarized Developer ID
  ```
- [ ] Open the dmg (double-click) and drag `FluxgateAgent.app` to Applications.
  - Use a test Mac or a test user if a personal install exists.
  - Confirm the copy still carries quarantine (`xattr -p com.apple.quarantine /Applications/FluxgateAgent.app`).
  - Then `spctl -a -vvv /Applications/FluxgateAgent.app` must report accepted with `source=Notarized Developer ID`.
- [ ] Launch from Finder. Only the standard "downloaded from the Internet — open?" confirmation may appear: no "cannot be opened", "damaged" or "unidentified developer" dialog.
  - The login screen renders, and `~/Library/Application Support/FluxgateAgent/logs/startup.log` shows `backend healthy` and `launch: application rendered`.
  - x64 (Rosetta): it also shows the 120 s deadline line; the first launch takes about a minute before the window appears.
- [ ] Quit. Relaunch once: there must be no Keychain prompt.

## 10. Rollback

- **Links first.** Restore the previous page; the files can then stay or go.
  ```sh
  ssh lightsail 'sudo install -m 644 /home/ubuntu/backups/home.html.<TS> /var/www/fluxgate/home.html'
  ```
  Or revert the fluxgate-server PR and redeploy `web/home.html`.
- **Files.** Move, don't delete, so the release can be restored:
  ```sh
  ssh lightsail 'D=/var/www/fluxgate/download; sudo mkdir -p /home/ubuntu/backups/mac-<ver> && \
    sudo mv $D/Fluxgate-<ver>-mac-*.dmg $D/Fluxgate-latest-mac-*.dmg /home/ubuntu/backups/mac-<ver>/ && \
    sudo install -m 644 /home/ubuntu/backups/SHA256SUMS.txt.<TS> $D/SHA256SUMS.txt'
  ```
- **Bad update of an existing macOS release.** Copy the previous versioned dmg back over `Fluxgate-latest-mac-<arch>.dmg`, regenerate `SHA256SUMS.txt` as in §8, and put the previous version and size back on the page.
- **Caches.** `/download/` is cached for up to 5 minutes (`max-age=300`). Recheck §9's `curl -I` after that.
- **Windows** files and links are never touched by these steps.
- **A shipped build that must stop running everywhere** can't be pulled back by removing files. That needs Apple to revoke the notarization ticket or the Developer ID certificate. Revoking the certificate breaks **every** build signed with it, so treat it as a last resort.

## 11. Release record

- [ ] Commit built, `<ver>`, `<IDENTITY>` and `<TEAMID>` (names only), notary submission IDs, SHA-256 values and sizes, cold-start JSONL for both arches, and the date of upload and of the page deploy.

## 12. Future: automatic updates (not part of this manual release)

These conditions must **all** be met before turning the in-app updater on (`apps/desktop/src/updater.ts`, a custom Ed25519-signed feed; not electron-updater or `latest-mac.yml`):

1. **Key pair.** An Ed25519 key pair generated by the owner. The private key stays off-repo, e.g. in the login keychain or a password manager under a fixed name such as "Fluxgate update signing key (ed25519)". Only the base64 SPKI public key is shared. Up to 4 public keys are accepted, which allows rotation.
2. **Feed tool.** A `sign-feed` script (not written yet), e.g. `tools/update-feed/sign-feed.mjs`. It builds `latest.json` and signs `canonicalJson({v:1, version, notes, platforms:{…path relative to baseUrl…}})` with the same logic as `feedSignaturePayload` in `apps/desktop/src/workbench/update-sources.ts`. Signatures go in `signatures: [{alg:"ed25519", keyId:"ed25519:<first 16 hex of sha256(SPKI DER)>", sig}]`.
3. **Build env.** Both vars must be set **before** `npm run build` (esbuild `define` in `apps/desktop/scripts/build.mjs`); both are required.
   - `FLUXGATE_UPDATE_SOURCES_JSON`, e.g. `{"sources":[{"id":"fluxgate","baseUrl":"https://fluxgate.tech/download/","feedUrl":"https://fluxgate.tech/download/latest.json"}]}`. Rules: https only, `feedUrl` under `baseUrl`, no query string, no redirects.
   - `FLUXGATE_UPDATE_PUBLIC_KEYS_JSON` = `{"keys":[{"spki":"<base64 SPKI>"}]}`.
   - Builds made without them can never auto-update: users have to install the first feed-enabled build by hand.
4. **Feed entries in `latest.json`** (served from `/var/www/fluxgate/download/latest.json`):
   - `"darwin-arm64": {"url":"https://fluxgate.tech/download/Fluxgate-<ver>-mac-arm64.zip","sha256":"…","size":…}`
   - `"darwin-x64": {"url":"https://fluxgate.tech/download/Fluxgate-<ver>-mac-x64.zip","sha256":"…","size":…}`
   - Optionally `"win32-x64"` with the NSIS exe and its `.blockmap`.
   - The zips are the `dist:mac` zips containing the signed, notarized and stapled `FluxgateAgent.app` at the root, uploaded next to the dmgs.
