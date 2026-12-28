// Computer use: "zoom" and "open_application" with the fake desktop, and the parts of the Windows helper that can be
// asked without touching anybody's windows. No app is started here.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

const HELPER = path.resolve("../../resources/workbench-w5/fluxgate-cu-helper.ps1");
const CTX = { accountId: "fluxgate:a", sessionId: "11111111-1111-4111-8111-111111111111" };
let mod, dir, awake;
test.before(async () => {
  // The service's own timers do not keep a process alive; without this it can end in the middle of a wait.
  awake = setInterval(() => {}, 1000);
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/computer-use-"));
  mod = await import(pathToFileURL(await bundle("test/computer-use-entry.ts", dir)).href);
});
test.after(() => clearInterval(awake));
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const CALC = { id: "calc", name: "Calculator", exePath: "C:\\Apps\\Calc\\calc.exe", signer: "Example Corp", window: { id: "77", title: "Calculator" } };
const APPS = [CALC,
  { id: "mail", name: "Mail Pro", exePath: "C:\\Apps\\Mail\\mail.exe", window: { id: "78", title: "Inbox" } },
  { id: "mail2", name: "Mail Lite", exePath: "C:\\Apps\\Lite\\lite.exe" },
  { id: "rm", name: "Uninstall Mail Pro", exePath: "C:\\Apps\\Mail\\unins000.exe" },
  { id: "vault", name: "KeePass", exePath: "C:\\Apps\\KeePass\\KeePass.exe" },
  { id: "chrome", name: "Google Chrome", exePath: "C:\\Apps\\Chrome\\chrome.exe", window: { id: "79", title: "New tab" } },
  { id: "a1", name: "Twice", exePath: "C:\\Apps\\One\\a.exe" }, { id: "a2", name: "Twice", exePath: "C:\\Apps\\Two\\b.exe" }];

/** answer: what the user says to the access prompt; ack: whether the indicator shows up. */
async function desk({ apps = APPS, windows = [], answer = "allow_session", ack = true, ...opts } = {}) {
  const driver = new mod.FakeDesktopDriver({ apps, windows }), asked = [], shown = [];
  const service = new mod.ComputerUseService({
    store: new mod.MemoryComputerUseStore({ settings: { enabled: true } }), driver, platform: "win32", indicatorTimeoutMs: 100, openPollMs: 5, openWaitMs: 200,
    onAccess: (req, state) => { if (state === "requested") { asked.push(req); queueMicrotask(() => answer && service.answerAccess(req.requestId, answer)); } }, ...opts
  });
  service.activity.subscribe((s) => { if (s.active) { shown.push(`${s.active.action} ${s.active.appName}`); if (ack) queueMicrotask(() => service.activity.ack(s.active.key)); } });
  await service.checkSystem();
  const call = async (c, signal) => { const r = await service.call(CTX, c, signal); let json = null; try { json = JSON.parse(r.content[0].text); } catch {} return { error: r.isError === true, text: r.content[0].text, json, image: r.content[1] }; };
  return { driver, service, asked, shown, call, open: (app, signal) => call({ tool: "open_application", app }, signal), launched: () => driver.actions.filter((a) => a.kind === "launch").map((a) => a.appId) };
}

test("open_application asks once, says so on screen, starts the app and returns its window", async () => {
  const d = await desk();
  const first = await d.open("calculator");
  assert.deepEqual([first.error, first.json.result, first.json.windows.map((w) => w.window_id)], [false, "opened", ["77"]], first.text);
  assert.deepEqual(d.asked.map((a) => [a.appName, a.exePath, a.signer]), [["calc", CALC.exePath, "Example Corp"]]);
  assert.deepEqual([d.shown[0], d.launched()], ["open calc", ["calc"]]);
  // The window is usable with the same approval; a second call brings it to the front instead of starting it again.
  assert.equal((await d.call({ tool: "screenshot", windowId: "77" })).error, false);
  const second = await d.open("calc.exe");
  assert.match(second.json.result, /already open/);
  assert.deepEqual([d.asked.length, d.launched(), d.driver.actionsFor("77", "mouse").map((a) => a.detail.action)], [1, ["calc"], ["activate"]]);
});

test("nothing is started without an approval, without the indicator, after a stop or for a protected or denied app", async () => {
  for (const [opts, app, says] of [[{ answer: "deny" }, "Calculator", /denied access/], [{ ack: false }, "Calculator", /indicator/], [{}, "KeePass", /denied apps list/]]) {
    const d = await desk(opts), r = await d.open(app);
    assert.equal(r.error, true);
    assert.match(r.text, says);
    assert.deepEqual(d.launched(), []);
  }
  const stopped = await desk({ answer: null }), waiting = stopped.open("Calculator");
  await new Promise((r) => setTimeout(r, 20));
  stopped.service.stop({ source: "button" });
  assert.match((await waiting).text, /Stopped by the user/);
  assert.match((await stopped.open("Calculator")).text, /Stopped by the user/);
  assert.deepEqual(stopped.launched(), []);

  const denied = await desk();
  await denied.open("Calculator");
  denied.service.revokeApp(denied.asked[0].appId);
  assert.match((await denied.open("Calculator")).text, /denied apps list/);
  assert.match((await denied.open("Calc")).text, /denied apps list/, "found by its program name");
  assert.doesNotMatch((await denied.open("ulator")).text, /Similar/, "a denied app is not offered");
  const off = await desk();
  await off.service.updateSettings({ enabled: false });
  assert.match((await off.open("Calculator")).text, /turned off/);
});

test("only a name from the Start menu opens something: no path, no arguments, no guess", async () => {
  const d = await desk();
  for (const app of ["C:\\Windows\\System32\\cmd.exe", "Calculator /x", "..\\calc", "Uninstall Mail Pro"]) assert.match((await d.open(app)).text, /No app with this name/, app);
  const near = await d.open("ail");
  assert.match(near.text, /No app with this name[\s\S]+Mail Pro, Mail Lite\./);
  assert.doesNotMatch(near.text, /Uninstall/);
  assert.doesNotMatch((await d.open("Pass")).text, /KeePass/, "a password manager is not named");
  assert.match((await d.open("Twice")).text, /More than one app/);
  assert.deepEqual([d.launched(), d.asked.length], [[], 0]);
});

test("another program under the same entry is not started; an app that may only be looked at is not brought forward", async () => {
  const apps = APPS.map((a) => ({ ...a })), d = await desk({ apps, answer: null });
  const waiting = d.open("Calculator");
  await new Promise((r) => setTimeout(r, 20));
  apps[0].exePath = "C:\\Temp\\other.exe";
  d.service.answerAccess(d.asked[0].requestId, "allow_session");
  assert.match((await waiting).text, /changed in the Start menu/);
  assert.deepEqual(d.launched(), []);

  const web = await desk({ windows: [{ id: "5", exePath: "C:\\Apps\\Chrome\\chrome.exe", title: "Page" }] });
  const r = await web.open("Google Chrome");
  assert.deepEqual([r.json.result, r.json.level, r.json.windows.map((w) => w.window_id), web.driver.actions.length], ["already open", "view", ["5"], 0]);
});

test("an app without a window yet says so; stopping ends the wait", async () => {
  const slow = await desk({ apps: [{ ...CALC, window: null }] });
  assert.match((await slow.open("Calculator")).json.result, /no window yet/);
  const long = await desk({ apps: [{ ...CALC, window: null }], openWaitMs: 60000 }), t0 = Date.now(), waiting = long.open("Calculator");
  await new Promise((r) => setTimeout(r, 60));
  long.service.stop({ source: "button" });
  assert.match((await waiting).text, /Stopped by the user/);
  assert.ok(Date.now() - t0 < 5000);
});

test("zoom: the area of the last screenshot in the window's own pixels; clicks keep the screenshot's pixels", async () => {
  const d = await desk({ windows: [{ id: "1", exePath: "C:\\Apps\\Big\\big.exe", bounds: { x: 0, y: 0, width: 2560, height: 1600 } }] });
  const zoom = (region) => d.call({ tool: "zoom", windowId: "1", region });
  assert.match((await zoom([0, 0, 10, 10])).text, /Take a screenshot/);
  const shot = await d.call({ tool: "screenshot", windowId: "1" });
  assert.deepEqual([shot.json.width, shot.json.height], [1280, 800]);
  const z = await zoom([100, 50, 300, 150]);
  assert.deepEqual([d.driver.actions.at(-1).detail.crop, z.json.width, z.json.height, z.image.type], [[200, 100, 400, 200], 800, 400, "image"]);
  assert.match(z.json.note, /last screenshot/);
  await d.call({ tool: "mouse", windowId: "1", action: "click", x: 100, y: 50 });
  assert.deepEqual([d.driver.actions.at(-1).detail.x, d.driver.actions.at(-1).detail.y], [200, 100]);
  assert.match((await zoom([10, 10, 10, 20])).text, /x0 < x1/);
  assert.match((await zoom([0, 0, 1281, 20])).text, /outside the last screenshot/);
  d.driver.windows.get("1").bounds.width = 1000;
  assert.match((await zoom([0, 0, 10, 10])).text, /another size/);
  assert.deepEqual([d.asked.length, d.shown[0], d.shown.some((s) => s.startsWith("zoom"))], [1, "screenshot big", false], "one approval; shown as viewing");
});

test("the tools the model gets", () => {
  const made = mod.buildComputerUseServer({ tool: (name, description, shape, run, extra) => ({ name, shape, extra }), createSdkMcpServer: (s) => s }, {}, CTX).tools;
  assert.deepEqual(made.map((t) => t.name), ["list_windows", "screenshot", "zoom", "open_application", "mouse", "keyboard"]);
  const by = Object.fromEntries(made.map((t) => [t.name, t]));
  assert.equal(by.zoom.shape.region.safeParse([1, 2, 3]).success, false);
  assert.deepEqual([by.open_application.shape.app.safeParse(" ").success, by.open_application.extra.annotations.readOnlyHint], [false, false]);
});

test("the Windows helper lists the Start menu and refuses to start anything but the authorised program", { skip: process.platform !== "win32" }, async () => {
  const driver = new mod.WindowsDesktopDriver({ helperPath: HELPER, startTimeoutMs: 120_000 }); // the first start compiles, slowly on a busy computer
  try {
    const apps = await driver.listApps();
    assert.ok(apps.length > 0 && apps.every((a) => a.id && a.name && /^[A-Za-z]:\\.+\.exe$/i.test(a.exePath)), `${apps.length} apps`);
    const info = await driver.appInfo(apps[0].id);
    assert.equal(info.exePath === apps[0].exePath && info.id === apps[0].id, true);
    await assert.rejects(driver.launchApp({ ...info, exePath: "C:\\Windows\\System32\\cmd.exe" }), { code: "app_changed" });
    await assert.rejects(driver.launchApp({ ...info, signer: "Somebody Else" }), { code: "app_changed" });
    for (const id of ["C:\\Windows\\System32\\cmd.exe", "https://example.com", "..", ""]) await assert.rejects(driver.appInfo(id), { code: "app_changed" }, id);
  } finally {
    await driver.close();
  }
});

test("the Windows helper captures the area asked for, enlarged at most twice", { skip: process.platform !== "win32" }, async () => {
  // A window of the test's own process, far outside every screen and without a taskbar button.
  const script = path.join(dir, "crop.ps1");
  await writeFile(script, `$ErrorActionPreference = 'Stop'
$text = [IO.File]::ReadAllText($env:CU_HELPER, [Text.Encoding]::UTF8)
$source = [regex]::Match($text, "(?s)\\$source = @'\\r?\\n(.*?)\\r?\\n'@").Groups[1].Value
Add-Type -TypeDefinition $source -ReferencedAssemblies System.Drawing, System.Web.Extensions, System.Xml
Add-Type -AssemblyName System.Windows.Forms
$form = New-Object Windows.Forms.Form -Property @{ FormBorderStyle = 'None'; StartPosition = 'Manual'; ShowInTaskbar = $false; Text = 'crop test'; Bounds = (New-Object Drawing.Rectangle -30000, -30000, 400, 200); BackColor = 'Blue' }
$panel = New-Object Windows.Forms.Panel -Property @{ Bounds = (New-Object Drawing.Rectangle 100, 40, 50, 30); BackColor = 'Red' }
$form.Controls.Add($panel); $form.Show()
$shoot = [FluxgateWbCu.Host].GetMethod('Screenshot', [Reflection.BindingFlags]'NonPublic,Static')
# A new window has nothing to print until the system has composed it once: the first pictures only wake it up.
foreach ($crop in @(@(0, 0, 9, 9), @(0, 0, 9, 9), @(0, 0, 9, 9), $null, @(100, 40, 50, 30), @(90, 40, 20, 30), @(500, 0, 10, 10))) {
  $req = New-Object 'Collections.Generic.Dictionary[string,object]'
  $req['hwnd'] = $form.Handle.ToInt64().ToString()
  if ($crop) { $req['crop'] = [object[]]$crop }
  $list = New-Object 'object[]' 1; $list[0] = $req.PSObject.BaseObject
  $form.Refresh(); [Windows.Forms.Application]::DoEvents(); Start-Sleep -Milliseconds 100
  try {
    $r = $shoot.Invoke($null, $list) | ConvertFrom-Json
    $b = New-Object Drawing.Bitmap (New-Object IO.MemoryStream (, [Convert]::FromBase64String($r.png)))
    '{0}x{1} of {2}x{3} {4} {5}' -f $r.width, $r.height, $r.windowWidth, $r.windowHeight, $b.GetPixel(2, 2).Name, $b.GetPixel($b.Width - 3, $b.Height - 3).Name
  } catch { $e = $_.Exception.GetBaseException(); if ($e.Code) { $e.Code } else { $e.Message } }
}
$form.Close()
`);
  const run = `& ([scriptblock]::Create([IO.File]::ReadAllText($env:CU_SCRIPT)))`;
  const out = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Sta", "-Command", run], { env: { ...process.env, CU_HELPER: HELPER, CU_SCRIPT: script }, encoding: "utf8", windowsHide: true });
  assert.deepEqual(out.trim().split(/\r?\n/).slice(3), ["400x200 of 400x200 ff0000ff ff0000ff", "100x60 of 400x200 ffff0000 ffff0000", "40x60 of 400x200 ff0000ff ffff0000", "point_outside"]);
});

test("the switch counts at once, also when another page only stored it; an engine that starts meanwhile waits", async () => {
  const applied = [], store = new mod.MemoryComputerUseStore({ settings: { enabled: false } }), driver = new mod.FakeDesktopDriver({ apps: APPS });
  const probe = driver.probe.bind(driver);
  driver.probe = async () => { await new Promise((r) => setTimeout(r, 60)); return probe(); };
  const cu = mod.createComputerUse({ store, driver, platform: "win32", sdk: { tool: (name) => ({ name }), createSdkMcpServer: (s) => s }, onApplied: (on) => applied.push([on, cu.service.toolsAvailable()]) });
  assert.deepEqual(await cu.mcpServersForAsync(CTX), {});
  store.setSettings({ enabled: true });
  const turning = cu.service.applyEnabled();
  assert.equal(cu.service.toolsAvailable(), false, "the helper is still starting");
  assert.deepEqual(Object.keys(await cu.mcpServersForAsync(CTX)), ["fluxgate-computer"]);
  await turning;
  await cu.service.applyEnabled();
  assert.deepEqual(applied, [[true, true]], "once, and only when the tools are there");
  store.setSettings({ enabled: false });
  await cu.service.applyEnabled();
  assert.deepEqual([applied.at(-1), await cu.mcpServersForAsync(CTX)], [[false, false], {}]);
  await cu.service.updateSettings({ enabled: true });
  assert.deepEqual(applied.at(-1), [true, true], "the switch of its own page does the same");
  // On and off again before the helper answered: no engine is told about the first.
  await cu.service.updateSettings({ enabled: false });
  applied.length = 0;
  const on = cu.service.updateSettings({ enabled: true });
  await cu.service.updateSettings({ enabled: false });
  await on;
  assert.deepEqual(applied, [[false, false]]);
  await cu.shutdown();
});

test("the model knows that it can control the computer, when, and where that is turned on", () => {
  const text = mod.computerUsePrompt();
  assert.match(text, /do not say it is impossible/);
  assert.match(text, /say yes: ordinary apps after the user allows each one/);
  // The names as the settings show them.
  const part = (name) => JSON.parse(readFileSync(path.resolve(`../frontend/src/locales/parts/${name}.zh.json`), "utf8"));
  assert.ok(text.includes(part("workbench-settings").wbSettings.nav.defaults) && text.includes(part("workbench-computer-use").workbench.computerUse.title));
});
