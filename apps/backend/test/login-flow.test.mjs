import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

// Fluxgate Agent is Claude-only: login must provision only the "studio_claude" key and the
// Anthropic text platform rows. The removed kinds ("studio" media, "studio_openai" text) must never
// be requested, and platform rows stored for them by older builds must be disabled on sync.
const platformSettings = (catalog_id, client_kind) => JSON.stringify({ platform: true, catalog_id, ...(client_kind ? { client_kind } : {}) });

test("login provisions only the Claude platform key/configs and handles refresh, key recovery, and logout", async () => {
  const gateway = await startMockGateway({
    ensureResponses: { studio_claude: [{ status: 429, body: { reason: "RATE_LIMITED" }, headers: { "retry-after": "0.001" } }] }
  });
  const generated = path.resolve("test/.generated/login-flow");
  const output = path.join(generated, "integration.mjs");
  const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };
  let integration;
  try {
    process.env.FLUXGATE_SITE_ORIGIN = gateway.base;
    process.env.SQLITE_PATH = ":memory:";
    await mkdir(generated, { recursive: true });
    await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20", external: ["better-sqlite3", "dotenv"] });
    integration = await import(`${pathToFileURL(output).href}?${Date.now()}`);
    const { db, schema_exports } = integration;
    const table = schema_exports.aiServiceConfigs;

    // Rows an older (multi-kind) build left behind, plus one user-configured row.
    const ts = new Date().toISOString();
    const seed = (row) => db.insert(table).values({ baseUrl: "http://old.invalid", model: "[\"m\"]", priority: 100, isActive: true, createdAt: ts, updatedAt: ts, ...row });
    await seed({ serviceType: "image", provider: "fluxgate", name: "old image", apiKey: "old-studio-key", settings: platformSettings("image-a", "studio") });
    await seed({ serviceType: "video", provider: "fluxgate", name: "old video", apiKey: "old-studio-key", settings: platformSettings("video-a") });
    await seed({ serviceType: "text", provider: "openai", name: "old openai", apiKey: "old-openai-key", settings: platformSettings("openai-a", "studio_openai") });
    await seed({ serviceType: "text", provider: "openai", name: "user openai", apiKey: "user-key", settings: null });

    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    assert.equal(authorize.origin, gateway.base, "FLUXGATE_SITE_ORIGIN controls the authorization origin");
    assert.equal(authorize.searchParams.get("device_name"), "Fluxgate Agent");
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");
    assert.equal(integration.getFluxgateStatus().logged_in, true);

    // Only studio_claude is requested (429 retried once); removed kinds are never requested.
    const ensured = gateway.requests.filter((r) => r.path === "/api/v1/desktop/keys/ensure").map((r) => r.body.client_kind);
    assert.deepEqual([...new Set(ensured)], ["studio_claude"]);
    assert.equal(gateway.ensureCalls.get("studio_claude"), 2, "429 is retried once");
    assert.equal(gateway.ensureCalls.has("studio"), false, "studio (media) key is not requested");
    assert.equal(gateway.ensureCalls.has("studio_openai"), false, "studio_openai key is not requested");

    const rows = await db.select().from(table);
    const platformRows = rows.filter((row) => JSON.parse(row.settings || "{}").platform === true);
    const active = platformRows.filter((row) => row.isActive);
    assert.equal(active.length, 1, "only the Claude catalog entry becomes an active platform row");
    assert.equal(active[0].serviceType, "text");
    assert.equal(active[0].provider, "anthropic");
    assert.equal(JSON.parse(active[0].settings).client_kind, "studio_claude");
    assert.equal(JSON.parse(active[0].settings).catalog_id, "claude-a");
    assert.match(active[0].apiKey, /^key-studio_claude-/);
    for (const name of ["old image", "old video", "old openai"]) {
      const stale = rows.find((row) => row.name === name);
      assert.equal(stale.isActive, false, `${name} is disabled`);
      assert.equal(stale.apiKey, "", `${name} key is cleared`);
    }
    assert.equal(platformRows.some((row) => row.isActive && row.serviceType !== "text"), false, "no media platform rows");
    const userRow = rows.find((row) => row.name === "user openai");
    assert.equal(userRow.isActive, true, "user-configured rows are untouched");
    assert.equal(userRow.apiKey, "user-key");

    // Removed kinds: no network call, no key, no 401 re-ensure.
    const before = gateway.requests.length;
    assert.equal((await integration.ensureClientKey("access-1", "studio")).key, null);
    assert.equal((await integration.ensureClientKey("access-1", "studio_openai")).key, null);
    assert.equal(await integration.reensurePlatformKeyOn401("studio"), null);
    assert.equal(await integration.reensurePlatformKeyOn401("studio_openai"), null);
    assert.equal(gateway.requests.length, before, "removed kinds never reach the gateway");
    assert.equal(integration.getStudioKey("studio"), null);
    assert.equal(integration.getStudioKey("studio_openai"), null);
    assert.deepEqual(integration.computeRequiredClientKinds({ enabled: true, image: [{ id: "i" }], video: [{ id: "v" }], platform_text_enabled: true, platform_text: [{ id: "o", protocol: "openai", client_kind: "studio_openai" }] }), []);

    assert.equal(await integration.refreshAccessToken(), true);
    const recovered = await integration.reensurePlatformKeyOn401("studio_claude");
    assert.match(recovered, /^key-studio_claude-/);
    const afterRecover = (await db.select().from(table)).find((row) => row.id === active[0].id);
    assert.equal(afterRecover.apiKey, recovered, "401 re-ensure updates the Claude platform row");
    assert.equal((await db.select().from(table)).find((row) => row.name === "old openai").apiKey, "", "401 re-ensure leaves removed-kind rows alone");

    gateway.ensureResponses.studio_claude = [{ status: 409, raw: true, body: { reason: "DESKTOP_KEY_UNAVAILABLE" } }];
    const unavailable = await integration.ensureClientKey("access-r1", "studio_claude");
    assert.equal(unavailable.key, null);
    assert.equal(integration.getStudioKey("studio_claude"), null, "409 removes the cached key");

    await integration.logout();
    assert.equal(integration.getFluxgateStatus().logged_in, false);
    const afterLogout = await db.select().from(table);
    const platformAfterLogout = afterLogout.filter((row) => JSON.parse(row.settings || "{}").platform === true);
    assert.equal(platformAfterLogout.every((row) => !row.isActive), true, "logout disables platform rows");
    assert.equal(platformAfterLogout.every((row) => row.apiKey === ""), true, "logout clears the local copy of the platform key");
    assert.equal(afterLogout.find((row) => row.name === "user openai").apiKey, "user-key", "logout leaves user-configured keys alone");
    assert.equal(gateway.requests.some((request) => /\/desktop\/keys\/(revoke|rotate|disable)/.test(request.path)), false, "the platform key is never revoked, disabled or rotated");
    assert.ok(gateway.requests.some((request) => request.path === "/api/v1/desktop/me"));
  } finally {
    if (prior.site === undefined) delete process.env.FLUXGATE_SITE_ORIGIN; else process.env.FLUXGATE_SITE_ORIGIN = prior.site;
    if (prior.sqlite === undefined) delete process.env.SQLITE_PATH; else process.env.SQLITE_PATH = prior.sqlite;
    await gateway.close();
    integration?.db?.$client?.close();
    await rm(generated, { recursive: true, force: true });
  }
});
