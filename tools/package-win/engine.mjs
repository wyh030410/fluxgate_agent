// Bundled engine (Claude Code CLI for win32-x64) for the Windows package: trust chain, staging,
// runtime-manifest generation and the post-build dist check.
//
// Trust chain (see docs/RELEASE-WINDOWS.md "Bundled engine"):
//   1. tools/package-win/engine-lock.json is the committed, independently sourced trust record:
//      npm package + version + npm integrity (sha512 of the tarball) AND the engine's sha256/size
//      as published by the upstream Claude Code release manifest.
//   2. The root package-lock.json must pin exactly that package version with exactly that integrity.
//   3. The packaged tarball must hash to that integrity; the extracted claude.exe must hash to the
//      committed sha256/size. Nothing here derives a trusted value from the file it is checking.
//   4. The embedded lock compiled into the desktop app (embeddedEngineLock() in
//      apps/desktop/src/workbench/runtime-manifest.ts) must equal engine-lock.json.
//   5. build/runtime-manifest.json (inside app.asar) is generated from the staged files and must agree
//      with 1-4; verifyDist() re-checks the final electron-builder output on disk.
// Bumping the engine therefore needs an explicit edit of engine-lock.json AND the embedded lock.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

export const ENGINE_LOCK_FILE = path.join(import.meta.dirname, "engine-lock.json");
export const RUNTIME_MANIFEST_SCHEMA = 1;
export const RUNTIME_MANIFEST_ASAR_PATH = "build/runtime-manifest.json";
const HEX64 = /^[0-9a-f]{64}$/;

/** Path of the engine package inside `resources/` (forward slashes, as the manifest stores it). */
export function engineRoot(lock) {
  return `app.asar.unpacked/node_modules/${lock.package}`;
}

export function readEngineLock(file = ENGINE_LOCK_FILE) {
  return validateEngineLock(JSON.parse(fs.readFileSync(file, "utf8")));
}

/** The Windows package and binary; the macOS packaging (tools/package-mac/engine.mjs) passes its own. */
export const WIN_ENGINE = { package: "@anthropic-ai/claude-agent-sdk-win32-x64", file: "claude.exe" };

export function validateEngineLock(lock, expect = WIN_ENGINE) {
  const bad = (m) => {
    throw new Error(`engine-lock.json: ${m}`);
  };
  if (!lock || lock.schema !== 1) bad("schema must be 1");
  if (lock.package !== expect.package) bad(`package must be ${expect.package}`);
  if (!/^\d+\.\d+\.\d+$/.test(lock.packageVersion ?? "")) bad("packageVersion must be an exact x.y.z version");
  if (!/^sha512-[A-Za-z0-9+/]{86}==$/.test(lock.npmIntegrity ?? "")) bad("npmIntegrity must be a sha512 SRI string");
  const e = lock.engine;
  if (!e || !/^\d+\.\d+\.\d+$/.test(e.version ?? "")) bad("engine.version must be an exact x.y.z version");
  if (e.file !== expect.file) bad(`engine.file must be ${expect.file}`);
  if (!HEX64.test(e.sha256 ?? "")) bad("engine.sha256 must be 64 lowercase hex chars");
  if (!Number.isInteger(e.size) || e.size <= 0) bad("engine.size must be a positive integer");
  return lock;
}

export function tarballUrl(lock) {
  const name = lock.package.split("/")[1];
  return `https://registry.npmjs.org/${lock.package}/-/${name}-${lock.packageVersion}.tgz`;
}

/**
 * The root lockfile must pin the engine package (and the SDK whose JS is inlined into the backend)
 * at exactly the locked version and integrity. Returns a list of problems (empty = agrees).
 */
export function checkPackageLock(packageLock, lock) {
  const problems = [];
  const pkgs = packageLock?.packages ?? {};
  const eng = pkgs[`node_modules/${lock.package}`];
  if (!eng) problems.push(`package-lock.json has no node_modules/${lock.package}`);
  else {
    if (eng.version !== lock.packageVersion) problems.push(`package-lock.json pins ${lock.package}@${eng.version}, engine-lock.json says ${lock.packageVersion}`);
    if (eng.integrity !== lock.npmIntegrity) problems.push(`package-lock.json integrity for ${lock.package} differs from engine-lock.json`);
    if (eng.resolved !== tarballUrl(lock)) problems.push(`package-lock.json resolves ${lock.package} from ${eng.resolved}, expected ${tarballUrl(lock)}`);
  }
  const sdk = pkgs["node_modules/@anthropic-ai/claude-agent-sdk"];
  if (!sdk) problems.push("package-lock.json has no node_modules/@anthropic-ai/claude-agent-sdk");
  else {
    if (sdk.version !== lock.packageVersion) problems.push(`backend SDK @anthropic-ai/claude-agent-sdk@${sdk.version} does not match the bundled engine package ${lock.packageVersion}`);
    const opt = sdk.optionalDependencies?.[lock.package];
    if (opt !== undefined && opt !== lock.packageVersion) problems.push(`@anthropic-ai/claude-agent-sdk wants ${lock.package}@${opt}, engine-lock.json says ${lock.packageVersion}`);
  }
  return problems;
}

/** Subresource-integrity check (sha512 only, as npm records it). */
export function integrityMatches(buf, integrity) {
  const m = /^sha512-(.+)$/.exec(integrity ?? "");
  if (!m) return false;
  const actual = crypto.createHash("sha512").update(buf).digest();
  const expected = Buffer.from(m[1], "base64");
  return expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
}

export function sha256File(file) {
  const h = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.allocUnsafe(1 << 20);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally {
    fs.closeSync(fd);
  }
  return h.digest("hex");
}

/** Throws unless `file` is exactly the locked engine binary (size + sha256 from engine-lock.json). */
export function assertEngineBinary(file, lock) {
  const st = fs.statSync(file);
  if (st.size !== lock.engine.size) throw new Error(`engine binary ${file}: size ${st.size} != locked ${lock.engine.size}`);
  const sha = sha256File(file);
  if (sha !== lock.engine.sha256) throw new Error(`engine binary ${file}: sha256 ${sha} != locked ${lock.engine.sha256}`);
}

/**
 * Verifies the npm tarball against the locked integrity, extracts it into `outDir` and checks the
 * engine binary against the locked sha256/size. Returns the extracted package directory.
 */
export function unpackVerifiedTarball(tarball, lock, outDir) {
  const buf = fs.readFileSync(tarball);
  if (!integrityMatches(buf, lock.npmIntegrity)) throw new Error(`${path.basename(tarball)}: npm integrity does not match engine-lock.json`);
  extractTgz(buf, outDir);
  const pkgDir = path.join(outDir, "package");
  const pj = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
  if (pj.name !== lock.package || pj.version !== lock.packageVersion) throw new Error(`tarball contains ${pj.name}@${pj.version}, expected ${lock.package}@${lock.packageVersion}`);
  assertEngineBinary(path.join(pkgDir, lock.engine.file), lock);
  return pkgDir;
}

/**
 * Extracts a gzipped tar (as npm publishes it) into `outDir`. Regular files and directories only;
 * pax / GNU long names are honoured; any path escaping `outDir` is refused. (No external `tar`:
 * on Windows runners Git's GNU tar can shadow bsdtar and misreads `D:\\` paths.)
 */
export function extractTgz(buf, outDir) {
  const data = zlib.gunzipSync(buf);
  const base = path.resolve(outDir);
  fs.rmSync(base, { recursive: true, force: true });
  fs.mkdirSync(base, { recursive: true });
  const str = (b) => b.toString("utf8").replace(/\0[\s\S]*$/, "");
  let off = 0;
  let longName = null;
  while (off + 512 <= data.length) {
    const h = data.subarray(off, off + 512);
    if (h.every((x) => x === 0)) break;
    const size = parseInt(str(h.subarray(124, 136)).trim() || "0", 8);
    const type = String.fromCharCode(h[156] || 48);
    const body = data.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === "x" || type === "L") {
      if (type === "L") longName = str(body);
      else {
        const m = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(body.toString("utf8"));
        if (m) longName = m[1];
      }
      continue;
    }
    if (type === "g") continue;
    const prefix = str(h.subarray(345, 500));
    const name = longName ?? (prefix ? `${prefix}/${str(h.subarray(0, 100))}` : str(h.subarray(0, 100)));
    longName = null;
    const dest = path.resolve(base, ...name.split("/").filter(Boolean));
    if (dest !== base && !dest.startsWith(base + path.sep)) throw new Error(`tarball entry escapes the target directory: ${name}`);
    if (type === "5") fs.mkdirSync(dest, { recursive: true });
    else if (type === "0") {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, body);
    }
  }
}

/** Same digest as treeDigest() in apps/desktop/src/workbench/runtime-manifest.ts. */
export function treeDigest(files) {
  const h = crypto.createHash("sha256");
  for (const [p, size, sha] of [...files].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) h.update(`${p}\0${size}\0${sha}\n`);
  return h.digest("hex");
}

/**
 * Builds build/runtime-manifest.json for a staged engine package directory. Only the engine binary
 * is listed: it is the file the app executes and the one the embedded lock pins; package metadata
 * files may be filtered by electron-builder. The binary is checked against the lock first.
 * Portable Git is not bundled (portableGit: null), see docs/RELEASE-WINDOWS.md.
 */
export function buildRuntimeManifest(engineDir, lock) {
  const entry = lock.engine.file;
  const bin = path.join(engineDir, entry);
  assertEngineBinary(bin, lock);
  const files = [[entry, lock.engine.size, lock.engine.sha256]];
  return {
    schema: RUNTIME_MANIFEST_SCHEMA,
    components: {
      claudeCode: {
        id: "claude-code",
        version: lock.engine.version,
        root: engineRoot(lock),
        entry,
        files,
        treeSha256: treeDigest(files),
        source: { package: lock.package, version: lock.packageVersion, integrity: lock.npmIntegrity }
      },
      portableGit: null
    }
  };
}

/** Reads the JSON in `embeddedEngineLock()` out of the built dist/main.js (or the TS source). */
export function extractEmbeddedLock(text) {
  const m = /function embeddedEngineLock\(\)\s*\{[\s\S]{0,200}?JSON\.parse\('(\{[^']*\})'\)/.exec(text);
  return m ? JSON.parse(m[1]) : null;
}

export function embeddedLockProblems(embedded, lock) {
  if (!embedded) return ["embeddedEngineLock() not found or not parseable in the desktop main bundle"];
  const p = [];
  if (embedded.version !== lock.engine.version) p.push(`embedded engine lock version ${embedded.version} != engine-lock.json ${lock.engine.version}`);
  if (embedded.sha256 !== lock.engine.sha256) p.push(`embedded engine lock sha256 ${embedded.sha256} != engine-lock.json ${lock.engine.sha256}`);
  if (embedded.size !== lock.engine.size) p.push(`embedded engine lock size ${embedded.size} != engine-lock.json ${lock.engine.size}`);
  return p;
}

/** Minimal asar reader: returns the bytes of `inner` (forward-slash path) from an asar archive. */
export function readAsarFile(asarFile, inner) {
  const fd = fs.openSync(asarFile, "r");
  try {
    const head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    const headerSize = head.readUInt32LE(4);
    const jsonLen = head.readUInt32LE(12);
    const json = Buffer.alloc(jsonLen);
    fs.readSync(fd, json, 0, jsonLen, 16);
    let node = JSON.parse(json.toString("utf8"));
    for (const seg of inner.split("/")) {
      node = node?.files?.[seg];
      if (!node) return null;
    }
    if (node.unpacked || node.files) return null;
    const buf = Buffer.alloc(node.size);
    fs.readSync(fd, buf, 0, node.size, 8 + headerSize + Number(node.offset));
    return buf;
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Post-build check on a packaged `resources/` directory (win-unpacked/resources or an installed app):
 * the manifest in app.asar, the embedded lock in dist/main.js, engine-lock.json and the files on
 * disk must all agree. Re-hashes every listed file. Returns a list of problems (empty = consistent).
 */
export function verifyDist(resourcesDir, lock, { extractEmbedded = extractEmbeddedLock } = {}) {
  const problems = [];
  const asar = path.join(resourcesDir, "app.asar");
  if (!fs.existsSync(asar)) return [`${asar} missing`];
  const manifestBuf = readAsarFile(asar, RUNTIME_MANIFEST_ASAR_PATH);
  const mainBuf = readAsarFile(asar, "dist/main.js");
  problems.push(...embeddedLockProblems(mainBuf ? extractEmbedded(mainBuf.toString("utf8")) : null, lock));
  if (!manifestBuf) return [...problems, `${RUNTIME_MANIFEST_ASAR_PATH} missing from app.asar`];
  let m;
  try {
    m = JSON.parse(manifestBuf.toString("utf8"));
  } catch {
    return [...problems, "runtime manifest is not valid JSON"];
  }
  if (m?.schema !== RUNTIME_MANIFEST_SCHEMA) problems.push(`runtime manifest schema ${m?.schema} != ${RUNTIME_MANIFEST_SCHEMA}`);
  const c = m?.components?.claudeCode;
  if (!c) return [...problems, "runtime manifest has no claudeCode component"];
  if (c.id !== "claude-code") problems.push(`claudeCode.id ${c.id} != claude-code`);
  if (c.version !== lock.engine.version) problems.push(`manifest engine version ${c.version} != engine-lock.json ${lock.engine.version}`);
  if (c.root !== engineRoot(lock)) problems.push(`manifest engine root ${c.root} != ${engineRoot(lock)}`);
  if (c.entry !== lock.engine.file) problems.push(`manifest engine entry ${c.entry} != ${lock.engine.file}`);
  const files = Array.isArray(c.files) ? c.files : [];
  const entry = files.find((f) => f[0] === c.entry);
  if (!entry) problems.push("manifest does not list the engine entry file");
  else if (entry[1] !== lock.engine.size || entry[2] !== lock.engine.sha256) problems.push("manifest engine entry size/sha256 differ from engine-lock.json");
  if (c.treeSha256 !== treeDigest(files)) problems.push("manifest treeSha256 does not match its file list");
  if (m.components.portableGit !== null) problems.push("portableGit must be null (Portable Git is not bundled)");
  const root = path.join(resourcesDir, ...String(c.root).split("/"));
  for (const [rel, size, sha] of files) {
    const f = path.join(root, ...String(rel).split("/"));
    let st;
    try {
      st = fs.statSync(f);
    } catch {
      problems.push(`missing on disk: ${c.root}/${rel}`);
      continue;
    }
    if (st.size !== size) problems.push(`size mismatch on disk: ${c.root}/${rel} (${st.size} != ${size})`);
    else if (sha256File(f) !== sha) problems.push(`sha256 mismatch on disk: ${c.root}/${rel}`);
  }
  return problems;
}
