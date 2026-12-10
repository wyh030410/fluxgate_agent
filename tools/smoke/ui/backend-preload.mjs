// Single preload for the backend utility process in hidden UI runs, given through NODE_OPTIONS
// (Electron's utility process ignores --import in execArgv): the outbound recorder (it writes a
// "recorder-loaded" marker with its process type, entry and pid) and the Electron-ABI better-sqlite3
// binary redirect.
import "../outbound-recorder.mjs";
import "./sqlite-redirect.mjs";
