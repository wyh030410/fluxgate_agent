// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { BUILD_KIND } from "../fluxgate-site";

function parseDesktopPrefs(settings) {
  if (!settings || typeof settings !== "object") return null;
  const machine = settings.machine;
  if (!machine || typeof machine !== "object" || Array.isArray(machine)) return null;
  const m = machine;
  return {
    launchOnStartup: m["desktop.launchOnStartup"] === true,
    minimizeToTray: m["desktop.minimizeToTray"] === true
  };
}
function applyLaunchOnStartup(app3, enabled, o) {
  // A qa build neither reads nor changes the login item: it could be the one of an installed Fluxgate.
  if (!app3.isPackaged || BUILD_KIND === "qa") return "skipped";
  if (o.platform !== "win32" && o.platform !== "darwin") return "skipped";
  if (typeof app3.setLoginItemSettings !== "function") return "skipped";
  try {
    const current2 = typeof app3.getLoginItemSettings === "function" ? app3.getLoginItemSettings()?.openAtLogin === true : null;
    if (current2 === enabled) return "unchanged";
    app3.setLoginItemSettings({ openAtLogin: enabled });
    o.log?.(`login item: ${enabled ? "registered" : "removed"}`);
    return "applied";
  } catch (err) {
    o.log?.(`login item: not changed: ${err?.message ?? err}`);
    return "failed";
  }
}
function closeAction(o) {
  if (o.sessionEnding) return "quit";
  return o.prefs?.minimizeToTray === true ? "tray" : "quit";
}
var TRAY_TEXT = {
  zh: { open: "\u6253\u5F00", quit: "\u9000\u51FA", tooltip: "Fluxgate Agent" },
  en: { open: "Open", quit: "Quit", tooltip: "Fluxgate Agent" }
};
function createTrayController(ctx) {
  let tray = null;
  const alive = () => !!tray && !(tray.isDestroyed?.() ?? false);
  return {
    ensure() {
      if (alive()) return true;
      try {
        const t = TRAY_TEXT[ctx.locale()];
        const created = ctx.createTray();
        created.setToolTip(t.tooltip);
        created.setContextMenu(ctx.buildMenu([
          { label: t.open, click: () => ctx.show() },
          { label: t.quit, click: () => ctx.quit() }
        ]));
        created.on("click", () => ctx.show());
        created.on("double-click", () => ctx.show());
        tray = created;
        return true;
      } catch (err) {
        ctx.log?.(`tray: unavailable: ${err?.message ?? err}`);
        tray = null;
        return false;
      }
    },
    get active() {
      return alive();
    },
    destroy() {
      const t = tray;
      tray = null;
      try {
        if (t && !(t.isDestroyed?.() ?? false)) t.destroy();
      } catch {
      }
    }
  };
}

export { TRAY_TEXT, applyLaunchOnStartup, closeAction, createTrayController, parseDesktopPrefs };
