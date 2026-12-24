// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { stripEngineEnv } from "../../env";
import { makeRedactor } from "./probe";
import { planSpawn, resolveWindowsCommand } from "./spawn-plan";
import { killProcessTree2 } from "../../runners/process-tree";

import { spawn as spawn13 } from "node:child_process";
import fs58 from "node:fs";
import path75 from "node:path";
import { randomBytes as randomBytes12 } from "node:crypto";
function findNodeTools(env2, platform2 = process.platform) {
  let cwd = process.cwd(), nodePath2 = platform2 === "win32" ? resolveWindowsCommand("node", env2, cwd) : findOnPosixPath("node", env2);
  if (!nodePath2) return { missing: "node_missing" };
  let cli = path75.join(path75.dirname(nodePath2), "node_modules", "npm", "bin", "npm-cli.js");
  if (fs58.existsSync(cli)) return { nodePath: nodePath2, npm: { file: nodePath2, args: [cli], verbatim: !1 } };
  let posixCli = path75.join(path75.dirname(nodePath2), "..", "lib", "node_modules", "npm", "bin", "npm-cli.js");
  if (platform2 !== "win32" && fs58.existsSync(posixCli)) return { nodePath: nodePath2, npm: { file: nodePath2, args: [posixCli], verbatim: !1 } };
  let plan = planSpawn("npm", [], env2, { cwd, platform: platform2 });
  return plan.ok ? { nodePath: nodePath2, npm: { file: plan.plan.file, args: plan.plan.args, verbatim: plan.plan.windowsVerbatimArguments } } : { missing: "npm_missing" };
}
function findOnPosixPath(cmd, env2) {
  for (let dir of (env2.PATH ?? "").split(":").filter(Boolean)) {
    let p = path75.join(dir, cmd);
    try {
      return fs58.accessSync(p, fs58.constants.X_OK), p;
    } catch {
    }
  }
  return null;
}
function classifyNpmFailure(output) {
  return /E404|404 Not Found|is not in this registry|not found: /i.test(output) ? "not_found" : /ETARGET|No matching version/i.test(output) ? "version_not_found" : /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ECONNRESET|ENETUNREACH|EHOSTUNREACH|socket hang up|network|fetch failed|request to .* failed|CERT_|SELF_SIGNED|UNABLE_TO_VERIFY/i.test(output) ? "network" : "failed";
}
function readJson2(file4) {
  try {
    return JSON.parse(fs58.readFileSync(file4, "utf8"));
  } catch {
    return null;
  }
}
function pickBin(pkgJson, packageName) {
  let bin = pkgJson?.bin;
  if (typeof bin == "string") return bin;
  if (!bin || typeof bin != "object") return null;
  let entries = Object.entries(bin).filter(([, v10]) => typeof v10 == "string");
  if (entries.length === 0) return null;
  let unscoped = packageName.includes("/") ? packageName.split("/")[1] : packageName;
  return (entries.find(([k2]) => k2 === unscoped) ?? entries.find(([k2]) => k2 === packageName) ?? (entries.length === 1, entries[0]))[1];
}
async function installNpmPackage(req2, opts) {
  let registryUrl = opts.registries[req2.registryId];
  if (!registryUrl) throw new InstallFailure("not_installable", "registry is not on the allowlist");
  let spec = req2.launcher.version ? `${req2.launcher.package}@${req2.launcher.version}` : req2.launcher.package, env2 = { ...stripEngineEnv(opts.baseEnv ?? process.env).env };
  for (let k2 of Object.keys(env2)) /^npm_config_/i.test(k2) && delete env2[k2];
  opts.caFile && (env2.NODE_EXTRA_CA_CERTS = opts.caFile);
  let tools = findNodeTools(env2, opts.platform);
  if ("missing" in tools) throw new InstallFailure(tools.missing, tools.missing === "node_missing" ? "Node.js is not installed (node not on PATH)" : "npm is not installed");
  fs58.mkdirSync(opts.rootDir, { recursive: !0 });
  let finalDir = path75.join(opts.rootDir, req2.serverId), staging = path75.join(opts.rootDir, `.staging-${req2.serverId}-${randomBytes12(4).toString("hex")}`);
  fs58.mkdirSync(staging, { recursive: !0 }), fs58.writeFileSync(path75.join(staging, "package.json"), JSON.stringify({ name: `fluxgate-mcp-${req2.serverId.slice(0, 8)}`, private: !0, description: "Installed by Fluxgate workbench for one MCP server" }, null, 2));
  let userconfig = path75.join(staging, ".npmrc");
  fs58.writeFileSync(userconfig, "");
  let cacheDir2 = path75.join(opts.rootDir, ".npm-cache"), npmArgs = [
    ...tools.npm.args,
    "install",
    spec,
    "--prefix",
    staging,
    "--registry",
    registryUrl,
    "--userconfig",
    userconfig,
    "--cache",
    cacheDir2,
    "--no-audit",
    "--no-fund",
    "--no-update-notifier",
    "--omit=dev",
    "--loglevel=warn",
    // Quick, clear feedback on a broken network; the user retries from the UI.
    "--fetch-retries=2",
    "--fetch-retry-mintimeout=2000",
    "--fetch-retry-maxtimeout=15000",
    ...req2.allowScripts ? [] : ["--ignore-scripts"],
    ...opts.proxyUrl ? ["--proxy", opts.proxyUrl, "--https-proxy", opts.proxyUrl] : []
  ], redact = makeRedactor(opts.proxyUrl ? [opts.proxyUrl] : []), output = "", log2 = (text9) => {
    for (let line of text9.split(/\r?\n/)) {
      if (!line.trim()) continue;
      let clean3 = redact(line);
      output = (output + clean3 + `
`).slice(-16 * 1024), opts.onLog?.(clean3);
    }
  };
  log2(`npm install ${spec} --registry ${registryUrl}${req2.allowScripts ? "" : " --ignore-scripts"}`);
  let timeoutMs = opts.timeoutMs ?? 3e5, child, windowsArgs = npmArgs;
  if (tools.npm.verbatim) {
    let plan = planSpawn("npm", npmArgs.slice(tools.npm.args.length), env2, { cwd: staging, platform: opts.platform });
    if (!plan.ok)
      throw fs58.rmSync(staging, { recursive: !0, force: !0 }), plan.reason === "unsafe_cmd_args" ? new InstallFailure("not_installable", "npm.cmd (no npm-cli.js next to node) cannot take this version range or proxy address safely; use an exact version or install Node.js with npm") : new InstallFailure("npm_missing", "npm is not installed");
    windowsArgs = plan.plan.args;
  }
  try {
    child = spawn13(tools.npm.file, windowsArgs, { cwd: staging, env: env2, stdio: ["ignore", "pipe", "pipe"], windowsHide: !0, windowsVerbatimArguments: tools.npm.verbatim });
  } catch (err) {
    throw fs58.rmSync(staging, { recursive: !0, force: !0 }), new InstallFailure("npm_missing", `npm could not start: ${String(err?.message ?? err)}`);
  }
  child.stdout?.setEncoding("utf8"), child.stderr?.setEncoding("utf8"), child.stdout?.on("data", (c10) => log2(c10)), child.stderr?.on("data", (c10) => log2(c10));
  let timedOut = !1, code = await new Promise((resolve10) => {
    let timer = setTimeout(() => {
      timedOut = !0, child.pid && killProcessTree2(child.pid);
    }, timeoutMs);
    child.on("error", () => {
      clearTimeout(timer), resolve10(-1);
    }), child.on("close", (c10) => {
      clearTimeout(timer), resolve10(c10);
    });
  });
  try {
    if (timedOut) throw new InstallFailure("timeout", "npm install timed out", output);
    if (code !== 0) throw new InstallFailure(classifyNpmFailure(output), `npm install failed (exit code ${code})`, output);
    let pkgDir = path75.join(staging, "node_modules", ...req2.launcher.package.split("/")), pkgJson = readJson2(path75.join(pkgDir, "package.json"));
    if (!pkgJson) throw new InstallFailure("failed", "installed package not found", output);
    let binRel = pickBin(pkgJson, req2.launcher.package);
    if (!binRel) throw new InstallFailure("no_bin", "package has no command to run", output);
    let declaredScripts = ["preinstall", "install", "postinstall"].filter((s) => typeof pkgJson.scripts?.[s] == "string");
    declaredScripts.length > 0 && !req2.allowScripts && log2(`note: install scripts not run: ${declaredScripts.join(", ")}`);
    let stagedBin = path75.resolve(pkgDir, binRel);
    if (!stagedBin.startsWith(path75.resolve(pkgDir) + path75.sep) || !fs58.existsSync(stagedBin)) throw new InstallFailure("no_bin", "package bin is missing or points outside its folder", output);
    fs58.rmSync(finalDir, { recursive: !0, force: !0 }), fs58.renameSync(staging, finalDir);
    let binPath = path75.join(finalDir, path75.relative(staging, stagedBin));
    return log2(`installed ${req2.launcher.package}@${pkgJson.version}`), {
      package: req2.launcher.package,
      version: String(pkgJson.version ?? ""),
      registryId: req2.registryId,
      registryUrl,
      dir: finalDir,
      binPath,
      nodePath: tools.nodePath,
      installedAt: (/* @__PURE__ */ new Date()).toISOString(),
      scriptsRun: req2.allowScripts,
      declaredScripts,
      spec: req2.launcher.spec
    };
  } catch (err) {
    throw fs58.rmSync(staging, { recursive: !0, force: !0 }), err instanceof InstallFailure ? new InstallFailure(err.kind, err.message, output) : new InstallFailure("failed", String(err?.message ?? err), output);
  }
}
let MCP_NPM_REGISTRIES, DEFAULT_MCP_REGISTRY, InstallFailure;




    MCP_NPM_REGISTRIES = Object.freeze({
      npmmirror: "https://registry.npmmirror.com",
      npmjs: "https://registry.npmjs.org"
    }), DEFAULT_MCP_REGISTRY = "npmmirror", InstallFailure = class extends Error {
      constructor(kind, message, logTail = "") {
        super(message);
        this.kind = kind;
        this.logTail = logTail;
      }
      kind;
      logTail;
    };

export { DEFAULT_MCP_REGISTRY, InstallFailure, MCP_NPM_REGISTRIES, classifyNpmFailure, findNodeTools, findOnPosixPath, installNpmPackage, pickBin, readJson2 };
