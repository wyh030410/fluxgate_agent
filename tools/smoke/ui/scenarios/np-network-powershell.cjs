// The network settings and the PowerShell tool, with the real engine. "Proxies" are servers on 127.0.0.1 that note
// which names they are asked for and refuse: nothing ever leaves this computer.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { powerMonitor, session } = require("electron");
const { firstTurn, goTo, chooseNoFolder, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const profile = process.env.FLUXGATE_STUDIO_USER_DATA;
const proxy = async () => {
  const names = [], server = http.createServer((q, r) => { names.push(q.url); r.writeHead(502).end(); });
  server.on("connect", (q, s) => { names.push(q.url); s.on("error", () => {}); s.end("HTTP/1.1 502 No\r\ncontent-length: 0\r\n\r\n"); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { names, address: `127.0.0.1:${server.address().port}` };
};

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${profile}-run`, `np-${name}.png`)); await ui.sleep(300); }
  };
  const own = await proxy(), system = await proxy();
  await loginFromWelcome(ui, "A");
  await ui.waitFor(seen(T("workbench-composer-input")));
  const setting = async (key) => (await ui.api("/api/v1/workbench/settings")).body?.data?.machine?.[key];
  const desktopSettings = async () => {
    for (let i = 0; i < 4 && !(await ui.js(seen(T("settings-dialog")))); i++) {
      if (!(await ui.js(seen(T("account-menu-settings"))))) await ui.click(T("sidebar-account-btn"));
      await ui.sleep(800);
      await ui.click(T("account-menu-settings")).catch(() => {});
      await ui.waitFor(seen(T("settings-dialog")), { timeout: 3000 }).catch(() => {});
    }
    await ui.click(T("settings-tab-wb-desktop"));
    await ui.waitFor(seen(T("wb-network-proxy-row")));
    await ui.js(`document.querySelector('${T("wb-network-webfetch-row")}').scrollIntoView({ block: "center" })`);
    await ui.sleep(500);
  };
  const closeSettings = async () => { await ui.press("Escape"); await ui.waitFor(`!document.querySelector('${T("settings-dialog")}')`, { timeout: 5000 }); await ui.sleep(400); };

  // ── the network settings ──
  await desktopSettings();
  await shot("settings-system");
  await ui.click(T("wb-network-proxy-custom"));
  await ui.click(T("wb-network-address"));
  await ui.type(`http://me:secret@${own.address}`);
  await ui.press("Enter");
  await ui.sleep(300);
  await shot("settings-invalid");
  ui.check("an address with a password is refused and not saved", (await ui.js(seen(T("wb-network-address-error")))) && (await setting("network.proxyUrl")) == null);
  await ui.js(`document.querySelector('${T("wb-network-address")}').select()`);
  await ui.type(own.address);
  await ui.press("Enter");
  await ui.sleep(800);
  await shot("settings-custom");
  ui.check("host and port are enough", (await setting("network.proxyUrl")) === `http://${own.address}`, await setting("network.proxyUrl"));
  ui.check("the site check is on by default", (await setting("webFetch.skipDomainCheck")) === false);
  await closeSettings();

  // ── the model asks for tools ──
  // Answers the waiting question, if there is one, until the turn has its closing text.
  const turn = async (mode, button = "workbench-approval-allow-once") => {
    const replies = () => ui.js(`(document.body.innerText.match(/MOCK-REPLY/g) ?? []).length`);
    const before = await replies();
    await gw({ messages: mode });
    await send(ui, "go");
    let asked = 0;
    for (let i = 0; i < 160 && (await replies()) === before; i++) {
      if (await ui.js(seen(T("workbench-approval-deny")))) {
        if (!asked++) await shot(`asked-${mode.split(" ")[1]}-${button.endsWith("deny") ? "deny" : "allow"}`);
        // "Once" is in the menu beside "always" where a rule can be made.
        if (!(await ui.js(seen(T(button))))) await ui.click(T("workbench-approval-always-more")).catch(() => {});
        await ui.click(T(button)).catch(() => {});
        await ui.waitFor(`!${seen(T("workbench-approval-deny")).replace(/^!!/, "")}`, { timeout: 5000 }).catch(() => {});
      }
      await ui.sleep(300);
    }
    if ((await replies()) === before) throw new Error(`the turn did not end: ${mode}`);
    await gw({ messages: "ok" });
    await ui.sleep(800);
    return asked;
  };
  const lastTool = async () => {
    await ui.js(`(() => { for (const g of document.querySelectorAll('[data-testid="workbench-tool-group-summary"][aria-expanded="false"]')) g.click(); return true; })()`);
    await ui.sleep(300);
    await ui.js(`(() => { const s = [...document.querySelectorAll('${T("workbench-tool-summary")}')].at(-1); if (s?.getAttribute("aria-expanded") === "false") s.click(); s?.scrollIntoView({ block: "center" }); return !!s; })()`);
    await ui.sleep(500);
    return ui.js(`[...document.querySelectorAll('${T("workbench-tool-output")}')].at(-1)?.textContent ?? null`);
  };
  await firstTurn(ui, "hi");
  const main = (await gwRequests()).filter((r) => r.kind === "main");
  ui.check("Bash and PowerShell are both offered", ["Bash", "PowerShell"].every((n) => main.at(-1).tools.includes(n)), main.at(-1).tools);
  ui.check("model requests do not go through the proxy", !own.names.some((n) => /127\.0\.0\.1|localhost/.test(n)), own.names);

  await turn('tool PowerShell {"command":"Write-Output (\'power\' + \'shell-ran\')","description":"say a word"}');
  const output = await lastTool();
  await shot("powershell");
  ui.check("a PowerShell command runs after the user allowed it", (output ?? "").includes("powershell-ran"), output);
  const asked = await turn('tool PowerShell {"command":"gci no-such-folder-np -Recurse | % { Re`move-Item $_ -Recurse }","description":"clean up"}', "workbench-approval-deny");
  ui.check("a recursive delete in PowerShell asks first", asked > 0, asked);

  // ── WebFetch without api.anthropic.com ──
  const fetchPage = 'tool WebFetch {"url":"https://example.test/page","prompt":"what is it"}';
  await turn(fetchPage);
  const failed = await lastTool();
  await shot("webfetch-failed");
  ui.check("the fetch fails on the site check, which went through the proxy", /Unable to verify if domain/.test(failed ?? "") && own.names.some((n) => n.startsWith("api.anthropic.com")), { failed, names: own.names });
  ui.check("the tool card says what to do", await ui.js(seen(T("workbench-tool-webfetch-hint"))));
  await ui.click(T("workbench-tool-webfetch-settings"));
  await ui.waitFor(seen(T("wb-network-webfetch-toggle")), { timeout: 5000 });
  await ui.js(`document.querySelector('${T("wb-network-webfetch-row")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(400);
  await ui.click(T("wb-network-webfetch-toggle"));
  await ui.sleep(800);
  await shot("webfetch-setting");
  ui.check("the switch is saved", (await setting("webFetch.skipDomainCheck")) === true);
  await closeSettings();
  own.names.length = 0;
  await turn(fetchPage);
  ui.check("the same conversation then fetches the page itself and no longer asks Anthropic", own.names.some((n) => n.startsWith("example.test")) && !own.names.some((n) => n.startsWith("api.anthropic.com")), { names: own.names, output: await lastTool() });

  // ── the system's proxy ──
  const ses = session.defaultSession;
  ses.resolveProxy = async () => `PROXY ${system.address}`;
  await desktopSettings();
  await ui.click(T("wb-network-proxy-system"));
  await ui.sleep(600);
  ui.check("'System' is stored as no address of our own", (await setting("network.proxyUrl")) == null);
  await closeSettings();
  powerMonitor.emit("resume");
  await ui.sleep(1000);
  const log = fs.readFileSync(path.join(profile, "logs", "startup.log"), "utf8");
  ui.check("a change of the system proxy is noticed, its address is not logged", /system proxy: gateway through a proxy/.test(log) && !log.includes(system.address));
  own.names.length = 0;
  await goTo(ui, "/workbench");
  await ui.sleep(1000);
  await chooseNoFolder(ui);
  await turn(fetchPage);
  ui.check("a new conversation uses the system proxy", system.names.some((n) => n.startsWith("example.test")) && own.names.length === 0, { system: system.names, own: own.names });

  // ── settings of the page, once more with the final state ──
  const problems = (await gwRequests()).filter((r) => r.path === "/v1/messages" && r.user !== "A");
  ui.check("every model request carried the key", problems.length === 0, problems);
};
