// send_file: which files Claude may put in front of the user, how a picture is kept, what the model and the conversation get.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { ENGINE, bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("send-file");
// Beside node_modules: the code loads sharp from there.
fs.mkdirSync("test/.generated", { recursive: true });
const built = fs.mkdtempSync(path.resolve("test/.generated/send-file-")), lib = await bundle(built, "test/send-file-entry.ts");
test.after(() => (s.clean(), fs.rmSync(built, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })));
const png = (width = 40) => sharp({ create: { width, height: 20, channels: 3, background: "#c60" } }).png().toBuffer();
let n = 0;
function setup(deny = [], more = []) {
  const cwd = s.at(`p${++n}`), kept = [], shown = [];
  fs.mkdirSync(cwd);
  const host = { cwd, readAccess: () => ({ directories: more, deny }), storePicture: (data) => (kept.push(data), { attachmentId: randomUUID(), name: "image.png", mimeType: "image/png", size: data.length }), shown: (p) => shown.push(p) };
  return { cwd, kept, shown, host, put: (rel, data = "x") => { fs.mkdirSync(path.dirname(path.join(cwd, rel)), { recursive: true }); fs.writeFileSync(path.join(cwd, rel), data); return path.join(cwd, rel); }, send: (args) => lib.callSendFile(host, args, "toolu_1") };
}

test("pictures are kept, other files are cards, the model gets words only", async () => {
  const extra = s.at("extra");
  fs.mkdirSync(extra);
  const a = setup([], [extra]);
  a.put("chart.png", await png()), a.put("图 表.pdf", "%PDF-1.4"), a.put("logo.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><rect width="30" height="30" fill="red"/></svg>`), a.put("broken.png", "no picture");
  fs.writeFileSync(path.join(extra, "table.xlsx"), "PK");
  // The store refuses what is no picture.
  const keep = a.host.storePicture;
  a.host.storePicture = (data) => { if (data.toString("latin1", 1, 4) !== "PNG") throw Object.assign(new Error("no"), { code: "ATTACHMENT_UNSUPPORTED" }); return keep(data); };
  const r = await a.send({ files: ["chart.png", "图 表.pdf", "./chart.png", "logo.svg", "broken.png", path.join(extra, "table.xlsx")], caption: " The quarter " });
  assert.deepEqual(r, { content: [{ type: "text", text: "Shown to the user: chart.png, 图 表.pdf, logo.svg, broken.png, table.xlsx" }] });
  const [event] = a.shown;
  assert.deepEqual([a.shown.length, event.toolUseId, event.caption], [1, "toolu_1", "The quarter"]);
  assert.deepEqual(event.files.map((f) => [f.name, f.image?.name ?? null]), [["chart.png", "chart.png"], ["图 表.pdf", null], ["logo.svg", "logo.svg.png"], ["broken.png", null], ["table.xlsx", null]]);
  assert.equal(event.files[0].path, path.join(a.cwd, "chart.png"));
  assert.deepEqual([a.kept.length, (await sharp(a.kept[1]).metadata()).format], [2, "png"]);
  await a.send({ files: "chart.png", display: "attach" });
  assert.deepEqual([a.shown[1].files.length, a.shown[1].files[0].image, a.kept.length], [1, null, 2], "one path without a list; a card on request");
});

test("refused: outside, secrets, rules, shares, folders, missing; one bad file shows none", async () => {
  const a = setup(["Read(private/**)"]);
  a.put("ok.txt"), a.put(".env.local"), a.put("sub/id_rsa"), a.put("cert.pem"), a.put("notes.txt", "-----BEGIN OPENSSH PRIVATE KEY-----\nabc"), a.put(".git/config"), a.put("private/a.txt"), a.put(".ssh/known"), fs.writeFileSync(s.at("outside.txt"), "x");
  fs.mkdirSync(s.at("away"), { recursive: true }), fs.writeFileSync(s.at("away", "b.txt"), "x"), fs.symlinkSync(s.at("away"), path.join(a.cwd, "link"), "junction");
  for (const [file, why] of [["../outside.txt", /inside the folders/], [s.at("outside.txt"), /inside the folders/], ["link/b.txt", /inside the folders/], ["\\\\server\\share\\a.txt", process.platform === "win32" ? /inside the folders/ : /no file/], ["ok.txt:stream", /cannot be shown|no file/], ["NUL", /cannot be shown|no file/], ["sub", /no file/], ["none.txt", /no file none.txt/], [".env.local", /\.env/], [".git/config", /\.git/], ["sub/id_rsa", /key or a password/], ["cert.pem", /key or a password/], ["notes.txt", /key or a password/], [".ssh/known", /key or a password/], ["private/a.txt", /the rule Read\(private/]]) {
    const r = await a.send({ files: ["ok.txt", file] });
    assert.ok(r.isError && why.test(r.content[0].text) && /Nothing was shown/.test(r.content[0].text), `${file}: ${r.content[0].text}`);
  }
  for (const files of [[], Array(11).fill("ok.txt"), 5, undefined]) assert.match((await a.send({ files })).content[0].text, /invalid input/);
  assert.equal(a.shown.length, 0);
});

test("the real engine calls it without asking, in a list of its own and with the id of the call", { skip: !fs.existsSync(ENGINE) && "needs the Windows engine", timeout: 120_000 }, async () => {
  const a = setup(), sdk = await import(pathToFileURL(createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk")).href);
  a.put("report.pdf", "%PDF-1.4");
  const r = await engineRun(lib, s, { cwd: a.cwd, script: [["mcp__fluxgate_files__send_file", { files: ["report.pdf"] }]], runner: { mcpServers: async () => ({ [lib.FILES_MCP_SERVER]: lib.createFilesMcpServer(sdk, a.host) }), allowedTools: () => lib.FILES_AUTO_ALLOWED_TOOLS } });
  assert.deepEqual([r.asks.length, a.shown.length], [0, 1], JSON.stringify(r.events.filter((e) => /tool|error/.test(e.kind)).map((e) => e.payload)).slice(0, 1500));
  assert.equal(a.shown[0].toolUseId, r.events.find((e) => e.kind === "tool.started").payload.toolUseId);
});
