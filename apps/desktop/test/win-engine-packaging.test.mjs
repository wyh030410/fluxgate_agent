// Windows package: bundled engine trust chain (tools/package-win/engine.mjs) and agreement between
// tools/package-win/engine-lock.json, package-lock.json, the embedded lock in runtime-manifest.ts, the
// generated build/runtime-manifest.json and the files on disk. The generated manifest is fed to the
// app's own, unchanged start-up check (checkWorkbenchRuntime) to prove they speak the same format.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";

const repo = path.resolve(import.meta.dirname, "..", "..", "..");
const engine = await import(pathToFileURL(path.join(repo, "tools/package-win/engine.mjs")).href);
const generated = path.resolve(import.meta.dirname, ".generated/win-engine-packaging");
let rm;
test.before(async () => {
  await build({ entryPoints: [path.join(repo, "apps/desktop/src/workbench/runtime-manifest.ts")], outfile: path.join(generated, "runtime-manifest.mjs"), bundle: true, platform: "node", format: "esm", target: "node22", logLevel: "warning" });
  rm = await import(pathToFileURL(path.join(generated, "runtime-manifest.mjs")).href);
});

const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const sri = (b) => `sha512-${crypto.createHash("sha512").update(b).digest("base64")}`;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "fg-engine-"));

function fakeLock(bin, over = {}) {
  return { ...engine.readEngineLock(), engine: { version: "9.9.9", file: "claude.exe", sha256: sha256(bin), size: bin.length }, ...over };
}

/** resources/ with the engine at the manifest root; returns { resources, engineDir }. */
function fakeResources(bin, lock) {
  const resources = tmp();
  const engineDir = path.join(resources, ...engine.engineRoot(lock).split("/"));
  fs.mkdirSync(engineDir, { recursive: true });
  fs.writeFileSync(path.join(engineDir, "claude.exe"), bin);
  return { resources, engineDir };
}

/** Minimal asar writer (the format engine.readAsarFile and Electron read). */
function writeAsar(file, entries) {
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
  fs.writeFileSync(file, Buffer.concat([head, pickle, ...bodies]));
}

const mainJsWith = (l) => `function embeddedEngineLock() {\n  try {\n    if (false) return null;\n    const v = JSON.parse('${JSON.stringify(l)}');\n    return v;\n  } catch {}\n}\n`;

/** A packaged resources/ dir: engine on disk + app.asar with manifest and main.js. */
function fakeDist(bin, lock, { manifest, embedded } = {}) {
  const { resources, engineDir } = fakeResources(bin, lock);
  const m = manifest === undefined ? engine.buildRuntimeManifest(engineDir, lock) : manifest;
  const entries = { "dist/main.js": mainJsWith(embedded ?? { version: lock.engine.version, sha256: lock.engine.sha256, size: lock.engine.size }) };
  if (m !== null) entries["build/runtime-manifest.json"] = JSON.stringify(m);
  writeAsar(path.join(resources, "app.asar"), entries);
  return { resources, engineDir, manifest: m };
}

/** Minimal tar.gz writer for npm-style tarballs. */
function tgz(files) {
  const blocks = [];
  for (const [name, content] of Object.entries(files)) {
    const body = Buffer.from(content);
    const h = Buffer.alloc(512);
    h.write(name, 0, 100, "utf8");
    h.write("0000644\0", 100);
    h.write(body.length.toString(8).padStart(11, "0") + "\0", 124);
    h.write("0", 156);
    h.write("ustar\0", 257);
    blocks.push(h, body, Buffer.alloc((512 - (body.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(blocks));
}

test("repo trust chain agrees: engine-lock.json, package-lock.json and the embedded lock", () => {
  const lock = engine.readEngineLock();
  assert.deepEqual(engine.checkPackageLock(JSON.parse(fs.readFileSync(path.join(repo, "package-lock.json"), "utf8")), lock), []);
  const src = fs.readFileSync(path.join(repo, "apps/desktop/src/workbench/runtime-manifest.ts"), "utf8");
  assert.deepEqual(engine.embeddedLockProblems(engine.extractEmbeddedLock(src), lock), []);
  assert.deepEqual(rm.embeddedEngineLock(), { version: lock.engine.version, sha256: lock.engine.sha256, size: lock.engine.size });
});

test("checkPackageLock flags a bumped SDK / engine package or a changed integrity", () => {
  const lock = engine.readEngineLock();
  const pl = JSON.parse(fs.readFileSync(path.join(repo, "package-lock.json"), "utf8"));
  const bumped = structuredClone(pl);
  bumped.packages[`node_modules/${lock.package}`].version = "0.3.999";
  bumped.packages["node_modules/@anthropic-ai/claude-agent-sdk"].version = "0.3.999";
  const p = engine.checkPackageLock(bumped, lock);
  assert.ok(p.some((x) => x.includes("0.3.999") && x.includes(lock.package)));
  assert.ok(p.some((x) => x.includes("backend SDK")));
  const tampered = structuredClone(pl);
  tampered.packages[`node_modules/${lock.package}`].integrity = sri(Buffer.from("other"));
  assert.ok(engine.checkPackageLock(tampered, lock).some((x) => x.includes("integrity")));
});

test("engine-lock.json is validated strictly", () => {
  const lock = engine.readEngineLock();
  assert.throws(() => engine.validateEngineLock({ ...lock, packageVersion: "^0.3.337" }), /exact/);
  assert.throws(() => engine.validateEngineLock({ ...lock, engine: { ...lock.engine, sha256: "ABC" } }), /sha256/);
  assert.throws(() => engine.validateEngineLock({ ...lock, npmIntegrity: "sha1-xyz" }), /sha512/);
});

test("generated manifest passes the app's unchanged start-up check (packaged win32)", async () => {
  const bin = Buffer.from("fake engine binary");
  const lock = fakeLock(bin);
  const { resources, engineDir } = fakeResources(bin, lock);
  const manifestPath = path.join(resources, "runtime-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(engine.buildRuntimeManifest(engineDir, lock)));
  assert.equal(rm.parseRuntimeManifest(fs.readFileSync(manifestPath, "utf8")).problem, null);
  const opts = { packaged: true, platform: "win32", resourcesPath: resources, manifestPath, gitPolicy: "degrade", env: {}, exists: () => false };
  const ok = await rm.checkWorkbenchRuntime({ ...opts, expectedEngine: { version: lock.engine.version, sha256: lock.engine.sha256, size: lock.engine.size } });
  assert.equal(ok.state, "verified");
  assert.equal(ok.engine.ok, true);
  assert.equal(ok.engine.version, "9.9.9");
  assert.equal(ok.git.bundled, false);
  // The embedded lock still applies: a manifest for any other engine is refused.
  const pinned = await rm.checkWorkbenchRuntime(opts);
  assert.equal(pinned.state, "blocked");
  assert.deepEqual(pinned.problems.map((p) => p.code), ["engine_lock_mismatch"]);
  // A changed binary is still blocked at start-up.
  fs.writeFileSync(path.join(engineDir, "claude.exe"), Buffer.from("fake engine binarX"));
  const tampered = await rm.checkWorkbenchRuntime({ ...opts, expectedEngine: { version: lock.engine.version, sha256: lock.engine.sha256, size: lock.engine.size } });
  assert.equal(tampered.state, "blocked");
  assert.deepEqual(tampered.problems.map((p) => p.code), ["hash_mismatch"]);
  // And a missing manifest (the broken 0.6.3 package) is blocked.
  const missing = await rm.checkWorkbenchRuntime({ ...opts, manifestPath: path.join(resources, "nope.json") });
  assert.deepEqual(missing.problems.map((p) => p.code), ["manifest_missing"]);
});

test("buildRuntimeManifest refuses a binary that does not match the lock", () => {
  const bin = Buffer.from("engine");
  const lock = fakeLock(bin);
  const { engineDir } = fakeResources(Buffer.from("enginX"), lock);
  assert.throws(() => engine.buildRuntimeManifest(engineDir, lock), /sha256/);
});

test("verifyDist: consistent package passes", () => {
  const bin = Buffer.from("engine bytes");
  const lock = fakeLock(bin);
  assert.deepEqual(engine.verifyDist(fakeDist(bin, lock).resources, lock), []);
});

test("verifyDist: missing manifest, embedded lock drift, manifest drift, tampered file, bundled Git", () => {
  const bin = Buffer.from("engine bytes");
  const lock = fakeLock(bin);
  assert.ok(engine.verifyDist(fakeDist(bin, lock, { manifest: null }).resources, lock).some((p) => p.includes("missing from app.asar")));
  assert.ok(engine.verifyDist(fakeDist(bin, lock, { embedded: { version: "2.1.329", sha256: lock.engine.sha256, size: lock.engine.size } }).resources, lock).some((p) => p.includes("embedded engine lock version")));
  const { engineDir } = fakeResources(bin, lock);
  const good = engine.buildRuntimeManifest(engineDir, lock);
  const wrongVersion = structuredClone(good);
  wrongVersion.components.claudeCode.version = "1.0.0";
  assert.ok(engine.verifyDist(fakeDist(bin, lock, { manifest: wrongVersion }).resources, lock).some((p) => p.includes("manifest engine version")));
  const withGit = structuredClone(good);
  withGit.components.portableGit = { id: "portable-git" };
  assert.ok(engine.verifyDist(fakeDist(bin, lock, { manifest: withGit }).resources, lock).some((p) => p.includes("portableGit")));
  const badTree = structuredClone(good);
  badTree.components.claudeCode.treeSha256 = "0".repeat(64);
  assert.ok(engine.verifyDist(fakeDist(bin, lock, { manifest: badTree }).resources, lock).some((p) => p.includes("treeSha256")));
  const d = fakeDist(bin, lock);
  fs.writeFileSync(path.join(d.engineDir, "claude.exe"), Buffer.from("engine bytez"));
  assert.ok(engine.verifyDist(d.resources, lock).some((p) => p.includes("sha256 mismatch on disk")));
  fs.rmSync(path.join(d.engineDir, "claude.exe"));
  assert.ok(engine.verifyDist(d.resources, lock).some((p) => p.includes("missing on disk")));
});

test("unpackVerifiedTarball checks npm integrity, package identity and the engine hash", () => {
  const bin = Buffer.from("engine from tarball");
  const base = engine.readEngineLock();
  const pj = JSON.stringify({ name: base.package, version: base.packageVersion });
  const good = tgz({ "package/package.json": pj, "package/claude.exe": bin, "package/LICENSE.md": "license" });
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "e.tgz"), good);
  const lock = fakeLock(bin, { npmIntegrity: sri(good) });
  const out = engine.unpackVerifiedTarball(path.join(dir, "e.tgz"), lock, path.join(dir, "x"));
  assert.deepEqual(fs.readFileSync(path.join(out, "claude.exe")), bin);

  assert.throws(() => engine.unpackVerifiedTarball(path.join(dir, "e.tgz"), { ...lock, npmIntegrity: sri(Buffer.from("x")) }, path.join(dir, "y")), /integrity/);

  const wrongBin = tgz({ "package/package.json": pj, "package/claude.exe": Buffer.from("other engine") });
  fs.writeFileSync(path.join(dir, "w.tgz"), wrongBin);
  assert.throws(() => engine.unpackVerifiedTarball(path.join(dir, "w.tgz"), { ...lock, npmIntegrity: sri(wrongBin) }, path.join(dir, "z")), /size|sha256/);

  const wrongPkg = tgz({ "package/package.json": JSON.stringify({ name: base.package, version: "0.0.1" }), "package/claude.exe": bin });
  fs.writeFileSync(path.join(dir, "p.tgz"), wrongPkg);
  assert.throws(() => engine.unpackVerifiedTarball(path.join(dir, "p.tgz"), { ...lock, npmIntegrity: sri(wrongPkg) }, path.join(dir, "q")), /expected/);

  const evil = tgz({ "../evil.txt": "x" });
  assert.throws(() => engine.extractTgz(evil, path.join(dir, "e2")), /escapes/);
});

test("treeDigest matches the app's", () => {
  const files = [["b", 2, "a".repeat(64)], ["a", 1, "b".repeat(64)]];
  assert.equal(engine.treeDigest(files), rm.treeDigest(files));
});
