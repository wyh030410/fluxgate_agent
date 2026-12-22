#!/usr/bin/env node
// Smoke test for apps/backend/build/backend.mjs, launched with the same environment
// apps/desktop/src/main.ts (startBackend) passes to the utilityProcess: temp data dir,
// random port, API token, secret key, packaged mode.  Checks health, integration
// status (login state), and the prebuilt frontend index, then stops the process.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loopbackSiteOrigin } from "./site-guard.mjs";
import { assertSiteCanBeSet, kindOfBundle } from "../build-kind.mjs";

const repo = path.resolve(import.meta.dirname, "../..");
const bundle = path.join(repo, "apps/backend/build/backend.mjs");
assertSiteCanBeSet(kindOfBundle(fs.readFileSync(bundle, "utf8"), bundle));
const keep = process.argv.includes("--keep");
const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-smoke-"));
const workspace = path.join(dataDir, "workspace");
fs.mkdirSync(workspace, { recursive: true });
const port = await freePort();
// Every outbound target of the backend is recorded (host, port, path; no query, headers or bodies)
// to a file outside the data dir that this script never deletes; the run fails on a non-loopback one.
const outboundDir = process.env.FLUXGATE_SMOKE_OUTBOUND_DIR || path.join(os.tmpdir(), "fluxgate-smoke-outbound");
fs.mkdirSync(outboundDir, { recursive: true });
const outboundLog = path.join(outboundDir, `backend-${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`);
fs.writeFileSync(outboundLog, "");
const lingerMs = Number(process.env.FLUXGATE_SMOKE_LINGER_MS ?? 5000);
const token = crypto.randomBytes(24).toString("hex");
const env = {
  ...process.env,
  FLUXGATE_SITE_ORIGIN: loopbackSiteOrigin(process.env),
  PORT: String(port),
  FLUXGATE_STUDIO_DESKTOP: "1",
  FLUXGATE_STUDIO_DATA_DIR: dataDir,
  SQLITE_PATH: path.join(dataDir, "studio.sqlite3"),
  WORKSPACE_PATH: workspace,
  FRONTEND_DIST: path.join(repo, "apps/frontend/prebuilt"),
  FLUXGATE_STUDIO_API_TOKEN: token,
  FLUXGATE_STUDIO_SECRET_KEY: crypto.randomBytes(32).toString("hex"),
  FLUXGATE_STUDIO_VERSION: "0.6.2",
  FLUXGATE_STUDIO_PACKAGED: "1",
  FLUXGATE_SMOKE_OUTBOUND_LOG: outboundLog
};
const child = spawn(process.execPath, ["--import", pathToFileURL(path.join(import.meta.dirname, "outbound-recorder.mjs")).href, bundle], { cwd: dataDir, env, stdio: ["ignore", "pipe", "pipe"] });
let out = "";
child.stdout.on("data", (d) => { out += d; process.stdout.write(`[backend] ${d}`); });
child.stderr.on("data", (d) => { out += d; process.stderr.write(`[backend:err] ${d}`); });
let exited = null;
child.on("exit", (code) => { exited = code; });
const base = `http://127.0.0.1:${port}`;
const deadline = Date.now() + 60_000;
let ok = false;
while (Date.now() < deadline && exited === null) {
  try { const r = await fetch(`${base}/api/v1/health`); if (r.ok) { ok = true; break; } } catch {}
  await new Promise((r) => setTimeout(r, 300));
}
const results = [];
async function check(name, url, headers = {}, pred = (r) => r.ok) {
  try {
    const r = await fetch(url, { headers });
    const body = await r.text();
    const pass = pred(r, body);
    results.push({ name, status: r.status, pass, body: body.slice(0, 200) });
  } catch (e) { results.push({ name, pass: false, body: String(e) }); }
}
if (ok) {
  const auth = { "X-Studio-Token": token, Origin: base };
  await check("health", `${base}/api/v1/health`);
  await check("integration/status (login state)", `${base}/api/v1/integration/status`, auth);
  await check("integration/status without token is rejected", `${base}/api/v1/integration/status`, {}, (r) => r.status === 401 || r.status === 403);
  await check("frontend index", `${base}/`, {}, (r, b) => r.ok && /<html/i.test(b));
}
// Let start-up background work (catalog / asset sync timers, key proxy, …) run before stopping.
if (ok && lingerMs > 0) await new Promise((r) => setTimeout(r, lingerMs));
child.kill();
await new Promise((r) => setTimeout(r, 1000));
if (!keep) fs.rmSync(dataDir, { recursive: true, force: true });
console.log("\n=== smoke results ===");
if (!ok) console.log(`backend did not become healthy (exit=${exited})`);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.name} [${r.status ?? "-"}] ${r.body.replace(/\s+/g, " ")}`);
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
const outbound = fs.readFileSync(outboundLog, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
const offLoopback = outbound.filter((e) => !LOOPBACK_HOSTS.has(String(e.host).toLowerCase()));
// "No traffic" is only meaningful if the recorder ran in the backend process (PR #33 review L3).
const recorderLoaded = outbound.some((e) => e.kind === "recorder-loaded" && e.pid === child.pid && e.entry === path.basename(bundle));
results.push({ name: "outbound recorder loaded in the backend process", pass: recorderLoaded, status: recorderLoaded ? 1 : 0, body: "" });
console.log(`${recorderLoaded ? "PASS" : "FAIL"} outbound recorder loaded in the backend process (pid ${child.pid})`);
const targets = [...new Set(outbound.map((e) => `${e.kind} ${e.host}:${e.port ?? "-"}${e.path ? " " + (e.method ?? "") + " " + e.path : ""}`))];
console.log(`\n=== outbound targets (${outbound.length} events) -> ${outboundLog} ===`);
for (const t of targets) console.log(`  ${t}`);
results.push({ name: "outbound targets are loopback only", pass: offLoopback.length === 0, status: offLoopback.length, body: offLoopback.length ? offLoopback.map((e) => e.host).join(", ") : "" });
console.log(`${offLoopback.length ? "FAIL" : "PASS"} outbound targets are loopback only [${offLoopback.length} off-loopback]`);
process.exitCode = ok && results.every((r) => r.pass) ? 0 : 1;
