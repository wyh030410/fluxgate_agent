// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { killProcessTree2, waitForExit } from "../../runners/process-tree";
import { validateRemoteFolder, validateSshHost } from "../connection-form";
import { sshChildEnv } from "../transport";

import { spawn as spawn16 } from "node:child_process";
import os16 from "node:os";
function validateHostCommandSchema(raw2) {
  if (typeof raw2 != "object" || raw2 === null || Array.isArray(raw2))
    return { ok: !1, reason: "id_invalid", field: "id", message: "Entry must be a JSON object" };
  let obj2 = raw2, id = typeof obj2.id == "string" ? obj2.id.trim() : "";
  if (!id || !HOST_COMMAND_ID_RE.test(id))
    return {
      ok: !1,
      reason: "id_invalid",
      field: "id",
      message: 'id must be 1\u201364 ASCII letters, digits, ".", "_", or "-", starting with a letter or digit'
    };
  let nameRaw = typeof obj2.name == "string" ? obj2.name.trim() : "";
  if (!nameRaw || nameRaw.length > 200 || /[\r\n]/.test(nameRaw) || CONTROL_RE.test(nameRaw))
    return {
      ok: !1,
      reason: "name_invalid",
      field: "name",
      message: "name must be a single line of 1\u2013200 characters"
    };
  let command = typeof obj2.command == "string" ? obj2.command.trim() : "";
  if (!command || CONTROL_RE.test(command))
    return {
      ok: !1,
      reason: "command_empty",
      field: "command",
      message: "command is required and must be a single-line string"
    };
  let sshIdentityFile = null;
  if (obj2.sshIdentityFile !== void 0 && obj2.sshIdentityFile !== null) {
    if (typeof obj2.sshIdentityFile != "string")
      return { ok: !1, reason: "identity_file_invalid", field: "sshIdentityFile", message: "sshIdentityFile must be a string" };
    let trimmedKey = obj2.sshIdentityFile.trim();
    if (trimmedKey) {
      if (trimmedKey.startsWith("-") || CONTROL_RE.test(trimmedKey))
        return { ok: !1, reason: "identity_file_invalid", field: "sshIdentityFile", message: "sshIdentityFile path is invalid" };
      if (/\.ppk$/i.test(trimmedKey))
        return { ok: !1, reason: "identity_file_ppk", field: "sshIdentityFile", message: "PuTTY .ppk keys are not supported; convert to OpenSSH format" };
      sshIdentityFile = trimmedKey;
    }
  }
  let startDirectory = null;
  if (obj2.startDirectory !== void 0 && obj2.startDirectory !== null) {
    if (typeof obj2.startDirectory != "string")
      return { ok: !1, reason: "start_directory_invalid", field: "startDirectory", message: "startDirectory must be a string" };
    let trimmedDir = obj2.startDirectory.trim();
    if (trimmedDir) {
      if (!validateRemoteFolder(trimmedDir))
        return {
          ok: !1,
          reason: "start_directory_invalid",
          field: "startDirectory",
          message: 'startDirectory must start with "/", "~/", or be "~"'
        };
      startDirectory = trimmedDir;
    }
  }
  return {
    ok: !0,
    value: {
      id,
      name: nameRaw,
      command,
      sshIdentityFile,
      startDirectory
    }
  };
}
function parseHostCommand(rawCommand, platform2 = process.platform) {
  let s = rawCommand.trim();
  if (!s || CONTROL_RE.test(s))
    return { ok: !1, reason: "command_empty", message: "Command is empty or contains control characters" };
  let program = "", rest2 = "";
  if (s.startsWith("'") || s.startsWith('"')) {
    let quote = s[0], closeIdx = s.indexOf(quote, 1);
    if (closeIdx === -1)
      return { ok: !1, reason: "unclosed_quote", message: "Unclosed quote around program path" };
    program = s.slice(1, closeIdx);
    let afterQuote = s.slice(closeIdx + 1);
    if (afterQuote.length > 0 && !/^\s/.test(afterQuote))
      return { ok: !1, reason: "unclosed_quote", message: "Quoted program path must be followed by a space" };
    rest2 = afterQuote.trim();
  } else {
    let spaceIdx = s.search(/\s/);
    if (spaceIdx === -1 ? (program = s, rest2 = "") : (program = s.slice(0, spaceIdx), rest2 = s.slice(spaceIdx + 1).trim()), program.includes("'") || program.includes('"'))
      return { ok: !1, reason: "unclosed_quote", message: "Quotes may only wrap the entire program path" };
  }
  if (!program)
    return { ok: !1, reason: "command_empty", message: "Program path is empty" };
  if (rest2.includes("'") || rest2.includes('"'))
    return {
      ok: !1,
      reason: "quotes_in_arguments",
      message: "Quotes work only around the program path; put quoted arguments in a script"
    };
  let args = rest2 ? rest2.split(/ +/).filter(Boolean) : [];
  if (platform2 === "win32") {
    if (program.startsWith("\\\\") || program.startsWith("//"))
      return {
        ok: !1,
        reason: "windows_unc_path",
        message: "Network UNC paths such as \\\\server\\share are not supported on Windows"
      };
    if (program.startsWith("/"))
      return {
        ok: !1,
        reason: "wrong_platform_posix_path",
        message: "This command uses a macOS or Linux path and cannot run on Windows"
      };
    if (program.startsWith("~"))
      return {
        ok: !1,
        reason: "tilde_in_program_path",
        message: 'Program path cannot start with "~"; use a full path from the drive letter'
      };
    if (/%[^%]*%/.test(program) || program.includes("%") || program.includes("$"))
      return {
        ok: !1,
        reason: "windows_variable_in_path",
        message: "Variables such as %USERPROFILE% are not expanded in the program path"
      };
    if (NON_ASCII_RE.test(program))
      return {
        ok: !1,
        reason: "windows_non_ascii_path",
        message: "Program path on Windows must contain only ASCII characters"
      };
    if (!WIN_DRIVE_RE.test(program))
      return {
        ok: !1,
        reason: "windows_bare_program_name",
        message: "On Windows, start the command with the full path of an .exe, .cmd, or .bat file from the drive letter"
      };
    if (!WIN_EXT_RE.test(program))
      return {
        ok: !1,
        reason: "windows_invalid_extension",
        message: "On Windows, the program must be an .exe, .cmd, or .bat file"
      };
    let isBatch = WIN_BATCH_EXT_RE.test(program);
    if (isBatch && WIN_BATCH_UNSAFE_PATH_RE.test(program))
      return {
        ok: !1,
        reason: "windows_batch_unsafe_path",
        message: 'A .cmd or .bat file path cannot contain "&", "^", or ";", even in quotes'
      };
    for (let arg of args) {
      if (arg.startsWith("~"))
        return {
          ok: !1,
          reason: "tilde_in_argument",
          message: 'Arguments cannot start with "~"; put complex arguments in a script'
        };
      if (arg.endsWith("\\"))
        return {
          ok: !1,
          reason: "windows_arg_trailing_backslash",
          message: 'Arguments on Windows cannot end with "\\"'
        };
      if (!WIN_ARG_RE.test(arg))
        return {
          ok: !1,
          reason: "forbidden_argument_char",
          message: `Argument "${arg}" contains unsupported characters; put pipes, variables, or special characters in a script`
        };
    }
    return { ok: !0, executable: program, args, isWindowsBatch: isBatch };
  }
  if (WIN_DRIVE_RE.test(program) || program.startsWith("\\\\"))
    return {
      ok: !1,
      reason: "wrong_platform_windows_path",
      message: "This command uses a Windows path and cannot run on macOS or Linux"
    };
  if (program.startsWith("~"))
    return {
      ok: !1,
      reason: "tilde_in_program_path",
      message: 'Paths starting with "~" do not work; use a full path starting with "/"'
    };
  if (program.startsWith("./") || program.startsWith("../") || !program.startsWith("/") && program.includes("/"))
    return {
      ok: !1,
      reason: "relative_program_path",
      message: 'Relative program paths do not work; write a bare program name on PATH or a full path from "/"'
    };
  if (!program.startsWith("/") && !UNIX_BARE_PROGRAM_RE.test(program))
    return {
      ok: !1,
      reason: "forbidden_argument_char",
      message: "Bare program name contains invalid characters; shell aliases, functions, and variables do not work"
    };
  for (let arg of args) {
    if (arg.startsWith("~"))
      return {
        ok: !1,
        reason: "tilde_in_argument",
        message: 'Arguments cannot start with "~"; put home-relative paths in a script'
      };
    if (!UNIX_ARG_RE.test(arg))
      return {
        ok: !1,
        reason: "forbidden_argument_char",
        message: `Argument "${arg}" contains unsupported characters; put pipes, variables, or URLs with ?/& in an executable script`
      };
  }
  return { ok: !0, executable: program, args, isWindowsBatch: !1 };
}
function parseHostCommandOutput(stdout, entryStartDirectory = null) {
  let trimmed = stdout.replace(/(?:\r?\n)+$/, "").trim();
  if (!trimmed)
    return {
      ok: !1,
      code: "OUTPUT_EMPTY",
      message: "The command printed nothing on standard output"
    };
  if (trimmed.startsWith("{")) {
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return trimmed.split(/\r?\n/).filter((l2) => l2.trim().length > 0).length > 1 ? {
        ok: !1,
        code: "OUTPUT_EXTRA_LINES",
        message: "The command printed extra lines besides the host output; wrap the tool so it prints only the host"
      } : {
        ok: !1,
        code: "OUTPUT_INVALID_JSON",
        message: "The command printed malformed JSON on standard output"
      };
    }
    if (typeof parsed != "object" || parsed === null || Array.isArray(parsed))
      return {
        ok: !1,
        code: "OUTPUT_INVALID_JSON",
        message: "JSON output must be a single object with sshHost"
      };
    let obj2 = parsed;
    for (let k2 of Object.keys(obj2))
      if (!ALLOWED_JSON_OUTPUT_KEYS.has(k2))
        return {
          ok: !1,
          code: "OUTPUT_INVALID_JSON",
          message: `JSON output contains unsupported field "${k2}"`
        };
    if (typeof obj2.sshHost != "string" || !obj2.sshHost.trim())
      return {
        ok: !1,
        code: "OUTPUT_INVALID_JSON",
        message: "JSON output must contain a non-empty string sshHost"
      };
    let sshHost = obj2.sshHost.trim();
    if (validateSshHost(sshHost) !== null)
      return {
        ok: !1,
        code: "OUTPUT_INVALID_HOST",
        message: `The printed sshHost "${sshHost.slice(0, 80)}" is not a valid SSH host`
      };
    let sshPort = null;
    if (obj2.sshPort !== void 0 && obj2.sshPort !== null) {
      if (typeof obj2.sshPort != "number" || !Number.isInteger(obj2.sshPort) || obj2.sshPort < 1 || obj2.sshPort > 65535)
        return {
          ok: !1,
          code: "OUTPUT_INVALID_JSON",
          message: "JSON field sshPort must be an integer between 1 and 65535"
        };
      sshPort = obj2.sshPort;
    }
    let startDirectory = entryStartDirectory;
    if (obj2.startDirectory !== void 0 && obj2.startDirectory !== null) {
      if (typeof obj2.startDirectory != "string" || !validateRemoteFolder(obj2.startDirectory))
        return {
          ok: !1,
          code: "OUTPUT_INVALID_JSON",
          message: 'JSON field startDirectory must start with "/", "~/", or be "~"'
        };
      startDirectory = obj2.startDirectory.trim();
    }
    return {
      ok: !0,
      sshHost,
      sshPort,
      startDirectory,
      format: "json"
    };
  }
  let lines = trimmed.split(/\r?\n/);
  if (lines.length > 1)
    return {
      ok: !1,
      code: "OUTPUT_EXTRA_LINES",
      message: `The command printed ${lines.length} lines on standard output; it must print only the host on one line`
    };
  let lineHost = lines[0].trim();
  return validateSshHost(lineHost) !== null ? {
    ok: !1,
    code: "OUTPUT_INVALID_HOST",
    message: `The printed line "${lineHost.slice(0, 80)}" is not a valid SSH host`
  } : {
    ok: !0,
    sshHost: lineHost,
    sshPort: null,
    startDirectory: entryStartDirectory,
    format: "line"
  };
}
function redactLastStderrLine(stderr) {
  let lines = stderr.split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean);
  return lines.length === 0 ? null : lines[lines.length - 1].replace(/((?:password|passphrase|token|secret|api[_-]?key|authorization|bearer)\s*[:=\s]\s*)\S+/gi, "$1***").slice(0, 500);
}
async function executeHostCommandProcess(opts) {
  let platform2 = opts.platform ?? process.platform, cwd = opts.cwd ?? os16.homedir(), env2 = sshChildEnv(opts.env ?? process.env), timeoutMs = opts.timeoutMs ?? 6e5, maxStdoutBytes = opts.maxStdoutBytes ?? 65536, spawnFn = opts.spawnFn ?? ((cmd, a, o) => spawn16(cmd, a, { ...o, env: env2 })), killTree2 = opts.killTreeFn ?? killProcessTree2, bin = opts.executable, binArgs = [...opts.args];
  platform2 === "win32" && opts.isWindowsBatch && !opts.spawnFn && (bin = env2.ComSpec || "C:\\Windows\\System32\\cmd.exe", binArgs = ["/d", "/c", opts.executable, ...opts.args]);
  let child;
  try {
    child = spawnFn(bin, binArgs, {
      cwd,
      env: env2,
      shell: !1,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: !0
    });
  } catch (err) {
    return {
      outcome: "spawn_error",
      exitCode: null,
      stdout: "",
      lastStderrLine: null,
      spawnError: err instanceof Error ? err.message : String(err)
    };
  }
  let stdoutChunks = [], stderrChunks = [], stdoutBytes = 0, stderrBytes = 0, abortedReason = null, killPromise = null, terminateTree = async (reason) => (abortedReason || (abortedReason = reason), killPromise || (killPromise = (async () => {
    child.pid && await killTree2(child.pid);
    try {
      child.kill("SIGKILL");
    } catch {
    }
    await waitForExit(child, 2e3);
  })(), killPromise));
  return opts.onCancelRegister?.(() => terminateTree("cancelled")), child.stdout?.on("data", (chunk2) => {
    let buf = Buffer.isBuffer(chunk2) ? chunk2 : Buffer.from(chunk2);
    stdoutBytes += buf.length, stdoutBytes <= maxStdoutBytes ? stdoutChunks.push(buf) : abortedReason || terminateTree("too_large");
  }), child.stderr?.on("data", (chunk2) => {
    let buf = Buffer.isBuffer(chunk2) ? chunk2 : Buffer.from(chunk2);
    if (stderrBytes += buf.length, stderrBytes <= 16 * 1024)
      stderrChunks.push(buf);
    else
      for (stderrChunks.push(buf.subarray(-4096)); stderrChunks.length > 4; ) stderrChunks.shift();
  }), new Promise((resolve10) => {
    let settled = !1, timer = setTimeout(() => {
      terminateTree("timeout").then(() => {
        if (settled) return;
        settled = !0;
        let stderrText = Buffer.concat(stderrChunks).toString("utf8");
        resolve10({
          outcome: "timeout",
          exitCode: null,
          stdout: "",
          lastStderrLine: redactLastStderrLine(stderrText),
          spawnError: null
        });
      });
    }, timeoutMs), finish = (exitCode, spawnErr) => {
      if (settled) return;
      settled = !0, clearTimeout(timer);
      let stderrText = Buffer.concat(stderrChunks).toString("utf8"), lastStderrLine = redactLastStderrLine(stderrText);
      if (abortedReason) {
        resolve10({
          outcome: abortedReason,
          exitCode,
          stdout: "",
          lastStderrLine,
          spawnError: null
        });
        return;
      }
      if (spawnErr) {
        resolve10({
          outcome: "spawn_error",
          exitCode: null,
          stdout: "",
          lastStderrLine: lastStderrLine ?? redactLastStderrLine(spawnErr.message),
          spawnError: spawnErr.message
        });
        return;
      }
      resolve10({
        outcome: "exited",
        exitCode: exitCode ?? 1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        lastStderrLine,
        spawnError: null
      });
    };
    child.once("error", (err) => finish(null, err)), child.once("close", (code) => {
      abortedReason && killPromise ? killPromise.then(() => finish(code, null)) : finish(code, null);
    });
  });
}
function buildMachineCostWarning(input2) {
  let printedHost = input2.printedHost ?? null, hostNote = printedHost ? ` (${printedHost})` : "";
  return {
    mayHaveCreatedMachine: !0,
    reason: input2.reason,
    entryId: input2.entry.id,
    entryName: input2.entry.name,
    command: input2.entry.command,
    printedHost,
    message: `Fluxgate Workbench does not stop or delete remote machines. A machine created by "${input2.entry.name}"${hostNote} may still be running and costing money.`,
    cleanupGuidance: `Check your provisioning tool for any running machine created by "${input2.entry.command}"${hostNote} and delete it with your tool when you no longer need it.`,
    cloudReservation: {
      available: !1,
      reason: "fluxgate_cloud_not_configured"
    }
  };
}
function buildWindowsWrapperCmd(toolExePath, args = ["create"]) {
  let cmdString = [toolExePath.includes(" ") ? `'${toolExePath}'` : toolExePath, ...args].join(" "), parsed = parseHostCommand(cmdString, "win32");
  if (!parsed.ok) return parsed;
  if (WIN_BATCH_UNSAFE_PATH_RE.test(parsed.executable) || parsed.executable.includes('"'))
    return {
      ok: !1,
      reason: "windows_batch_unsafe_path",
      message: 'Tool path cannot contain "&", "^", ";", or quotes'
    };
  let argTail = parsed.args.length ? ` ${parsed.args.join(" ")}` : "";
  return { ok: !0, script: [
    "@echo off",
    "setlocal",
    'set "host="',
    'set "out=%TEMP%\\fluxgate-host-%RANDOM%.txt"',
    `call "${parsed.executable}"${argTail} > "%out%"`,
    'set "code=%ERRORLEVEL%"',
    'for /f "usebackq delims=" %%L in ("%out%") do set "host=%%L"',
    'del "%out%"',
    'if not "%code%"=="0" exit /b %code%',
    "setlocal EnableDelayedExpansion",
    "echo(!host!"
  ].join(`\r
`) };
}
let HOST_COMMAND_ID_RE, CONTROL_RE, UNIX_BARE_PROGRAM_RE, UNIX_ARG_RE, WIN_ARG_RE, WIN_DRIVE_RE, WIN_EXT_RE, WIN_BATCH_EXT_RE, WIN_BATCH_UNSAFE_PATH_RE, NON_ASCII_RE, ALLOWED_JSON_OUTPUT_KEYS, WINDOWS_WRAPPER_CMD_EXAMPLE;




    HOST_COMMAND_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, CONTROL_RE = /[\u0000-\u001f\u007f]/, UNIX_BARE_PROGRAM_RE = /^[A-Za-z0-9._+-]+$/, UNIX_ARG_RE = /^[A-Za-z0-9+,\-./:=@_~]+$/, WIN_ARG_RE = /^[A-Za-z0-9+,\-./:=@_~\\]+$/, WIN_DRIVE_RE = /^[A-Za-z]:[\\/]/, WIN_EXT_RE = /\.(?:exe|cmd|bat)$/i, WIN_BATCH_EXT_RE = /\.(?:cmd|bat)$/i, WIN_BATCH_UNSAFE_PATH_RE = /[&^;]/, NON_ASCII_RE = /[^\x20-\x7e]/;
    ALLOWED_JSON_OUTPUT_KEYS = /* @__PURE__ */ new Set(["sshHost", "sshPort", "startDirectory"]);
    WINDOWS_WRAPPER_CMD_EXAMPLE = `@echo off
setlocal
set "host="
set "out=%TEMP%\\acme-dev-%RANDOM%.txt"
call "C:\\Program Files\\Acme\\acme-dev.exe" create > "%out%"
set "code=%ERRORLEVEL%"
for /f "usebackq delims=" %%L in ("%out%") do set "host=%%L"
del "%out%"
if not "%code%"=="0" exit /b %code%
setlocal EnableDelayedExpansion
echo(!host!`;

export { ALLOWED_JSON_OUTPUT_KEYS, CONTROL_RE, HOST_COMMAND_ID_RE, NON_ASCII_RE, UNIX_ARG_RE, UNIX_BARE_PROGRAM_RE, WINDOWS_WRAPPER_CMD_EXAMPLE, WIN_ARG_RE, WIN_BATCH_EXT_RE, WIN_BATCH_UNSAFE_PATH_RE, WIN_DRIVE_RE, WIN_EXT_RE, buildMachineCostWarning, buildWindowsWrapperCmd, executeHostCommandProcess, parseHostCommand, parseHostCommandOutput, redactLastStderrLine, validateHostCommandSchema };
