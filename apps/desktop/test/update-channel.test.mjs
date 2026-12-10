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
const { assertDeclaredUpdateChannel } = await import(pathToFileURL(path.resolve("../../tools/update-channel-check.mjs")).href);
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

test("packaging refuses a build without a declared channel", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-channel-"));
  try {
    assert.throws(() => assertDeclaredUpdateChannel(root), /FLUXGATE_UPDATE_CHANNEL/);
    fs.mkdirSync(path.join(root, "apps/desktop/dist"), { recursive: true });
    fs.writeFileSync(path.join(root, "apps/desktop/dist/update-channel.json"), JSON.stringify({ channel: "undeclared" }));
    assert.throws(() => assertDeclaredUpdateChannel(root), /undeclared/);
    fs.writeFileSync(path.join(root, "apps/desktop/dist/update-channel.json"), JSON.stringify({ channel: "disabled" }));
    assert.equal(assertDeclaredUpdateChannel(root).channel, "disabled");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
