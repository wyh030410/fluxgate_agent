// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../../utils/provider-lock";
import { WorkbenchError } from "../errors";
import { buildNativeAskpass } from "./askpass-native";
import { AskpassBroker, writeAskpassLauncher } from "./askpass";
import { loadBuiltinDriver } from "./builtin-client";
import { detectOpenSshClient } from "./client-detect";
import { ConnectAttempt } from "./connect-flow";
import { SshFailure, isSshFailure } from "./errors";
import { FOLDER_RESTRICTED_HINT, normalizeFolderAllowlist, remoteFolderVerdict } from "./folder-policy";
import { removeKnownHostLine } from "./known-hosts";
import { REMOTE_DIAG_COMMAND, parseRemoteProxyVars, remoteProxyDiagScript, remote_diag_exports } from "./network/remote-diag";
import { REMOTE_HOST_COMMAND, SshRunner } from "./runner";
import { execSshG } from "./ssh-config";
import { SshStore } from "./store";
import { OpenSshTransport, sshChildEnv } from "./transport";

import path54 from "node:path";
function createSshService(opts) {
  let platform2 = opts.platform ?? process.platform, env2 = opts.env ?? process.env, allowRememberPassword = opts.allowRememberPassword;
  if (typeof allowRememberPassword != "function") throw new WorkbenchError("INTERNAL", "createSshService needs allowRememberPassword (POLICY-04)");
  let store2 = new SshStore(opts.db, { ...opts.store, savedPasswordsAllowed: allowRememberPassword }), attempts = /* @__PURE__ */ new Map(), ttl = opts.attemptTtlMs ?? 10 * 6e4, broker = null, launcher = opts.askpassLauncher ?? null, detection = null, detectClient = opts.detectClient ?? (() => (detection ??= detectOpenSshClient({ platform: platform2, env: env2 }), detection)), sshG = opts.sshG ?? ((clientPath) => execSshG(clientPath, sshChildEnv(env2)));
  async function defaultAskpassLauncher() {
    let dir = path54.join(opts.dataDir, "workbench", "ssh", "askpass");
    if (platform2 !== "win32") return writeAskpassLauncher(dir, { runtime: opts.askpassRuntime ?? process.execPath, platform: platform2 });
    if (!(opts.askpassBuild ?? !isPackagedRelease()))
      throw new SshFailure("ASKPASS_UNAVAILABLE", "no askpass launcher configured for this build", { params: { platform: platform2 } });
    return buildNativeAskpass(dir, { env: env2 });
  }
  async function defaultTransport(ctx) {
    return broker || (broker = new AskpassBroker(), await broker.start()), launcher ??= await defaultAskpassLauncher(), new OpenSshTransport({
      command: ctx.clientPath,
      endpoint: ctx.endpoint,
      plan: ctx.plan,
      interactive: ctx.interactive,
      baseEnv: await opts.proxyCommandEnv?.() ?? env2,
      platform: platform2,
      askpass: { broker, launcher, onPrompt: ctx.onPrompt },
      log: ctx.log
    });
  }
  function sweep() {
    let now5 = Date.now();
    for (let [id, e10] of attempts)
      e10.expires !== null && e10.expires < now5 && (attempts.delete(id), e10.attempt.dispose());
  }
  function entry2(accountId, attemptId) {
    sweep();
    let e10 = attempts.get(attemptId);
    if (!e10 || e10.accountId !== accountId) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh attempt", { hint: "ssh_attempt_not_found" });
    return e10;
  }
  function connection(accountId, id) {
    let c10 = store2.getConnection(accountId, id);
    if (!c10) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh connection", { hint: "ssh_connection_not_found" });
    return c10;
  }
  let service2 = {
    store: store2,
    listConnections: (accountId) => store2.listConnections(accountId),
    addConnection: (accountId, form) => store2.addConnection(accountId, form),
    updateConnection: (accountId, id, form) => store2.updateConnection(accountId, id, form),
    deleteConnection: (accountId, id) => store2.deleteConnection(accountId, id),
    listEnvironments: (accountId) => store2.listEnvironments(accountId),
    deleteEnvironment: (accountId, id) => store2.deleteEnvironment(accountId, id),
    startAttempt(accountId, connectionId, o = {}) {
      sweep();
      let conn = connection(accountId, connectionId);
      allowRememberPassword(accountId) || store2.requireReconsent(accountId);
      let attempt = new ConnectAttempt({
        accountId,
        connection: conn,
        store: store2,
        platform: platform2,
        detectClient,
        sshG,
        createTransport: opts.createTransport ?? defaultTransport,
        builtinAvailable: opts.builtinAvailable ?? (async () => await loadBuiltinDriver() !== null),
        install: { cacheDir: path54.join(opts.dataDir, "workbench", "ssh", "deploy-cache"), ...opts.install },
        allowRememberPassword,
        hostPolicy: opts.hostPolicy,
        expectFingerprint: o.expectFingerprint ?? null,
        log: opts.log
      }), e10 = { accountId, attempt, expires: null };
      return attempts.set(attempt.state.id, e10), attempt.run().then(() => {
        e10.expires = Date.now() + ttl;
      }), structuredClone(attempt.state);
    },
    getAttempt: (accountId, attemptId) => structuredClone(entry2(accountId, attemptId).attempt.state),
    waitAttempt: (accountId, attemptId, afterRev, timeoutMs) => entry2(accountId, attemptId).attempt.waitForChange(afterRev, Math.min(Math.max(timeoutMs, 0), 3e4)).then((s) => structuredClone(s)),
    answerPrompt: (accountId, attemptId, promptId, input2) => entry2(accountId, attemptId).attempt.answerPrompt(promptId, input2),
    async cancelAttempt(accountId, attemptId) {
      await entry2(accountId, attemptId).attempt.cancel();
    },
    async trustChangedKey(accountId, attemptId, input2) {
      let e10 = entry2(accountId, attemptId), f = e10.attempt.state.failure;
      if (!f || f.code !== "HOST_KEY_CHANGED") throw new WorkbenchError("INVALID_COMMAND", "no changed host key to review", { hint: "ssh_no_changed_key" });
      if (!input2.confirmedIndependentCheck) throw new WorkbenchError("INVALID_COMMAND", "confirm the fingerprint was checked independently first", { hint: "ssh_confirm_check" });
      let fingerprint3 = String(f.params.fingerprint ?? ""), offending = parseOffending(typeof f.params.offending == "string" ? f.params.offending : null, f.detail), conn = connection(accountId, e10.attempt.state.connectionId), ep2 = e10.attempt.resolvedEndpoint;
      if (!fingerprint3 || !offending.length || !ep2)
        throw new SshFailure("HOST_KEY_UNVERIFIABLE", "the new key cannot be shown", { params: { host: conn.sshHost } }).toWorkbenchError();
      for (let o of offending) {
        let r = removeKnownHostLine({ file: o.file, line: o.line, host: ep2.hostname, port: ep2.effectivePort, keyType: o.keyType, confirmedIndependentCheck: !0 });
        if (!r.ok && !removeKnownHostLine({ file: o.file, line: o.line, host: ep2.destination, port: ep2.effectivePort, keyType: o.keyType, confirmedIndependentCheck: !0 }).ok)
          throw new SshFailure("HOST_KEY_UNVERIFIABLE", `saved key line not removed: ${r.reason}`, { params: { host: conn.sshHost } }).toWorkbenchError();
      }
      return service2.startAttempt(accountId, conn.id, { expectFingerprint: fingerprint3 });
    },
    async createEnvironment(accountId, input2) {
      let e10 = entry2(accountId, input2.attemptId);
      if (e10.attempt.state.phase !== "ready") throw new WorkbenchError("SESSION_BUSY", "connect and check the host key first", { hint: "ssh_not_ready" });
      if (!input2.folderTrusted) throw new WorkbenchError("INVALID_COMMAND", "the folder must be trusted first", { hint: "ssh_folder_not_trusted" });
      let check3;
      try {
        check3 = await e10.attempt.checkFolder(input2.remoteFolder);
      } catch (err) {
        throw isSshFailure(err) ? err.toWorkbenchError() : err;
      }
      if (!check3.exists) throw new WorkbenchError("PROJECT_DIR_INVALID", "remote folder not found", { hint: "ssh_folder_missing", detail: input2.remoteFolder });
      let allowlist = normalizeFolderAllowlist(opts.folderAllowlist?.(accountId) ?? null);
      if (remoteFolderVerdict(check3.absolute ?? "", allowlist, [check3.home, check3.homeReal]) !== "allowed")
        throw new WorkbenchError("FORBIDDEN", "your organization does not allow this remote folder", { hint: FOLDER_RESTRICTED_HINT, detail: check3.absolute ?? input2.remoteFolder });
      return store2.addEnvironment(accountId, { connectionId: e10.attempt.state.connectionId, remoteFolder: check3.absolute ?? input2.remoteFolder, name: input2.name, folderTrusted: !0 });
    },
    clientDiagnostics: () => detectClient(),
    // C6 (W6-SSH-NETWORK SSH-08, S-65): the fixed diagnosis script over the connected transport's exec
    // channel, on stdin; the variable names are ours, never taken from the request.
    async diagnoseRemoteProxy(accountId, connectionId) {
      let transport = [...attempts.values()].find((x2) => x2.accountId === accountId && x2.attempt.state.connectionId === connectionId && x2.attempt.state.phase === "ready")?.attempt.activeTransport;
      if (!transport) throw new WorkbenchError("SESSION_BUSY", "connect to the machine first", { hint: "ssh_not_ready" });
      let { REMOTE_DIAG_COMMAND: REMOTE_DIAG_COMMAND2, remoteProxyDiagScript: remoteProxyDiagScript2, parseRemoteProxyVars: parseRemoteProxyVars2 } = await Promise.resolve().then(() => (init_remote_diag(), remote_diag_exports)), result2 = await transport.exec(REMOTE_DIAG_COMMAND2, { stdin: remoteProxyDiagScript2(), timeoutMs: 1e4, phase: "command" });
      if (result2.exitCode !== 0) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "remote proxy diagnosis failed");
      return parseRemoteProxyVars2(result2.stdout);
    },
    async runnerFor(accountId, environmentId) {
      let envRow = store2.getEnvironment(accountId, environmentId);
      if (!envRow) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh environment", { hint: "ssh_environment_not_found" });
      let ready = [...attempts.values()].find((x2) => x2.accountId === accountId && x2.attempt.state.connectionId === envRow.connectionId && x2.attempt.state.phase === "ready" && x2.attempt.activeTransport);
      if (!ready) throw new WorkbenchError("SESSION_BUSY", "connect to the machine first", { hint: "ssh_not_ready" });
      let transport = ready.attempt.activeTransport;
      return new SshRunner({ openChannel: () => transport.open(REMOTE_HOST_COMMAND) });
    },
    async dispose() {
      for (let e10 of attempts.values()) await e10.attempt.dispose();
      attempts.clear(), await broker?.close(), broker = null;
    }
  };
  return service2;
}
function parseOffending(json3, detail) {
  if (json3)
    try {
      let ok3 = JSON.parse(json3).filter((o) => typeof o.keyType == "string" && typeof o.file == "string" && Number.isInteger(o.line));
      if (ok3.length) return ok3;
    } catch {
    }
  let out2 = [];
  for (let m of (detail ?? "").matchAll(/Offending (\S+) key in (.+?):(\d+)\s*$/gim)) out2.push({ keyType: m[1], file: m[2].trim(), line: Number(m[3]) });
  return out2;
}

export { createSshService, parseOffending };
