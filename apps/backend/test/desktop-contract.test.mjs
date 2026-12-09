import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const checker = path.join(repo, "tools/contract/check-desktop-contract.mjs");
const manifest = JSON.parse(await readFile(path.join(repo, "contracts/desktop-api.json"), "utf8"));
const endpoint = (p) => manifest.endpoints.find((e) => e.path === p);

test("agent source matches contracts/desktop-api.json", () => {
  const out = execFileSync(process.execPath, [checker], { encoding: "utf8" });
  assert.match(out, /desktop contract: ok/);
});

test("contract checker rejects a gateway path missing from the manifest", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "fluxgate-contract-"));
  try {
    await writeFile(path.join(dir, "client.ts"), 'gatewayFetch("/api/v1/desktop/not-in-manifest");\n');
    const run = spawnSync(process.execPath, [checker, "--src", dir], { encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /agent calls \/api\/v1\/desktop\/not-in-manifest .*does not list it/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("mock gateway speaks the server wire format from the manifest", async () => {
  const gateway = await startMockGateway();
  const call = async (p, body, method = "POST") => {
    const res = await fetch(`${gateway.base}${p}`, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, headers: res.headers, json: await res.json() };
  };
  try {
    const token = await call("/api/v1/desktop/token", { grant_type: "authorization_code", client_id: "fluxgate-agent", code: "c", code_verifier: "v", redirect_uri: "http://127.0.0.1:1/callback" });
    assert.equal(token.status, 200);
    assert.equal(token.json.success, true);
    assert.equal(token.json.message, "");
    assert.equal(token.headers.get("cache-control"), "no-store");
    assert.deepEqual(Object.keys(token.json.data).sort(), [...endpoint("/api/v1/desktop/token").response].sort());
    assert.equal(typeof token.json.data.user.id, "number", "server user ids are numeric");
    assert.ok("avatar_url" in token.json.data.user);

    const me = await call("/api/v1/desktop/me", undefined, "GET");
    assert.deepEqual(Object.keys(me.json.data), endpoint("/api/v1/desktop/me").response);

    const key = await call("/api/v1/desktop/keys/ensure", endpoint("/api/v1/desktop/keys/ensure").request);
    assert.deepEqual(Object.keys(key.json.data).sort(), [...endpoint("/api/v1/desktop/keys/ensure").response].sort());

    const unsupported = await call("/api/v1/desktop/keys/ensure", { client_kind: "studio" });
    assert.equal(unsupported.status, 400);
    assert.deepEqual(Object.keys(unsupported.json).sort(), ["message", "reason", "success"]);
    assert.equal(unsupported.json.success, false);
    assert.equal(unsupported.json.reason, "DESKTOP_CLIENT_KIND_UNSUPPORTED");

    const grant = await call("/api/v1/desktop/token", { grant_type: "handoff", client_id: "fluxgate-agent", code: "x" });
    assert.equal(grant.status, 400);
    assert.equal(grant.json.reason, "DESKTOP_GRANT_UNSUPPORTED");
    assert.equal(grant.json.error, "unsupported_grant_type", "token endpoint errors carry the OAuth error code");

    gateway.ensureResponses.studio_claude = [{ status: 429, body: { reason: "RATE_LIMITED" }, headers: { "retry-after": "1" } }];
    const limited = await call("/api/v1/desktop/keys/ensure", { client_kind: "studio_claude" });
    assert.equal(limited.status, 429);
    assert.equal(limited.headers.get("retry-after"), "1");
    assert.equal(limited.json.success, false, "error statuses never use the success envelope");
    assert.equal(limited.json.reason, "RATE_LIMITED");
  } finally {
    await gateway.close();
  }
});
