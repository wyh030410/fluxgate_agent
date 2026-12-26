// Builds the Windows NSIS installer for Fluxgate (unsigned).
//
// Usage (from the repo root, after `npm install` and `npm run build`):
//   npm run dist:win
//
// Prerequisites: the Electron binary in node_modules/electron/dist (see docs/RECONSTRUCTION-NOTES.md),
// network access for npm / electron-builder tool downloads.
// Output: release/win/release/Fluxgate-Setup-<version>-x64.exe, for a qa build (FLUXGATE_BUILD_KIND=qa)
// Fluxgate-Setup-<version>-qa-<commit>-x64.exe  (override the base dir with FLUXGATE_PACKAGE_DIR).
// FLUXGATE_PACKAGE_SKIP_RUN=1 leaves out the last check, which executes the packaged Fluxgate.exe (not on CI).
//
// Bundled engine: @anthropic-ai/claude-agent-sdk-win32-x64 (claude.exe), pinned by tools/package-win/engine-lock.json and
// the root package-lock.json, verified against both before staging; build/runtime-manifest.json is generated for the
// start-up integrity check and the final output is re-verified (tools/package-win/engine.mjs, docs/RELEASE-WINDOWS.md).
//
// The packaged app is staged in <out>/app (dist + build/backend.mjs + production node_modules) so the
// native modules better-sqlite3 and sharp can be unpacked from the asar. Both ship Node-API binaries, which
// Electron loads as they are; the packaged Fluxgate.exe itself loads and uses them at the end (natives.cjs).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { assertDeclaredUpdateChannel, assertPatchedFrontend, assertStagedMain } from "../update-channel-check.mjs";
import { packagedFrontendDir } from "../frontend-dist.mjs";
import { assertPackagedKind, kindOfPackage } from "../build-kind.mjs";
import { createRequire } from "node:module";
import { buildRuntimeManifest, checkPackageLock, readEngineLock, tarballUrl, unpackVerifiedTarball, verifyDist, assertEngineBinary, extractEmbeddedLock, embeddedLockProblems } from "./engine.mjs";

const root = path.resolve(import.meta.dirname, "..", "..");
const require = createRequire(path.join(root, "package.json"));
const out = path.resolve(process.env.FLUXGATE_PACKAGE_DIR || path.join(root, "release", "win"));
const stage = path.join(out, "app");
const version = JSON.parse(fs.readFileSync(path.join(root, "apps/desktop/package.json"), "utf8")).version;
const pkgVersion = (name) => JSON.parse(fs.readFileSync(path.join(root, "node_modules", name, "package.json"), "utf8")).version;
const electronVersion = pkgVersion("electron");
const electronDist = path.join(root, "node_modules", "electron", "dist");
if (!fs.existsSync(path.join(electronDist, "electron.exe"))) throw new Error(`Electron binary missing: ${electronDist}`);
for (const f of ["apps/desktop/dist/main.js", "apps/backend/build/backend.mjs", "apps/desktop/assets/tray-icon.ico"]) {
  if (!fs.existsSync(path.join(root, f))) throw new Error(`${f} missing - run npm run build first`);
}
assertDeclaredUpdateChannel(root);
const kind = assertPackagedKind(root);
assertPatchedFrontend(root, spawnSync);

// Trust chain checks before anything is staged: engine-lock.json <-> package-lock.json <-> embedded lock.
const engineLock = readEngineLock();
const lockProblems = [
  ...checkPackageLock(JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8")), engineLock),
  ...embeddedLockProblems(extractEmbeddedLock(fs.readFileSync(path.join(root, "apps/desktop/dist/main.js"), "utf8")), engineLock)
];
if (lockProblems.length) throw new Error(`engine lock disagrees:\n  ${lockProblems.join("\n  ")}`);

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status})`);
};

fs.rmSync(stage, { recursive: true, force: true });
// Fetch the exact locked tarball, check its npm integrity and the engine sha256/size, keep it for `npm install`.
const engineWork = path.join(out, "engine");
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
const icon = path.join(out, "buildres", "icon.ico");
fs.mkdirSync(path.dirname(icon), { recursive: true });
fs.copyFileSync(path.join(root, "apps/desktop/assets/tray-icon.ico"), icon);

// A qa installer names itself and its commit, so that nobody takes it for a release. Nothing reads the name.
const commit = () => {
  const r = spawnSync("git", ["rev-parse", "--short=7", "HEAD"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error("a qa package needs the git commit it is built from");
  return r.stdout.trim();
};
const installerBase = `Fluxgate-Setup-${version}${kind === "qa" ? `-qa-${commit()}` : ""}-x64`;
const artifactName = `${installerBase}.\${ext}`;
const pkg = {
  name: "fluxgate",
  productName: "Fluxgate",
  version,
  private: true,
  description: "Fluxgate desktop client",
  author: "Fluxgate",
  main: "dist/main.js",
  dependencies: {
    "better-sqlite3": pkgVersion("better-sqlite3"),
    sharp: pkgVersion("sharp"),
    // The verified local tarball (integrity checked above), so npm cannot substitute another build.
    [engineLock.package]: `file:${path.relative(stage, engineTgz).split(path.sep).join("/")}`
  },
  devDependencies: { "electron-builder": "26.18.0", electron: electronVersion },
  build: {
    appId: "com.fluxgate.agent",
    productName: "Fluxgate",
    executableName: "Fluxgate",
    electronVersion,
    electronDist,
    directories: { output: path.join(out, "release"), buildResources: path.dirname(icon) },
    files: ["dist/**", "build/**", "package.json", "node_modules/**"],
    asar: true,
    asarUnpack: ["node_modules/better-sqlite3/**", "node_modules/sharp/**", "node_modules/@img/**", `node_modules/${engineLock.package}/**`],
    npmRebuild: false,
    extraResources: [
      { from: packagedFrontendDir(root), to: "frontend" },
      { from: path.join(root, "resources/workspace-template"), to: "workspace-template" },
      { from: path.join(root, "resources/workbench-w5"), to: "workbench-w5" },
      { from: path.join(root, "resources/builtin-skills"), to: "builtin-skills" },
      { from: path.join(root, "resources/licenses"), to: "licenses" },
      { from: path.join(root, "apps/extension"), to: "extension" },
      { from: path.join(root, "apps/remote-host"), to: "fluxgate-remote-host" }
    ],
    win: { target: [{ target: "nsis", arch: ["x64"] }], icon, artifactName },
    nsis: {
      oneClick: false,
      perMachine: false,
      allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true,
      createStartMenuShortcut: true,
      shortcutName: "Fluxgate",
      installerIcon: icon,
      uninstallerIcon: icon,
      installerHeaderIcon: icon,
      artifactName
    }
  }
};
fs.writeFileSync(path.join(stage, "package.json"), JSON.stringify(pkg, null, 2));

// No package scripts: npm would compile better-sqlite3 (it has a binding.gyp) for Node instead of using the
// binary it ships.
run("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--os", "win32", "--cpu", "x64"], { cwd: stage, env: { ...process.env, ELECTRON_SKIP_BINARY_DOWNLOAD: "1" } });
// Re-check the installed engine and generate the start-up integrity manifest from it.
const stagedEngine = path.join(stage, "node_modules", ...engineLock.package.split("/"));
assertEngineBinary(path.join(stagedEngine, engineLock.engine.file), engineLock);
fs.writeFileSync(path.join(stage, "build", "runtime-manifest.json"), JSON.stringify(buildRuntimeManifest(stagedEngine, engineLock), null, 2));
run("npx", ["electron-builder", "--win", "nsis", "--x64", "--publish", "never"], { cwd: stage, env: { ...process.env, CSC_IDENTITY_AUTO_DISCOVERY: "false" } });
// Post-build: manifest in app.asar, embedded lock, engine-lock.json and the unpacked files must agree.
const distProblems = verifyDist(path.join(out, "release", "win-unpacked", "resources"), engineLock);
if (distProblems.length) throw new Error(`packaged engine check failed:\n  ${distProblems.join("\n  ")}`);
console.log("packaged engine check: ok");
const packagedKind = kindOfPackage(path.join(out, "release", "win-unpacked", "resources", "app.asar"));
if (packagedKind !== kind) throw new Error(`packaged a ${packagedKind} build instead of ${kind}`);
// The packaged executable, as plain Node (no window), opens a database and an image through app.asar.
if (process.env.FLUXGATE_PACKAGE_SKIP_RUN === "1" && !process.env.CI) {
  console.log("packaged native modules: NOT CHECKED (FLUXGATE_PACKAGE_SKIP_RUN=1); the package-win workflow run of this commit has to show it");
} else {
  const natives = spawnSync(path.join(out, "release", "win-unpacked", "Fluxgate.exe"), [path.join(import.meta.dirname, "natives.cjs"), path.join(out, "release", "win-unpacked", "resources", "app.asar")], {
    encoding: "utf8", windowsHide: true, timeout: 60_000, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }
  });
  process.stdout.write(`${natives.stdout ?? ""}${natives.stderr ?? ""}`);
  if (natives.status !== 0) throw new Error(`the packaged app cannot load its native modules (exit ${natives.status ?? natives.error?.message ?? natives.signal})`);
}
console.log(`\nInstaller: ${path.join(out, "release", `${installerBase}.exe`)}`);