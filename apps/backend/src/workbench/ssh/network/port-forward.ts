// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { validateSshHost } from "../connection-form";

function invalid6(field) {
  throw new WorkbenchError("INVALID_COMMAND", `invalid port forwarding ${field}`, { hint: "ssh_port_forward_invalid", detail: field });
}
function port(value, field) {
  return (typeof value != "number" || !Number.isInteger(value) || value < 1 || value > 65535) && invalid6(field), value;
}
function validatePortForwardParams(params, kind) {
  let localPort = port(params.localPort, "localPort"), remotePort = kind === "dynamic" ? params.remotePort : port(params.remotePort, "remotePort"), remoteHost = String(params.remoteHost ?? "");
  kind === "local" && !(HOST_RE2.test(remoteHost) || V6_RE2.test(remoteHost)) && invalid6("remoteHost");
  let sshHost = String(params.sshHost ?? "").trim();
  validateSshHost(sshHost) !== null && invalid6("sshHost");
  let sshUser = params.sshUser ?? null;
  sshUser !== null && (!USER_RE3.test(sshUser) || sshHost.includes("@")) && invalid6("sshUser");
  let sshPort = params.sshPort === null || params.sshPort === void 0 ? null : port(params.sshPort, "sshPort"), identityFile = params.identityFile ?? null;
  return identityFile !== null && (!identityFile || identityFile.startsWith("-") || KEY_PATH_FORBIDDEN.test(identityFile)) && invalid6("identityFile"), { localPort, remoteHost, remotePort, sshHost, sshPort, sshUser, identityFile };
}
function shQuote2(word) {
  return /^[A-Za-z0-9_@%+=:,./~-]+$/.test(word) ? word : `'${word.replace(/'/g, "'\\''")}'`;
}
function psQuote(word) {
  return /^-[A-Za-z]$/.test(word) || /^[A-Za-z0-9_][A-Za-z0-9_./]*$/.test(word) ? word : `'${word.replace(/'/g, "''")}'`;
}
function cmdQuote(word) {
  return /["%!^&|<>\r\n]/.test(word) && invalid6("word"), /^[A-Za-z0-9_@+=:,./\\-]+$/.test(word) ? word : `"${word}"`;
}
function argv(kind, params) {
  let p = validatePortForwardParams(params, kind), out2 = ["ssh", "-N"];
  return kind === "local" ? out2.push("-L", `${p.localPort}:${p.remoteHost}:${p.remotePort}`) : kind === "remote" ? out2.push("-R", `${p.remotePort}:localhost:${p.localPort}`) : out2.push("-D", String(p.localPort)), p.sshPort && p.sshPort !== 22 && out2.push("-p", String(p.sshPort)), p.identityFile && out2.push("-i", p.identityFile), out2.push("--", p.sshUser ? `${p.sshUser}@${p.sshHost}` : p.sshHost), out2;
}
function buildPortForwardCommands(kind, params) {
  let words2 = argv(kind, params);
  return { posix: words2.map(shQuote2).join(" "), powershell: words2.map(psQuote).join(" "), cmd: words2.map(cmdQuote).join(" ") };
}
function buildLocalForwardCommand(params) {
  return buildPortForwardCommands("local", params).posix;
}
function buildRemoteForwardCommand(params) {
  return buildPortForwardCommands("remote", params).posix;
}
function buildDynamicForwardCommand(params) {
  return buildPortForwardCommands("dynamic", params).posix;
}
function classifyPortForwardError(stderr) {
  return /administratively prohibited|open failed.*administratively/i.test(stderr) ? "administratively_prohibited" : /bind.*failed|address already in use|cannot bind|could not bind/i.test(stderr) ? "bind_failed" : /channel.*open failed|connect to.*failed|connection refused/i.test(stderr) ? "channel_open_failed" : "unknown";
}
let HOST_RE2, V6_RE2, USER_RE3, KEY_PATH_FORBIDDEN;


    HOST_RE2 = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,252}$/, V6_RE2 = /^\[[0-9A-Fa-f:.]+\]$/, USER_RE3 = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/, KEY_PATH_FORBIDDEN = /[\u0000-\u001f\u007f"%!`$;&|<>^]/;

export { HOST_RE2, KEY_PATH_FORBIDDEN, USER_RE3, V6_RE2, argv, buildDynamicForwardCommand, buildLocalForwardCommand, buildPortForwardCommands, buildRemoteForwardCommand, classifyPortForwardError, cmdQuote, invalid6, port, psQuote, shQuote2, validatePortForwardParams };
