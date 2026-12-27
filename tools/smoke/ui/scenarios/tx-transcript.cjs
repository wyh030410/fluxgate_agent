// What the transcript shows: colours of code, formulas, an image that a tool returned, an edit with line numbers.
const fs = require("node:fs");
const path = require("node:path");
const { nativeImage, session: electronSession } = require("electron");
const { firstTurn, goTo, gw, loginFromWelcome, seen, send } = require("./lib.cjs");
const T = (id) => `[data-testid="${id}"]`;

const REPLY = String.raw`Shell and Rust:

~~~bash
# install <all>
for f in *.log; do echo "$f"; done
~~~

~~~rust
fn main() { let n: u32 = 42; println!("{}", n); }
~~~

~~~ts
const total: number = 1; // sum
~~~

~~~diff
@@ -1 +1 @@
-old line
+new line
~~~

The root is $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$, it costs $5 and $10, and $HOME stays.

$$
\sum_{i=1}^{n} i = \frac{n(n+1)}{2}, \qquad A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}
$$

$$
f(x) = \begin{cases} x^2 & \text{if } x > 0 \\ 0 & \text{otherwise} \end{cases}
$$`;

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const sessions = (await ui.api("/api/v1/workbench/sessions")).body?.data;
  const session = (Array.isArray(sessions) ? sessions : sessions?.sessions ?? sessions?.items ?? [])[0];
  const file = (name) => path.join(session.cwd, name);

  // Working with several Claudes is an entry of the + menu until it is on; then it stands above the message box.
  const BAR = T("collab-entry-bar"), DIALOG = T("collab-config-dialog"), WORDS = "让多个 Claude 一起做…";
  const add = async () => { await ui.click(".wb-composer__icon[aria-haspopup]"); await ui.waitFor(seen(T("workbench-add-files")), { timeout: 5000 }); await ui.sleep(300); };
  const entry = () => ui.js(`(() => { const e = [...document.querySelectorAll('[role="menuitem"]')].find((e) => e.innerText.includes(${JSON.stringify(WORDS)})); e?.setAttribute("data-tx", "collab"); return !!e; })()`);
  const flip = async () => {
    await ui.waitFor(seen(DIALOG), { timeout: 5000 });
    await ui.sleep(500);
    await shot("tx-collab-dialog.png");
    await ui.click(T("collab-enabled-switch"));
    await ui.sleep(1200);
    await ui.press("Escape");
    await ui.waitFor(`!document.querySelector('${DIALOG}')`, { timeout: 5000 });
    await ui.sleep(500);
  };
  const typing = () => ui.js(`document.activeElement === document.querySelector('${T("workbench-composer-input")}')`);
  ui.check("no line about collaboration in a new conversation", !(await ui.js(seen(BAR))));
  await add();
  ui.check("the + menu has it", await entry());
  await shot("tx-collab-menu.png");
  await ui.click('[data-tx="collab"]');
  await flip();
  ui.check("turned on, it stands above the message box", await ui.js(seen(BAR)));
  ui.check("the keyboard is back in the message box", await typing(), await ui.js(`document.activeElement?.outerHTML.slice(0, 200)`));
  await shot("tx-collab-on.png");
  await add();
  ui.check("and the menu no longer has it", !(await entry()));
  await ui.press("Escape");
  await ui.sleep(300);
  await ui.click(T("collab-entry-trigger"));
  await flip();
  ui.check("turned off, the line goes", !(await ui.js(seen(BAR))) && await typing());
  await add();
  ui.check("the menu has it again", await entry());
  await ui.press("Escape");
  await ui.sleep(300);

  await gw({ messages: `say ${REPLY}` });
  await send(ui, "show me");
  await ui.waitFor(`document.querySelectorAll(".wb-math.is-block").length === 2`, { timeout: 40000 });
  await ui.sleep(1200);
  await shot("tx-text.png");
  const colours = await ui.js(`[...document.querySelectorAll(".wb-md pre")].map((pre) => new Set([...pre.querySelectorAll("[class^=tok-]")].map((e) => getComputedStyle(e).color)).size)`);
  ui.check("bash, rust, ts and diff have colours", colours.length === 4 && colours.every((n) => n >= 2), colours);
  const text = await ui.js(`document.querySelector(".wb-math").closest("p").innerText`);
  ui.check("prices and variables stay text", text.includes("$5 and $10") && text.includes("$HOME"), text);
  const math = await ui.js(`[...document.querySelectorAll(".wb-math math")].map((m) => { const r = m.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })`);
  ui.check("formulas are drawn", math.length === 3 && math.every(([w, h]) => w > 60 && h > 20), math);
  const copied = await ui.js(`(() => {
    const p = document.querySelector(".wb-math").closest("p"), s = getSelection(), data = new DataTransfer();
    s.selectAllChildren(p);
    p.dispatchEvent(new ClipboardEvent("copy", { clipboardData: data, bubbles: true, cancelable: true }));
    s.removeAllRanges();
    return data.getData("text/plain");
  })()`);
  ui.check("a copied selection has the formula as LaTeX", copied.includes(String.raw`$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$`) && copied.includes("$5 and $10"), copied);

  // An image that the model reads, and an edit in the middle of a file.
  const bitmap = Buffer.alloc(320 * 200 * 4);
  for (let i = 0; i < 320 * 200; i++) bitmap.set((i % 320) < 160 ? [40, 90, 235, 255] : [200, 160, 40, 255], i * 4);
  fs.writeFileSync(file("shot.png"), nativeImage.createFromBitmap(bitmap, { width: 320, height: 200 }).toPNG());
  const lines = Array.from({ length: 60 }, (_, i) => `export const value${i + 1} = ${i + 1};`);
  lines[41] = "export function total(count: number) { return count + 1; }";
  fs.writeFileSync(file("a.ts"), `${lines.join("\n")}\n`);
  const rewritten = `${lines.join("\n")}\n`.replace("count + 1", "count * 2").replace("value1 = 1;", "value1 = 100;");
  await gw({ then: "say done", messages: `tools ${JSON.stringify([["Read", { file_path: file("shot.png") }], ["Read", { file_path: file("a.ts") }], ["Edit", { file_path: file("a.ts"), old_string: "count + 1", new_string: "count * 2" }], ["Write", { file_path: file("new.sh"), content: "#!/bin/sh\necho \"<b>\" # new\n" }], ["Write", { file_path: file("a.ts"), content: rewritten }]])}` });
  await send(ui, "read and edit");
  for (let i = 0; i < 60 && !(await ui.js(`[...document.querySelectorAll(".wb-md")].at(-1)?.innerText.trim() === "done"`)); i++) {
    if (await ui.js(seen(T("workbench-approval-allow-once")))) await ui.click(T("workbench-approval-allow-once"));
    await ui.sleep(700);
  }
  await ui.sleep(800);
  const open = async () => {
    // The steps of the turn, then each card.
    await ui.js(`document.querySelectorAll('${T("workbench-tool-group-summary")}[aria-expanded="false"]').forEach((b) => b.click())`);
    await ui.sleep(600);
    await ui.js(`document.querySelectorAll('${T("workbench-tool-summary")}[aria-expanded="false"]').forEach((b) => b.click())`);
    await ui.sleep(1200);
  };
  await open();
  const image = async () => ui.js(`(() => { const i = document.querySelector('${T("workbench-tool-image")} img'); return i && { w: i.naturalWidth, h: i.naturalHeight, src: i.src.slice(0, 5) }; })()`);
  let picture = await image();
  ui.check("the image that was read is shown", picture?.w === 320 && picture.src === "blob:", picture);
  ui.check("and not its placeholder", !(await ui.js(`[...document.querySelectorAll('${T("workbench-tool-result")}')].some((e) => e.innerText.includes("[image]"))`)));
  await ui.js(`document.querySelector('${T("workbench-tool-image")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(400);
  await shot("tx-image.png");

  const edit = await ui.js(`(() => {
    const block = [...document.querySelectorAll(".wb-diff-lines")].find((b) => b.querySelector(".is-remove"));
    return block && { rows: [...block.children].map((l) => [l.dataset.diff, l.dataset.line, l.querySelector(".wb-diff-line__text").innerText]), changed: [...block.querySelectorAll(".is-changed")].map((e) => e.textContent), tokens: block.querySelectorAll("[class^=tok-]").length };
  })()`);
  ui.check("the edit has the line numbers of the file and its context", JSON.stringify(edit?.rows.map((r) => r.slice(0, 2))) === JSON.stringify([["same", "39"], ["same", "40"], ["same", "41"], ["remove", "42"], ["add", "42"], ["same", "43"], ["same", "44"], ["same", "45"]]), edit?.rows);
  ui.check("the changed words are marked and the code has colours", edit?.changed.length >= 2 && !edit.changed.join("").includes("count") && edit.tokens > 8, edit && { changed: edit.changed, tokens: edit.tokens });
  await ui.js(`[...document.querySelectorAll(".wb-diff-lines")].find((b) => b.querySelector(".is-remove"))?.scrollIntoView({ block: "center" })`);
  await ui.sleep(400);
  await shot("tx-edit.png");
  const written = await ui.js(`(() => { const b = document.querySelector('${T("workbench-tool-content")}'); return b && { rows: [...b.children].map((l) => [l.dataset.line, l.querySelector(".wb-diff-line__text").innerText]), markup: !!b.querySelector("b") }; })()`);
  ui.check("a new file is shown with numbers, as text", JSON.stringify(written?.rows) === JSON.stringify([["1", "#!/bin/sh"], ["2", 'echo "<b>" # new']]) && !written.markup, written);

  const over = await ui.js(`[...[...document.querySelectorAll(".wb-diff-lines")].filter((b) => b.querySelector(".is-remove")).at(-1).children].map((l) => [l.dataset.diff, l.dataset.line])`);
  ui.check("writing over a file shows what changed in it", JSON.stringify(over) === JSON.stringify([["remove", "1"], ["add", "1"], ["same", "2"], ["same", "3"], ["same", "4"]]), over);

  // Large view, copy, save.
  await ui.js(`document.querySelector('${T("workbench-tool-image")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("workbench-tool-image"));
  await ui.waitFor(seen(T("workbench-image-lightbox-img")), { timeout: 5000 });
  await ui.sleep(400);
  await shot("tx-large.png");
  await ui.click(T("workbench-image-lightbox-close"));
  await ui.waitFor(`!${seen(T("workbench-image-lightbox-img"))}`, { timeout: 5000 });
  ui.check("the image opens large and closes again", true);
  // Not into the clipboard of this computer.
  await ui.js(`(() => { window.__copied = null; navigator.clipboard.write = async (items) => { window.__copied = items[0].types.join(); window.__bytes = (await items[0].getType("image/png")).size; }; })()`);
  await ui.js(`document.querySelector('${T("workbench-tool-image-copy")}').focus()`);
  await ui.click(T("workbench-tool-image-copy"));
  await ui.waitFor(`window.__copied`, { timeout: 5000 }).catch(() => {});
  await shot("tx-copied.png");
  ui.check("\"复制图片\" copies a PNG", await ui.js(`window.__copied === "image/png" && window.__bytes > 100`), await ui.js(`[window.__copied, window.__bytes]`));
  const target = file("saved.png");
  electronSession.defaultSession.once("will-download", (_, item) => item.setSavePath(target));
  ui.win().webContents.session.once("will-download", (_, item) => item.setSavePath(target));
  await ui.click(T("workbench-tool-image-save"));
  for (let i = 0; i < 20 && !fs.existsSync(target); i++) await ui.sleep(250);
  await ui.sleep(300);
  ui.check("\"保存图片\" saves the same file", fs.existsSync(target) && fs.readFileSync(target).equals(fs.readFileSync(file("shot.png"))));

  // Reopened from the event log.
  await ui.win().webContents.reload();
  await ui.sleep(1500);
  await goTo(ui, `/workbench/${session.id}`);
  await ui.waitFor(`document.querySelectorAll(".wb-md").length >= 3`, { timeout: 30000 });
  await ui.sleep(1000);
  await open();
  await ui.waitFor(`document.querySelector('${T("workbench-tool-image")} img')?.naturalWidth`, { timeout: 10000 }).catch(() => {});
  picture = await image();
  ui.check("the image is there after reopening", picture?.w === 320, picture);
  ui.check("and the numbers of the edit", await ui.js(`!!document.querySelector('.wb-diff-line.is-remove[data-line="42"]')`));

  // Find opens the card that has the word.
  await ui.js(`document.querySelectorAll('${T("workbench-tool-group-summary")}[aria-expanded="true"]').forEach((b) => b.click())`);
  await ui.sleep(400);
  await ui.press("F", { modifiers: ["control"] });
  await ui.sleep(400);
  await ui.type("value44 = 44");
  await ui.sleep(1500);
  const found = await ui.js(`(() => { const [r] = CSS.highlights.get("wb-find-active") ?? []; return r && { text: r.toString(), card: !!r.startContainer.parentElement.closest(".wb-tool"), h: r.getBoundingClientRect().height }; })()`);
  await shot("tx-find.png");
  ui.check("find opens the closed card with the match", found?.text === "value44 = 44" && found.card && found.h > 0, found);

  // The card of a failed answer. The engine tries again for minutes after a server error, so the page is given another
  // error under that code.
  await ui.press("Escape");
  await ui.js(`(() => {
    const parse = JSON.parse;
    JSON.parse = (...a) => {
      const v = parse(...a);
      (function walk(x) {
        if (!x || typeof x !== "object") return;
        if (x.code === "MODEL_NOT_AVAILABLE") Object.assign(x, { code: "UPSTREAM_ERROR", retryable: true, hint: null });
        Object.values(x).forEach(walk);
      })(v);
      return v;
    };
  })()`);
  await gw({ messages: "404-model" });
  await send(ui, "one more");
  await ui.waitFor(seen(T("workbench-error-card")), { timeout: 60000 });
  await ui.sleep(1200);
  const said = await ui.js(`(() => { const c = document.querySelector('${T("workbench-error-card")}'); return { text: c.querySelector('${T("workbench-error-text")}').innerText, code: c.dataset.errorCode, shown: c.querySelector('${T("workbench-error-code")}').innerText, button: c.querySelector('[data-action]')?.innerText }; })()`);
  ui.check("the error is said in plain words, with its code and the button it names", said.text === "服务出了点问题：这次没有成功。稍等一会儿，再点「重试」。" && said.shown === "UPSTREAM_ERROR" && said.button === "重试", said);
  await shot("tx-error.png");
  ui.win().setContentSize(900, 700);
  await ui.sleep(1200);
  await ui.js(`document.querySelector('${T("workbench-error-card")}').scrollIntoView({ block: "center" })`);
  await shot("tx-error-900.png");
  await gw({ messages: "ok" });
  await send(ui, "and on");
  ui.check("once the conversation has gone on, the card no longer names a button it does not have", await ui.waitFor(`(() => { const c = document.querySelector('${T("workbench-error-card")}'); return !c.querySelector('[data-action="retry"]') && c.querySelector('${T("workbench-error-text")}').innerText.trim() === "服务出了点问题：这次没有成功。稍等一会儿再试。"; })()`, { timeout: 20000 }).catch(() => false));
};
