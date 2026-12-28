// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs from "node:fs";
import { BUILD_KIND } from "../fluxgate-site";

function parseDesktopPrefs(settings) {
  if (!settings || typeof settings !== "object") return null;
  const machine = settings.machine;
  if (!machine || typeof machine !== "object" || Array.isArray(machine)) return null;
  const m = machine;
  return {
    launchOnStartup: m["desktop.launchOnStartup"] === true,
    minimizeToTray: m["desktop.minimizeToTray"] === true,
    notifications: m["notifications.enabled"] !== false,
    autoUpdate: m["desktop.autoUpdate"] !== false,
    globalShortcut: m["desktop.globalShortcut"] ?? null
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
var TRAY_HINT = {
  zh: { title: "Fluxgate Agent 仍在运行", body: "窗口已收到系统托盘。点击托盘图标可重新打开，右键选择“退出”可完全退出。" },
  en: { title: "Fluxgate Agent is still running", body: "It stays in the system tray. Click the icon to open it again, or right-click it and choose Quit." }
};
var MENU_BAR_HINT = {
  zh: { title: "Fluxgate Agent 仍在运行", body: "窗口已收到菜单栏。点击菜单栏图标可重新打开或退出。" },
  en: { title: "Fluxgate Agent is still running", body: "It stays in the menu bar. Click the icon to open it again or to quit." }
};
/** Tells once, ever, that closing the window left the app running; `file` remembers it. */
function createTrayHint(ctx) {
  let told = false;
  return () => {
    if (told || !ctx.enabled() || !ctx.isSupported()) return false;
    told = true;
    try {
      if (fs.existsSync(ctx.file())) return false;
      // Written first: a hint that cannot be remembered would come back with every close.
      fs.writeFileSync(ctx.file(), "1\n");
      const note = ctx.create({ ...(ctx.platform === "darwin" ? MENU_BAR_HINT : TRAY_HINT)[ctx.locale()], silent: true });
      note.on("click", () => ctx.show());
      note.show();
      return true;
    } catch (err) {
      ctx.log?.(`tray hint: not shown: ${err?.message ?? err}`);
      return false;
    }
  };
}
/** The menu bar shows a picture in its own size: 18 pt, and twice the pixels for Retina screens. */
function macTrayImage(nativeImage, file) {
  const full = nativeImage.createFromPath(file);
  const icon = nativeImage.createEmpty();
  for (const scaleFactor of [1, 2]) {
    const size = 18 * scaleFactor;
    icon.addRepresentation({ scaleFactor, buffer: full.resize({ width: size, height: size, quality: "best" }).toPNG() });
  }
  return icon;
}
/** macOS: a window that is hidden in full screen leaves its black screen behind, so it leaves full screen first. */
function hideWindow(win, platform = process.platform) {
  if (platform !== "darwin" || !win.isFullScreen()) {
    win.hide();
    return;
  }
  win.once("leave-full-screen", () => {
    if (!win.isDestroyed()) win.hide();
  });
  win.setFullScreen(false);
}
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

export { TRAY_TEXT, applyLaunchOnStartup, closeAction, createTrayController, createTrayHint, hideWindow, macTrayImage, parseDesktopPrefs };
