// Builds the macOS dmg + zip for Fluxgate Agent, one build per architecture (no universal build:
// better-sqlite3 and sharp ship per-arch native binaries, and the updater looks up
// feed.platforms["darwin-<arch>"]).
//
// Usage (from the repo root, on a Mac, after `npm install` and `npm run build`):
//   npm run dist:mac                 # arm64 + x64
//   npm run dist:mac -- --arch arm64 # one arch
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
// The Windows packaging (tools/package-win) is independent of this script.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { assertDeclaredUpdateChannel, assertPatchedFrontend, assertStagedMain } from "../update-channel-check.mjs";

if (process.platform !== "darwin") throw new Error("dist:mac must run on macOS (hdiutil, codesign)");
const root = path.resolve(import.meta.dirname, "..", "..");
const argv = process.argv.slice(2);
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
assertDeclaredUpdateChannel(root);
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

const artifactName = "Fluxgate-${version}-mac-${arch}.${ext}";
for (const arch of arches) {
  const stage = path.join(out, arch, "app");
  fs.rmSync(stage, { recursive: true, force: true });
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
    dependencies: { "better-sqlite3": pkgVersion("better-sqlite3"), sharp: pkgVersion("sharp") },
    devDependencies: { "electron-builder": "26.18.0", electron: electronVersion },
    build: {
      appId: "com.fluxgate.agent",
      productName: "FluxgateAgent",
      electronVersion,
      directories: { output: releaseDir, buildResources: buildres },
      files: ["dist/**", "build/**", "package.json", "node_modules/**"],
      asar: true,
      asarUnpack: ["node_modules/better-sqlite3/**", "node_modules/sharp/**", "node_modules/@img/**"],
      npmRebuild: false,
      extraResources: [
        { from: path.join(root, "apps/frontend/prebuilt"), to: "frontend" },
        { from: path.join(root, "resources/workspace-template"), to: "workspace-template" },
        { from: path.join(root, "resources/workbench-w5"), to: "workbench-w5" },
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
        notarize,
        minimumSystemVersion: "11.0",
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
  // --ignore-scripts: better-sqlite3's own install would fetch a Node-ABI build (or run node-gyp);
  // it is replaced by the Electron-ABI prebuild right below.
  run("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--os=darwin", `--cpu=${arch}`], {
    cwd: stage,
    env: { ...process.env, ELECTRON_SKIP_BINARY_DOWNLOAD: "1", npm_config_arch: arch }
  });
  // better-sqlite3 must be the Electron-ABI build for the target arch (backend utilityProcess).
  run("node", [path.join("..", "prebuild-install", "bin.js"), "--runtime", "electron", "--target", electronVersion, "--arch", arch, "--platform", "darwin"], {
    cwd: path.join(stage, "node_modules", "better-sqlite3")
  }, 3); // downloads from GitHub releases
  run("npx", ["electron-builder", "--mac", "dmg", "zip", `--${arch}`, "--publish", "never"], {
    cwd: stage,
    env: { ...process.env, ...(identity === "-" ? { CSC_IDENTITY_AUTO_DISCOVERY: "false" } : {}) }
  });
}
console.log(`\nArtifacts in ${releaseDir}`);
