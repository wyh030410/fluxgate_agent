// Computer use: the area of "zoom", and "open_application".
import { appNameOf, levelRank, normalizeExePath } from "./apps";
import { CuDriverError, abortable } from "./driver";
import { decideAccess } from "./policy";

const text = (t: any) => ({ content: [{ type: "text", text: t }] });
const fail = (t: any) => ({ content: [{ type: "text", text: t }], isError: true });

/** [x0, y0, x1, y1] in pixels of the last screenshot -> [x, y, width, height] in the window; a string says what is wrong. */
export function regionToWindow(region: any, g: any) {
  const [x0, y0, x1, y1] = region;
  if (x1 <= x0 || y1 <= y0) return "region must be [x0, y0, x1, y1] with x0 < x1 and y0 < y1.";
  if (x1 > g.imageW || y1 > g.imageH) return `The region is outside the last screenshot (${g.imageW} x ${g.imageH}).`;
  const x = Math.floor(x0 * g.windowW / g.imageW), y = Math.floor(y0 * g.windowH / g.imageH);
  return [x, y, Math.max(1, Math.ceil(x1 * g.windowW / g.imageW) - x), Math.max(1, Math.ceil(y1 * g.windowH / g.imageH) - y)];
}

const plain = (name: any) => name.normalize("NFKC").trim().toLowerCase().replace(/\.exe$/, "").replace(/\s+/g, " ");
const exeName = (exe: any) => exe.split("\\").pop();
const UNINSTALLER = /\bunins|uninstall|\u5378\u8f7d/i;

/** The app with that name; no guessing: names that only contain it are offered for a second call. */
export function matchApp(apps: any, name: any) {
  const wanted = plain(name), usable = apps.filter((a: any) => !UNINSTALLER.test(a.name) && !UNINSTALLER.test(exeName(a.exePath)));
  for (const same of [(a: any) => plain(a.name) === wanted, (a: any) => plain(exeName(a.exePath)) === wanted]) {
    const found = [...new Map(usable.filter(same).map((a: any) => [a.exePath.toLowerCase(), a])).values()];
    if (found.length > 0) return { found };
  }
  return { found: [], similar: usable.filter((a: any) => plain(a.name).includes(wanted)) };
}

/**
 * Opens an app of the Start menu, or the window it already has. The name only selects an entry of the system's own
 * list; the program behind it (path and verified signer) goes through the same rules, access prompt, lock, indicator
 * and stop as every other action, and the helper starts it only if it is still that program.
 */
export async function openApplication(service: any, ctx: any, call: any, signal: any) {
  const driver = service.driver(), step = (work: any): any => (service.stats.driverCalls++, work);
  const { found, similar }: any = matchApp(await step(driver.listApps(signal)), call.app);
  if (found.length !== 1) {
    const denied = new Set(service.listApps().filter((a: any) => a.access === "deny" && a.exePath).map((a: any) => normalizeExePath(a.exePath)));
    const names = [...new Set((found.length ? found : similar).filter((a: any) => !denied.has(normalizeExePath(a.exePath)) && service.appFor({ ...a, pid: 0, title: null }).access !== "deny").map((a: any) => a.name))].slice(0, 5);
    if (found.length > 1) return fail(`More than one app is called "${call.app}". Ask the user to open the right one, then call list_windows.`);
    return fail(`No app with this name is in the Start menu.${names.length ? ` Similar names: ${names.join(", ")}.` : ""}`);
  }
  const start = await step(driver.appInfo(found[0].id, signal)), asWindow = (a: any) => ({ ...a, pid: 0, title: null });
  let app = service.appFor(asWindow(start)), decision = decideAccess(app, call, service.granted(ctx.sessionId, app.appId));
  const refuse = (t: any) => (service.stats.refused++, fail(t));
  if (decision.kind === "deny") return refuse(decision.message);
  if (decision.kind === "ask") {
    const answer = await service.requestAccess(ctx, app, app.level ?? "view", signal);
    if (answer === "cancelled" || signal.aborted) throw new CuDriverError("cancelled", "cancelled");
    if (answer !== "allow_session") return refuse(answer === "timeout" ? `No answer to the access request for ${app.displayName}; nothing was done.` : `The user denied access to ${app.displayName}.`);
  }
  let late: any = null;
  const keep = (p: any) => { late = p; }, release = await service.acquire(signal);
  try {
    const again = service.gate(ctx);
    if (again) return refuse(again);
    const now = await step(driver.appInfo(start.id, signal));
    app = service.appFor(asWindow(now)), decision = decideAccess(app, call, service.granted(ctx.sessionId, app.appId));
    if (now.exePath !== start.exePath || now.signer !== start.signer) return fail("The app changed in the Start menu meanwhile, so it was not opened.");
    if (decision.kind !== "allow") return refuse(decision.kind === "deny" ? decision.message : `Access to ${app.displayName} was withdrawn.`);
    if (!(await service.showActivity(ctx, app, "", "open", signal))) return fail("Nothing was done: the on-screen indicator that shows which app is being controlled is not available.");
    const windows = async () => (await step(driver.listWindows(signal))).filter((w: any) => { const a = service.appFor(w); return a.appId === app.appId && a.configurable; });
    const done = (list: any, how: any) => text(JSON.stringify({ app: app.displayName, app_id: appNameOf(app.appId), result: how, level: app.level, windows: list.map((w: any) => ({ window_id: w.id, title: w.title, width: w.bounds.width, height: w.bounds.height, minimized: w.minimized })) }));
    const open = await windows();
    if (open.length > 0) {
      // Bringing a window to the front is input: apps that may only be looked at stay where they are.
      if (levelRank(app.level) < levelRank("click")) return done(open, "already open");
      const settings = service.settings();
      await service.settle(step(driver.mouse({ windowId: open[0].id, pid: open[0].pid, mode: settings.inputMode, strict: app.category === "browser" }, { action: "activate" }, signal)), signal, keep);
      return service.touchIdle(ctx.sessionId), done(await windows(), "already open, first window brought to the front");
    }
    await service.settle(step(driver.launchApp(now, signal)), signal, keep);
    for (const end = Date.now() + (service.opts.openWaitMs ?? 1e4); Date.now() < end;) {
      await abortable(service.opts.openPollMs ?? 300, signal);
      const list = await windows();
      if (list.length > 0) return service.touchIdle(ctx.sessionId), done(list, "opened");
    }
    return done([], "started, but it has no window yet; call list_windows in a moment (the window can also belong to another program)");
  } finally {
    late ? late.then(release, release) : release();
  }
}
