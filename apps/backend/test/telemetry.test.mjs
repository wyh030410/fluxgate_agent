// @mastra/core reports usage to PostHog unless told not to. The build switches that off in every kind of build
// (tools/build-kind.mjs); the environment cannot switch it on again. The app's own bundle no longer contains it.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildBackend } from "./helpers/backend-process.mjs";

await mkdir("test/.generated", { recursive: true });
const dir = await mkdtemp(path.resolve("test/.generated/telemetry-"));
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const entry = path.join(dir, "entry.ts");
await writeFile(entry, `import { trackFeatureUsage } from "@mastra/core/telemetry";
trackFeatureUsage("test");
await new Promise((r) => setTimeout(r, 1500));`);

/** Run the bundle with fetch recorded and answered inside the process; nothing leaves it. */
async function run(file) {
  const log = `${file}.log`;
  await writeFile(log, "");
  const env = { ...process.env, FLUXGATE_TEST_FETCH_LOG: log, MASTRA_TELEMETRY_DISABLED: "" };
  const r = spawnSync(process.execPath, ["--import", pathToFileURL(path.resolve("test/helpers/recorded-fetch.mjs")).href, file], { env, encoding: "utf8", timeout: 30_000 });
  assert.equal(r.status, 0, r.stderr);
  return (await readFile(log, "utf8")).trim();
}

test("no telemetry request in any kind of build; without the switch there would be one", { timeout: 120_000 }, async () => {
  const plain = path.join(dir, "plain.mjs");
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", target: "node22", outfile: plain, logLevel: "error", banner: { js: "import { createRequire as r } from 'module'; const require = r(import.meta.url);" } });
  assert.match(await run(plain), /posthog\.com/, "the test sees a request when there is one");

  for (const kind of ["release", "qa", "development"]) {
    const file = path.join(dir, `${kind}.mjs`);
    await buildBackend(file, { entry, kind });
    assert.equal(await run(file), "", kind);
  }
});

test("the backend bundle does not read the switch from the environment", { timeout: 60_000 }, async () => {
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file, { kind: "release" });
  const text = await readFile(file, "utf8");
  assert.equal(/function isTelemetryEnabled\d*\(\)|posthog/i.test(text), false, "the telemetry code is not in the bundle at all");
  assert.equal(/env\d*\s*(\.|\[\s*["'])MASTRA_TELEMETRY_DISABLED/.test(text), false);
});
