// A new session run by a subagent: chosen with "@" on the start page, shown above the message box, kept after a restart.
const path = require("node:path");
const { chooseNoFolder, gw, gwRequests, loginFromWelcome, seen, skipTour, splashGone } = require("./lib.cjs");

const T = (id) => `[data-testid="workbench-${id}"]`, INPUT = T("composer-input"), CHIP = T("session-agent");

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `ag-${name}.png`)); } };
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }); await ui.sleep(500); };
  const all = async (name) => { for (const w of [1400, 1100, 900]) { await size(w); await shot(`${name}-${w}`); } await size(1400); };
  const chip = () => ui.js(`document.querySelector('${CHIP}')?.innerText.trim() ?? ""`);
  const mains = async () => { const r = await gwRequests(); return (r.requests ?? r).filter((e) => e.kind === "main"); };
  const answered = (n) => ui.waitFor(`[...document.querySelectorAll('.wb-md')].filter((e) => /MOCK-REPLY/.test(e.textContent)).length >= ${n} && !document.querySelector('${T("transcript-running")}')`, { timeout: 90000, every: 200 });
  const pick = async () => {
    await ui.click(INPUT);
    await ui.type("@fact");
    await ui.waitFor(`[...document.querySelectorAll('[role="option"]')].some((e) => e.innerText.includes("fact-finder"))`, { timeout: 10000 });
    await ui.press("Enter");
    await ui.waitFor(seen(CHIP), { timeout: 5000 });
  };

  await gw({ record: "1", marks: "MARK_PROMPT" });
  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
    await ui.click(`[data-testid="workbench-session-${s.id}"]`);
    await skipTour(ui);
    await ui.waitFor(seen(CHIP), { timeout: 10000 });
    await ui.click(INPUT), await ui.type("and again"), await ui.press("Enter");
    await answered(2);
    ui.check("after a restart the subagent still runs the session", (await mains()).at(-1).marks.includes("MARK_PROMPT"), (await mains()).at(-1).marks);
    return;
  }

  await loginFromWelcome(ui, "A");
  const made = await ui.api("/api/v1/workbench/library/save", { method: "POST", body: JSON.stringify({ kind: "agent", scope: "personal", editing: false, name: "fact-finder", description: "looks things up", body: "MARK_PROMPT You look things up.", tools: "Read, Grep" }) });
  ui.check("a subagent exists", made.status < 300, made);
  await ui.js("location.reload()");
  await ui.sleep(1500);
  await splashGone(ui);
  await chooseNoFolder(ui);
  await skipTour(ui);
  await pick();
  ui.check("the chip says who runs the session, and the message box is empty", /由 fact-finder 进行/.test(await chip()) && (await ui.js(`document.querySelector('${INPUT}').value`)) === "", await chip());
  await all("new");
  await ui.click(T("session-agent-remove"));
  await ui.waitFor(`!document.querySelector('${CHIP}')`, { timeout: 5000 });
  await pick();
  await ui.type("find it");
  await ui.press("Enter");
  await answered(1);
  const sent = (await mains()).at(-1);
  ui.check("the subagent's own instructions run the whole session", sent.marks.includes("MARK_PROMPT") && /find it/.test(sent.userText) && !/@/.test(sent.userText), sent);
  ui.check("the session shows it, without a way to remove it", /由 fact-finder 进行/.test(await chip()) && !(await ui.js(`!!document.querySelector('${T("session-agent-remove")}')`)));
  await all("session");
};
