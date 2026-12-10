// Preload for the backend utility process in hidden UI runs (PR #32 review N4): when better-sqlite3
// loads its native binary, the harness's own copy built for Electron's ABI is loaded instead
// (FLUXGATE_UI_SQLITE_BINARY, prepared by run.mjs under the work directory). The repository's shared
// node_modules binary is never replaced or written.
// Electron routes native addons through its own wrapper of process.dlopen; the redirect wraps that
// (module resolution hooks break Electron's loader bootstrap in the utility process).
import path from "node:path";

const binary = process.env.FLUXGATE_UI_SQLITE_BINARY;
if (binary) {
  const original = process.dlopen;
  const redirected = function (mod, filename, ...rest) {
    const f = String(filename);
    const hit = path.basename(f).toLowerCase() === "better_sqlite3.node" && /[\\/]better-sqlite3[\\/]/i.test(f);
    return original.call(this, mod, hit ? path.toNamespacedPath(binary) : filename, ...rest);
  };
  try {
    Object.defineProperty(process, "dlopen", { value: redirected, writable: true, configurable: true });
  } catch (err) {
    process.stderr.write(`ui harness: better-sqlite3 redirect not installed: ${err?.message ?? err}\n`);
  }
  if (process.dlopen !== redirected) process.stderr.write("ui harness: better-sqlite3 redirect not in effect\n");
}
