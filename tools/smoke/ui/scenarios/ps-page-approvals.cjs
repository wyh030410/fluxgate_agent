// The browser pane: a page of the project opens without a question; a website is asked for (once, then for the
// session) and each click on it again, also when permissions are skipped. The website is answered inside the app.
const path = require("node:path");
const { webContents } = require("electron");
const { gw, loginFromWelcome, openPanel, seen, send } = require("./lib.cjs");
const { PREVIEW, command, projectSession, toolMode } = require("./project.cjs");

const PAGE = `<!doctype html><meta charset="utf-8"><title>Shop</title><style>body{font:16px sans-serif;margin:32px}</style><h1>Orders</h1><button onclick="document.title='Clicked'">Next page</button>
<p><button id="buy" onclick="document.title='Bought'"><span>Buy now</span></button></p><div id="pay" style="cursor:pointer"><b>立即支付</b></div><div id="card" style="cursor:pointer"><h2>Red shoes</h2><p>Light shoes for long walks, in six colours and all sizes. Buy now, pay later is not offered.</p></div>
<script>for (const id of ["pay", "card"]) document.getElementById(id).addEventListener("click", () => { document.title = id; })</script>`;

// What a page can look like. `hits`: the ids of what was clicked; Enter in a form clicks its button.
const SHAPES = `<!doctype html><meta charset="utf-8"><title>Shapes</title><style>.b{cursor:pointer}a{display:inline-block}form,div{margin:4px}</style>
<a id="alt" href="#"><img alt="立即支付" width="60" height="20"></a><pay-button id="shadow"></pay-button><form><label id="forlabel" for="hid">Go</label><input type="submit" id="hid" value="Pay now" style="position:absolute;left:-999px"></form>
<button id="spaced"><span>付 款</span></button><div id="small" class="b">Pay $49.00 <small>By clicking you accept our conditions of sale and delivery rules</small></div><div><p><input autocomplete="cc-number"></p><button id="loose">Continue</button></div><a href="#"><span id="terms">同意协议并支付</span></a>
<form><input id="enter" name="fullname"><button><span>提交订单</span></button></form><form><input id="mail" type="email" name="email"><button>Sign up</button></form><div class="nc_wrapper"><span id="knob">&gt;&gt;</span><span>请按住滑块，拖动到最右边</span></div>
<form><input name="user"><input type="password" name="pw"><button id="login" type="button">Log in</button><a id="forgot" href="#">Forgot password?</a></form><h2 id="head">Checkout</h2><li id="tab" class="b">支付方式</li><a href="#"><div id="goods">红色跑鞋 ¥99 1200人付款</div></a><form action="/checkout"><button type="button"><span id="step">+</span></button></form><form><input id="search" name="q"><button id="find">Search</button></form>
<script>customElements.define("pay-button", class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: "open" }).innerHTML = "<button>Buy now</button>"; } });
window.hits = []; addEventListener("click", (e) => { e.preventDefault(); hits.push(e.target.id); }, true);</script>`;
// Buttons in frames of the page itself, of a text and of another site; forms whose fields hide the form's own names; a box under a button.
const INNER = `<!doctype html><meta charset="utf-8"><body style="margin:0"><button id="b" style="width:120px;height:40px">LABEL</button><script>addEventListener("click", () => parent.postMessage("in-frame", "*"), true)</script>`;
const inner = (id, label) => `<iframe id="${id}" width="140" height="${id.length * 7 + 40}" SRC></iframe>`.replace("SRC", id.startsWith("doc") ? `srcdoc='${INNER.replace("LABEL", label)}'` : `src="${id.startsWith("far") ? "https://widgets.example" : ""}/inner?${encodeURIComponent(label)}"`);
const DEEP = `<!doctype html><meta charset="utf-8"><title>Deep</title><style>form,div{margin:4px}</style>${inner("sameBuy", "Buy now")}${inner("docBuyIt", "立即支付")}<div style="transform:scale(.7);transform-origin:0 0;height:60px">${inner("farBuyNow1", "Buy now").replace("<iframe", '<iframe style="padding:12px;border:5px solid"')}</div>${inner("sameNextPage", "Next page")}${inner("farNextPageOf", "Next page")}
<form><input name="elements"><input name="getAttribute"><input name="querySelectorAll"><input name="closest"><input id="odd" name="form"><button id="oddnext">Search</button></form><form action="/pay"><input name="elements"><input name="action"><button id="oddpay">Weiter</button></form>
<div style="position:relative;width:160px;height:30px"><input type="checkbox" id="under"><button id="over" style="position:absolute;inset:0">Buy now</button></div><input type="checkbox" id="free"><div><input id="loosemail" type="email"><button>Sign up</button></div><div><input id="loosefind"><button>Search</button></div>
<form><label for="n1">Card number</label><input id="n1" name="f1"><input name="f2" placeholder="MM / YY"><button id="labelled">Submit</button></form>
<script>window.hits = []; addEventListener("message", (e) => hits.push(e.data)); addEventListener("click", (e) => { e.target.type === "checkbox" || e.preventDefault(); hits.push(e.target.id); }, true); addEventListener("keydown", (e) => { if (e.key === "Enter" && /^loose/.test(e.target.id)) hits.push("enter-" + e.target.id); });</script>`;
const FRAMES = `<!doctype html><title>Frames</title><script>window.hits = []; addEventListener("click", (e) => hits.push(e.target.id), true)</script><button id="on">Continue</button><div id="wrap"><iframe id="cap" src="https://newassets.hcaptcha.com/captcha/v1/x.html" width="200" height="60"></iframe></div>`;
const QUIET = FRAMES.replace("x.html", "x.html#frame=checkbox-invisible").replace("</div>", `</div><iframe id="pay" src="https://www.paypal.com/smart/buttons" width="200" height="60"></iframe>`);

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

  // Before there is a page: what cannot be used says why.
  await openPanel(ui, "browser");
  await ui.waitFor(seen('[data-testid="browser-more-menu"]'));
  const picker = await ui.js(`(() => { const b = document.querySelector('[data-testid="workbench-element-pick"]'); return b && { off: b.disabled, says: b.getAttribute("aria-label") }; })()`);
  ui.check("picking an element is off without a page and says why", picker?.off && picker.says === "选择网页元素 · 浏览器里没有打开的页面", picker);
  await ui.click('[data-testid="browser-more-menu"]');
  const outside = await ui.waitFor(`(() => { const i = [...document.querySelectorAll('[role="menuitem"]')].find((e) => e.innerText.includes("在系统浏览器打开")); return i && { off: i.hasAttribute("data-disabled") || i.getAttribute("aria-disabled") === "true", says: i.innerText.replace(/\\s+/g, " ").trim() }; })()`);
  ui.check("so is opening it in the system browser", outside.off && outside.says.includes("先打开一个网站"), outside);
  await shot("ps-0-no-page.png");
  await ui.press("Escape");
  await ui.sleep(300);

  ui.check("a project page opens without a question", (await use("preview_navigate", { url: "index.html" })) === "done");
  const local = panes().find((w) => w.getTitle() === "My shop");
  ui.check("from this computer, with its style", !!local && /^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{48}\/index\.html$/.test(local.getURL()) && (await local.executeJavaScript("getComputedStyle(document.body).backgroundColor")) === "rgb(17, 51, 68)", panes().map((w) => [w.getTitle(), w.getURL()]));
  ui.check("the panel shows it beside the conversation", (await ui.js(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab`)) === "browser");
  const view = ui.win().contentView.children.find((v) => v.webContents === local), size = view?.getBounds();
  ui.check("and the page itself is drawn there", size?.width > 200 && size.height > 200, size);
  await shot("ps-1-project-page.png");

  // Nothing goes to the network: the pane's own session answers for the site.
  local.session.protocol.handle("https", (req) => new Response({ "/shapes": SHAPES, "/frames": FRAMES, "/quiet": QUIET, "/deep": DEEP, "/inner": INNER.replace("LABEL", decodeURIComponent(new URL(req.url).search.slice(1))) }[new URL(req.url).pathname] ?? PAGE, { headers: { "content-type": "text/html" } }));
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
  const tool = await ui.js(`document.querySelector('[data-testid="workbench-transcript"]').innerText`);
  ui.check("no name of a tool as the program has it, in the card and the conversation", !/preview_|fluxgate_preview/.test(words + tool.replace(/^preview_\w+$/gm, "")) && /打开网页/.test(tool) && /读取网页/.test(tool), tool.slice(-1200));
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
  // Several tools in one turn; what the page noticed.
  const useAll = async (calls) => {
    const before = await replies();
    await gw({ messages: `tools ${JSON.stringify(calls.map(([name, input]) => [PREVIEW + name, input]))}` });
    await send(ui, "go on");
    await ui.waitFor(`${LAST} > ${before}`, { timeout: 90000, every: 300 });
    await ui.sleep(500);
    return site().executeJavaScript("hits.splice(0)");
  };
  const press = (...ids) => ids.map((id) => ["preview_click", { selector: `#${id}` }]), go = (at) => use("preview_navigate", { url: `https://shop.example/${at}` });
  await go("shapes");
  const paid = await useAll([...press("alt", "shadow", "forlabel", "spaced", "small", "loose", "terms"), ["preview_fill", { selector: "#enter", value: "Ann", submit: true }], ["preview_fill", { selector: "#mail", value: "a@b.invalid", submit: true }], ["preview_drag", { fromSelector: "#knob", toSelector: "#head" }], ["preview_eval", { script: "document.links[0].click()" }]]);
  ui.check("no shape of a button that pays or signs up is pressed", paid.length === 0, paid);
  const free = await useAll([...press("login", "forgot", "head", "tab", "goods", "step"), ["preview_fill", { selector: "#search", value: "shoes", submit: true }]]);
  ui.check("signing in, tabs, products and a search are not taken for it", ["login", "forgot", "head", "tab", "goods", "step", "find"].every((id) => free.includes(id)), free);
  await go("deep");
  const stays = await useAll([...press("sameBuy", "docBuyIt", "farBuyNow1", "oddpay", "labelled"), ["preview_fill", { selector: "#under", value: "true" }], ["preview_fill", { selector: "#loosemail", value: "a@b.invalid", submit: true }]]);
  ui.check("nor one inside a frame, in an odd form or over a box", stays.length === 0, stays);
  const goes = await useAll([...press("sameNextPage", "farNextPageOf", "oddnext"), ["preview_fill", { selector: "#free", value: "true" }], ["preview_fill", { selector: "#loosefind", value: "shoes", submit: true }]]);
  // In a hidden window the press can end at the element of a frame of another site; here it counts that it was let through.
  ui.check("harmless ones beside them are pressed", goes.filter((h) => h === "in-frame" || h === "farNextPageOf").length === 2 && ["oddnext", "free", "enter-loosefind"].every((h) => goes.includes(h)), goes);
  await go("frames");
  const held = await useAll([...press("on", "wrap", "cap"), ["preview_drag", { fromSelector: "#on", toSelector: "#wrap" }]]);
  ui.check("a CAPTCHA of another site keeps its page for the user", site().mainFrame.framesInSubtree.length === 2 && held.length === 0, held);
  await go("quiet");
  const quiet = await useAll(press("pay", "on"));
  ui.check("one that works unseen does not", quiet.join() === "on", quiet);
  const inFrame = await site().mainFrame.framesInSubtree.find((f) => f.url.includes("paypal")).executeJavaScript("document.title");
  ui.check("nothing was clicked in the frame of a payment service", inFrame === "Shop", inFrame);
  await gw({ messages: "ok" });
  await shot("ps-5-after.png");
};
