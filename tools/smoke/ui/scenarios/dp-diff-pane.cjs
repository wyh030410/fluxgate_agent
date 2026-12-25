// The diff pane: colours of the language, markup in a file stays text, a diff of 5000 lines stays usable.
const fs = require("node:fs");
const path = require("node:path");
const { loginFromWelcome, openPanel, seen, send } = require("./lib.cjs");
const T = (id) => `[data-testid="${id}"]`;

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  await loginFromWelcome(ui, "A");
  const cwd = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "dp-project");
  fs.mkdirSync(cwd);
  const file = (name) => path.join(cwd, name);
  const big = (n) => `${Array.from({ length: 2500 }, (_, i) => `export const v${i} = { id: ${i + n}, name: "row <${i}>" }; // ${n}`).join("\n")}\n`;
  fs.writeFileSync(file("a.ts"), "const a = 1;\nconst html = 'x';\n/* one\n two */\n");
  for (const name of ["big.ts", "big.txt"]) fs.writeFileSync(file(name), big(0));

  await ui.click(T("shell-mode-code"));
  await ui.sleep(400);
  await ui.click(T("workbench-draft-folder"));
  ui.pickFolder(cwd);
  await ui.click(T("workbench-draft-choose-folder"));
  await ui.sleep(1500);
  await shot("dp-draft.png");
  await send(ui, "first");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  // Without Git the pane shows what changed since it was opened.
  await openPanel(ui, "diff");
  await ui.waitFor(seen(T("diff-empty-state")), { timeout: 20000 });
  fs.writeFileSync(file("a.ts"), "const a = 2;\nconst html = '<script>window.__bad = 1</script>';\n/* one\n three */\n");
  for (const name of ["big.ts", "big.txt"]) fs.writeFileSync(file(name), big(1));
  await ui.click(T("diff-refresh-btn"));
  await ui.waitFor(seen(T("diff-file-item")), { timeout: 20000 });
  const pick = async (name) => {
    await ui.js(`[...document.querySelectorAll('${T("diff-file-item")}')].find((e) => e.innerText.includes(${JSON.stringify(name)})).setAttribute("data-dp", ${JSON.stringify(name)})`);
    await ui.click(`[data-dp="${name}"]`);
  };
  await pick("a.ts");
  await ui.waitFor(`document.querySelectorAll(".wb-diff-line-code [class^=tok-]").length > 4`, { timeout: 10000 }).catch(() => {});
  await ui.sleep(500);
  await shot("dp-colours.png");
  const now = await ui.js(`({ lines: [...document.querySelectorAll(".wb-diff-line-code")].map((c) => c.innerText), tokens: new Set([...document.querySelectorAll(".wb-diff-line-code [class^=tok-]")].map((e) => e.className)).size, comment: [...document.querySelectorAll(".wb-diff-line-code")].filter((c) => c.querySelector(".tok-comment")).map((c) => c.innerText.trim()), script: !!document.querySelector(".wb-diff-line-code script"), bad: window.__bad ?? null })`);
  ui.check("a .ts diff has colours, also in the second line of a comment", now.tokens >= 3 && now.comment.includes("three */"), now);
  ui.check("markup in the file is text", now.lines.some((l) => l.includes("<script>window.__bad = 1</script>")) && !now.script && now.bad === null, now.lines);

  // Two files with the same 5000 changed lines, one of them in a language without colours, for comparison.
  const watch = () => ui.js(`(() => { clearTimeout(window.__t); window.__gaps = []; let last = performance.now(); const tick = () => { const now = performance.now(); window.__gaps.push(now - last); last = now; window.__t = setTimeout(tick, 0); }; tick(); })()`);
  const longest = () => ui.js(`(() => { clearTimeout(window.__t); return Math.round(Math.max(...window.__gaps)); })()`);
  const open = async (name) => {
    await watch();
    await pick(name);
    await ui.waitFor(`document.querySelector('${T("diff-active-file-path")}')?.textContent === ${JSON.stringify(name)} && document.querySelectorAll(".wb-diff-line-code").length >= 5000`, { timeout: 30000 });
    await ui.sleep(1500);
    return longest();
  };
  // By turns, and the quicker one of each counts: a busy computer slows down single openings.
  const all = { plain: [], coloured: [] };
  for (const [kind, name] of [["plain", "big.txt"], ["coloured", "big.ts"], ["plain", "big.txt"], ["coloured", "big.ts"]]) {
    all[kind].push(await open(name));
    if (all.coloured.length < 2) { await pick("a.ts"); await ui.sleep(500); }
  }
  const plain = Math.min(...all.plain), coloured = Math.min(...all.coloured);
  // Whatever is added anywhere (a reply, a menu, colours) must not style the whole page anew, as `body:has(...) .x` makes it.
  const added = await ui.js(`(() => { const e = document.createElement("span"); e.textContent = "x"; const t = performance.now(); document.querySelector('${T("diff-active-file-path")}').parentElement.append(e); document.querySelector(".wb-diff-hunk").getBoundingClientRect(); const ms = Math.round(performance.now() - t); e.remove(); return ms; })()`);
  ui.check("something added to a page with a long diff costs little", added < 200, added);
  await watch();
  const box = await ui.rect(T("diff-hunks-container"));
  const wheel = async (deltaY, times) => { for (let i = 0; i < times; i++) { ui.win().webContents.sendInputEvent({ type: "mouseWheel", x: Math.round(box.x + 80), y: Math.round(box.y + 200), deltaX: 0, deltaY }); await ui.sleep(100); } };
  await wheel(-600, 10);
  const scrolling = await longest();
  await ui.sleep(400);
  await shot("dp-big.png");
  const visible = await ui.js(`(() => { const v = document.querySelector('${T("diff-hunks-container")}').getBoundingClientRect(); const lines = [...document.querySelectorAll(".wb-diff-line-code")].filter((c) => { const r = c.getBoundingClientRect(); return r.bottom > v.top && r.top < v.bottom; }); return { font: getComputedStyle(document.querySelector(".wb-diff-line-code")).fontFamily === getComputedStyle(document.querySelector(".wb-diff-line")).fontFamily, shown: lines.length, coloured: lines.filter((c) => c.querySelector(".tok-keyword")).length, scrolled: document.querySelector('${T("diff-hunks-container")}').scrollTop }; })()`);
  const times = { ...all, scrolling, visible };
  ui.check("5000 changed lines: the lines in view have colours after scrolling, without long pauses", visible.scrolled > 1000 && visible.shown > 10 && visible.coloured === visible.shown && scrolling < 250, times);
  ui.check("5000 changed lines open in a time near to that without colours, and in the font of the pane", coloured < plain + 500 && visible.font, times);
};
