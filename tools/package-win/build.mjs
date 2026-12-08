// Builds the Windows NSIS installer for Fluxgate (unsigned).
//
// Usage (from the repo root, after `npm install` and `npm run build`):
//   npm run dist:win
//
// Prerequisites: the Electron binary in node_modules/electron/dist (see docs/RECONSTRUCTION-NOTES.md),
// network access for npm / prebuild-install / electron-builder tool downloads.
// Output: release/win/release/Fluxgate-Setup-<version>-x64.exe  (override the base dir with FLUXGATE_PACKAGE_DIR).
//
// The packaged app is staged in <out>/app (dist + build/backend.mjs + production node_modules) so the
// native modules better-sqlite3 (Electron ABI via prebuild-install) and sharp can be unpacked from the asar.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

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

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status})`);
};

fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(path.join(stage, "build"), { recursive: true });
fs.cpSync(path.join(root, "apps/desktop/dist"), path.join(stage, "dist"), { recursive: true });
fs.copyFileSync(path.join(root, "apps/backend/build/backend.mjs"), path.join(stage, "build/backend.mjs"));
const icon = path.join(out, "buildres", "icon.ico");
fs.mkdirSync(path.dirname(icon), { recursive: true });
fs.copyFileSync(path.join(root, "apps/desktop/assets/tray-icon.ico"), icon);

const artifactName = "Fluxgate-Setup-${version}-x64.${ext}";
const pkg = {
  name: "fluxgate",
  productName: "Fluxgate",
  version,
  private: true,
  description: "Fluxgate desktop client",
  author: "Fluxgate",
  main: "dist/main.js",
  dependencies: { "better-sqlite3": pkgVersion("better-sqlite3"), sharp: pkgVersion("sharp") },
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

run("npm", ["install", "--no-audit", "--no-fund"], { cwd: stage, env: { ...process.env, ELECTRON_SKIP_BINARY_DOWNLOAD: "1" } });
// better-sqlite3 must be the Electron-ABI build inside the backend utilityProcess.
run("node", [path.join("..", "prebuild-install", "bin.js"), "--runtime", "electron", "--target", electronVersion, "--arch", "x64", "--platform", "win32"], {
  cwd: path.join(stage, "node_modules", "better-sqlite3")
});
run("npx", ["electron-builder", "--win", "nsis", "--x64", "--publish", "never"], { cwd: stage, env: { ...process.env, CSC_IDENTITY_AUTO_DISCOVERY: "false" } });
console.log(`\nInstaller: ${path.join(out, "release", `Fluxgate-Setup-${version}-x64.exe`)}`);