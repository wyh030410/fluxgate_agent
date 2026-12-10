// Single preload for the backend utility process in hidden UI runs, given through NODE_OPTIONS
// (Electron's utility process ignores --import in execArgv): the outbound recorder and the Electron-ABI
// better-sqlite3 binary redirect.
import "../outbound-recorder.mjs";
import "./sqlite-redirect.mjs";
import fs from "node:fs";
// Marker: run.mjs fails a run whose backend did not load this preload (its traffic would go unrecorded).
if (process.env.FLUXGATE_SMOKE_OUTBOUND_LOG) {
  try { fs.appendFileSync(process.env.FLUXGATE_SMOKE_OUTBOUND_LOG, JSON.stringify({ t: new Date().toISOString(), pid: process.pid, kind: "preload", host: "127.0.0.1", port: null }) + "\n"); } catch {}
}
