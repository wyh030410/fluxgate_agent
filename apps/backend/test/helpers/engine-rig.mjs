// Drives the real bundled engine through LocalClaudeRunner against a server on 127.0.0.1. Home and config folders are
// scratch folders; nothing of the user's own ~/.claude is read.
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const require = createRequire(import.meta.url), sdkFile = require.resolve("@anthropic-ai/claude-agent-sdk");
export const ENGINE = path.join(path.dirname(sdkFile), "..", "claude-agent-sdk-win32-x64", "claude.exe");
export const KEY = "sk-ant-rig-secret-0123456789";
export const gitBash = [process.env.CLAUDE_CODE_GIT_BASH_PATH, "D:/Git/bin/bash.exe", "C:/Program Files/Git/bin/bash.exe"].find((f) => f && fs.existsSync(f));

export function scratch(name) {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), `fluxgate-${name}-`)));
  const put = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); return f; };
  return { root, put, at: (...p) => path.join(root, ...p), clean: () => fs.rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) };
}
export async function bundle(root, entry) {
  const outfile = path.join(root, "bundle.mjs");
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error", external: ["better-sqlite3", "@anthropic-ai/claude-agent-sdk", "sharp"], banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' } });
  return import(pathToFileURL(outfile).href);
}
/** Answers model requests: `script` holds [tool, input] calls to make, one for each main request; then "ok", or what `say(body)` returns. */
export async function model(script, say = () => null) {
  const bodies = [], rig = { /** What each answer says the request had. */ inputTokens: 1 };
  let i = 0;
  const srv = http.createServer(async (q, r) => {
    let raw = "";
    // A turn that is stopped cuts its request off.
    try { for await (const c of q) raw += c; } catch { return; }
    if (!q.url.startsWith("/v1/messages") || q.url.includes("count")) { r.writeHead(404); return r.end("{}"); }
    const b = JSON.parse(raw), main = b.tools?.length > 0, act = main ? script[i++] : null;
    if (main) bodies.push(raw);
    r.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (type, d) => r.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`);
    ev("message_start", { message: { id: `m${randomUUID()}`, type: "message", role: "assistant", model: b.model, content: [], stop_reason: null, usage: { input_tokens: rig.inputTokens, output_tokens: 1 } } });
    ev("content_block_start", { index: 0, content_block: act ? { type: "tool_use", id: `toolu_${i}${Date.now()}`, name: act[0], input: {} } : { type: "text", text: "" } });
    ev("content_block_delta", { index: 0, delta: act ? { type: "input_json_delta", partial_json: JSON.stringify(act[1]) } : { type: "text_delta", text: say(raw) ?? "ok" } });
    ev("content_block_stop", { index: 0 });
    ev("message_delta", { delta: { stop_reason: act ? "tool_use" : "end_turn" }, usage: { output_tokens: 1 } });
    ev("message_stop", {});
    r.end();
  });
  await new Promise((d) => srv.listen(0, "127.0.0.1", d));
  return Object.assign(rig, { bodies, base: `http://127.0.0.1:${srv.address().port}`, close: () => (srv.closeAllConnections(), srv.close()) });
}
/** One engine run. Permission requests are answered with "deny" and listed in `asks`. */
export async function engineRun(lib, s, { cwd, messages = ["hi"], script = [], spec = {}, runner = {}, between, onAsk, limitMs = 90_000 }) {
  const srv = await model(script), events = [], asks = [], home = s.at("home");
  fs.mkdirSync(home, { recursive: true });
  const base = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, TEMP: s.root, TMP: s.root, USERPROFILE: home, HOME: home };
  const run = new lib.LocalClaudeRunner({ loadSdk: () => import(pathToFileURL(sdkFile).href), resolveExecutable: () => ENGINE, baseEnv: base, gitBashPath: gitBash, shellPrefixDir: s.at("our bin"), ownsEndpoint: (url) => url.startsWith(srv.base), log: () => {}, ...runner });
  const session = await run.start({ accountId: "local:rig", sessionId: randomUUID(), cwd, additionalDirectories: [], permissionMode: "default", model: "claude-sonnet-4-5", effort: null, allowRules: [], engineSession: { mode: "new", engineSessionId: randomUUID() }, auth: { mode: "api_key", baseUrl: srv.base, credential: { kind: "api_key", key: KEY }, configDir: s.at("engine-config") }, ...spec });
  let ready = null, turns = 0;
  try {
    const say = (text) => session.send({ messageId: randomUUID(), blocks: [{ type: "text", text }] });
    await say(messages[0]);
    const limit = setTimeout(() => session.close(), limitMs);
    for await (const e of session.events) {
      events.push(e);
      if (e.kind === "engine.ready") ready = e.payload;
      if (e.kind === "permission.requested") { asks.push(e.payload); await onAsk?.(e.payload, session); await session.respondPermission(e.payload.requestId, { decision: "deny", scope: "once", message: "no" }); }
      if (e.kind === "turn.completed") {
        if (++turns >= messages.length) break;
        await between?.(turns, session);
        await say(messages[turns]);
      }
    }
    clearTimeout(limit);
  } finally {
    await session.close();
    srv.close();
  }
  return { ready, events, asks, bodies: srv.bodies, memory: session.memoryFiles?.() ?? [], notices: events.filter((e) => e.kind === "notification").map((e) => e.payload) };
}
