// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_crypto4 from "node:crypto";
import * as import_node_fs2 from "node:fs";
import * as import_promises2 from "node:fs/promises";
import * as import_node_path4 from "node:path";
var UpdateSourceError = class extends Error {
  code;
  attempts;
  constructor(code, message, attempts = []) {
    super(message);
    this.code = code;
    this.attempts = attempts;
  }
};
var ID_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
var SHA_RE = /^[0-9a-f]{64}$/;
var MAX_ARTIFACT = 4 * 1024 ** 3;
function okUrl(raw, allowLoopbackHttp) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.username || u.password || u.hash) return null;
  if (u.protocol === "https:") return u;
  if (allowLoopbackHttp && u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "[::1]")) return u;
  return null;
}
function parseUpdateSources(raw, opts = {}) {
  const problems = [];
  const list = raw && typeof raw === "object" && Array.isArray(raw.sources) ? raw.sources : Array.isArray(raw) ? raw : null;
  if (!list) return { sources: [], problems: ["not a source list"] };
  const sources = [];
  const ids = /* @__PURE__ */ new Set();
  for (const [i, s] of list.entries()) {
    const o = s;
    if (!o || typeof o.id !== "string" || !ID_RE.test(o.id) || ids.has(o.id)) {
      problems.push(`#${i}: bad or duplicate id`);
      continue;
    }
    const base = typeof o.baseUrl === "string" ? okUrl(o.baseUrl, !!opts.allowLoopbackHttp) : null;
    const feed = typeof o.feedUrl === "string" ? okUrl(o.feedUrl, !!opts.allowLoopbackHttp) : null;
    if (!base || !base.href.endsWith("/") || base.search) {
      problems.push(`${o.id}: baseUrl must be https, end with '/', no query or credentials`);
      continue;
    }
    if (!feed || !feed.href.startsWith(base.href) || feed.search) {
      problems.push(`${o.id}: feedUrl must be https and under baseUrl`);
      continue;
    }
    ids.add(o.id);
    sources.push({ id: o.id, baseUrl: base.href, feedUrl: feed.href });
  }
  if (sources.length > 5) {
    problems.push("at most 5 sources");
    sources.length = 5;
  }
  return { sources, problems };
}
function resolveUpdateSources(o) {
  const { sources } = parseUpdateSources(o.compiled ?? []);
  if (sources.length || o.packaged || !o.envFeed) return sources;
  const feed = okUrl(o.envFeed, false);
  if (!feed) return [];
  const base = new URL("./", feed).href;
  return [{ id: "primary", feedUrl: feed.href, baseUrl: base }];
}
function relativeArtifactPath(url, sources) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.username || u.password || u.hash || u.search) return null;
  for (const s of sources) {
    if (u.href.startsWith(s.baseUrl)) {
      const rel = u.href.slice(s.baseUrl.length);
      if (!rel || rel.split("/").some((seg) => seg === ".." || seg === "." || seg === "" || /%2e%2e|%2f|%5c/i.test(seg))) return null;
      return { source: s, rel };
    }
  }
  return null;
}
function checkFile(f, sources) {
  const o = f;
  if (!o || typeof o.url !== "string" || typeof o.sha256 !== "string" || !SHA_RE.test(o.sha256)) return null;
  if (!Number.isInteger(o.size) || o.size <= 0 || o.size > MAX_ARTIFACT) return null;
  if (!relativeArtifactPath(o.url, sources)) return null;
  return { url: o.url, sha256: o.sha256, size: o.size };
}
function feedFromObject(raw, sources) {
  // The version must parse with the rules versions are ordered by (parseAppVersion). A string those
  // rules cannot parse (e.g. four parts, 0.6.3.1) would order as 0.0.0 and, once remembered as the
  // last verified version, would let any later feed pass the downgrade check.
  if (!raw || typeof raw.version !== "string" || !/^v?\d+\.\d+\.\d+([-.+][0-9A-Za-z.-]+)?$/.test(raw.version) || !parseAppVersion(raw.version).valid || !raw.platforms || typeof raw.platforms !== "object") return null;
  const platforms = {};
  for (const [key, a] of Object.entries(raw.platforms)) {
    const file = checkFile(a, sources);
    if (!file) return null;
    const asset = { ...file };
    if (typeof a.signed === "boolean") asset.signed = a.signed;
    if (typeof a.channel === "string") asset.channel = a.channel;
    if (a.blockmap !== void 0) {
      const bm = checkFile(a.blockmap, sources);
      if (!bm) return null;
      asset.blockmap = bm;
    }
    platforms[key] = asset;
  }
  return { version: raw.version.replace(/^v/, ""), notes: typeof raw.notes === "string" ? raw.notes : void 0, platforms };
}
function updateKeyId(spkiDer) {
  return `ed25519:${import_node_crypto4.default.createHash("sha256").update(spkiDer).digest("hex").slice(0, 16)}`;
}
function parseUpdatePublicKeys(raw) {
  const list = raw && typeof raw === "object" && Array.isArray(raw.keys) ? raw.keys : [];
  const out = [];
  for (const k of list.slice(0, 4)) {
    const spki = k?.spki;
    if (typeof spki !== "string" || !/^[A-Za-z0-9+/=]{40,200}$/.test(spki)) continue;
    try {
      const der = Buffer.from(spki, "base64");
      const key = import_node_crypto4.default.createPublicKey({ key: der, format: "der", type: "spki" });
      if (key.asymmetricKeyType !== "ed25519") continue;
      const id = updateKeyId(der);
      if (!out.some((o) => o.id === id)) out.push({ id, key });
    } catch {
    }
  }
  return out;
}
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().filter((k) => value[k] !== void 0).map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
function feedSignaturePayload(feed, sources) {
  const rel = (url) => relativeArtifactPath(url, sources)?.rel ?? null;
  const platforms = {};
  for (const [key, a] of Object.entries(feed.platforms)) {
    const p = rel(a.url);
    if (!p) return null;
    const entry = { path: p, sha256: a.sha256, size: a.size };
    if (a.signed !== void 0) entry.signed = a.signed;
    if (a.channel !== void 0) entry.channel = a.channel;
    if (a.blockmap) {
      const bp = rel(a.blockmap.url);
      if (!bp) return null;
      entry.blockmap = { path: bp, sha256: a.blockmap.sha256, size: a.blockmap.size };
    }
    platforms[key] = entry;
  }
  return canonicalJson({ v: 1, version: feed.version, notes: feed.notes ?? "", platforms });
}
function parseSignedFeed(text, sources, keys) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, outcome: "invalid" };
  }
  const sigs = raw && Array.isArray(raw.signatures) ? raw.signatures.slice(0, 8) : [];
  if (!sigs.length) return { ok: false, outcome: "unsigned" };
  const feed = feedFromObject(raw, sources);
  if (!feed) return { ok: false, outcome: "invalid" };
  const payload = feedSignaturePayload(feed, sources);
  if (!payload || !keys.length) return { ok: false, outcome: "bad_signature" };
  const bytes = Buffer.from(payload, "utf8");
  for (const s of sigs) {
    const o = s;
    if (!o || o.alg !== "ed25519" || typeof o.keyId !== "string" || typeof o.sig !== "string" || !/^[A-Za-z0-9+/=]{80,100}$/.test(o.sig)) continue;
    const key = keys.find((k) => k.id === o.keyId);
    if (!key) continue;
    const sig = Buffer.from(o.sig, "base64");
    if (sig.length !== 64) continue;
    try {
      if (import_node_crypto4.default.verify(null, bytes, key.key, sig)) return { ok: true, feed, keyId: key.id };
    } catch {
    }
  }
  return { ok: false, outcome: "bad_signature" };
}
// Release revisions: Windows releases are published as 0.6.3, 0.6.3-r1, 0.6.3-r2, ... A `-rN` suffix
// is a REVISION of that release, newer than the plain version and older than the next patch:
//   0.6.3 < 0.6.3-r1 < 0.6.3-r4 < 0.6.4
// (SemVer would read `-r4` as a pre-release and order it before 0.6.3, which would make every
// revision look older than the build it replaces.) Any other suffix (`-beta.1`, `-rc.2`) keeps the
// SemVer meaning: a pre-release, older than the plain version.
// One spelling per version: no leading zeros (0.06.3, -r01, -beta.01) and no build metadata (+…).
// Two strings that order as equal but differ would slip past the mirror consistency check, which
// compares feeds of the same version string. Anything else is invalid (and a feed with it refused).
function parseAppVersion(v) {
  const s = String(v ?? "").trim().replace(/^v/, "");
  const m = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(s);
  const ids = (m?.[4] ?? "").split(".");
  if (!m || ids.some((id) => /^0\d+$/.test(id)) || /^r0/i.test(m[4] ?? "")) return { n: [0, 0, 0], rev: 0, pre: s || "invalid", valid: false };
  const suffix = m[4] ?? "";
  const r = /^r([1-9]\d*)$/i.exec(suffix);
  return { n: [Number(m[1]), Number(m[2]), Number(m[3])], rev: r ? Number(r[1]) : 0, pre: r ? "" : suffix, valid: true };
}
function comparePre(a, b) {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const x = a.split("."), y = b.split(".");
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] === void 0) return -1;
    if (y[i] === void 0) return 1;
    const nx = /^\d+$/.test(x[i]), ny = /^\d+$/.test(y[i]);
    if (nx && ny && Number(x[i]) !== Number(y[i])) return Number(x[i]) - Number(y[i]);
    if (nx !== ny) return nx ? -1 : 1;
    if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  }
  return 0;
}
function compareFeedVersions(a, b) {
  const x = parseAppVersion(a), y = parseAppVersion(b);
  for (let i = 0; i < 3; i++) if (x.n[i] !== y.n[i]) return x.n[i] - y.n[i];
  if (x.pre !== y.pre) return comparePre(x.pre, y.pre);
  return x.rev - y.rev;
}
// Network failure detail: undici reports "fetch failed" and keeps the reason (ENOTFOUND,
// ECONNREFUSED, certificate errors, ...) in `cause`; keep that code so the UI can say what happened.
function networkDetail(e) {
  if (e?.name === "TimeoutError") return "timeout";
  const code = e?.cause?.code || e?.code;
  const msg = String(e?.message ?? e);
  return (code ? `${code}: ${msg}` : msg).slice(0, 120);
}
async function getText(fetchImpl, url, timeoutMs) {
  try {
    const res = await fetchImpl(url, { redirect: "manual", signal: AbortSignal.timeout(timeoutMs) });
    if (res.status >= 300 && res.status < 400) return { ok: false, outcome: "redirect", detail: `HTTP ${res.status}` };
    if (res.status !== 200) return { ok: false, outcome: "http", detail: `HTTP ${res.status}` };
    return { ok: true, text: await res.text() };
  } catch (e) {
    return { ok: false, outcome: "network", detail: networkDetail(e) };
  }
}
function feedsConflict(a, b) {
  if (a.version !== b.version) return null;
  for (const [key, x] of Object.entries(a.platforms)) {
    const y = b.platforms[key];
    if (y && (y.sha256 !== x.sha256 || y.size !== x.size)) return key;
  }
  return null;
}
async function fetchFeedWithFailover(o) {
  const fetchImpl = o.fetchImpl ?? fetch;
  const timeoutMs = o.timeoutMs ?? 15e3;
  const log = o.log ?? (() => {
  });
  if (!o.sources.length) throw new UpdateSourceError("no_sources", "no approved update source");
  const keys = Array.isArray(o.publicKeys) ? o.publicKeys : [];
  if (!keys.length) throw new UpdateSourceError("no_keys", "no trusted feed signing key");
  const attempts = [];
  for (const [i, source] of o.sources.entries()) {
    const r = await getText(fetchImpl, source.feedUrl, timeoutMs);
    if (!r.ok) {
      attempts.push({ source: source.id, url: source.feedUrl, outcome: r.outcome, detail: r.detail });
      continue;
    }
    const signed = parseSignedFeed(r.text, o.sources, keys);
    if (!signed.ok) {
      attempts.push({ source: source.id, url: source.feedUrl, outcome: signed.outcome });
      continue;
    }
    const feed = signed.feed;
    if (o.lastKnown && compareFeedVersions(feed.version, o.lastKnown.version) < 0) {
      attempts.push({ source: source.id, url: source.feedUrl, outcome: "downgrade", detail: `${feed.version} < ${o.lastKnown.version}` });
      continue;
    }
    if (i > 0) {
      const vsPrimary = o.lastKnown ? feedsConflict(o.lastKnown, feed) : null;
      if (vsPrimary) {
        attempts.push({ source: source.id, url: source.feedUrl, outcome: "mismatch", detail: `differs from the primary for ${vsPrimary}` });
        continue;
      }
      const others = await Promise.all(o.sources.slice(i + 1).map(async (s) => {
        const t = await getText(fetchImpl, s.feedUrl, Math.min(timeoutMs, 5e3));
        if (!t.ok) return null;
        const v = parseSignedFeed(t.text, o.sources, keys);
        return v.ok ? v.feed : null;
      }));
      const clash = others.map((f) => f ? feedsConflict(feed, f) : null).find(Boolean);
      if (clash) {
        attempts.push({ source: source.id, url: source.feedUrl, outcome: "mismatch", detail: `mirrors disagree for ${clash}` });
        throw new UpdateSourceError("mirror_mismatch", "update mirrors disagree about the same version", attempts);
      }
    }
    attempts.push({ source: source.id, url: source.feedUrl, outcome: "ok" });
    if (i > 0) log(`update: primary unavailable, feed from approved mirror ${source.id}`);
    return { feed, source, fromPrimary: i === 0, attempts };
  }
  throw new UpdateSourceError("all_sources_failed", "no approved update source answered", attempts);
}
function sha256OfFile(file) {
  return new Promise((resolve4, reject) => {
    const h = import_node_crypto4.default.createHash("sha256");
    import_node_fs2.default.createReadStream(file).on("data", (c) => h.update(c)).on("end", () => resolve4(h.digest("hex"))).on("error", reject);
  });
}
async function fileMatches(file, f) {
  try {
    const st = await import_promises2.default.stat(file);
    return st.isFile() && st.size === f.size && await sha256OfFile(file) === f.sha256;
  } catch {
    return false;
  }
}
var PARTIAL_SUFFIX = ".partial";
async function downloadVerified(o) {
  const fetchImpl = o.fetchImpl ?? fetch;
  const log = o.log ?? (() => {
  });
  const rel = relativeArtifactPath(o.file.url, o.sources);
  if (!rel) throw new UpdateSourceError("all_sources_failed", "artifact is not on an approved source");
  if (!/^[A-Za-z0-9._-]{1,200}$/.test(o.fileName) || o.fileName.endsWith(PARTIAL_SUFFIX)) throw new UpdateSourceError("not_runnable", "unsafe file name");
  await import_promises2.default.mkdir(o.dir, { recursive: true });
  const final = import_node_path4.default.join(o.dir, o.fileName);
  const part = final + PARTIAL_SUFFIX;
  const attempts = [];
  if (await fileMatches(final, o.file)) return { file: final, source: "cache", attempts, resumed: false, cached: true };
  await import_promises2.default.rm(final, { force: true });
  const first = o.preferred ?? rel.source.id;
  const order = [...o.sources].sort((a, b) => a.id === first ? -1 : b.id === first ? 1 : 0);
  const partSize = async () => {
    try {
      return (await import_promises2.default.stat(part)).size;
    } catch {
      return 0;
    }
  };
  const contributors = /* @__PURE__ */ new Set();
  let resumed = false;
  const fetchInto = async (url, have) => {
    const ac = new AbortController();
    let idle = null;
    const arm = () => {
      if (idle) clearTimeout(idle);
      idle = setTimeout(() => ac.abort(new Error("idle timeout")), o.idleTimeoutMs ?? 3e4);
    };
    const fail = (outcome, detail) => ({ ok: false, outcome, detail: detail.slice(0, 120) });
    try {
      arm();
      const res = await fetchImpl(url, { headers: have > 0 ? { Range: `bytes=${have}-` } : {}, redirect: "error", signal: ac.signal });
      let append = false;
      if (have > 0 && res.status === 206) {
        const m = /^bytes (\d+)-(\d+)\/(\d+|\*)$/.exec(res.headers.get("content-range") ?? "");
        if (!m || Number(m[1]) !== have || m[3] !== "*" && Number(m[3]) !== o.file.size) return fail("http", "bad Content-Range");
        append = true;
      } else if (res.status === 416) {
        await import_promises2.default.rm(part, { force: true });
        return fail("http", "HTTP 416");
      } else if (res.status !== 200) {
        return fail("http", `HTTP ${res.status}`);
      }
      if (!res.body) return fail("http", "empty body");
      const fh = await import_promises2.default.open(part, append ? "a" : "w");
      let received = append ? have : 0;
      try {
        for await (const chunk of res.body) {
          arm();
          received += chunk.byteLength;
          if (received > o.file.size) {
            await fh.close().catch(() => {
            });
            await import_promises2.default.rm(part, { force: true });
            return fail("size_mismatch", "more bytes than the feed says");
          }
          await fh.write(chunk);
          o.onProgress?.(received, o.file.size);
        }
      } finally {
        await fh.close().catch(() => {
        });
      }
      if (received < o.file.size) return fail("network", `connection ended at ${received}/${o.file.size}`);
      if (append) resumed = true;
      return { ok: true, restarted: !append };
    } catch (e) {
      return fail("network", String(e?.name === "AbortError" ? "aborted / idle timeout" : e?.message ?? e));
    } finally {
      if (idle) clearTimeout(idle);
    }
  };
  for (const source of order) {
    const url = source.baseUrl + rel.rel;
    let freshRetryUsed = false;
    for (let attempt = 1; attempt <= (o.attemptsPerSource ?? 3); attempt++) {
      let have = await partSize();
      if (have > o.file.size) {
        await import_promises2.default.rm(part, { force: true });
        contributors.clear();
        have = 0;
      }
      if (have < o.file.size) {
        const r = await fetchInto(url, have);
        if (!r.ok) {
          attempts.push({ source: source.id, url, outcome: r.outcome, detail: r.detail });
          if (r.outcome === "size_mismatch") {
            contributors.clear();
            break;
          }
          if (r.outcome === "http" && attempt >= 2) break;
          if (o.retryDelayMs !== 0) await new Promise((res) => setTimeout(res, o.retryDelayMs ?? 1e3));
          continue;
        }
        if (r.restarted) contributors.clear();
        contributors.add(source.id);
      }
      if (await fileMatches(part, o.file)) {
        await import_promises2.default.rename(part, final);
        attempts.push({ source: source.id, url, outcome: "ok" });
        if (source.id !== order[0].id) log(`update: downloaded from approved mirror ${source.id}`);
        return { file: final, source: source.id, attempts, resumed, cached: false };
      }
      const mixed = contributors.size === 0 || [...contributors].some((id) => id !== source.id);
      await import_promises2.default.rm(part, { force: true });
      contributors.clear();
      attempts.push({ source: source.id, url, outcome: "hash_mismatch", detail: mixed ? "partial file from another source; retrying from 0" : void 0 });
      if (mixed && !freshRetryUsed) {
        freshRetryUsed = true;
        attempt--;
        continue;
      }
      log(`update: ${source.id} served bytes that do not match the feed hash; dropping it`);
      break;
    }
  }
  throw new UpdateSourceError("all_sources_failed", "the update could not be downloaded from any approved source", attempts);
}
async function assertRunnable(file, expected) {
  if (file.endsWith(PARTIAL_SUFFIX)) throw new UpdateSourceError("not_runnable", "refusing to run a partial download");
  if (!await fileMatches(file, expected)) throw new UpdateSourceError("not_runnable", "installer does not match the feed hash");
}
async function cleanStalePartials(dir, maxAgeMs = 7 * 24 * 3600 * 1e3, now = Date.now()) {
  let n = 0;
  for (const name of await import_promises2.default.readdir(dir).catch(() => [])) {
    if (!name.endsWith(PARTIAL_SUFFIX)) continue;
    const f = import_node_path4.default.join(dir, name);
    try {
      if (now - (await import_promises2.default.stat(f)).mtimeMs > maxAgeMs) {
        await import_promises2.default.rm(f, { force: true });
        n++;
      }
    } catch {
    }
  }
  return n;
}

export { ID_RE, MAX_ARTIFACT, PARTIAL_SUFFIX, SHA_RE, UpdateSourceError, assertRunnable, canonicalJson, checkFile, cleanStalePartials, compareFeedVersions, downloadVerified, feedFromObject, parseAppVersion, feedSignaturePayload, feedsConflict, fetchFeedWithFailover, fileMatches, getText, okUrl, parseSignedFeed, parseUpdatePublicKeys, parseUpdateSources, relativeArtifactPath, resolveUpdateSources, sha256OfFile, updateKeyId };
