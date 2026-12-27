// Files Claude puts into the conversation (send_file): pictures large, other files as a card that opens them. Phase 2:
// after a new start of the app.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send, splashGone } = require("./lib.cjs");
const { projectSession } = require("./project.cjs");

const CAPTION = "第三季度的图和报告 <b>粗</b>", TOOL = "mcp__fluxgate_files__send_file";
const T = (id) => `[data-testid="${id}"]`;
const chart = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500"><rect width="900" height="500" fill="#1d2230"/><g fill="#d97757"><rect x="80" y="260" width="120" height="180"/><rect x="260" y="200" width="120" height="240"/><rect x="440" y="140" width="120" height="300"/><rect x="620" y="70" width="120" height="370"/></g></svg>`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, note = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "sf-session.txt"), dir = path.join(RUN, "shop");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const size = async (w, h) => { ui.win().setContentSize(w, h); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const until = (code, timeout = 20000) => ui.waitFor(code, { timeout }).catch(() => false);
  const names = () => ui.js(`[...document.querySelectorAll('${T("shown-file-name")}')].map((e) => e.textContent)`);
  const drawn = `document.querySelector('${T("shown-files")} img')?.naturalWidth === 900`;
  const card = (name) => `[...document.querySelectorAll('${T("shown-file")}')].find((c) => c.textContent.includes(${JSON.stringify(name)}))`;
  const mark = async (name, part, id) => { await ui.js(`(${card(name)}).querySelector('${T(part)}').setAttribute("data-sf", "${id}")`); return `[data-sf="${id}"]`; };
  const shownName = () => ui.js(`document.querySelector(".wb-preview-filename")?.textContent ?? null`);
  const look = async (name) => { await ui.js(`document.querySelector('${T("shown-files")}')?.scrollIntoView({ block: "center" })`); await ui.sleep(600); await shot(name); };

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    await goTo(ui, `/workbench/${fs.readFileSync(note, "utf8")}`);
    ui.check("after a new start the picture and the cards are there", await until(drawn) && (await names()).join() === "报告.html,table.docx", await names());
    ui.check("a file deleted since says so and has no button", await until(`(${card("table.docx")}).dataset.gone === "true" && !(${card("table.docx")}).querySelector("button")`, 8000));
    await look("sf-6-restart.png");
    return;
  }

  await loginFromWelcome(ui, "A");
  await ui.js(`Object.defineProperty(navigator.clipboard, "writeText", { value: async (t) => { window.__copied = t; } }), true`);
  const { sessionId } = await projectSession(ui, dir, { "chart.svg": chart, "报告.html": "<!doctype html><title>r</title><h1>Report of the quarter</h1>", "table.docx": "PK mock", ".env": "KEY=canary-5521" }, "default");
  fs.writeFileSync(note, sessionId);
  let turn = 0;
  const play = async (steps) => {
    const end = `END-${++turn}`;
    await gw({ messages: `play ${JSON.stringify({ main: [...steps, { text: `Done. ${end}` }] })}` });
    await send(ui, `question ${turn}`);
    const ok = await until(`document.body.innerText.includes("${end}")`, 60000);
    await ui.sleep(900);
    return ok;
  };
  const give = (input, more = {}) => ({ ...more, tool: { name: TOOL, input } });

  ui.check("the turn ends without a question to the user", await play([give({ files: ["chart.svg", "报告.html", "table.docx"], caption: CAPTION }, { text: "The chart and the report:" })]) && !(await ui.js(seen(T("workbench-approval-card")))));
  ui.check("the picture is in the conversation at its full size", await until(drawn));
  ui.check("the other files are cards", (await names()).join() === "报告.html,table.docx", await names());
  ui.check("the caption is text", (await ui.js(`document.querySelector('${T("shown-files-caption")}').textContent`)) === CAPTION);
  const at = await ui.js(`(() => { const s = document.querySelector('${T("shown-files")}').getBoundingClientRect(), i = document.querySelector('${T("shown-files")} img').getBoundingClientRect(), end = [...document.querySelectorAll('.wb-md')].find((e) => e.textContent.includes("END-1")).getBoundingClientRect(); return { above: s.bottom <= end.top, inside: i.right <= s.right + 1, width: i.width, folded: !!document.querySelector('${T("workbench-tool-group")} ${T("shown-files")}') }; })()`);
  ui.check("above the words that follow, not folded away, large and inside the column", at.above && at.inside && at.width > 400 && !at.folded, at);
  ui.check("the step has words, not the name of the tool", !(await ui.js(`document.querySelector('${T("workbench-transcript")}').innerText`)).includes("send_file"));
  await look("sf-1-files.png");
  ui.check("every control is at least 32 px high", await ui.js(`[...document.querySelectorAll('${T("shown-file")} button')].every((b) => b.getBoundingClientRect().height >= 32)`));
  const results = async () => JSON.stringify((await ui.api(`/api/v1/workbench/sessions/${sessionId}/events?limit=500`)).body?.data?.events.filter((e) => /^tool\.(result|completed)$/.test(e.kind)));
  const model = await results();
  ui.check("the model got words, not the picture", model.includes("Shown to the user: chart.svg") && !/"type":"image"/.test(model));

  await ui.click(await mark("报告.html", "shown-file-open", "open"));
  await until(`document.querySelector(".wb-preview-filename")?.textContent === "报告.html"`, 10000);
  ui.check("Open shows the file beside the conversation", (await shownName()) === "报告.html", await shownName());
  await ui.sleep(1200);
  await shot("sf-2-open.png");
  const isWord = (f) => path.resolve(f).toLowerCase() === path.join(dir, "table.docx").toLowerCase(), word = await mark("table.docx", "shown-file-open", "word");
  ui.check("a Word file: the button says that it opens", (await ui.js(`document.querySelector('${word}').textContent.trim()`)) === "打开");
  await ui.click(word);
  await ui.sleep(1200);
  ui.check("one click opens it in its own program", ui.launched.length === 1 && isWord(ui.launched[0]) && !(await ui.js(seen(T("shown-file-stuck")))), ui.launched);
  let before = ui.revealed.length;
  await ui.click(await mark("table.docx", "shown-file-more", "word-more"));
  await until(seen(T("shown-file-reveal")), 4000);
  await ui.sleep(300);
  await shot("sf-2-word-menu.png");
  await ui.click(T("shown-file-reveal"));
  await ui.sleep(700);
  ui.check("its folder is in the menu", ui.revealed.length === before + 1 && isWord(ui.revealed.at(-1)) && ui.launched.length === 1, ui.revealed);
  before = ui.revealed.length;
  ui.pick.openPath = "No application is associated with the specified file for this operation.";
  await ui.click(word);
  ui.check("no program for it: said at the card, in words that help", await until(seen(T("shown-file-stuck")), 5000) && /WPS/.test(await ui.js(`document.querySelector('${T("shown-file-stuck")}').textContent`)));
  ui.check("and the folder is shown", ui.launched.length === 2 && ui.revealed.length === before + 1 && isWord(ui.revealed.at(-1)), ui.revealed);
  await look("sf-2-no-program.png");
  await size(900, 800);
  await look("sf-2-no-program-900.png");
  ui.check("narrow: the words are whole", await ui.js(`(() => { const p = document.querySelector('${T("shown-file-stuck")}'), c = p.closest('${T("shown-file")}').getBoundingClientRect(), r = p.getBoundingClientRect(); return p.scrollWidth <= p.clientWidth + 1 && r.right <= c.right && r.bottom <= c.bottom; })()`));
  ui.pick.openPath = "";
  await ui.click(word);
  await ui.sleep(700);
  ui.check("it opens at the next try and the words go", ui.launched.length === 3 && !(await ui.js(seen(T("shown-file-stuck")))));
  await size(1440, 900);
  await ui.click(await mark("报告.html", "shown-file-more", "more"));
  await until(seen(T("shown-file-copy")), 4000);
  await ui.sleep(300);
  await shot("sf-3-menu.png");
  await ui.click(T("shown-file-copy"));
  await ui.sleep(500);
  ui.check("copy the path", path.resolve((await ui.js("window.__copied")) ?? "").toLowerCase() === path.join(dir, "报告.html").toLowerCase(), await ui.js("window.__copied"));
  await ui.click(`${T("shown-files")} ${T("workbench-tool-image")}`);
  await ui.sleep(700);
  ui.check("a click enlarges the picture", await ui.js(`[...document.querySelectorAll('[role="dialog"] img')].some((i) => i.naturalWidth === 900)`));
  await shot("sf-4-large.png");
  await ui.press("Escape");
  await ui.sleep(500);
  await ui.click('[data-panel-close], [data-pane-close]').catch(() => {});

  if (!(await ui.js(seen('[data-detail-section="outputs"]')))) await ui.click('[aria-label="显示详情"]').catch(() => {});
  await ui.sleep(1200);
  const listed = await ui.js(`[...document.querySelectorAll('[data-detail-section="outputs"] .wb-row-name')].map((e) => e.textContent)`);
  ui.check("the output list has them, each once", ["chart.svg", "报告.html", "table.docx"].every((n) => listed.filter((l) => l === n).length === 1), listed);

  await play([give({ files: [".env", "报告.html"] })]);
  ui.check("a file with secrets is refused and nothing of the call is shown", (await names()).length === 2 && /cannot be shown/.test(await results()));
  await size(900, 800);
  await look("sf-5-narrow.png");
  ui.check("narrow: nothing wider than the column", await ui.js(`[...document.querySelectorAll('${T("shown-file")}, ${T("shown-files")} img')].every((e) => e.getBoundingClientRect().right <= e.closest('${T("shown-files")}').getBoundingClientRect().right + 1)`));
  const html = await ui.js("document.documentElement.outerHTML");
  ui.check("no secret in the window", !html.includes("canary-5521"));
  fs.rmSync(path.join(dir, "table.docx"));
};
