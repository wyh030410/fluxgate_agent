#!/usr/bin/env node
// Checks the agent <-> gateway contract in contracts/desktop-api.json.
//
//   node tools/contract/check-desktop-contract.mjs
//       Agent side (runs in CI): every gateway path and reason code the agent source uses is
//       listed in the manifest, and every manifest endpoint is still used by the agent.
//
//   node tools/contract/check-desktop-contract.mjs --server <fluxgate-server dir> [--ref origin/main]
//       Also diffs the manifest against the server's router/desktop-router.go and its desktop
//       reason codes. Reads the server with `git show <ref>:<path>` (no checkout, read-only).
//       FLUXGATE_SERVER_DIR / FLUXGATE_SERVER_REF work too.
//
// Exit code 1 on any mismatch; warnings (e.g. a pending endpoint the server now routes) exit 0.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..", "..");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const serverDir = opt("--server") || process.env.FLUXGATE_SERVER_DIR;
const serverRef = opt("--ref") || process.env.FLUXGATE_SERVER_REF || "origin/main";
const manifestPath = opt("--manifest") || path.join(repo, "contracts/desktop-api.json");
const sourceRoots = (opt("--src") ? [opt("--src")] : ["apps/backend/src", "apps/desktop/src"]).map((p) => path.resolve(repo, p));

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const errors = [];
const warnings = [];
const key = (method, p) => `${method} ${p}`;

// ---------- agent side ----------
const GATEWAY_PATH = /\/(?:api\/v1\/desktop(?:\/[A-Za-z0-9_-]+)*|api\/v1\/settings\/public|oauth\/desktop\/authorize)/g;
const REASON = /["'`]((?:DESKTOP|WORKBENCH)_[A-Z_]+)["'`]/g;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(?:[cm]?[jt]s)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const usedPaths = new Map(); // path -> first "file:line"
const usedReasons = new Map();
for (const root of sourceRoots) {
  for (const file of walk(root)) {
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      const where = `${path.relative(repo, file)}:${i + 1}`;
      for (const m of line.matchAll(GATEWAY_PATH)) if (!usedPaths.has(m[0])) usedPaths.set(m[0], where);
      for (const m of line.matchAll(REASON)) if (!usedReasons.has(m[1])) usedReasons.set(m[1], where);
    });
  }
}

const manifestPaths = new Set(manifest.endpoints.map((e) => e.path));
for (const [p, where] of usedPaths) {
  // "/api/v1/desktop" on its own is a base-URL prefix, not an endpoint.
  if (p === "/api/v1/desktop") continue;
  if (!manifestPaths.has(p)) errors.push(`agent calls ${p} (${where}) but contracts/desktop-api.json does not list it`);
}
for (const e of manifest.endpoints) {
  if (!usedPaths.has(e.path)) errors.push(`manifest lists ${e.method} ${e.path} but the agent source no longer references it (remove it or fix the scan)`);
}
const manifestReasons = Object.fromEntries(Object.entries(manifest.reasons).filter(([k]) => !k.startsWith("$")));
for (const [r, where] of usedReasons) {
  if (!(r in manifestReasons)) errors.push(`agent handles reason ${r} (${where}) but the manifest does not list it`);
}
for (const r of Object.keys(manifestReasons)) {
  if (!usedReasons.has(r)) warnings.push(`manifest lists reason ${r} but the agent source does not reference it`);
}

// ---------- server side (optional) ----------
let serverSummary = "";
if (serverDir) {
  const show = (file) => {
    try {
      return execFileSync("git", ["-C", serverDir, "show", `${serverRef}:${file}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch {
      return null;
    }
  };
  const routerSrc = show("src/new-api/router/desktop-router.go");
  if (!routerSrc) {
    errors.push(`cannot read src/new-api/router/desktop-router.go at ${serverRef} in ${serverDir}`);
  } else {
    // Group prefixes as registered in desktop-router.go: router (root), apiRouter (/api),
    // desktop / session (/api/v1/desktop).
    const prefixes = { router: "", apiRouter: "/api", desktop: "/api/v1/desktop", session: "/api/v1/desktop" };
    const serverRoutes = new Set();
    for (const m of routerSrc.matchAll(/\b(router|apiRouter|desktop|session)\.(GET|POST|PUT|PATCH|DELETE)\("([^"]*)"/g)) {
      serverRoutes.add(key(m[2], `${prefixes[m[1]]}${m[3]}`.replace(/\/$/, "")));
    }
    const serverOnly = new Set(Object.keys(manifest.serverOnlyRoutes || {}).filter((k) => !k.startsWith("$")));
    const covered = new Set();
    for (const e of manifest.endpoints) {
      const methods = e.method.split("|");
      const routed = methods.filter((m) => serverRoutes.has(key(m, e.path)));
      methods.forEach((m) => covered.add(key(m, e.path)));
      if (e.server === "implemented" && routed.length !== methods.length) {
        errors.push(`manifest marks ${e.method} ${e.path} implemented but ${serverRef} does not route ${methods.filter((m) => !routed.includes(m)).join("|")}`);
      }
      if (e.server === "pending" && routed.length) {
        warnings.push(`${e.method} ${e.path} is pending in the manifest but ${serverRef} routes ${routed.join("|")}: flip it to implemented`);
      }
    }
    for (const r of serverRoutes) {
      if (!covered.has(r) && !serverOnly.has(r)) errors.push(`${serverRef} routes ${r} but the manifest does not list it (add it, or to serverOnlyRoutes)`);
    }

    const reasonSources = ["service/desktop_auth.go", "controller/desktop.go", "middleware/desktop_auth.go", "model/desktop_auth.go"]
      .map((f) => show(`src/new-api/${f}`) || "")
      .join("\n");
    const serverReasons = new Set([...reasonSources.matchAll(/Reason:\s*"([A-Z_]+)"|"((?:DESKTOP|WORKBENCH)_[A-Z_]+)"/g)].map((m) => m[1] || m[2]));
    for (const [r, origin] of Object.entries(manifestReasons)) {
      if (origin === "server" && !serverReasons.has(r)) errors.push(`manifest says the server emits ${r} but ${serverRef} desktop sources do not`);
      if (origin === "agent-only" && serverReasons.has(r)) warnings.push(`${r} is agent-only in the manifest but ${serverRef} now emits it: mark it server`);
    }
    const pending = manifest.endpoints.filter((e) => e.server === "pending").map((e) => `${e.method} ${e.path}`);
    serverSummary = `server ${serverRef}: ${serverRoutes.size} routes; agent endpoints pending on server: ${pending.length ? pending.join(", ") : "none"}`;
  }
}

for (const w of warnings) console.warn(`warn: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
console.log(`desktop contract: ${manifest.endpoints.length} endpoints, ${Object.keys(manifestReasons).length} reasons, agent uses ${usedPaths.size} gateway paths${serverSummary ? `; ${serverSummary}` : " (server side skipped; pass --server <dir>)"}`);
if (errors.length) { console.error(`desktop contract: ${errors.length} error(s)`); process.exit(1); }
console.log("desktop contract: ok");
