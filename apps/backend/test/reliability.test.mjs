import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/reliability");
const output = path.join(generated, "reliability.mjs");
let modPromise;

function load() {
  modPromise ??= (async () => {
    await mkdir(generated, { recursive: true });
    await build({ entryPoints: ["test/reliability-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20", logLevel: "error" });
    return import(`${pathToFileURL(output).href}?${Date.now()}`);
  })();
  return modPromise;
}

test.after(async () => rm(generated, { recursive: true, force: true }));

function quietConsole(fn) {
  const saved = { error: console.error, warn: console.warn, log: console.log };
  const lines = [];
  console.error = console.warn = console.log = (...a) => lines.push(a.join(" "));
  return Promise.resolve().then(fn).finally(() => Object.assign(console, saved)).then((v) => ({ v, lines }));
}

async function appWithErrors() {
  const m = await load();
  const app = new m.Hono();
  app.use("*", m.errorHandler2);
  app.onError(m.handleAppError);
  const sub = new m.Hono();
  sub.get("/status/:n", (c) => {
    const raw = c.req.param("n");
    throw Object.assign(new Error(`boom ${raw}`), { status: /^\d+$/.test(raw) ? Number(raw) : raw });
  });
  sub.get("/plain", () => { throw new Error("plain failure"); });
  sub.get("/studio", () => { throw new m.StudioServiceError({ status: 402, reason: "INSUFFICIENT_BALANCE", message: "no balance", retryAfter: 5 }); });
  sub.get("/http", () => { throw new m.HTTPException(413, { message: "too large" }); });
  app.route("/api", sub);
  return app;
}

test("app.onError maps thrown errors to JSON (middleware try/catch alone never sees them)", async () => {
  const app = await appWithErrors();
  const { v: results } = await quietConsole(async () => {
    const out = {};
    for (const p of ["/api/status/404", "/api/status/409", "/api/plain", "/api/studio", "/api/http"]) {
      const r = await app.request(p);
      out[p] = { status: r.status, type: r.headers.get("content-type") || "", body: await r.text() };
    }
    return out;
  });
  assert.equal(results["/api/status/404"].status, 404);
  assert.deepEqual(JSON.parse(results["/api/status/404"].body), { code: 404, message: "boom 404" });
  assert.equal(results["/api/status/409"].status, 409);
  assert.equal(results["/api/plain"].status, 500);
  assert.deepEqual(JSON.parse(results["/api/plain"].body), { code: 500, message: "plain failure" });
  assert.equal(results["/api/studio"].status, 402);
  assert.deepEqual(JSON.parse(results["/api/studio"].body), { code: 402, status: 402, reason: "INSUFFICIENT_BALANCE", message: "no balance", retry_after: 5 });
  assert.equal(results["/api/http"].status, 413, "HTTPException keeps its own response");
});

test("invalid error statuses fall back to 500 instead of crashing the response", async () => {
  const m = await load();
  for (const bad of [0, 200, 302, 600, 404.5, "abc", undefined, null, Number.NaN]) assert.equal(m.normalizeErrorStatus(bad), 500, String(bad));
  for (const good of [400, 404, 422, 500, 503, 599]) assert.equal(m.normalizeErrorStatus(good), good);
  const app = await appWithErrors();
  const { v } = await quietConsole(async () => Promise.all(["/api/status/200", "/api/status/abc", "/api/status/0"].map((p) => app.request(p))));
  for (const r of v) {
    assert.equal(r.status, 500);
    assert.equal((await r.json()).code, 500);
  }
});

test("runStartupStep isolates sync throws and async rejections", async () => {
  const m = await load();
  const logged = [];
  const logger = { error: (msg) => logged.push(msg) };
  assert.deepEqual(await m.runStartupStep("ok", () => 42, logger), { ok: true, value: 42 });
  assert.deepEqual(await m.runStartupStep("okAsync", async () => "x", logger), { ok: true, value: "x" });
  const sync = await m.runStartupStep("syncFail", () => { throw new Error("sync bad"); }, logger);
  assert.equal(sync.ok, false);
  assert.equal(sync.error.message, "sync bad");
  const rejected = await m.runStartupStep("asyncFail", () => Promise.reject(new Error("offline")), logger);
  assert.equal(rejected.ok, false);
  assert.equal(logged.length, 2);
  assert.match(logged[0], /\[startup\] step "syncFail" failed/);
  assert.match(logged[1], /step "asyncFail" failed.*offline/s);
});

test("startup continues past a failing step (e.g. session restore while the gateway is unreachable)", async () => {
  const m = await load();
  const order = [];
  const logger = { error: () => order.push("logged") };
  await m.runStartupStep("before", () => order.push("before"), logger);
  await m.runStartupStep("tryRestoreSession", async () => { throw new TypeError("fetch failed"); }, logger);
  await m.runStartupStep("after", () => order.push("after"), logger);
  assert.deepEqual(order, ["before", "logged", "after"]);
});

test("installProcessGuards logs unhandled rejections instead of terminating", async () => {
  const m = await load();
  const target = new EventEmitter();
  const logged = [];
  assert.equal(m.installProcessGuards(target, { error: (msg) => logged.push(msg) }), true);
  assert.equal(target.listenerCount("unhandledRejection"), 1);
  assert.equal(target.listenerCount("uncaughtException"), 0, "uncaught exceptions keep Node's default");
  target.emit("unhandledRejection", new Error("stray"), Promise.resolve());
  target.emit("unhandledRejection", { code: "E_OBJ" }, Promise.resolve());
  assert.match(logged[0], /unhandled promise rejection: Error: stray/);
  assert.match(logged[1], /\{"code":"E_OBJ"\}/);
  assert.equal(m.describeError("text"), "text");
});

test("log redaction: sensitive keys are masked, counters and pre-masked fingerprints stay visible", async () => {
  const m = await load();
  for (const k of ["authorization", "Authorization", "x-api-key", "X-Api-Key", "apiKey", "api_key", "key", "token", "access_token", "refreshToken", "id_token", "client_secret", "password", "cookie", "X-Studio-Token", "studioKey", "csrfToken"])
    assert.equal(m.isSensitiveLogKey(k), true, k);
  for (const k of ["maxTokens", "inputTokens", "output_tokens", "tokenCount", "keyId", "key_id", "kind", "status", "apiKeyLast4", "provider"])
    assert.equal(m.isSensitiveLogKey(k), false, k);

  const meta = m.formatMeta({ kind: "studio_claude", refreshToken: "abcd…wxyz", body: { error: "x", refresh_token: "rt-secret-value", headers: { "x-api-key": "sk-live" } }, maxTokens: 1024, empty: undefined });
  assert.match(meta, /kind=studio_claude/);
  assert.match(meta, /refreshToken=abcd…wxyz/, "redactToken fingerprints are preserved");
  assert.match(meta, /maxTokens=1024/);
  assert.doesNotMatch(meta, /rt-secret-value|sk-live/);
  assert.doesNotMatch(meta, /empty=/);

  const sanitized = m.sanitizeValue({ headers: { "X-Api-Key": "sk-1", Cookie: "s=1" }, usage: { inputTokens: 10 }, url: "https://h/x?key=abc&ok=1" });
  assert.equal(sanitized.headers["X-Api-Key"], "***");
  assert.equal(sanitized.headers.Cookie, "***");
  assert.equal(sanitized.usage.inputTokens, 10);
  assert.match(sanitized.url, /key=\*\*\*/);
  assert.match(sanitized.url, /ok=1/);
});

test("security guard: host, origin, token and content-type checks", async () => {
  const m = await load();
  const port = 41234;
  const app = new m.Hono();
  m.installSecurity(app, { port, token: "t0ken", desktop: true });
  app.get("/api/v1/health", (c) => c.json({ ok: true }));
  app.get("/api/v1/thing", (c) => c.json({ ok: true }));
  app.post("/api/v1/thing", (c) => c.json({ ok: true }));
  app.post("/api/v1/upload/image", (c) => c.json({ ok: true }));
  app.get("/", (c) => c.text("index"));
  const host = `127.0.0.1:${port}`;
  const req = (p, init = {}) => app.request(`http://${host}${p}`, { ...init, headers: { host, ...(init.headers || {}) } });
  const { v } = await quietConsole(async () => ({
    health: (await req("/api/v1/health")).status,
    noToken: (await req("/api/v1/thing")).status,
    badToken: (await req("/api/v1/thing", { headers: { "X-Studio-Token": "nope" } })).status,
    goodToken: (await req("/api/v1/thing", { headers: { "X-Studio-Token": "t0ken" } })).status,
    badHost: (await app.request(`http://evil.test${"/api/v1/health"}`, { headers: { host: "evil.test" } })).status,
    badOrigin: (await req("/api/v1/thing", { headers: { "X-Studio-Token": "t0ken", origin: "http://evil.test" } })).status,
    textBody: (await req("/api/v1/thing", { method: "POST", body: "x", headers: { "X-Studio-Token": "t0ken", "content-type": "text/plain" } })).status,
    jsonBody: (await req("/api/v1/thing", { method: "POST", body: "{}", headers: { "X-Studio-Token": "t0ken", "content-type": "application/json" } })).status,
    multipartWrongRoute: (await req("/api/v1/thing", { method: "POST", body: "x", headers: { "X-Studio-Token": "t0ken", "content-type": "multipart/form-data; boundary=b" } })).status,
    multipartUpload: (await req("/api/v1/upload/image", { method: "POST", body: "x", headers: { "X-Studio-Token": "t0ken", "content-type": "multipart/form-data; boundary=b" } })).status,
    staticPage: (await req("/")).status
  }));
  assert.deepEqual(v, { health: 200, noToken: 401, badToken: 401, goodToken: 200, badHost: 403, badOrigin: 403, textBody: 415, jsonBody: 200, multipartWrongRoute: 415, multipartUpload: 200, staticPage: 200 });
});

test("lifecycle requests are validated and shutdown budgets are clamped", async () => {
  const m = await load();
  const base = { channel: "fluxgate.lifecycle", v: 1, id: "sd-1" };
  assert.equal(m.parseLifecycleRequest(null), null);
  assert.equal(m.parseLifecycleRequest({ ...base, v: 2, type: "status" }), null);
  assert.equal(m.parseLifecycleRequest({ ...base, id: "bad id!", type: "status" }), null);
  assert.equal(m.parseLifecycleRequest({ ...base, type: "shutdown", reason: "nope" }), null);
  assert.deepEqual(m.parseLifecycleRequest({ ...base, type: "status" }), { ...base, type: "status" });
  assert.equal(m.parseLifecycleRequest({ ...base, type: "shutdown", reason: "quit" }).budgetMs, m.BACKEND_SHUTDOWN_BUDGET_MS);
  assert.equal(m.parseLifecycleRequest({ ...base, type: "shutdown", reason: "quit", budgetMs: 10 }).budgetMs, 500);
  assert.equal(m.parseLifecycleRequest({ ...base, type: "shutdown", reason: "quit", budgetMs: 1e9 }).budgetMs, 3e4);
  assert.equal(m.parseLifecycleRequest({ ...base, type: "shutdown", reason: "quit", budgetMs: Number.NaN }).budgetMs, m.BACKEND_SHUTDOWN_BUDGET_MS);
});
