// The network verdict of the hidden UI harness (tools/smoke/ui/network-verdict.mjs): every non-loopback entry is
// listed, and only Chromium's route probe that sent and received nothing is let through. Synthetic logs only:
// nothing is sent anywhere.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ui = path.resolve(import.meta.dirname, "../../../tools/smoke/ui");
const { judge, networkVerdict, splitHost } = await import(pathToFileURL(path.join(ui, "network-verdict.mjs")).href);

const V6 = "2001:4860:4860::8888", V4 = "8.8.8.8";
const probe = { from: "chromium", protocol: "udp", address: V6, port: 443, socket: 11, targets: 1, sentBytes: 0, sentPackets: 0, receivedBytes: 0, receivedPackets: 0, times: 1 };

test("a route probe that sent nothing is listed and let through, with the reason", () => {
  const { allowed, line } = judge(probe);
  assert.equal(allowed, true);
  assert.match(line, /^已放行：路由探测，发送 0：chromium udp \[2001:4860:4860::8888\]:443 套接字 11（发送 0 字节 \/ 0 包，接收 0 字节 \/ 0 包），理由：.+/);
});

const refused = {
  "1 byte sent": [{ sentBytes: 1, sentPackets: 1 }, /有发送/],
  "1 byte sent, packets say 0": [{ sentBytes: 1 }, /有发送/],
  "1 empty packet sent": [{ sentPackets: 1 }, /有发送/],
  "a byte received": [{ receivedBytes: 1, receivedPackets: 1 }, /有接收/],
  "an empty packet received": [{ receivedPackets: 1 }, /有接收/],
  "no byte count": [{ sentBytes: null }, /拿不到发送计数/],
  "no packet count": [{ sentPackets: undefined }, /拿不到发送计数/],
  "no receive count": [{ receivedBytes: null }, /拿不到接收计数/],
  "TCP": [{ protocol: "tcp" }, /不是 UDP/],
  "a DNS query": [{ protocol: "dns", address: "example.com", port: null }, /不是 UDP/],
  "another address": [{ address: "8.8.4.4" }, /不是路由探测地址/],
  "an address of the local network": [{ address: "192.168.1.1" }, /不是路由探测地址/],
  "8.8.8.8": [{ address: V4 }, /不是路由探测地址/],
  "port 53": [{ port: 53 }, /端口不是 443/],
  "no port": [{ port: null }, /端口不是 443/],
  "a socket with a second target": [{ targets: 2 }, /还有别的目标/]
};
for (const [name, [change, why]] of Object.entries(refused)) test(`refused: ${name}`, () => {
  const { allowed, line } = judge({ ...probe, ...change });
  assert.equal(allowed, false);
  assert.match(line, /^FAIL 非回环条目：/);
  assert.match(line, why);
});

test("loopback is not an entry; what only looks like it is", () => {
  for (const address of ["127.0.0.1", "127.8.9.1", "localhost", "::1"]) assert.equal(judge({ ...probe, protocol: "tcp", address, port: 80 }), null, address);
  for (const address of ["127.0.0.1.example.com", "localhost.example.com", "0.0.0.0", "", "::"]) assert.equal(judge({ ...probe, protocol: "tcp", address, port: 80 })?.allowed, false, address);
  assert.deepEqual(splitHost(`[${V6}]:53`), { address: V6, port: 53 });
  assert.deepEqual(splitHost("http://[::1]:80"), { address: "::1", port: 80 });
  assert.deepEqual(splitHost("::1"), { address: "::1", port: null });
  assert.deepEqual(splitHost("https://example.com:8443/x"), { address: "example.com", port: 8443 });
});

// A net log as Chromium writes it: one event per line, names as numbers.
const TYPES = ["SOCKET_ALIVE", "SOCKET_CONNECT", "UDP_CONNECT", "UDP_LOCAL_ADDRESS", "UDP_BYTES_SENT", "UDP_BYTES_RECEIVED", "UDP_SEND_ERROR", "UDP_RECEIVE_ERROR", "TCP_CONNECT", "TCP_CONNECT_ATTEMPT", "SOCKET_BYTES_SENT", "URL_REQUEST_START_JOB", "HOST_RESOLVER_MANAGER_REQUEST"];
const SOURCES = ["NONE", "SOCKET", "UDP_SOCKET", "UDP_CLIENT_SOCKET", "URL_REQUEST"];
const PHASES = { "": 0, BEGIN: 1, END: 2 };
const numbers = (names) => Object.fromEntries(names.map((n, i) => [n, i + 1]));
const ev = (source, id, type, params, phase = "") => ({ source: { id, type: SOURCES.indexOf(source) + 1 }, type: TYPES.indexOf(type) + 1, phase: PHASES[phase], time: "1", ...(params ? { params } : {}) });
const page = ev("URL_REQUEST", 900, "URL_REQUEST_START_JOB", { url: "http://127.0.0.1:47000/" });
const socket = (address, between = [], { id = 10, end = true } = {}) => [
  ev("UDP_CLIENT_SOCKET", id, "SOCKET_ALIVE", { source_dependency: { id: 2, type: 1 } }, "BEGIN"),
  ev("UDP_SOCKET", id + 1, "SOCKET_ALIVE", { source_dependency: { id, type: 4 } }, "BEGIN"),
  ev("UDP_SOCKET", id + 1, "UDP_CONNECT", { address }, "BEGIN"),
  ev("UDP_SOCKET", id + 1, "UDP_CONNECT", null, "END"),
  ev("UDP_CLIENT_SOCKET", id, "SOCKET_CONNECT", { address }),
  ev("UDP_SOCKET", id + 1, "UDP_LOCAL_ADDRESS", { address: "[2001:db8::7]:50000" }),
  ...between.map(([type, params]) => ev("UDP_SOCKET", id + 1, type, params)),
  ...(end ? [ev("UDP_SOCKET", id + 1, "SOCKET_ALIVE", null, "END"), ev("UDP_CLIENT_SOCKET", id, "SOCKET_ALIVE", null, "END")] : [])
];
const netlog = (events, { types = TYPES, mode = "Default" } = {}) => `${JSON.stringify({ constants: { logEventTypes: Object.fromEntries(Object.entries(numbers(TYPES)).filter(([n]) => types.includes(n))), logSourceType: numbers(SOURCES), logEventPhase: { PHASE_NONE: 0, PHASE_BEGIN: 1, PHASE_END: 2 }, logCaptureMode: mode } }).slice(0, -1)},\n"events": [\n${[page, ...events].map((e) => JSON.stringify(e)).join(",\n")}],\n"polledData": []}\n`;
const outbound = `${JSON.stringify({ kind: "recorder-loaded", process: "utility", entry: "backend.mjs", pid: 1, host: "127.0.0.1", port: null })}\n${JSON.stringify({ kind: "tcp", host: "127.0.0.1", port: 47000 })}\n`;
const verdict = (events, options) => networkVerdict({ netlog: netlog(events, options), outbound });
const P = `[${V6}]:443`;

test("net log: a loopback run passes with nothing to list; each probe has its own line", () => {
  assert.deepEqual(verdict([]).lines, []);
  assert.equal(verdict([]).ok, true);
  const r = verdict([...socket(P), ...socket(P, [], { id: 20 }), ...socket("127.0.0.1:443", [], { id: 40 })]);
  assert.equal(r.ok, true, r.lines.join("\n"));
  assert.equal(r.lines.length, 2);
  assert.ok(r.lines.every((l) => l.startsWith("已放行：路由探测，发送 0")));
  assert.match(r.summary, /non-loopback: 2 listed, 2 let through, 0 failed/);
  assert.doesNotMatch(r.lines.join("\n"), /2001:db8/, "this computer's own address is not a target");
});

test("net log: one byte sent to the probe address fails the run (mutation of the case above)", () => {
  const r = verdict(socket(P, [["UDP_BYTES_SENT", { byte_count: 1 }]]));
  assert.equal(r.ok, false);
  assert.equal(r.lines.length, 1);
  assert.match(r.lines[0], /^FAIL .*发送 1 字节 \/ 1 包.*有发送/);
});

test("net log: whatever makes the counts uncertain fails the run", () => {
  const cases = {
    "an empty packet": [socket(P, [["UDP_BYTES_SENT", { byte_count: 0 }]])],
    "a packet without its size": [socket(P, [["UDP_BYTES_SENT", null]])],
    "a received packet": [socket(P, [["UDP_BYTES_RECEIVED", { byte_count: 1 }]])],
    "a send error": [socket(P, [["UDP_SEND_ERROR", { net_error: -109 }]])],
    "a socket still open at the end": [socket(P, [], { end: false })],
    "a socket logged from the middle": [socket(P).filter((e) => e.phase !== PHASES.BEGIN || e.type !== 1)],
    "no send event in this Chromium": [socket(P), { types: TYPES.filter((t) => t !== "UDP_BYTES_SENT") }],
    "a capture mode that is not known to count": [socket(P), { mode: "HeavilyRedacted" }],
    "only the owner of the socket was logged": [socket(P).filter((e) => e.source.type !== 3)]
  };
  for (const [name, [events, options]] of Object.entries(cases)) {
    const r = verdict(events, options);
    assert.equal(r.ok, false, name);
    assert.ok(r.lines.some((l) => l.startsWith("FAIL 非回环条目") && l.includes(V6)), `${name}: ${r.lines}`);
  }
});

test("net log: other ports and addresses, a second target, TCP, unconnected UDP, names and URLs are listed and fail", () => {
  const cases = {
    "port 53": [socket(`[${V6}]:53`), /udp \[2001:4860:4860::8888\]:53 套接字 11（发送 0 字节 \/ 0 包.*端口不是 443/],
    "8.8.8.8": [socket(`${V4}:443`), /udp 8\.8\.8\.8:443 套接字 11（发送 0 字节 \/ 0 包.*不是路由探测地址/],
    "second target": [socket(P, [["UDP_CONNECT", { address: "127.0.0.1:9" }]]), /:443 套接字 11.*还有别的目标/],
    tcp: [[ev("SOCKET", 5, "TCP_CONNECT", { address_list: [`${V4}:53`] }, "BEGIN"), ev("SOCKET", 5, "TCP_CONNECT_ATTEMPT", { address: `${V4}:53` }, "BEGIN")], /tcp 8\.8\.8\.8:53.*不是 UDP/],
    sendto: [[ev("UDP_SOCKET", 5, "SOCKET_ALIVE", null, "BEGIN"), ev("UDP_SOCKET", 5, "UDP_BYTES_SENT", { address: "192.0.2.1:9", byte_count: 4 }), ev("UDP_SOCKET", 5, "SOCKET_ALIVE", null, "END")], /udp 192\.0\.2\.1:9 套接字 5（发送 4 字节 \/ 1 包/],
    "no target": [[ev("UDP_SOCKET", 5, "UDP_BYTES_SENT", { byte_count: 4 })], /target not logged/],
    "other source": [[ev("NONE", 5, "SOCKET_CONNECT", { address: "192.0.2.1:9" })], /unknown 192\.0\.2\.1:9/],
    dns: [[ev("NONE", 5, "HOST_RESOLVER_MANAGER_REQUEST", { host: "https://example.com:443" })], /host example\.com:443.*不是 UDP/],
    "IPv6 host": [[ev("NONE", 5, "HOST_RESOLVER_MANAGER_REQUEST", { host: "[2001:db8::1]:443" })], /host \[2001:db8::1\]:443/],
    url: [[ev("URL_REQUEST", 5, "URL_REQUEST_START_JOB", { url: "https://example.com/x?token=SECRET" })], /url example\.com:443/]
  };
  for (const [name, [events, line]] of Object.entries(cases)) {
    const r = verdict(events);
    assert.equal(r.ok, false, name);
    assert.equal(r.lines.length, 1, `${name}: ${r.lines.join("\n")}`);
    assert.match(r.lines[0], line);
    assert.doesNotMatch(r.lines[0], /SECRET/);
  }
});

test("logs that are missing, cut short or unreadable fail the run, and what is there is still listed", () => {
  const whole = netlog([...socket(P), page, page]);
  const cut = networkVerdict({ netlog: whole.slice(0, whole.lastIndexOf('{"source"') + 20), outbound });
  assert.equal(cut.ok, false);
  assert.match(cut.lines[0], /^FAIL the net log is cut short/);
  assert.match(cut.lines[1], /^FAIL 非回环条目.*2001:4860:4860::8888.*拿不到发送计数/);
  for (const text of [null, "", "{}", "not json"]) assert.match(networkVerdict({ netlog: text, outbound }).lines[0], /^FAIL no net log/);
  assert.equal(networkVerdict({ netlog: netlog([]).replace(JSON.stringify(page), JSON.stringify({ ...page, params: {} })), outbound }).ok, false, "no URL at all");
  assert.equal(networkVerdict({ netlog: netlog([]), outbound: null }).ok, false);
  // An unreadable line used to end the reading: everything after it was silent.
  const broken = networkVerdict({ netlog: netlog([]), outbound: `${outbound}{"kind":\n${JSON.stringify({ kind: "tcp", host: "192.0.2.1", port: 443 })}\n` });
  assert.ok(broken.lines.some((l) => /1 line\(s\) of the outbound recorder log/.test(l)) && broken.lines.some((l) => l.includes("node tcp 192.0.2.1:443")));
});

test("recorder: every kind is judged; UDP from Node is never let through (no receive count)", () => {
  const extra = [{ kind: "udp", host: V6, port: 443, bytes: 0 }, { kind: "dns", host: "example.com", port: null }, { kind: "fetch", host: "example.com", port: 443 }, { kind: "new-kind" }];
  const r = networkVerdict({ netlog: netlog([]), outbound: outbound + extra.map((e) => `${JSON.stringify(e)}\n`).join("") });
  assert.equal(r.lines.length, 4);
  assert.ok(r.lines.every((l) => l.startsWith("FAIL 非回环条目：node ")));
  assert.equal(r.loaded.length, 1);
});

test("run.mjs prints every line and lets the verdict decide; all.mjs shows what was let through", () => {
  const run = fs.readFileSync(path.join(ui, "run.mjs"), "utf8");
  assert.match(run, /for \(const line of network\.lines\) console\.log\(line\);/);
  assert.match(run, /process\.exit\(result\?\.ok && network\.ok && /);
  assert.match(fs.readFileSync(path.join(ui, "all.mjs"), "utf8"), /startsWith\("已放行"\)/);
});
