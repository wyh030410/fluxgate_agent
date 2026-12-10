#!/usr/bin/env node
// Release tool for the in-app update feed (apps/desktop/src/updater.ts). It signs and verifies
// with the app's OWN code (apps/desktop/src/workbench/update-sources.ts is bundled on the fly), so
// the payload the release signs is byte-for-byte the payload the app verifies. See docs/UPDATES.md.
//
//   node tools/update-feed/feed.mjs keygen --private-key <path outside the repo>
//       Generates an Ed25519 key pair. Writes the private key as passphrase-encrypted PKCS#8 PEM
//       (aes-256-cbc) and prints only public data: the key id and the FLUXGATE_UPDATE_PUBLIC_KEYS_JSON
//       value for the build. Move the encrypted file into the password manager right away and delete
//       it from disk (file modes do not protect it on Windows).
//   node tools/update-feed/feed.mjs sign --private-key <pem> --base-url https://fluxgate.tech/download/
//       --version 0.6.5 [--notes "..."] --asset win32-x64=<installer.exe>[:<installer.exe.blockmap>]
//       [--asset darwin-arm64=<zip>] --out latest.json
//       Hashes the files (sha256 + byte size) and writes the signed feed. Asset URLs are
//       <base-url><file name>, so upload the files under exactly those names next to latest.json.
//   node tools/update-feed/feed.mjs verify --feed <latest.json | https URL> [--current 0.6.4] [--files <dir>]
//       [--sources-json '<json>'] [--public-keys-json '<json>']
//       Runs the app's parser and signature check with the build's own values (defaults: the
//       FLUXGATE_UPDATE_SOURCES_JSON / FLUXGATE_UPDATE_PUBLIC_KEYS_JSON environment variables) and
//       prints what an installed <current> would show. A remote feed must answer 200 without a
//       redirect, like in the app. With --files, also checks sha256 and size of every asset in <dir>.
//
// Passphrases are typed on the terminal (not echoed) or read from FLUXGATE_UPDATE_KEY_PASSPHRASE;
// they are never command-line arguments (those end up in shell history and process lists).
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

// "Is this path inside the repository", compared in canonical form: absolute, symlinks of the
// existing part resolved, lower case on Windows (its file system ignores case).
function canonical(p) {
  let abs = path.resolve(p);
  const rest = [];
  while (!fs.existsSync(abs)) {
    const up = path.dirname(abs);
    if (up === abs) break;
    rest.unshift(path.basename(abs));
    abs = up;
  }
  let real = abs;
  try { real = fs.realpathSync.native(abs); } catch { /* keep the resolved path */ }
  const full = path.join(real, ...rest);
  return process.platform === "win32" ? full.toLowerCase() : full;
}
export function insideRepo(p, root = repo) {
  const r = canonical(root);
  const c = canonical(p);
  return c === r || c.startsWith(r.endsWith(path.sep) ? r : r + path.sep);
}

async function readPassphrase(prompt, { confirm = false } = {}) {
  const env = process.env.FLUXGATE_UPDATE_KEY_PASSPHRASE;
  if (env) return env;
  if (!process.stdin.isTTY) die("type the passphrase in a terminal, or set FLUXGATE_UPDATE_KEY_PASSPHRASE");
  const ask = (q) => new Promise((resolve) => {
    process.stderr.write(q);
    const stdin = process.stdin;
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stderr.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") { process.stderr.write("\n"); process.exit(130); }
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
  const first = await ask(prompt);
  if (confirm && first !== await ask("Repeat the passphrase: ")) die("passphrases do not match");
  return first;
}

function sha256(file) { return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"); }
function fileEntry(baseUrl, file) {
  const name = path.basename(file);
  if (!/^[A-Za-z0-9._-]+$/.test(name)) throw new Error(`file name must be URL-safe (letters, digits, . _ -): ${name}`);
  return { url: baseUrl + name, sha256: sha256(file), size: fs.statSync(file).size };
}

export async function signFeed({ privateKeyPem, passphrase, baseUrl, version, notes, assets }) {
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
  const key = crypto.createPrivateKey(passphrase ? { key: privateKeyPem, passphrase } : privateKeyPem);
  if (key.asymmetricKeyType !== "ed25519") throw new Error("private key is not Ed25519");
  const spki = crypto.createPublicKey(key).export({ format: "der", type: "spki" });
  const sig = crypto.sign(null, Buffer.from(payload, "utf8"), key).toString("base64");
  return { ...raw, signatures: [{ alg: "ed25519", keyId: us.updateKeyId(spki), sig }] };
}

/** Reads a remote feed the way the app does: https, no redirect, 200 only. */
export async function fetchFeedText(url, fetchImpl = fetch) {
  if (!/^https:\/\//.test(url)) throw new Error(`${url}: the app only reads https feeds`);
  const res = await fetchImpl(url, { redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error(`${url} answered with a redirect (HTTP ${res.status} -> ${res.headers.get("location") ?? "?"}); the app refuses redirects`);
  if (res.status !== 200) throw new Error(`${url} answered HTTP ${res.status}; the app treats this as no feed`);
  return await res.text();
}

export async function verifyFeed({ text, sourcesJson, publicKeysJson, current, filesDir }) {
  const us = await loadUpdateSources();
  if (!sourcesJson) throw new Error("no sources: pass --sources-json or set FLUXGATE_UPDATE_SOURCES_JSON");
  if (!publicKeysJson) throw new Error("no keys: pass --public-keys-json or set FLUXGATE_UPDATE_PUBLIC_KEYS_JSON");
  const { sources, problems } = us.parseUpdateSources(JSON.parse(sourcesJson));
  if (problems.length || !sources.length) throw new Error(`FLUXGATE_UPDATE_SOURCES_JSON: ${problems.join("; ") || "no source"}`);
  const keys = us.parseUpdatePublicKeys(JSON.parse(publicKeysJson));
  if (!keys.length) throw new Error("FLUXGATE_UPDATE_PUBLIC_KEYS_JSON has no usable Ed25519 key");
  const r = us.parseSignedFeed(text, sources, keys);
  if (!r.ok) throw new Error(`the app refuses this feed: ${r.outcome}`);
  const report = { version: r.feed.version, keyId: r.keyId, platforms: Object.fromEntries(Object.entries(r.feed.platforms).map(([k, a]) => [k, { url: a.url, sha256: a.sha256, size: a.size }])) };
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
  try {
    if (cmd === "keygen") {
      const out = opt("private-key") ?? die("--private-key <path> is required");
      if (insideRepo(out)) die("keep the private key outside the repository");
      if (fs.existsSync(out)) die(`${out} exists; refusing to overwrite a key`);
      const passphrase = await readPassphrase("Passphrase for the new private key: ", { confirm: true });
      if (passphrase.length < 12) die("use a passphrase of at least 12 characters");
      const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
      fs.writeFileSync(out, privateKey.export({ format: "pem", type: "pkcs8", cipher: "aes-256-cbc", passphrase }), { mode: 0o600, flag: "wx" });
      const der = publicKey.export({ format: "der", type: "spki" });
      const us = await loadUpdateSources();
      console.log(JSON.stringify({ privateKey: path.resolve(out), encrypted: "PKCS#8, aes-256-cbc", keyId: us.updateKeyId(der), FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: JSON.stringify({ keys: [{ spki: der.toString("base64") }] }) }, null, 2));
      console.error("Next: move the encrypted key file into the password manager now and delete it from this disk.");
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
      const pem = fs.readFileSync(opt("private-key") ?? die("--private-key is required"), "utf8");
      const passphrase = /ENCRYPTED PRIVATE KEY/.test(pem) ? await readPassphrase("Passphrase of the private key: ") : undefined;
      const feed = await signFeed({ privateKeyPem: pem, passphrase, baseUrl, version, notes: opt("notes"), assets });
      fs.writeFileSync(out, JSON.stringify(feed, null, 2) + "\n");
      console.log(`wrote ${out}: version ${feed.version}, ${Object.keys(feed.platforms).join(", ")}, key ${feed.signatures[0].keyId}`);
    } else if (cmd === "verify") {
      const src = opt("feed") ?? die("--feed is required");
      const text = /^[a-z]+:\/\//i.test(src) ? await fetchFeedText(src) : fs.readFileSync(src, "utf8");
      const report = await verifyFeed({
        text,
        sourcesJson: opt("sources-json") ?? process.env.FLUXGATE_UPDATE_SOURCES_JSON,
        publicKeysJson: opt("public-keys-json") ?? process.env.FLUXGATE_UPDATE_PUBLIC_KEYS_JSON,
        current: opt("current"),
        filesDir: opt("files")
      });
      console.log(JSON.stringify(report, null, 2));
    } else {
      die("usage: feed.mjs keygen|sign|verify (see the header of this file)");
    }
  } catch (err) {
    die(err?.message ?? String(err));
  }
}
