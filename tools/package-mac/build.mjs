// Builds the macOS dmg + zip for Fluxgate Agent, one build per architecture (no universal build:
// better-sqlite3 and sharp ship per-arch native binaries, and the updater looks up
// feed.platforms["darwin-<arch>"]).
//
// Usage (from the repo root, on a Mac, after `npm install` and `npm run build`):
//   npm run dist:mac                 # arm64 + x64
//   npm run dist:mac -- --arch arm64 # one arch
//   node tools/package-mac/build.mjs --arch x64 --stage-only   # any OS: stage + install + verify the engine, no electron-builder
//
// Output: release/mac/release/Fluxgate-<version>-mac-<arch>.{dmg,zip}  (override the base dir with FLUXGATE_PACKAGE_DIR).
// The .app is named FluxgateAgent.app: the in-app macOS updater (apps/desktop/src/updater.ts) unzips the
// update zip and expects exactly that bundle name.
//
// Signing: ad-hoc ("-") by default, so the app runs locally but Gatekeeper rejects it after download.
// For a release set FLUXGATE_MAC_IDENTITY to the Developer ID Application identity name, and
// FLUXGATE_MAC_NOTARIZE=1 with electron-builder's notarization env (APPLE_KEYCHAIN_PROFILE, or
// APPLE_API_KEY/APPLE_API_KEY_ID/APPLE_API_ISSUER, or APPLE_ID/APPLE_APP_SPECIFIC_PASSWORD/APPLE_TEAM_ID).
//
// Bundled engine: @anthropic-ai/claude-agent-sdk-darwin-<arch> (the signed `claude` binary), pinned per arch by
// tools/package-mac/engine-lock.json, the root package-lock.json and the lock embedded in the desktop app; the
// tarball and the binary are verified before staging, build/runtime-manifest.json is generated for the start-up
// integrity check, the binary is excluded from electron-builder signing (its Anthropic signature and sha256 must
// stay), and the built app is re-verified (tools/package-mac/engine.mjs, tools/package-win/engine.mjs).
//
// The Windows packaging (tools/package-win) is independent of this script.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { assertEngineBinary, buildRuntimeManifest, checkPackageLock, tarballUrl, unpackVerifiedTarball, verifyDist } from "../package-win/engine.mjs";
import { embeddedMacLockProblems, engineSignIgnore, extractEmbeddedMacLock, readMacEngineLock, stagedEngineDependency, stagedInstallArgs } from "./engine.mjs";
import { MINIMUM_MACOS } from "./installer.mjs";
import { packagedFrontendDir } from "../frontend-dist.mjs";
import { assertPackagedKind } from "../build-kind.mjs";
import { assertDeclaredUpdateChannel, assertPatchedFrontend, assertStagedMain } from "../update-channel-check.mjs";

const argv = process.argv.slice(2);
// --stage-only: everything up to electron-builder (engine download + verification, staging, the cross-arch
// npm install, runtime manifest), so the staging can be checked before a macOS run.
const stageOnly = argv.includes("--stage-only");
if (process.platform !== "darwin" && !stageOnly) throw new Error("dist:mac must run on macOS (hdiutil, codesign)");
const root = path.resolve(import.meta.dirname, "..", "..");
const archArg = argv.includes("--arch") ? argv[argv.indexOf("--arch") + 1] : null;
const arches = archArg ? archArg.split(",") : ["arm64", "x64"];
for (const a of arches) if (a !== "arm64" && a !== "x64") throw new Error(`unsupported arch ${a}`);

const out = path.resolve(process.env.FLUXGATE_PACKAGE_DIR || path.join(root, "release", "mac"));
const releaseDir = path.join(out, "release");
const version = JSON.parse(fs.readFileSync(path.join(root, "apps/desktop/package.json"), "utf8")).version;
const pkgVersion = (name) => JSON.parse(fs.readFileSync(path.join(root, "node_modules", name, "package.json"), "utf8")).version;
const electronVersion = pkgVersion("electron");
for (const f of ["apps/desktop/dist/main.js", "apps/backend/build/backend.mjs", "apps/desktop/assets/tray-icon.png"]) {
  if (!fs.existsSync(path.join(root, f))) throw new Error(`${f} missing - run npm run build first`);
}
// Trust chain checks before anything is staged: engine-lock.json <-> package-lock.json <-> embedded lock.
const packageLock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"));
const mainText = fs.readFileSync(path.join(root, "apps/desktop/dist/main.js"), "utf8");
const engineLocks = {};
for (const arch of arches) {
  const lock = readMacEngineLock(arch);
  const problems = [...checkPackageLock(packageLock, lock), ...embeddedMacLockProblems(mainText, arch, lock)];
  if (problems.length) throw new Error(`darwin-${arch} engine lock disagrees:\n  ${problems.join("\n  ")}`);
  engineLocks[arch] = lock;
}
assertDeclaredUpdateChannel(root);
const kind = assertPackagedKind(root);
assertPatchedFrontend(root, spawnSync);
const identity = process.env.FLUXGATE_MAC_IDENTITY || "-";
const notarize = process.env.FLUXGATE_MAC_NOTARIZE === "1";
if (notarize && identity === "-") throw new Error("FLUXGATE_MAC_NOTARIZE=1 needs FLUXGATE_MAC_IDENTITY (Developer ID Application)");

const run = (cmd, args, opts = {}, attempts = 1) => {
  for (let i = 1; ; i++) {
    const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
    if (r.status === 0) return;
    if (i >= attempts) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status})`);
    console.warn(`${cmd} failed (${r.status}); retry ${i}/${attempts - 1}`);
  }
};

const buildres = path.join(out, "buildres");
fs.mkdirSync(buildres, { recursive: true });
const icon = path.join(buildres, "icon.png"); // 512x512; electron-builder converts it to icns
fs.copyFileSync(path.join(root, "apps/desktop/assets/tray-icon.png"), icon);
const entitlements = path.join(buildres, "entitlements.mac.plist");
fs.copyFileSync(path.join(import.meta.dirname, "entitlements.mac.plist"), entitlements);

const artifactName = `Fluxgate-\${version}${kind === "qa" ? "-qa" : ""}-mac-\${arch}.\${ext}`;
for (const arch of arches) {
  const engineLock = engineLocks[arch];
  const stage = path.join(out, arch, "app");
  fs.rmSync(stage, { recursive: true, force: true });
  // Fetch the exact locked tarball, check its npm integrity and the engine sha256/size, keep it for `npm install`.
  const engineWork = path.join(out, arch, "engine");
  fs.mkdirSync(engineWork, { recursive: true });
  const engineTgz = path.join(engineWork, path.basename(new URL(tarballUrl(engineLock)).pathname));
  if (!fs.existsSync(engineTgz)) {
    const res = await fetch(tarballUrl(engineLock), { redirect: "error" });
    if (!res.ok) throw new Error(`engine tarball download failed: HTTP ${res.status}`);
    fs.writeFileSync(engineTgz, Buffer.from(await res.arrayBuffer()));
  }
  unpackVerifiedTarball(engineTgz, engineLock, path.join(engineWork, "unpacked"));
  fs.mkdirSync(path.join(stage, "build"), { recursive: true });
  fs.cpSync(path.join(root, "apps/desktop/dist"), path.join(stage, "dist"), { recursive: true });
  assertStagedMain(root, path.join(stage, "dist"));
  fs.copyFileSync(path.join(root, "apps/backend/build/backend.mjs"), path.join(stage, "build/backend.mjs"));
  const pkg = {
    name: "fluxgate",
    productName: "FluxgateAgent",
    version,
    private: true,
    description: "Fluxgate desktop client",
    author: "Fluxgate",
    main: "dist/main.js",
    dependencies: {
      "better-sqlite3": pkgVersion("better-sqlite3"),
      sharp: pkgVersion("sharp")
    },
    // The verified local tarball (integrity checked above), so npm cannot substitute another build. Optional
    // so that npm applies --os/--cpu to it (an x64 engine staged on an arm64 Mac); see stagedEngineDependency.
    ...stagedEngineDependency(engineLock, path.relative(stage, engineTgz).split(path.sep).join("/")),
    devDependencies: { "electron-builder": "26.18.0", electron: electronVersion },
    build: {
      appId: "com.fluxgate.agent",
      productName: "FluxgateAgent",
      electronVersion,
      directories: { output: releaseDir, buildResources: buildres },
      files: ["dist/**", "build/**", "package.json", "node_modules/**"],
      asar: true,
      asarUnpack: ["node_modules/better-sqlite3/**", "node_modules/sharp/**", "node_modules/@img/**", `node_modules/${engineLock.package}/**`],
      npmRebuild: false,
      // fluxgate:// links; a qa build must not take them over from an installed Fluxgate.
      ...(kind === "qa" ? {} : { protocols: [{ name: "Fluxgate", schemes: ["fluxgate"] }] }),
      extraResources: [
        { from: packagedFrontendDir(root), to: "frontend" },
        { from: path.join(root, "resources/workspace-template"), to: "workspace-template" },
        { from: path.join(root, "resources/workbench-w5"), to: "workbench-w5" },
        { from: path.join(root, "resources/builtin-skills"), to: "builtin-skills" },
        { from: path.join(root, "resources/licenses"), to: "licenses" },
        { from: path.join(root, "apps/extension"), to: "extension" },
        { from: path.join(root, "apps/remote-host"), to: "fluxgate-remote-host" }
      ],
      mac: {
        target: [{ target: "dmg", arch: [arch] }, { target: "zip", arch: [arch] }],
        icon,
        category: "public.app-category.productivity",
        artifactName,
        identity,
        hardenedRuntime: true,
        gatekeeperAssess: false,
        entitlements,
        entitlementsInherit: entitlements,
        // Keep Anthropic's signature on the engine: re-signing would change the pinned sha256.
        signIgnore: [engineSignIgnore(engineLock)],
        notarize,
        minimumSystemVersion: `${MINIMUM_MACOS}.0`,
        extendInfo: {
          NSMicrophoneUsageDescription: "Fluxgate Agent uses the microphone for voice input.",
          NSAppleEventsUsageDescription: "Fluxgate Agent controls other apps when you use computer use."
        }
      },
      dmg: { artifactName }
    }
  };
  fs.writeFileSync(path.join(stage, "package.json"), JSON.stringify(pkg, null, 2));

  // --os/--cpu pull sharp's @img/sharp-darwin-<arch> + libvips for the target arch, not the host's.
  // --ignore-scripts: npm would compile better-sqlite3 (it has a binding.gyp) for Node instead of using the
  // binary it ships.
  run("npm", stagedInstallArgs(arch), {
    cwd: stage,
    shell: process.platform === "win32", // npm.cmd (--stage-only on Windows)
    env: { ...process.env, ELECTRON_SKIP_BINARY_DOWNLOAD: "1", npm_config_arch: arch }
  });
  // better-sqlite3 ships one Node-API binary per platform, which Electron loads as it is (natives.cjs proves it below).
  const sqliteBinary = path.join(stage, "node_modules", "better-sqlite3", "prebuilds", `darwin-${arch}.node`);
  if (!fs.existsSync(sqliteBinary)) throw new Error(`better-sqlite3 has no binary for darwin-${arch}: ${sqliteBinary}`);
  // Re-check the installed engine and generate the start-up integrity manifest from it.
  const stagedEngine = path.join(stage, "node_modules", ...engineLock.package.split("/"));
  assertEngineBinary(path.join(stagedEngine, engineLock.engine.file), engineLock);
  fs.writeFileSync(path.join(stage, "build", "runtime-manifest.json"), JSON.stringify(buildRuntimeManifest(stagedEngine, engineLock), null, 2));
  if (stageOnly) { console.log(`darwin-${arch} staged in ${stage}: engine installed and verified`); continue; }
  run("npx", ["electron-builder", "--mac", "dmg", "zip", `--${arch}`, "--publish", "never"], {
    cwd: stage,
    env: { ...process.env, ...(identity === "-" ? { CSC_IDENTITY_AUTO_DISCOVERY: "false" } : {}) }
  });
}
// Post-build: manifest in app.asar, embedded lock, engine-lock.json and the unpacked binary must agree.
for (const arch of stageOnly ? [] : arches) {
  const app = path.join(releaseDir, arch === "arm64" ? "mac-arm64" : "mac", "FluxgateAgent.app");
  const problems = verifyDist(path.join(app, "Contents", "Resources"), engineLocks[arch], { extractEmbedded: (text) => extractEmbeddedMacLock(text, arch) });
  if (problems.length) throw new Error(`darwin-${arch} packaged engine check failed:\n  ${problems.join("\n  ")}`);
  console.log(`darwin-${arch} packaged engine check: ok`);
  // The packaged executable, as plain Node (no window), opens a database and an image through app.asar.
  // The x64 app runs under Rosetta on an Apple Silicon Mac.
  const natives = spawnSync(path.join(app, "Contents", "MacOS", "FluxgateAgent"), [path.join(root, "tools", "package-win", "natives.cjs"), path.join(app, "Contents", "Resources", "app.asar")], {
    encoding: "utf8", timeout: 180_000, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }
  });
  process.stdout.write(`${natives.stdout ?? ""}${natives.stderr ?? ""}`);
  if (natives.status !== 0) throw new Error(`darwin-${arch}: the packaged app cannot load its native modules (exit ${natives.status ?? natives.error?.message ?? natives.signal})`);
}
console.log(`\nArtifacts in ${releaseDir}`);
