#!/usr/bin/env node
// Hidden UI acceptance run: starts the desktop app through tools/smoke/ui/hidden-main.cjs (every
// window hidden, openExternal intercepted) against a loopback site, runs one scenario, then checks
// that nothing connected anywhere but loopback.
//
// Usage: node tools/smoke/ui/run.mjs --scenario <file.cjs> --user-data <dir> --electron-sqlite <node>
//        [--open-external fail] [--timeout 180] [--work <dir for logs, default: next to user data>]
//        [--gateway]  start tools/mock-gateway/server.mjs on loopback and use it as FLUXGATE_SITE_ORIGIN;
//                     scenarios reach its control endpoints through FLUXGATE_UI_GATEWAY
//        [--packaged <dir>]  run the packaged app in <dir> (a scratch copy of win-unpacked or of the extracted
//                     installer, below the scratch root) instead of the repository's build. Its own files are
//                     used as they are, including better-sqlite3; only resources/app (the harness entry, which
//                     Electron prefers to app.asar) is added and removed again.
// FLUXGATE_SITE_ORIGIN must be a loopback address (tools/smoke/site-guard.mjs); unset means an
// unreachable loopback port. The user-data directory is kept (reuse it to run against a prepared
// synthetic profile). Exit code 0 only if every scenario check passed and no non-loopback target
// was contacted.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { loopbackSiteOrigin } from "../site-guard.mjs";
import { startMockGateway } from "../../mock-gateway/server.mjs";
import { assertScratchPath } from "./paths.mjs";
import { readAsarFile } from "../../package-win/engine.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const scenario = opt("--scenario") && path.resolve(opt("--scenario"));
// Only below the scratch root (tools/smoke/ui/paths.mjs): never the real app data or an installed app.
let userData, work, packaged;
try {
  userData = assertScratchPath(opt("--user-data"), "--user-data");
  work = assertScratchPath(opt("--work", `${userData}-run`), "--work");
  packaged = opt("--packaged") ? assertScratchPath(opt("--packaged"), "--packaged") : null;
} catch (e) { console.error(e.message); process.exit(2); }
const timeoutSec = Number(opt("--timeout", "180"));
const sqlite = packaged ? null : opt("--electron-sqlite");
// --gateway-port keeps the same site origin across launches of one profile; --gateway-mode "k=v&k=v"
// sets the mock's starting mode (e.g. api=502 for a gateway outage at start-up).
const gateway = args.includes("--gateway") ? await startMockGateway({ port: Number(opt("--gateway-port", "0")), mode: Object.fromEntries(new URLSearchParams(opt("--gateway-mode", ""))) }) : null;
const site = loopbackSiteOrigin(gateway ? { FLUXGATE_SITE_ORIGIN: gateway.origin } : process.env);
fs.mkdirSync(userData, { recursive: true });
fs.mkdirSync(work, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const files = {
  outbound: path.join(work, `outbound-${stamp}.jsonl`),
  netlog: path.join(work, `netlog-${stamp}.json`),
  result: path.join(work, `result-${stamp}.json`),
  log: path.join(work, `electron-${stamp}.log`)
};

// A throwaway Electron app directory whose package.json names the real desktop app/version.
const desktopPkg = JSON.parse(fs.readFileSync(path.join(repo, "apps/desktop/package.json"), "utf8"));
const appDir = packaged ? path.join(packaged, "resources", "app") : path.join(work, "app");
const packagedAsar = packaged && path.join(packaged, "resources", "app.asar");
fs.mkdirSync(appDir, { recursive: true });
const packagedPkg = packaged && JSON.parse(readAsarFile(packagedAsar, "package.json").toString("utf8"));
fs.writeFileSync(path.join(appDir, "package.json"), JSON.stringify(packaged ? { name: packagedPkg.name, productName: packagedPkg.productName, version: packagedPkg.version, main: "index.cjs" } : { name: "fluxgate-agent-desktop", productName: desktopPkg.build?.productName || "Fluxgate Agent", version: desktopPkg.version, main: "index.cjs" }, null, 1));
fs.writeFileSync(path.join(appDir, "index.cjs"), `require(${JSON.stringify(path.join(repo, "tools/smoke/ui/hidden-main.cjs"))});\n`);

// better-sqlite3 for Electron's ABI: the harness's own copy of the binary under <work>/sqlite-electron;
// the backend utility process loads it in place of the package's binary (sqlite-redirect.mjs patches
// process.dlopen). The repository's shared node_modules binary is never touched.
let sqliteBinary = null;
if (sqlite) {
  fs.mkdirSync(path.join(work, "sqlite-electron"), { recursive: true });
  sqliteBinary = path.join(work, "sqlite-electron", "better_sqlite3.node");
  fs.copyFileSync(path.resolve(sqlite), sqliteBinary);
}
const repoBinary = path.join(repo, "node_modules/better-sqlite3/build/Release/better_sqlite3.node");
const repoBinaryBefore = fs.existsSync(repoBinary) ? fs.statSync(repoBinary).size + ":" + fs.statSync(repoBinary).mtimeMs : null;
const tmp = path.join(work, "tmp");
fs.mkdirSync(tmp, { recursive: true });
const env = {
  ...process.env,
  FLUXGATE_SITE_ORIGIN: site,
  FLUXGATE_STUDIO_USER_DATA: userData,
  FLUXGATE_SMOKE_OUTBOUND_LOG: files.outbound,
  FLUXGATE_UI_NETLOG: files.netlog,
  FLUXGATE_UI_RESULT: files.result,
  FLUXGATE_UI_OPEN_EXTERNAL: opt("--open-external", "ok"),
  ELECTRON_ENABLE_LOGGING: "1",
  TEMP: tmp,
  TMP: tmp
};
if (args.includes("--no-safe-storage")) env.FLUXGATE_UI_NO_SAFE_STORAGE = "1"; else delete env.FLUXGATE_UI_NO_SAFE_STORAGE;
if (scenario) env.FLUXGATE_UI_SCENARIO = scenario; else delete env.FLUXGATE_UI_SCENARIO;
if (packaged) env.FLUXGATE_UI_PACKAGED_ASAR = packagedAsar; else delete env.FLUXGATE_UI_PACKAGED_ASAR;
if (gateway) env.FLUXGATE_UI_GATEWAY = gateway.origin; else delete env.FLUXGATE_UI_GATEWAY;
if (sqliteBinary) env.FLUXGATE_UI_SQLITE_BINARY = sqliteBinary; else delete env.FLUXGATE_UI_SQLITE_BINARY;
// --engine-verified: a source run has no packaged engine manifest to check, so the backend refuses to
// start the bundled engine (ENGINE_INTEGRITY_FAILED runtime_unchecked). Like the backend repro scripts,
// declare it verified for scenarios that run real turns (against the loopback mock only).
if (args.includes("--engine-verified")) env.FLUXGATE_WORKBENCH_RUNTIME_STATE = "verified";
const electron = packaged ? path.join(packaged, "Fluxgate.exe") : path.join(repo, "node_modules/electron/dist/electron.exe");
const child = spawn(electron, packaged ? [] : [appDir], { cwd: repo, env, stdio: ["ignore", "pipe", "pipe"] });
const out = fs.createWriteStream(files.log);
child.stdout.pipe(out);
child.stderr.pipe(out);
const code = await Promise.race([
  new Promise((r) => child.on("exit", (c) => r(c))),
  new Promise((r) => setTimeout(() => r("timeout"), timeoutSec * 1000))
]);
if (code === "timeout") { try { execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} }
await new Promise((r) => setTimeout(r, 1500));
// A killed app holds its profile's lock file a little longer; the next launch on this profile needs it free.
for (let i = 0; i < 40 && fs.existsSync(path.join(userData, "lockfile")); i++) await new Promise((r) => setTimeout(r, 500));
if (repoBinaryBefore !== (fs.existsSync(repoBinary) ? fs.statSync(repoBinary).size + ":" + fs.statSync(repoBinary).mtimeMs : null)) console.log("WARNING: the repository's better-sqlite3 binary changed during the run");
if (gateway) {
  fs.writeFileSync(path.join(work, `gateway-${stamp}.json`), JSON.stringify(gateway.requests, null, 1));
  await gateway.close();
}

// Outbound: every TCP/HTTP target of the main and backend processes, every URL the renderers asked for.
if (packaged) fs.rmSync(appDir, { recursive: true, force: true });
const LOOPBACK = /^(127\.\d+\.\d+\.\d+|localhost|::1|\[::1\])$/i;
const external = new Set();
let outboundEvents = 0, backendRecorded = false;
const loaded = [], natives = [];
try {
  for (const line of fs.readFileSync(files.outbound, "utf8").split("\n")) {
    if (!line.trim()) continue;
    outboundEvents++;
    const e = JSON.parse(line);
    if (e.kind === "recorder-loaded") loaded.push(e);
    if (e.kind === "native-loaded") { natives.push(e); continue; }
    if (!LOOPBACK.test(e.host)) external.add(`${e.kind} ${e.host}:${e.port}`);
  }
} catch { /* no events */ }
// Chromium's network layer (every renderer and the browser process: spell-check downloads, proxy
// auto-discovery, component updates, ...): every URL and every host name it resolved or connected to.
let netUrls = 0, netHosts = 0;
try {
  const raw = fs.readFileSync(files.netlog, "utf8");
  for (const m of raw.matchAll(/"url":"((?:https?|wss?):\/\/[^"]+)"/g)) {
    netUrls++;
    let host;
    try { host = new URL(m[1]).hostname.replace(/^\[|\]$/g, ""); } catch { continue; }
    if (!LOOPBACK.test(host)) external.add(`chromium url ${host}`);
  }
  for (const m of raw.matchAll(/"(?:host|hostname|server_name)":"([^"]+)"/g)) {
    netHosts++;
    let host = m[1].replace(/^[a-z]+:\/\//i, "").replace(/[:/].*$/, "").replace(/^\[|\]$/g, "");
    if (host && !LOOPBACK.test(host)) external.add(`chromium host ${host}`);
  }
} catch { /* no net log */ }

let result = null;
try { result = JSON.parse(fs.readFileSync(files.result, "utf8")); } catch { /* scenario did not finish */ }
console.log(`=== electron ${code === "timeout" ? `killed after ${timeoutSec}s` : `exit ${code}`} ===`);
if (result) {
  for (const c of result.checks) console.log(`${c.pass ? "ok  " : "FAIL"} ${c.name}${c.detail === undefined ? "" : ` -- ${typeof c.detail === "string" ? c.detail : JSON.stringify(c.detail)}`}`);
  if (result.error) console.log(`scenario error: ${result.error}`);
  if (result.opened?.length) console.log(`openExternal (intercepted): ${result.opened.join(", ")}`);
  if (result.dialogs?.length) console.log(`native dialogs (intercepted, not shown): ${result.dialogs.join(", ")}`);
  if (result.shellUi?.length) console.log(`notifications / tray (intercepted, not shown): ${result.shellUi.join(", ")}`);
}
console.log(`outbound: ${outboundEvents} node events, ${netUrls} Chromium URLs, ${netHosts} Chromium host entries; non-loopback: ${external.size ? [...external].join(", ") : "none"}`);
console.log(`logs: ${work}`);
// The recorder must have been loaded by the backend itself: a utility process running backend.mjs whose
// pid the desktop main process logged when it spawned the backend (PR #33 review L3).
const backendPids = new Set();
try { for (const m of fs.readFileSync(path.join(userData, "logs", "startup.log"), "utf8").matchAll(/backend spawned pid=(\d+)/g)) backendPids.add(Number(m[1])); } catch { /* no log */ }
backendRecorded = loaded.some((e) => e.process === "utility" && e.entry === "backend.mjs" && backendPids.has(e.pid));
if (!backendRecorded) console.log(`FAIL backend outbound recorder was not loaded by the backend (markers: ${JSON.stringify(loaded.map((e) => ({ process: e.process, entry: e.entry, pid: e.pid })))}, backend pids: ${[...backendPids].join(",") || "none"})`);
// Packaged: the backend must have loaded the package's own better-sqlite3.
const sqliteLoaded = natives.filter((e) => /better-sqlite3/i.test(e.file));
const sqliteOk = !packaged || (sqliteLoaded.length > 0 && sqliteLoaded.every((e) => path.resolve(e.file.replace(/^\\\\\?\\/, "")).toLowerCase().startsWith(packaged.toLowerCase() + path.sep)));
if (packaged) console.log(`${sqliteOk ? "ok  " : "FAIL"} better-sqlite3 loaded by the packaged backend: ${sqliteLoaded.map((e) => `${path.relative(packaged, e.file.replace(/^\\\\\?\\/, ""))} (electron ${e.electron})`).join(", ") || "no"}`);
process.exit(result?.ok && external.size === 0 && backendRecorded && sqliteOk ? 0 : 1);
