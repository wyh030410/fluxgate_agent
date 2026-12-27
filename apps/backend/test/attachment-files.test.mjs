// Attached files as they come from a Chinese Windows: text in GBK or UTF-16, Excel and PowerPoint files (only their text
// goes to the model). The Office files are made here with jszip.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import JSZip from "jszip";
import { buildBackend } from "./helpers/backend-process.mjs";

const dir = fs.mkdtempSync(path.join(fileURLToPath(new URL("..", import.meta.url)), ".tmp-attachment-files-"));
const store = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-attachment-files-"));
let lib;
before(async () => {
  await buildBackend(path.join(dir, "lib.mjs"), { entry: "test/attachment-files-entry.ts" });
  lib = await import(pathToFileURL(path.join(dir, "lib.mjs")));
});
after(() => { for (const d of [dir, store]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); });

const ACCOUNT = "11111111-1111-4111-8111-111111111111", SESSION = "33333333-3333-4333-8333-333333333333";
const service = (maxBytes) => new lib.WorkbenchAttachmentService({ storageDir: store, maxBytes, sessionBelongsToAccount: () => true });
/** Upload, then read it with a service that has nothing in memory. */
const textOf = async (name, data) => {
  const info = await service().upload(ACCOUNT, { name, data });
  return { info, text: (await service().resolve(ACCOUNT, SESSION, [info.attachmentId])).blocks[0].text };
};
const refused = (name, data, code, maxBytes) => assert.rejects(service(maxBytes).upload(ACCOUNT, { name, data }), { code });
const gbk = Buffer.from([0xd0, 0xd5, 0xc3, 0xfb, 0x2c, 0xbd, 0xf0, 0xb6, 0xee, 13, 10]); // 姓名,金额

test("text saved by Excel and Notepad on a Chinese Windows is read", async () => {
  const csv = await textOf("表.csv", gbk);
  assert.match(csv.text, /姓名,金额\r\n$/);
  assert.equal(csv.info.kind, "text");
  assert.equal(csv.info.size, Buffer.byteLength("姓名,金额\r\n"));
  const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("你好\n", "utf16le")]);
  assert.match((await textOf("a.txt", le)).text, /--- a\.txt ---\n你好\n$/);
  assert.match((await textOf("b.txt", Buffer.from(le).swap16())).text, /--- b\.txt ---\n你好\n$/);
});

test("good UTF-8 is stored byte for byte, with its mark", async () => {
  for (const data of [Buffer.from("# 标题\n"), Buffer.from("\ufeffa,b\n")]) {
    const { attachmentId } = await service().upload(ACCOUNT, { name: "n.md", data });
    assert.deepEqual((await service().getStored(ACCOUNT, attachmentId)).data, data);
  }
});

test("what is no text is refused, whatever its name says", async () => {
  await refused("a.txt", Buffer.from(Array.from({ length: 4000 }, (_, i) => 1 + (i * 7919 + (i >> 3)) % 255)), "ATTACHMENT_CORRUPT");
  await refused("a.txt", Buffer.concat([gbk, Buffer.alloc(5, 7)]), "ATTACHMENT_CORRUPT");
  await refused("a.txt", Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("a\0b", "utf16le")]), "ATTACHMENT_CORRUPT");
  await refused("a.txt", Buffer.from("你好世界，").subarray(0, 14), "ATTACHMENT_CORRUPT"); // cut off; as GB18030 it would be other characters
  await refused("a.txt", Buffer.from([0, 1, 2, 200]), "ATTACHMENT_UNSUPPORTED");
  await refused("a.unknown", gbk, "ATTACHMENT_UNSUPPORTED"); // an ending we do not know: UTF-8 only, as before
});

test("the size limit counts after converting too", async () => {
  await refused("a.csv", gbk, "ATTACHMENT_TOO_LARGE", gbk.length);
  await service(gbk.length + 4).upload(ACCOUNT, { name: "a.csv", data: gbk });
});

// ── Office files ──
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const zip = (files) => {
  const z = new JSZip();
  for (const [name, text] of Object.entries(files)) z.file(name, text);
  return z.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
};
const rels = (targets) => `${XML}<Relationships>${Object.entries(targets).map(([id, t]) => `<Relationship Id="${id}" Type="x" ${t.startsWith("http") ? 'TargetMode="External" ' : ""}Target="${t}"/>`).join("")}</Relationships>`;
/** `sheets`: [name, rows as XML, more attributes] */
const book = (sheets, more = {}) => zip({
  "xl/workbook.xml": `${XML}<workbook ${R}>${more.pr ?? ""}<sheets>${sheets.map(([name, , attrs = ""], i) => `<sheet name="${name}" sheetId="${i + 1}" ${attrs} r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
  "xl/_rels/workbook.xml.rels": rels(Object.fromEntries(sheets.map((_, i) => [`rId${i + 1}`, i % 2 ? `/xl/worksheets/sheet${i + 1}.xml` : `worksheets/sheet${i + 1}.xml`]))),
  "xl/sharedStrings.xml": `${XML}<sst><si><t>姓名</t></si><si><r><t>金</t></r><r><t xml:space="preserve">额 &amp; 税</t></r><rPh sb="0" eb="1"><t>jin</t></rPh></si></sst>`,
  "xl/styles.xml": `${XML}<styleSheet><numFmts><numFmt numFmtId="164" formatCode="yyyy&quot;年&quot;m&quot;月&quot;d&quot;日&quot;"/><numFmt numFmtId="165" formatCode="#,##0&quot;days&quot;[Red]"/><numFmt numFmtId="166" formatCode="[h]:mm"/></numFmts><cellStyleXfs><xf numFmtId="14"/></cellStyleXfs><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/><xf numFmtId="165"/><xf numFmtId="166"/><xf numFmtId="22"/></cellXfs></styleSheet>`,
  ...Object.fromEntries(sheets.map(([, rows], i) => [`xl/worksheets/sheet${i + 1}.xml`, `${XML}<worksheet><sheetData>${rows}</sheetData></worksheet>`])),
  ...more.files
});

test("an Excel file: visible sheets in order, values as they are shown", async () => {
  const { info, text } = await textOf("账.xlsx", await book([
    ["一月", '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row>'
      + '<row r="3"><c r="A3" t="inlineStr"><is><t>张三&#10;李四</t></is></c><c r="B3"><f>1+1</f><v>2</v></c><c r="C3" s="1"><v>45356</v></c><c r="D3" s="2"><v>45356.5</v></c><c r="E3" s="3"><v>45356</v></c><c r="F3" s="4"><v>1.5</v></c><c r="G3" t="b"><v>1</v></c><c r="H3" t="e"><v>#DIV/0!</v></c><c r="I3"><v>0.30000000000000004</v></c><c r="J3" t="str"><f>A1</f><v>a &lt; b</v></c></row>'
      + '<row r="4"><c r="A4" s="1"/></row>'],
    ["geheim", '<row r="1"><c r="A1"><v>777</v></c></row>', 'state="hidden"'],
    ["Second", '<row><c t="b"><v>0</v></c><c s="5"><v>1.25</v></c></row>']
  ]));
  assert.equal(info.kind, "document");
  assert.equal(info.mimeType, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  assert.equal(text, `
--- 账.xlsx ---
[Text taken from the attached file 账.xlsx. The file itself is not in a folder you can edit.]
Sheet: 一月
姓名\t\t金额 & 税

张三 李四\t2\t2024-03-05\t2024-03-05 12:00:00\t45356\t36:00:00\tTRUE\t#DIV/0!\t0.3\ta < b

Sheet: Second
FALSE\t1900-01-01 06:00:00
[Only a part of this file is included: hidden sheets not included: "geheim".]`);
});

test("a time of day without its date, and formulas without a result", async () => {
  const styles = `${XML}<styleSheet><numFmts><numFmt numFmtId="164" formatCode="hh:mm"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="164"/><xf numFmtId="46"/><xf numFmtId="20"/></cellXfs></styleSheet>`;
  const { text } = await textOf("t.xlsx", await book([["S", '<row r="1"><c r="A1" s="1"><v>45356.5</v></c><c r="B1" s="2"><v>1.25</v></c><c r="C1" s="3"><v>0.9999999</v></c><c r="D1"><f>SUM(A1:A2)</f><v/></c><c r="E1"><f>A1</f></c><c r="F1" t="str"><f>""</f><v></v></c></row>']], { files: { "xl/styles.xml": styles } }));
  assert.equal(text.split("Sheet: S\n")[1], '12:00:00\t30:00:00\t00:00:00\n[Only a part of this file is included: sheet "S": 2 empty cell(s) with a formula whose result is not in the file.]');
});

test("an Excel file that counts its days from 1904", async () => {
  assert.match((await textOf("mac.xlsx", await book([["S", '<row r="1"><c r="A1" s="1"><v>43894</v></c></row>']], { pr: '<workbookPr date1904="1"/>' }))).text, /\n2024-03-05$/);
});

test("a long Excel file is cut, and says so", async () => {
  const rows = (n, cell = "x") => Array.from({ length: n }, (_, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="str"><v>${cell}${i + 1}</v></c></row>`).join("");
  const long = (await textOf("l.xlsx", await book([["A", rows(600)], ["B", `<row r="1"><c r="A1"><v>1</v></c><c r="CW1"><v>2</v></c></row>`]]))).text;
  assert.match(long, /x500\n/);
  assert.doesNotMatch(long, /x501/);
  assert.match(long, /\n\[Only a part of this file is included: sheet "A": nothing after row 500; sheet "B": only the first 100 columns\.\]$/);
  const big = (await textOf("b.xlsx", await book([["A", rows(400, "长".repeat(200))], ["B", rows(1)], ["C", rows(1)]]))).text;
  assert.ok(big.length < 40_500, String(big.length));
  assert.match(big, /sheet "A": nothing after row \d+, which may be cut off; sheets not included: "B", "C"\.\]$/);
  assert.doesNotMatch((await textOf("e.xlsx", await book([["A", rows(500)]]))).text, /Only a part/);
});

const deck = (files = {}, more = {}) => zip({
  "ppt/presentation.xml": `${XML}<p:presentation ${R}><p:sldIdLst><p:sldId id="256" r:id="rId7"/><p:sldId id="257" r:id="rId3"/></p:sldIdLst><p:extLst><p14:sldIdLst><p14:sldId id="256"/></p14:sldIdLst></p:extLst></p:presentation>`,
  "ppt/_rels/presentation.xml.rels": rels({ rId3: "slides/slide1.xml", rId7: "slides/slide2.xml", rId9: "https://example.invalid/", ...more }),
  "ppt/slides/slide1.xml": `${XML}<p:sld><a:p><a:r><a:t>Last</a:t></a:r></a:p></p:sld>`,
  "ppt/slides/slide2.xml": `${XML}<p:sld><!-- <a:t>no</a:t> --><a:p><a:r><a:t>标题</a:t></a:r><a:r><a:t> eins</a:t></a:r></a:p><a:p/><mc:AlternateContent><mc:Choice><a:p><a:t>once</a:t></a:p></mc:Choice><mc:Fallback><a:p><a:t>twice</a:t></a:p></mc:Fallback></mc:AlternateContent></p:sld>`,
  ...files
});

test("a PowerPoint file: the slides in the order of the show", async () => {
  const { info, text } = await textOf("Deck.PPTX", await deck());
  assert.equal(info.mimeType, "application/vnd.openxmlformats-officedocument.presentationml.presentation");
  assert.equal(text.split("edit.]\n")[1], "Slide 1\n标题 eins\nonce\n\nSlide 2\nLast");
  const long = (await textOf("d.pptx", await deck({ "ppt/slides/slide2.xml": `<p:sld>${"<a:p><a:t>word word</a:t></a:p>".repeat(9000)}</p:sld>` }))).text;
  assert.match(long, /\[Only a part of this file is included: nothing after slide 1 of 2, which may be cut off\.\]$/);
});

test("Office files that cannot be read are refused at once", async () => {
  await refused("a.xlsx", await zip({ "readme.txt": "a renamed zip" }), "ATTACHMENT_CORRUPT");
  await refused("a.xlsx", Buffer.from("PK\x03\x04 broken"), "ATTACHMENT_CORRUPT");
  await refused("a.xlsx", Buffer.from("not a zip"), "ATTACHMENT_CORRUPT");
  await refused("a.pptx", await deck({}, { rId3: "https://example.invalid/slides/slide1.xml" }), "ATTACHMENT_CORRUPT");
  await refused("a.pptx", await deck({ "ppt/slides/slide1.xml": `${XML}<!DOCTYPE x [<!ENTITY a "aaaa">]><p:sld><a:p><a:t>&a;</a:t></a:p></p:sld>` }), "ATTACHMENT_CORRUPT");
  await refused("a.pptx", await deck({ "ppt/slides/slide1.xml": '<p:sld a="' }), "ATTACHMENT_CORRUPT");
  for (const old of ["a.xls", "a.ppt", "a.doc", "a.zip"]) await refused(old, await deck(), "ATTACHMENT_UNSUPPORTED");
});

test("what unpacks to too much is refused, whatever the file claims", async () => {
  const bomb = await deck({ "ppt/slides/slide1.xml": Buffer.alloc(21 * 1024 * 1024, 32) });
  for (const [mark, at, name] of [["PK\x01\x02", 24, 46], ["PK\x03\x04", 22, 30]]) // the claimed size in both headers of the part
    for (let i = bomb.indexOf(mark, 0, "latin1"); i >= 0; i = bomb.indexOf(mark, i + 4, "latin1"))
      if (bomb.toString("latin1", i + name).startsWith("ppt/slides/slide1.xml")) bomb.writeUInt32LE(100, i + at);
  await refused("a.pptx", bomb, "ATTACHMENT_TOO_LARGE");
  const part = Buffer.alloc(15 * 1024 * 1024, 32);
  await refused("a.xlsx", await book([["A", ""]], { files: { "xl/sharedStrings.xml": part, "xl/styles.xml": part, "xl/worksheets/sheet1.xml": part } }), "ATTACHMENT_TOO_LARGE");
  await refused("a.pptx", await deck(Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [`x/${i}`, ""]))), "ATTACHMENT_TOO_LARGE");
});

test("pictures, PDF and unknown files are what they were", async () => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  assert.equal((await service().upload(ACCOUNT, { name: "a.txt", data: png })).kind, "image");
  assert.equal((await service().upload(ACCOUNT, { name: "a.txt", data: Buffer.from("%PDF-1.4\n") })).kind, "pdf");
  assert.equal((await service().upload(ACCOUNT, { name: "Makefile", data: Buffer.from("all:\n") })).kind, "text");
  await refused("a.docx", Buffer.from("x"), "ATTACHMENT_CORRUPT");
  const w = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const docx = await zip({
    "[Content_Types].xml": '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    "_rels/.rels": '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml": `<w:document xmlns:w="${w}"><w:body><w:p><w:r><w:t>合同</w:t></w:r></w:p></w:body></w:document>`
  });
  assert.equal((await textOf("c.docx", docx)).text, "\n--- c.docx ---\n合同\n\n");
});
