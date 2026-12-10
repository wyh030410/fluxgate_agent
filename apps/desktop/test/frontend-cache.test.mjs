// The HTTP cache is cleared once when the bundled frontend changes (e.g. after the upgrade that
// retired media creation patched existing chunks in place), and not again until it changes.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/frontend-cache");
let mod;
test.before(async () => {
  fs.mkdirSync(generated, { recursive: true });
  const out = path.join(generated, "frontend-cache.mjs");
  await build({ entryPoints: ["src/workbench/frontend-cache.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
  mod = await import(pathToFileURL(out).href);
});

test("clears the HTTP cache only when the bundled frontend changes", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-frontend-cache-"));
  try {
    const frontendDir = path.join(dir, "frontend");
    fs.mkdirSync(frontendDir);
    fs.writeFileSync(path.join(frontendDir, "index.html"), "<html>v1</html>");
    const stampFile = path.join(dir, "userData", mod.FRONTEND_CACHE_STAMP_FILE);
    let clears = 0;
    const deps = (appVersion) => ({ frontendDir, appVersion, stampFile, clearCache: async () => { clears++; } });

    assert.equal(await mod.clearStaleFrontendCache(deps("0.6.3")), "cleared", "first launch after the upgrade");
    assert.equal(await mod.clearStaleFrontendCache(deps("0.6.3")), "unchanged");
    assert.equal(clears, 1);

    fs.writeFileSync(path.join(frontendDir, "index.html"), "<html>v2 with shim</html>");
    assert.equal(await mod.clearStaleFrontendCache(deps("0.6.3")), "cleared", "frontend content changed");
    assert.equal(await mod.clearStaleFrontendCache(deps("0.6.4")), "cleared", "app version changed");
    assert.equal(clears, 3);

    const failing = { ...deps("0.6.5"), clearCache: async () => { throw new Error("boom"); } };
    assert.equal(await mod.clearStaleFrontendCache(failing), "failed");
    assert.equal(await mod.clearStaleFrontendCache(deps("0.6.5")), "cleared", "a failed clear is retried next launch");

    assert.equal(await mod.clearStaleFrontendCache({ ...deps("0.6.5"), frontendDir: path.join(dir, "missing") }), "skipped");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// An older version run on the same profile after the upgrade stores frontend files without
// Cache-Control again; the stamp is unchanged next launch, so frontend requests always revalidate.
test("frontend files of the app origin always revalidate, API and other origins are untouched", () => {
  const origin = "http://127.0.0.1:47760";
  const h = (url, method = "GET", requestHeaders = { Accept: "*/*", "cache-control": "max-age=0" }) =>
    mod.frontendRevalidationHeaders({ url, method, requestHeaders }, origin);
  for (const url of [`${origin}/`, `${origin}/drama/41`, `${origin}/_nuxt/BdLsdeTf.js`, `${origin}/media-retired.js`]) {
    const r = h(url);
    assert.ok(r, url);
    assert.equal(r["Cache-Control"], "no-cache");
    assert.equal(r.Pragma, "no-cache");
    assert.equal(r.Accept, "*/*", "other headers are kept");
    assert.ok(!("cache-control" in r), "an existing cache-control header is replaced, not duplicated");
  }
  assert.equal(h(`${origin}/api/v1/health`), null, "API requests are untouched");
  assert.equal(h(`${origin}/api`), null);
  assert.equal(h(`${origin}/_nuxt/x.js`, "POST"), null, "only GET");
  assert.equal(h("http://127.0.0.1:5173/_nuxt/x.js"), null, "other loopback ports (previews) are untouched");
  assert.equal(h("https://fluxgate.tech/"), null);
  assert.equal(mod.frontendRevalidationHeaders({ url: `${origin}/`, method: "GET", requestHeaders: {} }, ""), null, "no app origin yet");
  assert.equal(h("not a url"), null);

  let listener, filter;
  mod.installFrontendRevalidation({ webRequest: { onBeforeSendHeaders: (f, l) => { filter = f; listener = l; } } }, () => origin);
  assert.ok(filter.urls.includes("http://127.0.0.1:*/*"));
  let got;
  listener({ url: `${origin}/index.html`, method: "GET", requestHeaders: {} }, (r) => { got = r; });
  assert.equal(got.requestHeaders["Cache-Control"], "no-cache");
  listener({ url: `${origin}/api/v1/x`, method: "GET", requestHeaders: {} }, (r) => { got = r; });
  assert.deepEqual(got, {}, "API requests pass through unchanged");
});
