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

test("a text put aside comes back once, also when its file is gone", async () => {
  const disk = { text: "one\ntwo\nthree\n", n: 1, broken: false }, kept = new Map();
  const drafts = { get: (k) => kept.get(k), set: (k, v) => void kept.set(k, v), delete: (k) => void kept.delete(k) };
  const read = async () => { if (disk.text === null) throw Object.assign(new Error("gone"), { status: 404, hint: "not_found" }); return { path: "a.md", content: disk.text, sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1, readOnly: false }; };
  const write = async (path, content, expected) => {
    if (disk.broken) throw new Error("disk full");
    if (expected !== (disk.text === null ? null : `h${disk.n}`)) throw Object.assign(new Error("changed"), { status: 409, hint: "conflict" });
    Object.assign(disk, { text: content, n: disk.n + 1 });
    return { sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1 };
  };
  const open = async () => { const doc = lib.fn_xs({ read, write }, { merge: lib.mergeText, debounceMs: 60_000, scope: "s", drafts }); await doc.open("a.md"); return doc; };
  let doc = await open();
  disk.broken = true;
  doc.edit("one\ntwo\nthree\nMINE\n");
  assert.equal(await doc.flush(), false);
  assert.ok(doc.stashDraft());
  Object.assign(disk, { broken: false, text: "ONE\ntwo\nthree\n", n: 5 });
  doc = await open();
  assert.equal(await doc.flush(), true);
  assert.equal(disk.text, "ONE\ntwo\nthree\nMINE\n");
  doc.edit("ONE\ntwo\nthree\n");
  await doc.flush();
  doc = await open();
  assert.deepEqual([doc.state.content, doc.state.state, kept.size], ["ONE\ntwo\nthree\n", "clean", 0], "a line the user took out stays out");
  disk.text = null;
  doc.edit("still mine\n");
  assert.equal(await doc.flush(), false);
  assert.equal(doc.state.state, "deleted");
  assert.ok(doc.stashDraft());
  doc = await open();
  assert.deepEqual([doc.state.content, doc.state.state, doc.state.readOnly, doc.state.error], ["still mine\n", "deleted", false, null]);
  assert.equal(await doc.resolveConflict("recreate"), true);
  assert.equal(disk.text, "still mine\n");
});

test("a table cell that is being typed in is part of the text before a change on disk comes in", async () => {
  for (const way of ["save", "look"]) {
    const disk = { text: "one\n\n| a |\n| b |\n\nend\n", n: 1 };
    const read = async () => ({ path: "a.md", content: disk.text, sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1, readOnly: false });
    const write = async (path, content, expected) => { if (expected !== `h${disk.n}`) throw Object.assign(new Error("changed"), { status: 409, hint: "conflict" }); Object.assign(disk, { text: content, n: disk.n + 1 }); return { sha256: `h${disk.n}`, mtimeMs: disk.n, size: 1 }; };
    let cell = false;
    const doc = lib.fn_xs({ read, write }, { merge: lib.mergeText, debounceMs: 60_000, settle: () => { if (cell) cell = false, doc.edit(doc.state.content.replace("| a |", "| a, typed |")); } });
    doc.setAutoSave(true);
    await doc.open("a.md");
    if (way === "save") doc.edit(disk.text.replace("one", "one!"));
    cell = true;
    Object.assign(disk, { text: disk.text.replace("end", "END"), n: 2 });
    await (way === "save" ? doc.save() : doc.checkExternalChange({ force: true }));
    assert.equal(await doc.flush(), true);
    assert.equal(disk.text, `one${way === "save" ? "!" : ""}\n\n| a, typed |\n| b |\n\nEND\n`, way);
    doc.dispose();
  }
});
