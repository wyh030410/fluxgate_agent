// Requests that leave this computer: through the system's proxy or the one in the settings, with certificates the
// computer trusts. The gateway is https://gateway.test, a name that exists nowhere: only a proxy on 127.0.0.1 leads
// to it. Its certificate comes from an authority made for this test and is never installed.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import path from "node:path";
import tls from "node:tls";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

const openssl = ["D:/Git/mingw64/bin/openssl.exe", "C:/Program Files/Git/mingw64/bin/openssl.exe", "openssl"].find((f) => spawnSync(f, ["version"], { windowsHide: true }).status === 0);
const KEY = "sk-proxy-test-key-0001";
fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/proxy-"));
process.env.FLUXGATE_SITE_ORIGIN = "https://gateway.test";
const m = await import(pathToFileURL(await bundle("test/outbound-proxy-entry.ts", dir)).href);

let gateway, ca;
const requests = [];
const listen = (server) => new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));
if (openssl) {
  const at = (name) => path.join(dir, name);
  const run = (...args) => { const r = spawnSync(openssl, args, { cwd: dir, encoding: "utf8", windowsHide: true, env: { ...process.env, MSYS_NO_PATHCONV: "1" } }); assert.equal(r.status, 0, r.stderr); };
  fs.writeFileSync(at("c.cnf"), "[req]\ndistinguished_name=dn\nprompt=no\nx509_extensions=ca\n[dn]\nCN=Test company CA\n[ca]\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\n[leaf]\nsubjectAltName=DNS:gateway.test\n");
  run("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "ca.key", "-out", "ca.pem", "-config", "c.cnf");
  run("req", "-new", "-newkey", "rsa:2048", "-nodes", "-subj", "/CN=gateway.test", "-keyout", "leaf.key", "-out", "leaf.csr", "-config", "c.cnf");
  run("x509", "-req", "-in", "leaf.csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-days", "2", "-extfile", "c.cnf", "-extensions", "leaf", "-out", "leaf.pem");
  ca = fs.readFileSync(at("ca.pem"), "utf8").trim();
  gateway = https.createServer({ key: fs.readFileSync(at("leaf.key")), cert: fs.readFileSync(at("leaf.pem")) }, (req, res) => {
    requests.push({ url: req.url, auth: req.headers.authorization });
    req.resume().on("end", () => res.writeHead(200, { "content-type": "application/json" }).end('{"data":[]}'));
  });
  await listen(gateway);
}
const skip = !openssl && "openssl not found";
test.after(() => { gateway?.closeAllConnections(); gateway?.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); });

/** A proxy on 127.0.0.1 that leads every name to the test gateway. */
async function proxyServer(t, { status = 200 } = {}) {
  const seen = [], server = http.createServer((_q, r) => r.writeHead(400).end());
  server.on("connect", (req, socket, head) => {
    seen.push(req.url);
    socket.on("error", () => {});
    if (status !== 200) return socket.end(`HTTP/1.1 ${status} No\r\ncontent-length: 0\r\n\r\n`);
    const up = net.connect(gateway.address().port, "127.0.0.1", () => { socket.write("HTTP/1.1 200 OK\r\n\r\n"); up.write(head); up.pipe(socket).pipe(up); });
    up.on("error", () => socket.destroy());
  });
  const port = await listen(server);
  t.after(() => { server.closeAllConnections(); server.close(); });
  return { port, seen, url: `http://127.0.0.1:${port}` };
}
async function socksServer(t) {
  const seen = [], server = net.createServer((socket) => {
    socket.on("error", () => {});
    socket.once("data", () => {
      socket.write(Buffer.from([5, 0]));
      socket.once("data", (d) => {
        seen.push(`${d.subarray(5, 5 + d[4])}:${d.readUInt16BE(5 + d[4])}`);
        const up = net.connect(gateway.address().port, "127.0.0.1", () => { socket.write(Buffer.from([5, 0, 0, 1, 0, 0, 0, 0, 0, 0])); up.pipe(socket).pipe(up); });
        up.on("error", () => socket.destroy());
      });
    });
  });
  const port = await listen(server);
  t.after(() => server.close());
  return { port, seen };
}
let setting = null;
m.configureOutboundProxy({ setting: () => setting });
const system = (gatewayAnswer, general = gatewayAnswer) => m.setSystemProxy({ gateway: gatewayAnswer, general });
test.beforeEach(() => { setting = null; system("DIRECT"); requests.length = 0; });

/** One model request as the engine sends it: to the local key proxy. */
async function modelRequest(t, logs = []) {
  const proxy = m.createKeyProxy({ packaged: true, modes: ["fluxgate"], log: (l) => logs.push(l), resolveCredential: async () => ({ baseUrl: "https://gateway.test", credential: { kind: "bearer", token: KEY } }) });
  t.after(() => proxy.close());
  const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: `fluxgate:${"a".repeat(32)}`, mode: "fluxgate" });
  const res = await fetch(`${lease.baseUrl}/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: "{}" });
  return { status: res.status, retry: res.headers.get("x-should-retry"), text: await res.text() };
}

test("a certificate from an authority of this computer: refused before, accepted once those are read, still checked", { skip }, async (t) => {
  const p = await proxyServer(t);
  system(`PROXY 127.0.0.1:${p.port}`);
  await assert.rejects(m.gatewayGet("/v1/models", { key: KEY }), /certificate/i);
  const api = { getCACertificates: (type) => (type === "system" ? [ca] : tls.getCACertificates(type)), setDefaultCACertificates: (list) => tls.setDefaultCACertificates(list) };
  assert.equal(m.trustSystemCertificates(api), 1);
  assert.equal((await m.gatewayGet("/v1/models", { key: KEY })).status, 200);
  // The same certificate does not count for another name.
  await assert.rejects(new Promise((_, no) => https.get("https://other.test/", { agent: new m.RoutedHttpsAgent() }, () => no(new Error("answered"))).on("error", no)), /altnames|does not match/i);
  const lines = [];
  assert.equal(m.trustSystemCertificates({ ...api, getCACertificates: () => { throw new Error("no store"); } }, (l) => lines.push(l)), null, "a start without them is not a failure");
  assert.match(lines[0], /no store/);
});

test("key check and model requests go through the system proxy; the proxy sees only the name", { skip }, async (t) => {
  const p = await proxyServer(t);
  system(`PROXY 127.0.0.1:${p.port}; DIRECT`);
  assert.equal((await m.gatewayGet("/v1/models", { key: KEY })).status, 200);
  assert.equal((await modelRequest(t)).status, 200);
  assert.deepEqual(new Set(p.seen), new Set(["gateway.test:443"]));
  assert.deepEqual(requests.map((r) => r.auth), [`Bearer ${KEY}`, `Bearer ${KEY}`], "encrypted up to the gateway");
});

test("SOCKS5: the proxy resolves the name", { skip }, async (t) => {
  const p = await socksServer(t);
  system(`SOCKS5 127.0.0.1:${p.port}`);
  assert.equal((await m.gatewayGet("/v1/models", { key: KEY })).status, 200);
  assert.deepEqual(p.seen, ["gateway.test:443"]);
  assert.deepEqual(m.engineProxyEnv(), {}, "programs that know no SOCKS get nothing");
});

test("the address in the settings wins over the system, 'direct' over both, and changes count at once", { skip }, async (t) => {
  const own = await proxyServer(t), sys = await proxyServer(t);
  system(`PROXY 127.0.0.1:${sys.port}`);
  setting = own.url;
  await m.gatewayGet("/v1/models", { key: KEY });
  assert.deepEqual([own.seen.length, sys.seen.length], [1, 0]);
  setting = "direct";
  assert.ok(m.isDirect(m.routeTo("gateway.test", "gateway")));
  setting = "not an address";
  await m.gatewayGet("/v1/models", { key: KEY });
  assert.equal(sys.seen.length, 1, "an unusable value follows the system");
});

test("a dead, a refusing and a password-protected proxy are said in words, once, without the key", { skip }, async (t) => {
  const closed = await new Promise((r) => { const s = net.createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => r(port)); }); });
  for (const [port, code, hint] of [[closed, "PROXY_UNREACHABLE", "proxy_unreachable"], [(await proxyServer(t, { status: 407 })).port, "PROXY_AUTH_REQUIRED", "proxy_auth_required"], [(await proxyServer(t, { status: 403 })).port, "PROXY_REFUSED", "proxy_refused"]]) {
    system(`PROXY 127.0.0.1:${port}`);
    const logs = [], r = await modelRequest(t, logs);
    assert.deepEqual([r.status, r.retry], [502, "false"], code);
    assert.match(r.text, new RegExp(`127\\.0\\.0\\.1:${port} .*\\(${code}\\)`));
    assert.doesNotMatch(r.text + logs.join("\n"), /sk-proxy/);
    const mapped = m.mapEngineError({ text: `API Error: 502 ${r.text}`, httpStatus: 502 });
    assert.deepEqual([mapped.code, mapped.hint], ["NETWORK_ERROR", hint]);
  }
});

test("a proxy that is down falls back to the direct way only where the system says so", () => {
  assert.deepEqual(m.parseSystemProxy("PROXY a.test:1; SOCKS b.test; DIRECT").map((h) => [h.kind, h.protocol, h.host, h.port]), [["proxy", "http:", "a.test", 1], ["proxy", "socks4:", "b.test", 1080], ["direct", undefined, undefined, undefined]]);
  assert.equal(m.parseSystemProxy("PROXY user@evil:1"), null);
  assert.equal(m.parseSystemProxy(undefined), null);
});

test("this computer is always reached directly", () => {
  system("PROXY 127.0.0.1:1");
  for (const host of ["127.0.0.1", "localhost", "::1", "app.localhost"]) assert.ok(m.isDirect(m.routeTo(host, "gateway")), host);
  assert.ok(!m.isDirect(m.routeTo("127.0.0.1.evil.test", "gateway")));
});

test("engine variables: the current proxy or the user's own, always with loopback excepted", () => {
  assert.deepEqual(m.engineProxyEnv(), {});
  system("DIRECT", "PROXY 127.0.0.1:7890");
  assert.deepEqual(m.engineProxyEnv(), { HTTP_PROXY: "http://127.0.0.1:7890", HTTPS_PROXY: "http://127.0.0.1:7890", NO_PROXY: "localhost,127.0.0.1,::1,.local" });
  assert.deepEqual(m.engineProxyEnv({ https_proxy: "http://own.test:1", no_proxy: "corp.test,localhost" }), { HTTPS_PROXY: "http://own.test:1", NO_PROXY: "corp.test,localhost,127.0.0.1,::1,.local" });
});

test("proxy variables can be saved for sessions, but a project's settings cannot set them", () => {
  assert.deepEqual({ ...m.parseVariables("HTTPS_PROXY=http://own.test:1\nNO_PROXY=a") }, { HTTPS_PROXY: "http://own.test:1", NO_PROXY: "a" });
  assert.throws(() => m.parseVariables("ANTHROPIC_BASE_URL=http://x.test"), (e) => e.hint === "protected_key");
  const { env } = m.resolveVariables({}, { HTTP_PROXY: "http://local.test:1" }, { HTTPS_PROXY: "http://saved.test:1" }, { NO_PROXY: "*", HTTPS_PROXY: "http://project.test:1", OTHER: "1" }, "win32");
  assert.deepEqual({ ...env }, { HTTP_PROXY: "http://local.test:1", HTTPS_PROXY: "http://saved.test:1", OTHER: "1" });
});
