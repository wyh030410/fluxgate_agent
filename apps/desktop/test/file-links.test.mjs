// Links to local files in a reply and the list of finished files (apps/frontend/src/workbench/lib/fileLinks.js).
import test from "node:test";
import assert from "node:assert/strict";
import { fileLinkHref, fileOfLink, finishedFiles, linkedFiles, opensInFolder, pathInside } from "../../frontend/src/workbench/lib/fileLinks.js";

const round = (target, raw = `[x](<${target}>)`) => fileOfLink(fileLinkHref(target, raw) ?? target);

test("a local path in a link survives as a file link", () => {
  assert.deepEqual(round("F:\\a b\\财报.pdf"), { path: "F:\\a b\\财报.pdf", relative: false });
  assert.deepEqual(round("F:/a/x.pdf"), { path: "F:/a/x.pdf", relative: false });
  assert.deepEqual(round("F:/a%20b/x.pdf"), { path: "F:/a b/x.pdf", relative: false });
  assert.deepEqual(round("F:/a/100%.pdf"), { path: "F:/a/100%.pdf", relative: false });
  assert.deepEqual(round("file:///F:/a/x.pdf"), { path: "F:/a/x.pdf", relative: false });
  assert.deepEqual(round("file:///Users/me/x.pdf"), { path: "/Users/me/x.pdf", relative: false });
  assert.deepEqual(round("./out/x.pdf"), { path: "out/x.pdf", relative: true });
  // Markdown has already taken the backslash before "_" away.
  assert.equal(fileOfLink(fileLinkHref("C:\\a_out\\x.pdf", "[x](C:\\a\\_out\\x.pdf)")).path, "C:\\a\\_out\\x.pdf");
});
test("other addresses and network shares are no file links", () => {
  for (const target of ["https://example.com/a.pdf", "mailto:a@example.com", "javascript:alert(1)", "#wb-session:1", "#top", "\\\\host\\share\\x.pdf", "//host/x.pdf", "file://host/share/x.pdf", "file:////host/x.pdf", "www.example.com", ""]) assert.equal(round(target), null, target);
  assert.equal(fileOfLink(`#wb-file:${encodeURIComponent("\\\\host\\x")}`), null);
});
test("paths are kept inside the folder of the chat", () => {
  assert.equal(pathInside("F:\\Work\\", "f:/work/Out/a.pdf"), "Out/a.pdf");
  for (const path of ["F:\\Workshop\\a.pdf", "F:\\Work\\..\\a.pdf", "../a.pdf", "F:\\Work", "C:\\a.pdf"]) assert.equal(pathInside("F:\\Work", path), null, path);
  assert.equal(pathInside("/home/me", "/home/Me/a"), null);
  assert.ok(opensInFolder("F:\\a\\t.DOCX") && !opensInFolder("a.pdf") && !opensInFolder("docx"));
});
test("finished files: linked ones first, then what lies in the chat's own folder", async () => {
  const cwd = "F:\\c", began = "2026-12-24T10:00:00.000Z", at = Date.parse(began);
  const transcript = [{ type: "user", ts: began }, { type: "assistant", text: "[a](<F:\\c\\报告 1.pdf>) [gone](gone.pdf) [code](src/a.js) [old](old.pdf) [out](C:/x.pdf) [web](https://e.com/x.pdf)" }];
  assert.deepEqual(linkedFiles(transcript, cwd), ["报告 1.pdf", "gone.pdf", "src/a.js", "old.pdf"]);
  const asked = [];
  const get = async (path) => {
    asked.push(path);
    if (path.startsWith("list")) return { entries: [{ type: "file", path: "t.docx", name: "t.docx", mtimeMs: 1 }, { type: "file", path: "报告 1.pdf", name: "报告 1.pdf", mtimeMs: 2 }, { type: "file", path: "b.py", name: "b.py", mtimeMs: 3 }, { type: "file", path: "~$t.docx", name: "~$t.docx", mtimeMs: 4 }, { type: "dir", path: "x.zip", name: "x.zip", mtimeMs: 5 }] };
    return { exists: !path.includes("gone"), mtimeMs: path.includes("old") ? at - 1 : at + 1 };
  };
  assert.deepEqual(await finishedFiles({ transcript, cwd, noFolder: true, get }), ["F:\\c\\报告 1.pdf", "F:\\c\\old.pdf", "F:\\c\\t.docx"]);
  asked.length = 0;
  assert.deepEqual(await finishedFiles({ transcript, cwd, noFolder: false, get }), ["F:\\c\\报告 1.pdf"]);
  assert.ok(!asked.some((path) => path.startsWith("list")));
  assert.deepEqual(await finishedFiles({ transcript, cwd, noFolder: true, get: async () => null }), []);
});
