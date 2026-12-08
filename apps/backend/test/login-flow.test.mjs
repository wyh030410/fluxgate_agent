import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

test("login provisions platform configs and handles refresh, key recovery, and logout", async () => {
  const gateway = await startMockGateway({
    ensureResponses: { studio: [{ status: 429, body: { reason: "RATE_LIMITED" }, headers: { "retry-after": "0.001" } }] }
  });
  const generated = path.resolve("test/.generated");
  const output = path.join(generated, "integration.mjs");
  const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };
  let integration;
  try {
    process.env.FLUXGATE_SITE_ORIGIN = gateway.base;
    process.env.SQLITE_PATH = ":memory:";
    await mkdir(generated, { recursive: true });
    await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20", external: ["better-sqlite3", "dotenv"] });
    integration = await import(`${pathToFileURL(output).href}?${Date.now()}`);

    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    assert.equal(authorize.origin, gateway.base, "FLUXGATE_SITE_ORIGIN controls the authorization origin");
    assert.equal(authorize.searchParams.get("device_name"), "Fluxgate Agent");
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");
    assert.equal(integration.getFluxgateStatus().logged_in, true);

    const rows = await integration.db.select().from(integration.schema_exports.aiServiceConfigs);
    assert.equal(rows.filter((row) => row.isActive).length, 4);
    assert.deepEqual(new Set(rows.map((row) => row.serviceType)), new Set(["image", "video", "text"]));
    assert.equal(gateway.ensureCalls.get("studio"), 2, "429 is retried once");

    assert.equal(await integration.refreshAccessToken(), true);
    const recovered = await integration.reensurePlatformKeyOn401("studio");
    assert.match(recovered, /^key-studio-/);

    gateway.ensureResponses.studio_openai = [{ status: 409, raw: true, body: { reason: "DESKTOP_KEY_UNAVAILABLE" } }];
    const unavailable = await integration.ensureClientKey("access-r1", "studio_openai");
    assert.equal(unavailable.key, null);
    assert.equal(integration.getStudioKey("studio_openai"), null, "409 removes the cached key");

    await integration.logout();
    assert.equal(integration.getFluxgateStatus().logged_in, false);
    const disabled = await integration.db.select().from(integration.schema_exports.aiServiceConfigs);
    assert.equal(disabled.every((row) => !row.isActive), true);
    assert.ok(gateway.requests.some((request) => request.path === "/api/v1/desktop/me"));
  } finally {
    if (prior.site === undefined) delete process.env.FLUXGATE_SITE_ORIGIN; else process.env.FLUXGATE_SITE_ORIGIN = prior.site;
    if (prior.sqlite === undefined) delete process.env.SQLITE_PATH; else process.env.SQLITE_PATH = prior.sqlite;
    await gateway.close();
    integration?.db?.$client?.close();
    await rm(generated, { recursive: true, force: true });
  }
});
