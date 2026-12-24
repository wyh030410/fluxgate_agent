#!/usr/bin/env node
// Test MCP server over stdio (rpc.mjs). MOCK_MCP_LOG: one line per start and call, without values.
import fs from "node:fs";
import readline from "node:readline";
import { answer } from "./rpc.mjs";
const log = (line) => process.env.MOCK_MCP_LOG && fs.appendFileSync(process.env.MOCK_MCP_LOG, `${process.pid} ${line}\n`);
const write = (m) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`);
const waiting = new Map();
let n = 0, caps = null;
const request = (method, params) => new Promise((resolve) => { const id = `s${++n}`; waiting.set(id, resolve); write({ id, method, params }); });
log("start");
const lines = readline.createInterface({ input: process.stdin });
lines.on("line", async (line) => {
  let m;
  try { m = JSON.parse(line); } catch { return; }
  if (!m.method) { waiting.get(m.id)?.(m); waiting.delete(m.id); return; }
  if (m.method === "initialize") caps = m.params?.capabilities ?? null;
  if (m.id === undefined) return;
  log(m.method === "tools/call" ? `call ${m.params.name}` : m.method);
  write({ id: m.id, ...(await answer(m, { name: "mock-stdio", request, capabilities: () => caps })) });
});
lines.on("close", () => process.exit(0));
