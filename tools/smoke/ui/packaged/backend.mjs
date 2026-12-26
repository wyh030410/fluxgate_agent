// Entry of the backend utility process in packaged hidden UI runs (run.mjs --packaged). A packaged app ignores
// NODE_OPTIONS, so the preload of the normal runs cannot be used: this file loads the outbound recorder,
// notes every native module the backend loads (nothing is redirected), then starts the packaged backend.
// It is called backend.mjs because run.mjs looks for the recorder marker of that entry.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import "../../outbound-recorder.mjs";
import "../no-real-sign-in.mjs";

const original = process.dlopen;
Object.defineProperty(process, "dlopen", {
  configurable: true, writable: true,
  value(mod, file, ...rest) {
    const result = original.call(this, mod, file, ...rest);
    try { fs.appendFileSync(process.env.FLUXGATE_SMOKE_OUTBOUND_LOG, JSON.stringify({ pid: process.pid, kind: "native-loaded", file: String(file), electron: process.versions.electron, host: "127.0.0.1", port: null }) + "\n"); } catch { /* recording must not break the app */ }
    return result;
  }
});
const backend = process.env.FLUXGATE_UI_PACKAGED_BACKEND;
process.argv[1] = backend;
await import(pathToFileURL(backend).href);
