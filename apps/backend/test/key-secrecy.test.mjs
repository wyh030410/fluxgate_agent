// The personal key must not reach the disk or the output in clear. The real backend process connects with
// a canary key, has a conversation, meets an error and stops; then every file it wrote and everything it
// printed is searched. The desktop side (Electron logs, crash dumps, the engine's own files) is covered
// the same way by tools/smoke/ui (scenario "key-canary").
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { containsKey, searchKey } from "../../../tools/smoke/find-key.mjs";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";

const CANARY = MOCK_KEYS.CANARY;
const findKey = (data) => containsKey(data, CANARY);

test("canary key: a conversation leaves no plaintext key in files, output or answers", { timeout: 120_000 }, async (t) => {
  const defer = cleanups(t);
  const generated = path.resolve("test/.generated");
  await mkdir(generated, { recursive: true });
  const dir = await mkdtemp(path.join(generated, "canary-"));
  defer(() => rm(dir, { recursive: true, force: true }));
  const gateway = await startMockGateway();
  defer(() => gateway.close());
  const dataDir = path.join(dir, "data");
  await mkdir(dataDir);
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file);
  const run = await startBackend({ file, dataDir, site: gateway.base });
  defer(() => run.stop());
  const answers = [];
  const api = async (...args) => { const data = await run.api(...args); answers.push(JSON.stringify(data)); return data; };

  assert.equal((await api("POST", "/integration/connect", { key: `${CANARY}!` })).ok, false, "a mistyped key is refused");
  assert.deepEqual(await api("POST", "/integration/connect", { key: CANARY }), { ok: true });
  const chat = async (text) => {
    const session = await api("POST", "/quick/sessions", { title: "canary" });
    const res = await run.fetch(`/quick/sessions/${session.id}/chat`, { method: "POST", headers: { Accept: "text/event-stream" }, body: JSON.stringify({ text }) });
    const sse = await res.text();
    answers.push(sse);
    return sse;
  };
  assert.match(await chat("hello"), /MOCK/, "the conversation reached the gateway and was answered");
  assert.equal(gateway.requests.some((r) => r.path === "/v1/messages" && r.user === "CANARY"), true, "with the canary key");
  for (const p of ["/integration/status", "/integration/overview?fresh=1", "/integration/subscription", "/ai-configs", "/settings"]) answers.push(await (await run.fetch(p)).text());
  gateway.mode.messages = "404-model";
  await chat("model gone");
  gateway.mode.messages = "ok";
  gateway.keys.get(CANARY).code = "API_KEY_DISABLED";
  await chat("refused");
  assert.equal((await api("GET", "/integration/status")).reconnect, true);
  gateway.keys.get(CANARY).code = "";
  assert.deepEqual(await api("POST", "/integration/connect", { key: CANARY }), { ok: true });
  await run.stop();

  assert.equal(findKey(Buffer.from(answers.join("\n"))), false, "answers to the UI");
  assert.deepEqual(run.output.split("\n").filter((line) => findKey(Buffer.from(line))).map((line) => line.replaceAll(CANARY, "<KEY>")), [], "standard output and error (the desktop app writes them to its log)");
  const { hits, files } = await searchKey(dataDir, CANARY);
  assert.ok(files >= 2, "the data directory was searched");
  assert.deepEqual(hits, [], "files with the key in clear");
});

test("the search recognises the key in every form it looks for", () => {
  const hex = [...CANARY].map((c) => c.charCodeAt(0).toString(16));
  const forms = {
    clear: CANARY, "first part only": CANARY.slice(0, 20), base64: Buffer.from(`x${CANARY}yz`).toString("base64"),
    "percent-encoded": hex.map((h) => `%${h}`).join(""), "percent-encoded, upper case": hex.map((h) => `%${h.toUpperCase()}`).join(""),
    "\\u-escaped": hex.map((h) => `\\u00${h}`).join(""), "\\u-escaped, upper case": hex.map((h) => `\\u00${h.toUpperCase()}`).join("")
  };
  for (const [name, text] of Object.entries(forms)) {
    assert.equal(findKey(Buffer.from(`a ${text} b`)), true, name);
    if (name !== "base64") assert.equal(findKey(Buffer.from(`a ${text} b`, "utf16le")), true, `${name}, UTF-16`);
  }
  assert.equal(findKey(Buffer.from(encodeURIComponent(MOCK_KEYS.A))), false);
});
