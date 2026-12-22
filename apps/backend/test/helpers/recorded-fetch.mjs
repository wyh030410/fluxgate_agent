// Preload (node --import) for a backend under test: fetch never leaves the process. Every address asked for is
// appended to $FLUXGATE_TEST_FETCH_LOG and answered as a gateway would; a socket to another machine is refused.
import fs from "node:fs";
import net from "node:net";

const log = process.env.FLUXGATE_TEST_FETCH_LOG;
const record = (line) => fs.appendFileSync(log, `${line}\n`);
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
  record(`${url.origin} ${url.pathname}${headers.has("x-api-key") || headers.has("authorization") ? " with key" : ""}`);
  const json = (body) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
  if (url.pathname === "/v1/usage") return json({ isValid: true, mode: "unrestricted", balance: 1, remaining: 1, unit: "USD", usage: { today: {}, total: {} } });
  if (url.pathname === "/v1/models") return json({ object: "list", data: [{ id: "claude-sonnet-4-5", type: "model", display_name: "Claude Sonnet 4.5" }] });
  return json({});
};
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  const target = first && typeof first === "object" ? first : { port: first, host: args[1] };
  if (!target.path && !/^(127\.0\.0\.1|localhost|::1)?$/.test(String(target.host ?? ""))) {
    record(`socket ${target.host}:${target.port}`);
    throw new Error("no network in this test");
  }
  return connect.apply(this, args);
};
