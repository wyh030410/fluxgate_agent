// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var UNLOAD_TEXT = {
  zh: {
    title: "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539",
    message: "\u6709\u4FEE\u6539\u8FD8\u6CA1\u6709\u4FDD\u5B58\u3002\u79BB\u5F00\u4F1A\u4E22\u5931\u8FD9\u4E9B\u4FEE\u6539\u3002",
    detail: "\u9009\u300C\u7559\u4E0B\u300D\u56DE\u5230\u5E94\u7528\uFF0C\u5148\u4FDD\u5B58\u4FEE\u6539\u3002",
    leave: "\u79BB\u5F00",
    stay: "\u7559\u4E0B"
  },
  en: {
    title: "Unsaved changes",
    message: "Some changes are not saved yet. Leaving discards them.",
    detail: "Choose Stay to go back and save them first.",
    leave: "Leave",
    stay: "Stay"
  }
};
function unloadQuestion(locale) {
  const t = UNLOAD_TEXT[locale];
  return { type: "warning", title: t.title, message: t.message, detail: t.detail, buttons: [t.leave, t.stay], defaultId: 1, cancelId: 1, noLink: true };
}
function createUnloadGuard(ctx) {
  const setTimer = ctx.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = ctx.clearTimer ?? ((h) => clearTimeout(h));
  let pending = null;
  let nativeCloseAllowed = false;
  return {
    /** True only while closeWithBeforeUnload() closes the window (main's 'close' handler lets it through). */
    get nativeCloseAllowed() {
      return nativeCloseAllowed;
    },
    /** webContents 'will-prevent-unload': the page refused to unload (unsaved changes). */
    onWillPreventUnload(event) {
      let leave = false;
      try {
        leave = ctx.ask(unloadQuestion(ctx.locale())) === 0;
      } catch (err) {
        ctx.log?.(`unload question failed: ${err?.message ?? err}`);
      }
      ctx.log?.(`page has unsaved changes: user chose ${leave ? "leave" : "stay"}`);
      if (leave) {
        event.preventDefault();
        return;
      }
      const resolve4 = pending;
      if (resolve4) setTimer(() => resolve4("stayed"), 0);
    },
    /** Close `win` the native way (beforeunload runs); see the module comment. */
    closeWithBeforeUnload(win, timeoutMs = 5e3) {
      return new Promise((resolve4) => {
        if (win.isDestroyed()) {
          resolve4("closed");
          return;
        }
        let settled = false;
        const finish = (outcome) => {
          if (settled) return;
          settled = true;
          clearTimer(timer);
          try {
            win.removeListener("closed", onClosed);
          } catch {
          }
          if (pending === finish) pending = null;
          nativeCloseAllowed = false;
          resolve4(outcome);
        };
        const onClosed = () => finish("closed");
        const timer = setTimer(() => finish("timeout"), timeoutMs);
        pending = finish;
        nativeCloseAllowed = true;
        try {
          win.once("closed", onClosed);
          win.close();
        } catch (err) {
          ctx.log?.(`native close failed: ${err?.message ?? err}`);
          finish("timeout");
        }
      });
    }
  };
}

export { UNLOAD_TEXT, createUnloadGuard, unloadQuestion };
