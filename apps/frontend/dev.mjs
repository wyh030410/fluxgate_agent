// npm run dev — live preview of the interface in a browser: http://127.0.0.1:5173
// Starts its own backend with its own data (apps/frontend/.dev-data, not the installed app's data)
// and Vite, which refreshes the page whenever a file in src/ is saved. Ctrl+C stops both.
//
// FLUXGATE_SITE_ORIGIN picks the Fluxgate site for signing in; without it the preview is signed out
// and contacts nothing.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { createServer } from "vite";

const here = import.meta.dirname;
const bundle = path.resolve(here, "../backend/build/backend.mjs");
if (!fs.existsSync(bundle)) {
  console.error("请先在仓库根目录运行一次 npm run build（还没有构建后端）。");
  process.exit(1);
}

const freePort = () => new Promise((resolve, reject) => {
  const probe = net.createServer().once("error", reject);
  probe.listen(0, "127.0.0.1", () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
});

const data = path.join(here, ".dev-data");
const workspace = path.join(data, "workspace");
fs.mkdirSync(workspace, { recursive: true });
// Kept between runs so that what the preview stored stays readable.
const secretFile = path.join(data, "secret-key");
if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });

const port = await freePort();
const token = crypto.randomBytes(32).toString("hex");
const backend = spawn(process.execPath, [bundle], {
  cwd: data,
  stdio: "inherit",
  env: {
    ...process.env,
    FLUXGATE_SITE_ORIGIN: process.env.FLUXGATE_SITE_ORIGIN || "http://127.0.0.1:9",
    PORT: String(port),
    FLUXGATE_STUDIO_DESKTOP: "1",
    FLUXGATE_STUDIO_DATA_DIR: data,
    SQLITE_PATH: path.join(data, "studio.sqlite3"),
    WORKSPACE_PATH: workspace,
    FRONTEND_DIST: path.join(here, "prebuilt"),
    FLUXGATE_STUDIO_API_TOKEN: token,
    FLUXGATE_STUDIO_SECRET_KEY: fs.readFileSync(secretFile, "utf8").trim(),
  },
});
const stop = (code) => { backend.kill(); process.exit(code); };
backend.on("exit", (code) => { console.error(`后端已退出（${code}）`); process.exit(1); });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop(0));

const origin = "http://127.0.0.1:5173";
const target = `http://127.0.0.1:${port}`;
// The backend accepts calls only with its token and from its own page. Both are filled in for this
// page alone; a call from any other site keeps its Origin, or is dropped, and is refused.
const admit = (proxyReq, req) => {
  const site = req.headers["sec-fetch-site"];
  if ((req.headers.origin && req.headers.origin !== origin) || (site && site !== "same-origin" && site !== "none")) return;
  proxyReq.setHeader("x-studio-token", token);
  if (req.headers.origin) proxyReq.setHeader("origin", target);
};
try {
  const vite = await createServer({
    root: here,
    configFile: path.join(here, "vite.config.js"),
    server: {
      proxy: {
        "/api": {
          target,
          changeOrigin: true,
          ws: true,
          configure(proxy) {
            proxy.on("proxyReq", admit);
            proxy.on("proxyReqWs", admit);
          },
        },
      },
    },
  });
  await vite.listen();
  console.log(`\n界面预览：${origin}\n改 src/ 里的文件并保存，页面会自动更新。按 Ctrl+C 结束。\n`);
} catch (error) {
  console.error(error.message);
  stop(1);
}
