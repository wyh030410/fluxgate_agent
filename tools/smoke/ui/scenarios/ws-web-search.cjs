// WebSearch through a gateway that cannot search (it refuses, is down, or answers as if there were no such tool): the
// turn ends soon, the user reads why, and the model is told not to try again. The real engine against the mock.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const NOTICE = { zh: "网关没有执行网页搜索", en: "The gateway did not run the web search" };
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const notices = (text) => ui.js(`document.body.innerText.split(${JSON.stringify(text)}).length - 1`);
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  /** One search; what the model was told, how long it took and how often the gateway was asked. */
  const search = async (how) => {
    const before = await gwRequests(), t0 = Date.now();
    await gw({ search: how, messages: `tools ${JSON.stringify([["WebSearch", { query: `news ${how}` }]])}` });
    await send(ui, `search ${how}`);
    for (let i = 0; i < 150; i++) {
      const fresh = (await gwRequests()).slice(before.length), told = fresh.find((r) => r.kind === "main" && r.toolResult);
      if (told) { await ui.sleep(1200); return { told: told.told, ms: Date.now() - t0, asked: fresh.filter((r) => r.kind === "search").length }; }
      if (await ui.js(seen(T("workbench-approval-deny")))) {
        if (!(await ui.js(seen(T("workbench-approval-allow-once"))))) await ui.click(T("workbench-approval-always-more"));
        await ui.click(T("workbench-approval-allow-once"));
        await ui.sleep(800);
      }
      await ui.sleep(200);
    }
    throw new Error(`the search (${how}) did not end within a minute`);
  };

  const works = await search("ok");
  ui.check("a search that works shows its links and no notice", /result\.example/.test(works.told) && (await notices(NOTICE.zh)) === 0, works);
  const refused = await search("400");
  ui.check("refused: the model reads why, without the key", /The gateway did not run the web search \(HTTP 400/.test(refused.told) && /Do not call WebSearch again/.test(refused.told) && !/sk-mock|<key>/.test(refused.told), refused);
  ui.check("the user is told in Chinese", (await notices(NOTICE.zh)) === 1);
  await shot("ws-1-refused.png");
  const down = await search("503");
  ui.check("down: it ends after a few tries instead of retrying for minutes", down.asked === 4 && down.ms < 30000 && /did not run the web search \(HTTP 503/.test(down.told), down);
  const ignored = await search("ignored");
  ui.check("ignored: not passed off as a search", /did not run the web search \(no search in the answer/.test(ignored.told), ignored);
  ui.check("each turn has its notice", (await notices(NOTICE.zh)) >= 2, await notices(NOTICE.zh));
  await gw({ search: "ok", messages: "ok" });
  // The settings switch the language.
  await ui.click(T("sidebar-account-btn"));
  await ui.waitFor(seen(T("account-menu-settings")));
  await ui.sleep(500);
  await ui.click(T("account-menu-settings"));
  await ui.waitFor(seen(T("settings-tab-general")));
  await ui.click(T("settings-tab-general"));
  await ui.sleep(600);
  await ui.js(`document.querySelector('${T("settings-ui-lang-en")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("settings-ui-lang-en"));
  await ui.sleep(800);
  await ui.click(T("settings-dialog-close"));
  await ui.sleep(800);
  ui.check("and in English", (await notices(NOTICE.en)) >= 1);
  await shot("ws-2-english.png");
};
