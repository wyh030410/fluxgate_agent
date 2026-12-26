// The document panel and the Files panel: small changes, merging, line ends (modules of the interface).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const src = path.resolve("../frontend/src");
let dir, lib;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/document-text-"));
  const { build } = await import("esbuild");
  await build({
    stdin: { contents: 'export * from "@/panels/document/lib/textChange.js"; export { fn_vs } from "@/shared/lib/sessionFiles.js"; export { fn_xs } from "@/panels/files/lib/fileEditorState.js";', resolveDir: src },
    alias: { "@": src }, bundle: true, format: "esm", outfile: path.join(dir, "lib.mjs"), logLevel: "error"
  });
  lib = await import(pathToFileURL(path.join(dir, "lib.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("the smallest change, never through one character", () => {
  assert.equal(lib.minimalChange("same", "same"), null);
  for (const [a, b] of [["", "x"], ["x", ""], ["aaa", "aa"], ["one two", "one 2 two"], ["a\u{1F600}b", "a\u{1F601}b"], ["\u{1F600}", "\u{1F640}\u{1F600}"], ["a\u{1F600}", "a\u{1FA00}"]]) {
    const { from, to, insert } = lib.minimalChange(a, b);
    assert.equal(a.slice(0, from) + insert + a.slice(to), b);
    assert.ok(![a.slice(0, from), a.slice(to), insert].some((part) => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(part)), JSON.stringify([a, b]));
  }
});

test("two changes in different places become one text, in the same place nothing is guessed", () => {
  const base = "a\nb\nc\nd\ne";
  assert.equal(lib.mergeText(base, "A\nb\nc\nd\ne", "a\nb\nc\nd\nE\nF"), "A\nb\nc\nd\nE\nF");
  assert.equal(lib.mergeText(base, "a\nb\nc\nd\ne\nmine", "a\nc\nd\ne"), "a\nc\nd\ne\nmine");
  assert.equal(lib.mergeText(base, base, "x"), "x");
  assert.equal(lib.mergeText(base, "x", base), "x");
  for (const [mine, theirs] of [["a\nX\nc\nd\ne", "a\nY\nc\nd\ne"], ["a\nX\nc\nd\ne", "a\nb\nY\nd\ne"], [`${base}\nmine`, `${base}\ntheirs`]]) assert.equal(lib.mergeText(base, mine, theirs), null);
});

test("a file keeps its line ends and its first mark, and a change on disk is merged before saving", async () => {
  const disk = { content: "one\r\ntwo\r\nthree\r\n", bom: true, n: 1 }, sent = [];
  const answer = (status, body) => ({ ok: status === 200, status, json: async () => body });
  const client = lib.fn_vs({
    sessionId: "s",
    fetcher: async (url, { method, body } = {}) => {
      if (method !== "PUT") return answer(200, { ok: true, data: { path: "a.md", content: disk.content, bom: disk.bom, sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1, readOnly: false } });
      const write = JSON.parse(body);
      sent.push(write);
      if (write.expectedSha256 !== `h${disk.n}`) return answer(409, { ok: false, error: { hint: "conflict", message: "changed" } });
      Object.assign(disk, { content: write.content, bom: write.bom === true, n: disk.n + 1 });
      return answer(200, { ok: true, data: { sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1 } });
    }
  });
  const doc = lib.fn_xs(client, { merge: lib.mergeText, debounceMs: 60_000 });
  await doc.open("a.md");
  assert.equal(doc.state.content, "one\ntwo\nthree\n");
  doc.edit("one!\ntwo\nthree\n");
  assert.equal(await doc.flush(), true);
  assert.deepEqual([disk.content, disk.bom], ["one!\r\ntwo\r\nthree\r\n", true]);
  Object.assign(disk, { content: "one!\r\ntwo\r\nTHREE\r\n", n: 9 });
  doc.edit("1\ntwo\nthree\n");
  assert.equal(await doc.flush(), true);
  assert.deepEqual([disk.content, doc.state.state, sent.length], ["1\r\ntwo\r\nTHREE\r\n", "saved", 3]);
  Object.assign(disk, { content: "other\r\ntwo\r\nTHREE\r\n", n: 20 });
  doc.edit("mine\ntwo\nTHREE\n");
  assert.equal(await doc.flush(), false);
  assert.deepEqual([doc.state.state, disk.content], ["conflict", "other\r\ntwo\r\nTHREE\r\n"]);
  doc.dispose();
});
