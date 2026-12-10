#!/usr/bin/env node
// Creates "previous version" session data for the packaged macOS QA run: starts an older backend bundle
// (built from an older commit, e.g. the 0.6.3 main) under Node with the given data dir, signs in against
// the mock gateway and has one quick-chat exchange, then stops it cleanly. The resulting studio.sqlite3
// is what the new app must open.
//
// Usage: node seed-old-session.mjs --backend <old build/backend.mjs> --data <dir> --gateway <http://127.0.0.1:port>
//        [--frontend <prebuilt dir>] [--version 0.6.3] [--out <seed.json>]
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { loopbackSiteOrigin } from "./guard.mjs";
import { studioApi } from "./studio-api.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const backend = path.resolve(opt("--backend", ""));
const dataDir = path.resolve(opt("--data", ""));
const gateway = loopbackSiteOrigin({ FLUXGATE_SITE_ORIGIN: opt("--gateway", "") });
const out = opt("--out", "");
const TITLE = "OLD-063 旧会话";
const TEXT = "OLD-063 这是上一版本里的一条消息";

fs.mkdirSync(path.join(dataDir, "workspace"), { recursive: true });
const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const token = crypto.randomBytes(32).toString("hex");
const child = spawn(process.execPath, [backend], {
  cwd: dataDir,
  env: {
    ...process.env,
    FLUXGATE_SITE_ORIGIN: gateway,
    PORT: String(port),
    FLUXGATE_STUDIO_DESKTOP: "1",
    FLUXGATE_STUDIO_DATA_DIR: dataDir,
    SQLITE_PATH: path.join(dataDir, "studio.sqlite3"),
    WORKSPACE_PATH: path.join(dataDir, "workspace"),
    FRONTEND_DIST: path.resolve(opt("--frontend", path.join(path.dirname(backend), "../../frontend/prebuilt"))),
    FLUXGATE_STUDIO_API_TOKEN: token,
    FLUXGATE_STUDIO_SECRET_KEY: crypto.randomBytes(32).toString("hex"),
    FLUXGATE_STUDIO_VERSION: opt("--version", "0.6.3"),
    FLUXGATE_STUDIO_PACKAGED: "1"
  },
  stdio: ["ignore", "pipe", "pipe"]
});
let log = "";
child.stdout.on("data", (d) => { log += d; });
child.stderr.on("data", (d) => { log += d; });
const base = `http://127.0.0.1:${port}`;
const api = studioApi(base, token);
let result;
try {
  await api.waitHealthy();
  const login = await api.login({ expectGateway: gateway });
  const chat = await api.quickChat(TITLE, TEXT);
  if (!chat.reply) throw new Error(`old backend chat got no reply: ${chat.error ?? chat.status}`);
  const sessions = await api.get("/quick/sessions");
  result = { ok: true, version: opt("--version", "0.6.3"), login, chat, sessionTitles: sessions.map((s) => s.title) };
} catch (err) {
  result = { ok: false, error: String(err?.message ?? err), backendLogTail: log.slice(-4000) };
}
child.kill("SIGTERM");
await new Promise((r) => { child.on("exit", r); setTimeout(r, 8000); });
result.files = fs.readdirSync(dataDir);
result.message = TEXT;
if (out) fs.writeFileSync(out, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
