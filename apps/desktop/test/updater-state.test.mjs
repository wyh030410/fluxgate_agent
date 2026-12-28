// updater.ts state machine with a stubbed Electron: "up to date" is reported only after a feed was
// fetched AND verified and its version is not newer than the installed one. Every other outcome
// (no update channel, offline, timeout, 404, bad signature, hash mismatch) is an error with its
// own message and the manual download page.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/updater-state");
const BASE = "https://updates.fluxgate.test/download/";
const SITE = "https://fluxgate.tech/";
// The site has no Mac package: there the page is not offered.
const OFFERED = process.platform === "darwin" ? undefined : SITE;
let n = 0;
const keyPair = crypto.generateKeyPairSync("ed25519");
const spki = keyPair.publicKey.export({ format: "der", type: "spki" }).toString("base64");
let us;

async function bundle(name, define) {
  const out = path.join(generated, `${name}.mjs`);
  await build({
    entryPoints: ["src/updater.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error",
    alias: { electron: path.resolve("test/fixtures/electron-stub.mjs") }, define
  });
  return out;
}
let configured, unconfigured;
test.before(async () => {
  fs.mkdirSync(generated, { recursive: true });
  delete process.env.FLUXGATE_STUDIO_UPDATE_FEED;
  delete process.env.FLUXGATE_SITE_ORIGIN;
  unconfigured = await bundle("unconfigured", {});
  configured = await bundle("configured", {
    __FLUXGATE_UPDATE_SOURCES__: JSON.stringify({ sources: [{ id: "fluxgate", baseUrl: BASE, feedUrl: `${BASE}latest.json` }] }),
    __FLUXGATE_UPDATE_PUBLIC_KEYS__: JSON.stringify({ keys: [{ spki }] })
  });
  const usOut = path.join(generated, "update-sources.mjs");
  await build({ entryPoints: ["src/workbench/update-sources.ts"], bundle: true, platform: "node", format: "esm", outfile: usOut, logLevel: "error" });
  us = await import(pathToFileURL(usOut).href);
});

async function start(file, { version = "0.6.4", online = true, opts = {} } = {}) {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-updater-"));
  const stub = { version, online, paths: { userData, temp: userData }, handlers: {}, isPackaged: false };
  globalThis.__electronStub = stub;
  const mod = await import(`${pathToFileURL(file).href}?n=${++n}`);
  mod.registerUpdater(() => null, () => {}, opts);
  return { stub, mod, check: () => stub.handlers["studio:update-check"](), download: () => stub.handlers["studio:update-download"](), openPage: () => stub.handlers["studio:update-open-download-page"](), userData };
}

function signedFeed(version, asset, platform = `${process.platform}-${process.arch}`) {
  const sources = [{ id: "fluxgate", baseUrl: BASE, feedUrl: `${BASE}latest.json` }];
  const raw = { version, platforms: { [platform]: asset } };
  const payload = us.feedSignaturePayload(us.feedFromObject(raw, sources), sources);
  const keyId = us.updateKeyId(keyPair.publicKey.export({ format: "der", type: "spki" }));
  return JSON.stringify({ ...raw, signatures: [{ alg: "ed25519", keyId, sig: crypto.sign(null, Buffer.from(payload), keyPair.privateKey).toString("base64") }] });
}
const installer = crypto.randomBytes(2048);
const ASSET = { url: `${BASE}Fluxgate-Setup-0.6.5-x64.exe`, sha256: crypto.createHash("sha256").update(installer).digest("hex"), size: installer.length };
function serve(routes) {
  globalThis.fetch = async (url) => {
    const r = routes[String(url)];
    if (typeof r === "function") return r();
    if (r === undefined) return new Response("not found", { status: 404 });
    return new Response(r, { status: 200 });
  };
}
const realFetch = globalThis.fetch;
test.afterEach(() => { globalThis.fetch = realFetch; });

test("configuration 2 (no update channel): explains it cannot tell, links the download page, never up to date", async () => {
  const { check } = await start(unconfigured);
  let fetched = false;
  globalThis.fetch = async () => { fetched = true; throw new Error("no request expected"); };
  for (let i = 0; i < 3; i++) {
    const s = await check();
    assert.equal(s.status, "error");
    assert.equal(s.disabled, true);
    assert.match(s.message, /无法在本机自动判断是否有新版本/);
    assert.equal(s.error, s.message);
    assert.equal(s.manualDownloadUrl, OFFERED);
    assert.notEqual(s.status, "up-to-date");
  }
  assert.equal(fetched, false, "no network request without a configured channel");
});

test("on a Mac no message leads to the site and its Windows installer", async () => {
  const real = Object.getOwnPropertyDescriptor(process, "platform");
  Object.defineProperty(process, "platform", { ...real, value: "darwin" });
  try {
    const off = await (await start(unconfigured)).check();
    assert.match(off.message, /无法在本机自动判断是否有新版本.*Mac 版本/);
    serve({});
    const failed = await (await start(configured)).check();
    serve({ [`${BASE}latest.json`]: signedFeed("0.6.5", ASSET, "win32-x64") });
    const windowsOnly = await (await start(configured)).check();
    assert.match(windowsOnly.error, /发现新版本 v0\.6\.5/);
    for (const s of [off, failed, windowsOnly]) {
      assert.equal(s.manualDownloadUrl, undefined);
      assert.doesNotMatch(s.error ?? "", /fluxgate\.tech|undefined/);
    }
  } finally {
    Object.defineProperty(process, "platform", real);
  }
});

test("configuration 1: failures are errors with their own cause, never up to date", async () => {
  const cases = [
    ["404", () => serve({}), /HTTP 404/],
    ["5xx", () => serve({ [`${BASE}latest.json`]: () => new Response("x", { status: 503 }) }), /HTTP 503/],
    ["dns", () => { globalThis.fetch = async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND" } }); }; }, /无法连接更新服务器/],
    ["timeout", () => { globalThis.fetch = async () => { throw Object.assign(new Error("t"), { name: "TimeoutError" }); }; }, /超时/],
    ["tls", () => { globalThis.fetch = async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "CERT_HAS_EXPIRED" } }); }; }, /安全连接/],
    ["unsigned", () => serve({ [`${BASE}latest.json`]: JSON.stringify({ version: "0.6.4", platforms: {} }) }), /签名校验失败/],
    ["bad signature", () => serve({ [`${BASE}latest.json`]: signedFeed("0.6.5", ASSET).replace(/"version":"0.6.5"/, '"version":"0.6.9"') }), /签名校验失败/],
    ["invalid", () => serve({ [`${BASE}latest.json`]: "{not json" }), /格式无效/]
  ];
  for (const [name, arrange, msg] of cases) {
    const { check } = await start(configured);
    arrange();
    const s = await check();
    assert.equal(s.status, "error", name);
    assert.match(s.error, msg, name);
    assert.doesNotMatch(s.error, name === "dns" || name === "timeout" ? /签名|404/ : /无法连接|超时/, `${name}: not mixed with another cause`);
    assert.equal(s.manualDownloadUrl, OFFERED, name);
  }
  const offline = await start(configured, { online: false });
  globalThis.fetch = async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND" } }); };
  assert.match((await offline.check()).error, /未连接网络/);
});

test("configuration 1: offline, then a retry with a verified feed replaces the error", async () => {
  const run = await start(configured, { online: false });
  globalThis.fetch = async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENETUNREACH" } }); };
  assert.equal((await run.check()).status, "error");
  run.stub.online = true;
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.4", ASSET) });
  const s = await run.check();
  assert.deepEqual([s.status, s.latestVersion, s.error, s.manualDownloadUrl], ["up-to-date", "0.6.4", undefined, undefined]);
});

test("configuration 1: up to date only for a verified feed that is not newer; newer is available", async () => {
  const same = await start(configured, { version: "0.6.4" });
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.4", ASSET) });
  assert.equal((await same.check()).status, "up-to-date");
  const older = await start(configured, { version: "0.6.5" });
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.4", ASSET) });
  assert.equal((await older.check()).status, "up-to-date");
  const newer = await start(configured, { version: "0.6.4" });
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.5", ASSET) });
  const s = await newer.check();
  assert.deepEqual([s.status, s.latestVersion], ["available", "0.6.5"]);
});

test("configuration 1: an installer that does not match the feed sha256 is discarded with its own message", async () => {
  const run = await start(configured, { version: "0.6.4" });
  const wrong = Buffer.from(installer); wrong[0] ^= 0xff;
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.5", ASSET), [ASSET.url]: () => new Response(wrong, { status: 200 }) });
  assert.equal((await run.check()).status, "available");
  await assert.rejects(run.download(), /更新包校验失败（sha256 或大小与清单不一致），已停止更新/);
  const left = fs.readdirSync(path.join(run.userData, "update-cache")).filter((f) => /\.exe$/.test(f));
  assert.deepEqual(left, [], "no mismatching installer is kept");
});

test("the official download page is opened by the main process at a fixed https URL", async () => {
  process.env.FLUXGATE_SITE_ORIGIN = "https://evil.example";
  try {
    const run = await start(unconfigured);
    assert.equal((await run.check()).manualDownloadUrl, OFFERED, "not taken from FLUXGATE_SITE_ORIGIN");
    assert.deepEqual(await run.openPage("https://evil.example/"), { ok: true });
    assert.deepEqual(run.stub.opened, [SITE], "the renderer cannot choose the URL");
  } finally {
    delete process.env.FLUXGATE_SITE_ORIGIN;
  }
});

test("unexpected errors show a normalized message; the raw text (paths) only goes to the log", async () => {
  const lines = [];
  const run = await start(configured, { version: "0.6.4" });
  run.mod.registerUpdater(() => null, (l) => lines.push(l));
  serve({ [`${BASE}latest.json`]: signedFeed("0.6.5", ASSET), [ASSET.url]: () => { throw new Error("EACCES: permission denied, open 'C:\\Users\\someone\\secret\\file'"); } });
  assert.equal((await run.check()).status, "available");
  const err = await run.download().then(() => null, (e) => e);
  assert.ok(err);
  assert.doesNotMatch(err.message, /someone|secret|EACCES/);
  const state = await run.stub.handlers["studio:update-state"]();
  assert.doesNotMatch(state.error, /someone|secret|EACCES/);
});

test("download and apply errors keep the cause-specific text of update source errors", async () => {
  const run = await start(configured);
  const E = run.mod.UpdateSourceError;
  assert.match(run.mod.uiMessage(new E("all_sources_failed", "x", [{ source: "fluxgate", outcome: "bad_signature" }])), /签名校验失败/);
  assert.match(run.mod.uiMessage(new E("all_sources_failed", "x", [{ source: "fluxgate", outcome: "downgrade" }])), /拒绝降级/);
  assert.match(run.mod.uiMessage(new E("not_runnable", "x")), /更新包校验失败/);
  assert.equal(run.mod.uiMessage(new Error("EPERM: operation not permitted, open D:/private/file")), run.mod.UNEXPECTED_MESSAGE);
});

test("the switch for automatic updates stops only the checks nobody asked for, and counts at once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  let on = false, asked = 0;
  globalThis.fetch = async () => (asked++, new Response("no", { status: 404 }));
  const settle = () => new Promise((r) => setImmediate(() => setImmediate(() => setImmediate(r))));
  const { check } = await start(configured, { opts: { autoCheck: () => on } });
  t.mock.timers.tick(6 * 36e5 + 2e4);
  await settle();
  assert.equal(asked, 0);
  await check();
  assert.equal(asked, 1, "asked by hand");
  on = true;
  t.mock.timers.tick(6 * 36e5);
  await settle();
  assert.equal(asked, 2);
});
