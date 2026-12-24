// Right-click menu for text in the app's own windows. Electron shows none by itself, and raises "context-menu"
// only when the page has not handled the click, so the interface's own menus stay as they are.
import type { ContextMenuParams, MenuItemConstructorOptions, WebContents } from "electron";

const LABELS = {
  zh: { undo: "撤销", cut: "剪切", copy: "复制", paste: "粘贴", selectAll: "全选" },
  en: { undo: "Undo", cut: "Cut", copy: "Copy", paste: "Paste", selectAll: "Select all" }
} as const;

type Params = Pick<ContextMenuParams, "isEditable" | "selectionText" | "editFlags">;
type Target = Pick<WebContents, "undo" | "cut" | "copy" | "paste" | "selectAll">;

/** Menu for a click, or null when there is nothing to do with text here. */
export function textMenuTemplate(params: Params, target: Target, locale: "zh" | "en"): MenuItemConstructorOptions[] | null {
  const t = LABELS[locale], can = params.editFlags;
  if (params.isEditable)
    return [
      { label: t.undo, enabled: can.canUndo, click: () => target.undo() },
      { type: "separator" },
      { label: t.cut, enabled: can.canCut, click: () => target.cut() },
      { label: t.copy, enabled: can.canCopy, click: () => target.copy() },
      { label: t.paste, enabled: can.canPaste, click: () => target.paste() },
      { type: "separator" },
      { label: t.selectAll, enabled: can.canSelectAll, click: () => target.selectAll() }
    ];
  if (params.selectionText.trim()) return [{ label: t.copy, enabled: can.canCopy, click: () => target.copy() }];
  return null;
}

export function attachTextMenu(win: any, opts: { locale: () => "zh" | "en"; Menu: any }) {
  win.webContents.on("context-menu", (_event: unknown, params: ContextMenuParams) => {
    if (win.isDestroyed()) return;
    const template = textMenuTemplate(params, win.webContents, opts.locale());
    if (template) opts.Menu.buildFromTemplate(template).popup({ window: win });
  });
}
