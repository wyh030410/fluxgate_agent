// tools/smoke/outbound-recorder.mjs must really see what a process opens, or a clean smoke log
// ("0 off-loopback targets") would prove nothing. Positive control: a child process with the
// recorder makes fetch, http and raw TCP calls to loopback and one connection attempt to
// 192.0.2.1 (TEST-NET-1, reserved for documentation, never routed); all are recorded, without
// query strings or opaque path segments. UDP goes to loopback only and names are under .invalid (never
// exist) with an unreachable loopback DNS server, so nothing leaves the computer.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createSocket } from "node:dgram";
import { createServer } from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const recorder = pathToFileURL(path.resolve("../../tools/smoke/outbound-recorder.mjs")).href;

test("the smoke outbound recorder captures fetch, http and tcp targets without secrets", async () => {
  const server = createServer((req, res) => res.end("ok"));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const udp = createSocket("udp4");
  await new Promise((r) => udp.bind(0, "127.0.0.1", r));
  const udpPort = udp.address().port;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fg-outbound-"));
  const log = path.join(dir, "out.jsonl");
  try {
    const script = `
      import http from "node:http"; import net from "node:net";
      await fetch("http://127.0.0.1:${port}/v1/usage?token=SECRET-QUERY");
      await new Promise((r) => http.get("http://localhost:${port}/s/abcdefghijklmnopqrstuvwxyz0123456789/v1/messages?k=SECRET", (res) => { res.resume(); res.on("end", r); }));
      await new Promise((r) => { const s = net.connect({ host: "192.0.2.1", port: 443, timeout: 200 }); s.on("error", r); s.on("timeout", () => { s.destroy(); r(); }); });
      const { default: dgram } = await import("node:dgram"); const dns = await import("node:dns"); const { promisify } = await import("node:util");
      const u = dgram.createSocket("udp4");
      await new Promise((r) => u.bind(0, "127.0.0.1", r));
      await new Promise((r) => u.send("abc", ${udpPort}, "127.0.0.1", r));
      await new Promise((r) => u.send(Buffer.from("abcdef"), 1, 2, ${udpPort}, "127.0.0.1", r));
      await new Promise((r) => u.connect(${udpPort}, "127.0.0.1", r));
      await new Promise((r) => u.send("x", r)); u.close();
      const resolver = new dns.promises.Resolver({ timeout: 50, tries: 1 }); resolver.setServers(["127.0.0.1:9"]);
      await resolver.resolve4("resolver.invalid").catch(() => {});
      const found = await promisify(dns.lookup)("localhost"); if (!found.address) throw new Error("promisified lookup changed");
      await dns.promises.lookup("127.0.0.1");
    `;
    const child = spawn(process.execPath, ["--import", recorder, "--input-type=module", "-e", script], { env: { ...process.env, FLUXGATE_SMOKE_OUTBOUND_LOG: log }, stdio: "inherit" });
    const code = await new Promise((r) => child.on("exit", r));
    assert.equal(code, 0);
    const text = fs.readFileSync(log, "utf8");
    const events = text.split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
    assert.ok(events.some((e) => e.kind === "fetch" && e.host === "127.0.0.1" && e.path === "/v1/usage"), "fetch recorded");
    assert.ok(events.some((e) => e.kind === "http" && e.host === "localhost" && e.path === "/s/<id>/v1/messages"), "http recorded, opaque id masked");
    assert.ok(events.some((e) => e.kind === "tcp" && e.host === "192.0.2.1" && e.port === 443), "non-loopback tcp attempt recorded");
    assert.deepEqual(events.filter((e) => e.kind === "udp").map((e) => [e.host, e.port, e.bytes ?? null]), [["127.0.0.1", udpPort, 3], ["127.0.0.1", udpPort, 2], ["127.0.0.1", udpPort, null], ["127.0.0.1", udpPort, 1]], "every UDP packet and connect recorded");
    assert.ok(events.some((e) => e.kind === "dns" && e.host === "resolver.invalid"), "DNS query recorded");
    assert.ok(events.some((e) => e.kind === "dns" && e.host === "localhost"), "lookup through a named import recorded");
    assert.ok(!events.some((e) => e.kind === "dns" && e.host === "127.0.0.1"), "an address is not a query");
    assert.ok(!/SECRET/.test(text), "no query strings in the log");
    // PR #33 review L3: the recorder says which process loaded it.
    assert.ok(events.some((e) => e.kind === "recorder-loaded" && e.pid === child.pid && e.process === "node" && e.host === "127.0.0.1"), "loaded marker with process type and pid");
  } finally {
    server.close();
    udp.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
});
