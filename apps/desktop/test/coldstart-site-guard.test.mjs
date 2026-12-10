// tools/package-mac/coldstart.mjs launches the packaged app on its own. The app falls back to the production
// site when FLUXGATE_SITE_ORIGIN is unset, so coldstart must refuse to start (before any app process exists)
// unless the address is an explicit loopback mock gateway (tools/smoke/site-guard.mjs).
// Runs on any OS: the guard comes before the macOS-only checks. The fake app writes a marker file if it is
// ever started; on a Mac the arguments are otherwise valid, so only the guard keeps it from running.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repo = path.resolve(import.meta.dirname, "..", "..", "..");
const coldstart = path.join(repo, "tools/package-mac/coldstart.mjs");
const guard = await import(pathToFileURL(path.join(repo, "tools/smoke/site-guard.mjs")).href);

function fakeApp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fg-coldstart-"));
  const app = path.join(dir, "FluxgateAgent.app");
  const marker = path.join(dir, "started.marker");
  const exe = path.join(app, "Contents", "MacOS", "FluxgateAgent");
  fs.mkdirSync(path.dirname(exe), { recursive: true });
  fs.writeFileSync(exe, `#!/bin/sh\ntouch "${marker}"\n`, { mode: 0o755 });
  return { dir, app, marker };
}

function runColdstart(siteOrigin, extraArgs = []) {
  const { dir, app, marker } = fakeApp();
  const env = { ...process.env };
  delete env.FLUXGATE_SITE_ORIGIN;
  if (siteOrigin !== undefined) env.FLUXGATE_SITE_ORIGIN = siteOrigin;
  const r = spawnSync(process.execPath, [coldstart, "--app", app, "--label", "t", "--runs", "1", "--resign", "none", "--out", path.join(dir, "out"), ...extraArgs], { env, encoding: "utf8", timeout: 30_000 });
  const started = fs.existsSync(marker);
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, stderr: r.stderr, started };
}

for (const [name, origin] of [
  ["unset", undefined],
  ["empty", "  "],
  ["production site", "https://fluxgate.tech"],
  ["production www", "https://www.fluxgate.tech"],
  ["other remote host", "http://example.com:8080"],
  ["not a URL", "fluxgate"]
]) {
  test(`coldstart refuses to start with FLUXGATE_SITE_ORIGIN ${name} and starts no app`, () => {
    const r = runColdstart(origin);
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /coldstart: refusing to start: FLUXGATE_SITE_ORIGIN/);
    assert.equal(r.started, false, "the app must not have been started");
  });
}

test("coldstart passes the site guard with a loopback mock gateway", () => {
  // --port 1 is outside the app's range, so a Mac stops right after the guard too; elsewhere "macOS only".
  for (const origin of ["http://127.0.0.1:47811", "http://localhost:47811/", "http://[::1]:47811"]) {
    const r = runColdstart(origin, ["--port", "1"]);
    assert.doesNotMatch(r.stderr, /refusing to start/, origin);
    assert.match(r.stderr, process.platform === "darwin" ? /--port must be in the app's range/ : /macOS only/, origin);
    assert.equal(r.started, false);
  }
});

test("requireLoopbackSiteOrigin: explicit loopback only", () => {
  assert.equal(guard.requireLoopbackSiteOrigin({ FLUXGATE_SITE_ORIGIN: "http://127.0.0.1:47811/" }), "http://127.0.0.1:47811");
  assert.throws(() => guard.requireLoopbackSiteOrigin({}), /not set/);
  assert.throws(() => guard.requireLoopbackSiteOrigin({ FLUXGATE_SITE_ORIGIN: "https://fluxgate.tech" }), /not a loopback address/);
  // The lenient form used by the smoke scripts is unchanged: unset still means an unreachable loopback port.
  assert.equal(guard.loopbackSiteOrigin({}), "http://127.0.0.1:9");
});
