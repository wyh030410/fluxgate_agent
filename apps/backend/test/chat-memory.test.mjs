// Chats without a folder share one memory folder; what each chat had remembered on its own is moved into it.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-chat-memory-"));
let merge;
test.before(async () => {
  const outfile = path.join(dir, "chat-memory.mjs");
  await build({ entryPoints: ["src/workbench/projects/chat-memory.ts"], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error" });
  merge = (await import(pathToFileURL(outfile).href)).mergeChatMemory;
});
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

let n = 0;
const folder = (files) => {
  const d = path.join(dir, `d${n++}`);
  fs.mkdirSync(d);
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(d, name), text);
  return d;
};
const read = (d) => Object.fromEntries(fs.readdirSync(d).sort().map((f) => [f, fs.readFileSync(path.join(d, f), "utf8")]));

test("two chats: every memory is in the one index and every link opens its own file", () => {
  const shared = folder({ "MEMORY.md": "" });
  merge(shared, folder({ "MEMORY.md": "- [User](user.md) — name\n", "user.md": "first" }));
  merge(shared, folder({ "MEMORY.md": "- [User](user.md) — job\n- [Tea](tea.md) — likes tea", "user.md": "second", "tea.md": "tea" }));
  assert.deepEqual(read(shared), {
    "MEMORY.md": "- [User](user.md) — name\n- [User](user-2.md) — job\n- [Tea](tea.md) — likes tea\n",
    "tea.md": "tea",
    "user-2.md": "second",
    "user.md": "first"
  });
});

test("moving the same chat again changes nothing, and the source is left alone", () => {
  const shared = folder({ "MEMORY.md": "- [Mine](mine.md)", "user.md": "kept" });
  const chat = folder({ "MEMORY.md": "- [User](user.md)\n", "user.md": "other" });
  const before = read(chat);
  merge(shared, chat);
  const once = read(shared);
  merge(shared, chat);
  assert.deepEqual(read(shared), once);
  assert.equal(once["MEMORY.md"], "- [Mine](mine.md)\n- [User](user-2.md)\n");
  assert.equal(once["user.md"], "kept");
  assert.deepEqual(read(chat), before);
});

test("a file that cannot be stored does not hold back the others, and is reported", () => {
  const shared = folder({});
  const chat = folder({ "MEMORY.md": "- [B](b.md)\n", "a.md": "a", "b.md": "b" });
  const real = fs.writeFileSync;
  fs.writeFileSync = (file, ...rest) => {
    if (path.basename(String(file)) === "a.md") throw Object.assign(new Error("busy"), { code: "EBUSY" });
    return real(file, ...rest);
  };
  let result;
  try { result = merge(shared, chat); } finally { fs.writeFileSync = real; }
  assert.deepEqual(result.stored, ["b.md", "MEMORY.md"]);
  assert.equal(result.error.code, "EBUSY");
  assert.deepEqual(read(shared), { "MEMORY.md": "- [B](b.md)\n", "b.md": "b" });
});

test("only plain Markdown files are taken", () => {
  const shared = folder({});
  merge(shared, folder({ "MEMORY.md": "", "a.md": "a", "run.ps1": "x", ".hidden.md": "x", "big.md": "x".repeat(1024 * 1024 + 1) }));
  assert.deepEqual(Object.keys(read(shared)), ["a.md"]);
});
