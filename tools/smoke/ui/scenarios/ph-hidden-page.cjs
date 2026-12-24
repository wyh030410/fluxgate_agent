// Claude opens and clicks a page while another view is in front: the page has the size of a window, so the click
// lands on the button. When its panel is shown, the page takes the size of the panel.
const path = require("node:path");
const { webContents } = require("electron");
const { goTo, gw, loginFromWelcome, send } = require("./lib.cjs");
const { PREVIEW, command, projectSession, toolMode } = require("./project.cjs");

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, "shop"), { "index.html": `<title>My shop</title><button onclick="document.title='Clicked'">Go</button>` }, "default");
  const page = () => webContents.getAllWebContents().find((w) => !w.isDestroyed() && /index\.html$/.test(w.getURL()));
  const until = async (test) => { for (let i = 0; i < 60 && !(await test()); i++) await ui.sleep(300); };
  await gw(toolMode(PREVIEW + "preview_navigate", { url: "index.html" }));
  await send(ui, "open");
  await goTo(ui, "/workbench");
  await until(() => page()?.getTitle() === "My shop");
  await ui.sleep(1500);
  await gw(toolMode(PREVIEW + "preview_click", { selector: "button" }));
  await command(ui, "message.send", { sessionId, text: "click" });
  await until(() => page().getTitle() === "Clicked");
  ui.check("the page is not shown", ui.win().contentView.children.length === 0);
  ui.check("the click landed", page().getTitle() === "Clicked", [page().getTitle(), await page().executeJavaScript("[innerWidth, innerHeight]")]);
  await gw({ messages: "ok" });
  await goTo(ui, `/workbench/${sessionId}`);
  await ui.sleep(1000);
  await ui.click('[data-panel-open="browser"]');
  await ui.sleep(1500);
  const box = ui.win().contentView.children[0]?.getBounds(), width = await page().executeJavaScript("innerWidth");
  ui.check("shown, it has the size of the panel", !!box && Math.abs(box.width - width) < 20, [box, width]);
};
