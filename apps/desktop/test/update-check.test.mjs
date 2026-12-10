// Update check: version ordering with release revisions, signed feeds produced by the release tool
// (tools/update-feed/feed.mjs) verified by the app's own parser, and the cause-specific messages.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/update-check");
let us, tool;
test.before(async () => {
  fs.mkdirSync(generated, { recursive: true });
  const out = path.join(generated, "update-sources.mjs");
  await build({ entryPoints: ["src/workbench/update-sources.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
  us = await import(pathToFileURL(out).href);
  tool = await import(pathToFileURL(path.resolve("../../tools/update-feed/feed.mjs")).href);
});

test("release revisions are newer than the plain version and older than the next patch", () => {
  const order = ["0.6.2", "0.6.3-beta.1", "0.6.3", "0.6.3-r1", "0.6.3-r2", "0.6.3-r10", "0.6.4", "v0.7.0"];
  for (let i = 0; i < order.length; i++) {
    for (let j = 0; j < order.length; j++) {
      const c = Math.sign(us.compareFeedVersions(order[i], order[j]));
      assert.equal(c, Math.sign(i - j), `${order[i]} vs ${order[j]}`);
    }
  }
  assert.equal(us.compareFeedVersions("0.6.3+build.5", "0.6.3"), 0, "build metadata is ignored");
});

const BASE = "https://fluxgate.example/download/";
const SOURCES = JSON.stringify({ sources: [{ id: "fluxgate", baseUrl: BASE, feedUrl: `${BASE}latest.json` }] });

function tempKey() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
  return { pem: privateKey.export({ format: "pem", type: "pkcs8" }), keys: JSON.stringify({ keys: [{ spki: publicKey.export({ format: "der", type: "spki" }).toString("base64") }] }) };
}

test("a feed signed by the release tool is accepted by the app; tampering is refused", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-feed-"));
  try {
    const exe = path.join(dir, "Fluxgate-Setup-0.6.4-x64.exe");
    fs.writeFileSync(exe, crypto.randomBytes(4096));
    fs.writeFileSync(`${exe}.blockmap`, crypto.randomBytes(512));
    const k = tempKey();
    const feed = await tool.signFeed({ privateKeyPem: k.pem, baseUrl: BASE, version: "0.6.4", notes: "fixes", assets: { "win32-x64": { file: exe, blockmap: `${exe}.blockmap` } } });
    assert.equal(feed.platforms["win32-x64"].url, `${BASE}Fluxgate-Setup-0.6.4-x64.exe`);
    const text = JSON.stringify(feed);
    const report = await tool.verifyFeed({ text, sourcesJson: SOURCES, publicKeysJson: k.keys, current: "0.6.3", filesDir: dir });
    assert.deepEqual([report.version, report.current.sees, report.files], ["0.6.4", "available", "ok"]);
    assert.equal((await tool.verifyFeed({ text, sourcesJson: SOURCES, publicKeysJson: k.keys, current: "0.6.4" })).current.sees, "up-to-date");

    const tampered = JSON.parse(text);
    tampered.platforms["win32-x64"].sha256 = "0".repeat(64);
    await assert.rejects(tool.verifyFeed({ text: JSON.stringify(tampered), sourcesJson: SOURCES, publicKeysJson: k.keys }), /bad_signature/);
    await assert.rejects(tool.verifyFeed({ text, sourcesJson: SOURCES, publicKeysJson: tempKey().keys }), /bad_signature/, "another key");
    const unsigned = JSON.parse(text); delete unsigned.signatures;
    await assert.rejects(tool.verifyFeed({ text: JSON.stringify(unsigned), sourcesJson: SOURCES, publicKeysJson: k.keys }), /unsigned/);
    fs.appendFileSync(exe, "x");
    await assert.rejects(tool.verifyFeed({ text, sourcesJson: SOURCES, publicKeysJson: k.keys, filesDir: dir }), /does not match/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("feed fetch failures keep the cause (status code, network error code, timeout)", async () => {
  const k = tempKey();
  const keys = us.parseUpdatePublicKeys(JSON.parse(k.keys));
  const sources = us.parseUpdateSources(JSON.parse(SOURCES)).sources;
  const run = (fetchImpl) => us.fetchFeedWithFailover({ sources, publicKeys: keys, fetchImpl, timeoutMs: 1000 }).then(() => null, (e) => e);
  const e404 = await run(async () => new Response("not found", { status: 404 }));
  assert.deepEqual([e404.code, e404.attempts[0].outcome, e404.attempts[0].detail], ["all_sources_failed", "http", "HTTP 404"]);
  const dns = await run(async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND" } }); });
  assert.match(dns.attempts[0].detail, /^ENOTFOUND/);
  const slow = await run(async () => { throw Object.assign(new Error("t"), { name: "TimeoutError" }); });
  assert.equal(slow.attempts[0].detail, "timeout");
  const none = await us.fetchFeedWithFailover({ sources: [], publicKeys: keys }).catch((e) => e);
  assert.equal(none.code, "no_sources");
});
