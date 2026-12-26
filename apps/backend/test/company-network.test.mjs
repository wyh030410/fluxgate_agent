// The certificates of a company network: its authority and a client certificate, for the app's own requests and for the
// engine. Everything is made for this test and none of it is installed; the servers are on 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import { ENGINE, bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const openssl = ["D:/Git/mingw64/bin/openssl.exe", "C:/Program Files/Git/mingw64/bin/openssl.exe", "openssl"].find((f) => spawnSync(f, ["version"], { windowsHide: true }).status === 0);
const KEY = "sk-company-test-key-0001", PASSWORD = "Tr0ub4dor pass phrase", skip = !openssl && "openssl not found";
const s = scratch("company"), open = [];
let gateway, seen = [];
if (openssl) {
  const run = (...args) => { const r = spawnSync(openssl, args, { cwd: s.root, encoding: "utf8", windowsHide: true, env: { ...process.env, MSYS_NO_PATHCONV: "1" } }); assert.equal(r.status, 0, r.stderr); };
  s.put("c.cnf", "[req]\ndistinguished_name=dn\nprompt=no\nx509_extensions=ca\n[dn]\nCN=Example Corp Root CA\n[ca]\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\n[leaf]\nsubjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=CA:FALSE\n");
  run("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "ca.key", "-out", "ca.pem", "-config", "c.cnf");
  run("x509", "-in", "ca.pem", "-outform", "DER", "-out", "ca.cer");
  for (const name of ["server", "laptop"]) {
    run("req", "-new", "-newkey", "rsa:2048", "-nodes", "-subj", `/CN=${name}`, "-keyout", `${name}.key`, "-out", `${name}.csr`, "-config", "c.cnf");
    run("x509", "-req", "-in", `${name}.csr`, "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-days", "2", "-extfile", "c.cnf", "-extensions", "leaf", "-out", `${name}.pem`);
  }
  run("pkcs8", "-topk8", "-in", "laptop.key", "-out", "locked.key", "-passout", `pass:${PASSWORD}`);
  gateway = https.createServer({ key: fs.readFileSync(s.at("server.key")), cert: fs.readFileSync(s.at("server.pem")), ca: fs.readFileSync(s.at("ca.pem")), requestCert: true, rejectUnauthorized: false }, async (req, res) => {
    let raw = "";
    for await (const c of req) raw += c;
    const who = req.socket.getPeerCertificate()?.subject?.CN ?? null;
    seen.push(who);
    if (gateway.strict && !who) return req.socket.destroy();
    const b = raw.startsWith("{") ? JSON.parse(raw) : {};
    if (!b.stream) return res.writeHead(200, { "content-type": "application/json" }).end('{"data":[]}');
    res.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (type, d) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`);
    ev("message_start", { message: { id: `m${randomUUID()}`, type: "message", role: "assistant", model: b.model, content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } } });
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: "certified answer" } });
    ev("content_block_stop", { index: 0 });
    ev("message_delta", { delta: { stop_reason: "end_turn" }, usage: { output_tokens: 1 } });
    ev("message_stop", {});
    res.end();
  });
  await new Promise((r) => gateway.listen(0, "127.0.0.1", r));
}
const base = gateway && `https://127.0.0.1:${gateway.address().port}`;
process.env.FLUXGATE_SITE_ORIGIN = base ?? "https://127.0.0.1:1";
const m = await bundle(s.root, "test/company-network-entry.ts");
m.setSystemProxy({ gateway: "DIRECT", general: "DIRECT" });
test.after(async () => { for (const c of open) await c(); gateway?.closeAllConnections(); gateway?.close(); s.clean(); });
test.beforeEach(() => { seen = []; if (gateway) gateway.strict = false; });

const master = randomBytes(32);
function network({ rows = new Map(), secret = master } = {}) {
  const changed = [], logs = [];
  const n = new m.CompanyNetwork({ store: () => ({ getSetting: (_s, _o, k) => rows.get(k), setSetting: (_s, _o, k, v) => rows.set(k, structuredClone(v)) }), dir: s.at("own"), secretKey: () => secret, changed: () => changed.push(1), log: (l) => logs.push(l) });
  n.load();
  gateway?.closeIdleConnections();
  return { n, rows, changed, logs };
}
const refused = (run, hint) => assert.throws(run, (e) => (assert.equal(e.hint ?? e.extra?.hint ?? e.options?.hint, `certificate_${hint}`), assert.ok(!JSON.stringify(e).includes(PASSWORD)), true));
async function modelRequest(logs = []) {
  const proxy = m.createKeyProxy({ packaged: true, modes: ["fluxgate"], log: (l) => logs.push(l), resolveCredential: async () => ({ baseUrl: base, credential: { kind: "bearer", token: KEY } }) });
  try {
    const { lease, token } = await proxy.issue({ sessionId: randomUUID(), accountId: `fluxgate:${"a".repeat(32)}`, mode: "fluxgate" });
    const res = await fetch(`${lease.baseUrl}/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: "{}" });
    return { status: res.status, retry: res.headers.get("x-should-retry"), text: await res.text() };
  } finally { await proxy.close(); }
}

test("the authority file: refused before, counted at once, for good after a restart, and gone when removed", { skip }, async () => {
  const { n, rows, changed } = network();
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }));
  const failed = await modelRequest();
  assert.deepEqual([failed.status, failed.retry], [502, "false"], "said at once");
  assert.match(failed.text, /SERVER_CERTIFICATE_UNKNOWN/);
  assert.ok(!failed.text.includes(KEY));
  const mapped = m.mapEngineError({ error: { type: "api_error" }, text: `API Error: 502 ${failed.text}`, status: 502, authMode: "fluxgate" });
  assert.ok(mapped);

  for (const file of ["ca.pem", "ca.cer"]) {
    const status = n.setAuthority(s.at(file));
    assert.deepEqual([status.ca.problem, status.ca.certificates.map((c) => c.name)], [null, ["Example Corp Root CA"]]);
    assert.equal((await m.gatewayGet("/v1/models", { key: KEY })).status, 200);
    assert.equal((await modelRequest()).status, 200);
    assert.match(fs.readFileSync(n.engineEnv().NODE_EXTRA_CA_CERTS, "utf8"), /^-----BEGIN CERTIFICATE-----/, "text form for the engine");
  }
  assert.equal(changed.length, 2, "running engines are told");
  // The next start of the app reads it again; a file that is gone is said, not trusted from the copy.
  n.setAuthority(s.at("ca.pem"));
  fs.renameSync(s.at("ca.pem"), s.at("away.pem"));
  const later = network({ rows });
  assert.deepEqual([later.n.status().ca.problem, later.n.engineEnv(), fs.existsSync(s.at("own", "company-ca.pem"))], ["file_missing", {}, false]);
  assert.match(later.logs[0], /ca not used: file_missing/);
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }));
  fs.renameSync(s.at("away.pem"), s.at("ca.pem"));
  assert.equal(network({ rows }).n.status().ca.problem, null);
  assert.equal(n.setAuthority(null).ca, null);
  gateway.closeIdleConnections();
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }));
  // Another name in the certificate stays an error with the authority known.
  n.setAuthority(s.at("ca.pem"));
  await assert.rejects(new Promise((_, no) => https.get({ host: "127.0.0.1", port: gateway.address().port, servername: "other.test", agent: false }, () => no(new Error("answered"))).on("error", no)), /altnames|does not match/i);
  n.setAuthority(null);
});

test("files that cannot be used are refused with their reason and change nothing", { skip }, () => {
  const { n, rows, changed } = network(), before = changed.length;
  refused(() => n.setAuthority(s.at("nothing.pem")), "file_missing");
  refused(() => n.setAuthority("relative.pem"), "file_missing");
  refused(() => n.setAuthority(s.put("text.pem", "hello")), "not_a_certificate");
  refused(() => n.setAuthority(s.at("server.pem")), "not_an_authority");
  refused(() => n.setAuthority(s.put("bundle.p12", "x")), "is_pfx");
  refused(() => n.setAuthority(s.put("big.pem", "x".repeat(1024 * 1024 + 1))), "file_too_large");
  refused(() => n.setAuthority(s.root), "file_unreadable");
  const own = { certFile: s.at("laptop.pem"), keyFile: s.at("laptop.key") };
  refused(() => n.setClient({ ...own, keyFile: s.at("server.key") }), "key_does_not_match");
  refused(() => n.setClient({ ...own, keyFile: s.at("laptop.pem") }), "not_a_key");
  refused(() => n.setClient({ ...own, certFile: s.at("ca.cer") }), "not_pem");
  refused(() => n.setClient({ ...own, keyFile: s.at("locked.key") }), "key_password_needed");
  refused(() => n.setClient({ ...own, keyFile: s.at("locked.key"), password: `${PASSWORD}!` }), "key_password_wrong");
  refused(() => network({ secret: null }).n.setClient({ ...own, keyFile: s.at("locked.key"), password: PASSWORD }), "password_storage");
  assert.deepEqual([rows.size, changed.length, n.status()], [0, before, { ca: null, client: null }]);
});

test("the client certificate is shown to a server that asks; its password is kept encrypted only", { skip }, async () => {
  const { n, rows } = network();
  n.setAuthority(s.at("ca.pem"));
  gateway.strict = true;
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }));
  const status = n.setClient({ certFile: s.at("laptop.pem"), keyFile: s.at("locked.key"), password: PASSWORD });
  assert.equal(status.client.certificate.name, "laptop");
  assert.equal((await m.gatewayGet("/v1/models", { key: KEY })).status, 200);
  assert.equal((await modelRequest()).status, 200);
  assert.deepEqual(seen.slice(-2), ["laptop", "laptop"]);
  assert.ok(![JSON.stringify([...rows]), JSON.stringify(status)].some((t) => t.includes(PASSWORD)));
  const next = network({ rows });
  assert.equal(next.n.status().client.problem, null, "opened again after a restart");
  const other = network({ rows, secret: randomBytes(32) });
  assert.deepEqual([other.n.status().client.problem, m.clientCertificate()], ["password_unreadable", null]);
  n.setClient(null);
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }), "no old connection is used again");
  n.setAuthority(null);
});

test("the settings pages: paths and names, never the password", { skip }, async () => {
  const { n } = network(), app = m.companyNetworkRoutes(() => n), post = async (url, body) => { const r = await app.request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, text: await r.text() }; };
  assert.equal((await post("/company-network/authority", { file: s.at("ca.pem") })).status, 200);
  const bad = await post("/company-network/client", { certFile: s.at("laptop.pem"), keyFile: s.at("locked.key"), password: "wrong-secret" });
  assert.ok(bad.status >= 400 && /certificate_key_password_wrong/.test(bad.text) && !bad.text.includes("wrong-secret"), bad.text);
  const good = await post("/company-network/client", { certFile: s.at("laptop.pem"), keyFile: s.at("locked.key"), password: PASSWORD });
  assert.ok(good.status === 200 && !good.text.includes(PASSWORD), good.text);
  const got = await (await app.request("/company-network")).json();
  assert.deepEqual([got.data.ca.certificates[0].name, got.data.client.certificate.name], ["Example Corp Root CA", "laptop"]);
  await post("/company-network/client/remove", {});
  await post("/company-network/authority", { file: null });
  assert.deepEqual(n.status(), { ca: null, client: null });
});

test("Claude Code itself knows the authority and shows the certificate, but never gets a password", { skip: skip || (!fs.existsSync(ENGINE) && "needs the Windows engine"), timeout: 120_000 }, async () => {
  const { n } = network(), cwd = s.at("project");
  fs.mkdirSync(cwd, { recursive: true });
  n.setAuthority(s.at("ca.pem"));
  // With a password on the key the engine is not given the certificate: its commands could read the password.
  const locked = n.setClient({ certFile: s.at("laptop.pem"), keyFile: s.at("locked.key"), password: PASSWORD });
  assert.deepEqual([locked.client.engine, Object.keys(n.engineEnv())], [false, ["NODE_EXTRA_CA_CERTS"]]);
  assert.ok(!JSON.stringify(n.engineEnv()).includes(PASSWORD));
  assert.equal(n.setClient({ certFile: s.at("laptop.pem"), keyFile: s.at("laptop.key") }).client.engine, true);
  gateway.strict = true;
  const run = await engineRun(m, s, { cwd, spec: { auth: { mode: "api_key", baseUrl: base, credential: { kind: "api_key", key: KEY }, configDir: s.at("engine-config") } }, runner: { ownsEndpoint: () => true, proxyEnv: () => n.engineEnv() } });
  assert.ok(run.events.some((e) => JSON.stringify(e.payload).includes("certified answer")), JSON.stringify(run.events.slice(-4)));
  assert.ok(seen.length && seen.every((w) => w === "laptop"));
  n.setClient(null), n.setAuthority(null);
});
