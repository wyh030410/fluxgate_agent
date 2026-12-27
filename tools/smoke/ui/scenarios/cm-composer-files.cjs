// "@" over a whole project (more than 5000 files, folders, subagents), files dropped anywhere on the chat or the start
// page, a file that cannot be added, and /memory of a project.
const fs = require("node:fs");
const path = require("node:path");
const { gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");

module.exports = async (ui) => {
  const id = (name) => `[data-testid="${name}"]`, INPUT = id("workbench-composer-input"), MENU = id("workbench-mention-menu");
  const dir = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name, times = 2) => { for (let i = 0; i < times; i++) { await ui.screenshot(path.join(dir, name)); if (times > 1) await ui.sleep(300); } };
  const value = () => ui.js(`document.querySelector('${INPUT}').value`);
  const clear = async () => { await ui.click(INPUT); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  const found = () => ui.js(`[...document.querySelectorAll('${MENU} [data-mention-path]')].map((e) => [e.dataset.mentionPath, e.dataset.mentionType])`);
  const search = async (text, want) => {
    await clear();
    await ui.type(text);
    return !!(await ui.waitFor(`[...document.querySelectorAll('${MENU} [data-mention-path]')].some((e) => e.dataset.mentionPath === ${JSON.stringify(want)})`, { timeout: 12000 }).catch(() => false));
  };
  const project = path.join(dir, "big project");
  fs.rmSync(project, { recursive: true, force: true });
  fs.mkdirSync(path.join(project, "zz deep", "inner"), { recursive: true });
  for (let d = 0; d < 52; d++) {
    fs.mkdirSync(path.join(project, `dir${d}`));
    for (let f = 0; f < 100; f++) fs.writeFileSync(path.join(project, `dir${d}`, `file-${d}-${f}.txt`), "x");
  }
  fs.writeFileSync(path.join(project, "zz deep", "inner", "very-last.md"), "LAST-FILE-CONTENT");
  fs.writeFileSync(path.join(project, "CLAUDE.md"), "# Memory of this project\n");
  fs.writeFileSync(path.join(project, "alpha-notes.txt"), "x");
  const note = path.join(dir, "note.txt");
  fs.writeFileSync(note, "dropped");

  await loginFromWelcome(ui, "A");
  await gw({ record: "1" });

  // A file that cannot be added says what to do instead, readable to the last word.
  const zip = path.join(dir, "the files of the whole quarter and more.zip"), wide = ui.win().getContentSize();
  fs.writeFileSync(zip, Buffer.from([0x50, 0x4b, 3, 4, 20, 0, 0, 0, 0, 0, 0, 0]));
  ui.win().setContentSize(900, 640);
  await ui.sleep(700);
  const language = async (lang) => {
    await ui.click(id("sidebar-account-btn"));
    await ui.sleep(800);
    await ui.click(id("account-menu-settings"));
    await ui.waitFor(seen(id("settings-dialog")), { timeout: 8000 });
    await ui.js(`document.querySelector('${id("settings-tab-general")}').scrollIntoView({ block: "center" })`);
    await ui.sleep(300);
    await ui.click(id("settings-tab-general"));
    await ui.sleep(500);
    await ui.js(`document.querySelector('${id(`settings-ui-lang-${lang}`)}').scrollIntoView({ block: "center" })`);
    await ui.click(id(`settings-ui-lang-${lang}`));
    await ui.sleep(500);
    await ui.click(id("settings-dialog-close"));
    await ui.waitFor(`!document.querySelector('${id("settings-dialog")}')`, { timeout: 8000 });
    await ui.sleep(300);
  };
  await ui.dropFiles(".wb-draft", [zip, note]);
  await ui.waitFor(seen(id("workbench-attachment-error")), { timeout: 8000 });
  for (const [lang, want] of [["zh", "这种文件不能直接添加。把它放进一个文件夹，在 Code 里选这个文件夹"], ["en", "This file cannot be added. Put it in a folder and choose that folder in Code"]]) {
    if (lang === "en") await language("en");
    const chip = await ui.js(`(() => {
      const e = document.querySelector('${id("workbench-attachment-error")} .wb-composer__chip-error'), list = document.querySelector('${id("workbench-attachments")}'), l = list.getBoundingClientRect(), r = document.createRange();
      r.selectNodeContents(e);
      return { text: e.textContent, whole: [...r.getClientRects()].every((b) => b.left >= l.left - 1 && b.right <= l.right + 1 && b.top >= l.top - 1 && b.bottom <= l.bottom + 1), over: list.scrollWidth - list.clientWidth, page: document.documentElement.scrollWidth - innerWidth };
    })()`);
    await shot(`cm-refused-${lang}.png`);
    ui.check(`a refused file says what to do, in full (${lang}, 900 px)`, chip.text === want && chip.whole && chip.over <= 0 && chip.page <= 0, chip);
  }
  await language("zh");
  const sheet = path.join(dir, "prices.xlsx"), zipped = new (require("jszip"))();
  zipped.file("xl/workbook.xml", '<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="One" sheetId="1" r:id="rId1"/></sheets></workbook>');
  zipped.file("xl/_rels/workbook.xml.rels", '<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');
  zipped.file("xl/worksheets/sheet1.xml", '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>SHEET-CELL</t></is></c><c r="B1"><v>42</v></c></row></sheetData></worksheet>');
  zipped.file("[Content_Types].xml", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>');
  fs.writeFileSync(sheet, await zipped.generateAsync({ type: "nodebuffer" }));
  await ui.dropFiles(".wb-draft", [sheet]);
  await ui.sleep(500), await shot("cm-excel.png", 1);
  ui.check("an Excel file is attached", !!(await ui.waitFor(`[...document.querySelectorAll('${id("workbench-attachment-ready")}')].some((e) => e.innerText.includes("prices"))`, { timeout: 10000 }).catch(() => false)), await ui.js(`document.querySelector('${id("workbench-attachments")}')?.innerText`));
  while (await ui.js(`!!document.querySelector('${id("workbench-attachments")} button')`)) { await ui.click(`${id("workbench-attachments")} button`); await ui.sleep(400); }
  ui.win().setContentSize(...wide);
  await ui.sleep(700);
  await ui.click(id("shell-mode-code"));
  await ui.sleep(500);
  ui.pickFolder(project);
  await ui.click(id("workbench-draft-folder"));
  await ui.sleep(400);
  if (await ui.js(seen(id("workbench-draft-choose-folder")))) await ui.click(id("workbench-draft-choose-folder"));
  await ui.waitFor(`document.querySelector('${id("workbench-draft-folder")}')?.innerText.includes("big pr") || document.querySelector('${id("workbench-draft-folder")}')?.value?.includes("big project")`, { timeout: 10000 });

  ui.check("@ on the start page searches the project", await search("@very", "zz deep/inner/very-last.md"), await found().catch(() => null));
  await shot("cm-mention-start.png");
  await clear();
  await ui.dropFiles(".wb-draft", [note], { drop: false });
  // Looked at before the picture: the sign goes 600 ms after the last movement of the file.
  ui.check("the start page shows where files land", await ui.js(seen(id("workbench-drop-overlay"))));
  await shot("cm-drop-start.png", 1);
  await ui.dropFiles(".wb-draft", [note]);
  ui.check("a file dropped beside the box is attached", !!(await ui.waitFor(`document.querySelector('${id("workbench-composer")}').innerText.includes("note.txt")`, { timeout: 8000 }).catch(() => false)));
  await send(ui, "start here");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  await skipTour(ui);
  await ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 30000 });

  ui.check("the last of 5200 files is found", await search("look at @very-la", "zz deep/inner/very-last.md"), await found().catch(() => null));
  await shot("cm-mention.png");
  await ui.press("Enter");
  ui.check("a path with a space is quoted", (await value()).startsWith('look at @"zz deep/inner/very-last.md"'), await value());
  await ui.sleep(300);
  await ui.press("Enter");
  const got = await (async () => { for (let i = 0; i < 100; i++) { const r = await gwRequests(), hit = (r.requests ?? r).find((e) => e.kind === "main" && e.userText?.includes("look at")); if (hit) return hit; await ui.sleep(300); } })();
  ui.check("the message names the file", /very-last\.md/.test(got?.userText ?? ""), got ?? { box: await value(), menu: await found().catch(() => null), focus: await ui.js("document.activeElement?.dataset.testid ?? document.activeElement?.tagName") });
  await ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 30000 });
  // A chosen mention is finished: the next Enter sends, and what is typed after it stays.
  const idle = () => ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 30000 });
  const sent = async (text) => { for (let i = 0; i < 20; i++) { if ((await gwRequests()).some((e) => e.kind === "main" && e.userText?.includes(text))) return true; await ui.sleep(300); } return false; };
  for (const [n, query, file, mention, more] of [[1, "@alpha-n", "alpha-notes.txt", "@alpha-notes.txt", ""], [2, "@alpha-n", "alpha-notes.txt", "@alpha-notes.txt", "and explain it"], [3, "@very-la", "zz deep/inner/very-last.md", '@"zz deep/inner/very-last.md"', "please"]]) {
    await search(`see${n} ${query}`, file);
    await ui.press("Enter");
    if (more) await ui.sleep(50), await ui.type(more);
    await ui.press("Enter");
    ui.check(`chosen, then Enter at once sends the whole text (${n})`, await sent(`see${n} ${mention}${more && ` ${more}`}`) && (await value()) === "", { box: await value(), menu: await found().catch(() => null) });
    await ui.sleep(300), await idle();
  }
  // Results of an earlier text are not chosen for the text that stands there now.
  await search("see4 @alpha-n", "alpha-notes.txt");
  await ui.type("x and more", { gap: 1 });
  await ui.press("Enter");
  ui.check("Enter does not choose what no longer fits", await sent("see4 @alpha-nx and more"), await value());
  await ui.sleep(300), await idle();
  ui.check("folders are offered", await search("@zz", "zz deep") && (await found()).some(([p, t]) => p === "zz deep" && t === "dir"), await found().catch(() => null));
  await shot("cm-mention-folder.png");
  await clear();
  await ui.type("@expl");
  await ui.sleep(900);
  ui.check("subagents are offered", (await found().catch(() => [])).some(([p, t]) => t === "agent" && /Explore/.test(p)), await found().catch(() => null));
  await shot("cm-mention-agent.png");
  await clear();

  await ui.js(`document.querySelector('${id("workbench-message-assistant")}').scrollIntoView({ block: "center" })`), await ui.sleep(500);
  await ui.dropFiles(id("workbench-message-assistant"), [note], { drop: false });
  ui.check("the chat shows where files land", await ui.js(seen(id("workbench-drop-overlay"))));
  await shot("cm-drop.png", 1);
  await ui.dropFiles(id("workbench-message-assistant"), [note]);
  ui.check("a file dropped on the conversation is attached", !!(await ui.waitFor(seen(id("workbench-attachment-ready")), { timeout: 8000 }).catch(() => false)));
  ui.check("and the overlay goes away", !(await ui.js(seen(id("workbench-drop-overlay")))));
  await ui.dropFiles(id("workbench-sidebar"), [note]);
  await ui.sleep(500);
  ui.check("a file dropped elsewhere does not leave the app", await ui.js(`!!document.querySelector('${INPUT}')`));

  await clear();
  await ui.type("/memory");
  await ui.press("Enter");
  await ui.sleep(1500);
  await shot("cm-memory.png");
  ui.check("/memory opens the project's memory", await ui.js(`[...document.querySelectorAll('[role="dialog"]')].some((e) => /MEMORY\\.md/.test(e.textContent) && e.querySelector("[data-instructions]"))`), await ui.js(`document.querySelector('[role="dialog"]')?.textContent`));
  ui.check("the attached file stays for the next message", await ui.js(`document.querySelector('${id("workbench-composer")}').innerText.includes("note.txt")`));
};
