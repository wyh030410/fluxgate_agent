// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../contracts/errors";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { AsyncChannel } from "../runners/channel";
import { WireClient } from "./runner-wire";

function remoteConfigDir(accountId, mode) {
  return `~/.fluxgate/remote/config/${accountId.replace(/[^A-Za-z0-9_-]/g, "-")}/${mode}`;
}
function remoteMcpServers(servers) {
  if (!servers) return servers;
  let out2 = {};
  for (let [name40, value] of Object.entries(servers)) {
    let type = value?.type;
    (type === REMOTE_MCP_REF_TYPE || type === REMOTE_MCP_ALLOWED_TYPE) && (out2[name40] = value);
  }
  return out2;
}
function remoteSpecFor(spec) {
  if (spec.auth.mode === "official")
    throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "official sign-in is not forwarded to remote machines", { hint: "ssh_official_login_remote" });
  let cred = spec.auth.credential;
  if (cred.kind !== "none") {
    let value = cred.kind === "bearer" ? cred.token : cred.key;
    if (!LEASE_TOKEN_RE.test(value) || !spec.auth.baseUrl || !LEASE_BASE_URL_RE.test(spec.auth.baseUrl))
      throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "remote sessions need a local key proxy lease; keys are not sent to remote machines", { hint: "ssh_key_proxy_required" });
  }
  return {
    ...spec,
    auth: { ...spec.auth, configDir: remoteConfigDir(spec.accountId, spec.auth.mode) },
    ...spec.mcpServers ? { mcpServers: remoteMcpServers(spec.mcpServers) } : {}
  };
}
let REMOTE_HOST_COMMAND, LEASE_TOKEN_RE, LEASE_BASE_URL_RE, REMOTE_MCP_REF_TYPE, REMOTE_MCP_ALLOWED_TYPE, SshRunner, SshRunnerSession;






    REMOTE_HOST_COMMAND = '"$HOME/.fluxgate/remote/bin/fluxgate-remote-host" --stdio';
    LEASE_TOKEN_RE = /^wblp_[A-Za-z0-9_-]{43}$/, LEASE_BASE_URL_RE = /^http:\/\/127\.0\.0\.1:(\d{1,5})\/s\/([A-Za-z0-9_-]{16,64})$/, REMOTE_MCP_REF_TYPE = "fluxgate-remote-ref", REMOTE_MCP_ALLOWED_TYPE = "fluxgate-remote-allowed";
    SshRunner = class {
      constructor(opts) {
        this.opts = opts;
      }
      opts;
      kind = "ssh";
      capabilities() {
        return {
          kind: this.kind,
          permissionModes: ["default", "acceptEdits", "plan", "bypassPermissions"],
          efforts: [...EFFORT_LEVELS],
          steerPriorities: ["next", "now"],
          resume: !0,
          fork: !0,
          setModel: !0,
          setEffort: !0,
          contextReport: !0,
          attachments: { images: !0, pdf: !0 },
          ...this.opts.capabilities,
          remote: !0
        };
      }
      async start(spec) {
        if (spec.permissionMode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        let remoteSpec = (this.opts.mapSpec ?? remoteSpecFor)(spec), channel = await this.opts.openChannel(spec), session = new SshRunnerSession(this.kind, channel);
        try {
          await session.handshake(this.opts.helloTimeoutMs ?? 3e4), await session.startRemote(remoteSpec);
        } catch (err) {
          throw await session.close(), err instanceof WorkbenchError ? err : new WorkbenchError("ENGINE_START_FAILED", "remote engine did not start", { detail: err?.message ?? null });
        }
        return session;
      }
    }, SshRunnerSession = class {
      constructor(kind, channel) {
        this.kind = kind;
        this.channel = channel;
        channel.stderr.setEncoding("utf8"), channel.stderr.on("data", (d) => {
          this.stderrTail = (this.stderrTail + d).slice(-4096);
        }), this.client = new WireClient(channel.stdout, channel.stdin, {
          onEvent: (sid4, e10) => {
            if (this.remoteId === null) {
              this.early.push(e10);
              return;
            }
            sid4 === this.remoteId && this.receive(e10);
          },
          onEnd: (sid4) => {
            if (this.remoteId === null) {
              this.early.push("end");
              return;
            }
            sid4 === this.remoteId && this.ended();
          },
          onClosed: () => this.connectionLost()
        });
      }
      kind;
      channel;
      events = new AsyncChannel();
      engineSessionId = "";
      client;
      remoteId = null;
      early = [];
      alive = !1;
      closed = !1;
      stderrTail = "";
      async handshake(timeoutMs) {
        let timer = null, timeout = new Promise((_11, reject3) => {
          timer = setTimeout(() => reject3(new WorkbenchError("ENGINE_START_FAILED", "remote host did not answer", { hint: "ssh_cli_unresponsive" })), timeoutMs);
        });
        try {
          await Promise.race([this.client.hello, timeout]);
        } finally {
          timer && clearTimeout(timer);
        }
      }
      async startRemote(spec) {
        let r = await this.client.call("start", void 0, [spec]);
        this.engineSessionId = r.engineSessionId, this.stderrTail = r.diagnostics?.stderrTail ?? this.stderrTail, this.remoteId = r.session;
        let early = this.early;
        this.early = [];
        for (let item of early)
          item === "end" ? this.ended() : this.receive(item);
      }
      receive(event) {
        event.kind === "engine.ready" && (this.alive = !0), event.kind === "engine.exited" && (this.alive = !1), this.events.push(event);
      }
      ended() {
        this.alive = !1, this.events.close();
      }
      connectionLost() {
        this.events.isClosed || (this.closed || (this.events.push({ kind: "error", payload: { ...makeErrorBody("ENGINE_CRASHED", "ssh connection to the remote engine lost", { hint: "ssh_connection_lost" }), scope: "engine" } }), this.events.push({ kind: "engine.exited", payload: { reason: "crashed", exitCode: null, signal: null } })), this.ended());
      }
      call(op2, ...args) {
        return this.remoteId ? this.client.call(op2, this.remoteId, args) : Promise.reject(new WorkbenchError("ENGINE_START_FAILED", "remote session not started"));
      }
      async send(message) {
        await this.call("send", message);
      }
      async steer(message, priority) {
        await this.call("steer", message, priority);
      }
      async interrupt() {
        await this.call("interrupt");
      }
      async setPermissionMode(mode) {
        if (mode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        await this.call("setPermissionMode", mode);
      }
      async setModel(model) {
        await this.call("setModel", model);
      }
      async setEffort(effort) {
        await this.call("setEffort", effort);
      }
      async respondPermission(requestId, response) {
        return await this.call("respondPermission", requestId, response);
      }
      async requestContextUsage() {
        await this.call("requestContextUsage");
      }
      async stopTask(taskId) {
        return await this.call("stopTask", taskId);
      }
      async close() {
        if (!this.closed) {
          if (this.closed = !0, this.remoteId && !this.client.isClosed) {
            try {
              await this.call("close");
            } catch {
            }
            let started = Date.now();
            for (; !this.events.isClosed && Date.now() - started < 3e3; ) await new Promise((r) => setTimeout(r, 10));
          }
          await this.channel.close(), this.events.isClosed || this.ended();
        }
      }
      diagnostics() {
        return { pid: null, alive: this.alive, stderrTail: this.stderrTail };
      }
    };

export { LEASE_BASE_URL_RE, LEASE_TOKEN_RE, REMOTE_HOST_COMMAND, REMOTE_MCP_ALLOWED_TYPE, REMOTE_MCP_REF_TYPE, SshRunner, SshRunnerSession, remoteConfigDir, remoteMcpServers, remoteSpecFor };
