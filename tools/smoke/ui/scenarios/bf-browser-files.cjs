// The browser pane: finding elements by their words, looking at a part of the page from close up, and giving the page a
// file. Files go only after the user saw them and the site, also on a page from this computer; secrets and files that a
// "Read" rule keeps from Claude never do.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { nativeImage, webContents } = require("electron");
const { gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");
const { PREVIEW, projectSession } = require("./project.cjs");

const PAGE = `<!doctype html><title>Profile</title><style>body{font:16px sans-serif;margin:24px;height:3000px;background:#fff}#red,#green{position:absolute;width:40px;height:20px}#red{left:100px;top:300px;background:#c00}#green{left:200px;top:1100px;background:#0a0}#photo{display:none}</style>
<h1>Your profile</h1><p>Tell others <b>who you are</b></p><label>Password <input type=password id=pw value=hunter2></label>
<div style="display:none">hidden greeting</div><input type=file id=photo aria-label="Profile photo"><button id=choose>Choose photo</button><label id=papers>Papers <input type=file id=many multiple></label>
<div id=red></div><div id=green></div><x-foot></x-foot><p id=late style="margin-top:1500px">Contact us</p>
<script>const kept=[];window.got=()=>kept.splice(0);for(const f of [photo,many])f.onchange=async()=>{kept.push([f.id,...await Promise.all([...f.files].map(async(x)=>x.name+':'+await x.text()))])};
customElements.define('x-foot',class extends HTMLElement{constructor(){super().attachShadow({mode:'open'}).innerHTML='<button>Imprint and terms</button>'}})</script>`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, dir = path.join(RUN, "shop");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const wide = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const server = http.createServer((_q, r) => r.writeHead(200, { "content-type": "text/html" }).end(PAGE));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const host = `127.0.0.1:${server.address().port}`, url = `http://${host}/`;
  try {
    await loginFromWelcome(ui, "A");
    await projectSession(ui, dir, { "index.html": "<title>x</title><input type=file id=f>", "img/me.txt": "it is me", "b.txt": "second", ".env": "KEY=1", "private/plan.txt": "secret plan", ".claude/settings.json": '{"permissions":{"deny":["Read(./private/**)"]}}' }, "acceptEdits");
    const page = () => webContents.getAllWebContents().find((w) => !w.isDestroyed() && w.getURL() === url), inPage = (js) => page().executeJavaScript(js);
    const told = async () => (await gwRequests()).filter((r) => r.toolResult && r.told);
    let before = 0;
    const CARD = '[data-testid="workbench-site-once"]';
    const result = async (card) => {
      for (let i = 0; i < 200; i++) {
        const list = await told();
        if (list.length > before) { await ui.sleep(900); return list.at(-1).told.replaceAll('\\"', '"').replaceAll("\\\\n", "\n").replaceAll("\\n", "\n"); }
        if (card && await ui.js(seen(CARD))) { await ui.sleep(300); return "asked"; }
        await ui.sleep(150);
      }
      throw new Error("the tool did not answer");
    };
    const use = async (name, input) => {
      before = (await told()).length;
      await gw({ messages: `tools ${JSON.stringify([[PREVIEW + name, input]])}` });
      await send(ui, name);
      return result(true);
    };
    const answer = async (kind) => { await ui.click(`[data-testid="workbench-site-${kind}"]`); return result(false); };
    /** The last picture in the conversation: its size, and the share of its pixels near a colour. */
    const picture = async (name, [r, g, b]) => {
      const png = await ui.js(`(async () => { for (const s of document.querySelectorAll('[data-testid="workbench-tool-group-summary"][aria-expanded="false"]')) s.click(); await new Promise((r) => setTimeout(r, 300)); const s = [...document.querySelectorAll('[data-testid="workbench-tool-summary"]')].at(-1); if (s.getAttribute("aria-expanded") === "false") s.click(); await new Promise((r) => setTimeout(r, 1200)); const img = [...document.querySelectorAll(".wb-tool-images img, [data-testid^='workbench-tool-image'] img, img[data-testid^='workbench-tool-image']")].at(-1); if (!img?.naturalWidth) return null; const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0); return c.toDataURL("image/png"); })()`);
      if (!png) return null;
      const image = nativeImage.createFromDataURL(png), bits = image.toBitmap(), { width, height } = image.getSize();
      fs.writeFileSync(path.join(RUN, name), image.toPNG());
      let near = 0;
      for (let i = 0; i < bits.length; i += 4) if (Math.abs(bits[i] - b) + Math.abs(bits[i + 1] - g) + Math.abs(bits[i + 2] - r) < 60) near++;
      return { width, height, share: Math.round(near / (width * height) * 1e5) / 1e5 };
    };
    const RED = [0xcc, 0, 0], GREEN = [0, 0xaa, 0];

    await use("preview_navigate", { url });
    const snap = await use("preview_snapshot", {});
    ui.check("a snapshot names the hidden file field and hides the password", /file input "Profile photo" \[ref=e\d+\]/.test(snap) && /value="\(hidden\)"/.test(snap) && !/hunter2/.test(snap), snap);
    const oldRef = /button "Choose photo" \[ref=(e\d+)\]/.exec(snap)?.[1];
    const found = await use("preview_find", { query: "PHOTO" });
    ui.check("found by a word: the button and the field", /^.*2 elements/.test(found) && /button "Choose photo"/.test(found) && /file input "Profile photo" \[ref=e\d+\] \[hidden\]/.test(found), found);
    ui.check("with the refs of the snapshot", found.includes(`[ref=${oldRef}]`), [oldRef, found]);
    const text = await use("preview_find", { query: "who you are" });
    ui.check("a text: its innermost element only", /1 element/.test(text) && /b "who you are"/.test(text), text);
    ui.check("in a component of the page, and below the window", /button "Imprint and terms"/.test(await use("preview_find", { query: "terms imprint" })) && /scrolled out of view/.test(await use("preview_find", { query: "contact us" })));
    const none = await use("preview_find", { query: "hunter2" });
    ui.check("a password and hidden text are not found", /Nothing on the page/.test(none) && /Nothing on the page/.test(await use("preview_find", { query: "hidden greeting" })), none);

    // Close up: an element, then a region of the last screenshot on the scrolled page, then in a page drawn smaller.
    ui.check("zoomed to an element", /"type":"image"/.test(await use("preview_zoom", { selector: "#red" })));
    const red = await picture("bf-zoom-red.png", RED);
    ui.check("the red block, enlarged", red?.width >= 200 && red.share > 0.35 && red.share < 0.7, red);
    await inPage("scrollTo(0, 900); 1");
    await use("preview_screenshot", {});
    const px = (await picture("bf-scrolled.png", GREEN)).width / await inPage("innerWidth"), region = { x: 200 * px, y: 200 * px, width: 40 * px, height: 20 * px };
    ui.check("zoomed to a region", /"type":"image"/.test(await use("preview_zoom", region)));
    const green = await picture("bf-zoom-green.png", GREEN);
    ui.check("the green block fills the picture", green?.share > 0.95 && green.width >= 150, [green, px, region]);
    await inPage("scrollTo(0, 0); 1");
    ui.check("a region of an old picture is refused", /scrolled or changed its size/.test(await use("preview_zoom", region)));
    await use("preview_resize", { width: 1800, height: 1000 });
    await inPage("scrollTo(0, 900); 1");
    await use("preview_screenshot", {});
    const fullGreen = await picture("bf-large-scrolled.png", GREEN);
    ui.check("a screenshot of a large, scrolled page shows where it is", fullGreen?.share > 0, fullGreen);
    const k = fullGreen.width / 1800;
    await use("preview_zoom", { x: 200 * k, y: 200 * k, width: 40 * k, height: 20 * k });
    const small = await picture("bf-zoom-large.png", GREEN);
    ui.check("the same region of a page drawn smaller than it is", small?.share > 0.9, [small, fullGreen]);
    await use("preview_resize", { preset: "desktop" });

    // Files.
    for (const [file, why] of [[".env", /only files inside the folders/], ["../../outside.txt", /only files inside the folders/], ["private/plan.txt", /the rule Read\(.*private\/\*\*\) keeps Claude from reading it/], ["none.txt", /There is no file/]]) {
      const no = await use("preview_upload", { selector: "#photo", files: [file] });
      ui.check(`${file} stays here, and nobody is asked`, why.test(no), no);
    }
    const ref = /file input "Profile photo" \[ref=(e\d+)\]/.exec(await use("preview_find", { query: "file" }))[1];
    ui.check("a file is asked for on a local page, also when nothing else is", (await use("preview_upload", { ref, files: ["img/me.txt"] })) === "asked");
    for (const w of [1400, 1100, 900]) {
      await wide(w);
      const card = await ui.js(`(() => { const c = document.querySelector('.wb-site-card'), r = c.getBoundingClientRect(); return { text: c.innerText, fits: r.left >= 0 && r.right <= innerWidth && c.scrollWidth <= c.clientWidth + 1 }; })()`);
      ui.check(`the card names file, size and site at ${w}`, card.text.includes("img/me.txt") && card.text.includes("8 B") && card.text.includes(host) && card.fits, card);
      await shot(`bf-1-card-${w}.png`);
    }
    await wide(1400);
    ui.check("only once can be allowed", !(await ui.js(seen('[data-testid="workbench-site-always"], [data-testid="workbench-site-session"]'))));
    await answer("deny");
    ui.check("refused: the page got nothing", (await inPage("JSON.stringify([photo.files.length, got()])")) === "[0,[]]");
    await use("preview_upload", { ref, files: ["img/me.txt"] });
    const gave = await answer("once");
    ui.check("allowed: the page has the file", (await inPage("JSON.stringify(got())")) === '[["photo","me.txt:it is me"]]' && /Gave img\/me\.txt to file input/.test(gave), gave);
    await use("preview_upload", { selector: "#papers", files: ["img/me.txt", "b.txt"] });
    await shot("bf-2-two-files.png");
    await answer("once");
    ui.check("two files through the label of a field", (await inPage("JSON.stringify(got())")) === '[["many","me.txt:it is me","b.txt:second"]]');
    // Stopped while the card waits: it goes, and nothing is given.
    ui.check("asked again for the next one", (await use("preview_upload", { ref, files: ["b.txt"] })) === "asked");
    await ui.click('[data-testid="workbench-composer-stop"], [data-testid="workbench-stop"]').catch(() => ui.js(`document.querySelector('[data-testid*="stop"]')?.click()`));
    await ui.waitFor(`!(${seen(CARD)})`, { timeout: 10000 });
    await ui.sleep(1500);
    ui.check("stopped: nothing is given", (await inPage("JSON.stringify(got())")) === "[]");

    // A page of the project: the card names the file, not the address with its token.
    await use("preview_navigate", { url: "index.html" });
    await use("preview_upload", { selector: "#f", files: ["b.txt"] });
    const own = await ui.js(`document.querySelector('.wb-site-card__url')?.innerText`);
    ui.check("a page of the project is called by its name", own === "index.html", own);
    await answer("deny");
    // A website, answered inside the app.
    webContents.getAllWebContents().find((w) => !w.isDestroyed() && /index\.html$/.test(w.getURL())).session.protocol.handle("https", () => new Response("<!doctype html><title>Shop</title><input type=file id=cv aria-label=Resume>", { headers: { "content-type": "text/html" } }));
    if ((await use("preview_navigate", { url: "https://shop.example/jobs" })) === "asked") await answer("once");
    ui.check("asked for on a website", (await use("preview_upload", { selector: "#cv", files: ["b.txt"] })) === "asked" && /shop\.example[\s\S]*b\.txt/.test(await ui.js("document.querySelector('.wb-site-card').innerText")));
    await shot("bf-3-website.png");
    await answer("deny");
  } finally {
    await gw({ messages: "ok" });
    server.close();
  }
};
