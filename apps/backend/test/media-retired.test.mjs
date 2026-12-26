// Image/video media creation is retired (src/services/media-retired.ts).
//  - unit: which endpoints are refused, how unfinished legacy media work is retired (SQLite),
//  - frontend: the prebuilt patches are in place and the boot shim sanitizes old hand-offs/routes,
//  - end to end: a synthetic data directory from an older version (media preferences, queued /
//    processing / failed image and video tasks, generated assets) is started with the new backend:
//    nothing is resumed or dispatched, assets stay readable and exportable, text features work.
// Only synthetic data in temp directories is used.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");
const repo = path.resolve("..", "..");
const generated = path.resolve("test/.generated/media-retired");
const prebuilt = path.join(repo, "apps/frontend/prebuilt");
const freePort = () => new Promise((resolve) => {
  const s = net.createServer();
  s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let mod;
test.before(async () => {
  fs.mkdirSync(generated, { recursive: true });
  const out = path.join(generated, "media-retired.mjs");
  await build({ entryPoints: ["src/services/media-retired.ts"], bundle: true, platform: "node", format: "esm", outfile: out, external: ["hono"], logLevel: "error" });
  mod = await import(pathToFileURL(out).href + `?t=${Date.now()}`);
});

test("creation endpoints are refused, reading/exporting/text endpoints are not", () => {
  const retired = [
    ["POST", "/api/v1/tasks"],
    ["POST", "/api/v1/tasks/12/recover"],
    ["POST", "/api/v1/quick/sessions/3/media"],
    ["POST", "/api/v1/quick/sessions/3/workflow-run"],
    ["POST", "/api/v1/quick/messages/9/workflow-rerun"],
    ["POST", "/api/v1/director/projects"],
    ["POST", "/api/v1/director/projects/"],
    ["POST", "/api/v1/dramas"], // QA 0.6.4 D-1: no new short-drama project
    ["POST", "/api/v1/dramas/"],
    ["POST", "/api/v1/director/shots/4/generate"],
    ["POST", "/api/v1/covers/episodes/2/generate"],
    ["POST", "/api/v1/characters/5/generate-image"],
    ["POST", "/api/v1/characters/batch-generate-images"],
    ["POST", "/api/v1/scenes/5/generate-image"],
    ["POST", "/api/v1/props/5/generate-image"],
    ["post", "/tasks"]
  ];
  for (const [m, p] of retired) assert.equal(mod.isRetiredMediaRoute(m, p), true, `${m} ${p} should be retired`);
  const open = [
    ["GET", "/api/v1/tasks"],
    ["GET", "/api/v1/tasks/12"],
    ["DELETE", "/api/v1/tasks/12"],
    ["GET", "/api/v1/quick/sessions/3"],
    ["POST", "/api/v1/quick/sessions"],
    ["POST", "/api/v1/quick/sessions/3/chat"],
    ["POST", "/api/v1/quick/sessions/3/export"],
    ["POST", "/api/v1/quick/messages/9/favorite"],
    ["DELETE", "/api/v1/quick/sessions/3"],
    ["GET", "/api/v1/director/projects"],
    ["GET", "/api/v1/director/projects/1"],
    ["GET", "/api/v1/dramas"],
    ["GET", "/api/v1/dramas/1"],
    ["PUT", "/api/v1/dramas/1"],
    ["DELETE", "/api/v1/dramas/1"],
    ["POST", "/api/v1/episodes"],
    ["POST", "/api/v1/director/projects/1/export"],
    ["POST", "/api/v1/director/projects/1/import-video"],
    ["DELETE", "/api/v1/director/projects/1"],
    ["POST", "/api/v1/characters/5/generate-prompt"],
    ["POST", "/api/v1/scenes/5/generate-prompt"],
    ["POST", "/api/v1/upload/image"],
    ["POST", "/api/v1/workbench/attachments"],
    ["GET", "/api/v1/my-assets"],
    ["POST", "/api/v1/episodes/1/merge"]
  ];
  for (const [m, p] of open) assert.equal(mod.isRetiredMediaRoute(m, p), false, `${m} ${p} should stay open`);
  assert.deepEqual([...mod.ENABLED_MODULES], ["chat", "drama"]);
  assert.equal(mod.isMediaSessionKind("image"), true);
  assert.equal(mod.isMediaSessionKind("outfit"), true);
  assert.equal(mod.isMediaSessionKind("chat"), false);
  assert.throws(() => mod.assertMediaCreationEnabled(), (e) => e.status === 410 && e.reason === "MEDIA_CREATION_DISABLED");
});

function legacySchema(db) {
  db.exec(`
    CREATE TABLE sys_task (id INTEGER PRIMARY KEY, type TEXT NOT NULL, status TEXT, task_id TEXT, result_url TEXT, local_path TEXT,
      error_code TEXT, error_msg TEXT, stage TEXT, created_at TEXT, updated_at TEXT);
    CREATE TABLE quick_messages (id INTEGER PRIMARY KEY, session_id INTEGER, role TEXT, kind TEXT NOT NULL DEFAULT 'text', content TEXT,
      status TEXT, task_id INTEGER, media_url TEXT, params TEXT, error TEXT, updated_at TEXT);
    CREATE TABLE director_takes (id INTEGER PRIMARY KEY, shot_id INTEGER, task_id INTEGER, status TEXT, video_url TEXT, error TEXT, updated_at TEXT);
    CREATE TABLE image_results (id INTEGER PRIMARY KEY, task_id INTEGER, status TEXT, image_url TEXT, error TEXT, updated_at TEXT);
  `);
  // No episode_covers table: an older/partial database must not break the step.
}

test("retireInterruptedMediaWork marks unfinished media work failed, keeps everything else", () => {
  const db = new Database(":memory:");
  legacySchema(db);
  const t = (id, type, status, extra = {}) => db.prepare(`INSERT INTO sys_task (id, type, status, task_id, result_url, local_path, error_code, error_msg) VALUES (?,?,?,?,?,?,?,?)`)
    .run(id, type, status, extra.taskId ?? null, extra.resultUrl ?? null, extra.localPath ?? null, extra.code ?? null, extra.msg ?? null);
  t(1, "image", "completed", { localPath: "static/images/a.png" });
  t(2, "image", "processing");
  t(3, "video", "processing", { taskId: "up-1" });
  t(4, "video", "failed", { code: "generation_failed", msg: "upstream said no" });
  t(5, "video", "pending");
  t(6, "video", null);
  t(7, "video", "completed", { localPath: "static/videos/b.mp4" });
  const m = db.prepare(`INSERT INTO quick_messages (id, kind, status, task_id, params, content) VALUES (?,?,?,?,?,?)`);
  m.run(1, "image", "processing", 2, null, null); // task interrupted -> retired
  m.run(2, "image", "processing", 1, null, null); // task finished locally -> left for the normal reconcile step
  m.run(3, "image", "processing", null, JSON.stringify({ workflow: "ecom", run_id: "r1", queued: true, prompt: "p" }), null);
  m.run(4, "image", "processing", null, JSON.stringify({ workflow: "outfit", anchor: "dependent", waiting_anchor: true }), null);
  m.run(5, "text", "streaming", null, null, "partial answer"); // text: not touched here
  m.run(6, "video", "done", 7, null, null);
  m.run(7, "video", "failed", 4, null, null);
  const d = db.prepare(`INSERT INTO director_takes (id, task_id, status) VALUES (?,?,?)`);
  d.run(1, 3, "processing");
  d.run(2, null, "pending");
  d.run(3, 7, "processing"); // finished locally -> left for resumeDirectorTakes
  d.run(4, 7, "completed");
  db.prepare(`INSERT INTO image_results (id, task_id, status) VALUES (1, 2, 'processing'), (2, 1, 'completed')`).run();
  const before = ["sys_task", "quick_messages", "director_takes", "image_results"].map((n) => db.prepare(`SELECT count(*) c FROM ${n}`).get().c);

  const r = mod.retireInterruptedMediaWork(db, "2026-12-09T00:00:00.000Z");
  assert.deepEqual(r, { sysTasks: 4, quickMessages: 3, directorTakes: 2, imageResults: 1, episodeCovers: 0 });
  const task = (id) => db.prepare("SELECT status, error_code, error_msg FROM sys_task WHERE id = ?").get(id);
  for (const id of [2, 3, 5, 6]) {
    assert.equal(task(id).status, "failed");
    assert.equal(task(id).error_code, "media_creation_disabled");
    assert.equal(task(id).error_msg, mod.MEDIA_RETIRED_MESSAGE);
  }
  assert.equal(task(1).status, "completed");
  assert.equal(task(7).status, "completed");
  assert.deepEqual(task(4), { status: "failed", error_code: "generation_failed", error_msg: "upstream said no" });
  const msg = (id) => db.prepare("SELECT status, error, params FROM quick_messages WHERE id = ?").get(id);
  assert.equal(msg(1).status, "failed");
  assert.equal(msg(2).status, "processing");
  assert.equal(msg(3).status, "failed");
  assert.deepEqual(JSON.parse(msg(3).params), { workflow: "ecom", run_id: "r1", prompt: "p" });
  assert.equal(msg(4).status, "failed");
  assert.deepEqual(JSON.parse(msg(4).params), { workflow: "outfit", anchor: "dependent" });
  assert.equal(msg(5).status, "streaming");
  assert.equal(msg(6).status, "done");
  assert.equal(msg(7).status, "failed");
  const take = (id) => db.prepare("SELECT status FROM director_takes WHERE id = ?").get(id).status;
  assert.deepEqual([take(1), take(2), take(3), take(4)], ["failed", "failed", "processing", "completed"]);
  assert.deepEqual(db.prepare("SELECT status FROM image_results ORDER BY id").all().map((x) => x.status), ["failed", "completed"]);

  const after = ["sys_task", "quick_messages", "director_takes", "image_results"].map((n) => db.prepare(`SELECT count(*) c FROM ${n}`).get().c);
  assert.deepEqual(after, before, "no rows are deleted");
  assert.deepEqual(mod.retireInterruptedMediaWork(db), { sysTasks: 0, quickMessages: 0, directorTakes: 0, imageResults: 0, episodeCovers: 0 }, "idempotent");
  db.close();
});

test("prebuilt frontend carries the media-retirement patches", () => {
  const r = spawnSync(process.execPath, [path.join(repo, "tools/media-retire/patch-frontend.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const composer = fs.readFileSync(path.join(prebuilt, "_nuxt/uwUvPdsC.js"), "utf8");
  assert.ok(!composer.includes("l=d(y.initialMode)"), "composer no longer starts in the session's media mode");
  assert.ok(!composer.includes("l.value=t.mode"), "prefill no longer switches to a media mode");
  const entry = fs.readFileSync(path.join(prebuilt, "_nuxt/qfC2JFMx.js"), "utf8");
  assert.ok(entry.includes('BK=["chat","drama"],LS=["chat","drama"]'));
  const css = fs.readFileSync(path.join(prebuilt, "media-retired.css"), "utf8");
  for (const id of ["qc-menu-image", "qc-menu-video", "new-menu-image", "new-menu-video", "new-menu-director", "dir-gen-btn", "ecom-generate", "outfit-generate", "quick-media-retry"])
    assert.ok(css.includes(`[data-testid="${id}"]`), `${id} hidden`);
});

// Every handler wired to a vnode (on* props, context-menu `action`) in a prebuilt chunk.
function vnodeHandlers(file) {
  const acorn = createRequire(path.join(repo, "package.json"))("acorn");
  const walk = createRequire(path.join(repo, "package.json"))("acorn-walk");
  const src = fs.readFileSync(path.join(prebuilt, "_nuxt", file), "utf8");
  const out = [];
  walk.full(acorn.parse(src, { ecmaVersion: "latest", sourceType: "module" }), (n) => {
    if (n.type !== "ObjectExpression") return;
    for (const p of n.properties) {
      const k = p.key && (p.key.name ?? p.key.value);
      if (typeof k === "string" && (/^on[A-Z]/.test(k) || k === "action")) out.push(`${k}=${src.slice(p.value.start, p.value.end)}`);
    }
  });
  return { src, handlers: out };
}

test("QA 0.6.4 D-1: 历史作品 offers no new director / drama / media project", () => {
  const edits = JSON.parse(fs.readFileSync(path.join(repo, "tools/media-retire/qa064-edits.json"), "utf8")).filter((e) => e[1].startsWith("D-1 "));
  assert.ok(edits.length >= 9, "D-1 edits listed");
  for (const [file, what, from, to] of edits) {
    const src = fs.readFileSync(path.join(prebuilt, "_nuxt", file), "utf8");
    assert.ok(src.includes(to) && (to.includes(from) || !src.includes(from)), `${file}: ${what}`);
  }
  // The filter-bar "+" on the media / project tabs is hidden by the shim stylesheet.
  assert.ok(fs.readFileSync(path.join(prebuilt, "media-retired.css"), "utf8").includes("[data-media-retired]"));
});

test("drama, episode/storyboard and director pages render no control that starts image/video generation", () => {
  // [chunk, handler patterns that reach a retired endpoint (names are those of this prebuilt build)]
  const RETIRED = [
    // drama page: material card emit("generate"), material editor M(...), asset library generate-all / retry (mt)
    ["hDxUAiPi.js", [/^onClick=.*\br\("generate"\)/, /^onClick=.*=>M\(z\.value\)/, /^onClick=(mt|.*\bmt\(\).*)$/]],
    // episode page: batch images, per-asset generate, asset drawer gen-image, task-panel recover,
    // video generate / batch / restore-failed / restore-download / new generation
    ["BdLsdeTf.js", [/^onClick=(jl|Gl|Wl|ol|nl)$/, /^onClick=.*\b(Si|Ci|xi|io|Io)\(/, /^onClick=.*\bh\("(gen-image|recover)"/]],
    // cover studio generate (st)
    ["BRiHQy4n.js", [/^onClick=st$/]],
    // director: shot menu generate / continue (the shot footer's generate button is not rendered, see below)
    ["DwWDcsoF.js", [/^action=.*\bi\("(generate|continue)"/]]
  ];
  for (const [file, patterns] of RETIRED) {
    const { handlers } = vnodeHandlers(file);
    assert.ok(handlers.length > 50, `${file}: handlers found`);
    const live = handlers.filter((h) => patterns.some((re) => re.test(h)));
    assert.deepEqual(live, [], `${file}: no control is wired to a retired generation call`);
  }
  const drama = fs.readFileSync(path.join(prebuilt, "_nuxt/hDxUAiPi.js"), "utf8");
  assert.ok(!drama.includes('t(h)("productionStage.directorBtn")'), "drama production stage: no new-director-project button");
  const director = fs.readFileSync(path.join(prebuilt, "_nuxt/DwWDcsoF.js"), "utf8");
  assert.ok(!director.includes('{key:"generate"') && !director.includes('{key:"continue"'), "shot menu has no generate / continue items");
  assert.ok(!/return\[\{key:"[^"]+",separator:!0/.test(director), "shot menu does not start with a separator");
  assert.ok(!/separator:!0\},\{key:"[^"]+",separator:!0/.test(director), "shot menu has no adjacent separators");
  assert.ok(director.includes('return(p,x)=>!0?se("",!0):(N(),R("div",d$,'), "director shot footer (generate count / generate) is not rendered");
  // Kept: text storyboard / prompts, uploads, diagnostics, merges, exports, cover compose.
  const episode = fs.readFileSync(path.join(prebuilt, "_nuxt/BdLsdeTf.js"), "utf8");
  for (const key of ["storyboardStage.regen", "episode.sb.batchPrompts", "episode.asset.uploadImage", "episode.recovery.diagnostics", "episode.asset.genPrompt"])
    assert.ok(episode.includes(`"${key}"`), `episode page keeps ${key}`);
  for (const key of ["director.export.title", "director.shot.selectTake", "director.ctx.download"])
    assert.ok(director.includes(`"${key}"`), `director page keeps ${key}`);
  const covers = fs.readFileSync(path.join(prebuilt, "_nuxt/BRiHQy4n.js"), "utf8");
  assert.ok(covers.includes('"cover.studio.saveCompose"') && covers.includes('"cover.studio.setAsCover"'), "cover studio keeps compose / set as cover");
  const entry = fs.readFileSync(path.join(prebuilt, "_nuxt/qfC2JFMx.js"), "utf8");
  assert.ok(!entry.includes("点击下方按钮为当前分镜生成视频") && !entry.includes("选择模板并生成"), "empty states no longer point at removed buttons");
});

function runShim({ pathname = "/", session = {} } = {}) {
  const store = new Map(Object.entries(session));
  const sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
  const replaced = [];
  const window = {
    sessionStorage,
    location: { pathname },
    history: { state: null, replaceState: (_s, _t, url) => replaced.push(url) },
    requestAnimationFrame: () => 0
  };
  const document = { readyState: "loading", addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ window, document, setTimeout: () => 0, MutationObserver: function () { this.observe = () => {}; } });
  vm.runInContext(fs.readFileSync(path.join(prebuilt, "media-retired.js"), "utf8"), ctx);
  return { store, replaced, api: window.__fluxgateMediaRetired };
}

test("boot shim drops stored image/video hand-offs and redirects media-only routes", () => {
  const media = runShim({
    pathname: "/dev/media-chat",
    session: {
      "quick:pending": JSON.stringify({ mode: "video", text: "a cat", duration: 5 }),
      "quick:prefill": JSON.stringify({ mode: "image", text: "a cat", referenceImages: ["/static/uploads/x.png"] })
    }
  });
  assert.equal(media.store.has("quick:pending"), false, "a queued video request is never auto-sent");
  assert.deepEqual(JSON.parse(media.store.get("quick:prefill")), { mode: "text", text: "a cat", referenceImages: ["/static/uploads/x.png"] });
  assert.deepEqual(media.replaced, ["/"]);

  const text = runShim({
    pathname: "/quick/4",
    session: { "quick:pending": JSON.stringify({ mode: "text", text: "hello" }), "quick:prefill": "not json" }
  });
  assert.equal(JSON.parse(text.store.get("quick:pending")).text, "hello", "text hand-off still auto-sends");
  assert.equal(text.store.has("quick:prefill"), false);
  assert.deepEqual(text.replaced, []);
  for (const p of ["/", "/quick/1", "/director/2", "/drama/3", "/workbench/abc", "/settings"]) assert.equal(text.api.isRetiredPath(p), false, p);
  assert.equal(text.api.isRetiredPath("/dev/media-chat?x=1"), true);
});

// ---------------------------------------------------------------- end to end (synthetic upgrade)

async function buildBackend(outfile) {
  await build({
    absWorkingDir: path.resolve("."),
    entryPoints: ["src/index.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    outfile,
    external: ["better-sqlite3", "sharp", "@img/*", "electron"],
    banner: { js: [
      "import { createRequire as __hbCreateRequire } from 'module'",
      "import __hbPath from 'path'",
      "import { fileURLToPath as __hbFileURLToPath } from 'url'",
      "const require = __hbCreateRequire(import.meta.url)",
      "var __filename = __hbFileURLToPath(import.meta.url)",
      "var __dirname = __hbPath.dirname(__filename)"
    ].join("\n") },
    logLevel: "error",
    legalComments: "none"
  });
}

function startBackend(bundle, env) {
  const child = spawn(process.execPath, [bundle], { cwd: env.FLUXGATE_STUDIO_DATA_DIR, env, stdio: ["ignore", "pipe", "pipe"] });
  child.log = "";
  child.stdout.on("data", (d) => { child.log += d; });
  child.stderr.on("data", (d) => { child.log += d; });
  child.exited = new Promise((r) => child.on("exit", r));
  return child;
}

async function waitHealthy(base, child) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`backend exited early:\n${child.log}`);
    try { if ((await fetch(`${base}/api/v1/health`)).ok) return; } catch {}
    await sleep(250);
  }
  throw new Error(`backend not healthy:\n${child.log}`);
}

async function stop(child) {
  if (!child || child.exitCode !== null) return;
  child.kill();
  await Promise.race([child.exited, sleep(5000)]);
}

const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a5a50000000049454e44ae426082", "hex");

function seedLegacyData(sqlitePath, dataDir, providerBase) {
  fs.mkdirSync(path.join(dataDir, "static/images"), { recursive: true });
  fs.mkdirSync(path.join(dataDir, "static/videos"), { recursive: true });
  fs.writeFileSync(path.join(dataDir, "static/images/legacy.png"), PNG);
  fs.writeFileSync(path.join(dataDir, "static/videos/legacy.mp4"), Buffer.from("not really a video, but bytes to export"));
  const db = new Database(sqlitePath);
  const ts = "2026-06-01T08:00:00.000Z";
  const setting = db.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  // Old preferences: media modules visible, server defaults pointing at media.
  setting.run("module_visibility", JSON.stringify(["image", "video", "director", "ecom", "outfit", "chat"]), ts);
  setting.run("module_defaults_server", JSON.stringify(["image", "video", "director"]), ts);
  // BYO media providers pointing at a local trap: any resume/poll/dispatch would hit it.
  const cfg = db.prepare(`INSERT INTO ai_service_configs (id, service_type, provider, name, base_url, api_key, model, is_active, is_default, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'sk-synthetic', ?, 1, 1, ?, ?)`);
  cfg.run(901, "image", "openai", "legacy image", providerBase, "gpt-image-1", ts, ts);
  cfg.run(902, "video", "volcengine", "legacy video", providerBase, "seedance", ts, ts);
  const task = db.prepare(`INSERT INTO sys_task (id, type, status, stage, provider, config_id, config_base_url, prompt, model, task_id, result_url, local_path, error_code, error_msg, params, created_at, updated_at, completed_at)
    VALUES (@id, @type, @status, @stage, @provider, @config, @base, 'synthetic prompt', 'm', @taskId, @resultUrl, @localPath, @code, @msg, '{}', '${ts}', '${ts}', @completedAt)`);
  const T = (o) => task.run({ stage: null, provider: null, config: null, base: null, taskId: null, resultUrl: null, localPath: null, code: null, msg: null, completedAt: null, ...o });
  T({ id: 1, type: "image", status: "completed", stage: "completed", localPath: "static/images/legacy.png", completedAt: ts });
  T({ id: 2, type: "video", status: "completed", stage: "completed", localPath: "static/videos/legacy.mp4", completedAt: ts });
  T({ id: 3, type: "image", status: "processing", stage: "submitting", provider: "openai", config: 901, base: providerBase });
  T({ id: 4, type: "video", status: "processing", stage: "polling", provider: "volcengine", config: 902, base: providerBase, taskId: "upstream-123" });
  T({ id: 5, type: "video", status: "processing", stage: "downloading", provider: "volcengine", config: 902, base: providerBase, taskId: "upstream-456", resultUrl: `${providerBase}/result.mp4` });
  T({ id: 6, type: "image", status: "failed", code: "generation_failed", msg: "synthetic upstream failure" });
  T({ id: 7, type: "video", status: "pending", provider: "volcengine", config: 902, base: providerBase });

  const session = db.prepare("INSERT INTO quick_sessions (id, title, kind, created_at, updated_at) VALUES (?, ?, ?, ?, ?)");
  session.run(11, "legacy image chat", "image", ts, ts);
  session.run(12, "legacy video chat", "video", ts, ts);
  session.run(13, "legacy ecom set", "ecom", ts, ts);
  session.run(14, "legacy text chat", "chat", ts, ts);
  const msg = db.prepare(`INSERT INTO quick_messages (id, session_id, role, kind, content, status, task_id, media_url, params, error, created_at, updated_at)
    VALUES (@id, @s, @role, @kind, @content, @status, @task, @media, @params, @error, '${ts}', '${ts}')`);
  const M = (o) => msg.run({ role: "assistant", kind: "image", content: null, task: null, media: null, params: null, error: null, ...o });
  M({ id: 101, s: 11, role: "user", kind: "text", content: "draw a lighthouse", status: "done" });
  M({ id: 102, s: 11, status: "done", task: 1, media: "static/images/legacy.png" });
  M({ id: 103, s: 11, status: "processing", task: 3 });
  M({ id: 104, s: 11, status: "failed", error: "old failure" });
  M({ id: 105, s: 12, kind: "video", status: "done", task: 2, media: "static/videos/legacy.mp4" });
  M({ id: 106, s: 12, kind: "video", status: "processing", task: 4 });
  M({ id: 107, s: 13, status: "processing", params: JSON.stringify({ workflow: "ecom", run_id: "run-1", queued: true, prompt: "white background shot", ratio: "1:1" }) });
  M({ id: 108, s: 13, status: "processing", params: JSON.stringify({ workflow: "ecom", run_id: "run-1", anchor: "dependent", waiting_anchor: true, prompt: "detail shot" }) });
  M({ id: 109, s: 14, role: "user", kind: "text", content: "hello", status: "done" });
  M({ id: 110, s: 14, kind: "text", content: "partial text answer", status: "streaming" });

  db.prepare("INSERT INTO director_projects (id, title, created_at, updated_at) VALUES (21, 'legacy director', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO director_scenes (id, project_id, title, created_at, updated_at) VALUES (22, 21, 'scene', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO director_shots (id, project_id, scene_id, created_at, updated_at) VALUES (23, 21, 22, ?, ?)").run(ts, ts);
  const take = db.prepare("INSERT INTO director_takes (id, shot_id, task_id, status, video_url, created_at, updated_at) VALUES (?, 23, ?, ?, ?, ?, ?)");
  take.run(31, 2, "completed", "static/videos/legacy.mp4", ts, ts);
  take.run(32, 5, "processing", null, ts, ts);
  take.run(33, null, "pending", null, ts, ts);

  db.prepare("INSERT INTO dramas (id, title, status, created_at, updated_at) VALUES (41, 'legacy drama', 'draft', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO episodes (id, drama_id, episode_number, title, created_at, updated_at) VALUES (42, 41, 1, 'ep1', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO episode_covers (id, drama_id, episode_id, task_id, status, created_at, updated_at) VALUES (43, 41, 42, 7, 'pending', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO image_projects (id, title, created_at, updated_at) VALUES (51, 'legacy images', ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO image_items (id, project_id, created_at, updated_at) VALUES (52, 51, ?, ?)").run(ts, ts);
  db.prepare("INSERT INTO image_results (id, item_id, project_id, task_id, status, image_url, created_at, updated_at) VALUES (53, 52, 51, 3, 'processing', NULL, ?, ?), (54, 52, 51, 1, 'completed', 'static/images/legacy.png', ?, ?)").run(ts, ts, ts, ts);
  db.close();
}

const TABLES = ["sys_task", "quick_sessions", "quick_messages", "director_projects", "director_takes", "episode_covers", "image_results", "dramas", "episodes", "ai_service_configs"];
const counts = (db) => Object.fromEntries(TABLES.map((t) => [t, db.prepare(`SELECT count(*) c FROM ${t}`).get().c]));

test("upgrade from a synthetic legacy data directory: nothing resumes, assets stay, text works", { timeout: 300_000 }, async () => {
  const bundle = path.join(generated, "backend.mjs");
  await buildBackend(bundle);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-media-retired-"));
  const workspace = path.join(dataDir, "workspace");
  const exportDir = path.join(dataDir, "export");
  fs.mkdirSync(workspace, { recursive: true });
  fs.mkdirSync(exportDir, { recursive: true });
  const sqlitePath = path.join(dataDir, "studio.sqlite3");
  // Provider trap: records every request a resumed/dispatched media task would send.
  const providerHits = [];
  const provider = http.createServer((req, res) => { providerHits.push(`${req.method} ${req.url}`); res.writeHead(500); res.end("{}"); });
  await new Promise((r) => provider.listen(0, "127.0.0.1", r));
  const providerBase = `http://127.0.0.1:${provider.address().port}`;
  const deadGateway = `http://127.0.0.1:${await freePort()}`;
  const port = await freePort();
  const token = crypto.randomBytes(24).toString("hex");
  const env = {
    ...process.env,
    PORT: String(port),
    FLUXGATE_STUDIO_DESKTOP: "1",
    FLUXGATE_STUDIO_DATA_DIR: dataDir,
    SQLITE_PATH: sqlitePath,
    WORKSPACE_PATH: workspace,
    FRONTEND_DIST: prebuilt,
    FLUXGATE_STUDIO_API_TOKEN: token,
    FLUXGATE_STUDIO_SECRET_KEY: crypto.randomBytes(32).toString("hex"),
    FLUXGATE_STUDIO_VERSION: "0.6.3",
    FLUXGATE_SITE_ORIGIN: deadGateway
  };
  delete env.FLUXGATE_STUDIO_PACKAGED;
  const base = `http://127.0.0.1:${port}`;
  const auth = { "X-Studio-Token": token, Origin: base };
  const api = (p, init = {}) => fetch(`${base}/api/v1${p}`, { ...init, headers: { ...auth, ...(init.body && typeof init.body === "string" ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) } });
  let child;
  try {
    // 1. First boot creates the schema (like an installed older version would have), then stop.
    child = startBackend(bundle, env);
    await waitHealthy(base, child);
    await stop(child);
    // 2. Turn it into an "older version" data directory.
    seedLegacyData(sqlitePath, dataDir, providerBase);
    const ro0 = new Database(sqlitePath, { readonly: true });
    const before = counts(ro0);
    ro0.close();

    // 3. Boot the new version on it. Startup steps finish before the server listens.
    child = startBackend(bundle, env);
    await waitHealthy(base, child);
    await sleep(3000); // give any (wrongly) resumed background work time to show up

    const db = new Database(sqlitePath, { readonly: true });
    try {
      assert.deepEqual(counts(db), before, "no rows deleted or added by the upgrade");
      const task = (id) => db.prepare("SELECT status, error_code, local_path FROM sys_task WHERE id = ?").get(id);
      for (const id of [3, 4, 5, 7]) assert.deepEqual([task(id).status, task(id).error_code], ["failed", "media_creation_disabled"], `sys_task ${id} retired`);
      assert.equal(task(1).status, "completed");
      assert.equal(task(2).status, "completed");
      assert.deepEqual([task(6).status, task(6).error_code], ["failed", "generation_failed"]);
      const msg = (id) => db.prepare("SELECT status, params, media_url FROM quick_messages WHERE id = ?").get(id);
      assert.equal(msg(102).status, "done");
      assert.equal(msg(102).media_url, "static/images/legacy.png");
      assert.equal(msg(103).status, "failed");
      assert.equal(msg(105).status, "done");
      assert.equal(msg(106).status, "failed");
      assert.equal(msg(107).status, "failed");
      assert.equal(msg(108).status, "failed");
      assert.equal(JSON.parse(msg(107).params).queued, undefined, "no workflow job left queued");
      assert.equal(JSON.parse(msg(108).params).waiting_anchor, undefined);
      assert.equal(msg(110).status, "failed", "interrupted text stream is still settled by the text resume step");
      const take = (id) => db.prepare("SELECT status FROM director_takes WHERE id = ?").get(id).status;
      assert.deepEqual([take(31), take(32), take(33)], ["completed", "failed", "failed"]);
      assert.equal(db.prepare("SELECT status FROM episode_covers WHERE id = 43").get().status, "failed");
      assert.deepEqual(db.prepare("SELECT status FROM image_results ORDER BY id").all().map((r) => r.status), ["failed", "completed"]);
    } finally {
      db.close();
    }
    assert.deepEqual(providerHits, [], "no request reached an image/video provider");
    assert.match(child.log, /\[media\] retired unfinished media work/);

    // Old media preferences fall back to what still exists.
    const vis = (await (await api("/settings/module-visibility")).json()).data;
    assert.deepEqual(vis.all, ["chat", "drama"]);
    assert.ok(vis.visible.length > 0 && vis.visible.every((m) => ["chat", "drama"].includes(m)), JSON.stringify(vis));
    assert.ok(vis.defaults.every((m) => ["chat", "drama"].includes(m)), JSON.stringify(vis));
    const put = (await (await api("/settings/module-visibility", { method: "PUT", body: JSON.stringify({ visible: ["chat", "image", "director"] }) })).json()).data;
    assert.deepEqual(put.visible, ["chat"]);

    // Every creation path answers 410 and creates nothing.
    const retiredCalls = [
      ["/tasks", { type: "image", prompt: "x", storyboard_id: 1 }],
      ["/tasks/4/recover", {}],
      ["/quick/sessions/11/media", { mode: "image", text: "again" }],
      ["/quick/sessions/13/workflow-run", { jobs: [] }],
      ["/quick/messages/107/workflow-rerun", {}],
      ["/director/projects", { title: "new canvas" }],
      ["/director/shots/23/generate", {}],
      ["/covers/episodes/42/generate", {}],
      ["/characters/1/generate-image", {}],
      ["/characters/batch-generate-images", {}],
      ["/scenes/1/generate-image", {}],
      ["/props/1/generate-image", {}],
      ["/quick/sessions", { title: "img", kind: "image" }],
      ["/quick/sessions", { title: "vid", kind: "video" }],
      ["/quick/sessions", { title: "set", kind: "ecom" }],
      ["/quick/sessions", { title: "fit", kind: "outfit" }]
    ];
    for (const [p, body] of retiredCalls) {
      const r = await api(p, { method: "POST", body: JSON.stringify(body) });
      const j = await r.json();
      assert.equal(r.status, 410, `${p} -> ${r.status} ${JSON.stringify(j)}`);
      assert.equal(j.reason, "MEDIA_CREATION_DISABLED");
    }
    const db2 = new Database(sqlitePath, { readonly: true });
    assert.deepEqual(counts(db2), before, "refused requests created no rows");
    db2.close();

    // Existing assets: listed, opened, exported.
    const s11 = (await (await api("/quick/sessions/11")).json()).data;
    assert.equal(s11.kind, "image");
    assert.ok(s11.messages.some((m) => m.id === 102 && m.media_url === "static/images/legacy.png"));
    const img = await fetch(`${base}/static/images/legacy.png`);
    assert.equal(img.status, 200);
    assert.deepEqual(Buffer.from(await img.arrayBuffer()), PNG);
    assert.equal((await fetch(`${base}/static/videos/legacy.mp4`)).status, 200);
    const exp = await (await api("/quick/sessions/12/export", { method: "POST", body: JSON.stringify({ message_ids: [105], target_dir: exportDir }) })).json();
    assert.equal(exp.data.exported.length, 1, JSON.stringify(exp));
    assert.ok(fs.existsSync(exp.data.exported[0].file));
    const sessions = (await (await api("/quick/sessions")).json()).data;
    for (const id of [11, 12, 13]) assert.ok(sessions.some((s) => s.id === id), `session ${id} still listed`);
    assert.equal(sessions.some((s) => s.id === 14), false, "a text chat is not shown any more");
    assert.equal((await api("/quick/sessions/14")).status, 200, "but it is not deleted");
    const project = await api("/director/projects/21");
    assert.equal(project.status, 200);
    assert.match(await project.text(), /legacy\.mp4/);
    assert.equal((await api("/tasks")).status, 200);

    // Past dramas, login state, workbench, attachments.
    assert.equal((await api("/dramas")).status, 200);
    assert.equal((await api("/integration/status")).status, 200);
    const form = new FormData();
    form.append("file", new Blob([PNG], { type: "image/png" }), "attachment.png");
    const up = await api("/upload/image", { method: "POST", body: form });
    assert.equal(up.status, 200, await up.clone().text());
    const wbForm = new FormData();
    wbForm.append("file", new Blob([PNG], { type: "image/png" }), "attachment.png");
    const wb = await api("/workbench/attachments", { method: "POST", body: wbForm });
    assert.equal(wb.status, 201, await wb.clone().text());

    // The served frontend loads the shim and is revalidated instead of heuristically cached.
    const index = await fetch(`${base}/`);
    assert.match(await index.text(), /src="\/media-retired\.js"/);
    const shim = await fetch(`${base}/media-retired.js`);
    assert.equal(shim.status, 200);
    assert.equal(shim.headers.get("cache-control"), "no-cache");
    const chunk = await fetch(`${base}/_nuxt/uwUvPdsC.js`);
    assert.equal(chunk.headers.get("cache-control"), "no-cache");

    // Still nothing dispatched after all of that.
    await sleep(1000);
    assert.deepEqual(providerHits, []);
  } finally {
    await stop(child);
    await new Promise((r) => provider.close(r));
    fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
});
