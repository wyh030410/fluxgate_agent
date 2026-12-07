// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { childProcessEnv } from "../env";

import { execFile as execFile11 } from "node:child_process";
import fs51 from "node:fs";
import net4 from "node:net";
import path66 from "node:path";
function probeConnect(host, port3, timeoutMs = CONNECT_TIMEOUT_MS) {
  return new Promise((resolve10) => {
    let socket = net4.connect({ host, port: port3 }), settled = !1, done = (value) => {
      settled || (settled = !0, socket.destroy(), resolve10(value));
    };
    socket.setTimeout(timeoutMs, () => done(!1)), socket.once("connect", () => done(!0)), socket.once("error", () => done(!1));
  });
}
function canBind(host, port3) {
  return new Promise((resolve10) => {
    let server2 = net4.createServer();
    server2.unref(), server2.once("error", (err) => {
      err.code === "EADDRNOTAVAIL" || err.code === "EAFNOSUPPORT" || err.code === "EINVAL" ? resolve10(null) : resolve10(!1);
    }), server2.listen({ host, port: port3, exclusive: !0 }, () => {
      server2.close(() => resolve10(!0));
    });
  });
}
async function isPortInUse(port3) {
  let [v44, v62] = await Promise.all([probeConnect("127.0.0.1", port3), probeConnect("::1", port3)]);
  if (v44 || v62) return !0;
  for (let host of ["127.0.0.1", "0.0.0.0", "::1"])
    if (await canBind(host, port3) === !1) return !0;
  return !1;
}
async function isPortAccepting(port3, timeoutMs = CONNECT_TIMEOUT_MS) {
  let [v44, v62] = await Promise.all([probeConnect("127.0.0.1", port3, timeoutMs), probeConnect("::1", port3, timeoutMs)]);
  return v44 || v62;
}
function randomFreePort() {
  return new Promise((resolve10, reject3) => {
    let server2 = net4.createServer();
    server2.unref(), server2.once("error", reject3), server2.listen({ host: "127.0.0.1", port: 0 }, () => {
      let addr = server2.address(), port3 = typeof addr == "object" && addr ? addr.port : 0;
      server2.close(() => port3 ? resolve10(port3) : reject3(new Error("no port")));
    });
  });
}
async function findFreePort(preferred, opts = {}) {
  let attempts = opts.attempts ?? 100;
  for (let k2 = 1; k2 <= attempts; k2++) {
    let port3 = preferred + k2;
    if (port3 > 65535) break;
    if (!opts.exclude?.has(port3) && !await isPortInUse(port3))
      return port3;
  }
  for (let k2 = 0; k2 < 20; k2++) {
    let port3 = await randomFreePort();
    if (!opts.exclude?.has(port3)) return port3;
  }
  throw new Error("no free port found");
}
function portArgs(args) {
  let out2 = [];
  for (let k2 = 0; k2 < args.length; k2++) {
    let m = PORT_FLAG.exec(args[k2]);
    m && (m[2] !== void 0 ? out2.push({ index: k2, inline: !0, flag: m[1], port: Number(m[2]) }) : k2 + 1 < args.length && /^\d+$/.test(args[k2 + 1]) && (out2.push({ index: k2 + 1, inline: !1, flag: m[1], port: Number(args[k2 + 1]) }), k2++));
  }
  return out2;
}
function argsSpecifyPort(args) {
  return portArgs(args).length > 0;
}
function rewritePortArgs(args, port3) {
  let next = [...args];
  for (let hit of portArgs(args))
    next[hit.index] = hit.inline ? `${hit.flag}=${port3}` : String(port3);
  return next;
}
function nearestPackageJson(cwd, stopAt) {
  let dir = path66.resolve(cwd), stop = stopAt ? path66.resolve(stopAt) : null;
  for (let depth = 0; depth < 32; depth++) {
    let candidate = path66.join(dir, "package.json");
    if (fs51.existsSync(candidate)) return candidate;
    if (stop && dir.toLowerCase() === stop.toLowerCase()) return null;
    let parent = path66.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
  return null;
}
function inspectPackageScript(cwd, ref, opts = {}) {
  let none = { inspectable: !1, packageJson: null, text: null, hardcodedPorts: [], readsPortEnv: !1 }, pkgPath = nearestPackageJson(cwd, opts.root ?? null);
  if (!pkgPath) return none;
  let scripts;
  try {
    let pkg2 = JSON.parse(fs51.readFileSync(pkgPath, "utf8"));
    scripts = pkg2.scripts && typeof pkg2.scripts == "object" ? pkg2.scripts : {};
  } catch {
    return { ...none, packageJson: pkgPath };
  }
  let texts = [], queue = [ref.script], seen = /* @__PURE__ */ new Set();
  for (; queue.length > 0 && seen.size < 4; ) {
    let name40 = queue.shift();
    if (seen.has(name40)) continue;
    seen.add(name40);
    let text10 = scripts[name40];
    if (typeof text10 != "string") {
      if (name40 === ref.script) return { ...none, packageJson: pkgPath };
      continue;
    }
    texts.push(text10);
    for (let m of text10.matchAll(/\b(?:npm|yarn|pnpm|bun)\s+(?:run\s+)?([A-Za-z0-9:_.-]+)/g))
      ["run", "install", "exec", "x", "dlx"].includes(m[1]) || queue.push(m[1]);
  }
  let text9 = texts.join(" && "), ports = /* @__PURE__ */ new Set();
  for (let re6 of HARDCODED_PATTERNS)
    for (let m of text9.matchAll(re6)) {
      let n = Number(m[1]);
      n >= 1 && n <= 65535 && ports.add(n);
    }
  return { inspectable: !0, packageJson: pkgPath, text: text9, hardcodedPorts: [...ports], readsPortEnv: PORT_ENV_RE.test(text9) };
}
async function planPort(input2, deps = {}) {
  let inUse = deps.inUse ?? isPortInUse;
  if (!((input2.exclude?.has(input2.preferred) ?? !1) || await inUse(input2.preferred))) return { action: "use", port: input2.preferred, reassigned: !1 };
  let owner = deps.owner ?? describePortOwner;
  if (input2.autoPort === !1)
    return {
      action: "fail",
      port: input2.preferred,
      reason: "port_in_use_fixed",
      occupant: await owner(input2.preferred).catch(() => null),
      hint: `port ${input2.preferred} is already in use and "autoPort" is false; free the port or change "port"`
    };
  if (input2.autoPort === void 0 && input2.packageScript && !argsSpecifyPort(input2.args)) {
    let script = inspectPackageScript(input2.cwd, input2.packageScript, { root: input2.root });
    if (!script.inspectable || script.hardcodedPorts.length > 0 && !script.readsPortEnv) {
      let what = script.inspectable ? `the "${input2.packageScript.script}" script hard-codes port ${script.hardcodedPorts.join(", ")}` : `the "${input2.packageScript.script}" script could not be inspected`;
      return {
        action: "fail",
        port: input2.preferred,
        reason: "port_in_use_script",
        occupant: await owner(input2.preferred).catch(() => null),
        hint: `port ${input2.preferred} is already in use and ${what}; free the port, remove the hard-coded value (read PORT instead), or change "port" to match the script`
      };
    }
  }
  return { action: "reassign", port: await findFreePort(input2.preferred, { exclude: input2.exclude }), reassigned: !0, previous: input2.preferred };
}
function run2(cmd, args, timeoutMs = 4e3) {
  return new Promise((resolve10) => {
    execFile11(cmd, args, { windowsHide: !0, timeout: timeoutMs, encoding: "latin1", maxBuffer: 4 * 1024 * 1024, env: childProcessEnv() }, (_err, stdout) => resolve10(String(stdout ?? "")));
  });
}
function parseNetstatListener(text9, port3) {
  for (let line of text9.split(/\r?\n/)) {
    let cols = line.trim().split(/\s+/);
    if (cols.length < 5 || !/^TCP/i.test(cols[0]) || !cols[1].endsWith(`:${port3}`) || !/:0$/.test(cols[2]) && cols[2] !== "*:*") continue;
    let n = Number(cols[cols.length - 1]);
    if (Number.isInteger(n) && n > 0) return n;
  }
  return null;
}
async function describePortOwner(port3) {
  if (process.platform !== "win32") return null;
  let out2 = await run2("netstat", ["-ano", "-p", "TCP"]), out6 = await run2("netstat", ["-ano", "-p", "TCPv6"]), pid = parseNetstatListener(`${out2}
${out6}`, port3);
  if (pid === null) return null;
  let list = await run2("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"]), m = /^"([^"]+)","(\d+)"/m.exec(list);
  return { pid, processName: m && Number(m[2]) === pid ? m[1] : null };
}
let CONNECT_TIMEOUT_MS, PORT_FLAG, HARDCODED_PATTERNS, PORT_ENV_RE;

    CONNECT_TIMEOUT_MS = 400;
    PORT_FLAG = /^(--port|-p)(?:=(\d+))?$/;
    HARDCODED_PATTERNS = [
      /(?:--port|-p)(?:=|\s+)(\d{2,5})\b/g,
      /\bPORT\s*=\s*(\d{2,5})\b/g,
      /\b(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\]):(\d{2,5})\b/g,
      /\blisten\(\s*(\d{2,5})\b/g
    ], PORT_ENV_RE = /\$\{?PORT\}?|%PORT%|process\.env\.PORT|\$env:PORT/;

export { CONNECT_TIMEOUT_MS, HARDCODED_PATTERNS, PORT_ENV_RE, PORT_FLAG, argsSpecifyPort, canBind, describePortOwner, findFreePort, inspectPackageScript, isPortAccepting, isPortInUse, nearestPackageJson, parseNetstatListener, planPort, portArgs, probeConnect, randomFreePort, rewritePortArgs, run2 };
