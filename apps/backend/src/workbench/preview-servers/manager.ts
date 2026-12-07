// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { redactSecrets } from "../errors";
import { findConfiguration, isLocalPreviewHost, readLaunchFile, resolveLaunchConfiguration } from "./launch-config";
import { describeLaunch } from "./launch-plan";
import { describePortOwner, isPortAccepting, isPortInUse, planPort, rewritePortArgs } from "./ports";
import { buildServerEnv, resolveExecutable, resolveNodeRuntime, spawnPlanFor } from "./spawn";
import { total } from "../projects/activity";
import { sharedProcessSnapshotter, verifiedDescendants } from "../runners/process-snapshot";
import { killProcessTree2, waitForExit } from "../runners/process-tree";

import { spawn as spawn11 } from "node:child_process";
function stripAnsi2(text9) {
  return text9.replace(ANSI_RE2, "");
}
function isLoopbackUrl2(url2) {
  try {
    return isLocalPreviewHost(new URL(url2).hostname);
  } catch {
    return !1;
  }
}
function urlPort(url2) {
  try {
    let u2 = new URL(url2);
    return Number(u2.port) || (u2.protocol === "https:" ? 443 : 80);
  } catch {
    return 0;
  }
}
function summarizeIssues(issues) {
  return issues.length === 0 ? "invalid configuration" : `${issues.slice(0, 3).map((i) => `${i.line ? `line ${i.line}:${i.column} ` : ""}${i.path ? `${i.path}: ` : ""}${i.message}`).join("; ")}${issues.length > 3 ? ` (+${issues.length - 3} more)` : ""}`;
}
let LOG_MAX_LINES, LOG_LINE_MAX, ANSI_RE2, LogBuffer, keyOf2, PreviewServerManager;







    LOG_MAX_LINES = 2e3, LOG_LINE_MAX = 4e3, ANSI_RE2 = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*(?:\u0007|\u001b\\)/g;
    LogBuffer = class {
      lines = [];
      seq = 0;
      partial = { stdout: "", stderr: "" };
      dropped = 0;
      push(stream2, text9) {
        let line = redactSecrets(stripAnsi2(text9)).slice(0, LOG_LINE_MAX);
        this.lines.push({ seq: ++this.seq, ts: (/* @__PURE__ */ new Date()).toISOString(), stream: stream2, text: line }), this.lines.length > LOG_MAX_LINES && (this.lines.shift(), this.dropped++);
      }
      chunk(stream2, data) {
        let parts = (this.partial[stream2] + data).split(/\r?\n/);
        this.partial[stream2] = parts.pop() ?? "", this.partial[stream2].length > LOG_LINE_MAX && (this.push(stream2, this.partial[stream2]), this.partial[stream2] = "");
        for (let p of parts) this.push(stream2, p);
      }
      flush() {
        for (let s of ["stdout", "stderr"])
          this.partial[s] && (this.push(s, this.partial[s]), this.partial[s] = "");
      }
      read(opts = {}) {
        let out2 = this.lines;
        if (opts.after !== void 0 && (out2 = out2.filter((l2) => l2.seq > opts.after)), opts.stream === "errors" ? out2 = out2.filter((l2) => l2.stream === "stderr" || /\b(error|failed|exception|fatal|EADDRINUSE)\b/i.test(l2.text)) : opts.stream && (out2 = out2.filter((l2) => l2.stream === opts.stream)), opts.search) {
          let q10 = opts.search.toLowerCase();
          out2 = out2.filter((l2) => l2.text.toLowerCase().includes(q10));
        }
        let tail2 = opts.tail ?? 200;
        return out2.slice(-Math.max(1, Math.min(tail2, LOG_MAX_LINES)));
      }
      get total() {
        return this.seq;
      }
    }, keyOf2 = (sessionId2, name40) => `${sessionId2}\0${name40}`, PreviewServerManager = class {
      servers = /* @__PURE__ */ new Map();
      opts;
      baseEnv;
      platform;
      /** Ports being assigned right now (start() calls racing for the same free port). */
      reserving = /* @__PURE__ */ new Set();
      constructor(opts = {}) {
        this.opts = opts, this.baseEnv = { ...opts.baseEnv ?? process.env }, this.platform = opts.platform ?? process.platform;
      }
      get snapshotter() {
        return this.opts.snapshotter === null ? null : this.opts.snapshotter ? this.opts.snapshotter : this.platform === "win32" ? sharedProcessSnapshotter() : null;
      }
      log(line) {
        try {
          this.opts.log?.(`[preview-servers] ${redactSecrets(line)}`);
        } catch {
        }
      }
      /** Read and validate the session's launch.json (Dev servers menu, tools). */
      config(ctx) {
        return readLaunchFile(ctx.root);
      }
      list(sessionId2) {
        return [...this.servers.values()].filter((r) => r.ctx.sessionId === sessionId2).map((r) => ({ ...r.info }));
      }
      get(sessionId2, name40) {
        let r = this.servers.get(keyOf2(sessionId2, name40));
        return r ? { ...r.info } : null;
      }
      /**
       * Ports of dev servers this session SPAWNED that are running (PREVIEW-03: the only targets
       * preview_fetch may call). url-only (attached) servers are never included: their port is
       * whatever launch.json names, i.e. any local service (security review S-11). The
       * application's own ports are never included either (S-44).
       */
      servedPorts(sessionId2) {
        let owned = new Set(this.hostOwned());
        return (sessionId2 ? this.list(sessionId2) : [...this.servers.values()].map((r) => r.info)).filter((s) => s.status === "running" && !s.attached && s.mode !== "attach" && s.port !== null && !owned.has(s.port) && (s.url === null || isLoopbackUrl2(s.url))).map((s) => s.port);
      }
      hostOwned() {
        try {
          return [...this.opts.hostOwnedPorts?.() ?? []].filter((p) => Number.isInteger(p) && p > 0);
        } catch {
          return [];
        }
      }
      /** Resolve + describe for the preview_start card (same resolution as start). */
      describe(launch) {
        return describeLaunch(launch, { env: this.baseEnv, platform: this.platform, preferBuiltinNode: this.opts.preferBuiltinNode });
      }
      logs(sessionId2, name40, opts = {}) {
        let r = this.servers.get(keyOf2(sessionId2, name40));
        return r ? (r.logs.flush(), { lines: r.logs.read(opts), total: r.logs.total, dropped: r.logs.dropped }) : null;
      }
      publish(rec) {
        let i = rec.info;
        try {
          this.opts.emit?.(rec.ctx.accountId, rec.ctx.sessionId, {
            serverId: i.serverId,
            status: i.status,
            url: i.url,
            port: i.port,
            command: i.command,
            source: i.source,
            exitCode: i.exitCode,
            name: i.name,
            error: i.error ? { code: i.error.code, message: i.error.message, hint: i.error.hint } : null,
            preferredPort: i.preferredPort,
            attached: i.attached,
            toolUseId: i.toolUseId ?? null
          });
        } catch (err) {
          this.log(`emit failed: ${String(err?.message ?? err)}`);
        }
      }
      failure(ctx, name40, source, error48, extra = {}, emit2 = !0) {
        let existing = this.servers.get(keyOf2(ctx.sessionId, name40));
        if (existing && (existing.info.status === "running" || existing.info.status === "starting")) return { ...existing.info };
        let info2 = {
          serverId: name40,
          name: name40,
          status: "failed",
          mode: null,
          url: null,
          port: null,
          preferredPort: null,
          portReassigned: !1,
          command: null,
          cwd: null,
          pid: null,
          source,
          attached: !1,
          startedAt: null,
          readyAt: null,
          stoppedAt: (/* @__PURE__ */ new Date()).toISOString(),
          exitCode: null,
          error: error48,
          ...extra
        }, rec = existing ?? { ctx, info: info2, child: null, logs: new LogBuffer(), known: /* @__PURE__ */ new Map(), stopping: null, trackTimer: null, holdsSnapshotter: !1 };
        return rec.ctx = ctx, rec.info = info2, rec.logs.push("system", `failed: ${error48.message}${error48.hint ? ` (${error48.hint})` : ""}`), this.servers.set(keyOf2(ctx.sessionId, name40), rec), emit2 && this.publish(rec), { ...info2 };
      }
      /** Fail a record that start() already created (status starting). */
      failRec(rec, error48, extra = {}) {
        return Object.assign(rec.info, extra), rec.info.status = "failed", rec.info.error = error48, rec.info.pid = null, rec.info.stoppedAt = (/* @__PURE__ */ new Date()).toISOString(), rec.logs.push("system", `failed: ${error48.message}${error48.hint ? ` (${error48.hint})` : ""}`), this.publish(rec), { ...rec.info };
      }
      /** Pick the configuration: by name, or the only one there is. */
      pick(state2, name40) {
        let names = state2.configurations.map((c10) => c10.name).filter((n) => !!n);
        if (name40) {
          let cfg = findConfiguration(state2, name40);
          return cfg ? { cfg } : { error: { code: "not_found", message: `no configuration named "${name40}" in .claude/launch.json`, hint: names.length ? `available: ${names.join(", ")}` : "add a configuration to .claude/launch.json" } };
        }
        return state2.configurations.length === 1 ? { cfg: state2.configurations[0] } : { error: { code: "not_found", message: "choose a configuration by name", hint: names.length ? `available: ${names.join(", ")}` : "add a configuration to .claude/launch.json" } };
      }
      /**
       * Everything start() checks before it runs anything: file, choice, resolution, limits, the
       * application's own ports. Failures are recorded and published exactly like a failed start.
       */
      async prepare(ctx, name40, source, state2) {
        if (!state2.exists)
          return { kind: "fail", info: this.failure(ctx, name40 ?? "preview", source, { code: "config_missing", message: "this folder has no .claude/launch.json", hint: "create .claude/launch.json (detect a configuration first)" }, {}, !!name40) };
        if (!state2.syntaxOk) {
          let issues = state2.issues.filter((i) => i.severity === "error");
          return { kind: "fail", info: this.failure(ctx, name40 ?? "preview", source, { code: "config_invalid", message: summarizeIssues(issues), hint: "fix .claude/launch.json; nothing was started", issues }, {}, !!name40) };
        }
        let picked = this.pick(state2, name40);
        if ("error" in picked) return { kind: "fail", info: this.failure(ctx, name40 ?? "preview", source, picked.error, {}, !!name40) };
        let cfgName = picked.cfg.name ?? name40 ?? `configuration ${picked.cfg.index + 1}`, key = keyOf2(ctx.sessionId, cfgName), existing = this.servers.get(key);
        if (existing?.stopping && await existing.stopping, existing && (existing.info.status === "running" || existing.info.status === "starting")) return { kind: "existing", info: { ...existing.info } };
        let resolved = resolveLaunchConfiguration(state2, picked.cfg, { root: ctx.root, authorizedDirs: ctx.authorizedDirs, platform: this.platform });
        if (!resolved.ok)
          return { kind: "fail", info: this.failure(ctx, cfgName, source, { code: "config_invalid", message: summarizeIssues(resolved.issues), hint: "fix this configuration in .claude/launch.json; nothing was started", issues: resolved.issues }) };
        let launch = resolved.launch;
        return launch.urlLocal && this.hostOwned().includes(urlPort(launch.url)) ? { kind: "fail", info: this.failure(ctx, cfgName, source, { code: "config_invalid", message: `${launch.url} belongs to the workbench itself and is never opened as a preview`, hint: "use the port of your own dev server in .claude/launch.json; nothing was started" }) } : this.list(ctx.sessionId).filter((s) => s.status === "running" || s.status === "starting").length >= (this.opts.maxServersPerSession ?? 8) ? { kind: "fail", info: this.failure(ctx, cfgName, source, { code: "spawn_failed", message: "too many preview servers are running in this session", hint: "stop a server first" }) } : { kind: "ready", launch, key };
      }
      /**
       * preview_start, before the approval card: what would run (S-12). `state` lets the caller plan
       * a launch.json that is not written yet (shown on the card, written only after approval).
       * `running` = the server already runs (nothing new would be started).
       */
      async plan(ctx, name40, source, state2) {
        let prep = await this.prepare(ctx, name40, source, state2 ?? readLaunchFile(ctx.root));
        return prep.kind === "fail" ? { ok: !1, info: prep.info } : prep.kind === "existing" ? { ok: !0, running: prep.info } : { ok: !0, running: null, plan: this.describe(prep.launch) };
      }
      /**
       * Start (or return the already running) server for a configuration. Never throws for expected
       * failures: the returned info has status `failed` and an error with code / message / hint.
       *
       * `expectFingerprint` (preview_start after the card): only the approved launch may run; when
       * launch.json changed in between, nothing starts. `approvedExternalUrl`: an external url-only
       * configuration the user approved on the site card for this call.
       */
      async start(ctx, name40, source, opts = {}) {
        let prep = await this.prepare(ctx, name40, source, readLaunchFile(ctx.root));
        if (prep.kind !== "ready") return prep.info;
        let { launch, key } = prep, toolUseId = opts.toolUseId ?? null;
        return opts.expectFingerprint !== void 0 && this.describe(launch).fingerprint !== opts.expectFingerprint ? this.failure(ctx, launch.name, source, {
          code: "config_invalid",
          message: ".claude/launch.json changed after the start was approved; nothing was started",
          hint: "run preview_start again to review the new command"
        }, { toolUseId }) : launch.mode === "attach" ? this.attach(ctx, launch, source, key, opts.approvedExternalUrl, toolUseId) : this.spawnServer(ctx, launch, source, key, toolUseId);
      }
      newRecord(ctx, launch, source, key, toolUseId = null) {
        let prev = this.servers.get(key), rec = {
          ctx,
          info: {
            serverId: launch.name,
            name: launch.name,
            status: "starting",
            mode: launch.mode,
            url: launch.url,
            port: launch.port,
            preferredPort: launch.port,
            portReassigned: !1,
            command: launch.commandLine,
            cwd: launch.cwd,
            pid: null,
            source,
            attached: launch.mode === "attach",
            startedAt: (/* @__PURE__ */ new Date()).toISOString(),
            readyAt: null,
            stoppedAt: null,
            exitCode: null,
            error: null,
            toolUseId
          },
          child: null,
          logs: prev?.logs ?? new LogBuffer(),
          known: /* @__PURE__ */ new Map(),
          stopping: null,
          trackTimer: null,
          holdsSnapshotter: !1
        };
        return this.servers.set(key, rec), rec;
      }
      /** PREVIEW-19: url only -> open what the user already runs; never start or stop anything. */
      async attach(ctx, launch, source, key, approvedExternalUrl, toolUseId = null) {
        let rec = this.newRecord(ctx, launch, source, key, toolUseId);
        if (rec.info.command = null, rec.logs.push("system", `attaching to ${launch.url} (not started by the workbench; stopping the preview leaves it running)`), !launch.urlLocal) {
          let verdict = "unavailable";
          return approvedExternalUrl !== void 0 && approvedExternalUrl === launch.url ? verdict = "allowed" : this.opts.externalUrlVerdict && (verdict = await this.opts.externalUrlVerdict(ctx, launch.url).catch(() => "unavailable")), verdict !== "allowed" ? this.failRec(rec, {
            code: "site_approval_required",
            message: `${new URL(launch.url).origin} needs site approval before the preview can open it`,
            hint: verdict === "denied" ? "the site was denied" : "approve the site in the browser pane"
          }, { port: null }) : (rec.info.status = "running", rec.info.port = null, rec.info.readyAt = (/* @__PURE__ */ new Date()).toISOString(), this.publish(rec), { ...rec.info });
        }
        let port3 = Number(new URL(launch.url).port) || (launch.url.startsWith("https:") ? 443 : 80);
        return rec.info.port = port3, await isPortAccepting(port3, 1e3) ? (rec.info.status = "running", rec.info.readyAt = (/* @__PURE__ */ new Date()).toISOString(), this.publish(rec), { ...rec.info }) : this.failRec(rec, {
          code: "attach_unreachable",
          message: `nothing is listening at ${launch.url}`,
          hint: "this configuration only has a url: start your server yourself, then open the preview again"
        });
      }
      async spawnServer(ctx, launch, source, key, toolUseId = null) {
        let nodeRuntime = launch.mode === "program" ? resolveNodeRuntime({ cwd: launch.cwd, env: this.baseEnv, platform: this.platform, preferBuiltin: this.opts.preferBuiltinNode }) : null, exclude = new Set(this.reserving);
        for (let r of this.servers.values())
          r !== this.servers.get(key) && (r.info.status === "running" || r.info.status === "starting") && r.info.port && exclude.add(r.info.port);
        let plan = await planPort({
          preferred: launch.port,
          autoPort: launch.autoPort,
          args: (launch.mode === "program", launch.args),
          packageScript: launch.packageScript,
          cwd: launch.cwd,
          root: ctx.root,
          exclude
        }, { inUse: this.opts.portInUse, owner: this.opts.portOwner ?? describePortOwner });
        if (plan.action === "fail") {
          let who = plan.occupant ? ` (held by PID ${plan.occupant.pid}${plan.occupant.processName ? `, ${plan.occupant.processName}` : ""})` : "";
          return this.failure(ctx, launch.name, source, {
            code: "port_in_use",
            message: `port ${plan.port} is already in use${who}; the server was not started`,
            hint: plan.hint
          }, { port: plan.port, preferredPort: launch.port, command: launch.commandLine, cwd: launch.cwd, mode: launch.mode, url: launch.url, toolUseId });
        }
        let port3 = plan.port;
        this.reserving.add(port3);
        try {
          let rec = this.newRecord(ctx, launch, source, key, toolUseId), args = launch.args, url2 = launch.url;
          if (plan.action === "reassign") {
            if (args = rewritePortArgs(args, port3), launch.urlLocal) {
              let u2 = new URL(url2);
              u2.port = String(port3), url2 = u2.href;
            }
            rec.info.portReassigned = !0, rec.logs.push("system", `port ${plan.previous} is in use; using port ${port3} (PORT=${port3}${args !== launch.args && args.join(" ") !== launch.args.join(" ") ? ", --port rewritten" : ""})`);
          }
          rec.info.port = port3, rec.info.url = url2;
          let file4, fileArgs, extraEnv = {}, verbatim = !1, lookupEnv = { ...this.baseEnv };
          if (launch.mode === "program") {
            let node = nodeRuntime;
            file4 = node.file, fileArgs = [launch.program, ...args], extraEnv = node.extraEnv, rec.info.nodeRuntime = node.source;
          } else {
            let exe2 = resolveExecutable(launch.executable, { cwd: launch.cwd, env: lookupEnv, platform: this.platform });
            if (!exe2)
              return this.failRec(rec, {
                code: "executable_not_found",
                message: `"${launch.executable}" was not found on PATH`,
                hint: "install it, or set PATH in your user / system environment variables and restart the app"
              });
            let sp2 = spawnPlanFor(exe2, args, { env: lookupEnv, platform: this.platform });
            file4 = sp2.file, fileArgs = sp2.args, verbatim = sp2.windowsVerbatimArguments;
          }
          let env2 = buildServerEnv(this.baseEnv, launch.env, port3, { platform: this.platform, extra: extraEnv });
          rec.logs.push("system", `starting ${launch.commandLine ?? launch.name} in ${launch.cwd} on port ${port3}`);
          let child;
          try {
            child = spawn11(file4, fileArgs, {
              cwd: launch.cwd,
              env: env2,
              stdio: ["ignore", "pipe", "pipe"],
              windowsHide: !0,
              windowsVerbatimArguments: verbatim,
              detached: this.platform !== "win32"
            });
          } catch (err) {
            return this.failRec(rec, { code: "spawn_failed", message: `could not start: ${String(err?.message ?? err)}`, hint: null });
          }
          rec.child = child, rec.info.pid = child.pid ?? null, child.stdout?.setEncoding("utf8"), child.stderr?.setEncoding("utf8"), child.stdout?.on("data", (d) => rec.logs.chunk("stdout", d)), child.stderr?.on("data", (d) => rec.logs.chunk("stderr", d));
          let spawnError = new Promise((resolve10) => child.once("error", resolve10));
          child.once("exit", (code, signal) => this.onExit(rec, child, code, signal)), this.publish(rec), this.startTracking(rec);
          let ready = await this.waitReady(rec, child, port3, spawnError);
          return ready === "ready" ? (rec.info.status = "running", rec.info.readyAt = (/* @__PURE__ */ new Date()).toISOString(), rec.logs.push("system", `listening on port ${port3}`), this.track(rec), this.publish(rec), { ...rec.info }) : ready === "timeout" ? (rec.logs.push("system", `port ${port3} did not accept connections within ${Math.round((this.opts.readyTimeoutMs ?? 9e4) / 1e3)} s; stopping`), await this.endTree(rec), rec.info.status = "failed", rec.info.stoppedAt = (/* @__PURE__ */ new Date()).toISOString(), rec.info.error = {
            code: "not_ready",
            message: `the server did not listen on port ${port3}`,
            hint: rec.info.portReassigned ? "the server may ignore PORT; make it read PORT or pass --port in runtimeArgs" : 'check "port" in .claude/launch.json and the server log'
          }, this.publish(rec), { ...rec.info }) : rec.stopping ? (await rec.stopping.catch(() => {
          }), { ...rec.info }) : (rec.info.status !== "failed" && rec.info.status !== "stopped" && (rec.info.status = "failed", rec.info.error ??= { code: "spawn_failed", message: "the server could not be started", hint: null }, this.publish(rec)), { ...rec.info });
        } finally {
          this.reserving.delete(port3);
        }
      }
      async waitReady(rec, child, port3, spawnError) {
        let deadline = Date.now() + (this.opts.readyTimeoutMs ?? 9e4), failed = !1;
        for (spawnError.then((err) => {
          failed = !0, rec.info.error = { code: "spawn_failed", message: `could not start: ${redactSecrets(err.message)}`, hint: null };
        }); Date.now() < deadline; ) {
          if (failed || child.exitCode !== null || child.signalCode !== null || rec.info.status === "failed" || rec.info.status === "stopped") return "exited";
          if (await isPortAccepting(port3, 300))
            return child.exitCode === null && child.signalCode === null && !failed ? "ready" : "exited";
          await new Promise((r) => setTimeout(r, 250));
        }
        return "timeout";
      }
      onExit(rec, child, code, signal) {
        if (rec.child !== child || (rec.logs.flush(), rec.info.exitCode = code, rec.info.pid = null, this.stopTracking(rec), rec.stopping || rec.info.status === "stopped")) return;
        let wasStarting = rec.info.status === "starting";
        rec.info.status = "failed", rec.info.stoppedAt = (/* @__PURE__ */ new Date()).toISOString();
        let tail2 = rec.logs.read({ tail: 5, stream: "errors" }).map((l2) => l2.text).join(" | ").slice(0, 600);
        rec.info.error ??= {
          code: "exited",
          message: `the server ${wasStarting ? "exited before it listened" : "exited"} (code ${code ?? signal ?? "unknown"})${tail2 ? `: ${tail2}` : ""}`,
          hint: "see the server log"
        }, rec.logs.push("system", `exited with code ${code ?? signal ?? "unknown"}`), this.publish(rec);
      }
      startTracking(rec) {
        let snap = this.snapshotter;
        !snap || !rec.info.pid || (snap.acquire(), rec.holdsSnapshotter = !0, rec.trackTimer = setInterval(() => {
          this.track(rec);
        }, 3e3), rec.trackTimer.unref?.(), this.track(rec));
      }
      stopTracking(rec) {
        rec.trackTimer && (clearInterval(rec.trackTimer), rec.trackTimer = null), rec.holdsSnapshotter && (rec.holdsSnapshotter = !1, this.snapshotter?.release());
      }
      /**
       * Remember the tree's PIDs (with creation time) so orphans can be found at stop. S-50: only
       * processes reachable through parent links verified by creation time are recorded (a process
       * whose recorded parent pid was later reused by our tree is not ours), and only with a known
       * creation time.
       */
      async track(rec) {
        let snap = this.snapshotter, root2 = rec.child?.pid;
        if (!snap || !root2) return;
        let entries = await snap.tree([root2, ...rec.known.keys()]).catch(() => null);
        if (!entries) return;
        let byPid = new Map(entries.map((e10) => [e10.pid, e10])), parents = [], rootEntry = byPid.get(root2);
        rootEntry && rootEntry.createdMs > 0 && (rec.known.has(root2) || rec.known.set(root2, rootEntry.createdMs), parents.push(rootEntry));
        for (let [pid, createdMs] of rec.known) {
          if (pid === root2 || !(createdMs > 0)) continue;
          let live = byPid.get(pid);
          live && live.createdMs !== createdMs || parents.push({ pid, ppid: 0, createdMs, name: live?.name ?? "", commandLine: null });
        }
        for (let parent of parents)
          for (let d of verifiedDescendants(entries, parent).descendants)
            d.createdMs > 0 && !rec.known.has(d.pid) && rec.known.set(d.pid, d.createdMs);
      }
      /**
       * End our tree (S-50): the root through killProcessTree (snapshot, verified descendants,
       * identity-pinned kill; never `taskkill /T`), then any tracked descendant that survived, only
       * when its pid still carries the recorded creation time (checked and killed through one handle).
       * Unknown creation times are left alone and logged.
       */
      async endTree(rec) {
        let child = rec.child, root2 = child?.pid;
        if (!child || !root2) return;
        if (await this.track(rec), this.platform === "win32")
          await killProcessTree2(root2, { child, snapshotter: this.snapshotter, log: (m) => this.log(m) });
        else {
          try {
            process.kill(-root2, "SIGTERM");
          } catch {
          }
          if (!await waitForExit(child, 2e3))
            try {
              process.kill(-root2, "SIGKILL");
            } catch {
            }
        }
        await waitForExit(child, this.opts.stopTimeoutMs ?? 8e3);
        let snap = this.snapshotter;
        if (snap && rec.known.size > 0) {
          let alive = await snap.tree([...rec.known.keys()]).catch(() => null), targets = [];
          for (let e10 of alive ?? []) {
            if (e10.pid === root2) continue;
            let created3 = rec.known.get(e10.pid);
            if (created3 !== void 0) {
              if (!(created3 > 0) || !(e10.createdMs > 0)) {
                this.log(`orphan ${e10.pid} (${e10.name}) of server ${rec.info.name} left alone: creation time unknown`);
                continue;
              }
              created3 === e10.createdMs && targets.push(e10);
            }
          }
          targets.length > 0 && (this.log(`ending orphaned process(es) ${targets.map((e10) => `${e10.pid} (${e10.name})`).join(", ")} of server ${rec.info.name}`), snap.killIdentified && await snap.killIdentified(targets.map((e10) => ({ pid: e10.pid, createdMs: e10.createdMs }))).catch(() => null) || this.log(`orphans of server ${rec.info.name} left alone: identity-checked kill unavailable`));
        }
        this.stopTracking(rec);
      }
      /** Stop one server. Attached (url-only) servers are only forgotten, never ended (PREVIEW-19). */
      async stop(sessionId2, name40) {
        let rec = this.servers.get(keyOf2(sessionId2, name40));
        if (!rec) return null;
        if (rec.stopping)
          return await rec.stopping, { ...rec.info };
        if (rec.info.status !== "running" && rec.info.status !== "starting") return { ...rec.info };
        rec.stopping = (async () => {
          if (!rec.info.attached && rec.child) {
            rec.logs.push("system", "stopping"), await this.endTree(rec);
            let port3 = rec.info.port;
            if (port3) {
              let deadline = Date.now() + (this.opts.portReleaseTimeoutMs ?? 5e3), busy = await (this.opts.portInUse ?? isPortInUse)(port3);
              for (; busy && Date.now() < deadline; )
                await new Promise((r) => setTimeout(r, 150)), busy = await (this.opts.portInUse ?? isPortInUse)(port3);
              rec.info.portStillInUse = busy, busy && rec.logs.push("system", `port ${port3} is still in use after stop (another process holds it)`);
            }
          } else
            rec.logs.push("system", "preview detached; the server you started keeps running");
          rec.info.status = "stopped", rec.info.pid = null, rec.info.stoppedAt = (/* @__PURE__ */ new Date()).toISOString(), this.publish(rec);
        })();
        try {
          await rec.stopping;
        } finally {
          rec.stopping = null;
        }
        return { ...rec.info };
      }
      /** Dev servers menu "Stop all" (one session) or backend shutdown / archive (all or one session). */
      async stopAll(sessionId2) {
        let targets = [...this.servers.values()].filter((r) => (sessionId2 === void 0 || r.ctx.sessionId === sessionId2) && (r.info.status === "running" || r.info.status === "starting"));
        return Promise.all(targets.map((r) => this.stop(r.ctx.sessionId, r.info.name).then((i) => i)));
      }
      /** Drop finished entries of a session (after archive). */
      forget(sessionId2) {
        for (let [k2, r] of this.servers) r.ctx.sessionId === sessionId2 && r.info.status !== "running" && r.info.status !== "starting" && this.servers.delete(k2);
      }
      async shutdown() {
        await this.stopAll();
      }
    };

export { ANSI_RE2, LOG_LINE_MAX, LOG_MAX_LINES, LogBuffer, PreviewServerManager, isLoopbackUrl2, keyOf2, stripAnsi2, summarizeIssues, urlPort };
