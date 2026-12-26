// Single preload for the backend utility process in hidden UI runs, given through NODE_OPTIONS
// (Electron's utility process ignores --import in execArgv): the outbound recorder (it writes a
// "recorder-loaded" marker with its process type, entry and pid) and the Electron-ABI better-sqlite3
// binary redirect.
import "../outbound-recorder.mjs";
import "./no-real-sign-in.mjs";
import "./sqlite-redirect.mjs";
import Module from "node:module";

// Stand-ins for native modules that a checkout does not have (fake-pty.mjs); the utility process ignores NODE_PATH.
if (process.env.FLUXGATE_UI_MODULES) {
  const before = process.env.NODE_PATH;
  process.env.NODE_PATH = process.env.FLUXGATE_UI_MODULES;
  Module._initPaths();
  if (before === undefined) delete process.env.NODE_PATH; else process.env.NODE_PATH = before;
}
