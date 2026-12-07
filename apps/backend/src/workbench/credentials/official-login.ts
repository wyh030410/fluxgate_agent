// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { OFFICIAL_LOGIN_METHODS } from "../contracts/auth";
import { newUuid, nowIso } from "../contracts/common";
import { fixedEngineEnv, stripEngineEnv } from "../env";
import { WorkbenchError } from "../errors";
import { killProcessTree2, resolveClaudeExecutable } from "../runners/process-tree";

import { spawn as spawn10 } from "node:child_process";
function defaultCommand() {
  return { file: resolveClaudeExecutable().path, prefixArgs: [] };
}
function stripTerminalCodes(text9) {
  return text9.replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, "").replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, "");
}
function extractOfficialUrl(output) {
  let candidates = [...output.matchAll(/https:\/\/[^\s'"<>\x07\x1b]+/g), ...stripTerminalCodes(output).matchAll(/https:\/\/[^\s'"<>]+/g)];
  for (let m of candidates)
    try {
      let u2 = new URL(m[0].replace(/[).,;]+$/, ""));
      if (u2.protocol === "https:" && !u2.username && !u2.password && ALLOWED_URL_HOSTS.some((re6) => re6.test(u2.hostname))) return u2.toString();
    } catch {
    }
  return null;
}
function maskEmail(raw2) {
  if (typeof raw2 != "string" || !raw2.includes("@")) return null;
  let [user, domain2] = raw2.split("@");
  return `${user.slice(0, 1)}***@${domain2}`;
}
function parseOfficialStatus(stdout) {
  let start = stdout.indexOf("{"), end = stdout.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let raw2;
  try {
    raw2 = JSON.parse(stdout.slice(start, end + 1));
  } catch {
    return null;
  }
  if (typeof raw2.loggedIn != "boolean") return null;
  let authMethod = typeof raw2.authMethod == "string" && /^[A-Za-z0-9_.-]{1,40}$/.test(raw2.authMethod) ? raw2.authMethod : null, expires = typeof raw2.loginExpiresAt == "string" && !Number.isNaN(Date.parse(raw2.loginExpiresAt)) ? raw2.loginExpiresAt : null;
  return { loggedIn: raw2.loggedIn, authMethod, loginExpiresAt: expires, identity: maskEmail(raw2.email ?? raw2.emailAddress) };
}
let OUTPUT_LIMIT, ALLOWED_URL_HOSTS, NETWORK_FAILURE_RE, OfficialLoginController;





    OUTPUT_LIMIT = 64 * 1024, ALLOWED_URL_HOSTS = [/^claude\.ai$/i, /\.claude\.ai$/i, /^claude\.com$/i, /\.claude\.com$/i, /^anthropic\.com$/i, /\.anthropic\.com$/i], NETWORK_FAILURE_RE = /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ECONNRESET|EAI_AGAIN|Unable to connect|network|fetch failed|timed out|certificate|socket hang up/i;
    OfficialLoginController = class {
      command;
      baseEnv;
      proxyUrl;
      statusCacheMs;
      statusTimeoutMs;
      loginTimeoutMs;
      logoutTimeoutMs;
      logins = /* @__PURE__ */ new Map();
      statusCache = /* @__PURE__ */ new Map();
      constructor(opts = {}) {
        this.command = opts.command ?? defaultCommand, this.baseEnv = opts.baseEnv ?? (() => process.env), this.proxyUrl = opts.proxyUrl ?? (() => null), this.statusCacheMs = opts.statusCacheMs ?? 3e4, this.statusTimeoutMs = opts.statusTimeoutMs ?? 2e4, this.loginTimeoutMs = opts.loginTimeoutMs ?? 10 * 6e4, this.logoutTimeoutMs = opts.logoutTimeoutMs ?? 3e4;
      }
      /** Cleaned engine environment for the CLI: no foreign endpoints / keys, isolated config dir. */
      cliEnv(configDir) {
        let { env: env2 } = stripEngineEnv(this.baseEnv());
        Object.assign(env2, fixedEngineEnv(configDir));
        let proxy = this.proxyUrl();
        return proxy && (env2.HTTPS_PROXY = proxy, env2.HTTP_PROXY = proxy), env2;
      }
      run(configDir, args, timeoutMs) {
        let cmd;
        try {
          cmd = this.command();
        } catch (err) {
          return Promise.reject(err);
        }
        return new Promise((resolve10) => {
          let out2 = "", timedOut = !1, child = spawn10(cmd.file, [...cmd.prefixArgs, ...args], {
            env: this.cliEnv(configDir),
            stdio: ["ignore", "pipe", "pipe"],
            windowsHide: !0
          }), collect = (chunk2) => {
            out2.length < OUTPUT_LIMIT && (out2 += chunk2.toString("utf8"));
          };
          child.stdout?.on("data", collect), child.stderr?.on("data", collect);
          let timer = setTimeout(() => {
            timedOut = !0, child.pid && killProcessTree2(child.pid);
          }, timeoutMs);
          child.on("error", () => {
            clearTimeout(timer), resolve10({ code: null, out: out2, timedOut });
          }), child.on("close", (code) => {
            clearTimeout(timer), resolve10({ code, out: out2, timedOut });
          });
        });
      }
      /** `claude auth status --json` for this config dir (cached; no token is read). */
      async status(configDir, opts = {}) {
        let cached3 = this.statusCache.get(configDir);
        if (!opts.fresh && cached3 && Date.now() - cached3.at < this.statusCacheMs) return cached3.value;
        let value;
        try {
          let r = await this.run(configDir, ["auth", "status", "--json"], this.statusTimeoutMs), parsed = r.timedOut ? null : parseOfficialStatus(r.out);
          value = parsed ? { ...parsed, checkedAt: nowIso(), error: null } : { loggedIn: !1, authMethod: null, loginExpiresAt: null, identity: null, checkedAt: nowIso(), error: r.timedOut ? "status_timeout" : "status_failed" };
        } catch (err) {
          let missing = err instanceof WorkbenchError && err.code === "ENGINE_BINARY_MISSING";
          value = { loggedIn: !1, authMethod: null, loginExpiresAt: null, identity: null, checkedAt: nowIso(), error: missing ? "engine_binary_missing" : "status_failed" };
        }
        return this.statusCache.set(configDir, { at: Date.now(), value }), value;
      }
      /** OfficialLoginProbe (auth.ts). */
      async isLoggedIn(configDir) {
        return (await this.status(configDir)).loggedIn;
      }
      invalidate(configDir) {
        this.statusCache.delete(configDir);
      }
      /** Start the original sign-in flow. One running sign-in per config dir (a new one replaces it). */
      startLogin(configDir, method = "claudeai") {
        if (!OFFICIAL_LOGIN_METHODS.includes(method)) throw new WorkbenchError("INVALID_COMMAND", "unknown sign-in method");
        for (let rec2 of this.logins.values())
          rec2.state.configDir === configDir && rec2.state.state === "running" && this.finish(rec2, "cancelled", null);
        let state2 = {
          loginId: newUuid(),
          configDir,
          method,
          state: "running",
          url: null,
          hint: null,
          startedAt: nowIso(),
          endedAt: null
        }, rec = { state: state2, child: null, output: "", timer: null };
        this.logins.set(state2.loginId, rec);
        let cmd;
        try {
          cmd = this.command();
        } catch (err) {
          let missing = err instanceof WorkbenchError && err.code === "ENGINE_BINARY_MISSING";
          return this.finish(rec, "failed", missing ? "engine_binary_missing" : "login_failed"), { ...rec.state };
        }
        let child = spawn10(cmd.file, [...cmd.prefixArgs, "auth", "login", `--${method}`], {
          env: this.cliEnv(configDir),
          stdio: ["ignore", "pipe", "pipe"],
          windowsHide: !0
        });
        rec.child = child;
        let collect = (chunk2) => {
          rec.output.length < OUTPUT_LIMIT && (rec.output += chunk2.toString("utf8")), rec.state.url || (rec.state.url = extractOfficialUrl(rec.output));
        };
        return child.stdout?.on("data", collect), child.stderr?.on("data", collect), child.on("error", () => this.finish(rec, "failed", "engine_binary_missing")), child.on("close", (code) => {
          rec.state.state === "running" && (code === 0 ? this.finish(rec, "succeeded", null) : this.finish(rec, "failed", NETWORK_FAILURE_RE.test(stripTerminalCodes(rec.output)) ? "official_network" : "login_failed"));
        }), rec.timer = setTimeout(() => this.finish(rec, "timeout", "official_network"), this.loginTimeoutMs), rec.timer.unref?.(), { ...rec.state };
      }
      finish(rec, phase, hint) {
        if (rec.state.state !== "running") return;
        rec.state.state = phase, rec.state.hint = hint, rec.state.endedAt = nowIso(), rec.timer && clearTimeout(rec.timer), rec.timer = null, rec.output = "";
        let child = rec.child;
        rec.child = null, child && child.exitCode === null && child.signalCode === null && child.pid && killProcessTree2(child.pid), this.invalidate(rec.state.configDir);
      }
      loginState(loginId) {
        let rec = this.logins.get(loginId);
        return rec ? { ...rec.state } : null;
      }
      cancelLogin(loginId) {
        let rec = this.logins.get(loginId);
        return rec ? (this.finish(rec, "cancelled", null), { ...rec.state }) : null;
      }
      /** Cancel running sign-ins for a config dir (logout, account switch). */
      cancelLoginsFor(configDir) {
        for (let rec of this.logins.values()) rec.state.configDir === configDir && this.finish(rec, "cancelled", null);
      }
      /** `claude auth logout` (the only way we end an official sign-in). */
      async logout(configDir) {
        this.cancelLoginsFor(configDir);
        try {
          let r = await this.run(configDir, ["auth", "logout"], this.logoutTimeoutMs);
          return this.invalidate(configDir), r.code === 0 ? { ok: !0, hint: null } : { ok: !1, hint: r.timedOut ? "logout_timeout" : "logout_failed" };
        } catch (err) {
          return this.invalidate(configDir), { ok: !1, hint: err instanceof WorkbenchError && err.code === "ENGINE_BINARY_MISSING" ? "engine_binary_missing" : "logout_failed" };
        }
      }
      /** Shutdown: end every running sign-in process. */
      dispose() {
        for (let rec of this.logins.values()) this.finish(rec, "cancelled", null);
      }
    };

export { ALLOWED_URL_HOSTS, NETWORK_FAILURE_RE, OUTPUT_LIMIT, OfficialLoginController, defaultCommand, extractOfficialUrl, maskEmail, parseOfficialStatus, stripTerminalCodes };
