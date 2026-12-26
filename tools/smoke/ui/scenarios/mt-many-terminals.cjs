// Eight terminals with much output in one session: coming back to it does not hold up the window, and nothing of their
// text is gone, whichever of them is looked at first.
const path = require("node:path");
const { goTo, loginFromWelcome, openPanel, skipTour } = require("./lib.cjs");
const { projectSession } = require("./project.cjs");
const T = (id) => `[data-testid="${id}"]`, SHOWN = `.wbt-view:not([style*="none"])`, LINES = 1500;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "a.txt": "a\n" });
  await skipTour(ui);
  await openPanel(ui, "terminal");
  // One string: a long line goes on in the next row, wherever that breaks a word.
  const TEXT = `(document.querySelector('${SHOWN} .xterm-rows')?.innerText ?? "").replace(/\\n/g, "").replace(/\\u00a0/g, " ")`;
  const rows = () => ui.js(TEXT);
  const input = async (text) => { await ui.click(`${SHOWN} .wbt-xterm`); await ui.type(text, { gap: 2 }); await ui.press("Enter"); };
  const tabs = `document.querySelectorAll('${T("workbench-terminal-tab")}')`;
  for (let i = 1; i <= 8; i++) {
    if (i > 1) await ui.click(T("workbench-terminal-new"));
    await ui.waitFor(`${tabs}.length === ${i} && /PS /.test(document.querySelector('${SHOWN} .xterm-rows')?.innerText ?? "")`);
    await input(`fill ${LINES}`);
    await input(`echo end-of-${i}`);
    await ui.waitFor(`${TEXT}.split("end-of-${i}").length > 2`, { timeout: 8000 });
  }
  // One of them goes on writing while it is out of sight.
  await input("count 12");
  const watch = () => ui.js(`(() => { clearTimeout(window.__t); window.__gaps = []; let last = performance.now(); const tick = () => { const now = performance.now(); window.__gaps.push(now - last); last = now; window.__t = setTimeout(tick, 0); }; tick(); })()`);
  const longest = () => ui.js(`(() => { clearTimeout(window.__t); return Math.round(Math.max(...window.__gaps)); })()`, undefined, 60000);
  // The terminal scrolls by the ticks of the wheel. A hidden window draws when a picture is asked for.
  const wheel = async (ticks) => { const box = await ui.rect(`${SHOWN} .wbt-xterm`); ui.win().webContents.sendInputEvent({ type: "mouseWheel", x: Math.round(box.x + 60), y: Math.round(box.y + 60), deltaX: 0, deltaY: ticks * 120, wheelTicksX: 0, wheelTicksY: ticks }); for (let i = 0; i < 3; i++) { await ui.win().webContents.capturePage(); await ui.sleep(60); } };
  for (const time of ["first", "second"]) {
    await goTo(ui, "/workbench");
    await ui.waitFor(`!document.querySelector('${T("workbench-terminal-pane")}')`);
    await ui.sleep(800);
    await watch();
    const at = Date.now();
    await goTo(ui, `/workbench/${sessionId}`);
    await ui.waitFor(`${TEXT}.includes("end-of-1")`, { timeout: 90000, every: 50 });
    const shown = Date.now() - at;
    await ui.sleep(1500);
    const pause = await longest();
    ui.check(`coming back the ${time} time holds nothing up`, pause < 2000 && shown < 6000, { shown, pause });
  }
  ui.check("only the open one is drawn", await ui.js(`document.querySelectorAll(".wbt-view .xterm-rows").length`) === 1);
  const dots = await ui.js(`[...document.querySelectorAll(".wbt-tab .wbt-dot")].map((e) => e.className)`);
  ui.check("all of them are connected", dots.length === 8 && dots.every((c) => c.includes("is-running")), dots);
  const lost = [];
  for (const i of [8, 3, 1, 2, 4, 5, 6, 7]) {
    await ui.js(`${tabs}[${i - 1}].querySelector("button").setAttribute("data-mt", "${i}")`);
    await ui.js(`document.querySelector('[data-mt="${i}"]').scrollIntoView({ inline: "center", block: "nearest" })`);
    await ui.win().webContents.capturePage();
    await ui.click(`[data-mt="${i}"]`);
    const word = i === 8 ? "line 12PS" : `end-of-${i}`;
    if (!(await ui.waitFor(`${TEXT}.includes(${JSON.stringify(word)})`, { timeout: 5000 }).catch(() => false))) lost.push([i, "end", (await rows()).slice(-200)]);
    if (i === 8 && !(await ui.js(`document.activeElement?.closest(".wbt-view") === document.querySelector('${SHOWN}')`))) lost.push([i, "the keyboard is not in it"]);
    await wheel(2000);
    const top = await rows();
    if (!/fill 1500/.test(top) || !/line 1 of the output/.test(top)) lost.push([i, "beginning", top.slice(0, 200)]);
    await wheel(-2000);
  }
  ui.check("each has its text from the first line to the last", lost.length === 0, lost);
  await input("echo still-there");
  ui.check("and takes a command", await ui.waitFor(`${TEXT}.split("still-there").length > 2`, { timeout: 5000 }).catch(() => false), await rows());
  await ui.screenshot(path.join(RUN, "mt-terminals.png"));
};
