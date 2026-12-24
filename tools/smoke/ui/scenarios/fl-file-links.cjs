// Files a chat has made: a link to one in a reply opens it (PDF: preview; Word: its folder), and the "输出内容" list
// names files that a script wrote, not only those of the Write tool.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, loginFromWelcome, seen, send } = require("./lib.cjs");

// An orange box with a line in a font that the file does not contain.
const DRAW = "0.9 0.4 0.1 rg 40 40 220 120 re f BT 0 0 0 rg /F1 24 Tf 60 90 Td (Fluxgate PDF) Tj ET";

function pdf() {
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>", `<</Length ${DRAW.length}>>\nstream\n${DRAW}\nendstream`];
  let out = "%PDF-1.4\n";
  const at = objects.map((o, i) => { const pos = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return pos; });
  const xref = out.length;
  return `${out}xref\n0 5\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<</Size 5/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`;
}

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const sessions = (await ui.api("/api/v1/workbench/sessions")).body?.data;
  const session = (Array.isArray(sessions) ? sessions : sessions?.sessions ?? sessions?.items ?? [])[0];
  ui.check("the chat has its folder", !!session?.cwd, sessions);
  const file = (name) => path.join(session.cwd, name);
  const report = file("财报 解读.pdf"), word = file("table.docx"), other = file("second.pdf");
  // As a script of the model would leave them.
  for (const f of [report, other]) fs.writeFileSync(f, pdf(), "latin1");
  fs.writeFileSync(word, "PK mock");
  fs.writeFileSync(file("build.py"), "print(1)");

  await gw({ messages: `say 做好了：[报告](<${report}>)、[第二份](${other.replace(/\\/g, "/")})、[相对](second.pdf)、[表格](<${word}>)、[网站](https://example.com/a)、[坏的](javascript:alert(1))。` });
  await send(ui, "make the report");
  await ui.waitFor(`[...document.querySelectorAll(".wb-md a")].length >= 5`, { timeout: 40000 });
  await ui.sleep(1500);
  await gw({ messages: "ok" });
  const links = await ui.js(`[...document.querySelectorAll(".wb-md a")].map((a) => [a.textContent, a.getAttribute("href")])`);
  ui.check("a script address is not a link target", !links.some(([, href]) => /javascript/i.test(href ?? "")), links);

  const click = async (text) => {
    await ui.js(`[...document.querySelectorAll(".wb-md a")].find((a) => a.textContent === ${JSON.stringify(text)}).setAttribute("data-fl", ${JSON.stringify(text)})`);
    await ui.click(`[data-fl="${text}"]`);
    await ui.sleep(2500);
  };
  // Where the orange box and the black letters are, as parts of the page: a page drawn twice, mirrored or cut off fails.
  const shown = () => ui.js(`(() => {
    const name = document.querySelector(".wb-preview-filename")?.textContent ?? null, c = document.querySelector(".wb-preview-pane canvas");
    if (!c?.getClientRects().length || !c.width) return { name, canvas: false };
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    const area = (test) => { let l = 1, t = 1, r = 0, b = 0, n = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (test(d[i], d[i + 1], d[i + 2])) { n++; l = Math.min(l, x / c.width); r = Math.max(r, x / c.width); t = Math.min(t, y / c.height); b = Math.max(b, y / c.height); } } return n ? [l, t, r, b].map((v) => Math.round(v * 100) / 100) : null; };
    const box = area((r, g, b) => r > 200 && g > 60 && g < 140 && b < 60), ink = area((r, g, b) => r < 60 && g < 60 && b < 60);
    const near = (a, b) => !!a && a.every((v, i) => Math.abs(v - b[i]) < 0.03);
    const stage = c.closest(".wb-preview-stage"), s = stage.getBoundingClientRect(), w = c.getBoundingClientRect();
    const fits = w.left >= s.left && w.right <= s.right && w.width > stage.clientWidth - 40;
    return { name, box, ink, fits, width: w.width, stage: stage.clientWidth, canvas: near(box, [0.13, 0.2, 0.87, 0.8]) && !!ink && ink[0] > 0.18 && ink[1] > 0.42 && ink[3] < 0.6 && ink[2] < 0.8 && fits };
  })()`);

  await click("报告");
  await shot("fl-preview.png");
  let now = await shown();
  ui.check("the link to the PDF opens its preview", now.name === "财报 解读.pdf" && now.canvas, now);
  await click("第二份");
  now = await shown();
  ui.check("a link with forward slashes too", now.name === "second.pdf" && now.canvas, now);
  await click("报告");
  await click("相对");
  now = await shown();
  ui.check("a relative link too", now.name === "second.pdf" && now.canvas, now);
  await click("表格");
  ui.check("the link to a Word file shows it in its folder", ui.revealed.some((f) => same(f, word)), ui.revealed);

  const list = `[...document.querySelectorAll('[data-detail-section="outputs"] .wb-row-name')].map((e) => e.textContent)`;
  if (!(await ui.js(seen('[data-detail-section="outputs"]')))) await ui.click('[aria-label="显示详情"]').catch(() => {});
  await ui.sleep(1200);
  await shot("fl-outputs.png");
  const names = await ui.js(list);
  ui.check("the output list names the finished files", ["财报 解读.pdf", "second.pdf", "table.docx"].every((n) => names.includes(n)), names);
  ui.check("each of them once, and no script nobody named", new Set(names).size === names.length && !names.includes("build.py"), names);
  const before = ui.revealed.length;
  const button = `[data-detail-section="outputs"] [aria-label="在文件夹中显示 second.pdf"]`;
  if (names.includes("second.pdf")) { await ui.js(`document.querySelector('${button}').click()`); await ui.sleep(1200); }
  ui.check("\"在文件夹中显示\" shows the file in its folder", ui.revealed.slice(before).some((f) => same(f, other)), ui.revealed);
  ui.check("no file was handed to the browser", ui.opened.length === 0, ui.opened);
};
