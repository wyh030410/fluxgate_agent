// Sign-in at an MCP server: the test finds that one is needed, the click opens the server's page in the system browser,
// the answer comes to 127.0.0.1, a session uses it, an ended token is renewed, a revoked one asks again. No token in any file.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { firstTurn, gw, loginFromWelcome, seen } = require("./lib.cjs");
const { startStatus } = require("./mcp-lib.cjs");
const T = (id) => `[data-testid="${id}"]`;

module.exports = async (ui) => {
  const { shot, until, idle, told, ask, text } = require("./permissions-lib.cjs")(ui);
  const { ROW, allowOnce, openDetails, settings } = startStatus(ui);
  const { startOAuthMcp } = await import(pathToFileURL(path.resolve(__dirname, "../../../mock-mcp/oauth-server.mjs")).href);
  const srv = await startOAuthMcp();
  try {
    await loginFromWelcome(ui, "A");
    await firstTurn(ui);
    await settings();
    await shot("mo-1-empty.png");
    await ui.js(`[...document.querySelectorAll('.wb-mcp-section .wb-mcp-head-actions button')].at(-1).setAttribute("data-mo", "add")`);
    await ui.click('[data-mo="add"]');
    await ui.waitFor(seen("#wb-mcp-name"), { timeout: 8000 });
    await ui.sleep(400);
    await ui.click("#wb-mcp-name");
    await ui.type("shop");
    await ui.js(`[...document.querySelectorAll('.wb-mcp-form [role="radio"]')].find((e) => /HTTP/i.test(e.innerText)).setAttribute("data-mo", "http")`);
    await ui.click('[data-mo="http"]');
    await ui.waitFor(seen("#wb-mcp-url"), { timeout: 5000 });
    await ui.click("#wb-mcp-url");
    await ui.type(srv.url);
    await ui.press("Enter");
    ui.check("after the test a sign-in is offered", await until(seen(T("wb-mcp-sign-in")), 25000), await text(".wb-mcp-section"));
    await ui.sleep(500);
    await shot("mo-2-required.png");

    // The browser is the user's: the harness records the address, the scenario plays the visit.
    const signIn = async (button) => {
      const before = ui.opened.length;
      await ui.click(button);
      for (let i = 0; i < 60 && ui.opened.length === before; i++) await ui.sleep(200);
      return ui.opened[before];
    };
    const url = await signIn(T("wb-mcp-sign-in"));
    ui.check("the click opens the server's own page", url?.startsWith(`${srv.base}/auth/authorize?`), url);
    ui.check("the row waits for the browser", await until(seen(T("wb-mcp-sign-in-cancel")), 5000));
    await ui.sleep(300);
    await shot("mo-3-waiting.png");
    const page = await fetch(url);
    ui.check("the callback answers with a page", page.ok && new URL(page.url).hostname === "127.0.0.1");
    ui.check("signed in and tested", await until(`${seen(T("wb-mcp-sign-out"))} && ${seen(T("wb-mcp-tools-toggle"))}`, 20000), await text(".wb-mcp-section"));
    await ui.sleep(500);
    await shot("mo-4-signed-in.png");
    await ui.press("Escape");
    await until(`!document.querySelector('${T("settings-dialog")}')`, 5000);
    await ui.sleep(500);

    // In the session that was already running.
    await openDetails();
    ui.check("the running session has the server", await until(seen(ROW("shop", "connected")), 30000), await text(".wb-mcp-session"));
    const call = async (word) => {
      await ask(word, [["mcp__shop__echo", { text: word }]]);
      await allowOnce();
      const ok = await told(`MARK_ECHO ${word}`);
      await idle();
      return ok;
    };
    ui.check("its tool answers", await call("one"));
    srv.expire();
    await gw({ messages: "ok" });
    await ask("two", [["mcp__shop__echo", { text: "two" }]]);
    await allowOnce();
    await idle();
    ui.check("an ended token is renewed without the user", await until(seen(ROW("shop", "connected")), 25000) && srv.count.refreshed >= 1, srv.count);
    ui.check("and the tool answers again", await call("three"));
    srv.revoke();
    await ask("four", [["mcp__shop__echo", { text: "four" }]]);
    await allowOnce();
    await idle();
    ui.check("a revoked sign-in is shown in the session, with a way to sign in", await until(seen(`${ROW("shop", "needs-auth")} [data-mcp-action="sign-in"]`), 25000), await text(".wb-mcp-session"));
    await ui.sleep(300);
    await shot("mo-5-needs-auth.png");
    const again = await signIn('[data-mcp-server="shop"] [data-mcp-action="sign-in"]');
    await fetch(again);
    ui.check("signed in from the session: connected again", await until(seen(ROW("shop", "connected")), 30000), await text(".wb-mcp-session"));
    ui.check("the tool works", await call("five"));

    // Declined at the server, a server that registers no apps, and signing out.
    await settings();
    await ui.click(T("wb-mcp-sign-out"));
    ui.check("signed out: the sign-in is offered again", await until(seen(T("wb-mcp-sign-in")), 10000), await text(".wb-mcp-section"));
    for (let i = 0; i < 20 && !srv.count.revoked; i++) await ui.sleep(200);
    ui.check("the server was told", srv.count.revoked >= 1, srv.count);
    srv.set.deny = "1";
    await fetch(await signIn(T("wb-mcp-sign-in")));
    ui.check("a refusal is named", await until(seen(T("wb-mcp-auth-error")), 10000), await text(".wb-mcp-section"));
    srv.set.deny = "";
    srv.set.registration = "0";
    await ui.click(T("wb-mcp-sign-in"));
    ui.check("without registration the client id is asked for", await until(seen(T("wb-mcp-client-open")), 10000), await text(".wb-mcp-section"));
    await ui.sleep(300);
    await shot("mo-6-client-needed.png");
    await ui.click(T("wb-mcp-client-open"));
    await ui.waitFor(seen("#wb-mcp-client-id"), { timeout: 5000 });
    await ui.sleep(400);
    await ui.click("#wb-mcp-client-id");
    await ui.type("typed-client");
    await shot("mo-7-client.png");
    await fetch(await signIn(T("wb-mcp-client-submit")));
    ui.check("signed in with the typed client", await until(seen(T("wb-mcp-sign-out")), 15000), await text(".wb-mcp-section"));
    await ui.sleep(500);

    // No token of the server in any file of the app, nor in the page.
    const hits = [], roots = [process.env.FLUXGATE_STUDIO_USER_DATA, `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`];
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) walk(f);
        else if (e.isFile()) try { if (/[ar]t-CANARY-/.test(fs.readFileSync(f, "latin1"))) hits.push(f); } catch {} // locked by the browser engine
      }
    };
    for (const root of roots) if (fs.existsSync(root)) walk(root);
    ui.check(`none of the ${srv.issued.length} tokens is in a file`, srv.issued.length >= 6 && hits.length === 0, hits);
    ui.check("nor in the page", !/[ar]t-CANARY-/.test(await ui.js("document.documentElement.outerHTML")));
  } finally {
    await srv.close();
  }
};
