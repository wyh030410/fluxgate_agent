// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";

import * as import_node_path7 from "node:path";
var WORKBENCH_DIAGNOSTICS = "studio:workbench:diagnostics";
function registerDiagnostics(ctx) {
  let disposed = false;
  ctx.ipcMain.handle(WORKBENCH_DIAGNOSTICS, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length) return { ok: false, error: "INVALID_ARGUMENT" };
    try {
      const data = await ctx.collect();
      if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
      return { ok: true, data };
    } catch {
      return { ok: false, error: "DIAGNOSTICS_UNAVAILABLE" };
    }
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(WORKBENCH_DIAGNOSTICS);
  };
}
var WORKBENCH_REVEAL_LOGS = "studio:workbench:reveal-logs";
function registerRevealLogs(ctx) {
  let disposed = false;
  ctx.ipcMain.handle(WORKBENCH_REVEAL_LOGS, async (event, ...args) => {
    let trusted = false;
    try {
      trusted = !disposed && ctx.verifySender(event);
    } catch {
      trusted = false;
    }
    if (!trusted) return { ok: false, error: "FORBIDDEN" };
    if (args.length) return { ok: false, error: "INVALID_ARGUMENT" };
    try {
      if (ctx.exists(ctx.logFile)) ctx.shell.showItemInFolder(ctx.logFile);
      else if (await ctx.shell.openPath((0, import_node_path7.dirname)(ctx.logFile))) return { ok: false, error: "OPEN_FAILED" };
      return { ok: true };
    } catch {
      return { ok: false, error: "OPEN_FAILED" };
    }
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(WORKBENCH_REVEAL_LOGS);
  };
}

export { WORKBENCH_DIAGNOSTICS, WORKBENCH_REVEAL_LOGS, registerDiagnostics, registerRevealLogs };
