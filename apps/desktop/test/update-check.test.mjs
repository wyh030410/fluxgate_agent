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
  const order = ["0.6.2", "0.6.3-beta.1", "0.6.3", "0.6.3-r1", "0.6.3-r2", "0.6.3-r10", "0.6.4", "0.7.0", "0.8.0", "0.9.0", "v0.9.1"];
  for (let i = 0; i < order.length; i++) {
    for (let j = 0; j < order.length; j++) {
      const c = Math.sign(us.compareFeedVersions(order[i], order[j]));
      assert.equal(c, Math.sign(i - j), `${order[i]} vs ${order[j]}`);
    }
  }
  assert.ok(us.compareFeedVersions("0.6.4-beta", "0.6.4") < 0, "a pre-release is not the release");
  assert.ok(us.compareFeedVersions("0.6.4-beta", "0.6.4-r1") < 0, "a pre-release is not a revision");
  assert.ok(us.compareFeedVersions("0.6.4-r1beta", "0.6.4") < 0, "rN must be the whole suffix to count as a revision");
  assert.equal(us.parseAppVersion("0.6.3.1").valid, false);
  assert.equal(us.parseAppVersion("0.6.4-r1").valid, true);
});

test("a feed whose version the ordering rules cannot parse is refused (no downgrade bypass)", async () => {
  const sources = us.parseUpdateSources(JSON.parse(SOURCES)).sources;
  const asset = { url: `${BASE}a.exe`, sha256: "a".repeat(64), size: 1 };
  for (const v of ["0.6.3.1", "0.6.4.r9", "1.2", "0.6.4-", "0.6.4-be ta", "0.6.4-r01", "0.6.04", "0.6.4+build.1", "0.6.4-beta.01", "01.6.4", "0.6.4-r0"]) {
    assert.equal(us.feedFromObject({ version: v, platforms: { "win32-x64": asset } }, sources), null, v);
  }
  assert.ok(us.feedFromObject({ version: "0.6.4", platforms: { "win32-x64": asset } }, sources));
  // A malformed feed is refused before the downgrade check, so it can never become the last verified version.
  const k = tempKey();
  const keys = us.parseUpdatePublicKeys(JSON.parse(k.keys));
  const r = await us.fetchFeedWithFailover({ sources, publicKeys: keys, lastKnown: { version: "0.6.4", platforms: {} }, fetchImpl: async () => new Response(JSON.stringify({ version: "0.6.3.1", platforms: {}, signatures: [{ alg: "ed25519", keyId: "x", sig: "y" }] })) }).catch((e) => e);
  assert.equal(r.attempts[0].outcome, "invalid");
});

test("feed.mjs verify reads a remote feed only from a 200 answer without redirect", async () => {
  await assert.rejects(tool.fetchFeedText("https://x.test/latest.json", async () => new Response("", { status: 302, headers: { location: "https://elsewhere/" } })), /redirect/);
  await assert.rejects(tool.fetchFeedText("https://x.test/latest.json", async () => new Response("", { status: 404 })), /HTTP 404/);
  await assert.rejects(tool.fetchFeedText("http://x.test/latest.json", async () => new Response("{}")), /https/);
  assert.equal(await tool.fetchFeedText("https://x.test/latest.json", async () => new Response("{}", { status: 200 })), "{}");
});

test("feed.mjs keygen refuses key paths inside the repository in any letter case", () => {
  const repo = path.resolve("../..");
  assert.equal(tool.insideRepo(path.join(repo, "keys", "k.pem")), true);
  if (process.platform === "win32") assert.equal(tool.insideRepo(path.join(repo.toUpperCase(), "keys", "k.pem")), true);
  assert.equal(tool.insideRepo(path.join(os.tmpdir(), "k.pem")), false);
});

test("an encrypted private key signs with its passphrase", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-feed-enc-"));
  try {
    const exe = path.join(dir, "Fluxgate-Setup-0.6.5-x64.exe");
    fs.writeFileSync(exe, crypto.randomBytes(100));
    const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
    const pem = privateKey.export({ format: "pem", type: "pkcs8", cipher: "aes-256-cbc", passphrase: "correct horse battery" });
    assert.match(pem, /ENCRYPTED PRIVATE KEY/);
    await assert.rejects(tool.signFeed({ privateKeyPem: pem, passphrase: "wrong", baseUrl: BASE, version: "0.6.5", assets: { "win32-x64": { file: exe } } }));
    const feed = await tool.signFeed({ privateKeyPem: pem, passphrase: "correct horse battery", baseUrl: BASE, version: "0.6.5", assets: { "win32-x64": { file: exe } } });
    const keys = JSON.stringify({ keys: [{ spki: publicKey.export({ format: "der", type: "spki" }).toString("base64") }] });
    assert.equal((await tool.verifyFeed({ text: JSON.stringify(feed), sourcesJson: SOURCES, publicKeysJson: keys })).version, "0.6.5");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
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
