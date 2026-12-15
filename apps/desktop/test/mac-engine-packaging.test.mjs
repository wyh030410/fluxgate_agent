// macOS packages: bundled engine trust chain per architecture (tools/package-mac/engine.mjs on top of
// tools/package-win/engine.mjs) and agreement between tools/package-mac/engine-lock.json, package-lock.json,
// the embedded locks in runtime-manifest.ts, the generated build/runtime-manifest.json and the files on disk.
// The generated manifest is fed to the app's own start-up check (checkWorkbenchRuntime, platform darwin):
// it must verify the engine, and block a missing manifest, a different engine, a changed binary and an
// architecture without a lock. The Windows lock and check stay as they were.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repo = path.resolve(import.meta.dirname, "..", "..", "..");
const engine = await import(pathToFileURL(path.join(repo, "tools/package-win/engine.mjs")).href);
const mac = await import(pathToFileURL(path.join(repo, "tools/package-mac/engine.mjs")).href);
const generated = path.resolve(import.meta.dirname, ".generated/mac-engine-packaging");
let rm;
test.before(async () => {
  await build({ entryPoints: [path.join(repo, "apps/desktop/src/workbench/runtime-manifest.ts")], outfile: path.join(generated, "runtime-manifest.mjs"), bundle: true, platform: "node", format: "esm", target: "node22", logLevel: "warning" });
  rm = await import(pathToFileURL(path.join(generated, "runtime-manifest.mjs")).href);
});

const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "fg-mac-engine-"));
const pin = (lock) => ({ version: lock.engine.version, sha256: lock.engine.sha256, size: lock.engine.size });
const packageLock = () => JSON.parse(fs.readFileSync(path.join(repo, "package-lock.json"), "utf8"));
const src = () => fs.readFileSync(path.join(repo, "apps/desktop/src/workbench/runtime-manifest.ts"), "utf8");

function fakeLock(arch, bin) {
  return { ...mac.readMacEngineLock(arch), engine: { version: "9.9.9", file: "claude", sha256: sha256(bin), size: bin.length } };
}
function fakeResources(bin, lock) {
  const resources = tmp();
  const engineDir = path.join(resources, ...engine.engineRoot(lock).split("/"));
  fs.mkdirSync(engineDir, { recursive: true });
  fs.writeFileSync(path.join(engineDir, "claude"), bin);
  return { resources, engineDir };
}

for (const arch of mac.MAC_ARCHES) {
  test(`darwin-${arch}: engine-lock.json, package-lock.json and the embedded lock agree`, () => {
    const lock = mac.readMacEngineLock(arch);
    assert.equal(lock.package, `@anthropic-ai/claude-agent-sdk-darwin-${arch}`);
    assert.equal(lock.engine.file, "claude");
    assert.deepEqual(engine.checkPackageLock(packageLock(), lock), []);
    assert.deepEqual(mac.embeddedMacLockProblems(src(), arch, lock), []);
    assert.deepEqual(rm.embeddedEngineLockFor("darwin", arch), pin(lock));
    assert.match(`node_modules/${lock.package}/claude`, new RegExp(mac.engineSignIgnore(lock)));
    assert.doesNotMatch(`node_modules/${lock.package}/claude.bak`, new RegExp(mac.engineSignIgnore(lock)));
  });
}

test("the Windows lock and embedded lock are unchanged by the macOS locks", () => {
  const win = engine.readEngineLock();
  assert.equal(win.package, "@anthropic-ai/claude-agent-sdk-win32-x64");
  assert.deepEqual(engine.embeddedLockProblems(engine.extractEmbeddedLock(src()), win), []);
  assert.deepEqual(rm.embeddedEngineLock(), pin(win));
  assert.equal(rm.embeddedEngineLockFor("win32", "x64"), null);
  assert.equal(rm.embeddedEngineLockFor("darwin", "ppc"), null);
});

test("macOS locks are validated strictly", () => {
  assert.throws(() => mac.readMacEngineLock("universal"), /no macOS engine/);
  const lock = mac.readMacEngineLock("arm64");
  assert.throws(() => engine.validateEngineLock(lock), /win32-x64/, "the Windows expectations still apply by default");
  assert.throws(() => engine.validateEngineLock({ ...lock, engine: { ...lock.engine, file: "claude.exe" } }, { package: lock.package, file: "claude" }), /engine.file/);
  assert.throws(() => engine.validateEngineLock({ ...lock, packageVersion: "^0.3.337" }, { package: lock.package, file: "claude" }), /exact/);
});

test("generated manifest passes the app's start-up check on darwin; drift, tampering and missing locks are blocked", async () => {
  const bin = Buffer.from("fake mac engine binary");
  const lock = fakeLock("arm64", bin);
  const { resources, engineDir } = fakeResources(bin, lock);
  const manifestPath = path.join(resources, "runtime-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(engine.buildRuntimeManifest(engineDir, lock)));
  const opts = { packaged: true, platform: "darwin", arch: "arm64", resourcesPath: resources, manifestPath, gitPolicy: "degrade", env: {}, exists: () => false };
  const ok = await rm.checkWorkbenchRuntime({ ...opts, expectedEngine: pin(lock) });
  assert.equal(ok.state, "verified");
  assert.equal(ok.engine.ok, true);
  assert.equal(ok.engine.path, path.join(engineDir, "claude"));
  assert.equal(ok.shell, null, "no Git Bash / PowerShell selection on macOS");
  const env = rm.runtimeEnvForBackend(ok);
  assert.equal(env.FLUXGATE_WORKBENCH_RUNTIME_STATE, "verified");
  assert.equal(env.FLUXGATE_WORKBENCH_SHELL, undefined);
  // The embedded darwin-arm64 lock applies by default: this fake engine is not the pinned one.
  const pinned = await rm.checkWorkbenchRuntime(opts);
  assert.equal(pinned.state, "blocked");
  assert.deepEqual(pinned.problems.map((p) => p.code), ["engine_lock_mismatch"]);
  // An architecture without an embedded lock is blocked, not run unpinned.
  const noLock = await rm.checkWorkbenchRuntime({ ...opts, arch: "ppc" });
  assert.deepEqual(noLock.problems.map((p) => p.code), ["engine_lock_missing"]);
  assert.equal((await rm.checkWorkbenchRuntime({ ...opts, expectedEngine: null })).state, "blocked");
  // A changed binary is blocked at start-up.
  fs.writeFileSync(path.join(engineDir, "claude"), Buffer.from("fake mac engine binarX"));
  const tampered = await rm.checkWorkbenchRuntime({ ...opts, expectedEngine: pin(lock), forceFull: true });
  assert.deepEqual(tampered.problems.map((p) => p.code), ["hash_mismatch"]);
  // A package without a manifest (the 0.6.4 candidate before this change) is blocked, not unchecked.
  const missing = await rm.checkWorkbenchRuntime({ ...opts, manifestPath: path.join(resources, "nope.json") });
  assert.equal(missing.state, "blocked");
  assert.deepEqual(missing.problems.map((p) => p.code), ["manifest_missing"]);
  // Unpackaged (dev) runs stay unchecked, as on Windows.
  assert.equal((await rm.checkWorkbenchRuntime({ ...opts, packaged: false })).state, "unchecked");
});

test("verifyDist with the macOS embedded-lock reader", () => {
  const bin = Buffer.from("mac engine bytes");
  const lock = fakeLock("x64", bin);
  const { resources, engineDir } = fakeResources(bin, lock);
  const m = engine.buildRuntimeManifest(engineDir, lock);
  const mainJs = (l) => `function embeddedEngineLockFor(platform, arch) {\n  try {\n    const all = JSON.parse('${JSON.stringify({ "darwin-x64": l })}');\n  } catch {}\n}\n`;
  const writeAsar = (entries) => {
    const root = { files: {} };
    const bodies = [];
    let offset = 0;
    for (const [p, content] of Object.entries(entries)) {
      const segs = p.split("/");
      let n = root;
      for (const s of segs.slice(0, -1)) n = n.files[s] ??= { files: {} };
      const buf = Buffer.from(content);
      n.files[segs.at(-1)] = { size: buf.length, offset: String(offset) };
      offset += buf.length;
      bodies.push(buf);
    }
    const json = Buffer.from(JSON.stringify(root));
    const padded = Math.ceil(json.length / 4) * 4;
    const pickle = Buffer.alloc(8 + padded);
    pickle.writeUInt32LE(4 + padded, 0);
    pickle.writeUInt32LE(json.length, 4);
    json.copy(pickle, 8);
    const head = Buffer.alloc(8);
    head.writeUInt32LE(4, 0);
    head.writeUInt32LE(pickle.length, 4);
    fs.writeFileSync(path.join(resources, "app.asar"), Buffer.concat([head, pickle, ...bodies]));
  };
  const extractEmbedded = (text) => mac.extractEmbeddedMacLock(text, "x64");
  writeAsar({ "dist/main.js": mainJs(pin(lock)), "build/runtime-manifest.json": JSON.stringify(m) });
  assert.deepEqual(engine.verifyDist(resources, lock, { extractEmbedded }), []);
  writeAsar({ "dist/main.js": mainJs({ ...pin(lock), version: "2.1.329" }), "build/runtime-manifest.json": JSON.stringify(m) });
  assert.ok(engine.verifyDist(resources, lock, { extractEmbedded }).some((p) => p.includes("embedded engine lock version")));
  writeAsar({ "dist/main.js": mainJs(pin(lock)), "build/runtime-manifest.json": JSON.stringify(m) });
  fs.writeFileSync(path.join(engineDir, "claude"), Buffer.from("mac engine bytez"));
  assert.ok(engine.verifyDist(resources, lock, { extractEmbedded }).some((p) => p.includes("sha256 mismatch on disk")));
});

// The staged app installs the engine of the TARGET architecture, usually not the host's (the x64 package is
// staged on an arm64 runner). npm refuses a regular dependency whose os/cpu do not match the host even with
// --os/--cpu (EBADPLATFORM: run 48526239809 failed this way); build.mjs uses stagedEngineDependency +
// stagedInstallArgs, which this test runs with real npm against a fake engine package of the same name.
// darwin is never the host OS on CI (ubuntu/windows); on a Mac the other cpu is used.
const npmRun = (args, cwd, cache) => {
  const env = { ...process.env, npm_config_cache: cache, npm_config_offline: "true", npm_config_update_notifier: "false" };
  for (const k of Object.keys(env)) if (/^npm_config_(os|cpu|arch|platform)$/i.test(k)) delete env[k];
  const cli = process.env.npm_execpath;
  return cli && /npm-cli\.c?js$/.test(cli)
    ? spawnSync(process.execPath, [cli, ...args], { cwd, env, encoding: "utf8" })
    : spawnSync("npm", args, { cwd, env, encoding: "utf8", shell: process.platform === "win32" });
};

test("staged engine: the target-arch package installs on a foreign host, and stays verified", () => {
  const target = process.platform === "darwin" ? (process.arch === "arm64" ? "x64" : "arm64") : "x64";
  const lock0 = mac.readMacEngineLock(target);
  const work = tmp();
  const cache = path.join(work, "npm-cache");
  const bin = Buffer.from(`fake darwin-${target} engine`);
  const lock = fakeLock(target, bin);
  // A package shaped like the real one: same name, os/cpu restricted to the target.
  const pkgDir = path.join(work, "pkg");
  fs.mkdirSync(pkgDir);
  fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify({ name: lock0.package, version: "9.9.9-test", os: ["darwin"], cpu: [target], files: ["claude"] }));
  fs.writeFileSync(path.join(pkgDir, "claude"), bin);
  const packed = npmRun(["pack", "--pack-destination", work, "--silent"], pkgDir, cache);
  assert.equal(packed.status, 0, packed.stderr);
  const tgz = fs.readdirSync(work).find((f) => f.endsWith(".tgz"));
  assert.ok(tgz, "npm pack produced a tarball");

  const deps = mac.stagedEngineDependency(lock, `../${tgz}`);
  assert.deepEqual(Object.keys(deps), ["optionalDependencies"], "the engine must not be a regular dependency");
  const args = mac.stagedInstallArgs(target);
  assert.ok(args.includes("--os=darwin") && args.includes(`--cpu=${target}`));
  assert.throws(() => mac.stagedInstallArgs("ia32"));

  const stage = (name, manifest) => {
    const dir = path.join(work, name);
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "fluxgate-stage-test", version: "1.0.0", private: true, ...manifest }));
    return dir;
  };
  const installed = (dir) => path.join(dir, "node_modules", ...lock0.package.split("/"), "claude");

  // build.mjs's way: installed for the target although the host differs, and the binary verifies.
  const ok = stage("optional", deps);
  const r = npmRun(args, ok, cache);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(installed(ok)), "engine installed for the target arch");
  engine.assertEngineBinary(installed(ok), lock);

  // Control: a regular dependency is refused on this host (the run 48526239809 failure), so the case above
  // really exercises the cross-architecture path.
  const bad = stage("regular", { dependencies: deps.optionalDependencies });
  const rb = npmRun(args, bad, cache);
  assert.notEqual(rb.status, 0);
  assert.match(rb.stdout + rb.stderr, /EBADPLATFORM/);

  // Without the target's --os/--cpu npm skips the optional engine silently; the build must still fail.
  const skipped = stage("no-target", deps);
  const rs = npmRun(["install", "--no-audit", "--no-fund", "--ignore-scripts"], skipped, cache);
  assert.equal(rs.status, 0, rs.stderr);
  assert.equal(fs.existsSync(installed(skipped)), false);
  assert.throws(() => engine.assertEngineBinary(installed(skipped), lock));
});
