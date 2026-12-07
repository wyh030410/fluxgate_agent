// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function resolveShortcut(input, isPackaged, platform = process.platform) {
  if (input.type !== "keyDown") return null;
  if (input.key === "F11") return "fullscreen";
  if (!isPackaged && input.key === "F12" && !input.control && !input.meta && !input.alt && !input.shift) return "devtools";
  void platform;
  return null;
}
function buildMenuTemplate(platform, appName) {
  if (platform !== "darwin") return null;
  return [
    {
      label: appName,
      submenu: [
        { role: "about" },
        { role: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "unhide" },
        { role: "separator" },
        { role: "quit" }
      ]
    },
    {
      label: "\u7F16\u8F91",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { role: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" }
      ]
    },
    {
      label: "\u7A97\u53E3",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        // Not Cmd+W: that chord belongs to the workbench (closes the active panel / tab, asks
        // about drafts first). The window still closes from the title bar button and Cmd+Shift+W.
        { role: "close", accelerator: "Command+Shift+W" }
      ]
    }
  ];
}

export { buildMenuTemplate, resolveShortcut };
