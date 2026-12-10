// The desktop build declares its update channel explicitly (scripts/build.mjs); packaging refuses
// an undeclared build (tools/update-channel-check.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const { resolveUpdateChannel } = await import(pathToFileURL(path.resolve("scripts/build.mjs")).href);
const { assertDeclaredUpdateChannel, assertStagedMain } = await import(pathToFileURL(path.resolve("../../tools/update-channel-check.mjs")).href);
const SOURCES = JSON.stringify({ sources: [{ id: "fluxgate", baseUrl: "https://fluxgate.tech/download/", feedUrl: "https://fluxgate.tech/download/latest.json" }] });
const KEYS = JSON.stringify({ keys: [{ spki: crypto.generateKeyPairSync("ed25519").publicKey.export({ format: "der", type: "spki" }).toString("base64") }] });

test("explicit declarations", async () => {
  assert.equal((await resolveUpdateChannel({ FLUXGATE_UPDATE_CHANNEL: "disabled" })).channel, "disabled");
  assert.deepEqual((await resolveUpdateChannel({ FLUXGATE_UPDATE_CHANNEL: "disabled" })).define, {});
  const on = await resolveUpdateChannel({ FLUXGATE_UPDATE_CHANNEL: "enabled", FLUXGATE_UPDATE_SOURCES_JSON: SOURCES, FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS });
  assert.equal(on.channel, "enabled");
  assert.deepEqual(Object.keys(on.define).sort(), ["__FLUXGATE_UPDATE_PUBLIC_KEYS__", "__FLUXGATE_UPDATE_SOURCES__"]);
  assert.equal((await resolveUpdateChannel({})).channel, "undeclared", "development / CI builds still work");
});

test("incomplete or contradictory configurations fail", async () => {
  const bad = [
    [{ FLUXGATE_UPDATE_SOURCES_JSON: SOURCES }, /both/],
    [{ FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS }, /both/],
    [{ FLUXGATE_UPDATE_CHANNEL: "enabled" }, /needs/],
    [{ FLUXGATE_UPDATE_CHANNEL: "enabled", FLUXGATE_UPDATE_SOURCES_JSON: SOURCES }, /both/],
    [{ FLUXGATE_UPDATE_CHANNEL: "disabled", FLUXGATE_UPDATE_SOURCES_JSON: SOURCES, FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS }, /disabled/],
    [{ FLUXGATE_UPDATE_SOURCES_JSON: SOURCES, FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS }, /declare/],
    [{ FLUXGATE_UPDATE_CHANNEL: "on" }, /must be/],
    [{ FLUXGATE_UPDATE_CHANNEL: "enabled", FLUXGATE_UPDATE_SOURCES_JSON: SOURCES.replace("https://fluxgate.tech/download/latest", "http://fluxgate.tech/download/latest"), FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS }, /SOURCES/],
    [{ FLUXGATE_UPDATE_CHANNEL: "enabled", FLUXGATE_UPDATE_SOURCES_JSON: SOURCES, FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: JSON.stringify({ keys: [{ spki: "bm90IGEga2V5IGF0IGFsbCBidXQgbG9uZyBlbm91Z2ggdG8gcGFzcw==" }] }) }, /KEYS/],
    [{ FLUXGATE_UPDATE_CHANNEL: "enabled", FLUXGATE_UPDATE_SOURCES_JSON: "{", FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: KEYS }, /JSON/]
  ];
  for (const [env, msg] of bad) await assert.rejects(resolveUpdateChannel(env), msg, JSON.stringify(env).slice(0, 80));
});

test("packaging checks the record against the main.js it packages", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-channel-"));
  const dist = path.join(root, "apps/desktop/dist");
  const write = (main, rec) => {
    fs.writeFileSync(path.join(dist, "main.js"), main);
    if (rec) fs.writeFileSync(path.join(dist, "update-channel.json"), JSON.stringify({ ...rec, mainSha256: rec.mainSha256 ?? crypto.createHash("sha256").update(main).digest("hex") }));
    else fs.rmSync(path.join(dist, "update-channel.json"), { force: true });
  };
  const off = 'var S = typeof __FLUXGATE_UPDATE_SOURCES__ !== "undefined" ? __FLUXGATE_UPDATE_SOURCES__ : {}; var K = typeof __FLUXGATE_UPDATE_PUBLIC_KEYS__ !== "undefined" ? __FLUXGATE_UPDATE_PUBLIC_KEYS__ : {};';
  const spki = JSON.parse(KEYS).keys[0].spki;
  const on = `var S = {"sources":[{"feedUrl":"https://fluxgate.tech/download/latest.json"}]}; var K = {"keys":[{"spki":"${spki}"}]};`;
  const enabled = { channel: "enabled", sources: ["fluxgate"], keyIds: ["k"], feedUrls: ["https://fluxgate.tech/download/latest.json"], spkis: [spki] };
  try {
    fs.mkdirSync(dist, { recursive: true });
    write(off, null);
    assert.throws(() => assertDeclaredUpdateChannel(root), /FLUXGATE_UPDATE_CHANNEL/, "no record");
    write(off, { channel: "undeclared" });
    assert.throws(() => assertDeclaredUpdateChannel(root), /undeclared/);
    write(off, { channel: "disabled" });
    assert.equal(assertDeclaredUpdateChannel(root).channel, "disabled");
    write(off, { channel: "disabled", mainSha256: "0".repeat(64) });
    assert.throws(() => assertDeclaredUpdateChannel(root), /does not match/, "main.js rebuilt after the record");
    write(on, { channel: "disabled" });
    assert.throws(() => assertDeclaredUpdateChannel(root), /compiled-in update sources/, "disabled record, enabled bundle");
    write(off + ' var X = { feedUrl: "https://evil.example/latest.json" };', { channel: "disabled" });
    assert.throws(() => assertDeclaredUpdateChannel(root), /feed URL or a signing key/, "hand-written source in a disabled bundle");
    write(off + ` var Y = { keys: [{ spki: "${spki}" }] };`, { channel: "disabled" });
    assert.throws(() => assertDeclaredUpdateChannel(root), /feed URL or a signing key/, "hand-written key in a disabled bundle");
    write(on, enabled);
    assert.equal(assertDeclaredUpdateChannel(root).channel, "enabled");
    write(off, enabled);
    assert.throws(() => assertDeclaredUpdateChannel(root), /no compiled-in update sources/, "enabled record, disabled bundle");
    write(on.replace(spki, "x"), enabled);
    assert.throws(() => assertDeclaredUpdateChannel(root), /public key/);
    write(on.replace("latest.json", "other.json"), enabled);
    assert.throws(() => assertDeclaredUpdateChannel(root), /does not contain the feed/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("the staged main.js must be the one the record describes", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-staged-"));
  try {
    const dist = path.join(root, "apps/desktop/dist"), stage = path.join(root, "stage");
    fs.mkdirSync(dist, { recursive: true }); fs.mkdirSync(stage);
    fs.writeFileSync(path.join(dist, "main.js"), "main");
    fs.writeFileSync(path.join(dist, "update-channel.json"), JSON.stringify({ channel: "disabled", mainSha256: crypto.createHash("sha256").update("main").digest("hex") }));
    fs.writeFileSync(path.join(stage, "main.js"), "main");
    assert.ok(assertStagedMain(root, stage));
    fs.writeFileSync(path.join(stage, "main.js"), "other");
    assert.throws(() => assertStagedMain(root, stage), /not the main.js/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
