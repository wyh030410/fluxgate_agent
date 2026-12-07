// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_crypto12 from "node:crypto";
import * as import_node_fs10 from "node:fs";
import * as import_promises8 from "node:fs/promises";
import * as import_node_path17 from "node:path";
var FRONTEND_MANIFEST_ASAR_PATH = "build/frontend-manifest.json";
var FRONTEND_INTEGRITY_CACHE_FILE = "frontend-integrity-check.json";
function readCache2(file) {
  try {
    const c = JSON.parse(import_node_fs10.default.readFileSync(file, "utf8"));
    if (c && c.v === 1) return c;
  } catch {
  }
  return { v: 1, entry: null };
}
function writeCache2(file, entry, log) {
  try {
    import_node_fs10.default.mkdirSync(import_node_path17.default.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    import_node_fs10.default.writeFileSync(tmp, JSON.stringify({ v: 1, entry }));
    import_node_fs10.default.renameSync(tmp, file);
  } catch (err) {
    log?.(`frontend-integrity: cannot write cache: ${err.message}`);
  }
}
async function mapLimit2(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}
async function checkFrontendIntegrity(opts) {
  const t0 = (opts.now ?? Date.now)();
  const base = { ok: true, filesChecked: 0, elapsedMs: 0, fullHash: false };
  const finish = (r) => {
    r.elapsedMs = (opts.now ?? Date.now)() - t0;
    opts.log?.(`frontend-integrity: ${r.ok ? "ok" : `FAIL ${r.problemCode} ${r.problemFile ?? ""}`} (${r.fullHash ? "full" : "cached"}, ${r.elapsedMs} ms, ${r.filesChecked} files)`);
    return r;
  };
  if (!opts.packaged) return finish(base);
  const manifestPath = opts.manifestPath ?? import_node_path17.default.join(opts.resourcesPath, "app.asar", ...FRONTEND_MANIFEST_ASAR_PATH.split("/"));
  let text;
  try {
    text = import_node_fs10.default.readFileSync(manifestPath, "utf8");
  } catch {
    opts.log?.(`frontend-integrity: manifest not found \u2013 check skipped`);
    return finish(base);
  }
  let manifest;
  try {
    const m = JSON.parse(text);
    if (!m || m.schema !== 1 || !Array.isArray(m.files)) throw new Error("invalid schema");
    manifest = m;
  } catch {
    opts.log?.(`frontend-integrity: manifest invalid \u2013 check skipped`);
    return finish(base);
  }
  const frontendDir = import_node_path17.default.join(opts.resourcesPath, "frontend");
  const manifestDigest = import_node_crypto12.default.createHash("sha256").update(text).digest("hex");
  const stats = await mapLimit2(manifest.files, 32, async ([rel, size]) => {
    try {
      const st = await import_promises8.default.stat(import_node_path17.default.join(frontendDir, ...rel.split("/")));
      if (!st.isFile() || st.size !== size) return { ok: false, rel, code: "size_mismatch" };
      return { ok: true, mtime: Math.round(st.mtimeMs), size: st.size };
    } catch {
      return { ok: false, rel, code: "file_missing" };
    }
  });
  for (const s of stats) {
    if (!s.ok) return finish({ ...base, ok: false, problemCode: s.code, problemFile: s.rel, filesChecked: 0, fullHash: false });
  }
  const fpHash = import_node_crypto12.default.createHash("sha256");
  manifest.files.forEach(([rel, size], i) => {
    const st = stats[i];
    fpHash.update(`${rel}\0${size}\0${st.mtime}
`);
  });
  const fingerprint = fpHash.digest("hex");
  const cache = readCache2(opts.cacheFile ?? "");
  const prior = cache.entry;
  if (prior && prior.manifestDigest === manifestDigest && prior.frontendPath === import_node_path17.default.resolve(frontendDir) && prior.fingerprint === fingerprint) {
    return finish({ ...base, ok: true, filesChecked: manifest.files.length, elapsedMs: 0, fullHash: false });
  }
  if (opts.skipFullHashPass) {
    return finish({ ...base, ok: true, filesChecked: manifest.files.length, fullHash: false, fullHashPending: true });
  }
  let hashProblem = null;
  await mapLimit2(manifest.files, 4, async ([rel, , sha2563]) => {
    if (hashProblem) return;
    try {
      const actual = await new Promise((resolve4, reject) => {
        const hash = import_node_crypto12.default.createHash("sha256");
        import_node_fs10.default.createReadStream(import_node_path17.default.join(frontendDir, ...rel.split("/")), { highWaterMark: 1 << 20 }).on("data", (c) => hash.update(c)).on("end", () => resolve4(hash.digest("hex"))).on("error", reject);
      });
      if (actual !== sha2563 && !hashProblem) {
        hashProblem = { ...base, ok: false, problemCode: "hash_mismatch", problemFile: rel, filesChecked: manifest.files.length, fullHash: true };
      }
    } catch {
      if (!hashProblem) hashProblem = { ...base, ok: false, problemCode: "file_missing", problemFile: rel, filesChecked: manifest.files.length, fullHash: true };
    }
  });
  if (hashProblem) return finish(hashProblem);
  if (opts.cacheFile) {
    writeCache2(opts.cacheFile, { manifestDigest, frontendPath: import_node_path17.default.resolve(frontendDir), fingerprint, checkedAt: Date.now() }, opts.log);
  }
  return finish({ ...base, ok: true, filesChecked: manifest.files.length, fullHash: true });
}

export { FRONTEND_INTEGRITY_CACHE_FILE, FRONTEND_MANIFEST_ASAR_PATH, checkFrontendIntegrity, mapLimit2, readCache2, writeCache2 };
