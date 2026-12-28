// The document beside the conversation (create_document): it appears while Claude writes it, the user edits it as it looks,
// both write without losing anything, and it is there again after a new start of the app (phase 2).
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send, splashGone } = require("./lib.cjs");
const { projectSession } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`, CREATE = "mcp__fluxgate_files__create_document";
const TEXT = `# 第三季度总结

收入比上季度**增长 18%**，主要来自 *新客户*。

## 数字

| 月份 | 收入 | 备注 |
| --- | ---: | --- |
| 七月 | 120 |  |
| 八月 | 135 | 促销 |
| 九月 | 160 | 新客户 |

## 下一步

- [ ] 给老客户发邮件
- [x] 核对发票

> 数据到 9 月 30 日。

1. 先看[报告](https://report.example/q3)
2. 再定预算

结尾一句。
`;

module.exports = async (ui) => {
  const DATA = process.env.FLUXGATE_STUDIO_USER_DATA, RUN = `${DATA}-run`, note = path.join(DATA, "dc-session.txt"), dir = path.join(RUN, "shop"), file = path.join(dir, "第三季度总结.md");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const until = (code, timeout = 15000) => ui.waitFor(code, { timeout }).catch(() => false);
  const disk = () => fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  const onDisk = async (done, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end; await ui.sleep(100)) if (done(disk() ?? "")) return true; return false; };
  const E = T("document-editor"), shown = `document.querySelector('${E} .cm-content')?.innerText ?? ""`;
  const status = () => ui.js(`document.querySelector('${T("document-status")}')?.textContent ?? null`);
  const line = (text) => `[...document.querySelectorAll('${E} .cm-line')].find((l) => l.textContent.includes(${JSON.stringify(text)}))`;
  /** A click at the end of the line with this text. */
  // The editor may draw its lines anew right after it was opened: then the mark is set again.
  const into = async (text) => { for (let i = 0; i < 10 && !(await ui.js(`!!document.querySelector('[data-dc="1"]')?.textContent.includes(${JSON.stringify(text)})`)); i++) { await ui.js(`(() => { document.querySelectorAll("[data-dc]").forEach((e) => e.removeAttribute("data-dc")); (${line(text)}).setAttribute("data-dc", "1"); })()`); await ui.sleep(250); } await ui.click('[data-dc="1"]'); await ui.press("End"); await ui.sleep(250); };
  const type = (text) => ui.win().webContents.insertText(text);

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    await goTo(ui, `/workbench/${fs.readFileSync(note, "utf8")}`);
    ui.check("after a new start the card is there, with its title", await until(`document.querySelector('${T("shown-file")}[data-document] ${T("shown-file-name")}')?.textContent === "第三季度总结"`));
    if (!(await until(seen(E), 5000))) await ui.click(T("shown-file-open"));
    ui.check("and the document with the last text", await until(`(${shown}).includes("最后的话")`), await ui.js(shown));
    await shot("dc-9-restart.png");
    return;
  }

  await loginFromWelcome(ui, "A");
  // The window is hidden; the page is to behave like one the user works in.
  const { debugger: devtools } = ui.win().webContents;
  if (!devtools.isAttached()) devtools.attach("1.3");
  await devtools.sendCommand("Emulation.setFocusEmulationEnabled", { enabled: true });
  await ui.js(`window.__links = []; Object.defineProperty(navigator.clipboard, "writeText", { value: async (t) => { window.__copied = t; } }), true`);
  const { sessionId } = await projectSession(ui, dir, { "README.md": "# Other\r\n\r\nplain\r\n" }, "default");
  fs.writeFileSync(note, sessionId);
  let turn = 0;
  const start = async (steps) => { const end = `END-${++turn}`; await gw({ messages: `play ${JSON.stringify({ main: [...steps, { text: `Done. ${end}` }] })}` }); await send(ui, `question ${turn}`); return end; };
  const ended = async (end) => { const ok = await until(`document.body.innerText.includes("${end}")`, 60000); await ui.sleep(700); return ok; };
  const events = async (kinds) => (await ui.api(`/api/v1/workbench/sessions/${sessionId}/events?limit=1000`)).body?.data?.events.filter((e) => kinds.includes(e.kind));

  // Written before the eyes of the user.
  let end = await start([{ tool: { name: CREATE, input: { title: "第三季度总结" } } }, { tool: { name: "Write", input: { file_path: file, content: TEXT }, chunks: 45, delay: 110 } }]);
  ui.check("the document opens beside the conversation", await until(seen(T("workbench-document-pane")), 20000));
  const C = `document.querySelector('${T("document-coming")} .cm-content')?.innerText ?? ""`;
  ui.check("the text appears while it is written", await until(`(${C}).includes("增长 18%") && !(${C}).includes("结尾一句")`, 20000) && disk() === null, await ui.js(C));
  ui.check("and says so", (await status()) === "Claude 正在写…", await status());
  await until(`(${C}).includes("八月")`);
  await shot("dc-1-writing.png");
  ui.check("no question to the user", await ended(end) && !(await ui.js(seen(T("workbench-approval-card")))));
  ui.check("then it is the document itself", await until(`(${shown}).includes("结尾一句")`) && disk() === TEXT);
  const look = await ui.js(`(() => { const q = (s) => document.querySelector('${E} ' + s); return { h1: q(".wb-doc-h1")?.textContent, strong: q(".wb-doc-strong")?.textContent, em: q(".wb-doc-em")?.textContent, link: q(".wb-doc-link")?.textContent, rows: document.querySelectorAll('${E} .wb-doc-table tr').length, checks: [...document.querySelectorAll('${E} .wb-doc-check')].map((c) => c.checked).join(), quote: q(".wb-doc-quote")?.textContent }; })()`);
  ui.check("no marks are in sight", JSON.stringify(look) === JSON.stringify({ h1: "第三季度总结", strong: "增长 18%", em: "新客户", link: "报告", rows: 4, checks: "false,true", quote: "数据到 9 月 30 日。" }), look);
  await shot("dc-2-document.png");

  // Closed by the user, right after Claude opened it: it stays closed.
  const closeTab = `[...document.querySelectorAll('.wb-pane-tabs [role="tab"], .wb-pane-tabs .wb-tabs__tab')].find((e) => /文档/.test(e.textContent))?.parentElement.querySelector(".wb-tabs__close")`;
  await ui.js(`(${closeTab})?.setAttribute("data-dc-close", "1")`);
  await ui.click("[data-dc-close]");
  ui.check("the panel closes", await until(`!(${seen(T("workbench-document-pane"))})`, 4000));
  await ended(await start([{ tool: { name: "Read", input: { file_path: path.join(dir, "README.md") } } }]));
  ui.check("and does not come back by itself", !(await ui.js(seen(T("workbench-document-pane")))));
  await ui.click(T("shown-file-open"));
  ui.check("the card opens it again", await until(`(${shown}).includes("结尾一句")`, 6000));

  // The user writes in it.
  await into("结尾一句");
  await type("我加的一句。");
  ui.check("what is typed is saved by itself", await onDisk((t) => t.endsWith("结尾一句。我加的一句。\n")), disk());
  ui.check("nothing else of the file changed", disk() === TEXT.replace("结尾一句。", "结尾一句。我加的一句。"));
  ui.check("saved", await until(`document.querySelector('${T("document-status")}').textContent === "已保存"`));
  await into("收入比上季度");
  await ui.press("Home");
  for (let i = 0; i < 8; i++) await ui.press("Right");
  await ui.sleep(200);
  ui.check("inside bold words their marks show", (await ui.js(`(${line("收入比上季度")}).textContent`)).includes("**增长 18%**"));
  await shot("dc-3-marks.png");
  await ui.click(`${E} .wb-doc-check`);
  ui.check("a check box is ticked", await onDisk((t) => t.includes("- [x] 给老客户发邮件")));
  await ui.js(`[...document.querySelectorAll('${E} .wb-doc-table td')].find((c) => c.textContent === "135").setAttribute("data-cell", "a")`);
  await ui.click('[data-cell="a"]');
  ui.check("a click on a cell edits that cell", await until(`document.activeElement?.classList.contains("wb-doc-cell") && document.activeElement.value === "135"`, 4000));
  await shot("dc-4-cell.png");
  await type("140|x");
  await ui.press("Tab");
  ui.check("Tab goes to the next cell", await until(`document.activeElement?.classList.contains("wb-doc-cell") && document.activeElement.value === "促销"`, 4000), await ui.js("document.activeElement?.value ?? document.activeElement?.className"));
  await ui.press("Escape");
  ui.check("only the cell changed on disk", await onDisk((t) => t.includes("| 八月 | 140\\|x | 促销 |")), disk());
  await ui.click(`${E} .wb-doc-table [data-at="1:2"]`);
  await type("空格也能写");
  await ui.press("Enter");
  ui.check("an empty cell can be filled", await onDisk((t) => /\| 七月 \| 120 \|\s+空格也能写\s+\|/.test(t)), disk());
  // A change on disk while a cell is open does not take the cell away; Ctrl+S in it saves both.
  await ui.click(`${E} .wb-doc-table [data-at="3:2"]`);
  await type("老客户");
  fs.writeFileSync(file, disk().replace("核对发票", "核对所有发票"));
  await ui.sleep(4500);
  ui.check("the open cell stays", await ui.js(`document.activeElement?.classList.contains("wb-doc-cell") && document.activeElement.value === "老客户"`));
  await ui.press("S", { modifiers: ["control"] });
  ui.check("Ctrl+S in a cell saves it, and the other change is kept", await onDisk((t) => t.includes("| 九月 | 160 | 老客户 |") && t.includes("核对所有发票")), disk());
  // The save of a sentence meets a change of the same table while a cell is being typed in: all three are kept.
  await into("数据到 9 月");
  await type("请核对。");
  fs.writeFileSync(file, disk().replace("| 七月 | 120 |", "| 七月 | 121 |"));
  await ui.click(`${E} .wb-doc-table [data-at="3:2"]`, { settle: 40 });
  await type("回头客");
  // The cell stays open now, whether the merge came before or after the words: they are in the text once it is left.
  await ui.sleep(2500);
  ui.check("the cell is still open after the merge", await ui.js(`document.activeElement?.classList.contains("wb-doc-cell") && document.activeElement.value === "回头客"`), await ui.js("document.activeElement?.value ?? document.activeElement?.className"));
  await ui.press("Enter");
  ui.check("typed in a cell while the text is merged: nothing is lost", await onDisk((t) => t.includes("请核对。") && t.includes("| 七月 | 121 |") && t.includes("| 九月 | 160 | 回头客 |")), disk());
  // Letter by letter in a cell while the sentence written just before saves itself, first alone, then with a change of the same table.
  for (const [words, cell, theirs] of [["abcdefghijklmnop", "2:2", null], ["qrstuvwxyzabcdef", "3:2", ["| 121 |", "| 122 |"]]]) {
    await into("数据到 9 月");
    await type("好。");
    await ui.click(`${E} .wb-doc-table [data-at="${cell}"]`, { settle: 40 });
    for (const [n, letter] of [...words].entries()) { await type(letter); if (n === 1 && theirs) fs.writeFileSync(file, disk().replace(...theirs)); await ui.sleep(150); } await ui.press("Enter");
    ui.check(`slow typing in a cell goes on while the text is saved${theirs ? " and merged" : ""}`, await onDisk((t) => new RegExp(`^\\|.*\\| +${words} *\\|$`, "m").test(t) && (!theirs || t.includes(theirs[1]))), disk());
  }
  await into("先看");
  await ui.click('[data-tool="heading"]');
  ui.check("a button formats the line", await onDisk((t) => /^# 1\. 先看/m.test(t)), disk());
  for (const type of ["keyDown", "keyUp"]) ui.win().webContents.sendInputEvent({ type, keyCode: "Z", modifiers: [process.platform === "darwin" ? "meta" : "control"] });
  ui.check("and Ctrl+Z takes it back", await onDisk((t) => /^1\. 先看/m.test(t)));
  ui.check("the card says that the user changed it", await until(`document.querySelector('${T("shown-file-about")}').textContent === "你有改动"`, 4000));

  // Claude changes another place while the user types.
  await into("结尾一句");
  const before = disk();
  end = await start([{ tool: { name: "Read", input: { file_path: file } } }, { wait: 1, tool: { name: "Edit", input: { file_path: file, old_string: "# 第三季度总结", new_string: "# 第三季度总结（修订）" } } }]);
  await until(`document.querySelectorAll('${T("workbench-transcript")}').length > 0`);
  ui.check("a small change by Claude comes in", await ended(end) && await until(`(${shown}).includes("（修订）")`, 6000) && disk() === before.replace("总结", "总结（修订）"), disk());
  ui.check("Claude had been told once that the user edited it", JSON.stringify((await events(["file.edited"])).map((e) => e.payload.seen)) === "[false,true]", await events(["file.edited"]));
  await into("我加的一句");
  await type("同时写。");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("数据到 9 月", "数据截至 9 月"));
  ui.check("both changes in different places are kept", await onDisk((t) => t.includes("数据截至 9 月") && t.includes("同时写。")) && await until(`(${shown}).includes("数据截至") && (${shown}).includes("同时写。")`), disk());

  // The same place: the user decides.
  await into("我加的一句");
  await type("我的版本");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("结尾一句。", "结尾别的。"));
  ui.check("the same place: the user is asked", await until(seen(T("document-conflict")), 8000));
  ui.check("nothing was written over", disk().includes("结尾别的。") && !disk().includes("我的版本"));
  await shot("dc-5-conflict.png");
  await ui.click(T("document-mine"));
  ui.check("mine is kept", await onDisk((t) => t.includes("我的版本") && !t.includes("结尾别的")), disk());

  // A whole new text over changes Claude has not seen is refused; what it had written is not lost at the end of the turn.
  const kept = disk();
  end = await start([{ tool: { name: "Write", input: { file_path: file, content: "# 全新\n\n别的内容。\n" }, chunks: 8, delay: 60 } }]);
  ui.check("the changes of the user are not written over", await ended(end) && disk() === kept, disk());
  ui.check("the refused text is offered", await until(seen(T("document-unsaved")), 5000));
  await shot("dc-6-unsaved.png");
  await ui.click(T("document-keep-text"));
  ui.check("and saved on request", await onDisk((t) => t === "# 全新\n\n别的内容。\n") && await until(`(${shown}).includes("别的内容")`), disk());
  await into("别的内容");
  for (const type of ["keyDown", "keyUp"]) ui.win().webContents.sendInputEvent({ type, keyCode: "Z", modifiers: [process.platform === "darwin" ? "meta" : "control"] });
  ui.check("Ctrl+Z brings back what was there before", await onDisk((t) => t === kept), disk());
  for (const type of ["keyDown", "keyUp"]) ui.win().webContents.sendInputEvent({ type, ...(process.platform === "darwin" ? { keyCode: "Z", modifiers: ["meta", "shift"] } : { keyCode: "Y", modifiers: ["control"] }) });
  await onDisk((t) => t.startsWith("# 全新"));
  ui.check("the offer is gone", await until(`!document.querySelector('${T("document-unsaved")}')`, 4000));

  // A message goes only after the text is on disk.
  await into("别的内容");
  await type("最后的话。");
  end = await start([{ tool: { name: "Read", input: { file_path: file } } }]);
  await ended(end);
  ui.check("Claude reads what was typed just before", JSON.stringify((await events(["tool.result"])).at(-1).payload).includes("最后的话。"));

  // Line ends of a file in the Files panel.
  ui.win().setContentSize(900, 800);
  await ui.sleep(900);
  // As a user goes there: the wheel, so that the conversation stops following its end.
  for (let k = 0; k < 8; k++) { ui.win().webContents.sendInputEvent({ type: "mouseWheel", x: 620, y: 300, deltaX: 0, deltaY: 400, canScroll: true }); await ui.sleep(100); }
  await ui.sleep(500);
  await ui.click(T("shown-file-open"));
  await until(seen(E), 5000);
  await ui.sleep(700);
  await shot("dc-7-narrow.png");
  ui.check("narrow: the text is inside the panel", await ui.js(`(() => { const p = document.querySelector('${T("workbench-document-pane")}').getBoundingClientRect(); return p.width > 280 && [...document.querySelectorAll('${T("workbench-document-pane")} button, ${E}')].every((b) => b.getBoundingClientRect().right <= p.right + 1); })()`));
  ui.check("no error of the page", !ui.errors?.length, ui.errors);
};
