// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { prepareRemoteEngine } from "./engine-install";
import { SshFailure, isSshFailure } from "./errors";
import { knownHostsDisabled } from "./known-hosts";
import { REQUIRED_BYTES, evaluatePreflight, runPreflight } from "./preflight";
import { clientPrefixesKiPrompts, hostKeyAnswer } from "./prompts";
import { probeSftp } from "./sftp";
import { shPath } from "./ssh-args";
import { forwardingFindings, openSshEndpoint, resolveSshConfig } from "./ssh-config";
import { connectPlan } from "./timeouts";

function titleFor(kind, role2) {
  return kind === "host_key_new" ? role2 === "jump" ? "first_connect_jump" : role2 === "target" ? "first_connect" : "first_connect_other" : kind;
}
let ConnectAttempt;











    ConnectAttempt = class {
      constructor(deps) {
        this.deps = deps;
        this.state = {
          id: newUuid(),
          connectionId: deps.connection.id,
          rev: 1,
          phase: "resolving",
          client: { kind: null, path: null, version: null, logLine: null },
          host: { destination: deps.connection.sshHost, hostname: null, port: deps.connection.port, jumps: [] },
          pendingPrompts: [],
          promptHistory: [],
          notices: [],
          requiredBytes: REQUIRED_BYTES,
          preflight: null,
          install: { progress: null, result: null },
          failure: null,
          failedPhase: null,
          loginCount: 0,
          startedAt: (/* @__PURE__ */ new Date()).toISOString(),
          finishedAt: null
        }, this.done = new Promise((resolve10) => {
          this.resolveDone = resolve10;
        });
      }
      deps;
      state;
      waiters = /* @__PURE__ */ new Set();
      answers = /* @__PURE__ */ new Map();
      transport = null;
      endpoint = null;
      pendingRemember = null;
      autoAnswered = /* @__PURE__ */ new Set();
      /** Passwords / passphrases typed during this attempt (memory only, cleared on dispose). */
      attemptSecrets = /* @__PURE__ */ new Map();
      /**
       * S-64: the chosen client prefixes keyboard-interactive prompts with `(user@host)`, so an
       * unprefixed prompt was written by ssh itself. False until a client is chosen, and for old
       * clients: then nothing is answered automatically.
       */
      kiPrefixed = !1;
      /** S-64: `<process key>|<role>` that already showed a login question (a host key cannot follow). */
      authSeen = /* @__PURE__ */ new Set();
      cancelled = !1;
      done;
      resolveDone = () => {
      };
      get finished() {
        return this.done;
      }
      get activeTransport() {
        return this.transport;
      }
      bump() {
        this.state.rev++, this.transport && (this.state.loginCount = this.transport.loginCount);
        for (let w of this.waiters) w();
        this.waiters.clear();
      }
      /** Resolve when the revision moves past `rev` or after `timeoutMs`. */
      waitForChange(rev, timeoutMs) {
        return this.state.rev > rev ? Promise.resolve(this.state) : new Promise((resolve10) => {
          let timer = setTimeout(() => {
            this.waiters.delete(wake), resolve10(this.state);
          }, timeoutMs), wake = () => {
            clearTimeout(timer), resolve10(this.state);
          };
          this.waiters.add(wake);
        });
      }
      setPhase(phase) {
        if (this.cancelled) throw new SshFailure("CANCELLED", "attempt cancelled");
        this.state.phase = phase, this.bump();
      }
      async run() {
        try {
          await this.connectAndPrepare(), this.state.phase = "ready";
        } catch (err) {
          if (this.cancelled)
            this.state.phase = "cancelled";
          else {
            let f = isSshFailure(err) ? err : new SshFailure("SSH_FAILED", err instanceof Error ? err.message : String(err), { detail: err instanceof WorkbenchError ? err.detail : null });
            f.code === "SESSION_LIMIT" && this.deps.store.markMaxSessionsOne(this.deps.accountId, this.deps.connection.id, !0), this.state.failure = f.toBody(), this.state.failedPhase = this.state.phase, this.state.phase = "failed";
          }
          this.pendingRemember = null, this.attemptSecrets.clear();
          for (let [id, resolve10] of this.answers)
            resolve10({ cancel: !0 }), this.answers.delete(id);
          this.state.pendingPrompts = [], this.transport && (this.state.loginCount = this.transport.loginCount), await this.transport?.dispose().catch(() => {
          }), this.transport = null;
        } finally {
          this.state.finishedAt = (/* @__PURE__ */ new Date()).toISOString(), this.bump(), this.resolveDone();
        }
      }
      async connectAndPrepare() {
        let { connection: conn, accountId } = this.deps, detection = await this.deps.detectClient(), chosen = detection.chosen;
        if (!chosen) {
          let builtin = await this.deps.builtinAvailable();
          throw new SshFailure("OPENSSH_CLIENT_MISSING", detection.logLine, {
            params: { host: conn.sshHost, builtin: builtin ? 1 : 0 },
            detail: detection.candidates.map((c10) => `${c10.source}: ${c10.path} \u2192 ${c10.reason}${c10.versionText ? ` (${c10.versionText})` : ""}`).join(`
`)
          });
        }
        this.state.client = { kind: "openssh", path: chosen.path, version: chosen.version ? chosen.version.join(".") : null, logLine: detection.logLine }, this.kiPrefixed = clientPrefixesKiPrompts(chosen.version), this.bump();
        let runG = this.deps.sshG(chosen.path), resolved = await resolveSshConfig(runG, conn), endpoint = openSshEndpoint(conn, resolved), jumps = [];
        for (let hop of endpoint.jumps) {
          let hostname3 = hop.hostname ?? null;
          if (!hostname3)
            try {
              hostname3 = (await resolveSshConfig(runG, { sshHost: hop.user ? `${hop.user}@${hop.host}` : hop.host, port: hop.port, identityFile: null })).hostname || null;
            } catch {
              hostname3 = null;
            }
          jumps.push({ ...hop, hostname: hostname3 });
        }
        if (endpoint.jumps = jumps, this.endpoint = endpoint, this.state.host = { destination: endpoint.destination, hostname: endpoint.hostname, port: endpoint.effectivePort, jumps: jumps.map((j10) => j10.hostname ?? j10.host) }, this.deps.hostPolicy) {
          let target = await this.deps.hostPolicy(accountId, { hostname: endpoint.hostname, role: "target" });
          if (!target.allowed) throw new SshFailure("HOST_NOT_ALLOWED", target.reason, { params: { host: endpoint.hostname, role: "target" } });
          for (let j10 of jumps) {
            let r = await this.deps.hostPolicy(accountId, { hostname: j10.hostname ?? j10.host, role: "jump" });
            if (!r.allowed) throw new SshFailure("HOST_NOT_ALLOWED", r.reason, { params: { host: j10.hostname ?? j10.host, role: "jump" } });
          }
          endpoint.proxyCommand && endpoint.proxyCommandVerifiable === !1 && this.state.notices.push({ key: "proxy_command_unverified" });
        }
        if (knownHostsDisabled(resolved.userKnownHostsFiles))
          throw new SshFailure("KNOWN_HOSTS_DISABLED", "UserKnownHostsFile is /dev/null or none", {
            params: { host: conn.sshHost, value: resolved.userKnownHostsFiles.join(" ") },
            commands: [{ label: "set_known_hosts", command: "UserKnownHostsFile ~/.ssh/known_hosts" }]
          });
        /^(no|off|false|accept-new)$/i.test(resolved.strictHostKeyChecking) && this.state.notices.push({ key: "strict_checking_overridden", value: resolved.strictHostKeyChecking });
        let findings = forwardingFindings(resolved);
        findings.length && this.state.notices.push({ key: "forwarding_ignored", findings }), conn.maxSessionsOne && this.state.notices.push({ key: "max_sessions_logins" });
        let plan = connectPlan({ configured: resolved.connectTimeout, platform: this.deps.platform, viaJumpOrProxy: endpoint.viaJumpOrProxy, maxSessionsOne: conn.maxSessionsOne, automatic: !1 });
        this.transport = await this.deps.createTransport({
          connection: conn,
          resolved,
          endpoint,
          plan,
          interactive: !0,
          clientPath: chosen.path,
          onPrompt: (req2) => this.onPrompt(req2),
          log: (line) => this.deps.log?.(line)
        }), this.setPhase("connecting");
        let report = await runPreflight(this.transport, conn.sshHost);
        this.state.preflight = { os: report.os, arch: report.arch, libc: report.libc, platform: report.platform, freeBytes: report.freeBytes, home: report.home }, this.commitRemember();
        let bad3 = evaluatePreflight(report, conn.sshHost);
        if (bad3) throw bad3;
        this.setPhase("sftp"), await probeSftp(this.transport, { sshHost: conn.sshHost, port: conn.port }), this.setPhase("preparing");
        let result2 = await prepareRemoteEngine({
          ...this.deps.install,
          transport: this.transport,
          host: conn.sshHost,
          port: conn.port,
          report,
          onProgress: (p) => {
            this.state.install.progress = p, this.bump();
          }
        });
        this.state.install.result = { version: result2.version, platform: result2.platform, source: result2.source, path: result2.path };
      }
      /** Save a password the user asked to remember, now that a login with it worked. */
      commitRemember() {
        let r = this.pendingRemember;
        if (this.pendingRemember = null, !r) return;
        let outcome = this.deps.store.rememberPassword(this.deps.accountId, this.deps.connection.id, r.login, r.password, {
          userOptedIn: !0,
          policyAllows: this.deps.allowRememberPassword(this.deps.accountId)
        });
        outcome !== "saved" && this.state.notices.push({ key: "password_not_saved", reason: outcome });
      }
      async onPrompt(req2) {
        let p = req2.prompt;
        if (this.cancelled) return { cancel: !0 };
        let { accountId, connection: conn } = this.deps, roleKey = `${req2.key}|${req2.role}`;
        if (p.kind === "host_key_new" && this.authSeen.has(roleKey))
          return this.state.promptHistory.push({ kind: p.kind, role: req2.role, host: p.host ?? null, outcome: "rejected" }), this.bump(), { answer: hostKeyAnswer(!1) };
        if (p.kind !== "host_key_new" && this.authSeen.add(roleKey), p.kind === "host_key_new" && req2.role === "target" && this.deps.expectFingerprint) {
          let ok3 = p.fingerprint === this.deps.expectFingerprint;
          return this.state.promptHistory.push({ kind: p.kind, role: req2.role, host: p.host ?? null, outcome: ok3 ? "auto" : "rejected" }), ok3 && this.deps.store.setTrustedHostKey(accountId, conn.id, p.fingerprint), this.bump(), { answer: hostKeyAnswer(ok3) };
        }
        let secretSlot = p.kind === "password" && p.user && p.host ? `pw:${p.user}@${p.host}` : p.kind === "passphrase" && p.keyPath ? `pp:${p.keyPath}` : null, mayAutofill = this.kiPrefixed && req2.role !== "other";
        if (secretSlot && mayAutofill && !this.autoAnswered.has(`${req2.key}|${secretSlot}`)) {
          let value = this.attemptSecrets.get(secretSlot) ?? null;
          if (value === null && p.kind === "password" && this.deps.allowRememberPassword(accountId) && (value = this.deps.store.recallPassword(accountId, conn.id, secretSlot.slice(3))), value !== null)
            return this.autoAnswered.add(`${req2.key}|${secretSlot}`), this.state.promptHistory.push({ kind: p.kind, role: req2.role, host: p.host ?? null, outcome: "auto" }), this.bump(), { answer: value };
        }
        let id = newUuid(), trusted = p.kind === "host_key_new" && req2.role === "target" ? this.deps.store.trustedHostKey(accountId, conn.id) : null, prompt = {
          id,
          kind: p.kind,
          role: req2.role,
          title: titleFor(p.kind, req2.role),
          host: p.host ?? null,
          port: p.port ?? null,
          keyType: p.keyType ?? null,
          fingerprint: p.fingerprint ?? null,
          user: p.user ?? null,
          keyPath: p.keyPath ?? null,
          text: p.text,
          canRemember: p.kind === "password" && !!(p.user && p.host) && req2.role !== "other" && this.deps.allowRememberPassword(accountId),
          reusedName: !!(trusted && p.fingerprint && trusted !== p.fingerprint)
        };
        this.state.pendingPrompts.push(prompt), this.bump();
        let answer = await new Promise((resolve10) => this.answers.set(id, resolve10));
        this.answers.delete(id), this.state.pendingPrompts = this.state.pendingPrompts.filter((x2) => x2.id !== id);
        let out2, outcome;
        if (p.kind === "host_key_new") {
          let trust = answer.trust === !0 && !answer.cancel;
          outcome = trust ? "trusted" : "rejected", out2 = { answer: hostKeyAnswer(trust) }, trust && req2.role === "target" && p.fingerprint && this.deps.store.setTrustedHostKey(accountId, conn.id, p.fingerprint);
        } else answer.cancel || typeof answer.answer != "string" ? (outcome = "cancelled", out2 = { cancel: !0 }) : (outcome = "answered", out2 = { answer: answer.answer }, secretSlot && (this.autoAnswered.add(`${req2.key}|${secretSlot}`), this.attemptSecrets.set(secretSlot, answer.answer)), p.kind === "password" && answer.remember && prompt.canRemember && (this.pendingRemember = { login: `${p.user}@${p.host}`, password: answer.answer }));
        return this.state.promptHistory.push({ kind: p.kind, role: req2.role, host: p.host ?? null, outcome }), this.bump(), out2;
      }
      answerPrompt(promptId, input2) {
        let resolve10 = this.answers.get(promptId);
        return resolve10 ? (this.answers.delete(promptId), resolve10(input2), !0) : !1;
      }
      /** SSH-01 / SSH-57: check a remote folder after the host key was trusted; returns its absolute path. */
      /**
       * The folder's real path on the remote machine (`pwd -P`), plus the login user's home as spelled
       * (`$HOME`) and as its real path: the managed folder restriction (`sshFolderAllowlist`) needs both
       * for `~` entries. The home lines come after the folder check; a fake / old shell that prints no
       * home leaves them null.
       */
      async checkFolder(folder) {
        if (this.state.phase !== "ready" || !this.transport) throw new WorkbenchError("SESSION_BUSY", "connection not ready", { hint: "ssh_not_ready" });
        let script = `# FLUXGATE_SCRIPT=folder
echo FLUXGATE_READY
if cd ${shPath(folder)} 2>/dev/null; then echo "FLUXGATE_DIR=$(pwd -P)"; else echo FLUXGATE_NO_DIR; fi
printf 'FLUXGATE_HOME=%s\\n' "$HOME"
FLUXGATE_HR=$(cd ~ 2>/dev/null && pwd -P) && printf 'FLUXGATE_HOME_REAL=%s\\n' "$FLUXGATE_HR"
`, res = await this.transport.exec("/bin/sh -s", { stdin: script, timeoutMs: 3e4 }), abs = /^FLUXGATE_DIR=(.+)$/m.exec(res.stdout)?.[1] ?? null, home = /^FLUXGATE_HOME=(\/.*)$/m.exec(res.stdout)?.[1] ?? null, homeReal = /^FLUXGATE_HOME_REAL=(\/.*)$/m.exec(res.stdout)?.[1] ?? null;
        return { exists: abs !== null, absolute: abs, home, homeReal };
      }
      async cancel() {
        if (!this.state.finishedAt) {
          this.cancelled = !0;
          for (let [id, resolve10] of this.answers)
            resolve10({ cancel: !0 }), this.answers.delete(id);
          await this.transport?.dispose();
        }
      }
      async dispose() {
        this.attemptSecrets.clear(), await this.transport?.dispose(), this.transport = null;
      }
      get resolvedEndpoint() {
        return this.endpoint;
      }
    };

export { ConnectAttempt, titleFor };
