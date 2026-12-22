#!/usr/bin/env node
// Launches the Electron desktop app (apps/desktop) for N seconds with an isolated user-data
// directory, captures stdout/stderr + the app's startup log, then kills it.
// better-sqlite3 must match Electron's ABI inside the backend utilityProcess: pass
// --electron-sqlite <path to electron build of better_sqlite3.node>; it is swapped in for
// the run and the Node build is restored afterwards.
// WARNING: this shows the app window on the desktop and swaps the shared node_modules/better-sqlite3
// binary in place. Run it only with the owner's explicit consent (FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1);
// everyday checks use the hidden harness: node tools/smoke/ui/all.mjs (tools/smoke/ui/README.md).
if (process.env.FLUXGATE_SMOKE_ELECTRON_OWNER_OK !== "1") {
  console.error("smoke:electron shows the app window on the desktop and swaps the shared better-sqlite3 binary. Run it only with the owner's explicit consent: set FLUXGATE_SMOKE_ELECTRON_OWNER_OK=1. Everyday checks: node tools/smoke/ui/all.mjs");
  process.exit(2);
}
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertSiteCanBeSet, kindOfRepoBuild } from "../build-kind.mjs";
import { loopbackSiteOrigin } from "./site-guard.mjs";

const repo = path.resolve(import.meta.dirname, "../..");
assertSiteCanBeSet(kindOfRepoBuild(repo));
const args = process.argv.slice(2);
const seconds = Number(args[args.indexOf("--seconds") + 1]) || 20;
const sqliteIdx = args.indexOf("--electron-sqlite");
const nativeFile = path.join(repo, "node_modules/better-sqlite3/build/Release/better_sqlite3.node");
const backup = `${nativeFile}.node-abi`;
if (sqliteIdx >= 0) { fs.copyFileSync(nativeFile, backup); fs.copyFileSync(path.resolve(args[sqliteIdx + 1]), nativeFile); }
const userData = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-electron-"));
const electron = path.join(repo, "node_modules/electron/dist/electron.exe");
const child = spawn(electron, [path.join(repo, "apps/desktop")], {
  cwd: repo, env: { ...process.env, FLUXGATE_SITE_ORIGIN: loopbackSiteOrigin(process.env), FLUXGATE_STUDIO_USER_DATA: userData, ELECTRON_ENABLE_LOGGING: "1" }, stdio: ["ignore", "pipe", "pipe"]
});
let log = "";
child.stdout.on("data", (d) => { log += d; });
child.stderr.on("data", (d) => { log += d; });
const exit = new Promise((r) => child.on("exit", (code) => r(code)));
const code = await Promise.race([exit, new Promise((r) => setTimeout(() => r("running"), seconds * 1000))]);
if (code === "running") { try { execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} }
await new Promise((r) => setTimeout(r, 1500));
if (sqliteIdx >= 0) { fs.copyFileSync(backup, nativeFile); fs.rmSync(backup); }
console.log(`=== electron ${code === "running" ? `still running after ${seconds}s (killed)` : `exited early code=${code}`} ===`);
console.log(log.slice(-12000));
const logs = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(log|txt)$/.test(e.name)) logs.push(p); } })(userData);
for (const p of logs) console.log(`\n=== ${path.relative(userData, p)} ===\n${fs.readFileSync(p, "utf8").slice(-6000)}`);
console.log(`\nuser data: ${userData}`);
