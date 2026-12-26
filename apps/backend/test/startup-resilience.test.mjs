// The app starts with a stored key while the gateway cannot be reached (offline laptop, DNS failure,
// outage): the backend must listen and serve, stay signed in, and not hammer the gateway.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { buildBackend, cleanups, freePort, startBackend } from "./helpers/backend-process.mjs";
import { waitFor } from "./helpers/integration.mjs";

test("backend starts with a stored key while the gateway is unreachable", { timeout: 120_000 }, async (t) => {
  const defer = cleanups(t);
  await mkdir("test/.generated", { recursive: true });
  const dir = await mkdtemp(path.resolve("test/.generated/startup-"));
  defer(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
  const dataDir = path.join(dir, "data");
  await mkdir(dataDir);
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file);
  const secretKey = "ab".repeat(32);
  const gateway = await startMockGateway();
  defer(() => gateway.close());

  const first = await startBackend({ file, dataDir, site: gateway.base, secretKey });
  defer(() => first.stop());
  assert.deepEqual(await first.api("POST", "/integration/connect", { key: MOCK_KEYS.A }), { ok: true });
  const account = (await first.api("GET", "/integration/status")).account.id;
  await first.stop();

  // Restart against a port nothing listens on. The preload (test only) makes a rejection nobody handles, to
  // show that installProcessGuards() keeps the real process alive (Node's default is to exit).
  const preload = path.join(dir, "reject-on-signal.mjs");
  await writeFile(preload, 'process.on("SIGUSR2", () => { Promise.reject(new Error("probe-unhandled-rejection")); });\n');
  const run = await startBackend({ file, dataDir, site: `http://127.0.0.1:${await freePort()}`, secretKey, nodeArgs: ["--import", pathToFileURL(preload).href] });
  defer(() => run.stop());
  const status = await run.api("GET", "/integration/status");
  assert.deepEqual([status.logged_in, status.reconnect, status.account.id], [true, false, account], "still signed in: an outage says nothing about the key");
  await waitFor("the failed model request", () => /models-failed/.test(run.output));
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(run.output.match(/models-failed/g).length, 1, "no quick retries");

  // Production app.onError: a real route that throws on malformed JSON (director PUT /projects/:id) yields the
  // generic JSON 500, not Hono's default text body and not the raw SyntaxError message.
  const bad = await run.fetch("/director/projects/1", { method: "PUT", headers: { "x-request-id": "probe-req-1" }, body: "{not json" });
  assert.equal(bad.status, 500);
  assert.match(bad.headers.get("content-type") || "", /application\/json/, "handled by handleAppError, not Hono's default");
  assert.deepEqual(await bad.json(), { code: 500, message: "Internal Server Error", request_id: "probe-req-1" });
  await waitFor("the error in the log", () => /\[ERROR\].*PUT \/api\/v1\/director\/projects\/1 500 request_id=probe-req-1 SyntaxError/.test(run.output));
  assert.doesNotMatch(run.output, /\n\s+at .*\.mjs:\d+/, "no stack traces in backend logs");

  // Windows cannot deliver SIGUSR2 to a child process.
  if (process.platform !== "win32") {
    run.child.kill("SIGUSR2");
    await waitFor("the rejection in the log", () => /unhandled promise rejection: Error: probe-unhandled-rejection/.test(run.output));
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(run.exitCode, null, "backend survives an unhandled rejection");
    assert.equal((await run.fetch("/health")).ok, true, "and still serves requests");
  }
});
