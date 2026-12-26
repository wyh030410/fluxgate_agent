import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const checker = path.join(repo, "tools/contract/check-gateway-contract.mjs");
const contract = JSON.parse(await readFile(path.join(repo, "contracts/gateway-api.json"), "utf8"));

test("the source calls exactly the gateway endpoints of contracts/gateway-api.json", () => {
  assert.match(execFileSync(process.execPath, [checker], { encoding: "utf8" }), /gateway contract: ok/);
});

test("the checker rejects an unlisted path and a route of the retired gateway", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "fluxgate-contract-"));
  try {
    await writeFile(path.join(dir, "client.ts"), 'gatewayGet("/v1/messages/batches");\npost("/api/v1/desktop/token");\n');
    const run = spawnSync(process.execPath, [checker, "--src", dir], { encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /calls \/v1\/messages\/batches .*does not list it/);
    assert.match(run.stderr, /\/api\/v1\/desktop\/token .*retired gateway/);
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
});

test("the mock gateway passes the same live check as a real one", async () => {
  const gateway = await startMockGateway();
  const dir = await mkdtemp(path.join(os.tmpdir(), "fluxgate-contract-"));
  try {
    const keyFile = path.join(dir, "key.txt");
    await writeFile(keyFile, `${MOCK_KEYS.A}\n`);
    const { execFile } = await import("node:child_process");
    const out = await new Promise((resolve, reject) => execFile(process.execPath, [checker, "--live", gateway.base, "--key-file", keyFile], (err, stdout, stderr) => (err ? reject(new Error(stderr)) : resolve(stdout + stderr))));
    assert.match(out, /gateway contract: ok/);
    assert.equal(out.includes(MOCK_KEYS.A), false, "the key is not printed");
    const refused = await fetch(`${gateway.base}/v1/messages`, { method: "POST", headers: { "x-api-key": "sk-unknown-key-0000000000" }, body: "{}" });
    assert.equal(refused.status, contract.keyErrors.INVALID_API_KEY);
    assert.deepEqual(Object.keys(await refused.json()).sort(), ["code", "message"]);
  } finally {
    await gateway.close();
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
});
