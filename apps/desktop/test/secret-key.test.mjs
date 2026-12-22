// The key that protects stored secrets (src/secret-key.ts): never in clear on disk, never lost by one failed read.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fg-secret-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const out = path.join(dir, "secret-key.mjs");
await build({ entryPoints: [path.resolve(import.meta.dirname, "../src/secret-key.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { loadSecretKey } = await import(pathToFileURL(out).href);

const flip = (b) => Buffer.from(b.map((x) => x ^ 0x5a));
const storage = (over = {}) => ({ isEncryptionAvailable: () => true, encryptString: (s) => flip(Buffer.from(s)), decryptString: (b) => flip(b).toString(), ...over });
let n = 0;
const profile = () => { const d = path.join(dir, String(++n)); fs.mkdirSync(d); return d; };
const load = (d, safeStorage, lines = []) => loadSecretKey({ dir: d, safeStorage, log: (l) => lines.push(l) });
const inClear = (d, key) => fs.readdirSync(d).some((f) => fs.readFileSync(path.join(d, f), "latin1").includes(key));

test("made once, encrypted, the same on every start", () => {
  const d = profile(), lines = [];
  const key = load(d, storage(), lines);
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(load(d, storage(), lines), key);
  assert.equal(inClear(d, key), false);
  assert.equal(lines.join("\n").includes(key), false);
});

test("no safe storage, or it fails: no key and no file; an old plaintext file is removed", () => {
  for (const s of [storage({ isEncryptionAvailable: () => false }), storage({ encryptString: () => { throw new Error("no"); } })]) {
    const d = profile();
    fs.writeFileSync(path.join(d, "secret-fallback.txt"), "a".repeat(64));
    assert.equal(load(d, s), null);
    assert.deepEqual(fs.readdirSync(d), []);
  }
});

test("a file that cannot be read once is kept beside the new one", () => {
  const d = profile();
  load(d, storage());
  const before = fs.readFileSync(path.join(d, "secret.bin"));
  const key = load(d, storage({ decryptString: () => { throw new Error("busy"); } }));
  assert.equal(load(d, storage()), key, "the new one works from now on");
  const kept = fs.readdirSync(d).filter((f) => f.startsWith("secret.bin.unreadable-"));
  assert.equal(kept.length, 1);
  assert.deepEqual(fs.readFileSync(path.join(d, kept[0])), before);
});
