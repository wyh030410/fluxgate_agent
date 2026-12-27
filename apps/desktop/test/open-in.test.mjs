// The card of a finished Office file opens it in its own program (action "launch"): only the three formats without
// macros, only a file of the session's folder, only for the workbench page. Nothing is opened here: the shell is a fake.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { opensInProgram } from "../../frontend/src/workbench/lib/fileLinks.js";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.realpathSync.native(fs.mkdtempSync(path.resolve("test/.generated/open-in-")));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const out = path.join(dir, "open-in.mjs"), files = path.join(dir, "files.mjs");
// Windows lets only some accounts make file links, so one of them is only claimed: disguised.docx leads to b.exe.
fs.writeFileSync(files, `export * from "fs/promises";
import { realpath as real } from "fs/promises";
export const realpath = (file) => real(String(file).replace(/disguised\\.docx$/, "b.exe"));`);
await build({ entryPoints: [path.resolve("src/workbench/open-in.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error", external: ["electron"], alias: { "node:fs/promises": files } });
const { registerOpenIn } = await import(pathToFileURL(out).href);

const cwd = path.join(dir, "shop"), away = path.join(dir, "elsewhere");
fs.mkdirSync(path.join(cwd, "folder.docx"), { recursive: true });
fs.mkdirSync(away);
const REFUSED = ["a.docm", "a.xlsm", "a.pptm", "a.doc", "a.xls", "a.exe", "a.lnk", "a.html", "a.pdf", "a.docx.exe", "docx"];
for (const name of ["a.docx", "b.XLSX", "c.pptx", "b.exe", ...REFUSED]) fs.writeFileSync(path.join(cwd, name), "");
fs.writeFileSync(path.join(away, "secret.docx"), "");

function bridge({ kind = "local", roots = [cwd], answer = "", sender = () => true } = {}) {
  const calls = [];
  let handler;
  const dispose = registerOpenIn({
    ipcMain: { handle: (_, fn) => { handler = fn; }, removeHandler() {} },
    verifySender: async (event) => sender(event),
    getAccountId: async () => "account",
    resolveSession: async (sessionId, accountId) => sessionId === "s" ? { sessionId, accountId, kind, cwd, authorizedRoots: roots, branch: null } : null,
    shell: { openPath: async (file) => { calls.push(["openPath", file]); if (answer instanceof Error) throw answer; return answer; }, showItemInFolder: (file) => { calls.push(["reveal", file]); } },
    clipboard: { writeText() {} }
  });
  return { calls, dispose, launch: (file, more = {}) => handler({ page: "workbench" }, { action: "launch", sessionId: "s", path: file, ...more }), send: (request, event = { page: "workbench" }) => handler(event, request) };
}

test("Word, Excel and PowerPoint files are opened, by a full path as well as by their name", async () => {
  const b = bridge();
  for (const name of ["a.docx", "b.XLSX", "c.pptx"]) {
    assert.deepEqual(await b.launch(name), { ok: true });
    assert.deepEqual(await b.launch(path.join(cwd, name)), { ok: true });
    assert.deepEqual(b.calls.splice(0), [["openPath", path.join(cwd, name)], ["openPath", path.join(cwd, name)]]);
  }
});

test("no other kind of file and no folder is opened", async () => {
  const b = bridge();
  for (const name of [...REFUSED, "folder.docx", "."]) assert.deepEqual(await b.launch(name), { ok: false, error: "TYPE_NOT_ALLOWED" }, name);
  assert.equal((await b.send({ action: "launch", sessionId: "s" })).error, "TYPE_NOT_ALLOWED");
  assert.equal((await b.launch("a.docx:b.exe")).ok, false);
  assert.equal((await b.launch("gone.docx")).error, "PATH_UNAVAILABLE");
  assert.deepEqual(b.calls, []);
});

test("nothing outside the session's folder, and a link counts as the file behind it", async () => {
  const b = bridge();
  for (const file of [path.join(away, "secret.docx"), "../elsewhere/secret.docx", "\\\\server\\share\\a.docx"]) assert.equal((await b.launch(file)).ok, false, file);
  fs.symlinkSync(away, path.join(cwd, "linked"), "junction");
  assert.deepEqual(await b.launch("linked/secret.docx"), { ok: false, error: "FORBIDDEN" });
  assert.deepEqual(await b.launch("disguised.docx"), { ok: false, error: "TYPE_NOT_ALLOWED" });
  assert.deepEqual(b.calls, []);
});

test("a file in a folder that was added to the session is opened and shown, by its full path only", async () => {
  const added = path.join(dir, "added"), b = bridge({ roots: [cwd, added] });
  fs.mkdirSync(added);
  fs.writeFileSync(path.join(added, "sum.xlsx"), "");
  fs.symlinkSync(away, path.join(added, "out"), "junction");
  assert.deepEqual(await b.launch(path.join(added, "sum.xlsx")), { ok: true });
  assert.deepEqual(await b.send({ action: "reveal", sessionId: "s", path: path.join(added, "sum.xlsx") }), { ok: true });
  assert.deepEqual(b.calls.splice(0), [["openPath", path.join(added, "sum.xlsx")], ["reveal", path.join(added, "sum.xlsx")]]);
  for (const file of [path.join(away, "secret.docx"), path.join(added, "out", "secret.docx"), "../added/sum.xlsx"]) assert.deepEqual(await b.launch(file), { ok: false, error: "FORBIDDEN" }, file);
  assert.equal((await b.send({ action: "open", editor: "vscode", sessionId: "s", path: path.join(added, "sum.xlsx") })).error, "FORBIDDEN");
  assert.deepEqual(b.calls, []);
});

test("an unknown session, a session on another computer, a foreign page and extra fields are refused", async () => {
  const b = bridge({ sender: (event) => event.page === "workbench" });
  assert.equal((await b.launch("a.docx", { sessionId: "other" })).error, "SESSION_UNAVAILABLE");
  assert.equal((await b.launch("a.docx", { editor: "vscode" })).error, "INVALID_ARGUMENT");
  assert.equal((await b.send({ action: "launch", sessionId: "s", path: "a.docx" }, { page: "https://example.org" })).error, "FORBIDDEN");
  assert.deepEqual(b.calls, []);
  const ssh = bridge({ kind: "ssh" });
  assert.equal((await ssh.launch("a.docx")).error, "LOCAL_ONLY");
  assert.deepEqual(ssh.calls, []);
  // Between the first look and the opening the page may have changed.
  let asked = 0;
  const late = bridge({ sender: () => ++asked < 4 });
  assert.equal((await late.launch("a.docx")).error, "FORBIDDEN");
  assert.deepEqual(late.calls, []);
});

test("a program that is missing is told apart", async () => {
  for (const answer of ["No application is associated with the specified file", new Error("no")]) assert.deepEqual(await bridge({ answer }).launch("a.docx"), { ok: false, error: "OPEN_FAILED" });
});

test("the page offers it for the same three formats", () => {
  for (const name of ["C:\\shop\\a.docx", "b.XLSX", "c.pptx"]) assert.equal(opensInProgram(name), true, name);
  for (const name of REFUSED) assert.equal(opensInProgram(name), false, name);
});
