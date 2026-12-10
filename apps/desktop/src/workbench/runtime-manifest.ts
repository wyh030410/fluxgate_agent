// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_fs9 from "node:fs";
import * as import_promises7 from "node:fs/promises";
import * as import_node_path16 from "node:path";
import * as import_node_crypto11 from "node:crypto";
var RUNTIME_MANIFEST_SCHEMA = 1;
var RUNTIME_MANIFEST_ASAR_PATH = "build/runtime-manifest.json";
var RUNTIME_CHECK_CACHE_FILE = "workbench-runtime-check.json";
var HEX64 = /^[0-9a-f]{64}$/;
function isSafeRelative(rel) {
  return typeof rel === "string" && rel.length > 0 && !rel.startsWith("/") && !/^[a-z]:/i.test(rel) && !rel.includes("\\") && rel.split("/").every((s) => s && s !== "." && s !== "..");
}
function treeDigest(files) {
  const h = import_node_crypto11.default.createHash("sha256");
  for (const [p, size, sha] of [...files].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)) h.update(`${p}\0${size}\0${sha}
`);
  return h.digest("hex");
}
function sha256File2(file) {
  return new Promise((resolve4, reject) => {
    const hash = import_node_crypto11.default.createHash("sha256");
    import_node_fs9.default.createReadStream(file, { highWaterMark: 1 << 20 }).on("data", (chunk) => hash.update(chunk)).on("end", () => resolve4(hash.digest("hex"))).on("error", reject);
  });
}
function embeddedEngineLock() {
  try {
    if (false) return null;
    const v = JSON.parse('{"version":"2.1.337","sha256":"22c67de30d21ccd540329b9c81d045f023338be79ebfbce700be8656bae44a9a","size":381035680}');
    return v && typeof v.version === "string" && HEX64.test(v.sha256) && Number.isInteger(v.size) ? v : null;
  } catch {
    return null;
  }
}
// macOS engines, one per architecture (tools/package-mac/engine-lock.json). Windows keeps
// embeddedEngineLock() above, unchanged.
function embeddedEngineLockFor(platform, arch) {
  try {
    const all = JSON.parse('{"darwin-arm64":{"version":"2.1.337","sha256":"75b51a9f6ec341865954479a8ea2096e4831222816712b51bb32ace1ee45657f","size":412399232},"darwin-x64":{"version":"2.1.337","sha256":"c42fbaf51be2563b983cc7ec7926688fa1dc994857c1c550220b0099fcdf4d8f","size":426648368}}');
    const v = all[`${platform}-${arch}`];
    return v && typeof v.version === "string" && HEX64.test(v.sha256) && Number.isInteger(v.size) ? v : null;
  } catch {
    return null;
  }
}
function validComponent(c, id) {
  if (!c || typeof c !== "object") return false;
  const x = c;
  if (x.id !== id || typeof x.version !== "string" || !isSafeRelative(x.root) || !isSafeRelative(x.entry)) return false;
  if (x.gitExe !== void 0 && !isSafeRelative(x.gitExe)) return false;
  if (!Array.isArray(x.files) || x.files.length === 0) return false;
  for (const f of x.files) {
    if (!Array.isArray(f) || !isSafeRelative(f[0]) || !Number.isInteger(f[1]) || f[1] < 0 || typeof f[2] !== "string" || !HEX64.test(f[2])) return false;
  }
  if (!x.files.some((f) => f[0] === x.entry)) return false;
  return typeof x.treeSha256 === "string" && treeDigest(x.files) === x.treeSha256;
}
function parseRuntimeManifest(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return { manifest: null, problem: "manifest_invalid" };
  }
  const m = raw;
  if (!m || m.schema !== RUNTIME_MANIFEST_SCHEMA || !m.components) return { manifest: null, problem: "manifest_invalid" };
  if (!validComponent(m.components.claudeCode, "claude-code")) return { manifest: null, problem: "manifest_invalid" };
  if (m.components.portableGit !== null && !validComponent(m.components.portableGit, "portable-git")) return { manifest: null, problem: "manifest_invalid" };
  return { manifest: m, problem: null };
}
function readCache(file) {
  if (!file) return { v: 1, components: {} };
  try {
    const c = JSON.parse(import_node_fs9.default.readFileSync(file, "utf8"));
    if (c && c.v === 1 && c.components && typeof c.components === "object") return c;
  } catch {
  }
  return { v: 1, components: {} };
}
function writeCache(file, cache, log) {
  if (!file) return;
  try {
    import_node_fs9.default.mkdirSync(import_node_path16.default.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    import_node_fs9.default.writeFileSync(tmp, JSON.stringify(cache));
    import_node_fs9.default.renameSync(tmp, file);
  } catch (err) {
    log?.(`workbench runtime: cannot write verification cache: ${err.message}`);
  }
}
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}
async function verifyComponent(comp, root, ctx) {
  const problems = [];
  const stats = await mapLimit(comp.files, 32, async ([rel, size]) => {
    try {
      const st = await import_promises7.default.stat(import_node_path16.default.join(root, ...rel.split("/")));
      if (!st.isFile() || st.size !== size) {
        problems.push({ code: "size_mismatch", component: comp.id, file: rel });
        return null;
      }
      return Math.round(st.mtimeMs);
    } catch {
      problems.push({ code: "missing", component: comp.id, file: rel });
      return null;
    }
  });
  if (problems.length) return { problems, hashed: false };
  const fp = import_node_crypto11.default.createHash("sha256");
  comp.files.forEach(([rel, size], i) => fp.update(`${rel}\0${size}\0${stats[i]}
`));
  const fingerprint = fp.digest("hex");
  const resources = import_node_path16.default.resolve(root);
  const prior = ctx.cache.components[comp.id];
  if (!ctx.forceFull && prior && prior.manifest === ctx.manifestDigest && prior.resources === resources && prior.fingerprint === fingerprint) {
    return { problems, hashed: false };
  }
  await mapLimit(comp.files, 4, async ([rel, , sha]) => {
    let actual = null;
    try {
      actual = await sha256File2(import_node_path16.default.join(root, ...rel.split("/")));
    } catch {
    }
    if (actual === null) problems.push({ code: "missing", component: comp.id, file: rel });
    else if (actual !== sha) problems.push({ code: "hash_mismatch", component: comp.id, file: rel });
  });
  if (problems.length === 0) ctx.cache.components[comp.id] = { manifest: ctx.manifestDigest, resources, fingerprint, verifiedAt: Date.now() };
  else delete ctx.cache.components[comp.id];
  return { problems, hashed: true };
}
function detectShell(opts) {
  const exists2 = opts.exists ?? ((f) => {
    try {
      return import_node_fs9.default.statSync(f).isFile();
    } catch {
      return false;
    }
  });
  if (opts.bundledBash) return { shell: "bash:bundled", bashPath: opts.bundledBash, notice: null };
  const unusable = opts.bundledUnusable === true;
  for (const p of ["C:\\Program Files\\Git\\bin\\bash.exe", "C:\\Program Files (x86)\\Git\\bin\\bash.exe"]) {
    if (exists2(p)) return { shell: "bash:system", bashPath: p, notice: unusable ? "bundled_git_unusable" : "system_git" };
  }
  const env = opts.env ?? process.env;
  const pathKey = Object.keys(env).sort().find((k) => k.toUpperCase() === "PATH");
  for (const raw of (pathKey ? env[pathKey] ?? "" : "").split(";")) {
    const dir = raw.trim().replace(/^"(.*)"$/, "$1");
    if (!dir || !import_node_path16.default.win32.isAbsolute(dir) || !/^[a-z]:[\\/]/i.test(dir)) continue;
    const gitExe = import_node_path16.default.win32.join(dir, "git.exe");
    if (exists2(gitExe)) {
      const bash = import_node_path16.default.win32.join(gitExe, "..", "..", "bin", "bash.exe");
      if (exists2(bash)) return { shell: "bash:path", bashPath: bash, notice: unusable ? "bundled_git_unusable" : "system_git" };
    }
  }
  return { shell: "powershell", bashPath: null, notice: unusable ? "bundled_git_unusable" : "powershell_fallback" };
}
async function checkWorkbenchRuntime(opts) {
  const now = opts.now ?? Date.now;
  const t0 = now();
  const platform = opts.platform ?? process.platform;
  const base = {
    state: "unchecked",
    problems: [],
    engine: { version: null, path: null, ok: false },
    git: { bundled: false, version: null, ok: false, bashPath: null, gitExe: null },
    shell: null,
    verification: "none",
    elapsedMs: 0
  };
  if (!opts.packaged || platform !== "win32" && platform !== "darwin") return { ...base, elapsedMs: now() - t0 };
  const finish = (r) => {
    r.elapsedMs = now() - t0;
    opts.log?.(`workbench runtime: ${r.state} (${r.verification}, ${r.elapsedMs} ms)${r.problems.length ? ` problems=${r.problems.map((p) => `${p.component ?? "-"}:${p.code}${p.file ? `:${p.file}` : ""}`).join(",")}` : ""}`);
    return r;
  };
  const blocked = (problems2) => finish({ ...base, state: "blocked", problems: problems2 });
  const manifestPath = opts.manifestPath ?? import_node_path16.default.join(opts.resourcesPath, "app.asar", ...RUNTIME_MANIFEST_ASAR_PATH.split("/"));
  let text;
  try {
    text = import_node_fs9.default.readFileSync(manifestPath, "utf8");
  } catch {
    return blocked([{ code: "manifest_missing", component: null, file: null }]);
  }
  const { manifest, problem } = parseRuntimeManifest(text);
  if (!manifest) return blocked([{ code: problem ?? "manifest_invalid", component: null, file: null }]);
  const engineComp = manifest.components.claudeCode;
  const expected = opts.expectedEngine !== void 0 ? opts.expectedEngine : platform === "win32" ? embeddedEngineLock() : embeddedEngineLockFor(platform, opts.arch ?? process.arch);
  // macOS has no unpinned fallback: an architecture without an embedded lock is not run.
  if (platform === "darwin" && !expected) return blocked([{ code: "engine_lock_missing", component: "claude-code", file: null }]);
  const engineFile = engineComp.files.find((f) => f[0] === engineComp.entry);
  if (expected && (expected.version !== engineComp.version || expected.sha256 !== engineFile[2] || expected.size !== engineFile[1])) {
    return blocked([{ code: "engine_lock_mismatch", component: "claude-code", file: null }]);
  }
  const manifestDigest = import_node_crypto11.default.createHash("sha256").update(text).digest("hex");
  const cache = readCache(opts.cacheFile);
  const forceFull = opts.forceFull === true;
  const problems = [];
  let hashed = false;
  const engineRoot = import_node_path16.default.join(opts.resourcesPath, ...engineComp.root.split("/"));
  const ev = await verifyComponent(engineComp, engineRoot, { cache, manifestDigest, forceFull });
  problems.push(...ev.problems);
  hashed ||= ev.hashed;
  const engineOk = ev.problems.length === 0;
  const gitComp = manifest.components.portableGit;
  let gitOk = false;
  let gitRoot = null;
  if (gitComp) {
    const candidates = [opts.resourcesPath, ...opts.originalResourcesPath ? [opts.originalResourcesPath] : []];
    gitRoot = candidates.map((r) => import_node_path16.default.join(r, ...gitComp.root.split("/"))).find((r) => import_node_fs9.default.existsSync(import_node_path16.default.join(r, ...gitComp.entry.split("/")))) ?? import_node_path16.default.join(opts.resourcesPath, ...gitComp.root.split("/"));
    const gv = await verifyComponent(gitComp, gitRoot, { cache, manifestDigest, forceFull });
    problems.push(...gv.problems);
    hashed ||= gv.hashed;
    gitOk = gv.problems.length === 0;
  }
  writeCache(opts.cacheFile, cache, opts.log);
  const gitPolicy = opts.gitPolicy ?? "block";
  const gitBlocks = gitComp !== null && !gitOk && gitPolicy === "block";
  const bashPath = gitOk && gitRoot ? import_node_path16.default.join(gitRoot, ...gitComp.entry.split("/")) : null;
  const gitExe = gitOk && gitRoot && gitComp.gitExe ? import_node_path16.default.join(gitRoot, ...gitComp.gitExe.split("/")) : null;
  // The Git Bash / PowerShell choice is Windows-only; on macOS the backend uses the user's shell.
  const shell2 = platform === "win32" ? detectShell({ bundledBash: bashPath, bundledUnusable: gitComp !== null && !gitOk, env: opts.env, exists: opts.exists }) : null;
  return finish({
    state: engineOk && !gitBlocks ? "verified" : "blocked",
    problems,
    engine: { version: engineComp.version, path: import_node_path16.default.join(engineRoot, ...engineComp.entry.split("/")), ok: engineOk },
    git: { bundled: gitComp !== null, version: gitComp?.version ?? null, ok: gitOk, bashPath, gitExe },
    shell: shell2,
    verification: hashed ? "full" : "cached",
    elapsedMs: 0
  });
}
function runtimeEnvForBackend(r) {
  if (r.state === "unchecked") return {};
  const env = {
    FLUXGATE_WORKBENCH_RUNTIME_STATE: r.state,
    FLUXGATE_WORKBENCH_RUNTIME_PROBLEM: [...new Set(r.problems.map((p) => `${p.component ?? "manifest"}:${p.code}`))].join(",")
  };
  if (r.engine.version) env.FLUXGATE_WORKBENCH_ENGINE_VERSION = r.engine.version;
  if (r.git.bashPath) env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = r.git.bashPath;
  if (r.git.gitExe) env.FLUXGATE_WORKBENCH_GIT_EXE = r.git.gitExe;
  if (r.shell) env.FLUXGATE_WORKBENCH_SHELL = r.shell.shell;
  return env;
}

export { HEX64, RUNTIME_CHECK_CACHE_FILE, RUNTIME_MANIFEST_ASAR_PATH, RUNTIME_MANIFEST_SCHEMA, checkWorkbenchRuntime, detectShell, embeddedEngineLock, embeddedEngineLockFor, isSafeRelative, mapLimit, parseRuntimeManifest, readCache, runtimeEnvForBackend, sha256File2, treeDigest, validComponent, verifyComponent, writeCache };
