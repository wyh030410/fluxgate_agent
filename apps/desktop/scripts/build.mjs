// Builds dist/main.js + dist/preload.js (CJS, electron external) like the shipped app.
//
// Update channel: the original build injected the update feed and the Ed25519 update
// signing public keys through esbuild `define` (__FLUXGATE_UPDATE_SOURCES__ /
// __FLUXGATE_UPDATE_PUBLIC_KEYS__).  They are configuration here:
//   FLUXGATE_UPDATE_SOURCES_JSON      e.g. {"sources":[{"id":"fluxgate","baseUrl":"https://…/","feedUrl":"https://…/latest.json"}]}
//   FLUXGATE_UPDATE_PUBLIC_KEYS_JSON  e.g. {"keys":[{"spki":"<base64 SPKI>"}]}
// When unset the constants are left undefined and the updater stays disabled.
import { build } from "esbuild";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const define = {};
for (const [name, envKey] of [["__FLUXGATE_UPDATE_SOURCES__", "FLUXGATE_UPDATE_SOURCES_JSON"], ["__FLUXGATE_UPDATE_PUBLIC_KEYS__", "FLUXGATE_UPDATE_PUBLIC_KEYS_JSON"]]) {
  const raw = process.env[envKey];
  if (raw) define[name] = JSON.stringify(JSON.parse(raw));
}
const common = { absWorkingDir: root, bundle: true, platform: "node", format: "cjs", external: ["electron", "better-sqlite3", "sharp"], target: "node22", define, logLevel: "warning" };
await Promise.all([
  build({ ...common, entryPoints: ["src/main.ts"], outfile: "dist/main.js" }),
  build({ ...common, entryPoints: ["src/preload.ts"], outfile: "dist/preload.js" })
]);

// Runtime assets main.js loads from its own directory.
import fs from "node:fs";
fs.copyFileSync(path.join(root, "starting.html"), path.join(root, "dist", "starting.html"));
for (const f of fs.readdirSync(path.join(root, "assets"))) fs.copyFileSync(path.join(root, "assets", f), path.join(root, "dist", f));
