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

test.after(async () => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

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
  sub.get("/plain", () => { throw new Error("plain failure at /Users/someone/secret/path"); });
  sub.get("/db", () => {
    const cause = Object.assign(new Error("UNIQUE constraint failed: ai_service_configs.name"), { name: "SqliteError", code: "SQLITE_CONSTRAINT_UNIQUE" });
    throw Object.assign(new Error("Failed query: insert into \"ai_service_configs\" (\"api_key\") values (?)\nparams: sk-live-SECRET123456"), { name: "DrizzleQueryError", cause });
  });
  sub.get("/db400", () => { throw Object.assign(new Error("Failed query: select 1\nparams: hunter2"), { name: "DrizzleQueryError", status: 400 }); });
  sub.get("/studio", () => { throw new m.StudioServiceError({ status: 402, reason: "INSUFFICIENT_BALANCE", message: "no balance", retryAfter: 5 }); });
  sub.get("/http", () => { throw new m.HTTPException(413, { message: "too large" }); });
  app.route("/api", sub);
  return app;
}

test("app.onError maps thrown errors to JSON (middleware try/catch alone never sees them)", async () => {
  const app = await appWithErrors();
  const { v: results, lines } = await quietConsole(async () => {
    const out = {};
    for (const p of ["/api/status/404", "/api/status/409", "/api/plain", "/api/studio", "/api/http", "/api/db", "/api/db400"]) {
      const r = await app.request(p, { headers: p === "/api/db" ? { "x-request-id": "req-db-1" } : {} });
      out[p] = { status: r.status, type: r.headers.get("content-type") || "", requestId: r.headers.get("x-request-id"), body: await r.text() };
    }
    return out;
  });
  assert.equal(results["/api/status/404"].status, 404);
  assert.deepEqual(JSON.parse(results["/api/status/404"].body), { code: 404, message: "boom 404" });
  assert.equal(results["/api/status/409"].status, 409);
  assert.equal(results["/api/plain"].status, 500);
  const plain = JSON.parse(results["/api/plain"].body);
  assert.deepEqual(Object.keys(plain).sort(), ["code", "message", "request_id"], "5xx body is generic");
  assert.equal(plain.code, 500);
  assert.equal(plain.message, "Internal Server Error", "raw exception message is not exposed");
  assert.equal(plain.request_id, results["/api/plain"].requestId);
  assert.equal(results["/api/db"].status, 500);
  assert.deepEqual(JSON.parse(results["/api/db"].body), { code: 500, message: "Internal Server Error", request_id: "req-db-1" });
  assert.deepEqual(JSON.parse(results["/api/db400"].body), { code: 400, message: "Request failed" }, "DB details never reach 4xx bodies either");
  const log = lines.join("\n");
  assert.match(log, /GET \/api\/db 500 request_id=req-db-1 DrizzleQueryError: \[database error details omitted\] \(code=SQLITE_CONSTRAINT_UNIQUE\)/);
  assert.doesNotMatch(log, /insert into|params:|sk-live-SECRET|hunter2|UNIQUE constraint/, "no SQL or bound values in logs");
  assert.doesNotMatch(log, /\n\s+at /, "no stack traces in logs");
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
  assert.match(logged[1], /Object \(code=E_OBJ\)/);
  assert.doesNotMatch(logged.join("\n"), /\n\s+at /, "no stack traces");
  assert.equal(m.describeError("text"), "string: text");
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

test("summarizeError: name/code only for DB errors, sanitized single-line messages otherwise", async () => {
  const m = await load();
  const drizzle = Object.assign(new Error("Failed query: update users set password = ?\nparams: pw"), { name: "DrizzleQueryError", cause: { name: "SqliteError", code: "SQLITE_BUSY" } });
  assert.deepEqual(m.summarizeError(drizzle), { name: "DrizzleQueryError", code: "SQLITE_BUSY", message: "[database error details omitted]" });
  assert.equal(m.isDatabaseError(Object.assign(new Error("near \"x\": syntax error"), { name: "SqliteError", code: "SQLITE_ERROR" })), true);
  assert.equal(m.isDatabaseError(new TypeError("fetch failed")), false);
  const net = Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } });
  assert.equal(m.describeError(net), "TypeError: fetch failed (code=ECONNREFUSED)");
  const leaky = new Error("upstream said Authorization: Bearer abc.def.ghi for https://h/x?api_key=SEKRET&ok=1 with sk-ant-0123456789abc\nsecond line");
  const d = m.describeError(leaky);
  assert.doesNotMatch(d, /abc\.def\.ghi|SEKRET|0123456789abc|second line/);
  assert.match(d, /ok=1/);
  assert.ok(m.describeError(new Error("x".repeat(1000))).length < 260, "messages are length-capped");
  assert.equal(m.describeError(undefined), "undefined");
});

test("log redaction recurses into nested objects/arrays and keeps URL redaction (generation.ts media URL shape)", async () => {
  const m = await load();
  const signed = "https://cdn.example.test/out/abc.png?X-Amz-Algorithm=AWS4&X-Amz-Credential=AKIAXXX%2F20261208&X-Amz-Signature=deadbeefcafe&X-Amz-Security-Token=tokSECRET&sig=s1g&Expires=1700000000";
  // services/generation.ts poll-complete: logTaskSuccess(label, "poll-complete", { id, taskId, imageUrl })
  const meta = m.formatMeta({ id: 7, taskId: "t-1", imageUrl: signed });
  assert.doesNotMatch(meta, /AKIAXXX|deadbeefcafe|tokSECRET|s1g/);
  assert.match(meta, /id=7 taskId=t-1 imageUrl=https:\/\/cdn\.example\.test\/out\/abc\.png\?/);
  assert.match(meta, /Expires=1700000000/, "non-secret params stay for debugging");
  const nested = m.formatMeta({ result: { data: [{ url: signed, b: { videoUrls: [signed], token: "t0p" } }] }, error: `download failed for ${signed}` });
  assert.doesNotMatch(nested, /AKIAXXX|deadbeefcafe|tokSECRET|t0p/);
  const userinfo = m.formatMeta({ endpoint: "https://user:pass@h.test/p?key=k3y" });
  assert.doesNotMatch(userinfo, /user:pass|k3y/);

  // logTaskPayload("... response payload", { id, provider, result }) with the same nesting.
  const sanitized = m.sanitizeValue({ id: 1, result: { output: { images: [{ image_url: signed }], video: { url: signed } }, list: [[signed]], note: `see ${signed}` }, headers: { Authorization: "Bearer x" } });
  const text = JSON.stringify(sanitized);
  assert.doesNotMatch(text, /AKIAXXX|deadbeefcafe|tokSECRET|Bearer x/);
  assert.equal(sanitized.headers.Authorization, "***");
  assert.match(sanitized.result.output.images[0].image_url, /X-Amz-Signature=\*\*\*/);
  assert.match(sanitized.result.list[0][0], /X-Amz-Credential=\*\*\*/);
  assert.equal(m.redactUrl("https://h.test/a.png"), "https://h.test/a.png", "clean URLs are left byte-identical");
  assert.equal(m.redactUrl("data:image/png;base64,AAAA"), "data:image/png;base64,<omitted>");
  const cyclic = { a: 1 }; cyclic.self = cyclic;
  assert.doesNotThrow(() => m.formatMeta({ cyclic }));
  assert.doesNotThrow(() => m.sanitizeValue(cyclic));
});

test("redaction: deep credentials, signed URLs and JSON strings in data fields; shared refs are not cycles", async () => {
  const m = await load();
  const signed = "https://cdn.example.test/v.mp4?X-Amz-Credential=AKIADEEP&X-Amz-Signature=sigDEEP";
  // Deeper than the depth cap: the subtree is cut, never returned raw.
  let deep = { api_key: "sk-deep-0000SECRET" };
  for (let i = 0; i < 40; i++) deep = { data: deep };
  for (const out of [m.formatMeta({ deep }), JSON.stringify(m.sanitizeValue({ deep }))]) {
    assert.doesNotMatch(out, /SECRET/);
    assert.match(out, /MaxDepth/);
  }
  // `data` strings: signed URLs near the end and JSON-encoded credentials (truncation keeps both edges).
  const longSigned = `${"x".repeat(300)} ${signed}`;
  const payload = { data: longSigned, b64_json: JSON.stringify({ access_token: "tokDEEP", nested: { password: "pwDEEP" }, url: signed }), result: { data: { items: [{ data: JSON.stringify({ refresh_token: "rtDEEP" }) }] } } };
  for (const out of [JSON.stringify(m.sanitizeValue(payload)), m.formatMeta(payload)]) {
    assert.doesNotMatch(out, /AKIADEEP|sigDEEP|tokDEEP|pwDEEP|rtDEEP/, out);
  }
  assert.doesNotMatch(m.formatMeta({ note: "Authorization: Bearer abc.def.ghi with sk-ant-123456789XYZ" }), /abc\.def\.ghi|123456789XYZ/);
  // Shared (non-cyclic) references are redacted at every occurrence, not replaced by [Circular].
  const shared = { url: signed, key: "k-SHARED", ok: 1 };
  const sv = m.sanitizeValue({ a: shared, b: shared, list: [shared, shared] });
  for (const v of [sv.a, sv.b, ...sv.list]) {
    assert.equal(v.key, "***");
    assert.equal(v.ok, 1);
    assert.match(v.url, /X-Amz-Signature=\*\*\*/);
  }
  const fm = m.redactSensitive({ a: shared, b: [shared] });
  assert.equal(fm.b[0].ok, 1, "formatMeta walker: shared ref is not a cycle");
  assert.doesNotMatch(JSON.stringify(fm), /k-SHARED|sigDEEP/);
  // Real cycles are still safe.
  const cyc = { name: "c", token: "tCYC" }; cyc.self = cyc; cyc.arr = [cyc];
  const cs = m.sanitizeValue(cyc);
  assert.equal(cs.self, "[Circular]");
  assert.equal(cs.arr[0], "[Circular]");
  assert.doesNotMatch(m.formatMeta({ cyc }), /tCYC/);
});

test("hostile errors and objects: throwing getters never break summaries, logging, the rejection guard or onError", async () => {
  const m = await load();
  const boom = () => { throw new Error("getter exploded"); };
  const g = { get: boom, enumerable: true };
  const hostile = Object.defineProperties({}, { name: g, message: g, code: g, status: g, cause: g, constructor: g, token: g });
  const proxy = new Proxy({}, { get: boom, ownKeys: boom, getPrototypeOf: boom, has: boom });
  const badToString = { toString: boom, [Symbol.toPrimitive]: boom };
  for (const v of [hostile, proxy, badToString, Symbol("s"), Object.create(null), 10n]) {
    assert.doesNotThrow(() => m.describeError(v));
    assert.equal(typeof m.describeError(v), "string");
    assert.doesNotThrow(() => m.formatMeta({ v, nested: { v } }));
    assert.doesNotThrow(() => m.sanitizeValue({ v, list: [v] }));
  }
  assert.match(m.formatMeta({ x: hostile }), /\[Unreadable\]/);
  // Rejection guard with a hostile reason, and with a logger that throws, must not throw.
  const target = new EventEmitter();
  const seen = [];
  m.installProcessGuards(target, { error: (msg) => seen.push(msg) });
  assert.doesNotThrow(() => target.emit("unhandledRejection", hostile, Promise.resolve()));
  assert.doesNotThrow(() => target.emit("unhandledRejection", proxy, Promise.resolve()));
  assert.equal(seen.length, 2);
  assert.doesNotThrow(() => m.onUnhandledRejection(hostile, { error: () => { throw new Error("logger down"); } }));
  // onError with a hostile thrown value still yields the generic 500.
  const app = new m.Hono();
  app.onError(m.handleAppError);
  // Hono only routes Error instances to onError, so the thrown value is an Error with hostile getters;
  // the proxy (whose getPrototypeOf throws) is passed to handleAppError directly.
  const hostileError = Object.defineProperties(new Error("x"), { name: g, message: g, code: g, status: g, cause: g, stack: g });
  app.get("/hostile", () => { throw hostileError; });
  app.get("/proxy", (c) => m.handleAppError(proxy, c));
  const { v } = await quietConsole(async () => Promise.all(["/hostile", "/proxy"].map(async (p) => { const r = await app.request(p); return { status: r.status, body: await r.json() }; })));
  for (const r of v) {
    assert.equal(r.status, 500);
    assert.equal(r.body.message, "Internal Server Error");
  }
});

test("URL credentials (user:pass@) are redacted in error summaries and logs", async () => {
  const m = await load();
  const err = new Error("connect failed to postgres://admin:hunter2@db.internal:5432/app and https://bob:pw123@h.test/x?token=t0k");
  const d = m.describeError(err);
  assert.doesNotMatch(d, /admin|hunter2|bob|pw123|t0k/);
  assert.match(d, /postgres:\/\/\*\*\*@db\.internal/);
  assert.match(d, /https:\/\/\*\*\*@h\.test/);
  assert.doesNotMatch(m.describeError("proxy http://u:p@proxy.local:8080 refused"), /u:p@/);
  assert.doesNotMatch(m.formatMeta({ error: "GET https://user:secretpw@h.test/a failed" }), /secretpw/);
});

test("production entry registers app.onError and the unhandled-rejection guard", async () => {
  const { readFile } = await import("node:fs/promises");
  const src = await readFile("src/index.ts", "utf8");
  // Strip comments so a commented-out registration does not count.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.match(code, /^installProcessGuards\(\);?$/m, "index.ts installs the process guards at top level");
  assert.match(code, /^app35\.onError\(handleAppError\);?$/m, "index.ts registers handleAppError via app.onError");
  // Behavioral coverage of the same registrations: startup-resilience.test.mjs runs the built backend.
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

test("free-text redaction is shared by error summaries and task-logger: every leak shape is masked in both", async () => {
  const m = await load();
  const shapes = [
    ["refresh_token at line start", "refresh_token=rt-LINESTART-1 was rejected", /rt-LINESTART-1/],
    ["refresh_token after a newline (task-logger keeps all lines)", "first line\nrefresh_token: rt-NEWLINE-2", /rt-NEWLINE-2/],
    ["JSON credentials after a prefix", 'body: {"refresh_token":"rt-JSON-3","access_token":"at-JSON-3","ok":1}', /rt-JSON-3|at-JSON-3/],
    ["JSON value with spaces and escaped quotes", 'resp {"password":"pw with \\"quote\\" SPACE-4"}', /SPACE-4|quote/],
    ["JSON escaped inside a string", 'payload "{\\"client_secret\\":\\"cs-ESC-5\\"}"', /cs-ESC-5/],
    ["single-quoted assignment", "cfg {'api_key': 'ak-SQ-6'}", /ak-SQ-6/],
    ["Basic credentials", "Authorization: Basic dXNlcjpQQVNTLTc=", /dXNlcjpQQVNTLTc/],
    ["dashed header name", "x-api-key: XK-DASH-8", /XK-DASH-8/]
  ];
  for (const [label, text, leak] of shapes) {
    const lineStart = text.startsWith("first line") ? text.split("\n")[1] : text;
    assert.doesNotMatch(m.describeError(new Error(lineStart)), leak, `describeError: ${label}`);
    assert.doesNotMatch(m.describeError(lineStart), leak, `describeError(string): ${label}`);
    assert.doesNotMatch(m.formatMeta({ error: text }), leak, `formatMeta: ${label}`);
    assert.doesNotMatch(JSON.stringify(m.sanitizeValue({ error: text })), leak, `sanitizeValue: ${label}`);
    assert.equal(m.redactFreeText(text), m.redactFreeText(m.redactFreeText(text)), `idempotent: ${label}`);
  }
  // Non-secrets stay readable.
  const keep = m.describeError(new Error("HTTP 500 maxTokens=4096 key_id=kid-1 status: failed body: {\"error\":\"overloaded\"}"));
  assert.match(keep, /maxTokens=4096/);
  assert.match(keep, /key_id=kid-1/);
  assert.match(keep, /"error":"overloaded"/);
  assert.match(m.formatMeta({ error: "token: abcd…wxyz" }), /abcd…wxyz/, "pre-masked fingerprints are kept");
});

test("error summaries and log lines are always single-line (name and message), whatever the line terminator", async () => {
  const m = await load();
  for (const sep of ["\n", "\r\n", "\r", "\u2028", "\u2029", "\u0085", "\v", "\f"]) {
    const e = new Error(`visible${sep}refresh_token=rt-MSG-SECRET`);
    e.name = `Custom${sep}refresh_token=rt-NAME-SECRET`;
    const d = m.describeError(e);
    assert.doesNotMatch(d, /[\r\n\u2028\u2029\u0085\v\f]/, `single line for ${JSON.stringify(sep)}`);
    assert.doesNotMatch(d, /rt-MSG-SECRET|rt-NAME-SECRET/);
    assert.match(d, /^Custom: visible/);
    const meta = m.formatMeta({ error: `a${sep}refresh_token=rt-META-SECRET`, [`k${sep}x`]: 1 });
    assert.doesNotMatch(meta, /[\r\n\u2028\u2029\u0085\v\f]/, `meta single line for ${JSON.stringify(sep)}`);
    assert.doesNotMatch(meta, /rt-META-SECRET/);
  }
  // A name that is only a secret assignment is masked, not dropped into the log.
  const onlySecret = Object.assign(new Error("m"), { name: "refresh_token=rt-ONLY" });
  assert.doesNotMatch(m.describeError(onlySecret), /rt-ONLY/);
  // Constructor names are cleaned the same way.
  const ctorLike = { constructor: { name: "Ctor\nrefresh_token=rt-CTOR" } };
  assert.doesNotMatch(m.describeError(ctorLike), /rt-CTOR|\n/);
  // logTask action text cannot forge a second line either.
  const out = [];
  const orig = console.log;
  console.log = (...a) => out.push(a.join(" "));
  try { m.logTaskWarn("Scope", "act\nrefresh_token=rt-ACTION", { error: "x" }); } finally { console.log = orig; }
  assert.equal(out.length, 1);
  assert.doesNotMatch(out[0], /\n|rt-ACTION/);
});

// Field names main protected before the shared redactor: error-summary's free-text pattern (any key
// containing key | token | secret | password | sig | signature | credential) and task-logger's
// SENSITIVE_LOG_KEYS, plus common variants. Values are synthetic placeholders.
const PREVIOUSLY_COVERED_FIELDS = [
  // task-logger SENSITIVE_LOG_KEYS
  "authorization", "proxy_authorization", "cookie", "set-cookie", "key", "apiKey", "api_key", "x-api-key", "x-goog-api-key",
  "token", "access_token", "refresh_token", "id_token", "session_token", "bearer_token", "x-studio-token", "studio_key",
  "secret", "client_secret", "secret_key", "password", "passwd", "private_key", "credential", "credentials",
  // error-summary substring coverage (…key…, …secret…, …password…, …sig…, …credential…)
  "signing_key", "access_key", "access_key_id_secret", "api_secret", "aws_secret_access_key", "encryption_key", "master_key",
  "webhook_secret", "app_secret", "db_password", "user_password", "signature", "sig", "x-amz-signature", "x_amz_sig",
  "aws_credentials", "service_account_credential", "accessKey", "secretKey", "signingKey", "privateKey", "apiSecret",
  "api_keys", "signing_key_pem", "token_value", "csrfToken", "code_verifier"
];

test("free-text redaction covers every field main covered before (free text, JSON, prefixed JSON, key=value)", async () => {
  const m = await load();
  PREVIOUSLY_COVERED_FIELDS.forEach((field, i) => {
    const v = `PLACEHOLDER${i}x`;
    const forms = {
      "key=value": `${field}=${v}`,
      "key: value in a sentence": `request failed (${field}: ${v}) retrying`,
      JSON: `{"${field}":"${v}","n":1}`,
      "prefixed JSON": `body: {"${field}": "${v}"}`,
      "escaped JSON": `payload "{\\"${field}\\":\\"${v}\\"}"`,
      "line start after newline": `ok\n${field}=${v}`
    };
    assert.equal(m.isSensitiveTextKey(field), true, `${field} is a sensitive free-text key`);
    for (const [form, text] of Object.entries(forms)) {
      assert.doesNotMatch(m.redactFreeText(text), new RegExp(v), `${field} / ${form}: redactFreeText`);
      assert.doesNotMatch(m.formatMeta({ detail: text }), new RegExp(v), `${field} / ${form}: formatMeta`);
      assert.doesNotMatch(JSON.stringify(m.sanitizeValue({ detail: text })), new RegExp(v), `${field} / ${form}: sanitizeValue`);
      if (form !== "line start after newline")
        assert.doesNotMatch(m.describeError(new Error(text)), new RegExp(v), `${field} / ${form}: describeError`);
    }
  });
});

test("free-text redaction leaves ordinary logs unchanged (no over-redaction)", async () => {
  const m = await load();
  for (const field of ["maxTokens", "max_tokens", "inputTokens", "input_tokens", "output_tokens", "tokens_used", "tokenCount", "token_count", "token_type",
    "tokenizer", "key_id", "keyId", "keyIds", "key_count", "keyIssues", "apiKeyLast4", "keyword", "keyframe", "keyboard", "status", "kind", "provider",
    "model", "message", "session", "auth", "pass", "design", "assignee", "count"])
    assert.equal(m.isSensitiveTextKey(field), false, `${field} is not a secret`);
  const ordinary = [
    "catalog-synced platformTextEnabled=true platformText=3",
    "usage: maxTokens=4096 input_tokens=120 output_tokens=80 tokens_used=200 tokenCount=5",
    "client-key-ensured kind=studio_claude key_id=kid-1 keyIssues: none",
    'upstream 500 body: {"error":"overloaded","model":"claude-a","usage":{"input_tokens":10}}',
    "keyword: storyboard, keyframe=12, token_type: Bearer-less, design: draft, auth: failed, session: 3",
    "The key point is that the token budget was exceeded; password reset is not involved.",
    "restore-degraded attempt=2 me=false synced=true",
    "GET https://h.test/v1/usage?page=2 -> 200"
  ];
  for (const text of ordinary) {
    assert.equal(m.redactFreeText(text), text, `unchanged: ${text}`);
    assert.equal(m.formatMeta({ detail: text }), ` | detail=${text}`, `formatMeta unchanged: ${text}`);
    assert.equal(m.describeError(new Error(text)), `Error: ${text}`, `describeError unchanged: ${text}`);
  }
});
