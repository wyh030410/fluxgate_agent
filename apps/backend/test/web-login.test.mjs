// Signing in through the website (docs/LOGIN-FLOW.md): the page hands over an encrypted key, once, for one attempt.
import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { loadIntegration } from "./helpers/integration.mjs";

const { subtle } = webcrypto;
const enc = (bytes) => Buffer.from(bytes).toString("base64url");

/** What <site>/connect.html does after "Allow" (fluxgate-server site/src/lib/clientLogin.ts). */
async function seal(link, content) {
  const params = new URLSearchParams(new URL(link).hash.slice(1)), state = Buffer.from(params.get("s"), "base64url");
  const theirs = await subtle.importKey("raw", Buffer.from(params.get("k"), "base64url"), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const mine = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
  const shared = await subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: theirs }, mine.privateKey, 256), "HKDF", false, ["deriveKey"]);
  const key = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: state, info: Buffer.from("fluxgate-login-1") }, shared, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const data = await subtle.encrypt({ name: "AES-GCM", iv, additionalData: state }, key, Buffer.from(JSON.stringify(content)));
  return `http://127.0.0.1:${params.get("p")}/login?s=${params.get("s")}&e=${enc(await subtle.exportKey("raw", mine.publicKey))}&d=${enc(Buffer.concat([iv, Buffer.from(data)]))}`;
}
const visit = async (url, init) => { const r = await fetch(url, { redirect: "manual", ...init }); return [r.status, r.headers.get("location")?.split("#")[1] ?? null]; };

async function setup(t) {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const loaded = await loadIntegration(t, gateway);
  const signIn = async (user, key, options) => { const { id, url } = await loaded.m.startWebLogin(options); return { id, answer: await visit(await seal(url, { key, user })) }; };
  return { gateway, signIn, ...loaded };
}

test("the page hands over the key; no address and no answer to the interface shows it", async (t) => {
  const { gateway, m } = await setup(t);
  const { id, url } = await m.startWebLogin();
  assert.match(url, new RegExp(`^${gateway.base}/connect\\.html#p=\\d+&k=[\\w-]{87}&s=[\\w-]{22}&x=\\d{10}$`));
  assert.deepEqual(m.webLoginState(id), { state: "waiting" });
  const back = await seal(url, { key: MOCK_KEYS.A, user: 7 });
  assert.equal(back.includes(MOCK_KEYS.A), false);
  assert.deepEqual(await visit(back), [302, "done"]);
  assert.deepEqual(m.webLoginState(id), { state: "finished", result: { ok: true } });
  assert.equal(m.currentKey(), MOCK_KEYS.A);
  assert.equal(JSON.stringify(m.webLoginState(id)).includes(MOCK_KEYS.A), false);
});

test("anything not made for this attempt is refused, and the attempt goes on", async (t) => {
  const { m } = await setup(t);
  const first = await m.startWebLogin();
  const old = await seal(first.url, { key: MOCK_KEYS.A, user: 7 });
  const { id, url } = await m.startWebLogin();
  await assert.rejects(visit(old), "the earlier attempt does not listen any more");
  assert.deepEqual(m.webLoginState(first.id), { state: "expired" });

  const good = await seal(url, { key: MOCK_KEYS.A, user: 7 }), state = new URL(url).hash.match(/s=([\w-]+)/)[1];
  assert.deepEqual(await visit(good.replace(state, enc(Buffer.alloc(16)))), [404, null], "another state");
  assert.deepEqual(await visit(good.replace("/login?", "/other?")), [404, null]);
  assert.deepEqual(await visit(good, { method: "POST" }), [404, null]);
  assert.deepEqual(await visit(good.replace("127.0.0.1", "localhost")).catch(() => [404, null]), [404, null], "another host name");
  const foreign = new URL(old).searchParams.get("d");
  assert.deepEqual(await visit(good.replace(/d=.*/, `d=${foreign}`)), [302, "failed"], "encrypted for another attempt");
  assert.deepEqual(await visit(await seal(url, { key: MOCK_KEYS.A })), [302, "failed"], "without a user");
  assert.equal(m.currentKey(), null);
  assert.deepEqual(m.webLoginState(id), { state: "waiting" });
  assert.deepEqual(await visit(good), [302, "done"]);
  assert.equal(m.currentKey(), MOCK_KEYS.A);
});

test("a cancelled attempt stores nothing; a key the gateway refuses is reported", async (t) => {
  const { m, signIn } = await setup(t);
  const { id, url } = await m.startWebLogin();
  m.cancelWebLogin(id);
  await assert.rejects(visit(await seal(url, { key: MOCK_KEYS.A, user: 7 })));
  const refused = await signIn(7, "sk-unknown-key-000000000000");
  assert.deepEqual(refused.answer, [302, "failed"]);
  assert.deepEqual(m.webLoginState(refused.id), { state: "finished", result: { ok: false, code: "INVALID_KEY" } });
  assert.equal(m.currentKey(), null);
});

test("the website says who it is: the same person finds their sessions with a new key, another person starts empty", async (t) => {
  const { m, signIn } = await setup(t);
  await signIn(7, MOCK_KEYS.A);
  const mine = m.currentOwner();
  await m.logout();
  const other = await signIn(8, MOCK_KEYS.B);
  assert.deepEqual(m.webLoginState(other.id).result, { ok: true }, "no question: everybody here is known");
  assert.notEqual(m.currentOwner(), mine);
  await m.logout();
  // The first person made a new key meanwhile: here the one that was used by nobody else.
  const again = await signIn(7, MOCK_KEYS.B);
  assert.deepEqual(m.webLoginState(again.id).result, { ok: true });
  assert.equal(m.currentOwner(), mine, "the user counts, not the key");
});

test("someone who used a pasted key before is asked once, then known", async (t) => {
  const { m, signIn } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const mine = m.currentOwner();
  await m.logout();
  const { id, answer } = await signIn(7, MOCK_KEYS.B);
  assert.deepEqual(answer, [302, "done"]);
  assert.equal(m.webLoginState(id).result.code, "CHOOSE_ACCOUNT");
  assert.equal(m.currentKey(), null, "nothing is stored before the answer");
  assert.deepEqual((await m.chooseWebLoginAccount(id, mine)).result, { ok: true });
  assert.equal(m.currentOwner(), mine);
  await m.logout();
  assert.deepEqual(m.webLoginState((await signIn(7, MOCK_KEYS.B)).id).result, { ok: true });
  assert.equal(m.currentOwner(), mine);
});

test("the pasted key itself needs no question when it comes back through the website", async (t) => {
  const { m, signIn } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const mine = m.currentOwner();
  await m.logout();
  assert.deepEqual(m.webLoginState((await signIn(7, MOCK_KEYS.A)).id).result, { ok: true });
  assert.equal(m.currentOwner(), mine);
});

test("cancelled or replaced while the gateway checks the key: nothing is stored", async (t) => {
  for (const stop of ["cancelWebLogin", "startWebLogin"]) {
    const { gateway, m } = await setup(t);
    const { id, url } = await m.startWebLogin();
    const real = globalThis.fetch;
    let asked, go;
    const reached = new Promise((r) => (asked = r)), released = new Promise((r) => (go = r));
    globalThis.fetch = async (input, init) => {
      if (String(input?.url ?? input).startsWith(`${gateway.base}/v1/usage`)) { asked(); await released; }
      return real(input, init);
    };
    t.after(() => { globalThis.fetch = real; });
    const answer = visit(await seal(url, { key: MOCK_KEYS.A, user: 7 })).catch(() => null);
    await reached;
    assert.deepEqual(m.webLoginState(id), { state: "checking" });
    await m[stop](id);
    go();
    await answer;
    globalThis.fetch = real;
    assert.equal(m.currentKey(), null, stop);
    assert.equal(m.localAccounts().length, 0, stop);
  }
});

test("a wrong answer can be corrected with the next sign-in, and stays corrected", async (t) => {
  const { m, signIn } = await setup(t);
  await m.connectWithKey(MOCK_KEYS.A);
  const mine = m.currentOwner();
  await m.logout();
  const first = await signIn(7, MOCK_KEYS.B);
  await m.chooseWebLoginAccount(first.id, "new");
  assert.notEqual(m.currentOwner(), mine);
  await m.logout();
  const second = await signIn(7, MOCK_KEYS.B, { choose: true });
  assert.equal(m.webLoginState(second.id).result.code, "CHOOSE_ACCOUNT");
  await m.chooseWebLoginAccount(second.id, mine);
  assert.equal(m.currentOwner(), mine);
  await m.logout();
  await signIn(7, MOCK_KEYS.B);
  assert.equal(m.currentOwner(), mine);
});

test("the sessions of another website user are neither offered nor given", async (t) => {
  const { m, signIn } = await setup(t);
  await signIn(7, MOCK_KEYS.A);
  const theirs = m.currentOwner();
  await m.logout();
  await m.connectWithKey(MOCK_KEYS.B, { account: "new" });
  const pasted = m.currentOwner();
  await m.logout();
  const { id } = await signIn(8, MOCK_KEYS.A2);
  assert.deepEqual(m.webLoginState(id).result.accounts.map((a) => a.owner), [pasted]);
  await m.chooseWebLoginAccount(id, theirs);
  assert.equal(m.webLoginState(id).result.code, "CHOOSE_ACCOUNT", "asked again");
  assert.equal(m.currentKey(), null);
  // Also with a key that the first person used here.
  await m.chooseWebLoginAccount(id, "new");
  await m.logout();
  await signIn(7, MOCK_KEYS.A);
  assert.equal(m.currentOwner(), theirs, "still the first person's");
});
