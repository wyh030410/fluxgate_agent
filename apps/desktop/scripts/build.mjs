// Builds dist/main.js + dist/preload.js (CJS, electron external) like the shipped app.
//
// Update channel: the update feed and the Ed25519 feed signing public keys are compiled in through
// esbuild `define` (__FLUXGATE_UPDATE_SOURCES__ / __FLUXGATE_UPDATE_PUBLIC_KEYS__); the packaged app
// never reads them from the environment at run time. A build declares its channel explicitly:
//   FLUXGATE_UPDATE_CHANNEL=disabled   no in-app update check ("download from the site" message);
//                                      neither variable below may be set.
//   FLUXGATE_UPDATE_CHANNEL=enabled    both variables are required and must be valid:
//     FLUXGATE_UPDATE_SOURCES_JSON      {"sources":[{"id":"fluxgate","baseUrl":"https://fluxgate.tech/download/","feedUrl":"https://fluxgate.tech/download/latest.json"}]}
//     FLUXGATE_UPDATE_PUBLIC_KEYS_JSON  {"keys":[{"spki":"<base64 SPKI DER of the Ed25519 public key>"}]}
//   (unset)                            development / CI build: allowed without the two variables,
//                                      recorded as "undeclared"; the packaging scripts
//                                      (tools/package-win, tools/package-mac) refuse such a build.
// Setting only one of the two variables, or a value that does not parse, always fails the build.
// The r3 release was built with nothing set and silently shipped with the updater off.
// The result is written to dist/update-channel.json for the packaging scripts.
import { build } from "esbuild";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildKind, buildKindDefine } from "../../../tools/build-kind.mjs";

const root = path.resolve(import.meta.dirname, "..");
const fail = (msg) => { console.error(`desktop build: ${msg}`); process.exit(1); };

async function loadUpdateSources() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-desktop-build-"));
  const out = path.join(dir, "update-sources.mjs");
  await build({ entryPoints: [path.join(root, "src/workbench/update-sources.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
  try { return await import(pathToFileURL(out).href); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

export async function resolveUpdateChannel(env) {
  const declared = (env.FLUXGATE_UPDATE_CHANNEL ?? "").trim();
  const sourcesRaw = env.FLUXGATE_UPDATE_SOURCES_JSON?.trim() || "";
  const keysRaw = env.FLUXGATE_UPDATE_PUBLIC_KEYS_JSON?.trim() || "";
  if (declared && declared !== "enabled" && declared !== "disabled") throw new Error(`FLUXGATE_UPDATE_CHANNEL must be "enabled" or "disabled", got "${declared}"`);
  if (!!sourcesRaw !== !!keysRaw) throw new Error("set both FLUXGATE_UPDATE_SOURCES_JSON and FLUXGATE_UPDATE_PUBLIC_KEYS_JSON, or neither");
  if (declared === "disabled") {
    if (sourcesRaw) throw new Error("FLUXGATE_UPDATE_CHANNEL=disabled, but the update source variables are set");
    return { channel: "disabled", define: {} };
  }
  if (!sourcesRaw) {
    if (declared === "enabled") throw new Error("FLUXGATE_UPDATE_CHANNEL=enabled needs FLUXGATE_UPDATE_SOURCES_JSON and FLUXGATE_UPDATE_PUBLIC_KEYS_JSON");
    return { channel: "undeclared", define: {} };
  }
  if (declared !== "enabled") throw new Error("the update source variables are set; declare FLUXGATE_UPDATE_CHANNEL=enabled");
  let sources, keys;
  try { sources = JSON.parse(sourcesRaw); } catch { throw new Error("FLUXGATE_UPDATE_SOURCES_JSON is not valid JSON"); }
  try { keys = JSON.parse(keysRaw); } catch { throw new Error("FLUXGATE_UPDATE_PUBLIC_KEYS_JSON is not valid JSON"); }
  const us = await loadUpdateSources();
  const parsed = us.parseUpdateSources(sources);
  if (parsed.problems.length || !parsed.sources.length) throw new Error(`FLUXGATE_UPDATE_SOURCES_JSON: ${parsed.problems.join("; ") || "no source"}`);
  const parsedKeys = us.parseUpdatePublicKeys(keys);
  if (!parsedKeys.length || parsedKeys.length !== (keys?.keys?.length ?? 0)) throw new Error("FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: every entry must be a base64 Ed25519 SPKI (at most 4)");
  return {
    channel: "enabled",
    sources: parsed.sources.map((s) => s.id),
    feedUrls: parsed.sources.map((s) => s.feedUrl),
    keyIds: parsedKeys.map((k) => k.id),
    spkis: keys.keys.map((k) => k.spki),
    define: { __FLUXGATE_UPDATE_SOURCES__: JSON.stringify(sources), __FLUXGATE_UPDATE_PUBLIC_KEYS__: JSON.stringify(keys) }
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  // A stale record must never describe a new main.js: drop it first, write it only after both bundles built.
  const recordFile = path.join(root, "dist", "update-channel.json");
  fs.rmSync(recordFile, { force: true });
  let update, kind;
  try { kind = buildKind(); } catch (err) { fail(err.message); }
  try { update = await resolveUpdateChannel(process.env); } catch (err) { fail(err.message); }
  const common = { absWorkingDir: root, bundle: true, platform: "node", format: "cjs", external: ["electron", "better-sqlite3", "sharp"], target: "node22", define: { ...update.define, ...buildKindDefine(kind) }, logLevel: "warning" };
  await Promise.all([
    build({ ...common, entryPoints: ["src/main.ts"], outfile: "dist/main.js" }),
    build({ ...common, entryPoints: ["src/preload.ts"], outfile: "dist/preload.js" })
  ]);

  // Runtime assets main.js loads from its own directory.
  fs.copyFileSync(path.join(root, "starting.html"), path.join(root, "dist", "starting.html"));
  for (const f of fs.readdirSync(path.join(root, "assets"))) fs.copyFileSync(path.join(root, "assets", f), path.join(root, "dist", f));
  const { define, ...record } = update;
  record.mainSha256 = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, "dist", "main.js"))).digest("hex");
  fs.writeFileSync(recordFile, JSON.stringify(record) + "\n");
  console.log(`desktop build: kind ${kind}; update channel ${update.channel}${update.channel === "enabled" ? ` (sources ${update.sources.join(", ")}; keys ${update.keyIds.join(", ")})` : ""}`);
}
