// Connecting with a personal API key (docs/LOGIN-FLOW.md): the gateway checks the key before anything is
// stored, the models become platform rows, a refused key asks to reconnect, signing out stays local.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { loadIntegration, waitFor } from "./helpers/integration.mjs";

async function setup(t, options) {
  const gateway = await startMockGateway(options);
  t.after(() => gateway.close());
  return { gateway, ...(await loadIntegration(t, gateway)) };
}
const platformRows = (m) => m.db.select().from(m.schema_exports.aiServiceConfigs).all().filter((r) => JSON.parse(r.settings || "{}").platform === true);
const activeModels = (m) => platformRows(m).filter((r) => r.isActive).map((r) => JSON.parse(r.settings).catalog_id).sort();
const count = (gateway, path) => gateway.requests.filter((r) => r.path === path).length;

test("a pasted key is checked with GET /v1/usage, then the models become platform rows without the key", async (t) => {
  const { gateway, m } = await setup(t);
  assert.deepEqual(await m.connectWithKey(`  ${MOCK_KEYS.A}\n`), { ok: true }, "spaces around the pasted key do not matter");
  assert.deepEqual(gateway.requests.map((r) => [r.path, r.user]), [["/v1/usage", "A"], ["/v1/models", "A"]]);

  const status = m.getFluxgateStatus();
  assert.equal(status.logged_in, true);
  assert.equal(status.reconnect, false);
  assert.match(status.account.id, /^[0-9a-f]{32}$/, "the local owner is a random id");
  assert.equal(JSON.stringify(status).includes(MOCK_KEYS.A), false, "the status shows only the last characters of the key");

  assert.deepEqual(activeModels(m), ["claude-haiku-4-5", "claude-sonnet-4-5"]);
  const rows = platformRows(m);
  assert.equal(rows.every((r) => r.serviceType === "text" && r.provider === "anthropic" && r.apiKey === "" && r.baseUrl === gateway.base), true);
  assert.equal(m.withPlatformKey(rows[0]).apiKey, MOCK_KEYS.A, "the key is added when a row is used");
});

test("a key that does not check out is not stored, and the answer does not repeat it", async (t) => {
  const { gateway, m, sqlite } = await setup(t);
  const cases = [
    ["not a key", "FORMAT"],
    ["", "FORMAT"],
    ["sk-unknown-key-000000000000", "INVALID_KEY"]
  ];
  for (const [code, expected] of [["API_KEY_DISABLED", "INVALID_KEY"], ["API_KEY_EXPIRED", "INVALID_KEY"], ["USER_INACTIVE", "INVALID_KEY"], ["ACCESS_DENIED", "UNCONFIRMED"]]) {
    gateway.keys.set(`sk-refused-${code}-0000`, { user: "A", code });
    cases.push([`sk-refused-${code}-0000`, expected]);
  }
  for (const [key, code] of cases) {
    const result = await m.connectWithKey(key);
    assert.deepEqual(result, { ok: false, code }, key);
  }
  gateway.mode.usage = "502";
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: false, code: "UNCONFIRMED" });
  await gateway.close();
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: false, code: "UNREACHABLE" });

  assert.equal(m.getFluxgateStatus().logged_in, false);
  assert.deepEqual(m.localAccounts(), []);
  assert.deepEqual(platformRows(m), []);
  assert.equal((await readFile(sqlite, "latin1")).includes("fluxgate:accounts"), false, "nothing was written");
});

test("the key survives a restart encrypted; without network the user is still signed in", async (t) => {
  const { gateway, m, restart, sqlite } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const owner = m.currentOwner();
  gateway.mode.api = "502";
  const again = await restart();
  await again.resumeAccount();
  assert.equal(again.currentKey(), MOCK_KEYS.A);
  assert.equal(again.currentOwner(), owner);
  assert.equal(again.getFluxgateStatus().logged_in, true, "an outage does not sign anybody out");
  assert.equal(activeModels(again).length, 2, "the last known models stay");
  again.db.$client.pragma("wal_checkpoint(TRUNCATE)");
  assert.equal((await readFile(sqlite, "latin1")).includes(MOCK_KEYS.A), false, "the database holds no plaintext key");
});

test("signing out is local: no request, no key left, the same key finds the same owner again", async (t) => {
  const { gateway, m, restart } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const owner = m.currentOwner();
  const requests = gateway.requests.length;
  await m.logout();
  assert.equal(gateway.requests.length, requests, "the key on the website is not touched");
  assert.deepEqual([m.getFluxgateStatus().logged_in, m.getFluxgateStatus().reconnect, m.currentKey()], [false, false, null]);
  assert.deepEqual(activeModels(m), []);
  assert.equal((await restart()).currentKey(), null);
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
  assert.equal(m.currentOwner(), owner);
});

test("an unknown key while accounts exist: the user says whose it is, nothing is guessed", async (t) => {
  const { m } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const a = m.currentOwner();

  const asked = await m.connectWithKey(MOCK_KEYS.A2);
  assert.equal(asked.code, "CHOOSE_ACCOUNT");
  assert.deepEqual(asked.accounts.map((x) => [x.owner, x.hint]), [[a, MOCK_KEYS.A.slice(-4)]]);
  assert.equal(m.currentKey(), MOCK_KEYS.A, "asking changes nothing");
  assert.equal((await m.connectWithKey(MOCK_KEYS.A2, "f".repeat(32))).code, "CHOOSE_ACCOUNT", "an owner that does not exist is not an answer");

  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A2, a), { ok: true });
  assert.equal(m.currentOwner(), a, "same person, new key: the local sessions stay");
  assert.deepEqual(m.supersededOwners(), []);

  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.B, m.NEW_ACCOUNT), { ok: true });
  const b = m.currentOwner();
  assert.notEqual(b, a, "another person starts with an empty workbench");
  assert.deepEqual(m.supersededOwners(), [a]);

  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true }, "a key used before needs no question");
  assert.equal(m.currentOwner(), a);
});

for (const [code, path] of [["API_KEY_DISABLED", "/v1/usage"], ["INVALID_API_KEY", "/v1/models"], ["API_KEY_EXPIRED", "/v1/usage"], ["USER_INACTIVE", "/v1/models"]]) {
  test(`${code} on ${path}: the key is forgotten once, the user is asked to reconnect, nothing retries`, async (t) => {
    const { gateway, m, restart } = await setup(t);
    await m.connectWithKey(MOCK_KEYS.A);
    const owner = m.currentOwner();
    const events = [];
    m.onAccountChange((e) => events.push(e));
    gateway.keys.get(MOCK_KEYS.A).code = code;
    await (path === "/v1/usage" ? m.fetchOverview(true) : m.refreshModels());
    assert.deepEqual([m.getFluxgateStatus().logged_in, m.getFluxgateStatus().reconnect], [false, true]);
    assert.deepEqual(events, [{ type: "key_refused", owner }]);
    assert.deepEqual(activeModels(m), []);

    const requests = gateway.requests.length;
    await Promise.all([m.fetchOverview(true), m.refreshModels(), m.fetchLimits(), m.fetchUsageTrend("7d")]);
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(gateway.requests.length, requests, "a refused key is not sent again");
    const again = await restart();
    await again.resumeAccount();
    assert.equal(again.getFluxgateStatus().reconnect, true, "still asked after a restart");

    gateway.keys.get(MOCK_KEYS.A).code = "";
    assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
    assert.equal(m.currentOwner(), owner);
  });
}

test("errors that are not about the key keep it", async (t) => {
  const { gateway, m } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  for (const code of ["INSUFFICIENT_BALANCE", "ACCESS_DENIED", "API_KEY_QUOTA_EXHAUSTED"]) {
    gateway.keys.get(MOCK_KEYS.A).code = code;
    await m.fetchOverview(true);
    assert.equal(m.getFluxgateStatus().logged_in, true, code);
  }
});

test("a model the gateway does not have is recognised in both forms sub2api uses; other 404s are not", async (t) => {
  const { m } = await setup(t);
  const reason = (type) => m.extractStudioServiceError({ statusCode: 404, responseBody: JSON.stringify({ type: "error", error: { type, message: "x" } }) })?.reason;
  assert.equal(reason("model_not_found"), "MODEL_UNAVAILABLE");
  assert.equal(reason("not_found_error"), "MODEL_UNAVAILABLE");
  assert.equal(reason("api_error"), undefined);
});

test("late answers do not bring back an ended state", async (t) => {
  const { gateway, m } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);

  let release = gateway.hold("/v1/models");
  const sync = m.refreshModels();
  await waitFor("the model request", () => count(gateway, "/v1/models") === 2);
  await m.logout();
  release();
  assert.equal(await sync, false);
  assert.deepEqual(activeModels(m), [], "a model list read before the sign-out switches nothing on");

  release = gateway.hold("/v1/usage");
  const connecting = m.connectWithKey(MOCK_KEYS.A);
  await waitFor("the key check", () => gateway.requests.at(-1).path === "/v1/usage");
  await m.logout();
  release();
  assert.deepEqual(await connecting, { ok: false, code: "SUPERSEDED" });
  assert.equal(m.getFluxgateStatus().logged_in, false, "a sign-out during the check wins");

  // The refusal of an old key must not end the connection made with a new one.
  await m.connectWithKey(MOCK_KEYS.A);
  await m.connectWithKey(MOCK_KEYS.A2, m.currentOwner());
  await m.reportKeyRefused(MOCK_KEYS.A, "INVALID_API_KEY");
  assert.equal(m.currentKey(), MOCK_KEYS.A2);
});

test("without an encryption key nothing is written: the key lasts until the app exits", async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const { m, restart, sqlite } = await loadIntegration(t, gateway, { secret: null });
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
  m.db.$client.pragma("wal_checkpoint(TRUNCATE)");
  assert.equal((await readFile(sqlite, "latin1")).includes(MOCK_KEYS.A), false);
  assert.equal((await restart()).currentKey(), null);
});

test("credentials and platform rows of the retired gateway are cleared at start; other rows stay", async (t) => {
  const { m } = await setup(t);
  const { aiServiceConfigs, appSettings } = m.schema_exports;
  const ts = new Date().toISOString();
  const row = (values) => m.db.insert(aiServiceConfigs).values({ serviceType: "text", baseUrl: "http://old.invalid", model: '["m"]', priority: 100, isActive: true, createdAt: ts, updatedAt: ts, ...values }).run();
  row({ provider: "anthropic", name: "old platform", apiKey: "old-platform-key", settings: '{"platform":true,"catalog_id":"claude-a","client_kind":"studio_claude"}' });
  row({ provider: "openai", name: "own key", apiKey: "own-key", settings: null });
  for (const key of ["fluxgate:session", "fluxgate:client_keys", "fluxgate:studio_key"]) m.db.insert(appSettings).values({ key, value: "old", updatedAt: ts }).run();

  await m.resumeAccount();
  const rows = Object.fromEntries(m.db.select().from(aiServiceConfigs).all().map((r) => [r.name, r]));
  assert.deepEqual([rows["old platform"].isActive, rows["old platform"].apiKey], [false, ""]);
  assert.deepEqual([rows["own key"].isActive, rows["own key"].apiKey], [true, "own-key"]);
  assert.deepEqual(m.db.select().from(appSettings).all().filter((s) => s.value === "old"), []);
});
