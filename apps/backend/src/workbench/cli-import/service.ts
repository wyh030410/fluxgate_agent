// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { findImportedSession, prepareImport } from "./import-prepare";
import { assertLocalAbsolutePath, realLocalPath } from "./paths";
import { transcriptEvents } from "./history";
import { CliSessionScanner, parseSessionFile, resolveSessionFile } from "./scanner";
import { ShellCmdRunner } from "./shell-cmd";
import { WriterLockChecker } from "./writer-lock";
import { AUTH_MODES } from "../contracts/auth";
import { isAccountId, isUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";

import fs70 from "node:fs";
function sessionResolverFromService2(service2) {
  return (accountId, sessionId2) => {
    try {
      let view = service2.getSession(accountId, sessionId2);
      return {
        accountId: view.accountId,
        cwd: view.cwd,
        runnerKind: view.runnerKind,
        authMode: view.authMode,
        archived: view.archivedAt !== null || view.live?.state === "archived"
      };
    } catch (err) {
      if (err instanceof WorkbenchError && err.code === "SESSION_NOT_FOUND") return null;
      throw err;
    }
  };
}
let SHELL_COMMAND_TEXT_MAX, IDEMPOTENCY_MAX, CliImportService;








    SHELL_COMMAND_TEXT_MAX = 8e3, IDEMPOTENCY_MAX = 1e3;
    CliImportService = class {
      constructor(opts) {
        this.opts = opts;
        this.scanner = new CliSessionScanner(opts.cliConfigDir), this.lockChecker = new WriterLockChecker(), this.shellRunner = new ShellCmdRunner(opts.shellTimeoutMs);
      }
      opts;
      scanner;
      lockChecker;
      shellRunner;
      /** `<account>\0<commandId>` -> first successful result. */
      done = /* @__PURE__ */ new Map();
      /** Commands being executed, so a concurrent duplicate waits instead of running twice. */
      inflight = /* @__PURE__ */ new Map();
      /** Search CLI sessions (CLI-01). Query is case-insensitive; matches title, cwd, branch. */
      searchSessions(opts = {}) {
        return this.scanner.scan(opts);
      }
      /**
       * Check writer lock for a session (CLI-02). Throws INVALID_COMMAND for invalid names
       * (`..` etc.); a session that does not exist answers `unknown`.
       */
      checkLock(projectHash, sessionId2) {
        try {
          return this.lockChecker.check(resolveSessionFile(this.opts.cliConfigDir, projectHash, sessionId2));
        } catch (err) {
          if (err instanceof WorkbenchError && err.hint === "cli_session_not_found") return { state: "unknown", reason: "file not found" };
          throw err;
        }
      }
      /**
       * Copy a CLI session into the account's managed engine config dir (CLI-02). Both directories
       * are server-side. With a commandId the call is idempotent (same id = first result).
       */
      async prepare(params, commandId) {
        let run3 = () => this.prepareNow(params);
        if (commandId === void 0) return { ...await run3(), duplicate: !1 };
        let { result: result2, duplicate } = await this.once(params.accountId, commandId, "cli.prepare", run3);
        return { ...result2, duplicate };
      }
      /**
       * Command-shaped import (`session.import_cli { sessionId, cliSessionId, projectHash }`):
       * the target is the managed engine dir of the workbench session's account + authMode.
       * INTEG then points the session's engineSessionId at the result and resumes it.
       */
      async importCli(accountId, payload) {
        let { result: result2, duplicate } = await this.once(accountId, payload.commandId, "session.import_cli", async () => {
          let session = await this.resolveSession(accountId, payload.sessionId), prepared = await this.prepareNow({
            accountId,
            authMode: session.authMode,
            projectHash: payload.projectHash,
            cliSessionId: payload.cliSessionId
          });
          return { sessionId: payload.sessionId, cliSessionId: payload.cliSessionId, engineSessionId: prepared.engineSessionId };
        });
        return { ...result2, duplicate };
      }
      /** What the CLI recorded about one session (title, folder, branch), read by the server from its file. */
      describe(projectHash, cliSessionId) {
        return parseSessionFile(resolveSessionFile(this.opts.cliConfigDir, projectHash, cliSessionId), projectHash);
      }
      /** The conversation of an imported session, from the account's own copy. */
      history(accountId, authMode, projectHash, cliSessionId) {
        let copy2 = this.findImported(accountId, authMode, projectHash, cliSessionId);
        return copy2 ? transcriptEvents(copy2) : { events: [], partial: !1 };
      }
      /** Check if a session is already imported into the account's managed engine config dir. */
      findImported(accountId, authMode, projectHash, sessionId2) {
        return !isAccountId(accountId) || !AUTH_MODES.includes(authMode) ? null : findImportedSession(this.opts.engineConfigDir(accountId, authMode), projectHash, sessionId2);
      }
      /**
       * Run a `!` command (TERM-05) bound to a workbench session of `accountId` (S-19, command
       * `shell.run`): cwd = the session's recorded folder, never a client value; archived / unknown
       * / other-account sessions are refused; a commandId runs at most once (a duplicate returns the
       * first result with `duplicate: true`). The result is also handed to `onShellCommand` as the
       * `shell.command` event payload.
       */
      async runShellCommand(accountId, payload) {
        let { command } = payload;
        if (typeof command != "string" || !command.trim() || command.length > SHELL_COMMAND_TEXT_MAX || command.includes("\0"))
          throw new WorkbenchError("INVALID_COMMAND", `command must be 1..${SHELL_COMMAND_TEXT_MAX} characters`, { hint: "command_invalid" });
        let { result: result2, duplicate } = await this.once(accountId, payload.commandId, "shell.run", async () => {
          let session = await this.resolveSession(accountId, payload.sessionId), cwd = assertLocalAbsolutePath(session.cwd, "session folder"), isDir2 = !1;
          try {
            // The folder of an SSH session is on the server. On a Mac the same path can exist here too, and the command would run in it.
            isDir2 = !(session.runnerKind === "ssh" && (this.opts.platform ?? process.platform) !== "win32") && fs70.statSync(cwd).isDirectory();
          } catch {
          }
          if (!isDir2)
            throw new WorkbenchError("SESSION_LOAD_FAILED", "working folder is missing", { detail: cwd, hint: "cwd_missing" });
          realLocalPath(cwd, "session folder");
          let ran = await this.shellRunner.run(command, cwd), event = {
            sessionId: payload.sessionId,
            commandId: payload.commandId,
            command,
            output: ran.output,
            exitCode: ran.exitCode,
            timedOut: ran.timedOut,
            durationMs: ran.durationMs,
            cwd: ran.cwd,
            source: "user"
          };
          try {
            this.opts.onShellCommand?.(accountId, event);
          } catch (err) {
            console.error("[cli-import] shell.command event hook failed", err);
          }
          return event;
        });
        return { ...result2, duplicate };
      }
      // -------------------------------------------------------------------------
      async prepareNow(params) {
        let { accountId, authMode } = params;
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account for this request");
        if (!AUTH_MODES.includes(authMode))
          throw new WorkbenchError("INVALID_COMMAND", "unknown authMode", { hint: "auth_mode_invalid" });
        let sourceConfigDir = assertLocalAbsolutePath(this.opts.cliConfigDir, "CLI config dir"), destConfigDir = assertLocalAbsolutePath(this.opts.engineConfigDir(accountId, authMode), "engine config dir");
        return prepareImport({ sourceConfigDir, destConfigDir, projectHash: params.projectHash, cliSessionId: params.cliSessionId });
      }
      async resolveSession(accountId, sessionId2) {
        if (!isUuid(sessionId2)) throw new WorkbenchError("INVALID_COMMAND", "sessionId must be a uuid", { hint: "session_id_invalid" });
        let info2 = await this.opts.sessions(accountId, sessionId2);
        if (!info2) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        if (info2.accountId !== accountId) throw new WorkbenchError("FORBIDDEN", "session belongs to another account", { hint: "other_account" });
        if (info2.archived) throw new WorkbenchError("SESSION_ARCHIVED", "session is archived");
        return info2;
      }
      /**
       * Idempotency per account + commandId (same rule as the /commands dispatcher): only successful
       * results are remembered; a concurrent duplicate waits for the first run; an id reused for a
       * different kind of command is refused (INVALID_COMMAND, hint `command_id_reused`).
       */
      async once(accountId, commandId, kind, run3) {
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account for this request");
        if (!isUuid(commandId)) throw new WorkbenchError("INVALID_COMMAND", "commandId must be a uuid", { hint: "command_id_invalid" });
        let reuse = (first2) => new WorkbenchError("INVALID_COMMAND", "commandId was already used for another command", {
          detail: `first used for ${first2}`,
          hint: "command_id_reused"
        }), key = `${accountId}\0${commandId}`, running = this.inflight.get(key);
        if (running) {
          if (running.kind !== kind) throw reuse(running.kind);
          return { result: await running.promise, duplicate: !0 };
        }
        let previous = this.done.get(key);
        if (previous) {
          if (previous.kind !== kind) throw reuse(previous.kind);
          return { result: previous.result, duplicate: !0 };
        }
        let promise2 = run3();
        this.inflight.set(key, { kind, promise: promise2 });
        try {
          let result2 = await promise2;
          if (this.done.set(key, { kind, result: result2 }), this.done.size > IDEMPOTENCY_MAX) {
            let oldest = this.done.keys().next().value;
            oldest !== void 0 && this.done.delete(oldest);
          }
          return { result: result2, duplicate: !1 };
        } finally {
          this.inflight.delete(key);
        }
      }
    };

export { CliImportService, IDEMPOTENCY_MAX, SHELL_COMMAND_TEXT_MAX, sessionResolverFromService2 };
