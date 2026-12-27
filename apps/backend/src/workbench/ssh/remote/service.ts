// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_MODES } from "../../contracts/auth";
import { removeEngineSessionsScript, removedCount } from "../../engine-files";
import { isPackagedRelease } from "../../../utils/provider-lock";
import { WorkbenchError } from "../../errors";
import { buildNativeAskpass } from "../askpass-native";
import { AskpassBroker, writeAskpassLauncher } from "../askpass";
import { detectOpenSshClient } from "../client-detect";
import { SshFailure } from "../errors";
import { FOLDER_RESTRICTED_HINT, normalizeFolderAllowlist, remoteFolderVerdict } from "../folder-policy";
import { ensureRemoteNodeRuntime } from "../node-install";
import { hostKeyAnswer } from "../prompts";
import { attribution, redactRemoteLog, remoteLogPaths } from "./attribution";
import { mcpPlacements, remoteCapabilities } from "./capabilities";
import { leftoverProcesses, parsePs } from "./helper/process-info";
import { policyHostsFor } from "./host-policy";
import { REMOVE_REMOTE_FOLDER_SCRIPT, ensureHelperInstalled } from "./install-helper";
import { layoutDescription } from "./layout";
import { helperUpgradePlan, runLongTaskCheck } from "./lifecycle";
import { HelperLink } from "./link";
import { buildRestrictedPreview, isHtmlPath } from "./preview";
import { remoteHostCommand } from "./protocol";
import { RemoteSshRunner } from "./remote-runner";
import { remoteSessionSpec } from "./remote-spec";
import { RemoteWorkspace } from "./remote-workspace";
import { RemoteSessionStore } from "./store";
import { remoteTerminalPlan } from "./terminal";
import { resolveWorktreeLocation } from "./worktree-location";
import { remoteConfigDir } from "../runner";
import { execSshG, openSshEndpoint, resolveSshConfig } from "../ssh-config";
import { connectPlan } from "../timeouts";
import { OpenSshTransport, sshChildEnv } from "../transport";

import net6 from "node:net";
import path100 from "node:path";
import { randomUUID as randomUUID21 } from "node:crypto";
function createSshRemoteService(opts) {
  let platform2 = opts.platform ?? process.platform, env2 = opts.env ?? process.env, store2 = new RemoteSessionStore(opts.db), hosts = /* @__PURE__ */ new Map(), broker = null, launcher = opts.askpassLauncher ?? null, log2 = (line) => opts.log?.(`[ssh-remote] ${line}`), allowRememberPassword = opts.allowRememberPassword;
  if (typeof allowRememberPassword != "function") throw new WorkbenchError("INTERNAL", "createSshRemoteService needs allowRememberPassword (POLICY-04)");
  let modelTunnel = opts.modelTunnel ? () => {
    let t2 = opts.modelTunnel();
    return t2 && Number.isInteger(t2.port) && t2.port > 0 && t2.port < 65536 ? net6.connect({ host: "127.0.0.1", port: t2.port }) : null;
  } : null, folderAllowlist = (accountId) => normalizeFolderAllowlist(opts.folderAllowlist?.(accountId) ?? null), foldersRestricted = (accountId) => opts.foldersRestricted?.(accountId) ?? folderAllowlist(accountId) !== null;
  function attention(h, reason) {
    try {
      opts.onUserAttention?.({ accountId: h.accountId, connectionId: h.connection.id, kind: reason });
    } catch (err) {
      log2(`attention hook failed: ${err.message}`);
    }
    let attentionId = randomUUID21();
    for (let session of h.runner?.sessions ?? []) opts.publish?.(h.accountId, session.workbenchSessionId, "remote.attention", { reason, attentionId });
  }
  async function defaultOpenTransport(ctx) {
    let detection = await detectOpenSshClient({ platform: platform2, env: env2 }), chosen = detection.chosen;
    if (!chosen) throw new SshFailure("OPENSSH_CLIENT_MISSING", detection.logLine, { params: { host: ctx.connection.sshHost } });
    let runG = execSshG(chosen.path, sshChildEnv(env2)), resolved = await resolveSshConfig(runG, ctx.connection), endpoint = openSshEndpoint(ctx.connection, resolved), policyHosts = await policyHostsFor(runG, endpoint);
    if (await checkHostPolicy(ctx.accountId, policyHosts), platform2 === "win32" && !launcher && (opts.askpassBuild ?? !isPackagedRelease()) && (launcher = await buildNativeAskpass(path100.join(opts.dataDir, "workbench", "ssh", "askpass"), { env: env2 })), platform2 === "win32" && launcher?.kind !== "executable")
      throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Windows needs an executable askpass launcher", { hint: "ssh_askpass_unavailable" });
    broker || (broker = new AskpassBroker(), await broker.start()), launcher ??= writeAskpassLauncher(path100.join(opts.dataDir, "workbench", "ssh", "askpass-remote"), { runtime: opts.askpassRuntime ?? process.execPath, platform: platform2 });
    let plan = connectPlan({ configured: resolved.connectTimeout, platform: platform2, viaJumpOrProxy: endpoint.viaJumpOrProxy, maxSessionsOne: ctx.connection.maxSessionsOne, automatic: !0 }), transport = new OpenSshTransport({
      command: chosen.path,
      endpoint,
      plan,
      interactive: !1,
      baseEnv: await opts.proxyCommandEnv?.() ?? env2,
      platform: platform2,
      clock: opts.clock,
      askpass: { broker, launcher, onPrompt: ctx.onPrompt },
      log: ctx.log
    }), [maj = 0, min3 = 0] = chosen.version ?? [];
    return {
      transport,
      endpoint,
      clientPath: chosen.path,
      interactionDetectable: !(platform2 === "win32" && endpoint.jumps.length > 0),
      policyHosts,
      kiPrefixed: maj > 8 || maj === 8 && min3 >= 7
    };
  }
  async function checkHostPolicy(accountId, hosts2) {
    if (opts.hostPolicy)
      for (let h of hosts2) {
        let r = await opts.hostPolicy(accountId, h);
        if (!r.allowed) throw new SshFailure("HOST_NOT_ALLOWED", r.reason, { params: { host: h.hostname, role: h.role } });
      }
  }
  function bump(h) {
    h.rev++;
    for (let w of h.waiters) w();
    h.waiters.clear();
  }
  function connectionOf(accountId, id) {
    let c10 = opts.ssh.store.getConnection(accountId, id);
    if (!c10) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh connection", { hint: "ssh_connection_not_found" });
    return c10;
  }
  function environmentOf(accountId, id) {
    let e10 = opts.ssh.store.getEnvironment(accountId, id);
    if (!e10) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh environment", { hint: "ssh_environment_not_found" });
    if (!e10.folderTrusted) throw new WorkbenchError("FORBIDDEN", "SSH folder is not trusted");
    return e10;
  }
  function promptHandler(h) {
    return async (req2) => {
      let p = req2.prompt;
      if (p.kind === "host_key_new")
        return log2(`unexpected host key question for ${p.host ?? "?"}; refused`), { answer: hostKeyAnswer(!1) };
      if (h.autoCancelPrompts) return { cancel: !0 };
      if (allowRememberPassword(h.accountId) && h.opened?.kiPrefixed !== !1 && req2.role !== "other" && p.kind === "password" && p.user && p.host) {
        let slot = `${req2.key}|${p.user}@${p.host}`;
        if (!h.answeredSecrets.has(slot)) {
          let pw2 = opts.ssh.store.recallPassword(h.accountId, h.connection.id, `${p.user}@${p.host}`);
          if (pw2 !== null)
            return h.answeredSecrets.add(slot), { answer: pw2 };
        }
      }
      return h.link.reconnect.promptRaised(), attention(h, "prompt"), await new Promise((resolve10) => {
        let id = `rp-${++promptSeq}`, timer = setTimeout(() => {
          h.pendingPrompt?.id === id && (h.pendingPrompt = null, h.link.reconnect.promptUnanswered(), bump(h), resolve10({ cancel: !0 }));
        }, opts.promptTimeoutMs ?? 12e4);
        h.pendingPrompt = {
          id,
          kind: p.kind,
          text: p.text,
          host: p.host ?? null,
          user: p.user ?? null,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          resolve: (a) => {
            clearTimeout(timer), resolve10(a);
          }
        }, bump(h);
      });
    };
  }
  async function ensureTransport(h) {
    return h.opened ? h.opened : (h.opening ??= (opts.openTransport ?? defaultOpenTransport)({ accountId: h.accountId, connection: h.connection, onPrompt: promptHandler(h), log: log2 }).then((o) => (h.opened = o, h.link.reconnect.setInteractionDetectable(o.interactionDetectable), o)).finally(() => {
      h.opening = null;
    }), h.opening);
  }
  async function onHello(h, hello, call) {
    let c10 = call, plan = helperUpgradePlan(hello), recovering = !h.wasConnected && plan.action === "replace_now" && hello.sessions.length > 0 && store2.liveSessions(h.accountId).some((row) => hello.sessions.some((s) => s.id === row.helperSession && s.nonce === row.nonce));
    if (plan.action === "replace_now" && h.helperChecked && !recovering)
      throw store2.audit(h.accountId, "helper_replace", { connectionId: h.connection.id, detail: `${plan.from} -> ${plan.to}` }), await c10("shutdown", void 0, [{ reason: "replace" }]), new WorkbenchError("ENGINE_START_FAILED", "remote helper is being replaced", { hint: "ssh_helper_replacing" });
    for (let row of store2.cleanupPending(h.accountId, h.connection.id))
      try {
        await c10("kill", row.helperSession), store2.setState(h.accountId, row.sessionId, "closed", "archived"), store2.audit(h.accountId, "session_archive", { connectionId: h.connection.id, sessionId: row.sessionId, detail: "remote process ended at reconnect" });
      } catch (err) {
        log2(`pending cleanup failed: ${err.message}`);
      }
    store2.audit(h.accountId, h.wasConnected ? "reconnect" : "connect", { connectionId: h.connection.id, detail: `helper ${hello.helper} pid ${hello.daemon.pid} user ${hello.user ?? "?"}` }), h.wasConnected = !0, h.homes = null;
  }
  function host(accountId, connectionId) {
    let key = `${accountId}\0${connectionId}`, existing = hosts.get(key);
    if (existing) return existing;
    let connection = connectionOf(accountId, connectionId), clientId = store2.clientId(), h = {};
    return Object.assign(h, {
      accountId,
      connection,
      label: connection.sshHost,
      opened: null,
      opening: null,
      helperChecked: !1,
      pendingPrompt: null,
      autoCancelPrompts: !1,
      answeredSecrets: /* @__PURE__ */ new Set(),
      rev: 1,
      waiters: /* @__PURE__ */ new Set(),
      wasConnected: !1,
      manualReported: !1,
      homes: null
    }), h.link = new HelperLink({
      clock: opts.clock,
      reconnect: opts.reconnect,
      log: log2,
      modelTunnel,
      openChannel: async () => {
        let o = await ensureTransport(h);
        if (o.policyHosts && await checkHostPolicy(accountId, o.policyHosts), !h.helperChecked) {
          let bundle = await opts.helperBundle?.();
          bundle && (await ensureRemoteNodeRuntime({ transport: o.transport, host: h.connection.sshHost, cacheDir: path100.join(opts.dataDir, "workbench", "ssh") }), await ensureHelperInstalled(o.transport, bundle)), h.helperChecked = !0;
        }
        return o.transport.open(remoteHostCommand(clientId));
      },
      onHello: (hello, call) => onHello(h, hello, call),
      onState: (s) => {
        let stopped = s.reconnect.phase === "manual" && s.reconnect.manualReason !== "cancelled_by_user";
        stopped && !h.manualReported && attention(h, s.reconnect.lastError?.code.startsWith("HOST_KEY") ? "host_key" : "cannot_reconnect"), h.manualReported = stopped, !s.connected && s.disconnectedAt && h.wasConnected && store2.audit(accountId, "disconnect", { connectionId });
        for (let session of h.runner.sessions)
          opts.publish?.(accountId, session.workbenchSessionId, "remote.connection", {
            phase: s.reconnect.phase,
            attempts: s.reconnect.attempts,
            nextAttemptAt: s.reconnect.nextAttemptAt
          });
        bump(h);
      }
    }), h.runner = new RemoteSshRunner({
      link: h.link,
      hostLabel: connection.sshHost,
      store: store2,
      connectionId,
      policy: opts.policy,
      keyProxy: opts.keyProxy,
      publish: opts.publish,
      log: log2,
      allowedFolders: folderAllowlist,
      // S-28 / S-32: a lease instead of any key; only remote-approved / remote-allowed MCP servers.
      mapSpec: (spec) => remoteSessionSpec(spec)
    }), hosts.set(key, h), h;
  }
  function hostByEnvironment(accountId, environmentId) {
    let e10 = environmentOf(accountId, environmentId);
    return { h: host(accountId, e10.connectionId), env: e10 };
  }
  async function connected(h) {
    await h.link.ensureConnected();
  }
  async function homesOf(h) {
    if (h.homes) return h.homes;
    let f = await h.link.call("facts");
    return h.homes = [typeof f.home == "string" ? f.home : null, typeof f.homeReal == "string" ? f.homeReal : null], h.homes;
  }
  async function assertFolderAllowed(h, folder, o) {
    let allowlist = folderAllowlist(h.accountId);
    if (allowlist === null) return;
    let verdict = remoteFolderVerdict(folder, allowlist, h.homes ?? []);
    if (verdict === "unknown" && o.connect && (await connected(h), verdict = remoteFolderVerdict(folder, allowlist, await homesOf(h))), verdict === "refused" || verdict === "unknown" && o.connect)
      throw new WorkbenchError("FORBIDDEN", "your organization does not allow this remote folder", { hint: FOLDER_RESTRICTED_HINT, detail: folder });
  }
  function status2(h) {
    let sessions = [...h.runner.sessions].map((s) => ({ sessionId: s.workbenchSessionId, ...s.snapshot() })), p = h.pendingPrompt;
    return {
      rev: h.rev,
      connectionId: h.connection.id,
      hostLabel: h.label,
      link: structuredClone(h.link.state),
      pendingPrompt: p ? { id: p.id, kind: p.kind, text: p.text, host: p.host, user: p.user, createdAt: p.createdAt } : null,
      sessions: sessions.map((s) => ({ sessionId: s.sessionId, phase: s.phase, queued: s.queued, held: s.held, pending: s.pending })),
      cleanupPending: store2.cleanupPending(h.accountId, h.connection.id).length
    };
  }
  async function remoteExec(h, script) {
    return (await (await ensureTransport(h)).transport.exec("/bin/sh -s", { stdin: script, timeoutMs: 6e4 })).stdout;
  }
  async function remoteOs(h) {
    await connected(h);
    let f = await h.link.call("facts");
    return f.platform === "darwin" ? "darwin" : f.platform === "win32" ? "windows" : "linux";
  }
  let service2 = {
    store: store2,
    clientId: () => store2.clientId(),
    async runnerFor(accountId, environmentId) {
      let { h, env: e10 } = hostByEnvironment(accountId, environmentId);
      return await assertFolderAllowed(h, e10.remoteFolder, { connect: !1 }), h.runner;
    },
    /** What the engine over there kept of these conversations. Never connects for it. */
    async removeEngineSessions(accountId, environmentId, ids) {
      let { h } = hostByEnvironment(accountId, environmentId);
      if (!h.link.connected) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "the SSH machine is not connected", { hint: "ssh_not_connected" });
      removedCount(await remoteExec(h, removeEngineSessionsScript(AUTH_MODES.map((mode) => remoteConfigDir(accountId, mode).slice(2)), ids)));
    },
    hostStatus: (accountId, connectionId) => status2(host(accountId, connectionId)),
    waitHostStatus(accountId, connectionId, afterRev, timeoutMs) {
      let h = host(accountId, connectionId);
      return h.rev > afterRev ? Promise.resolve(status2(h)) : new Promise((resolve10) => {
        let t2 = setTimeout(() => {
          h.waiters.delete(wake), resolve10(status2(h));
        }, Math.min(Math.max(timeoutMs, 0), 3e4)), wake = () => {
          clearTimeout(t2), resolve10(status2(h));
        };
        h.waiters.add(wake);
      });
    },
    async retry(accountId, connectionId) {
      let h = host(accountId, connectionId);
      try {
        await h.link.ensureConnected();
      } catch (err) {
        log2(`retry failed: ${err.message}`);
      }
      return status2(h);
    },
    setAutoReconnect(accountId, connectionId, enabled) {
      let h = host(accountId, connectionId);
      return enabled ? h.link.reconnect.enableAuto() : h.link.reconnect.cancelAuto(), status2(h);
    },
    answerPrompt(accountId, connectionId, promptId, input2) {
      let h = host(accountId, connectionId), p = h.pendingPrompt;
      return !p || p.id !== promptId ? !1 : (h.pendingPrompt = null, input2.cancel || typeof input2.answer != "string" ? (h.link.reconnect.promptUnanswered(), p.resolve({ cancel: !0 })) : (h.link.reconnect.promptAnswered(), p.resolve({ answer: input2.answer })), bump(h), !0);
    },
    async retryHeld(accountId, sessionId2, messageId) {
      for (let h of hosts.values())
        if (h.accountId === accountId) {
          for (let s of h.runner.sessions) if (s.workbenchSessionId === sessionId2) return s.retryHeld(messageId);
        }
      return 0;
    },
    userActive() {
      for (let h of hosts.values()) h.link.reconnect.userActive();
    },
    prepareAppQuit() {
      for (let h of hosts.values()) h.runner.prepareAppQuit();
    },
    async longTaskCheck(accountId, environmentId) {
      let { h } = hostByEnvironment(accountId, environmentId);
      return await connected(h), runLongTaskCheck({
        loginWithoutPrompt: async () => {
          let o = await ensureTransport(h);
          h.autoCancelPrompts = !0;
          try {
            let r = await o.transport.exec("echo FLUXGATE_READY", { timeoutMs: 6e4 });
            return { ok: /FLUXGATE_READY/.test(r.stdout), reason: null };
          } catch (err) {
            return { ok: !1, reason: err instanceof SshFailure ? err.code : err.message };
          } finally {
            h.autoCancelPrompts = !1;
          }
        },
        call: (op2, args) => h.link.call(op2, void 0, args),
        dropAndReconnect: async () => {
          await h.link.drop();
          for (let i = 0; i < 100 && h.link.connected; i++) await new Promise((r) => setTimeout(r, 20));
          await h.link.ensureConnected();
        },
        hello: () => h.link.hello,
        authMode: "fluxgate"
      });
    },
    async processes(accountId, connectionId) {
      let h = host(accountId, connectionId);
      await connected(h);
      let st2 = await h.link.call("status"), lo2 = await h.link.call("leftovers");
      return { status: st2, leftovers: lo2 };
    },
    async cleanup(accountId, connectionId, o) {
      let h = host(accountId, connectionId);
      await connected(h);
      let st2 = await h.link.call("status");
      h.runner.prepareAppQuit(), h.link.reconnect.cancelAuto(), await h.link.call("shutdown", void 0, [{ reason: "shutdown" }]);
      for (let i = 0; i < 250 && h.link.connected; i++) await new Promise((r) => setTimeout(r, 20));
      store2.audit(accountId, "cleanup", { connectionId, detail: `sessions ${st2.sessions.length}` });
      let ps2 = parsePs(await remoteExec(h, `echo FLUXGATE_READY
ps -u "$(id -un)" -o pid=,ppid=,user=,args= 2>/dev/null
`)), lo2 = leftoverProcesses(ps2, null, /* @__PURE__ */ new Set()), others = Number(/FLUXGATE_OTHERS=(\d+)/.exec(await remoteExec(h, [
        "echo FLUXGATE_READY",
        "n=0",
        `for f in "$HOME"/.fluxgate/remote/run/*/daemon.json; do [ -f "$f" ] || continue; case "$f" in */${store2.clientId()}/*) continue;; esac`,
        `  p=$(sed -n 's/.*"pid":\\([0-9]*\\).*/\\1/p' "$f"); if [ -n "$p" ] && kill -0 "$p" 2>/dev/null; then n=$((n+1)); fi`,
        "done",
        "echo FLUXGATE_OTHERS=$n",
        ""
      ].join(`
`)))?.[1] ?? "0"), folderRemoved = !1;
      return o.removeFolder && others === 0 && (folderRemoved = /FLUXGATE_REMOVED|FLUXGATE_NOTHING/.test(await remoteExec(h, REMOVE_REMOTE_FOLDER_SCRIPT))), { stoppedSessions: st2.sessions.length, leftovers: { ours: lo2.ours, othersCount: lo2.others.length }, folderRemoved, otherComputers: others };
    },
    async logsInfo(accountId, connectionId) {
      let h = host(accountId, connectionId);
      return await connected(h), { paths: remoteLogPaths(store2.clientId()), sizes: await h.link.call("logs.info") };
    },
    async downloadLog(accountId, connectionId, which, confirmed) {
      if (!confirmed) throw new WorkbenchError("INVALID_COMMAND", "the user must choose to download the remote log", { hint: "ssh_log_confirm" });
      let h = host(accountId, connectionId);
      await connected(h);
      let got2 = await h.link.call("logs.read", void 0, [{ which }]);
      if (!got2) return null;
      let facts = await h.link.call("facts");
      return store2.audit(accountId, "logs_download", { connectionId, detail: which }), { ...got2, content: redactRemoteLog(got2.content, { home: facts.home, user: facts.user, hosts: [h.opened?.endpoint?.hostname, h.connection.sshHost] }) };
    },
    async workspace(accountId, environmentId) {
      let { h, env: e10 } = hostByEnvironment(accountId, environmentId);
      return await connected(h), await assertFolderAllowed(h, e10.remoteFolder, { connect: !0 }), new RemoteWorkspace({ host: h.label, folder: e10.remoteFolder, call: (op2, args) => h.link.call(op2, void 0, args), allowedFolders: folderAllowlist(accountId) });
    },
    async preview(accountId, environmentId, filePath, scripts = !1) {
      let ws2 = await service2.workspace(accountId, environmentId);
      if (!isHtmlPath(filePath)) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "only HTML files are previewed in SSH sessions", { hint: "ssh_preview_html_only" });
      let r = await ws2.read(filePath, { maxBytes: 5242880 });
      return buildRestrictedPreview({ content: r.content, path: filePath, truncated: r.truncated, scriptsAllowed: scripts === !0 && !opts.previewScriptsDisabled?.(accountId) });
    },
    async exportFile(accountId, environmentId, filePath) {
      return { base64: (await (await service2.workspace(accountId, environmentId)).read(filePath, { maxBytes: 5242880, encoding: "base64" })).content, name: filePath.split("/").pop() ?? "preview.html", warning: "export_runs_scripts_and_network" };
    },
    async capabilities(accountId, environmentId, o = {}) {
      let { h, env: e10 } = hostByEnvironment(accountId, environmentId), os19 = await remoteOs(h), facts = await h.link.call("facts");
      return remoteCapabilities({
        os: os19,
        shell: os19 === "windows" ? "unknown" : "posix",
        cwd: e10.remoteFolder,
        home: facts.home ?? "/",
        client: "openssh",
        usesWorktree: o.usesWorktree ?? !1,
        foldersRestricted: foldersRestricted(accountId),
        previewScriptsDisabled: opts.previewScriptsDisabled?.(accountId) ?? !1
      });
    },
    async mcp(accountId, environmentId, desktopServers = []) {
      let { h, env: e10 } = hostByEnvironment(accountId, environmentId);
      await connected(h), await assertFolderAllowed(h, e10.remoteFolder, { connect: !0 });
      let servers = await h.link.call("mcp.list", void 0, [e10.remoteFolder]);
      return { servers, placements: mcpPlacements(servers, desktopServers) };
    },
    async skills(accountId, connectionId) {
      let h = host(accountId, connectionId);
      return await connected(h), h.link.call("skills.list");
    },
    async syncSkills(accountId, connectionId, authMode, approved) {
      let h = host(accountId, connectionId);
      return await connected(h), h.link.call("skills.sync", void 0, [{ configDir: remoteConfigDir(accountId, authMode), approved }]);
    },
    async plugins(accountId, connectionId, op2, args = []) {
      let h = host(accountId, connectionId);
      return await connected(h), h.link.call(`plugins.${op2}`, void 0, args);
    },
    async terminalPlan(accountId, environmentId, remoteCwd) {
      let { h, env: e10 } = hostByEnvironment(accountId, environmentId), os19 = await remoteOs(h);
      await assertFolderAllowed(h, e10.remoteFolder, { connect: !0 }), remoteCwd !== void 0 && await assertFolderAllowed(h, remoteCwd, { connect: !0 });
      let o = h.opened;
      return o?.policyHosts && await checkHostPolicy(accountId, o.policyHosts), remoteTerminalPlan({ clientPath: o?.clientPath ?? null, endpoint: o?.endpoint ?? null, remoteCwd: remoteCwd ?? e10.remoteFolder, remoteOs: os19, baseEnv: env2 });
    },
    async attribution(accountId, connectionId) {
      let h = host(accountId, connectionId);
      await connected(h);
      let ps2 = parsePs(await remoteExec(h, `echo FLUXGATE_READY
ps -A -o pid=,ppid=,user=,args= 2>/dev/null
`)), ep2 = h.opened?.endpoint ?? { user: null, hostname: h.connection.sshHost, effectivePort: h.connection.port ?? 22 };
      return { ...attribution({ endpoint: ep2, hello: h.link.hello, processes: ps2, maxSessionsOne: h.connection.maxSessionsOne }), audit: store2.auditTrail(accountId, connectionId, 100) };
    },
    layout: () => layoutDescription(store2.clientId()),
    async worktreeLocation(accountId, connectionId, input2) {
      let h = host(accountId, connectionId), os19 = await remoteOs(h), facts = await h.link.call("facts");
      return resolveWorktreeLocation({
        projectRoot: input2.projectRoot,
        home: facts.home ?? "/",
        connectionFolder: h.connection.worktreeFolder,
        approvedRemoteSetting: input2.approvedRemoteSetting,
        remoteOs: os19,
        foldersRestricted: foldersRestricted(accountId)
      });
    },
    // Not gated by the managed folder restriction: archiving a session whose folder became disallowed
    // must keep working (an archive never touches the remote folder; this only reads git status).
    async uncommitted(accountId, environmentId, cwd) {
      let { h } = hostByEnvironment(accountId, environmentId);
      return await connected(h), await h.link.call("git.status", void 0, [cwd]);
    },
    async dispose() {
      for (let h of hosts.values())
        h.pendingPrompt?.resolve({ cancel: !0 }), await h.link.dispose(), await h.opened?.transport.dispose().catch(() => {
        });
      hosts.clear(), await broker?.close(), broker = null;
    }
  };
  return service2;
}
let promptSeq;





























    promptSeq = 0;

export { createSshRemoteService, promptSeq };
