// Preload for smoke runs (node --import): records every outbound target the process opens, one JSON
// line per event, to $FLUXGATE_SMOKE_OUTBOUND_LOG (appended, never deleted by the smoke scripts).
// Recorded: kind (tcp | http | fetch), host, port, method and path. Never recorded: query strings,
// headers, tokens, keys or bodies; path segments that look like opaque ids/secrets become "<id>".
import diagnostics from "node:diagnostics_channel";
import fs from "node:fs";
import net from "node:net";

const file = process.env.FLUXGATE_SMOKE_OUTBOUND_LOG;
if (file) {
  const write = (entry) => {
    try {
      fs.appendFileSync(file, JSON.stringify({ t: new Date().toISOString(), pid: process.pid, ...entry }) + "\n");
    } catch {
      // recording must never break the process under test
    }
  };
  // Loaded marker (PR #33 review L3): which process loaded the recorder (process type, entry script, pid),
  // so a run can tell "no traffic" from "recorder not loaded" and check the writer is the backend.
  write({ kind: "recorder-loaded", process: process.type || "node", entry: String(process.argv[1] ?? "").split(/[\\/]/).pop(), host: "127.0.0.1", port: null });
  const cleanPath = (p) => String(p ?? "/").split(/[?#]/)[0].split("/").map((seg) => (/^[A-Za-z0-9_\-.~%]{24,}$/.test(seg) ? "<id>" : seg)).join("/").slice(0, 200);

  // Every TCP connection (http, https, fetch/undici, raw sockets). IPC pipes are local and skipped.
  const connect = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...args) {
    try {
      const a0 = args[0];
      const opts = Array.isArray(a0) ? a0[0] : a0;
      if (opts && typeof opts === "object" && !opts.path) write({ kind: "tcp", host: String(opts.host ?? "localhost"), port: Number(opts.port) || null });
      else if (typeof a0 === "number" || (typeof a0 === "string" && /^\d+$/.test(a0))) write({ kind: "tcp", host: String(typeof args[1] === "string" ? args[1] : "localhost"), port: Number(a0) });
    } catch {}
    return connect.apply(this, args);
  };
  // Request level: host + path, for the reader of the log.
  diagnostics.subscribe("http.client.request.start", ({ request }) => {
    try {
      const host = String(request.getHeader?.("host") ?? request.host ?? "");
      write({ kind: "http", method: request.method, host: host.replace(/:\d+$/, ""), port: Number(host.split(":")[1]) || null, path: cleanPath(request.path) });
    } catch {}
  });
  diagnostics.subscribe("undici:request:create", ({ request }) => {
    try {
      const u = new URL(request.origin);
      write({ kind: "fetch", method: request.method, host: u.hostname, port: Number(u.port) || (u.protocol === "https:" ? 443 : 80), path: cleanPath(request.path) });
    } catch {}
  });
}
