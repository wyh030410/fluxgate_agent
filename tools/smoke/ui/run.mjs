#!/usr/bin/env node
// Hidden UI acceptance run: starts the desktop app through tools/smoke/ui/hidden-main.cjs (every
// window hidden, openExternal intercepted) against a loopback site, runs one scenario, then checks
// that nothing connected anywhere but loopback.
//
// Usage: node tools/smoke/ui/run.mjs --scenario <file.cjs> --user-data <dir> --electron-sqlite <node>
//        [--open-external fail] [--timeout 180] [--work <dir for logs, default: next to user data>]
//        [--gateway]  start tools/mock-gateway/server.mjs on loopback and use it as FLUXGATE_SITE_ORIGIN;
//                     scenarios reach its control endpoints through FLUXGATE_UI_GATEWAY
//        [--packaged <dir>]  run the packaged app in <dir> instead of the repository's build: a scratch copy of
//                     win-unpacked or of the extracted installer that packaged/prepare.mjs has prepared. Refused
//                     before any process exists unless the hidden entry is the only app the exe can find, the
//                     package is a qa build and no Fluxgate is running. Its own files are used as they are.
//        [--reuse-profile]  another launch on a profile the app has already used (profile.mjs); not with --packaged
//        [--approved "owner=<date> coco=<message id>"]  required with --packaged (packaged/approval.mjs)
// FLUXGATE_SITE_ORIGIN must be a loopback address (tools/smoke/site-guard.mjs); unset means an
// unreachable loopback port. The user-data directory is kept (reuse it to run against a prepared
// synthetic profile). Exit code 0 only if every scenario check passed and the network
// verdict (network-verdict.mjs) has nothing against the run.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { loopbackSiteOrigin } from "../site-guard.mjs";
import { startMockGateway } from "../../mock-gateway/server.mjs";
import { assertScratchPath } from "./paths.mjs";
import { networkVerdict } from "./network-verdict.mjs";
import { profileProblem } from "./profile.mjs";
import { assertSiteCanBeSet, kindOfRepoBuild } from "../../build-kind.mjs";
import { approvalProblem } from "./packaged/approval.mjs";
import { EXE, guardLinks, inspect, payloadOf, runningApps, writeEntry } from "./packaged/prepare.mjs";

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
if (packaged) {
  if (fs.lstatSync(userData, { throwIfNoEntry: false })) { console.error(`refusing to start: the profile ${userData} exists; a packaged app gets a new one`); process.exit(2); }
  // First of all, before a file is written. What can be started is checked again right before the start.
  const problems = [approvalProblem(opt("--approved")), ...inspect(packaged).problems].filter(Boolean);
  if (problems.length) { console.error(`refusing to start: ${problems.join("; ")}`); process.exit(2); }
}
const profile = profileProblem(userData, { reuse: args.includes("--reuse-profile"), packaged: !!packaged });
if (profile) { console.error(`refusing to start: ${profile}`); process.exit(2); }
const timeoutSec = Number(opt("--timeout", "180"));
const sqlite = packaged ? null : opt("--electron-sqlite");
// --gateway-port keeps the same site origin across launches of one profile; --gateway-mode "k=v&k=v"
// sets the mock's starting mode (e.g. api=502 for a gateway outage at start-up).
const gateway = args.includes("--gateway") ? await startMockGateway({ port: Number(opt("--gateway-port", "0")), mode: Object.fromEntries(new URLSearchParams(opt("--gateway-mode", ""))) }) : null;
const site = loopbackSiteOrigin(gateway ? { FLUXGATE_SITE_ORIGIN: gateway.origin } : process.env);
fs.mkdirSync(userData, { recursive: true });
// Runs side by side would all try the app's first port at the same moment: a new profile gets one of its own.
const portFile = path.join(userData, "app-port.json");
if (!packaged && !fs.existsSync(portFile)) fs.writeFileSync(portFile, JSON.stringify({ port: 20000 + process.pid % 20000 }));
fs.mkdirSync(work, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const files = {
  outbound: path.join(work, `outbound-${stamp}.jsonl`),
  netlog: path.join(work, `netlog-${stamp}.json`),
  result: path.join(work, `result-${stamp}.json`),
  log: path.join(work, `electron-${stamp}.log`),
  marker: path.join(work, `marker-${stamp}.txt`),
  console: path.join(work, `run-${stamp}.log`)
};
const print = console.log;
console.log = (line) => { print(line); fs.appendFileSync(files.console, `${line}\n`); };

// A throwaway Electron app directory whose package.json names the real desktop app/version; a packaged copy has its own.
const appDir = path.join(work, "app");
if (!packaged) {
  assertSiteCanBeSet(kindOfRepoBuild(repo));
  const desktopPkg = JSON.parse(fs.readFileSync(path.join(repo, "apps/desktop/package.json"), "utf8"));
  writeEntry(appDir, { name: "fluxgate-agent-desktop", productName: desktopPkg.build?.productName || "Fluxgate Agent", version: desktopPkg.version });
}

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
  FLUXGATE_UI_MARKER: files.marker,
  FLUXGATE_UI_RESULT: files.result,
  FLUXGATE_UI_OPEN_EXTERNAL: opt("--open-external", "ok"),
  ELECTRON_ENABLE_LOGGING: "1",
  TEMP: tmp,
  TMP: tmp
};
if (args.includes("--no-safe-storage")) env.FLUXGATE_UI_NO_SAFE_STORAGE = "1"; else delete env.FLUXGATE_UI_NO_SAFE_STORAGE;
if (scenario) env.FLUXGATE_UI_SCENARIO = scenario; else delete env.FLUXGATE_UI_SCENARIO;
if (packaged) env.FLUXGATE_UI_PAYLOAD = payloadOf(packaged); else delete env.FLUXGATE_UI_PAYLOAD;
// From an Electron terminal: its crash handler would collect this app's dumps, or the exe would run as plain Node.
delete env.CHROME_CRASHPAD_PIPE_NAME;
delete env.ELECTRON_RUN_AS_NODE;
if (gateway) env.FLUXGATE_UI_GATEWAY = gateway.origin; else delete env.FLUXGATE_UI_GATEWAY;
if (sqliteBinary) env.FLUXGATE_UI_SQLITE_BINARY = sqliteBinary; else delete env.FLUXGATE_UI_SQLITE_BINARY;
// --engine-verified: a source run has no packaged engine manifest to check, so the backend refuses to
// start the bundled engine (ENGINE_INTEGRITY_FAILED runtime_unchecked). Like the backend repro scripts,
// declare it verified for scenarios that run real turns (against the loopback mock only).
if (args.includes("--engine-verified")) env.FLUXGATE_WORKBENCH_RUNTIME_STATE = "verified";
const electron = packaged ? path.join(packaged, EXE) : path.join(repo, "node_modules/electron/dist", process.platform === "win32" ? "electron.exe" : process.platform === "darwin" ? "Electron.app/Contents/MacOS/Electron" : "electron");
// Chromium's own network activity stays off, so "loopback only" covers the network layer too: no background
// networking or component updates, no proxy auto-discovery (wpad), no DNS prefetch. On the command line, so that it
// does not depend on the hidden entry.
const switches = [`--log-net-log=${files.netlog}`, "--net-log-capture-mode=Default", ...["disable-background-networking", "disable-component-update", "no-proxy-server", "dns-prefetch-disable", "disable-domain-reliability", "no-pings", "disable-sync"].map((s) => `--${s}`)];
let linksChanged = () => false;
let child = null;
// Only the process started here and its children, never by name.
const killTree = () => {
  // Elsewhere the app is started as the leader of a process group of its own.
  if (process.platform !== "win32") { try { process.kill(-child.pid, "SIGKILL"); } catch { /* already gone */ } return; }
  try { execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch {}
};
if (packaged) {
  const refuse = (why) => { console.log(`refusing to start: ${why}`); process.exit(2); };
  const running = runningApps();
  fs.writeFileSync(path.join(work, `processes-${stamp}.csv`), running.all);
  if (running.apps.length) refuse(`${EXE} is already running (${running.apps.join("; ")})`);
  linksChanged = guardLinks(path.join(work, `links-${stamp}.reg`));
  // However this script ends: the app it started ends first, then the links are put back.
  process.on("exit", () => { if (child && child.exitCode === null) killTree(); linksChanged(); });
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => process.exit(130));
  const { problems, evidence } = inspect(packaged); // last step before the process is created
  console.log(`approved: ${opt("--approved")}`);
  console.log(`package: ${JSON.stringify(evidence)}`);
  if (problems.length) refuse(problems.join("; "));
}
child = spawn(electron, [...switches, ...(packaged ? [] : [appDir])], { cwd: repo, env, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"] });
const out = fs.createWriteStream(files.log);
child.stdout.pipe(out);
child.stderr.pipe(out);
const exited = new Promise((r) => child.on("exit", (c) => r(c)));
const after = (seconds, value) => new Promise((r) => setTimeout(() => r(value), seconds * 1000));
// The hidden entry reports itself before the app's code runs. No report: whatever is running is not hidden.
let code;
const reportBy = Date.now() + 15_000;
while (code === undefined && !fs.existsSync(files.marker)) code = Date.now() > reportBy ? "no hidden entry" : await Promise.race([exited, after(0.1)]);
code ??= await Promise.race([exited, after(timeoutSec, "timeout")]);
if (typeof code === "string") killTree();
await new Promise((r) => setTimeout(r, 1500));
// A killed app holds its profile's lock file a little longer; the next launch on this profile needs it free.
for (let i = 0; i < 40 && fs.existsSync(path.join(userData, "lockfile")); i++) await new Promise((r) => setTimeout(r, 500));
if (repoBinaryBefore !== (fs.existsSync(repoBinary) ? fs.statSync(repoBinary).size + ":" + fs.statSync(repoBinary).mtimeMs : null)) console.log("WARNING: the repository's better-sqlite3 binary changed during the run");
if (gateway) {
  fs.writeFileSync(path.join(work, `gateway-${stamp}.json`), JSON.stringify(gateway.requests, null, 1));
  await gateway.close();
}

// Outbound: every target of the main and backend processes (recorder) and of Chromium's network layer: the
// renderers and the browser process (net log). Every non-loopback entry is printed (network-verdict.mjs).
const read = (file) => { try { return fs.readFileSync(file, "utf8"); } catch { return null; } };
const network = networkVerdict({ netlog: read(files.netlog), outbound: read(files.outbound) });
const { loaded, natives } = network;

let result = null;
try { result = JSON.parse(fs.readFileSync(files.result, "utf8")); } catch { /* scenario did not finish */ }
console.log(`=== electron ${code === "timeout" ? `killed after ${timeoutSec}s` : code === "no hidden entry" ? "killed: the hidden entry did not report" : `exit ${code}`} ===`);
if (result) {
  for (const c of result.checks) console.log(`${c.pass ? "ok  " : "FAIL"} ${c.name}${c.detail === undefined ? "" : ` -- ${typeof c.detail === "string" ? c.detail : JSON.stringify(c.detail)}`}`);
  if (result.error) console.log(`scenario error: ${result.error}`);
  if (result.opened?.length) console.log(`openExternal (intercepted): ${result.opened.join(", ")}`);
  if (result.dialogs?.length) console.log(`native dialogs (intercepted, not shown): ${result.dialogs.join(", ")}`);
  if (result.shellUi?.length) console.log(`notifications / tray (intercepted, not shown): ${result.shellUi.join(", ")}`);
}
for (const line of network.lines) console.log(line);
console.log(network.summary);
console.log(`logs: ${work}`);
// The recorder must have been loaded by the backend itself: a utility process running backend.mjs whose
// pid the desktop main process logged when it spawned the backend (PR #33 review L3).
const backendPids = new Set();
try { for (const m of fs.readFileSync(path.join(userData, "logs", "startup.log"), "utf8").matchAll(/backend spawned pid=(\d+)/g)) backendPids.add(Number(m[1])); } catch { /* no log */ }
const backendRecorded = loaded.some((e) => e.process === "utility" && e.entry === "backend.mjs" && backendPids.has(e.pid));
if (!backendRecorded) console.log(`FAIL backend outbound recorder was not loaded by the backend (markers: ${JSON.stringify(loaded.map((e) => ({ process: e.process, entry: e.entry, pid: e.pid })))}, backend pids: ${[...backendPids].join(",") || "none"})`);
// Packaged: the backend must have loaded the package's own better-sqlite3.
const sqliteLoaded = natives.filter((e) => /better-sqlite3/i.test(e.file));
const sqliteOk = !packaged || (sqliteLoaded.length > 0 && sqliteLoaded.every((e) => path.resolve(e.file.replace(/^\\\\\?\\/, "")).toLowerCase().startsWith(packaged.toLowerCase() + path.sep)));
if (packaged) console.log(`${sqliteOk ? "ok  " : "FAIL"} better-sqlite3 loaded by the packaged backend: ${sqliteLoaded.map((e) => `${path.relative(packaged, e.file.replace(/^\\\\\?\\/, ""))} (electron ${e.electron})`).join(", ") || "no"}`);
const linksOk = !linksChanged();
if (packaged) console.log(`${linksOk ? "ok  " : "FAIL"} the fluxgate:// links ${linksOk ? "did not change" : "were changed; restored"}`);
process.exit(result?.ok && network.ok && backendRecorded && sqliteOk && linksOk ? 0 : 1);
