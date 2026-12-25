// The browser pane: a page of the project opens without a question; a website is asked for (once, then for the
// session) and each click on it again, also when permissions are skipped. The website is answered inside the app.
const path = require("node:path");
const { webContents } = require("electron");
const { gw, loginFromWelcome, seen, send } = require("./lib.cjs");
const { PREVIEW, command, projectSession, toolMode } = require("./project.cjs");

const PAGE = `<!doctype html><meta charset="utf-8"><title>Shop</title><style>body{font:16px sans-serif;margin:32px}</style><h1>Orders</h1><button onclick="document.title='Clicked'">Next page</button>
<p><button id="buy" onclick="document.title='Bought'"><span>Buy now</span></button></p><div id="pay" style="cursor:pointer"><b>立即支付</b></div><div id="card" style="cursor:pointer"><h2>Red shoes</h2><p>Light shoes for long walks, in six colours and all sizes. Buy now, pay later is not offered.</p></div>
<script>for (const id of ["pay", "card"]) document.getElementById(id).addEventListener("click", () => { document.title = id; })</script>`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const panes = () => webContents.getAllWebContents().filter((w) => !w.isDestroyed() && w !== ui.win().webContents && !w.getURL().includes("/workbench") && /^(https?|about):/.test(w.getURL()));
  // The number of the last reply: a long conversation does not keep all of them on the page.
  const LAST = `Math.max(0, ...[...document.body.innerText.matchAll(/MOCK-REPLY #(\\d+)/g)].map((m) => +m[1]))`, replies = () => ui.js(LAST);
  const card = (kind) => seen(`[data-testid="workbench-site-${kind}"]`);
  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "index.html": '<!doctype html><link rel="stylesheet" href="style.css"><title>My shop</title><h1>My shop</h1>', "style.css": "body{background:#134;color:#fff;font:20px sans-serif}" }, "default");
  // The model uses one tool; the turn ends, or waits for a card.
  const use = async (name, input) => {
    const before = await replies();
    await gw(toolMode(PREVIEW + name, input));
    await send(ui, name);
    const end = await ui.waitFor(`(${LAST} > ${before} && "done") || ((${card("once")} || ${card("session")}) && "asked")`, { timeout: 60000, every: 300 }).catch(() => "nothing");
    await ui.sleep(700);
    return end;
  };
  const answer = async (kind) => {
    const before = await replies();
    await ui.click(`[data-testid="workbench-site-${kind}"]`);
    await ui.waitFor(`${LAST} > ${before}`, { timeout: 30000 });
    await ui.sleep(700);
  };

  ui.check("a project page opens without a question", (await use("preview_navigate", { url: "index.html" })) === "done");
  const local = panes().find((w) => w.getTitle() === "My shop");
  ui.check("from this computer, with its style", !!local && /^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{48}\/index\.html$/.test(local.getURL()) && (await local.executeJavaScript("getComputedStyle(document.body).backgroundColor")) === "rgb(17, 51, 68)", panes().map((w) => [w.getTitle(), w.getURL()]));
  ui.check("the panel shows it beside the conversation", (await ui.js(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab`)) === "browser");
  const view = ui.win().contentView.children.find((v) => v.webContents === local), size = view?.getBounds();
  ui.check("and the page itself is drawn there", size?.width > 200 && size.height > 200, size);
  await shot("ps-1-project-page.png");

  // Nothing goes to the network: the pane's own session answers for the site.
  local.session.protocol.handle("https", () => new Response(PAGE, { headers: { "content-type": "text/html" } }));
  const site = () => panes().find((w) => w.getURL().startsWith("https://shop.example"));
  ui.check("a website is asked for", (await use("preview_navigate", { url: "https://shop.example/orders" })) === "asked" && !site());
  ui.check("with two ways to allow", await ui.js(`${card("once")} && ${card("always")} && !${card("session")}`));
  await shot("ps-2-site-once.png");
  await answer("once");
  ui.check("it opened", site()?.getTitle() === "Shop", panes().map((w) => w.getURL()));
  ui.check("reading the page needs no second question", (await use("preview_snapshot", {})) === "done");
  ui.check("after a reload it is asked for again", (await use("preview_navigate", { url: "reload" })) === "asked" && await ui.js(`${card("session")} && ${card("always")}`));
  await shot("ps-3-site-session.png");
  await answer("session");
  ui.check("then not for this session", (await use("preview_navigate", { url: "reload" })) === "done");

  ui.check("a click is asked for, also on an allowed site", (await use("preview_click", { selector: "button" })) === "asked" && await ui.js(`!${card("always")} && !${card("session")}`) && site().getTitle() === "Shop");
  const words = await ui.js(`document.querySelector('.wb-site-card__body')?.innerText`);
  ui.check("the card names the button", /Next page/.test(words ?? "") && /shop\.example/.test(words), words);
  await shot("ps-4-click.png");
  await answer("deny");
  ui.check("denied: nothing was clicked", site().getTitle() === "Shop");
  await use("preview_click", { selector: "button" });
  await answer("once");
  ui.check("allowed: clicked", site().getTitle() === "Clicked", site().getTitle());
  await command(ui, "settings.set", { scope: "account", key: "permissions.allowBypass", value: true });
  await command(ui, "session.set_permission_mode", { sessionId, mode: "bypassPermissions", bypassConfirmed: true });
  await use("preview_navigate", { url: "reload" });
  ui.check("with permissions skipped a click needs no question", site().getTitle() === "Shop" && (await use("preview_click", { selector: "button" })) === "done" && site().getTitle() === "Clicked", site().getTitle());
  for (const selector of ["#buy span", "#pay b", "#pay"]) {
    await use("preview_navigate", { url: "reload" });
    ui.check(`paying is left to the user, also on ${selector}`, (await use("preview_click", { selector })) === "done" && site().getTitle() === "Shop", site().getTitle());
  }
  await use("preview_click", { selector: "#card" });
  ui.check("a product with a long text can be opened", site().getTitle() === "card", site().getTitle());
  ui.check("the conversation stays at its end", await ui.js(`(() => { const el = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 200 && e.innerText?.includes("MOCK-REPLY") && getComputedStyle(e).overflowY !== "visible").pop(); return !!el && el.scrollHeight - el.scrollTop - el.clientHeight < 60; })()`));
  await gw({ messages: "ok" });
  await shot("ps-5-after.png");
};
