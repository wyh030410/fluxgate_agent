// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SshFailure, stderrDetail } from "./errors";
import { knownHostsName } from "./known-hosts";

function parseChangedKeyWarning(stderr) {
  if (!/REMOTE HOST IDENTIFICATION HAS CHANGED|has changed and you have requested strict checking/i.test(stderr)) return null;
  let fp2 = /The fingerprint for the (\S+) key sent by the remote host is\s*\r?\n?\s*(SHA256:[A-Za-z0-9+/=]+|MD5:[0-9a-f:]+)/i.exec(stderr), offending = [];
  for (let m of stderr.matchAll(/Offending (\S+) key in (.+?):(\d+)\s*$/gim))
    offending.push({ keyType: m[1], file: m[2].trim(), line: Number(m[3]) });
  let name40 = /Host key for (\S+) has changed/i.exec(stderr)?.[1] ?? null;
  return { keyType: fp2?.[1] ?? null, fingerprint: fp2?.[2] ?? null, offending, name: name40 };
}
function q2(arg) {
  return /^[A-Za-z0-9_@%+=:,./~[\]-]+$/.test(arg) ? arg : `"${arg.replace(/(["\\$`])/g, "\\$1")}"`;
}
function sshCmd(ctx, extra = [], host = ctx.sshHost) {
  let parts = ["ssh", ...extra];
  return ctx.port && host === ctx.sshHost && parts.push("-p", String(ctx.port)), parts.push(q2(host)), parts.join(" ");
}
function hostKeyCommands(ctx) {
  let out2 = [
    { label: "check_host_key", command: sshCmd(ctx) },
    { label: "show_trusted_keys", command: sshCmd(ctx, ["-v", "-S", "none"]) }
  ];
  for (let jump of ctx.jumpHosts ?? []) out2.push({ label: "show_trusted_keys_jump", command: sshCmd(ctx, ["-v", "-S", "none"], jump) });
  return out2;
}
function failure(code, message, stderr, params, commands = [], side2) {
  return new SshFailure(code, message, { detail: stderrDetail(stderr), params, commands, side: side2 });
}
function markerCode(text9) {
  let m = /^FLUXGATE_ERR=([A-Z_]+)(?:[ \t]+(.*))?$/m.exec(text9);
  return m ? { code: m[1], info: (m[2] ?? "").trim() } : null;
}
function classifySshFailure(input2, ctx) {
  let { stderr } = input2, out2 = input2.stdout ?? "", host = ctx.sshHost, params = { host };
  if (ctx.port && (params.port = ctx.port), input2.spawnError?.code === "ENOENT")
    return failure("OPENSSH_CLIENT_MISSING", "ssh client not found", stderr || String(input2.spawnError.message), params);
  let marker40 = markerCode(out2) ?? markerCode(stderr);
  if (marker40) {
    let side2 = marker40.code === "ENOSPC" || marker40.code === "EDQUOT" ? ctx.phase === "prepare_local" ? "local" : "remote" : void 0, commands = [];
    return marker40.code === "CLI_UNRESPONSIVE" && ctx.remoteCheckCommand && commands.push({ label: "remote_check", command: ctx.remoteCheckCommand }), marker40.code === "SHELL_BROKEN" && commands.push({ label: "check_shell", command: sshCmd(ctx, [], host) + " echo ok" }), failure(marker40.code, `remote reported ${marker40.code}`, `${stderr}
${out2}`, { ...params, info: marker40.info }, commands, side2);
  }
  let changed = parseChangedKeyWarning(stderr);
  return changed ? failure("HOST_KEY_CHANGED", "host key changed", stderr, {
    ...params,
    keyType: changed.keyType ?? "",
    fingerprint: changed.fingerprint ?? "",
    name: changed.name ?? knownHostsName(host, ctx.port),
    // Exact saved lines ssh named; "Trust new key" removes only these after the user's check (ERR-09 / ERR-10).
    offending: JSON.stringify(changed.offending)
  }, hostKeyCommands(ctx)) : /Host key verification failed|Host denied \(verification failed\)/i.test(stderr) ? ctx.rejectedHostKey ? failure("HOST_KEY_REJECTED", "host key not trusted by the user", stderr, params) : /No \S+ host key is known for/i.test(stderr) || /host key is not known/i.test(stderr) ? failure("HOST_KEY_UNKNOWN", "unknown host key refused", stderr, params, hostKeyCommands(ctx)) : failure("HOST_KEY_UNVERIFIABLE", "host key refused", stderr, params, hostKeyCommands(ctx)) : /No \S+ host key is known for .* and you have requested strict checking/i.test(stderr) ? failure("HOST_KEY_UNKNOWN", "unknown host key refused", stderr, params, hostKeyCommands(ctx)) : /subsystem request failed on channel/i.test(stderr) ? failure("SFTP_UNAVAILABLE", "sftp subsystem not offered", stderr, params, [{ label: "check_sftp", command: sftpCmd(ctx) }]) : /channel \d+: open failed: administratively prohibited|session open refused by peer|open failed: .*too many|Channel open failure/i.test(stderr) ? failure("SESSION_LIMIT", "server refused another session on this connection", stderr, params) : /No space left on device|ENOSPC/i.test(stderr + out2) ? failure("ENOSPC", "no space left", `${stderr}
${out2}`, params, [], ctx.phase === "prepare_local" ? "local" : "remote") : /Disk quota exceeded|EDQUOT/i.test(stderr + out2) ? failure("EDQUOT", "disk quota exceeded", `${stderr}
${out2}`, params, [], ctx.phase === "prepare_local" ? "local" : "remote") : /Timeout, server \S+ not responding/i.test(stderr) ? failure("LOGIN_SILENT_TIMEOUT", "server sent nothing for 45 s", stderr, { ...params, seconds: 45 }) : /Connection timed out|Operation timed out|timed out during banner exchange/i.test(stderr) ? failure("CONNECT_TIMEOUT", "connection timed out", stderr, { ...params, seconds: ctx.timeoutSeconds ?? 30 }) : /Could not resolve hostname|Name or service not known|No such host is known|nodename nor servname/i.test(stderr) ? failure("HOST_UNRESOLVED", "host name not resolved", stderr, params) : /Connection refused/i.test(stderr) ? failure("CONNECTION_REFUSED", "connection refused", stderr, params) : /Permission denied \(|Too many authentication failures|Authentication failed/i.test(stderr) ? ctx.cancelledPrompt ? failure("PROMPT_CANCELLED", "prompt cancelled", stderr, params) : failure("AUTH_FAILED", "authentication failed", stderr, params, [{ label: "check_login", command: sshCmd(ctx) }]) : /invalid format|PuTTY-User-Key-File/i.test(stderr) && /\.ppk/i.test(stderr) ? failure("PPK_KEY_UNSUPPORTED", "PuTTY key not supported", stderr, params, [ppkCommand()]) : /Connection closed by|Connection reset by|kex_exchange_identification|Bad packet length|port 65535/i.test(stderr) ? failure("CONNECTION_CLOSED", "connection closed by the remote side", stderr, params) : ctx.cancelledPrompt ? failure("PROMPT_CANCELLED", "prompt cancelled", stderr, params) : failure("SSH_FAILED", `ssh exited with ${input2.exitCode ?? "signal"}`, stderr, { ...params, exitCode: input2.exitCode ?? -1 });
}
function sftpCmd(ctx) {
  return ["sftp", ...ctx.port ? ["-P", String(ctx.port)] : [], q2(ctx.sshHost)].join(" ");
}
function ppkCommand(path107 = "key.ppk") {
  return { label: "convert_ppk", command: `puttygen ${q2(path107)} -O private-openssh -o ${q2(path107.replace(/\.ppk$/i, ""))}` };
}

export { classifySshFailure, failure, hostKeyCommands, markerCode, parseChangedKeyWarning, ppkCommand, q2, sftpCmd, sshCmd };
