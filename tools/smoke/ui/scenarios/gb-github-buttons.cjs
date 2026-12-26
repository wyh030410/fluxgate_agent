// The buttons that need GitHub: every one of the card of a pull request, and the list of issues of the message box.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { projectSession, toolMode } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const GH = process.env.FLUXGATE_UI_FAKE_GH;
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, dir = path.join(RUN, "shop");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const wait = (expression, timeout = 15000) => ui.waitFor(expression, { timeout, every: 200 }).then(() => true, () => false);
  const calls = () => fs.readFileSync(path.join(GH, "calls.log"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const asked = async (test, from) => { for (let i = 0; i < 60; i++) { if (calls().slice(from).some((c) => test(c.join(" ")))) return true; await ui.sleep(200); } return false; };

  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, dir, { "orders.js": "export const orders = [];\n" });
  // Only an address: nothing is fetched or pushed.
  fs.appendFileSync(path.join(dir, ".git", "config"), '[remote "origin"]\n\turl = https://github.com/acme/shop.git\n');
  await gw(toolMode("Write", { file_path: path.join(dir, "cards.js"), content: "export const card = (o) => o.id;\n" }));
  await send(ui, "make the cards");
  await wait(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
  await skipTour(ui);
  await gw(toolMode("PowerShell", { command: "gh pr create --title 'Add order cards' --body ''", description: "Open the pull request" }));
  await send(ui, "open a pull request");
  await ui.click(`${T("workbench-approval-allow-once")}, ${T("workbench-approval-always-allow")}`, { timeout: 20000 });
  await ui.click(T("workbench-approval-confirm-accept"), { timeout: 3000 }).catch(() => {});
  ui.check("the card is there", await wait(seen(".pr-card"), 40000));
  await gw({ messages: "ok" });

  const checked = (id) => ui.js(`document.querySelector('[id^="${id}-"]')?.getAttribute("aria-checked") ?? null`);
  const stored = async () => { const r = (await ui.api(`/api/v1/workbench/pull-requests/${sessionId}`)).body; return r.data ?? r; };
  for (const w of [1440, 900]) {
    ui.win().setContentSize(w, w === 900 ? 640 : 900);
    await ui.sleep(2500); // a hidden window learns its size with its next frame
    if (!(await ui.js(seen(".pr-card")))) { await ui.click("[data-details-toggle]"); await wait(seen(".pr-card"), 8000); await ui.sleep(1500); }
    const press = async (selector) => { await ui.js(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({ block: "center" })`); await ui.sleep(400); await ui.click(selector); };

    for (const [name, link] of [["title", ".pr-card-title"], ["arrow", ".pr-card-external-link"], ["check", "[data-pr-check] a"]]) {
      if (name === "check") { await press("[data-pr-checks-toggle]"); await wait(seen(link), 4000); }
      const n = ui.opened.length;
      await press(link);
      await ui.sleep(500);
      ui.check(`${w} px: ${name}: a click opens the page on GitHub`, ui.opened.length === n + 1 && ui.opened.at(-1).startsWith("https://github.com/acme/shop/"), ui.opened.slice(n));
    }

    let from = calls().length;
    await press(".pr-ci-refresh");
    ui.check(`${w} px: refresh asks GitHub for the checks`, await asked((c) => c.startsWith("pr checks"), from));
    ui.check(`${w} px: refresh can be pressed again`, await wait(`document.querySelector(".pr-ci-refresh") && !document.querySelector(".pr-ci-refresh").disabled`));

    for (const [name, id, field] of [["repair", "pr-autofix", "autoFix"], ["archive", "pr-autoarchive", "autoArchive"], ["merge", "pr-merge", "mergeWhenReady"]]) {
      await press(`[id^="${id}-"]`);
      ui.check(`${w} px: ${name} on`, await wait(`document.querySelector('[id^="${id}-"]')?.getAttribute("aria-checked") === "true" && !document.querySelector('[id^="${id}-"]').disabled`) && !!(await stored())[field], await checked(id));
      if (name === "repair") {
        const input = '[id^="pr-reviewers-"]', save = ".pr-reviewers-edit button";
        await wait(seen(input), 5000);
        await press(input);
        await ui.type("not valid!");
        ui.check(`${w} px: a name GitHub cannot have is refused`, await wait(seen(".pr-reviewers-error"), 3000) && await ui.js(`document.querySelector("${save}").disabled`));
        await ui.press("A", { modifiers: ["control"] });
        await ui.type(w === 1440 ? "octocat" : "hubot-friend");
        await ui.sleep(300);
        await press(save);
        await ui.sleep(800);
        ui.check(`${w} px: save keeps the reviewers`, JSON.stringify((await stored()).allowedReviewers) === JSON.stringify([w === 1440 ? "octocat" : "hubot-friend"]), (await stored()).allowedReviewers);
        await shot(`gb-1-card-${w}.png`);
      }
      await press(`[id^="${id}-"]`);
      ui.check(`${w} px: ${name} off again`, await wait(`document.querySelector('[id^="${id}-"]')?.getAttribute("aria-checked") === "false" && !document.querySelector('[id^="${id}-"]').disabled`) && !(await stored())[field], await checked(id));
    }

    // The issues of the repository, for the message box
    await goTo(ui, "/");
    await ui.sleep(800);
    await goTo(ui, `/workbench/${sessionId}`);
    await wait(seen(T("workbench-composer-input")), 15000);
    await ui.sleep(2500);
    const list = async () => {
      await ui.click(T("workbench-composer-add"));
      await wait(seen(T("workbench-add-github-issue")), 5000);
      await wait(`!document.querySelector('${T("workbench-add-github-issue")}')?.hasAttribute("aria-disabled")`, 8000);
      await ui.click(T("workbench-add-github-issue"));
      return wait(seen(T("workbench-github-issue-12")), 10000);
    };
    ui.check(`${w} px: the issues are listed`, await list() && await ui.js(seen(T("workbench-github-issue-15"))));
    await shot(`gb-2-issues-${w}.png`);
    await ui.click(".wb-composer__issues .wb-composer__mini");
    ui.check(`${w} px: back closes the list`, await wait(`!(${seen(T("workbench-github-issue-12"))})`, 4000));
    await list();
    await ui.click(T("workbench-github-issues-search"));
    await ui.type("total");
    ui.check(`${w} px: the search leaves the one that fits`, await wait(`!document.querySelector('${T("workbench-github-issue-12")}') && ${seen(T("workbench-github-issue-15"))}`, 8000));
    await ui.click(T("workbench-github-issue-15"));
    const text = () => ui.js(`(() => { const e = document.querySelector('${T("workbench-composer-input")}'); return e.value ?? e.innerText; })()`);
    ui.check(`${w} px: a click quotes the issue`, await wait(`(() => { const e = document.querySelector('${T("workbench-composer-input")}'); return (e.value ?? e.innerText).includes("issues/15"); })()`, 5000), await text());
    await ui.click(T("workbench-composer-input"));
    await ui.press("A", { modifiers: ["control"] });
    await ui.press("Delete");
  }
};
