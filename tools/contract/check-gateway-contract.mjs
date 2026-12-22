#!/usr/bin/env node
// Checks the app <-> gateway contract in contracts/gateway-api.json.
//
//   node tools/contract/check-gateway-contract.mjs
//       App side (runs in CI): the gateway paths and key error codes in the source are exactly those of
//       the contract, and no route of the retired gateway is left.
//
//   node tools/contract/check-gateway-contract.mjs --live http://127.0.0.1:18090 [--key-file <file>]
//       Also asks a running gateway, read only: answers without a key and with a made-up key, and, with
//       a test key, the shapes of the answers. The key is read from the file and never printed.
//       Loopback only.
//
// Exit code 1 on any mismatch.
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..", "..");
const opt = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
const contract = JSON.parse(fs.readFileSync(path.join(repo, "contracts/gateway-api.json"), "utf8"));
const keyErrors = Object.fromEntries(Object.entries(contract.keyErrors).filter(([k]) => !k.startsWith("$")));
const errors = [];

function sources(dir) {
  return fs.readdirSync(path.resolve(repo, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(?:[cm]?[jt]s)$/.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));
}
const where = (file, text, at) => `${path.relative(repo, file).split(path.sep).join("/")}:${text.slice(0, at).split("\n").length}`;
/** First place of each match of `pattern` (its first group) in the code of `files`; comments are skipped. */
function scan(files, pattern) {
  const found = new Map();
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|(?<![:"'`\w])\/\/.*$/gm, (c) => c.replace(/[^\n]/g, " "));
    for (const m of text.matchAll(pattern)) if (!found.has(m[1])) found.set(m[1], where(file, text, m.index));
  }
  return found;
}

const callers = (opt("--src") ? [opt("--src")] : ["apps/backend/src/integration", "apps/backend/src/workbench/keyproxy"]).flatMap(sources);
const used = scan(callers, /["'`](\/v1\/(?:models|usage|messages)(?:\/[a-z_]+)*|\/api\/v1\/settings\/public)(?=["'`?])/g);
const listed = new Set(contract.endpoints.map((e) => e.path));
for (const [p, at] of used) if (!listed.has(p)) errors.push(`the app calls ${p} (${at}) but contracts/gateway-api.json does not list it`);

const retired = scan((opt("--src") ? [opt("--src")] : ["apps/backend/src", "apps/desktop/src"]).flatMap(sources), /["'`](\/api\/v1\/desktop[^"'`]*|\/oauth\/desktop[^"'`]*|new_api_error)/g);
for (const [p, at] of retired) errors.push(`${p} (${at}) belongs to the retired gateway`);

if (!opt("--src")) {
  for (const p of listed) if (!used.has(p)) errors.push(`contracts/gateway-api.json lists ${p} but the app does not call it`);
  const client = fs.readFileSync(path.join(repo, "apps/backend/src/integration/gateway-client.ts"), "utf8");
  const table = client.match(/KEY_ENTRY_ERRORS[^{]*\{([^}]*)\}/)?.[1] ?? "";
  const handled = Object.fromEntries([...table.matchAll(/([A-Z_]+):\s*(\d+)/g)].map((m) => [m[1], Number(m[2])]));
  for (const code of new Set([...Object.keys(keyErrors), ...Object.keys(handled)]))
    if (keyErrors[code] !== handled[code]) errors.push(`key error ${code}: contract ${keyErrors[code] ?? "not listed"}, gateway-client.ts ${handled[code] ?? "not handled"}`);
}

let live = "";
if (opt("--live")) {
  const origin = new URL(opt("--live"));
  if (!["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname)) { console.error("--live is for a loopback test gateway only"); process.exit(2); }
  const get = async (p, key) => {
    const res = await fetch(new URL(p, origin), { headers: key ? { "x-api-key": key } : {}, redirect: "error", signal: AbortSignal.timeout(15_000) });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const expectFields = (p, value, fields) => { for (const f of fields ?? []) if (!value || !(f in value)) errors.push(`${p}: the answer has no "${f}"`); };
  const isRefusal = (r, code) => r.status === keyErrors[code] && r.body?.code === code && typeof r.body.message === "string" && !("type" in r.body) && !("error" in r.body);
  const pub = await get("/api/v1/settings/public");
  expectFields("/api/v1/settings/public", pub.body, ["code", "message", "data"]);
  expectFields("/api/v1/settings/public data", pub.body?.data, ["contact_info"]);
  for (const p of ["/v1/models", "/v1/usage"]) {
    if (!isRefusal(await get(p), "API_KEY_REQUIRED")) errors.push(`${p} without a key is not refused with API_KEY_REQUIRED`);
    if (!isRefusal(await get(p, "sk-contract-check-not-a-real-key"), "INVALID_API_KEY")) errors.push(`${p} with an unknown key is not refused with INVALID_API_KEY`);
  }
  if (opt("--key-file")) {
    const key = fs.readFileSync(opt("--key-file"), "utf8").trim();
    const models = await get("/v1/models", key);
    const usage = await get("/v1/usage?days=30", key);
    if (models.status !== 200 || !Array.isArray(models.body?.data)) errors.push(`/v1/models with the test key: HTTP ${models.status}`);
    else for (const m of models.body.data) expectFields("/v1/models item", m, contract.endpoints[0].item);
    if (usage.status !== 200) errors.push(`/v1/usage with the test key: HTTP ${usage.status}`);
    else expectFields("/v1/usage", usage.body, contract.endpoints[1].response);
  }
  live = `; asked ${origin.host}${opt("--key-file") ? " with a test key" : " without a valid key"}`;
}

for (const e of errors) console.error(`error: ${e}`);
console.log(`gateway contract: ${listed.size} endpoints, ${Object.keys(keyErrors).length} key errors${live}`);
if (errors.length) { console.error(`gateway contract: ${errors.length} error(s)`); process.exit(1); }
console.log("gateway contract: ok");
