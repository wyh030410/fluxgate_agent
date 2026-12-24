// Which site the app talks to, and what a release build may not do: FLUXGATE_SITE_ORIGIN must have no effect there.
//
// To run the release part against a finished package or an unpacked installer (nothing of it is started; its
// backend bundle runs under Node with fetch recorded and answered inside the process):
//   FLUXGATE_RELEASE_PACKAGE=<directory with app.asar> node --test test/site-origin.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine, kindOfBundle, kindOfPackage } from "../../../tools/build-kind.mjs";
import { readAsarFile } from "../../../tools/package-win/engine.mjs";
import { buildBackend, startBackend } from "./helpers/backend-process.mjs";

const desktop = path.resolve("../desktop");
const EVIL = "https://gateway.example";

await mkdir("test/.generated", { recursive: true });
const dir = await mkdtemp(path.resolve("test/.generated/site-"));
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const main = async (kind) => {
  const outfile = path.join(dir, `main-${kind}.js`);
  await build({ absWorkingDir: desktop, entryPoints: ["src/main.ts"], bundle: true, platform: "node", format: "cjs", external: ["electron", "better-sqlite3", "sharp"], target: "node22", outfile, define: buildKindDefine(kind), logLevel: "error" });
  return outfile;
};
const backend = async (kind) => {
  const outfile = path.join(dir, `backend-${kind}.mjs`);
  await buildBackend(outfile, { kind });
  return outfile;
};
let n = 0;
async function load(entry, kind, site) {
  const outfile = path.join(dir, `unit-${++n}.mjs`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile, define: kind ? buildKindDefine(kind) : {}, logLevel: "error" });
  const before = process.env.FLUXGATE_SITE_ORIGIN;
  if (site === undefined) delete process.env.FLUXGATE_SITE_ORIGIN; else process.env.FLUXGATE_SITE_ORIGIN = site;
  try { return await import(pathToFileURL(outfile).href); }
  finally { if (before === undefined) delete process.env.FLUXGATE_SITE_ORIGIN; else process.env.FLUXGATE_SITE_ORIGIN = before; }
}

test("the site is https, or this computer", async () => {
  const { siteOrigin } = await load("src/workbench/contracts/site-origin.ts");
  assert.equal(siteOrigin(undefined), "https://fluxgate.tech");
  assert.equal(siteOrigin("  "), "https://fluxgate.tech");
  assert.equal(siteOrigin(" https://staging.example/path "), "https://staging.example");
  for (const ok of ["http://127.0.0.1:18091", "http://localhost:1", "http://[::1]:2"]) assert.equal(siteOrigin(ok), ok);
  for (const bad of ["http://fluxgate.tech", "http://127.0.0.1.evil.example", "http://localhost.evil.example", "http://10.0.0.1", "http://0.0.0.0:1", "ftp://127.0.0.1", "file:///c:/x", "https://user:pw@fluxgate.tech", "https://fluxgate.tech@evil.example", "fluxgate.tech", "x"])
    assert.throws(() => siteOrigin(bad), /must be an https address/, bad);
});

test("backend and desktop shell: a release build ignores the environment, a qa build checks it", async () => {
  for (const entry of ["src/workbench/contracts/site-urls.ts", path.join(desktop, "src/fluxgate-site.ts")]) {
    for (const site of [EVIL, "http://127.0.0.1:9", "http://evil.example", "nonsense"])
      assert.equal((await load(entry, "release", site)).FLUXGATE_SITE_ORIGIN, "https://fluxgate.tech");
    assert.equal((await load(entry, "qa", "http://127.0.0.1:9")).FLUXGATE_SITE_ORIGIN, "http://127.0.0.1:9");
    await assert.rejects(load(entry, "qa", "http://evil.example"), /must be an https address/);
  }
});

test("only a qa build leaves the fluxgate:// links alone", async () => {
  const calls = [];
  const app = { isPackaged: true, setAsDefaultProtocolClient: (scheme) => (calls.push(scheme), true) };
  const entry = path.join(desktop, "src/workbench/deeplink-host.ts");
  assert.equal((await load(entry, "qa")).deepLinkRegistrarFor(app, "x.exe"), undefined);
  assert.equal((await load(entry, "release")).deepLinkRegistrarFor(app, "x.exe")("fluxgate"), true);
  assert.deepEqual(calls, ["fluxgate"]);
});

test("release and qa bundles differ in the build kind and the site only", { timeout: 120_000 }, async () => {
  for (const make of [main, backend]) {
    const [release, qa] = await Promise.all(["release", "qa"].map(async (kind) => {
      const text = await readFile(await make(kind), "utf8");
      assert.equal(kindOfBundle(text, kind), kind);
      return text.split("\n");
    }));
    assert.equal(release.length, qa.length);
    const differing = release.flatMap((line, i) => (line === qa[i] ? [] : [[line, qa[i]].map((l) => l.trim().replace(/^var /, ""))]));
    assert.deepEqual(differing, [
      [`BUILD_KIND = true ? "release" : "development";`, `BUILD_KIND = true ? "qa" : "development";`],
      ["FLUXGATE_SITE_ORIGIN = siteOrigin(void 0);", "FLUXGATE_SITE_ORIGIN = siteOrigin(process.env.FLUXGATE_SITE_ORIGIN);"]
    ]);
  }
  // The check used on packages notices a second way in.
  const text = await readFile(path.join(dir, "main-release.js"), "utf8");
  for (const read of ["process.env.FLUXGATE_SITE_ORIGIN", `process.env["FLUXGATE_SITE_ORIGIN"]`, `const k = "FLUXGATE_SITE_ORIGIN"`, "env2.FLUXGATE_SITE_ORIGIN"])
    assert.throws(() => kindOfBundle(`${text}\n${read};`, "main.js"), /must not read/, read);
  assert.throws(() => kindOfBundle(text.replace("BUILD_KIND = true", "BUILD_KIND = maybe"), "main.js"), /no build kind/);
});

test("a running release backend sends the key to https://fluxgate.tech only, whatever the environment says", { timeout: 120_000 }, async (t) => {
  let file;
  if (process.env.FLUXGATE_RELEASE_PACKAGE) {
    const asar = path.join(path.resolve(process.env.FLUXGATE_RELEASE_PACKAGE), "app.asar");
    assert.equal(kindOfPackage(asar), "release");
    file = path.join(dir, "backend-packaged.mjs");
    await writeFile(file, readAsarFile(asar, "build/backend.mjs"));
  } else file = await backend("release");
  for (const site of [EVIL, "http://127.0.0.1:9"]) {
    const dataDir = await mkdtemp(path.join(dir, "data-"));
    const log = path.join(dataDir, "fetch.log");
    const app = await startBackend({ file, dataDir, site, nodeArgs: ["--import", pathToFileURL(path.resolve("test/helpers/recorded-fetch.mjs")).href], env: { FLUXGATE_TEST_FETCH_LOG: log } });
    t.after(app.stop);
    assert.deepEqual(await app.api("POST", "/integration/connect", { key: "sk-release-check-0123456789" }), { ok: true });
    const seen = (await readFile(log, "utf8")).trim().split("\n");
    assert.ok(seen.includes("https://fluxgate.tech /v1/usage with key"), seen.join("\n"));
    assert.ok(seen.includes("https://fluxgate.tech /v1/models with key"), seen.join("\n"));
    assert.deepEqual(seen.filter((l) => !l.startsWith("https://fluxgate.tech ")), []);
    assert.match(app.output, /\(release build\)/);
    await app.stop();
  }
});
