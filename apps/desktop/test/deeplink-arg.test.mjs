// Deep links are accepted only as the single argument after "--".
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

test("deep link: exactly one argument after --, otherwise rejected as a whole", async (t) => {
  const generated = path.resolve("test/.generated/deeplink-arg");
  t.after(() => fs.rmSync(generated, { recursive: true, force: true }));
  const outfile = path.join(generated, "deeplink.mjs");
  await build({ entryPoints: ["src/workbench/deeplink.ts"], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error", external: ["electron"] });
  const { extractDeepLinkFromArgv } = await import(pathToFileURL(outfile).href);
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://code/new"]), "fluxgate://code/new");
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://code/new", "--other"]), null);
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://a", "fluxgate://b"]), null);
  assert.equal(extractDeepLinkFromArgv(["exe", "fluxgate://code/new"]), null, "no -- separator");
});
