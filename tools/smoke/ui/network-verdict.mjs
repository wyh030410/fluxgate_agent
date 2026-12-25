// The network verdict of a hidden UI run (run.mjs), from Chromium's net log and the log of
// tools/smoke/outbound-recorder.mjs. Pure functions: nothing here opens a connection.
// Rule (set by the security review, not to be loosened here):
//   - every non-loopback entry is listed, one by one; none is dropped silently;
//   - the only one let through is Chromium's route probe: a UDP socket "connected" to exactly PROBE and nothing
//     else, with 0 bytes and 0 packets sent and received;
//   - everything else fails the run: other addresses and ports, TCP, DNS queries, URLs, UDP that sent;
//   - counts that cannot be read are taken as "sent", and logs that cannot be read whole fail the run.
// With a port: the network check of the app looks up the host of the mock site as a name, which only fails.
const LOOPBACK = /^(127\.\d+\.\d+\.\d+(:\d+)?|localhost|::1)$/i;
const PROBE = { address: "2001:4860:4860::8888", port: 443 };
// Capture modes that log the byte counts of a socket.
const COUNTING_MODES = ["Default", "IncludeSensitive", "Everything"];
const COUNT_EVENTS = ["UDP_BYTES_SENT", "UDP_BYTES_RECEIVED", "UDP_SEND_ERROR", "UDP_RECEIVE_ERROR"];

// "[::1]:443", "::1", "127.0.0.1:80", "http://host:80" -> { address, port }
export function splitHost(value) {
  const s = String(value ?? "").replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/\/.*$/, "");
  const m = /^\[([^\]]*)\](?::(\d+))?$/.exec(s) || /^([^:]*)(?::(\d+))?$/.exec(s);
  return m ? { address: m[1], port: m[2] === undefined ? null : Number(m[2]) } : { address: s, port: null };
}
const isLoopback = (address) => LOOPBACK.test(address);

// A net log of a killed app ends in the middle: what is there is still listed, but it is not complete.
export function parseNetLog(text) {
  try {
    const log = JSON.parse(text);
    if (log?.constants?.logEventTypes && log.constants.logSourceType && log.constants.logEventPhase && Array.isArray(log.events)) return { ...log, complete: true };
  } catch { /* cut short */ }
  const at = /"events"\s*:\s*\[/.exec(text ?? "");
  if (!at) return null;
  try {
    const { constants } = JSON.parse(`${text.slice(0, at.index).trimEnd().replace(/,$/, "")}}`);
    if (!constants?.logEventTypes || !constants.logSourceType || !constants.logEventPhase) return null;
    const events = [];
    for (const line of text.slice(at.index + at[0].length).split("\n")) {
      try { events.push(JSON.parse(line.trim().replace(/,$/, ""))); } catch { /* the cut line */ }
    }
    return { constants, events: events.filter((e) => e?.source), complete: false };
  } catch { return null; }
}

// Entries { from, socket, targets (how many the socket had), protocol, address, port, sentBytes, sentPackets, receivedBytes, receivedPackets, times, note }.
// protocol: udp | tcp | url | host (a name that was resolved or asked for) | unknown. A count of null: not known.
export function netLogEntries(log) {
  const names = (map) => new Map(Object.entries(map).map(([name, number]) => [number, name]));
  const types = names(log.constants.logEventTypes), sources = names(log.constants.logSourceType), phases = names(log.constants.logEventPhase);
  const counting = log.complete && COUNTING_MODES.includes(log.constants.logCaptureMode) && COUNT_EVENTS.every((t) => t in log.constants.logEventTypes);
  const sockets = new Map(); // source id -> socket
  const seen = new Map(); // urls and hosts: the same one is listed once, with how often
  let urls = 0, hosts = 0;
  const note = (protocol, address, port) => {
    const key = `${protocol} ${address} ${port}`;
    const entry = seen.get(key) ?? { from: "chromium", protocol, address, port, times: 0 };
    entry.times++;
    seen.set(key, entry);
  };
  const walk = (value, key) => {
    if (Array.isArray(value)) for (const v of value) walk(v, key);
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k);
    else if (typeof value !== "string") return;
    else if (key === "url" && /^(https?|wss?):\/\//i.test(value)) {
      urls++;
      try { const u = new URL(value); note("url", u.hostname.replace(/^\[|\]$/g, ""), Number(u.port) || (/^(https|wss):$/.test(u.protocol) ? 443 : 80)); }
      catch { note("url", "(unreadable URL)", null); }
    } else if (/^(host|hostname|server_name)$/.test(key) && value) {
      hosts++;
      const { address, port } = splitHost(value);
      note("host", address, port);
    }
  };
  for (const e of log.events) {
    const type = types.get(e.type) ?? String(e.type), kind = sources.get(e.source.type) ?? String(e.source.type), p = e.params ?? {};
    walk(p, "");
    let s = sockets.get(e.source.id);
    if (!s) sockets.set(e.source.id, s = { kind, targets: new Set(), begun: false, ended: false, sent: [], received: [], failed: false, parent: null });
    if (type === "SOCKET_ALIVE") {
      if (phases.get(e.phase) === "PHASE_BEGIN") { s.begun = true; s.parent = p.source_dependency?.id ?? null; }
      if (phases.get(e.phase) === "PHASE_END") s.ended = true;
    }
    if (/^(UDP|SOCKET)_BYTES_SENT$/.test(type)) s.sent.push(p.byte_count);
    if (/^(UDP|SOCKET)_BYTES_RECEIVED$/.test(type)) s.received.push(p.byte_count);
    if (type === "UDP_SEND_ERROR" || type === "UDP_RECEIVE_ERROR") s.failed = true;
    if (type === "UDP_LOCAL_ADDRESS") continue; // this computer's own side
    for (const key of ["address", "address_list", "remote_address", "peer_address"]) for (const a of [p[key] ?? []].flat()) s.targets.add(String(a));
  }
  walk(log.polledData ?? [], "");
  // A UDP_CLIENT_SOCKET is the owner of a UDP_SOCKET, which has the counts: one entry for the two.
  const covered = new Set();
  for (const s of sockets.values()) if (s.kind === "UDP_SOCKET" && s.parent !== null) for (const t of s.targets) covered.add(`${s.parent} ${t}`);
  const entries = [];
  for (const [id, s] of sockets) {
    const protocol = /^UDP_/.test(s.kind) ? "udp" : s.kind === "SOCKET" ? "tcp" : "unknown";
    const known = s.kind === "UDP_SOCKET" && counting && s.begun && s.ended && !s.failed;
    const total = (list) => (list.every((n) => Number.isInteger(n) && n >= 0) && (known || protocol === "tcp") ? list.reduce((a, b) => a + b, 0) : null);
    const counts = { sentBytes: total(s.sent), sentPackets: known ? s.sent.length : null, receivedBytes: total(s.received), receivedPackets: known ? s.received.length : null };
    if (protocol === "udp" && !s.targets.size && (s.sent.length || s.received.length || s.failed)) s.targets.add("(target not logged)");
    for (const t of s.targets) if (!(s.kind === "UDP_CLIENT_SOCKET" && covered.has(`${id} ${t}`))) entries.push({ from: "chromium", socket: id, targets: s.targets.size, protocol, ...splitHost(t), ...counts, times: 1 });
  }
  return { entries: [...entries, ...seen.values()], urls, hosts };
}

// The recorder's lines: every one is a target, except the markers of what was loaded.
export function recorderEntries(text) {
  const entries = [], loaded = [], natives = [];
  let events = 0, unreadable = 0;
  for (const line of String(text ?? "").split("\n")) {
    if (!line.trim()) continue;
    events++;
    let e;
    try { e = JSON.parse(line); } catch { unreadable++; continue; }
    if (e?.kind === "recorder-loaded") loaded.push(e);
    else if (e?.kind === "native-loaded") natives.push(e);
    else entries.push({ from: "node", protocol: String(e?.kind), address: String(e?.host ?? "(no host)").replace(/^\[|\]$/g, ""), port: e?.port ?? null, sentBytes: e?.bytes ?? null, sentPackets: null, receivedBytes: null, receivedPackets: null, times: 1 });
  }
  return { entries, loaded, natives, events, unreadable };
}

// null: loopback, nothing to say. Otherwise { allowed, line }, for every other entry.
export function judge(e) {
  if (isLoopback(e.address)) return null;
  const count = (n) => (Number.isInteger(n) && n >= 0 ? String(n) : "未知");
  const what = `${e.from} ${e.protocol} ${e.address.includes(":") ? `[${e.address}]` : e.address}${e.port === null || e.port === undefined ? "" : `:${e.port}`}${e.socket === undefined ? "" : ` 套接字 ${e.socket}`}`;
  const counts = e.protocol === "udp" || e.protocol === "tcp" ? `（发送 ${count(e.sentBytes)} 字节 / ${count(e.sentPackets)} 包，接收 ${count(e.receivedBytes)} 字节 / ${count(e.receivedPackets)} 包）` : e.times > 1 ? `（${e.times} 次）` : "";
  const why = [];
  if (e.protocol !== "udp") why.push("不是 UDP");
  if (e.address !== PROBE.address) why.push("不是路由探测地址");
  if (e.port !== PROBE.port) why.push(`端口不是 ${PROBE.port}`);
  if (e.targets > 1) why.push("该套接字还有别的目标");
  if (e.protocol === "udp") {
    if (count(e.sentBytes) === "未知" || count(e.sentPackets) === "未知") why.push("拿不到发送计数，按有发送处理");
    else if (e.sentBytes !== 0 || e.sentPackets !== 0) why.push("有发送");
    if (count(e.receivedBytes) === "未知" || count(e.receivedPackets) === "未知") why.push("拿不到接收计数，按有接收处理");
    else if (e.receivedBytes !== 0 || e.receivedPackets !== 0) why.push("有接收");
  }
  return why.length
    ? { allowed: false, line: `FAIL 非回环条目：${what}${counts}：${why.join("；")}` }
    : { allowed: true, line: `已放行：路由探测，发送 0：${what}${counts}，理由：Chromium 只用这个 UDP 套接字查本机有没有到该地址的路由，没有发送也没有收到任何数据` };
}

// Texts of the two logs (null: the file could not be read) -> what to print and whether the run may pass.
export function networkVerdict({ netlog, outbound }) {
  const lines = [];
  const log = netlog === null ? null : parseNetLog(netlog);
  const chromium = log ? netLogEntries(log) : { entries: [], urls: 0, hosts: 0 };
  const node = recorderEntries(outbound);
  if (!log) lines.push("FAIL no net log, or it cannot be read");
  else if (!log.complete) lines.push("FAIL the net log is cut short: what happened after its end is not known");
  if (log && !chromium.urls) lines.push("FAIL the net log has no URL: it did not record this run");
  if (outbound === null) lines.push("FAIL no outbound recorder log");
  if (node.unreadable) lines.push(`FAIL ${node.unreadable} line(s) of the outbound recorder log cannot be read`);
  const judged = [...node.entries, ...chromium.entries].map(judge).filter(Boolean);
  for (const j of judged) lines.push(j.line);
  const allowed = judged.filter((j) => j.allowed).length;
  const summary = `outbound: ${node.events} node events, ${chromium.urls} Chromium URLs, ${chromium.hosts} Chromium host entries; non-loopback: ${judged.length} listed, ${allowed} let through, ${judged.length - allowed} failed`;
  return { ok: !lines.some((l) => l.startsWith("FAIL")), lines, summary, loaded: node.loaded, natives: node.natives };
}
