#!/usr/bin/env node
// Release tool for the in-app update feed (apps/desktop/src/updater.ts). It signs and verifies
// with the app's OWN code (apps/desktop/src/workbench/update-sources.ts is bundled on the fly), so
// the payload the release signs is byte-for-byte the payload the app verifies.
//
//   node tools/update-feed/feed.mjs keygen --private-key <path outside the repo>
//       Generates an Ed25519 key pair. Writes the private key (PKCS#8 PEM, mode 0600) and prints the
//       public SPKI, its key id and the FLUXGATE_UPDATE_PUBLIC_KEYS_JSON value for the build.
//   node tools/update-feed/feed.mjs sign --private-key <pem> --base-url https://fluxgate.tech/download/
//       --version 0.6.3-r4 [--notes "..."] --asset win32-x64=<installer.exe>[:<installer.exe.blockmap>]
//       [--asset darwin-arm64=<zip>] --out latest.json
//       Hashes the files and writes the signed feed. Asset URLs are <base-url><file name>, so upload
//       the files under exactly those names next to latest.json.
//   node tools/update-feed/feed.mjs verify --feed <latest.json | https URL> --sources-json '<json>'
//       --public-keys-json '<json>' [--current 0.6.3] [--files <dir>]
//       Runs the app's parser and signature check and prints what an installed <current> would show.
//       With --files, also checks sha256 and size of every asset file in <dir>.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const repo = path.resolve(import.meta.dirname, "..", "..");
const argv = process.argv.slice(2);
const cmd = argv[0];
function opt(name) { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; }
function opts(name) { const out = []; argv.forEach((a, i) => { if (a === `--${name}`) out.push(argv[i + 1]); }); return out; }
function die(msg) { console.error(`update-feed: ${msg}`); process.exit(1); }

export async function loadUpdateSources() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-update-feed-"));
  const out = path.join(dir, "update-sources.mjs");
  await build({ entryPoints: [path.join(repo, "apps/desktop/src/workbench/update-sources.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
  try { return await import(pathToFileURL(out).href); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function sha256(file) { return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"); }
function fileEntry(baseUrl, file) {
  const name = path.basename(file);
  if (!/^[A-Za-z0-9._-]+$/.test(name)) die(`file name must be URL-safe (letters, digits, . _ -): ${name}`);
  return { url: baseUrl + name, sha256: sha256(file), size: fs.statSync(file).size };
}

export async function signFeed({ privateKeyPem, baseUrl, version, notes, assets }) {
  const us = await loadUpdateSources();
  const sources = [{ id: "release", baseUrl, feedUrl: `${baseUrl}latest.json` }];
  const parsed = us.parseUpdateSources({ sources });
  if (parsed.problems.length || parsed.sources.length !== 1) throw new Error(`bad --base-url: ${parsed.problems.join("; ")}`);
  const platforms = {};
  for (const [key, a] of Object.entries(assets)) {
    platforms[key] = { ...fileEntry(baseUrl, a.file), ...(a.blockmap ? { blockmap: fileEntry(baseUrl, a.blockmap) } : {}) };
  }
  const raw = { version, ...(notes ? { notes } : {}), platforms };
  const feed = us.feedFromObject(raw, parsed.sources);
  if (!feed) throw new Error("the app would reject this feed (version format, URLs or file sizes)");
  const payload = us.feedSignaturePayload(feed, parsed.sources);
  const key = crypto.createPrivateKey(privateKeyPem);
  if (key.asymmetricKeyType !== "ed25519") throw new Error("private key is not Ed25519");
  const spki = crypto.createPublicKey(key).export({ format: "der", type: "spki" });
  const sig = crypto.sign(null, Buffer.from(payload, "utf8"), key).toString("base64");
  return { ...raw, signatures: [{ alg: "ed25519", keyId: us.updateKeyId(spki), sig }] };
}

export async function verifyFeed({ text, sourcesJson, publicKeysJson, current, filesDir }) {
  const us = await loadUpdateSources();
  const { sources, problems } = us.parseUpdateSources(JSON.parse(sourcesJson));
  if (problems.length) throw new Error(`FLUXGATE_UPDATE_SOURCES_JSON: ${problems.join("; ")}`);
  const keys = us.parseUpdatePublicKeys(JSON.parse(publicKeysJson));
  if (!keys.length) throw new Error("FLUXGATE_UPDATE_PUBLIC_KEYS_JSON has no usable Ed25519 key");
  const r = us.parseSignedFeed(text, sources, keys);
  if (!r.ok) throw new Error(`the app refuses this feed: ${r.outcome}`);
  const report = { version: r.feed.version, keyId: r.keyId, platforms: Object.keys(r.feed.platforms) };
  if (current) report.current = { version: current, sees: us.compareFeedVersions(r.feed.version, current) > 0 ? "available" : "up-to-date" };
  if (filesDir) {
    for (const [k, a] of Object.entries(r.feed.platforms)) {
      for (const f of [a, a.blockmap].filter(Boolean)) {
        const file = path.join(filesDir, decodeURIComponent(new URL(f.url).pathname.split("/").pop()));
        if (!fs.existsSync(file)) throw new Error(`${k}: ${file} missing`);
        if (fs.statSync(file).size !== f.size || sha256(file) !== f.sha256) throw new Error(`${k}: ${path.basename(file)} does not match the feed`);
      }
    }
    report.files = "ok";
  }
  return report;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (cmd === "keygen") {
    const out = opt("private-key") ?? die("--private-key <path> is required");
    if (path.resolve(out).startsWith(repo + path.sep)) die("keep the private key outside the repository");
    if (fs.existsSync(out)) die(`${out} exists; refusing to overwrite a key`);
    const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
    fs.writeFileSync(out, privateKey.export({ format: "pem", type: "pkcs8" }), { mode: 0o600 });
    const der = publicKey.export({ format: "der", type: "spki" });
    const us = await loadUpdateSources();
    console.log(JSON.stringify({ privateKey: path.resolve(out), keyId: us.updateKeyId(der), FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: JSON.stringify({ keys: [{ spki: der.toString("base64") }] }) }, null, 2));
  } else if (cmd === "sign") {
    const baseUrl = opt("base-url") ?? die("--base-url is required");
    const version = opt("version") ?? die("--version is required");
    const out = opt("out") ?? die("--out is required");
    const assets = {};
    for (const spec of opts("asset")) {
      const m = /^([a-z0-9]+-[a-z0-9]+)=(.+)$/.exec(spec ?? "") ?? die(`bad --asset ${spec}`);
      const [file, blockmap] = m[2].split(/:(?![\\/])/);
      assets[m[1]] = { file, blockmap };
    }
    if (!Object.keys(assets).length) die("at least one --asset is required");
    const feed = await signFeed({ privateKeyPem: fs.readFileSync(opt("private-key") ?? die("--private-key is required")), baseUrl, version, notes: opt("notes"), assets });
    fs.writeFileSync(out, JSON.stringify(feed, null, 2) + "\n");
    console.log(`wrote ${out}: version ${feed.version}, ${Object.keys(feed.platforms).join(", ")}, key ${feed.signatures[0].keyId}`);
  } else if (cmd === "verify") {
    const src = opt("feed") ?? die("--feed is required");
    const text = /^https:\/\//.test(src) ? await (await fetch(src, { redirect: "manual" })).text() : fs.readFileSync(src, "utf8");
    const report = await verifyFeed({ text, sourcesJson: opt("sources-json") ?? die("--sources-json is required"), publicKeysJson: opt("public-keys-json") ?? die("--public-keys-json is required"), current: opt("current"), filesDir: opt("files") });
    console.log(JSON.stringify(report, null, 2));
  } else {
    die("usage: feed.mjs keygen|sign|verify (see the header of this file)");
  }
}
