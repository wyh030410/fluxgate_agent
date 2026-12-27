// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_MODES } from "../contracts/auth";
import { removeEngineSessionsScript, removedCount } from "../engine-files";
import { checkProjectLocalSettings } from "../env";
import { WorkbenchError } from "../errors";
import { NO_FOLDER_SETUP, restrictionsOnly } from "../folder-setup/service";
import { AsyncChannel } from "../runners/channel";
import { LocalClaudeRunner } from "../runners/local-claude";
import { waitForExit } from "../runners/process-tree";
import { killWslSession } from "./kill";
import { endpointForWsl, wslEngineExecArgv, wslLaunchEnv } from "./launch-env";
import { wslToWindowsInDistro } from "./path-convert";
import { wslConfigDir } from "./prepare";

import { randomBytes as randomBytes8 } from "node:crypto";
function wslQueryOptions(options4, ctx, launch) {
  let env2 = { ...options4.env ?? {} }, settings = options4.settings, base7 = env2.ANTHROPIC_BASE_URL;
  if (base7) {
    let r = endpointForWsl(base7, launch.network);
    if (r.rewritten && (env2.ANTHROPIC_BASE_URL = r.url, ctx.rewritten = { from: base7, to: r.url }, settings && typeof settings == "object" && settings.env?.ANTHROPIC_BASE_URL)) {
      let s = settings;
      settings = { ...s, env: { ...s.env, ANTHROPIC_BASE_URL: r.url } };
    }
  }
  let inner = options4.spawnClaudeCodeProcess;
  if (!inner) throw new WorkbenchError("INTERNAL", "the local runner did not provide its spawn function");
  return { ...options4, env: env2, settings, spawnClaudeCodeProcess: (o) => {
    let { windows, crossing } = wslLaunchEnv(o.env, ctx.marker), args = launch.host.argv(launch.distro, wslEngineExecArgv(launch.home, crossing, o.command, o.args), o.cwd ?? null);
    ctx.launches.push(args);
    let child = inner({ command: launch.host.exe.file, args, cwd: launch.windowsCwd, env: launch.host.childEnv(windows), signal: o.signal });
    return ctx.child = child, child;
  } };
}
let WslClaudeRunner, WslClaudeSession;









    WslClaudeRunner = class {
      kind = "wsl";
      opts;
      constructor(opts) {
        this.opts = opts;
      }
      capabilities() {
        return new LocalClaudeRunner().capabilities();
      }
      /** What the engine in the distribution kept of these conversations; the engine is not needed for it. */
      async removeEngineSessions(accountId, ids) {
        let { distro, host } = this.opts, script = removeEngineSessionsScript(AUTH_MODES.map((mode) => wslConfigDir("", accountId, mode).slice(1)), ids);
        removedCount((await host.exec(distro.name, ["/bin/sh", "-s"], { stdin: script, timeoutMs: 6e4 })).stdout) || this.opts.log?.(`wsl ${distro.name}: no engine files of a deleted session found`);
      }
      async start(spec) {
        let { distro, host, preparer } = this.opts;
        if (spec.auth.mode === "official")
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "official sign-in is not available in WSL sessions", { hint: "wsl_official_login_unsupported" });
        if (!spec.cwd.startsWith("/")) throw new WorkbenchError("PROJECT_DIR_INVALID", "WSL sessions need a Linux working directory", { hint: "wsl_path_unsupported", detail: spec.cwd });
        let prepared = await preparer.ensure(distro.name), configDir = wslConfigDir(prepared.facts.home, spec.accountId, spec.auth.mode);
        if (!configDir.startsWith(`${prepared.facts.home}/.fluxgate/`) || configDir.startsWith("/mnt/") || configDir === spec.cwd || configDir.startsWith(`${spec.cwd.replace(/\/+$/, "")}/`))
          throw new WorkbenchError("ENGINE_START_FAILED", "the engine settings folder would be outside the WSL home", { hint: "wsl_config_dir_failed", detail: configDir });
        let notices = [], cleaned = await preparer.prepareConfigDir(distro.name, prepared.facts.home, configDir);
        if (cleaned.length > 0) {
          let keys2 = [...new Set(cleaned.flatMap((f) => f.removedKeys))].join(", ");
          this.opts.log?.(`wsl ${distro.name}: engine settings quarantined before start: ${keys2}`), notices.push({ kind: "notification", payload: { level: "warning", key: "engine_settings_quarantined", text: `Removed settings that could change the model endpoint or run commands: ${keys2}`, source: "host" } });
        }
        let windowsCwd = wslToWindowsInDistro(spec.cwd, distro.name) ?? void 0, projectMemory = spec.projectMemory;
        if (projectMemory?.localMd && windowsCwd) {
          let check3 = checkProjectLocalSettings(windowsCwd);
          if (!check3.safe) {
            projectMemory = { ...projectMemory, localMd: !1 };
            let files = check3.findings.filter((f) => f.disallowedKeys.length > 0).map((f) => f.file).join(", ");
            notices.push({ kind: "notification", payload: { level: "warning", key: "project_local_memory_blocked", text: `CLAUDE.local.md was not loaded because .claude/settings.local.json contains settings the workbench does not allow: ${files}`, source: "host" } });
          }
        } else projectMemory?.localMd && !windowsCwd && (projectMemory = { ...projectMemory, localMd: !1 });
        let ctx = { marker: randomBytes8(16).toString("hex"), child: null, rewritten: null, launches: [] }, launch = {
          host,
          distro: distro.name,
          home: prepared.facts.home,
          network: prepared.facts.network,
          // A drive folder is a fine Windows-side cwd for wsl.exe; for a folder inside the distro use the default.
          windowsCwd: windowsCwd && /^[A-Za-z]:\\/.test(windowsCwd) ? windowsCwd : void 0
        };
        spec.auth.baseUrl && endpointForWsl(spec.auth.baseUrl, launch.network);
        let loadSdk = this.opts.loadSdk ?? (() => import("@anthropic-ai/claude-agent-sdk")), guardPaths = { scratchDirs: ["/tmp", "/dev/null"], homeDir: prepared.facts.home, platform: "linux", realpath: () => null };
        this.opts.onGuardPaths?.(spec, prepared.facts.home);
        let network = prepared.facts.network;
        if (this.opts.wslBroker && network.mode !== "mirrored" && (!network.hostIp || network.mode === "none"))
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "WSL cannot reach the key proxy. Use mirrored networking.", { hint: "wsl_host_unreachable" });
        let local = new LocalClaudeRunner({
          ...this.opts.local,
          ...this.opts.wslBroker && network.hostIp && network.mode !== "mirrored" ? { keyProxy: this.opts.wslBroker(network.hostIp) } : {},
          baseEnv: this.opts.baseEnv,
          packaged: this.opts.packaged,
          gitBashPath: null,
          resolveExecutable: () => ({ path: prepared.enginePath, source: "env" }),
          stopGuard: !1,
          guardPaths,
          configSanitizedInWsl: !0,
          mcpServers: () => ({}),
          // Nothing of a folder in WSL is taken but the rules that restrict.
          folderSetup: () => windowsCwd ? restrictionsOnly(windowsCwd, spec.cwd) : NO_FOLDER_SETUP,
          closeGraceMs: this.opts.closeGraceMs ?? 4e3,
          ...this.opts.interruptTimeoutMs ? { interruptTimeoutMs: this.opts.interruptTimeoutMs } : {},
          log: this.opts.log,
          loadSdk: async () => {
            let sdk = await loadSdk();
            return { ...sdk, query: (params) => sdk.query({ ...params, options: wslQueryOptions(params.options ?? {}, ctx, launch) }) };
          }
        }), innerSpec = { ...spec, auth: { ...spec.auth, configDir }, projectMemory, mcpServers: void 0 }, inner = await local.start(innerSpec);
        return ctx.rewritten && notices.push({ kind: "notification", payload: { level: "info", key: "wsl_endpoint_host_address", text: `Inside WSL (${prepared.facts.network.mode} networking) the engine reaches this computer at ${new URL(ctx.rewritten.to).host}.`, source: "host" } }), new WslClaudeSession(inner, {
          ctx,
          notices,
          prepared,
          killer: (sweep) => killWslSession(host, distro.name, ctx.marker, { graceMs: this.opts.killGraceMs ?? 1e3, sweep, log: this.opts.log }),
          killAfterMs: this.opts.killAfterMs ?? 2e3,
          log: this.opts.log
        });
      }
    }, WslClaudeSession = class {
      constructor(inner, o) {
        this.inner = inner;
        this.o = o;
        this.engineSessionId = inner.engineSessionId;
        for (let n of o.notices) this.events.push(n);
        (async () => {
          for await (let e10 of inner.events) this.events.push(e10);
          this.events.close();
        })();
      }
      inner;
      o;
      kind = "wsl";
      engineSessionId;
      events = new AsyncChannel();
      /** In-distro kill reports of the last close (tests, diagnostics). */
      killReports = [];
      closed = !1;
      /** Marker of this session's processes (diagnostics, tests). */
      get marker() {
        return this.o.ctx.marker;
      }
      /** wsl.exe argument lists this session started. */
      get launches() {
        return this.o.ctx.launches.map((a) => [...a]);
      }
      send(message) {
        return this.inner.send(message);
      }
      steer(message, priority) {
        return this.inner.steer(message, priority);
      }
      interrupt() {
        return this.inner.interrupt();
      }
      setPermissionMode(mode) {
        return this.inner.setPermissionMode(mode);
      }
      setModel(model) {
        return this.inner.setModel(model);
      }
      setEffort(effort) {
        return this.inner.setEffort(effort);
      }
      setRestrictiveRules(rules) {
        return this.inner.setRestrictiveRules(rules);
      }
      respondPermission(requestId, response) {
        return this.inner.respondPermission(requestId, response);
      }
      allowOnce(call) {
        return this.inner.allowOnce(call);
      }
      requestContextUsage() {
        return this.inner.requestContextUsage();
      }
      diagnostics() {
        return this.inner.diagnostics();
      }
      async close() {
        if (this.closed) return;
        this.closed = !0;
        let closing = this.inner.close(), child = this.o.ctx.child;
        if (!await waitForExit(child, this.o.killAfterMs))
          try {
            this.killReports.push(await this.o.killer(!1));
          } catch (err) {
            this.o.log?.(`wsl stop: in-distro kill failed: ${err.message}`);
          }
        await closing;
        try {
          this.killReports.push(await this.o.killer(!0));
        } catch (err) {
          this.o.log?.(`wsl stop: final sweep failed: ${err.message}`);
        }
        this.events.close();
      }
    };

export { WslClaudeRunner, WslClaudeSession, wslQueryOptions };
