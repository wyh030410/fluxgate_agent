// The page tools of the browser pane on a page from this computer: scroll, keys, hover, page size (also in a panel that
// is smaller), waiting, requests, dragging, tabs and a script. On a website the user sees the script and decides.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { nativeImage, webContents } = require("electron");
const { gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");
const { PREVIEW, projectSession } = require("./project.cjs");

const PAGE = `<!doctype html><meta name="viewport" content="width=device-width"><title>Orders</title>
<style>body{font:16px sans-serif;margin:24px;height:3000px;background:#fff}@media (max-width:500px){h1{color:rgb(200,0,0)}}@media (prefers-color-scheme:dark){body{background:#123;color:#fff}}
#menu span{display:none}#menu:hover span{display:inline}li{width:160px;padding:6px;border:1px solid #888;margin:4px 0;user-select:none}</style>
<h1>Orders</h1><p id=late></p><button id=go onclick="log('click '+event.detail)">Go</button> <button id=menu>Menu<span> open</span></button> <input id=q placeholder=Search>
<ul id=list><li id=a draggable=true>one</li><li id=b draggable=true>two</li></ul><div id=box style="width:60px;height:30px;background:#48c">box</div>
<script>
const seenEvents=[];window.log=(t)=>{seenEvents.push(t)};window.events=()=>seenEvents.splice(0);
q.onkeydown=(e)=>log('key '+e.key+' '+e.ctrlKey);go.oncontextmenu=()=>log('right');
let held=null;a.ondragstart=()=>{held=a};b.ondragover=(e)=>e.preventDefault();b.ondrop=(e)=>{e.preventDefault();log('drop '+held.id);list.append(held)};
box.onmousedown=()=>log('down');b.onmouseup=()=>log('up');
fetch('/api/orders?token=abc');setTimeout(()=>{late.textContent='Loaded'},1200);
</script>`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  // The page is a view of its own, which a picture of the window does not hold.
  const pageShot = async (wc, name) => { const image = await Promise.race([wc.capturePage(), ui.sleep(5000)]); if (image && !image.isEmpty()) fs.writeFileSync(path.join(RUN, name), image.toPNG()); };
  const server = http.createServer((q, r) => q.url.startsWith("/api") ? r.writeHead(500, { "content-type": "application/json" }).end('{"error":"database is down"}') : r.writeHead(200, { "content-type": "text/html" }).end(PAGE));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  try {
    await loginFromWelcome(ui, "A");
    await projectSession(ui, path.join(RUN, "shop"), { "index.html": "<title>x</title>" }, "default");
    const page = () => webContents.getAllWebContents().find((w) => !w.isDestroyed() && w.getURL() === url), inPage = (js) => page().executeJavaScript(js);
    const told = async () => (await gwRequests()).filter((r) => r.toolResult && r.told);
    let before = 0;
    /** What the model was told by the next tool result, once the turn has ended; null when a card asks first. */
    const result = async (card) => {
      for (let i = 0; i < 200; i++) {
        const list = await told();
        if (list.length > before) { await ui.sleep(900); return list.at(-1).told; }
        if (card && await ui.js(seen('[data-testid="workbench-site-once"]'))) { await ui.sleep(300); return "asked"; }
        await ui.sleep(150);
      }
      throw new Error("the tool did not answer");
    };
    /** The model uses one tool; what it was told, or "asked" when a card waits. */
    const use = async (name, input) => {
      before = (await told()).length;
      await gw({ messages: `tools ${JSON.stringify([[PREVIEW + name, input]])}` });
      await send(ui, name);
      return result(true);
    };

    ui.check("the page opens", /Now at/.test(await use("preview_navigate", { url })));
    ui.check("waiting for the text the page adds", /It happened after/.test(await use("preview_wait", { text: "Loaded", seconds: 5 })));
    await use("preview_navigate", { url: "reload" });
    const net = await use("preview_network", { failedOnly: true });
    ui.check("the failed request is listed, its token hidden", /GET 500 fetch/.test(net) && /token=REDACTED/.test(net), net);
    const id = /\[(n\d+)\] GET 500/.exec(net)?.[1], body = await use("preview_network", { requestId: id });
    ui.check("and its answer can be read", /database is down/.test(body), body);

    const down = await use("preview_scroll", { direction: "down", amount: 700 });
    ui.check("scrolled with the wheel", (await inPage("Math.round(scrollY)")) > 500 && /Scrolled down/.test(down), [down, await inPage("scrollY")]);
    await use("preview_scroll", { selector: "#q" });
    ui.check("and back to the search field", await inPage("(() => { const r = q.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()"));

    await inPage("events(); q.focus(); q.value = 'abc'; 1");
    await use("preview_press_key", { key: "ctrl+a" });
    await use("preview_press_key", { key: "z" });
    ui.check("keys reach the field: select all, then a letter", (await inPage("q.value")) === "z", [await inPage("q.value"), await inPage("events()")]);
    ui.check("pasting is refused", /clipboard belongs to the user/.test(await use("preview_press_key", { key: "ctrl+v" })) && (await inPage("q.value")) === "z");
    await use("preview_hover", { selector: "#menu" });
    ui.check("the menu opens under the mouse", (await inPage("menu.innerText")) === "Menu open", await inPage("menu.innerText"));

    await inPage("events(); 1");
    await use("preview_click", { selector: "#go", double: true });
    ui.check("a double click", JSON.stringify(await inPage("events()")) === '["click 1","click 2"]');
    await use("preview_click", { selector: "#go", button: "right" });
    ui.check("a right click", JSON.stringify(await inPage("events()")) === '["right"]');
    const dragged = await use("preview_drag", { fromSelector: "#a", toSelector: "#b" });
    ui.check("a list item is dragged onto another", (await inPage("[...list.children].map((x) => x.id).join('')")) === "ba" && /Dragged/.test(dragged), [dragged, await inPage("events()")]);
    await inPage("events(); 1");
    await use("preview_drag", { fromSelector: "#box", toSelector: "#b" });
    ui.check("a drag that the page follows itself", JSON.stringify(await inPage("events()")) === '["down","up"]');

    const pane = () => ui.win().contentView.children[0]?.getBounds();
    const wide = await inPage("innerWidth");
    const small = await use("preview_resize", { preset: "mobile", colorScheme: "dark" });
    ui.check("a phone's size, touch and dark colours", /375x812/.test(small) && (await inPage("innerWidth")) === 375 && (await inPage("navigator.maxTouchPoints")) > 0 && (await inPage("getComputedStyle(document.body).backgroundColor")) === "rgb(17, 34, 51)" && (await inPage("getComputedStyle(document.querySelector('h1')).color")) === "rgb(200, 0, 0)", [small, await inPage("[innerWidth, innerHeight, navigator.maxTouchPoints]")]);
    ui.check("drawn narrower than the panel", pane()?.width <= 376, pane());
    ui.check("the bar shows the size", (await ui.js(`document.querySelector('[data-testid="browser-viewport"]')?.innerText.trim()`)) === "375×812");
    await inPage("events(); 1");
    await use("preview_click", { selector: "#go" });
    ui.check("a click lands on the smaller page", JSON.stringify(await inPage("events()")) === '["click 1"]');
    await shot("bt-1-mobile.png");
    await pageShot(page(), "bt-1-mobile-page.png");
    await use("preview_navigate", { url: "reload" });
    ui.check("a reload keeps the size", (await inPage("innerWidth")) === 375 && /Mobile/.test(await inPage("navigator.userAgent")));
    await use("preview_resize", { width: 1600, height: 1000 });
    await inPage("events(); 1");
    await use("preview_click", { selector: "#go" });
    const box = pane();
    ui.check("a page larger than the panel is shown smaller, and clicks still land", (await inPage("innerWidth")) === 1600 && box.width < 1600 && Math.abs(box.width / box.height - 1.6) < 0.02 && JSON.stringify(await inPage("events()")) === '["click 1"]', [box, await inPage("events()")]);
    await shot("bt-2-large.png");
    // Twice, as a page that stands still in a window nobody sees gives no picture by itself. The second one is looked
    // at as the user has it: opened from the tool's row.
    ui.check("a picture of the page", /"type":"image"/.test(await use("preview_screenshot", {})));
    const again = await use("preview_screenshot", {});
    ui.check("and another one of the unchanged page", /"type":"image"/.test(again), again.slice(0, 300));
    const png = await ui.js(`(async () => { for (const s of document.querySelectorAll('[data-testid="workbench-tool-group-summary"][aria-expanded="false"]')) s.click(); await new Promise((r) => setTimeout(r, 300)); const s = [...document.querySelectorAll('[data-testid="workbench-tool-summary"]')].at(-1); if (s.getAttribute("aria-expanded") === "false") s.click(); for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 100)); const img = [...document.querySelectorAll(".wb-tool-images img, [data-testid^='workbench-tool-image'] img, img[data-testid^='workbench-tool-image']")].at(-1); if (img?.complete && img.naturalWidth) { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0); return c.toDataURL("image/png"); } } return null; })()`);
    ui.check("the user sees it in the conversation", !!png);
    const taken = nativeImage.createFromDataURL(png);
    fs.writeFileSync(path.join(RUN, "bt-2-large-page.png"), taken.toPNG());
    const at = await inPage("(() => { const r = box.getBoundingClientRect(); return [r.right - 4, r.bottom - 4]; })()"), size = taken.getSize(), bits = taken.toBitmap(), k = size.width / 1600, dot = (Math.round(at[1] * k) * size.width + Math.round(at[0] * k)) * 4;
    ui.check("a screenshot of it shows it at full size", Math.abs(size.width / size.height - 1.6) < 0.02 && Math.abs(bits[dot] - 0xcc) < 12 && Math.abs(bits[dot + 2] - 0x44) < 12, [size, at, [...bits.subarray(dot, dot + 4)]]);
    await ui.click('[data-testid="browser-viewport"]');
    await ui.sleep(1200);
    ui.check("the user gives the page the size of the panel again", Math.abs((await inPage("innerWidth")) - wide) < 20 && !(await ui.js(seen('[data-testid="browser-viewport"]'))), [wide, await inPage("innerWidth"), pane()]);

    ui.check("a script returns its value", /"n": 2/.test((await use("preview_eval", { script: "await null; ({ n: document.querySelectorAll('li').length })" })).replaceAll('\\\\\\"', '"').replaceAll('\\"', '"')));
    ui.check("and its error", /The script failed: ReferenceError/.test(await use("preview_eval", { script: "nope()" })));
    await use("preview_tabs", { op: "new", url: "index.html" });
    const tabs = await use("preview_tabs", { op: "list" });
    ui.check("a second tab is open and selected", /1: http/.test(tabs) && /2 \(selected\): http[^ ]*index\.html/.test(tabs), tabs);
    await use("preview_tabs", { op: "close", tab: 2 });
    ui.check("and closed again", !/2/.test(((await use("preview_tabs", { op: "list" })).match(/\n?\d \(selected\)|\\n\d/g) ?? []).join("")) && !!page());

    // A website, answered inside the app.
    page().session.protocol.handle("https", () => new Response("<!doctype html><title>Shop</title><h1>News</h1><button>More</button>", { headers: { "content-type": "text/html" } }));
    const answer = async (kind) => { await ui.click(`[data-testid="workbench-site-${kind}"]`); await result(false); };
    ui.check("a website is asked for", (await use("preview_navigate", { url: "https://shop.example/news" })) === "asked");
    await answer("once");
    ui.check("scrolling it needs no second question", /Scroll|Nothing moved/.test(await use("preview_scroll", { direction: "down" })));
    ui.check("a script on it does", (await use("preview_eval", { script: "const all = [...document.querySelectorAll('button')];\nall.map((b) => b.textContent)" })) === "asked");
    const words = await ui.js(`document.querySelector('.wb-site-card__body')?.innerText`);
    ui.check("the card shows the whole script", /querySelectorAll\('button'\)/.test(words) && /textContent/.test(words) && /shop\.example/.test(words), words);
    await shot("bt-3-script-card.png");
    await answer("deny");
    ui.check("so does a key", (await use("preview_press_key", { key: "Enter" })) === "asked");
    await shot("bt-4-key-card.png");
    await answer("deny");
  } finally {
    await gw({ messages: "ok" });
    server.close();
  }
};
