// Hooks of the type http: the event is posted to an address, the answer means the same as the output of a hook command.
// Sent by us and not by the engine, so that it cannot carry anything of the engine: headers may only name variables the
// hook lists, out of an environment without the access key. No redirects, no addresses inside the local network.
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";

export interface HttpHookResult { code: number | null; stdout: string; stderr: string; timedOut: boolean }
const MAX_BODY = 64 * 1024;

/** Why an address cannot be used, or null. */
export function httpHookProblem(raw: unknown): string | null {
  let u: URL;
  try { u = new URL(String(raw)); } catch { return "url"; }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  return u.username || u.password || !(u.protocol === "https:" || u.protocol === "http:" && local) ? "url" : null;
}

const blocked = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) blocked.addSubnet(a, n, "ipv4");
for (const [a, n] of [["::", 128], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8], ["64:ff9b::", 96]] as const) blocked.addSubnet(a, n, "ipv6");
/** This computer is allowed (a hook server of the user's own), the network around it is not. */
export function addressAllowed(ip: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1], at = mapped ?? ip, family = net.isIP(at);
  return family === 4 ? !blocked.check(at, "ipv4") : family === 6 ? !/^::ffff:/i.test(at) && !blocked.check(at, "ipv6") : false;
}
/** `$NAME` and `${NAME}` for the names the hook lists; everything else becomes empty, as in Claude Code. */
export function fillHeader(value: string, allowed: string[], env: Record<string, string | undefined>): string {
  return value.replace(/\$\{(\w+)\}|\$(\w+)/g, (_m, a, b) => (allowed.includes(a ?? b) ? env[a ?? b] ?? "" : "")).replace(/[\r\n\0]/g, "");
}

/** What a hook sends besides the event, for the user to see before allowing it: its headers, and the variables whose values go with them. */
export function sentWith(headers: unknown, allowed: unknown): { headers?: string[]; sends?: string[] } {
  if (!headers || typeof headers !== "object" || Array.isArray(headers)) return {};
  const values = Object.values(headers).filter((v) => typeof v === "string").join("\n"), names = Object.keys(headers);
  const sends = [...new Set([...values.matchAll(/\$\{(\w+)\}|\$(\w+)/g)].map((m) => m[1] ?? m[2]))].filter((n) => Array.isArray(allowed) && allowed.includes(n));
  return { ...names.length ? { headers: names } : {}, ...sends.length ? { sends } : {} };
}

export function postHook(spec: { url: string; headers?: Record<string, string>; allowedEnvVars?: string[] }, input: unknown, env: Record<string, string | undefined>, timeoutMs: number): Promise<HttpHookResult> {
  const fail = (stderr: string, timedOut = false, code: number | null = null): HttpHookResult => ({ code, stdout: "", stderr, timedOut });
  if (httpHookProblem(spec.url)) return Promise.resolve(fail("The address is not allowed."));
  const url = new URL(spec.url), host = url.hostname.replace(/^\[|\]$/g, ""), body = Buffer.from(JSON.stringify(input ?? {}));
  if (net.isIP(host) && !addressAllowed(host)) return Promise.resolve(fail("The address is inside the local network."));
  return new Promise((resolve) => {
    const headers: Record<string, string> = Object.fromEntries(Object.entries(spec.headers ?? {}).filter(([k]) => !/^(?:host|content-length|transfer-encoding|connection)$/i.test(k)).map(([k, v]) => [k, fillHeader(v, spec.allowedEnvVars ?? [], env)]));
    // The address is checked where the connection is made: a name could point somewhere else a moment later.
    const lookup: net.LookupFunction = (name, options, done) => dns.lookup(name, { ...options, all: true }, (err, list) => {
      const all = list as unknown as dns.LookupAddress[], bad = !err && (!all.length || all.some((a) => !addressAllowed(a.address)));
      if (err || bad) return (done as any)(err ?? new Error("The address is inside the local network."));
      return (options as { all?: boolean }).all ? (done as any)(null, all) : done(null, all[0].address, all[0].family);
    });
    const req = (url.protocol === "https:" ? https : http).request(url, { method: "POST", agent: false, lookup, headers: { ...headers, "content-type": "application/json", "content-length": String(body.length) } }, (res) => {
      let text = "";
      res.setEncoding("utf8").on("data", (d: string) => { if (text.length < MAX_BODY) text += d; }).on("end", () => {
        clearTimeout(timer);
        const status = res.statusCode ?? 0;
        resolve(status >= 200 && status < 300 ? { code: 0, stdout: text.slice(0, MAX_BODY), stderr: "", timedOut: false } : fail(`HTTP ${status}`, false, status));
      }).on("error", (err) => { clearTimeout(timer); resolve(fail(String(err.message))); });
    });
    const timer = setTimeout(() => { resolve(fail("", true)); req.destroy(); }, timeoutMs);
    req.on("error", (err) => { clearTimeout(timer); resolve(fail(String(err.message))); });
    req.end(body);
  });
}
