// How this computer reaches the outside: directly, through the system's proxy, or through an address the user
// entered (setting network.proxyUrl: null = follow the system, "direct", or an http(s) address).
//
// The desktop's main process asks the operating system (Chromium's resolver, PAC files included) and hands the
// answer over; this process never reads proxy variables of its own environment. Loopback is always direct.
// TLS is checked end to end: a proxy only ever carries a tunnel (CONNECT or SOCKS).
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { certificatesVersion, clientCertificate } from "./own-certificates";

export type Hop =
  | { kind: "direct" }
  | { kind: "proxy"; protocol: "http:" | "https:" | "socks4:" | "socks5:"; host: string; port: number; auth?: string };

/** "gateway": the Fluxgate site. "general": anything else (the engine's own requests, npm, git). */
export type Purpose = "gateway" | "general";

const DIRECT: Hop = { kind: "direct" };
const PAC_KIND: Record<string, "http:" | "https:" | "socks4:" | "socks5:"> = { PROXY: "http:", HTTP: "http:", HTTPS: "https:", SOCKS: "socks4:", SOCKS4: "socks4:", SOCKS5: "socks5:" };
const DEFAULT_PORT = { "http:": 80, "https:": 443, "socks4:": 1080, "socks5:": 1080 };
const CONNECT_TIMEOUT_MS = 15_000;

/** The ways to try, in order, of an answer like "PROXY 127.0.0.1:7890; DIRECT". Unreadable: null. */
export function parseSystemProxy(answer: unknown): Hop[] | null {
  if (typeof answer !== "string" || answer.length > 4096) return null;
  const hops: Hop[] = [];
  for (const part of answer.split(";")) {
    const [kind = "", address = "", ...rest] = part.trim().split(/\s+/);
    if (!kind) continue;
    if (kind.toUpperCase() === "DIRECT") { hops.push(DIRECT); continue; }
    const protocol = PAC_KIND[kind.toUpperCase()];
    const m = /^(\[[0-9a-f:.]+\]|[^\s:/@[\]]+)(?::(\d{1,5}))?$/i.exec(address);
    const port = Number(m?.[2] ?? (protocol && DEFAULT_PORT[protocol]));
    if (!protocol || !m || rest.length || !(port > 0 && port < 65536)) continue;
    hops.push({ kind: "proxy", protocol, host: m[1].replace(/^\[|\]$/g, ""), port });
  }
  return hops.length ? hops : null;
}

/** The value of network.proxyUrl. null: follow the system (also for a value that cannot be used). */
export function parseProxySetting(value: unknown): Hop[] | null {
  if (typeof value !== "string" || !value.trim()) return null;
  if (value.trim() === "direct") return [DIRECT];
  try {
    const u = new URL(value.trim());
    if ((u.protocol !== "http:" && u.protocol !== "https:") || !u.hostname || u.pathname !== "/" || u.search || u.hash) return null;
    const auth = u.username || u.password ? Buffer.from(`${decodeURIComponent(u.username)}:${decodeURIComponent(u.password)}`).toString("base64") : undefined;
    return [{ kind: "proxy", protocol: u.protocol, host: u.hostname.replace(/^\[|\]$/g, ""), port: Number(u.port) || DEFAULT_PORT[u.protocol], ...(auth ? { auth } : {}) }];
  } catch {
    return null;
  }
}

export function isLoopbackHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h.endsWith(".localhost") || h === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h);
}

/** A proxy that did not do its job. The message names the address, never a user name or password. */
export class ProxyError extends Error {
  constructor(public code: "PROXY_UNREACHABLE" | "PROXY_AUTH_REQUIRED" | "PROXY_REFUSED", hop: Hop & { kind: "proxy" }) {
    const where = `${hop.host}:${hop.port}`;
    super(code === "PROXY_UNREACHABLE" ? `The proxy ${where} does not answer` : code === "PROXY_AUTH_REQUIRED" ? `The proxy ${where} asks for a user name and password` : `The proxy ${where} refused the connection`);
  }
}
export const isProxyError = (err: unknown): err is ProxyError => /^PROXY_/.test(String((err as { code?: unknown } | null)?.code ?? ""));

const readSome = (socket: net.Socket, length: number) => new Promise<Buffer>((resolve, reject) => {
  let got = Buffer.alloc(0);
  const done = (err?: Error) => {
    socket.off("readable", read), socket.off("end", ended), socket.off("error", done);
    err ? reject(err) : resolve(got);
  };
  const ended = () => done(new Error("closed"));
  const read = () => {
    for (let chunk; got.length < length && (chunk = socket.read(Math.min(length - got.length, socket.readableLength || 1))); ) got = Buffer.concat([got, chunk]);
    if (got.length >= length) done();
  };
  socket.on("readable", read), socket.on("end", ended), socket.on("error", done), read();
});

async function socksHandshake(socket: net.Socket, hop: Hop & { kind: "proxy" }, host: string, port: number) {
  const name = Buffer.from(host), p = Buffer.from([port >> 8, port & 255]);
  if (hop.protocol === "socks4:") {
    // SOCKS4a: the proxy resolves the name.
    socket.write(Buffer.concat([Buffer.from([4, 1]), p, Buffer.from([0, 0, 0, 1, 0]), name, Buffer.from([0])]));
    if ((await readSome(socket, 8))[1] !== 0x5a) throw new ProxyError("PROXY_REFUSED", hop);
    return;
  }
  socket.write(Buffer.from([5, 1, 0]));
  const method = await readSome(socket, 2);
  if (method[0] !== 5 || method[1] !== 0) throw new ProxyError(method[0] === 5 && method[1] === 0xff ? "PROXY_AUTH_REQUIRED" : "PROXY_REFUSED", hop);
  socket.write(Buffer.concat([Buffer.from([5, 1, 0, 3, name.length]), name, p]));
  const head = await readSome(socket, 5);
  if (head[1] !== 0) throw new ProxyError("PROXY_REFUSED", hop);
  await readSome(socket, (head[3] === 1 ? 4 : head[3] === 4 ? 16 : head[4] + 1) - 1 + 2);
}

/** A raw connection to host:port through one proxy. */
function throughProxy(hop: Hop & { kind: "proxy" }, host: string, port: number): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    const target = `${host.includes(":") ? `[${host}]` : host}:${port}`;
    const socket: net.Socket = hop.protocol === "https:" ? tls.connect({ host: hop.host, port: hop.port, ...(net.isIP(hop.host) ? {} : { servername: hop.host }) }) : net.connect({ host: hop.host, port: hop.port });
    let settled = false;
    const fail = (err: Error) => {
      if (settled) return;
      settled = true, clearTimeout(timer), socket.destroy();
      reject(err);
    };
    const unreachable = () => fail(new ProxyError("PROXY_UNREACHABLE", hop));
    const timer = setTimeout(unreachable, CONNECT_TIMEOUT_MS);
    const ready = () => {
      if (settled) return;
      settled = true, clearTimeout(timer), socket.off("error", unreachable), socket.off("close", unreachable);
      resolve(socket);
    };
    socket.on("error", unreachable), socket.on("close", unreachable);
    socket.once(hop.protocol === "https:" ? "secureConnect" : "connect", () => {
      if (hop.protocol.startsWith("socks")) {
        socksHandshake(socket, hop, host, port).then(ready, (err) => fail(err instanceof ProxyError ? err : new ProxyError("PROXY_UNREACHABLE", hop)));
        return;
      }
      const request = http.request({
        method: "CONNECT", path: target, headers: { host: target, ...(hop.auth ? { "proxy-authorization": `Basic ${hop.auth}` } : {}) },
        // No agent option: with one (even false) Node connects by itself and ignores createConnection.
        createConnection: () => socket
      });
      const refused = (status?: number) => fail(new ProxyError(status === 407 ? "PROXY_AUTH_REQUIRED" : "PROXY_REFUSED", hop));
      request.once("connect", (res, _socket, head) => (res.statusCode === 200 ? (head.length && socket.unshift(head), ready()) : refused(res.statusCode)));
      request.once("response", (res) => refused(res.statusCode));
      request.once("error", unreachable);
      request.end();
    });
  });
}

let readSetting: () => unknown = () => null;
let system: Record<Purpose, Hop[] | null> = { gateway: null, general: null };

export function configureOutboundProxy(opts: { setting: () => unknown }): void {
  readSetting = opts.setting;
}
/** What the main process found out: { gateway, general }, each like "PROXY host:port; DIRECT". */
export function setSystemProxy(value: unknown): void {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  system = { gateway: parseSystemProxy(v.gateway), general: parseSystemProxy(v.general) };
}

/** The ways to reach `host`, in order of preference. */
export function routeTo(host: string, purpose: Purpose): Hop[] {
  if (isLoopbackHost(host)) return [DIRECT];
  let setting: unknown = null;
  try {
    setting = readSetting();
  } catch { /* the database is not open yet: follow the system */ }
  return parseProxySetting(setting) ?? system[purpose] ?? [DIRECT];
}
export const isDirect = (route: Hop[]) => route[0].kind === "direct";

/** Address of an HTTP proxy for programs that take one (npm, the sign-in CLI, diagnostics), or null. */
export function proxyUrlFor(purpose: Purpose): string | null {
  const hop = routeTo("proxy-url.invalid", purpose).find((h) => h.kind === "direct" || h.protocol === "http:" || h.protocol === "https:");
  if (!hop || hop.kind === "direct") return null;
  const auth = hop.auth ? `${Buffer.from(hop.auth, "base64").toString().split(":").map(encodeURIComponent).join(":")}@` : "";
  return `${hop.protocol}//${auth}${hop.host.includes(":") ? `[${hop.host}]` : hop.host}:${hop.port}`;
}

const PROXY_VARIABLES = ["HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY"];
const ALWAYS_DIRECT = ["localhost", "127.0.0.1", "::1", ".local"];
/** Whether the user may set this variable for sessions (Settings > environments; never from a project). */
export const isProxyVariable = (key: string) => PROXY_VARIABLES.includes(key.toUpperCase());

/**
 * Proxy variables of an engine process: the ones the user saved for the session, else the current proxy. The
 * engine's model requests go to the key proxy on this computer, so loopback is always in NO_PROXY.
 */
export function engineProxyEnv(saved: Record<string, string | undefined> = {}): Record<string, string> {
  const own: Record<string, string> = {};
  for (const [key, value] of Object.entries(saved)) if (value && isProxyVariable(key)) own[key.toUpperCase()] = value;
  const url = own.HTTP_PROXY || own.HTTPS_PROXY ? null : proxyUrlFor("general");
  const out: Record<string, string> = url ? { HTTP_PROXY: url, HTTPS_PROXY: url } : {};
  if (own.HTTP_PROXY) out.HTTP_PROXY = own.HTTP_PROXY;
  if (own.HTTPS_PROXY) out.HTTPS_PROXY = own.HTTPS_PROXY;
  if (!out.HTTP_PROXY && !out.HTTPS_PROXY) return own.NO_PROXY ? { NO_PROXY: own.NO_PROXY } : {};
  const listed = (own.NO_PROXY ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  out.NO_PROXY = [...listed, ...ALWAYS_DIRECT.filter((h) => !listed.includes(h))].join(",");
  return out;
}

// Agents that decide per connection. A pooled connection is only used again for the route it was made for.
function routed<T extends new (...args: any[]) => http.Agent>(Base: T, secure: boolean, purpose: Purpose) {
  const base = Base.prototype as any;
  return class extends (Base as any) {
    addRequest(req: unknown, options: any, ...rest: unknown[]) {
      const route = routeTo(String(options.hostname ?? options.host ?? ""), purpose);
      return base.addRequest.call(this, req, { ...options, outboundRoute: route }, ...rest);
    }
    getName(options: any = {}) {
      return `${base.getName.call(this, options)}|${JSON.stringify(options.outboundRoute ?? null)}|${certificatesVersion()}`;
    }
    createConnection(options: any, callback: (err: Error | null, socket?: net.Socket) => void) {
      const { outboundRoute: route = [DIRECT], ...given } = options;
      // Shown only to a server that asks for one.
      const plain = secure ? { ...given, ...clientCertificate() } : given;
      if (isDirect(route)) return base.createConnection.call(this, plain, callback);
      const host = String(plain.hostname ?? plain.host), port = Number(plain.port) || (secure ? 443 : 80);
      (async () => {
        let last: unknown;
        for (const hop of route as Hop[])
          try {
            if (hop.kind === "direct") return callback(null, base.createConnection.call(this, plain));
            const tunnel = await throughProxy(hop, host, port);
            return callback(null, secure ? tls.connect({ ...plain, host: undefined, port: undefined, path: undefined, ALPNProtocols: ["http/1.1"], socket: tunnel, servername: plain.servername || (net.isIP(host) ? "" : host) }) : tunnel);
          } catch (err) {
            last = err;
          }
        throw last;
      })().catch((err) => callback(err));
      return undefined;
    }
  } as unknown as new (options?: https.AgentOptions) => http.Agent;
}
export const RoutedHttpsAgent = routed(https.Agent, true, "gateway");
export const RoutedHttpAgent = routed(http.Agent, false, "gateway");
