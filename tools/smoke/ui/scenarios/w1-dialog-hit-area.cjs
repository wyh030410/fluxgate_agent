// Windows decides by the page's drag area whether a click moves the window, whatever covers that area. The clicks
// of the other scenarios go straight into the page and do not notice. Here Windows itself is asked (WM_NCHITTEST,
// nothing is clicked): the controls of the key dialog must be clickable over the start screen and in the app.
const { execFile } = require("node:child_process");
const { screen } = require("electron");
const { D, connect, logoutFromMenu, openLoginDialog, seen, skipTour, splashGone, useKey } = require("./lib.cjs");

const DRAG = 2; // HTCAPTION
const CLICK = 1; // HTCLIENT
const SCRIPT = `
Add-Type -Namespace W -Name U -MemberDefinition '
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);'
[void][W.U]::SetProcessDPIAware()
foreach ($p in $env:HIT_POINTS.Split(';')) { $x, $y = $p.Split(',') | ForEach-Object { [int]$_ }
  $r = [IntPtr]::Zero
  [void][W.U]::SendMessageTimeout([IntPtr][long]$env:HIT_WINDOW, 0x84, [IntPtr]::Zero, [IntPtr]((($y -band 0xffff) -shl 16) -bor ($x -band 0xffff)), 2, 2000, [ref]$r)
  [int]$r }`;

module.exports = async (ui) => {
  if (process.platform !== "win32") return ui.check("only Windows is asked (skipped here)", true);
  /** What Windows says about points of the page (CSS pixels). */
  const hits = async (points) => {
    await ui.sleep(500); // the drag area reaches the window a moment after the page changes
    const win = ui.win();
    const at = win.getContentBounds();
    const zoom = win.webContents.getZoomFactor();
    const list = points.map(({ x, y }) => screen.dipToScreenPoint({ x: Math.round(at.x + x * zoom), y: Math.round(at.y + y * zoom) }));
    const handle = win.getNativeWindowHandle();
    // Asynchronous: the window answers from this very process.
    const out = await new Promise((resolve, reject) => execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", SCRIPT], {
      windowsHide: true, timeout: 30000,
      env: { ...process.env, HIT_WINDOW: String(handle.readBigInt64LE()), HIT_POINTS: list.map((p) => `${p.x},${p.y}`).join(";") }
    }, (e, stdout) => (e ? reject(e) : resolve(stdout))));
    return out.trim().split(/\s+/).map(Number);
  };
  const centreOf = (selector) => ui.js(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  const centre = (id) => centreOf(D(id));
  const controls = ["open", "input", "cancel", "submit"];
  const checkDialog = async (where) => {
    const first = await hits(await Promise.all(['[data-testid="web-login-start"]', D("other-way"), D("cancel")].map(centreOf)));
    ui.check(`${where}: the browser button, the link and cancel can be clicked`, first.length === 3 && first.every((h) => h === CLICK), first);
    await useKey(ui);
    const got = await hits(await Promise.all(controls.map(centre)));
    ui.check(`${where}: ${controls.join(", ")} can be clicked`, got.length === controls.length && got.every((h) => h === CLICK), got);
  };

  await ui.waitFor(seen('[data-testid="splash-login-btn"]'), { timeout: 30000 });
  ui.check("the start screen itself moves the window", (await hits([{ x: 40, y: 300 }]))[0] === DRAG);
  await ui.click('[data-testid="splash-login-btn"]');
  await ui.waitFor(seen(D("dialog")), { timeout: 10000 });
  await checkDialog("over the start screen");
  await ui.click(D("cancel"));
  await ui.waitFor(`!document.querySelector('${D("dialog")}')`, { timeout: 5000 });

  // The mock's site is not the official one, so opening it fails and the notice about that stays until it is closed.
  const failed = '[data-testid="site-open-failed"]';
  await ui.click('[data-testid="splash-website-btn"]');
  await ui.waitFor(seen(failed), { timeout: 5000 });
  const got = await hits(await Promise.all(['[data-testid="site-open-copy"]', '[data-testid="site-open-close"]'].map(centreOf)));
  ui.check("the notice about the browser: copy and close can be clicked over the start screen", got.length === 2 && got.every((h) => h === CLICK), got);
  await ui.click('[data-testid="splash-login-btn"]');
  await connect(ui, "A");
  await splashGone(ui);
  ui.check("the notice is gone once connected", !(await ui.js(seen(failed))));
  await skipTour(ui);
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await checkDialog("in the app");
};
