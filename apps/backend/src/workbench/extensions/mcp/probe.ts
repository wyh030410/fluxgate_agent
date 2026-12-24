// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { stripEngineEnv } from "../../env";
import { redactSecrets } from "../../errors";
import { MCP_ENGINE_ENV_SCRUB } from "./engine-config";
import { planSpawn } from "./spawn-plan";
import { isProcessAlive, killProcessTree2, waitForExit } from "../../runners/process-tree";

import { spawn as spawn12 } from "node:child_process";
import os12 from "node:os";
function makeRedactor(secrets = []) {
  let values2 = [...new Set(secrets.filter((s) => typeof s == "string" && s.length >= 4))].sort((a, b) => b.length - a.length);
  return (text9) => {
    let out2 = text9;
    for (let v10 of values2) out2 = out2.split(v10).join("***");
    return redactSecrets(out2);
  };
}
function toolsFrom(list) {
  return list.filter((t2) => t2 && typeof t2.name == "string").slice(0, MAX_TOOLS).map((t2) => ({
    name: String(t2.name).slice(0, 200),
    description: typeof t2.description == "string" ? t2.description.slice(0, 300) : null,
    ...(t2.annotations?.readOnlyHint === !0 ? { readOnly: !0 } : t2.annotations?.destructiveHint === !0 ? { destructive: !0 } : {})
  }));
}
/** What a connected server offers; with `readUri` only that resource is read. */
async function collect(call, capabilities, opts, result2) {
  if (opts.readUri) {
    let res = await call("resources/read", { uri: opts.readUri });
    if (res.error) throw new ProbeFailure("protocol_error", "the server did not give this resource", String(res.error.message ?? "").slice(0, 300));
    result2.contents = Array.isArray(res.result?.contents) ? res.result.contents : [];
    return;
  }
  result2.tools = await listTools(call), result2.toolCount = result2.tools.length;
  result2.resources = capabilities?.resources ? (await listPages(call, "resources/list", "resources")).filter((r) => typeof r?.uri == "string" && r.uri.length <= 1000).map((r) => ({ uri: r.uri, name: String(r.title || r.name || r.uri).slice(0, 200), description: typeof r.description == "string" ? r.description.slice(0, 300) : null })) : [];
}
async function listPages(call, method, field) {
  let out2 = [], cursor2;
  for (let page = 0; page < MAX_TOOL_PAGES; page++) {
    let res = await call(method, cursor2 ? { cursor: cursor2 } : {});
    if (res.error) break;
    if (Array.isArray(res.result?.[field]) && out2.push(...res.result[field]), cursor2 = typeof res.result?.nextCursor == "string" ? res.result.nextCursor : void 0, !cursor2 || out2.length >= MAX_TOOLS) break;
  }
  return out2.slice(0, MAX_TOOLS);
}
function initializeRequest(id) {
  return { jsonrpc: "2.0", id, method: "initialize", params: { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: {}, clientInfo: CLIENT_INFO } };
}
function rpcFailure(method, err, redact) {
  let msg = redact(String(err?.message ?? "error")).slice(0, 300);
  return method === "initialize" && AUTH_RE.test(msg) ? new ProbeFailure("auth_failed", "server refused the credentials", msg) : new ProbeFailure("protocol_error", `server answered ${method} with an error`, `${err?.code ?? ""} ${msg}`.trim());
}
function checkInitialize(result2) {
  if (!result2 || typeof result2 != "object" || typeof result2.protocolVersion != "string")
    throw new ProbeFailure("protocol_error", "initialize answer is not an MCP answer");
  return { serverInfo: result2.serverInfo && typeof result2.serverInfo == "object" ? { name: String(result2.serverInfo.name ?? "").slice(0, 200), version: String(result2.serverInfo.version ?? "").slice(0, 100) } : null, protocolVersion: result2.protocolVersion };
}
async function listTools(call) {
  let tools = [], cursor2;
  for (let page = 0; page < MAX_TOOL_PAGES; page++) {
    let res = await call("tools/list", cursor2 ? { cursor: cursor2 } : {});
    if (res.error) {
      if (page === 0) return [];
      break;
    }
    if (tools.push(...toolsFrom(Array.isArray(res.result?.tools) ? res.result.tools : [])), cursor2 = typeof res.result?.nextCursor == "string" && res.result.nextCursor ? res.result.nextCursor : void 0, !cursor2 || tools.length >= MAX_TOOLS) break;
  }
  return tools.slice(0, MAX_TOOLS);
}
function baseResult(started) {
  return {
    ok: !1,
    errorKind: null,
    message: null,
    detail: null,
    serverInfo: null,
    protocolVersion: null,
    tools: [],
    toolCount: 0,
    resources: [],
    durationMs: 0,
    testedAt: new Date(started).toISOString(),
    pid: null,
    processAlive: null,
    exitCode: null,
    logTail: ""
  };
}
async function probeMcpServer(target, opts = {}) {
  let started = Date.now(), redact = makeRedactor(opts.secrets ?? []), logs = new LogBuffer2(redact, opts.onLog), result2 = baseResult(started);
  try {
    target.transport === "stdio" ? await probeStdio(target, opts, logs, redact, result2) : target.transport === "http" ? await probeHttp(target, opts, logs, redact, result2) : await probeSse(target, opts, logs, redact, result2), result2.ok = !0, logs.add(`connected: ${result2.toolCount} tool(s)`);
  } catch (err) {
    let f = err instanceof ProbeFailure ? err : new ProbeFailure("protocol_error", "connection test failed", redact(String(err?.message ?? err)).slice(0, 300));
    result2.ok = !1, result2.errorKind = f.kind, result2.message = f.message, result2.detail = f.detail ? redact(f.detail).slice(0, 500) : null, logs.add(`failed: ${f.kind}${result2.detail ? ` (${result2.detail})` : ""}`);
  }
  return result2.durationMs = Date.now() - started, result2.logTail = logs.tail(), result2;
}
async function probeStdio(target, opts, logs, redact, result2) {
  let timeoutMs = opts.timeoutMs ?? 15e3, cwd = opts.cwd ?? os12.tmpdir(), env2 = { ...stripEngineEnv(opts.baseEnv ?? process.env).env, ...MCP_ENGINE_ENV_SCRUB, ...target.env }, planned = planSpawn(target.command, target.args, env2, { cwd, platform: opts.platform });
  if (!planned.ok)
    throw planned.reason === "unsafe_cmd_args" ? new ProbeFailure(
      "invalid_config",
      'an argument contains characters cmd.exe would run as commands (" % ! ^ & | < > or a line break); start the server with node or an .exe directly',
      planned.index >= 0 ? `argument ${planned.index + 1}` : "command path"
    ) : planned.reason === "not_found" ? new ProbeFailure("command_not_found", "command not found", target.command) : new ProbeFailure("invalid_config", "command is not valid", null);
  let plan = planned.plan;
  logs.add(`starting: ${redact([target.command, ...target.args].join(" ")).slice(0, 500)}`);
  let child;
  try {
    child = spawn12(plan.file, plan.args, { cwd, env: env2, stdio: ["pipe", "pipe", "pipe"], windowsHide: !0, windowsVerbatimArguments: plan.windowsVerbatimArguments });
  } catch (err) {
    let code = String(err?.code ?? "");
    throw code === "ENOENT" ? new ProbeFailure("command_not_found", "command not found", target.command) : new ProbeFailure("crashed", "server could not start", code || null);
  }
  result2.pid = child.pid ?? null;
  let pending = /* @__PURE__ */ new Map(), exited = null, spawnError = null, stderr = "", stdoutBuf = "", exitWaiters = [];
  child.on("error", (err) => {
    spawnError = err, exited ??= { code: null, signal: null };
    for (let w of exitWaiters.splice(0)) w();
  }), child.on("exit", (code, signal) => {
    exited = { code, signal }, result2.exitCode = code, logs.add(`process exited: code ${code ?? "null"}${signal ? ` signal ${signal}` : ""}`);
    for (let w of exitWaiters.splice(0)) w();
  }), child.stderr?.on("data", (buf) => {
    let chunk2 = decodeConsole(buf, opts.platform ?? process.platform);
    stderr = (stderr + chunk2).slice(-LOG_TAIL);
    for (let line of chunk2.split(/\r?\n/)) line.trim() && logs.add(`stderr: ${line}`);
  }), child.stdout?.setEncoding("utf8"), child.stdout?.on("data", (chunk2) => {
    stdoutBuf += chunk2;
    let nl2;
    for (; (nl2 = stdoutBuf.indexOf(`
`)) >= 0; ) {
      let line = stdoutBuf.slice(0, nl2).trim();
      if (stdoutBuf = stdoutBuf.slice(nl2 + 1), !line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        logs.add(`stdout (not MCP): ${line.slice(0, 500)}`);
        continue;
      }
      msg && typeof msg.id == "number" && pending.has(msg.id) ? (pending.get(msg.id).resolve(msg), pending.delete(msg.id)) : msg && msg.method && msg.id !== void 0 && child.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "not supported by the connection test" } })}
`);
    }
  }), child.stdin?.on("error", () => {
  });
  let deadline = deadlineAfter(timeoutMs), nextId = 1, call = (method, params) => new Promise((resolve10, reject3) => {
    if (exited) {
      reject3(exitFailure());
      return;
    }
    let id = nextId++;
    exitWaiters.push(() => {
      pending.delete(id) && reject3(exitFailure());
    });
    let left = deadline() - Date.now(), timer = setTimeout(() => {
      pending.delete(id) && reject3(new ProbeFailure("timeout", `no answer to ${method} within ${Math.round(timeoutMs / 1e3)} s`));
    }, Math.max(1, left)), onAbort = () => {
      pending.delete(id) && reject3(new ProbeFailure("cancelled", "connection test cancelled"));
    };
    opts.signal?.addEventListener("abort", onAbort, { once: !0 });
    let done = (fn) => (v10) => {
      clearTimeout(timer), opts.signal?.removeEventListener("abort", onAbort), fn(v10);
    };
    pending.set(id, { resolve: done(resolve10) });
    try {
      child.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}
`);
    } catch {
    }
  });
  function exitFailure() {
    let code = exited?.code ?? null, tail2 = redact(stderr.trim()).slice(-300);
    return spawnError ? spawnError.code === "ENOENT" ? new ProbeFailure("command_not_found", "command not found", target.command) : new ProbeFailure("crashed", "server could not start", spawnError.code ?? null) : plan.viaCmd && code === 9009 ? new ProbeFailure("command_not_found", "command not found", tail2 || target.command) : /is not recognized as an internal or external command|不是内部或外部命令|command not found|No such file or directory|cannot find module/i.test(stderr) ? new ProbeFailure("command_not_found", "command or script not found", tail2 || null) : AUTH_RE.test(stderr) ? new ProbeFailure("auth_failed", "server refused the credentials", tail2 || null) : new ProbeFailure("crashed", "server exited before answering", `exit code ${code ?? "null"}${tail2 ? `: ${tail2}` : ""}`);
  }
  try {
    let init = await call("initialize", initializeRequest(0).params);
    if (init.error) throw rpcFailure("initialize", init.error, redact);
    let info2 = checkInitialize(init.result);
    result2.serverInfo = info2.serverInfo, result2.protocolVersion = info2.protocolVersion, child.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}
`);
    if (await collect(call, init.result.capabilities, opts, result2), exited) throw exitFailure();
  } finally {
    for (let p of pending.values()) p.resolve({ error: { message: "closed" } });
    pending.clear(), await closeChild(child, () => exited !== null, plan.viaCmd), result2.processAlive = child.pid ? isProcessAlive(child.pid) && exited === null : !1;
  }
}
function decodeConsole(buf, platform2 = process.platform) {
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(buf);
  } catch {
  }
  if (platform2 === "win32")
    try {
      return new TextDecoder("gbk").decode(buf);
    } catch {
    }
  return buf.toString("utf8");
}
function deadlineAfter(timeoutMs) {
  let end = Date.now() + timeoutMs;
  return () => end;
}
async function closeChild(child, isExited, viaCmd = !1) {
  if (!isExited()) {
    try {
      child.stdin?.end();
    } catch {
    }
    if (viaCmd && child.pid) {
      await killProcessTree2(child.pid), await waitForExit(child, 3e3);
      return;
    }
    await waitForExit(child, 1500) || (child.pid && await killProcessTree2(child.pid), await waitForExit(child, 3e3));
  }
}
function networkFailure(err, redact) {
  let e10 = err;
  if (e10?.name === "TimeoutError" || e10?.name === "AbortError") return new ProbeFailure("timeout", "no answer from the server in time");
  let code = e10?.cause?.code ?? e10?.code ?? "", msg = redact(String(e10?.cause?.message ?? e10?.message ?? "")).slice(0, 200);
  return new ProbeFailure("connect_failed", "could not connect to the server", [code, msg].filter(Boolean).join(" ") || null);
}
function httpStatusFailure(status2, body6, redact) {
  let tail2 = redact(body6).slice(0, 200);
  return status2 === 401 || status2 === 403 ? new ProbeFailure("auth_failed", "server refused the credentials", `HTTP ${status2}`) : status2 >= 300 && status2 < 400 ? new ProbeFailure("protocol_error", "server redirected; redirects are not followed", `HTTP ${status2}`) : status2 === 404 || status2 === 405 ? new ProbeFailure("protocol_error", "no MCP endpoint at this address", `HTTP ${status2}`) : new ProbeFailure("protocol_error", "server answered with an HTTP error", `HTTP ${status2}${tail2 ? `: ${tail2}` : ""}`);
}
function parseSseChunk(buffer) {
  let events2 = [], parts = buffer.replace(/\r\n/g, `
`).split(`

`), rest2 = parts.pop() ?? "";
  for (let part of parts) {
    let event = "message", data = [];
    for (let line of part.split(`
`))
      line.startsWith("event:") ? event = line.slice(6).trim() : line.startsWith("data:") && data.push(line.slice(5).replace(/^ /, ""));
    (data.length > 0 || event !== "message") && events2.push({ event, data: data.join(`
`) });
  }
  return { events: events2, rest: rest2 };
}
async function readSseUntil(res, match2, signal) {
  let reader = res.body?.getReader();
  if (!reader) throw new ProbeFailure("protocol_error", "empty event stream");
  let decoder2 = new TextDecoder(), buf = "";
  try {
    for (; ; ) {
      if (signal.aborted) throw new ProbeFailure("timeout", "no answer from the server in time");
      let { value, done } = await reader.read();
      if (done) throw new ProbeFailure("protocol_error", "event stream ended without an answer");
      buf += decoder2.decode(value, { stream: !0 });
      let parsed = parseSseChunk(buf);
      buf = parsed.rest;
      for (let ev3 of parsed.events) {
        if (ev3.event !== "message" || !ev3.data) continue;
        let msg;
        try {
          msg = JSON.parse(ev3.data);
        } catch {
          continue;
        }
        if (match2(msg)) return msg;
      }
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
    }
  }
}
async function probeHttp(target, opts, logs, redact, result2) {
  let signal = combinedSignal(opts), sessionId2 = null, protocol = null, nextId = 1;
  logs.add(`connecting: ${redact(target.url)}`);
  let post2 = async (body6, expectAnswer) => {
    let headers = {
      ...target.headers,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...sessionId2 ? { "mcp-session-id": sessionId2 } : {},
      ...protocol ? { "mcp-protocol-version": protocol } : {}
    }, res;
    try {
      res = await fetch(target.url, { method: "POST", headers, body: JSON.stringify(body6), redirect: "manual", signal });
    } catch (err) {
      throw networkFailure(err, redact);
    }
    if (res.headers.get("mcp-session-id") && (sessionId2 = res.headers.get("mcp-session-id")), !res.ok && res.status !== 202) {
      let text10 = await res.text().catch(() => "");
      throw httpStatusFailure(res.status, text10, redact);
    }
    if (!expectAnswer)
      return await res.body?.cancel().catch(() => {
      }), null;
    let id = body6.id;
    if ((res.headers.get("content-type") ?? "").includes("text/event-stream")) return readSseUntil(res, (m) => m && m.id === id, signal);
    let text9 = await res.text();
    try {
      let parsed = JSON.parse(text9), msg = Array.isArray(parsed) ? parsed.find((m) => m?.id === id) : parsed;
      if (!msg) throw new Error("no answer");
      return msg;
    } catch {
      throw new ProbeFailure("protocol_error", "answer is not MCP JSON", redact(text9).slice(0, 200));
    }
  };
  try {
    let init = await post2(initializeRequest(nextId++), !0);
    if (init?.error) throw rpcFailure("initialize", init.error, redact);
    let info2 = checkInitialize(init?.result);
    result2.serverInfo = info2.serverInfo, result2.protocolVersion = info2.protocolVersion, protocol = info2.protocolVersion, await post2({ jsonrpc: "2.0", method: "notifications/initialized" }, !1);
    await collect(async (method, params) => await post2({ jsonrpc: "2.0", id: nextId++, method, params }, !0) ?? {}, init.result.capabilities, opts, result2);
  } finally {
    sessionId2 && fetch(target.url, { method: "DELETE", headers: { ...target.headers, "mcp-session-id": sessionId2 }, redirect: "manual", signal: AbortSignal.timeout(2e3) }).catch(() => {
    });
  }
}
function combinedSignal(opts) {
  let timeout = AbortSignal.timeout(opts.timeoutMs ?? 15e3);
  return opts.signal ? AbortSignal.any([timeout, opts.signal]) : timeout;
}
async function probeSse(target, opts, logs, redact, result2) {
  let signal = combinedSignal(opts), local = new AbortController(), streamSignal = AbortSignal.any([signal, local.signal]);
  logs.add(`connecting (SSE): ${redact(target.url)}`);
  let res;
  try {
    res = await fetch(target.url, { method: "GET", headers: { ...target.headers, accept: "text/event-stream" }, redirect: "manual", signal: streamSignal });
  } catch (err) {
    throw networkFailure(err, redact);
  }
  if (!res.ok) {
    let text9 = await res.text().catch(() => "");
    throw httpStatusFailure(res.status, text9, redact);
  }
  let reader = res.body?.getReader();
  if (!reader) throw new ProbeFailure("protocol_error", "empty event stream");
  let decoder2 = new TextDecoder(), buf = "", waiting = /* @__PURE__ */ new Map(), endpoint = null, endpointWaiter = { fn: null }, streamError = null, failWaiters = (f) => {
    streamError = f;
    for (let w of waiting.values()) w({ error: { message: f.message } });
    waiting.clear();
  }, pump = (async () => {
    try {
      for (; ; ) {
        let { value, done } = await reader.read();
        if (done) {
          failWaiters(new ProbeFailure("protocol_error", "event stream ended"));
          return;
        }
        buf += decoder2.decode(value, { stream: !0 });
        let parsed = parseSseChunk(buf);
        buf = parsed.rest;
        for (let ev3 of parsed.events) {
          if (ev3.event === "endpoint") {
            try {
              endpoint = new URL(ev3.data.trim(), target.url).toString();
            } catch {
              endpoint = null;
            }
            endpoint && endpointWaiter.fn && endpointWaiter.fn(endpoint);
            continue;
          }
          if (ev3.event !== "message") continue;
          let msg;
          try {
            msg = JSON.parse(ev3.data);
          } catch {
            continue;
          }
          typeof msg?.id == "number" && waiting.has(msg.id) && (waiting.get(msg.id)(msg), waiting.delete(msg.id));
        }
      }
    } catch (err) {
      local.signal.aborted || failWaiters(networkFailure(err, redact));
    }
  })();
  try {
    let ep2 = endpoint ?? await new Promise((resolve10, reject3) => {
      endpointWaiter.fn = resolve10, streamSignal.addEventListener("abort", () => reject3(new ProbeFailure("timeout", "no endpoint event from the server in time")), { once: !0 });
    });
    if (new URL(ep2).origin !== new URL(target.url).origin) throw new ProbeFailure("protocol_error", "message endpoint is on another host; not followed");
    let nextId = 1, call = async (method, params) => {
      if (streamError) throw streamError;
      let id = nextId++, answer = new Promise((resolve10) => waiting.set(id, resolve10)), post2;
      try {
        post2 = await fetch(ep2, { method: "POST", headers: { ...target.headers, "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }), redirect: "manual", signal });
      } catch (err) {
        throw networkFailure(err, redact);
      }
      if (!post2.ok && post2.status !== 202) throw httpStatusFailure(post2.status, await post2.text().catch(() => ""), redact);
      await post2.body?.cancel().catch(() => {
      });
      let msg = await Promise.race([answer, new Promise((_11, reject3) => signal.addEventListener("abort", () => reject3(new ProbeFailure("timeout", `no answer to ${method} in time`)), { once: !0 }))]);
      if (streamError && msg.error?.message === streamError.message) throw streamError;
      return msg;
    }, init = await call("initialize", initializeRequest(0).params);
    if (init.error) throw rpcFailure("initialize", init.error, redact);
    let info2 = checkInitialize(init.result);
    result2.serverInfo = info2.serverInfo, result2.protocolVersion = info2.protocolVersion, await fetch(ep2, { method: "POST", headers: { ...target.headers, "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }), redirect: "manual", signal }).then((r) => r.body?.cancel()).catch(() => {
    });
    await collect(call, init.result.capabilities, opts, result2);
  } finally {
    local.abort();
    try {
      await reader.cancel();
    } catch {
    }
    await pump.catch(() => {
    });
  }
}
let MCP_PROTOCOL_VERSION, CLIENT_INFO, LOG_TAIL, MAX_TOOLS, MAX_TOOL_PAGES, AUTH_RE, ProbeFailure, LogBuffer2;





    MCP_PROTOCOL_VERSION = "2025-06-18", CLIENT_INFO = { name: "fluxgate-workbench-mcp-check", version: "1.0.0" }, LOG_TAIL = 16 * 1024, MAX_TOOLS = 500, MAX_TOOL_PAGES = 20, AUTH_RE = /\b(unauthori[sz]ed|forbidden|authenticat\w*|invalid (api )?key|api key|access denied|401|403)\b/i, ProbeFailure = class extends Error {
      constructor(kind, message, detail = null) {
        super(message);
        this.kind = kind;
        this.detail = detail;
      }
      kind;
      detail;
    };
    LogBuffer2 = class {
      constructor(redact, onLog) {
        this.redact = redact;
        this.onLog = onLog;
      }
      redact;
      onLog;
      text = "";
      add(line) {
        let clean3 = this.redact(line.replace(/\r?\n$/, ""));
        clean3 && (this.text = (this.text + clean3 + `
`).slice(-LOG_TAIL), this.onLog?.(clean3));
      }
      tail() {
        return this.text;
      }
    };

export { AUTH_RE, CLIENT_INFO, LOG_TAIL, LogBuffer2, MAX_TOOLS, MAX_TOOL_PAGES, MCP_PROTOCOL_VERSION, ProbeFailure, baseResult, checkInitialize, closeChild, combinedSignal, deadlineAfter, decodeConsole, httpStatusFailure, initializeRequest, listTools, makeRedactor, networkFailure, parseSseChunk, probeHttp, probeMcpServer, probeSse, probeStdio, readSseUntil, rpcFailure, toolsFrom };
