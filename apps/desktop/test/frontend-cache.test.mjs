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
