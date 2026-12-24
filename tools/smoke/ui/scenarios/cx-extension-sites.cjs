// The Chrome extension's site card: "for this session" when a site comes up again, and what it covers. A stand-in
// for the extension pairs over 127.0.0.1; its tab and sites exist only there, nothing is opened.
const path = require("node:path");
const { connect } = require("./fake-extension.cjs");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  await loginFromWelcome(ui, "A");
  const pairing = (await ui.api("/api/v1/workbench/chrome/pairing", { method: "POST", body: "{}" })).body;
  const extension = await connect(pairing.data.code, [{ tabId: 5, windowId: 1, title: "Shop", url: "https://shop.example/", grantedAt: 1, scopes: ["https://shop.example", "shop.example"] }]);
  await firstTurn(ui);
  /** One tool call; the card's buttons and note when there is one. `answer` is the button to press. */
  const call = async (tool, args, answer, picture) => {
    const before = (await gwRequests()).length;
    await gw({ messages: `tools ${JSON.stringify([[`mcp__fluxgate-browser__${tool}`, { tab: "chrome:5", ...args }]])}` });
    await send(ui, `${tool} ${Object.values(args)[0]}`);
    let card = null;
    for (let i = 0; i < 150; i++) {
      const told = (await gwRequests()).slice(before).find((r) => r.kind === "main" && r.toolResult);
      if (told) { await ui.sleep(800); return { card, told: told.told }; }
      if (!card && await ui.js(seen(T("workbench-site-deny")))) {
        card = await ui.js(`(() => { const c = [...document.querySelectorAll('.wb-site-card')].at(-1); return { buttons: [...c.querySelectorAll('[data-testid^="workbench-site-"]')].map((b) => b.dataset.testid.slice(15)).sort(), note: c.querySelector('.wb-site-card__note').textContent }; })()`);
        if (picture) await shot(picture);
        await ui.click(T(`workbench-site-${answer}`));
      }
      await ui.sleep(200);
    }
    throw new Error(`the call did not end: ${tool}`);
  };
  const first = await call("navigate", { url: "https://shop.example/one" }, "once", "cx-1-once.png");
  ui.check("the first time: once or always", first.card?.buttons.join() === "always,deny,once" && /只包括这一次/.test(first.card.note), first);
  const second = await call("navigate", { url: "https://shop.example/two" }, "session", "cx-2-session.png");
  ui.check("the site again: this session or always", second.card?.buttons.join() === "always,deny,session" && /点击和输入仍会先问你/.test(second.card.note), second);
  const third = await call("navigate", { url: "https://shop.example/three" });
  ui.check("then its pages open without a card", third.card === null && extension.done.filter((d) => d.action === "navigate").length === 3, { third, done: extension.done });
  const click = await call("click", { ref: "e1" }, "once", "cx-3-click.png");
  ui.check("a click is still asked for, without the session", click.card?.buttons.join() === "always,deny,once", click);
  const other = await call("navigate", { url: "https://other.example/" }, "deny");
  ui.check("another site is asked for, and a refusal opens nothing", other.card?.buttons.join() === "always,deny,once" && !extension.done.some((d) => d.args.url?.includes("other.example")), { other, done: extension.done });
  await gw({ messages: "ok" });
  extension.close();
};
