// Cold-start timing for a packaged FluxgateAgent.app (release checklist: docs/RELEASE-MACOS.md).
//
// Usage (macOS), with a loopback mock gateway running (e.g. node tools/mock-gateway/server.mjs --port 47811 --log gw.jsonl):
//   FLUXGATE_SITE_ORIGIN=http://127.0.0.1:47811 node tools/package-mac/coldstart.mjs --app <path/FluxgateAgent.app> --label x64 \
//        [--runs 3] [--port 47790] [--out release/mac/coldstart] [--resign after-first|all|none]
//        [--reset-keychain-item]
//
// Each run launches a fresh copy of the app (ditto) with a fresh user-data dir
// (FLUXGATE_STUDIO_USER_DATA) and a pinned port, then times the phases from the app's own
// startup.log plus a 100 ms poll of /api/v1/health, until "launch: application rendered" or a
// launch-recovery page. Results: <out>/<label>.jsonl and a table on stdout. Exit 1 if any run
// did not render.
//
// Cold Rosetta cache: the translation cache (/var/db/oah) is root-only, so a cold run needs Mach-O
// bytes Rosetta has never seen. The first launch of a freshly built app is cold by itself; for
// further cold runs the copy is re-signed ad hoc with a unique identifier (--resign; the default
// after-first leaves run 1 untouched, i.e. the real Developer ID signature). Re-signed copies are
// for timing only; never ship them.
//
// Keychain: safeStorage keeps "FluxgateAgent Safe Storage" in the login keychain, bound to the
// signature that created it. A copy with a different signature makes macOS show an access prompt
// (which stalls the launch). --reset-keychain-item deletes that item (its value is never read)
// before each run. Do this only on a Mac where no personal Fluxgate Agent install is in use: the
// real app then cannot decrypt its saved session and the user has to sign in again.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertSiteCanBeSet, kindOfPackage } from "../build-kind.mjs";
import { requireLoopbackSiteOrigin } from "../smoke/site-guard.mjs";

// Site address guard, before anything else (and before any app process exists): the app falls back to
// the production site when FLUXGATE_SITE_ORIGIN is unset, so the caller must point it at a loopback
// mock gateway explicitly; anything else is refused (test/coldstart-site-guard.test.mjs).
let SITE;
try { SITE = requireLoopbackSiteOrigin(process.env); } catch (err) { console.error(`coldstart: ${err.message}`); process.exit(2); }
if (process.platform !== "darwin") throw new Error("macOS only");
const args = process.argv.slice(2);
const opt = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const appSrc = path.resolve(opt("--app", ""));
const label = opt("--label", "app");
const runs = Number(opt("--runs", "3"));
const port = Number(opt("--port", "47790"));
const resign = opt("--resign", "after-first");
const resetKeychain = args.includes("--reset-keychain-item");
const root = path.resolve(import.meta.dirname, "..", "..");
const out = path.resolve(opt("--out", path.join(root, "release", "mac", "coldstart")));
const entitlements = path.join(import.meta.dirname, "entitlements.mac.plist");
if (!fs.existsSync(path.join(appSrc, "Contents/MacOS/FluxgateAgent"))) throw new Error(`not a FluxgateAgent.app: ${appSrc}`);
assertSiteCanBeSet(kindOfPackage(path.join(appSrc, "Contents/Resources/app.asar")));
if (!(port >= 47760 && port <= 47799)) throw new Error("--port must be in the app's range 47760-47799");
if (!["after-first", "all", "none"].includes(resign)) throw new Error("--resign after-first|all|none");
fs.mkdirSync(out, { recursive: true });

const sh = (cmd, a) => spawnSync(cmd, a, { encoding: "utf8" });
const keychainItemExists = () => sh("security", ["find-generic-password", "-s", "FluxgateAgent Safe Storage"]).status === 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MARKS = [
  ["main_js", /launch version=/],
  ["translated", /running under ARM64 translation/],
  ["watchdog_start", /preparing workspace/], // launchWatchdog.start() runs right before this line
  ["backend_spawned", /backend spawned pid=/],
  ["backend_listening", /\[backend\] .*server on/],
  ["backend_healthy", /backend healthy, loading application/],
  ["loadurl_done", /application loaded/],
  ["rendered", /launch: application rendered/],
  ["recovery", /launch recovery: /]
];

async function once(i) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `fluxgate-coldstart-${label}-${i}-`));
  const app = path.join(work, "FluxgateAgent.app");
  const ud = path.join(work, "userdata");
  if (sh("ditto", [appSrc, app]).status !== 0) throw new Error("ditto failed");
  const resigned = resign === "all" || (resign === "after-first" && i > 1);
  if (resigned) {
    const r = sh("codesign", ["--force", "--deep", "-s", "-", "-i", `com.fluxgate.agent.coldstart${i}${Date.now()}`, "--options", "runtime", "--entitlements", entitlements, app]);
    if (r.status !== 0) throw new Error(`codesign failed: ${r.stderr}`);
  }
  if (resetKeychain) sh("security", ["delete-generic-password", "-s", "FluxgateAgent Safe Storage"]);
  else if (keychainItemExists()) console.warn("warning: a 'FluxgateAgent Safe Storage' keychain item exists; a copy with another signature will show an access prompt and stall (see --reset-keychain-item)");
  fs.mkdirSync(ud, { recursive: true });
  fs.writeFileSync(path.join(ud, "app-port.json"), JSON.stringify({ port }));
  const log = path.join(ud, "logs", "startup.log");
  const stdout = fs.openSync(path.join(out, `${label}-${i}.stdout.log`), "w");
  const load1 = Number(os.loadavg()[0].toFixed(2));
  const t0 = Date.now();
  const env = { ...process.env, FLUXGATE_SITE_ORIGIN: SITE, FLUXGATE_STUDIO_USER_DATA: ud };
  if (requireLoopbackSiteOrigin(env) !== SITE) throw new Error("site origin guard");
  const child = spawn(path.join(app, "Contents/MacOS/FluxgateAgent"), [], { env, stdio: ["ignore", stdout, stdout] });
  let exited = null;
  child.on("exit", (code) => { exited = code ?? "signal"; });
  let health200 = null, end = "timeout", text = "";
  while (Date.now() - t0 < 180_000) {
    if (exited !== null) { end = `exited ${exited}`; break; }
    if (health200 === null) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/api/v1/health`, { signal: AbortSignal.timeout(500) });
        if (r.status === 200) health200 = (Date.now() - t0) / 1e3;
      } catch {}
    }
    try { text = fs.readFileSync(log, "utf8"); } catch {}
    if (/launch: application rendered/.test(text)) { end = "rendered"; break; }
    if (/launch recovery: /.test(text)) { end = "recovery"; break; }
    await sleep(100);
  }
  await sleep(500);
  try { text = fs.readFileSync(log, "utf8"); } catch {}
  child.kill("SIGTERM");
  for (let w = 0; w < 200 && exited === null; w++) await sleep(100);
  if (exited === null) { child.kill("SIGKILL"); end += " (killed)"; }
  fs.writeFileSync(path.join(out, `${label}-${i}.startup.log`), text);
  const res = { label, run: i, resigned, end, load1 };
  for (const [name, re] of MARKS) {
    const line = text.split("\n").find((l) => re.test(l));
    const ts = line && Date.parse(line.slice(0, 24));
    if (ts) res[name] = Number(((ts - t0) / 1e3).toFixed(2));
  }
  res.translated = res.translated !== undefined;
  res.health_200 = health200 === null ? null : Number(health200.toFixed(2));
  const done = res.rendered ?? res.recovery;
  if (res.watchdog_start !== undefined && done !== undefined) res.watchdog_used = Number((done - res.watchdog_start).toFixed(2));
  fs.rmSync(work, { recursive: true, force: true });
  return res;
}

const results = [];
for (let i = 1; i <= runs; i++) {
  const r = await once(i);
  results.push(r);
  fs.appendFileSync(path.join(out, `${label}.jsonl`), JSON.stringify(r) + "\n");
  console.log(JSON.stringify(r));
  await sleep(3000);
}
if (resetKeychain) sh("security", ["delete-generic-password", "-s", "FluxgateAgent Safe Storage"]);
console.log("\nrun  resigned  main.js  watchdog  health200  loaded  rendered  used  end");
for (const r of results) console.log([r.run, r.resigned, r.main_js, r.watchdog_start, r.health_200, r.loadurl_done, r.rendered ?? "-", r.watchdog_used ?? "-", r.end].join("  "));
process.exit(results.every((r) => r.end === "rendered") ? 0 : 1);
