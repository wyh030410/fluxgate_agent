// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { TERMINAL_CLOSE_CODES, isValidSize } from "../contracts/terminal";
import { WorkbenchError } from "../errors";
import { buildTerminalEnv, protectedVariables } from "./env";
import { nodePtyBackend } from "./pty";
import { resolveDefaultShell } from "./shell";

import fs56 from "node:fs";
import path72 from "node:path";
function notFound2() {
  return new WorkbenchError("TERMINAL_NOT_FOUND", "terminal not found", { hint: "terminal_not_found" });
}
function cleanTerminalName(name40) {
  if (name40 == null) return null;
  if (typeof name40 != "string") throw new WorkbenchError("INVALID_COMMAND", "name must be a string");
  let cleaned = name40.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim();
  return cleaned ? Array.from(cleaned).slice(0, 40).join("") : null;
}
let TerminalManager;






    TerminalManager = class {
      constructor(opts = {}) {
        this.opts = opts;
        this.platform = opts.platform ?? process.platform, this.backend = opts.backend ?? nodePtyBackend(this.platform), this.baseEnv = opts.baseEnv ?? process.env, this.maxPerSession = opts.maxPerSession ?? 8, this.maxTotal = opts.maxTotal ?? 32, this.scrollbackChars = opts.scrollbackChars ?? 256 * 1024, this.flushDelayMs = opts.flushDelayMs ?? 4, this.now = opts.now ?? (() => /* @__PURE__ */ new Date()), this.log = opts.log ?? ((line) => console.warn(line));
      }
      opts;
      records = /* @__PURE__ */ new Map();
      nextIndex = /* @__PURE__ */ new Map();
      backend;
      baseEnv;
      maxPerSession;
      maxTotal;
      scrollbackChars;
      flushDelayMs;
      platform;
      now;
      log;
      shuttingDown = !1;
      get maxTerminalsPerSession() {
        return this.maxPerSession;
      }
      /** Protected-variable list and shared cwd for the pane header (names only). */
      environment(ctx) {
        return { cwd: ctx.cwd, protected: protectedVariables(ctx.authMode, this.baseEnv) };
      }
      list(accountId, sessionId2) {
        return [...this.records.values()].filter((r) => r.accountId === accountId && r.info.sessionId === sessionId2).sort((a, b) => a.info.index - b.info.index).map((r) => ({ ...r.info }));
      }
      get(accountId, terminalId) {
        return { ...this.require(accountId, terminalId).info };
      }
      /** Shell pid (diagnostics and tests only; not part of the API). */
      pidOf(accountId, terminalId) {
        return this.require(accountId, terminalId).pty.pid;
      }
      create(ctx, size2 = {}, remote2) {
        if (this.shuttingDown) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "terminals are shutting down", { hint: "terminal_unavailable" });
        if (ctx.archived) throw new WorkbenchError("SESSION_ARCHIVED", "session is archived");
        let cols = size2.cols ?? 80, rows = size2.rows ?? 24;
        if (!isValidSize(cols, rows)) throw new WorkbenchError("INVALID_COMMAND", "invalid terminal size");
        if ([...this.records.values()].filter((r) => r.info.sessionId === ctx.sessionId).length >= this.maxPerSession || this.records.size >= this.maxTotal)
          throw new WorkbenchError("TERMINAL_LIMIT_REACHED", "terminal limit reached", { hint: "terminal_limit" });
        if (ctx.runnerKind === "wsl" || ctx.runnerKind === "ssh" && !remote2) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Remote terminal unavailable", { hint: ctx.runnerKind === "wsl" ? "wsl_terminal_unavailable" : "ssh_not_ready" });
        let cwd = remote2 ? process.cwd() : path72.resolve(ctx.cwd), isDir2 = !1;
        try {
          isDir2 = fs56.statSync(cwd).isDirectory();
        } catch {
        }
        if (!isDir2) throw new WorkbenchError("SESSION_LOAD_FAILED", "session folder is not available", { hint: "folder_missing" });
        let shell3 = remote2 ? { file: remote2.file, args: remote2.args, kind: "custom" } : this.opts.shell ? this.opts.shell(ctx) : resolveDefaultShell({ platform: this.platform, env: this.baseEnv, loadProfile: this.opts.loadProfile }), env2 = buildTerminalEnv({ base: remote2?.env ?? this.baseEnv, extra: remote2 ? void 0 : this.opts.extraEnv?.(), pathPrepend: this.opts.pathPrepend, platform: this.platform }), pty = this.backend.spawn(shell3.file, shell3.args, { cwd, env: env2, cols, rows }), index = (this.nextIndex.get(ctx.sessionId) ?? 0) + 1;
        this.nextIndex.set(ctx.sessionId, index);
        let info2 = {
          terminalId: newUuid(),
          sessionId: ctx.sessionId,
          index,
          name: null,
          cwd: remote2?.remoteCwd ?? cwd,
          shell: shell3.kind,
          cols,
          rows,
          state: "running",
          exitCode: null,
          createdAt: this.now().toISOString(),
          exitedAt: null
        }, rec = {
          info: info2,
          accountId: ctx.accountId,
          pty,
          chunks: [],
          chunkChars: 0,
          truncated: !1,
          sinks: /* @__PURE__ */ new Set(),
          pending: "",
          flushTimer: null,
          paused: !1,
          closing: null
        };
        return this.records.set(info2.terminalId, rec), pty.onData((data) => this.onOutput(rec, data)), pty.onExit((exit) => this.onExit(rec, exit.exitCode)), { ...info2 };
      }
      rename(accountId, terminalId, name40) {
        let rec = this.require(accountId, terminalId);
        return rec.info.name = cleanTerminalName(name40), { ...rec.info };
      }
      /** Attach a viewer: it first gets `ready` with the scrollback, then live output. */
      attach(accountId, terminalId, sink) {
        let rec = this.require(accountId, terminalId);
        this.flush(rec);
        let entry2 = { sink, congested: !1 };
        return entry2.congested = !sink.send({ type: "ready", terminal: { ...rec.info }, replay: rec.chunks.join(""), replayTruncated: rec.truncated }), rec.sinks.add(entry2), this.updateFlow(rec), {
          input: (data) => {
            rec.closing || rec.info.state !== "running" || typeof data != "string" || !data || rec.pty.write(data);
          },
          resize: (cols, rows) => {
            rec.closing || rec.info.state !== "running" || !isValidSize(cols, rows) || cols === rec.info.cols && rows === rec.info.rows || (rec.info.cols = cols, rec.info.rows = rows, rec.pty.resize(cols, rows));
          },
          drained: () => {
            entry2.congested = !1, this.updateFlow(rec);
          },
          detach: () => {
            rec.sinks.delete(entry2), this.updateFlow(rec);
          }
        };
      }
      /** Close one terminal: end its process tree, tell its viewers, forget it. */
      close(accountId, terminalId, reason = "closed") {
        let rec = this.require(accountId, terminalId);
        return this.closeRecord(rec, reason);
      }
      /** Close every terminal of a session (archive / delete). Returns how many were closed. */
      async closeForSession(sessionId2, reason = "session_archived") {
        let recs = [...this.records.values()].filter((r) => r.info.sessionId === sessionId2);
        return await Promise.all(recs.map((r) => this.closeRecord(r, reason))), this.nextIndex.delete(sessionId2), recs.length;
      }
      /** Privacy clear (POLISH-3-DESK): close every terminal now (new ones may still be opened). */
      async closeAll(reason = "closed") {
        let recs = [...this.records.values()];
        return await Promise.all(recs.map((r) => this.closeRecord(r, reason))), recs.length;
      }
      /** App exit: close everything, bounded wait. */
      async shutdown(timeoutMs = 4e3) {
        this.shuttingDown = !0;
        let all = Promise.all([...this.records.values()].map((r) => this.closeRecord(r, "shutdown")));
        await Promise.race([all, new Promise((resolve10) => setTimeout(resolve10, timeoutMs).unref?.())]);
      }
      get size() {
        return this.records.size;
      }
      require(accountId, terminalId) {
        let rec = typeof terminalId == "string" ? this.records.get(terminalId) : void 0;
        if (!rec || rec.accountId !== accountId) throw notFound2();
        return rec;
      }
      closeRecord(rec, reason) {
        if (rec.closing) return rec.closing;
        rec.flushTimer && clearTimeout(rec.flushTimer), rec.flushTimer = null, rec.pending = "";
        let sinks = [...rec.sinks];
        rec.sinks.clear();
        for (let entry2 of sinks)
          try {
            entry2.sink.send({ type: "closed", reason }), entry2.sink.close(TERMINAL_CLOSE_CODES.terminalClosed, reason);
          } catch {
          }
        this.records.delete(rec.info.terminalId);
        try {
          this.opts.onClosed?.(rec.info.terminalId);
        } catch {
        }
        return rec.closing = rec.pty.terminate().catch((err) => {
          this.log(`[workbench-terminal] terminate failed: ${err instanceof Error ? err.message : String(err)}`);
        }), rec.closing;
      }
      onOutput(rec, data) {
        if (!(rec.closing || !data)) {
          if (this.remember(rec, data), rec.pending += data, rec.pending.length >= 64 * 1024) {
            this.flush(rec);
            return;
          }
          rec.flushTimer || (rec.flushTimer = setTimeout(() => {
            rec.flushTimer = null, this.flush(rec);
          }, this.flushDelayMs));
        }
      }
      remember(rec, data) {
        if (rec.chunks.push(data), rec.chunkChars += data.length, !(rec.chunkChars <= this.scrollbackChars)) {
          for (; rec.chunks.length > 1 && rec.chunkChars - rec.chunks[0].length >= this.scrollbackChars; )
            rec.chunkChars -= rec.chunks.shift().length;
          if (rec.chunkChars > this.scrollbackChars) {
            let first2 = rec.chunks[0].slice(rec.chunkChars - this.scrollbackChars), nl2 = first2.indexOf(`
`);
            nl2 >= 0 && nl2 < 4096 && (first2 = first2.slice(nl2 + 1)), rec.chunkChars -= rec.chunks[0].length - first2.length, rec.chunks[0] = first2;
          }
          rec.truncated = !0;
        }
      }
      flush(rec) {
        if (rec.flushTimer && (clearTimeout(rec.flushTimer), rec.flushTimer = null), !rec.pending) return;
        let msg = { type: "output", data: rec.pending };
        rec.pending = "";
        for (let entry2 of rec.sinks)
          try {
            entry2.sink.send(msg) || (entry2.congested = !0);
          } catch {
            rec.sinks.delete(entry2);
          }
        this.updateFlow(rec);
      }
      /** Pause the PTY while any viewer is congested; resume when all drained. */
      updateFlow(rec) {
        if (rec.closing || rec.info.state !== "running") return;
        let congested = [...rec.sinks].some((e10) => e10.congested);
        congested && !rec.paused ? (rec.paused = !0, rec.pty.pause()) : !congested && rec.paused && (rec.paused = !1, rec.pty.resume());
      }
      onExit(rec, exitCode) {
        if (rec.closing || rec.info.state === "exited") return;
        this.flush(rec), rec.info.state = "exited", rec.info.exitCode = exitCode, rec.info.exitedAt = this.now().toISOString();
        let msg = { type: "exit", exitCode, exitedAt: rec.info.exitedAt };
        for (let entry2 of rec.sinks)
          try {
            entry2.sink.send(msg);
          } catch {
          }
        rec.pty.release();
      }
    };

export { TerminalManager, cleanTerminalName, notFound2 };
