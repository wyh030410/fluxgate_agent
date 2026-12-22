// Preload for smoke runs (node --import): records every outbound target the process opens, one JSON
// line per event, to $FLUXGATE_SMOKE_OUTBOUND_LOG (appended, never deleted by the smoke scripts).
// Recorded: kind (tcp | http | fetch | udp | dns), host, port, method and path, bytes of a UDP packet. Never recorded: query strings,
// headers, tokens, keys or bodies; path segments that look like opaque ids/secrets become "<id>".
import diagnostics from "node:diagnostics_channel";
import dgram from "node:dgram";
import dns from "node:dns";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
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
  // UDP: every packet and every connected socket (one sent before the socket is bound is written twice: Node
  // calls send again). send(msg[, offset, length][, port][, address][, callback])
  const { send, connect: udpConnect } = dgram.Socket.prototype;
  dgram.Socket.prototype.send = function (...args) {
    try {
      const rest = typeof args.at(-1) === "function" ? args.slice(1, -1) : args.slice(1);
      const part = typeof rest[0] === "number" && typeof rest[1] === "number"; // offset, length
      const bytes = part ? rest[1] : [args[0]].flat().reduce((n, m) => n + Buffer.byteLength(m), 0);
      let to = { port: rest[part ? 2 : 0], address: rest[part ? 3 : 1] };
      if (!to.port) try { to = this.remoteAddress(); } catch {}
      write({ kind: "udp", host: String(to.address || "localhost"), port: Number(to.port) || null, bytes });
    } catch { write({ kind: "udp", host: "(unknown)", port: null }); }
    return send.apply(this, args);
  };
  dgram.Socket.prototype.connect = function (...args) {
    write({ kind: "udp", host: String(typeof args[1] === "string" && args[1] ? args[1] : "localhost"), port: Number(args[0]) || null });
    return udpConnect.apply(this, args);
  };
  // Names asked for (an address given as a name is no query).
  for (const target of [dns, dns.promises, dns.Resolver.prototype, dns.promises.Resolver.prototype]) {
    for (const name of ["lookup", "reverse", "resolve", ...Object.getOwnPropertyNames(dns).filter((k) => /^resolve[A-Z0-9]/.test(k))]) {
      const original = target[name];
      if (typeof original !== "function") continue;
      const recorded = function (...args) {
        if (args[0] && (name === "reverse" || !net.isIP(String(args[0])))) write({ kind: "dns", host: String(args[0]), port: null });
        return original.apply(this, args);
      };
      // util.promisify(dns.lookup) uses the function's own promise version.
      target[name] = Object.defineProperties(recorded, Object.getOwnPropertyDescriptors(original));
    }
  }
  syncBuiltinESMExports(); // for `import { lookup } from "node:dns"`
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
