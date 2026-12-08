// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { redactSecrets } from "../../errors";
import { LOG_NAME, LOG_OLD_NAME, runDirFor } from "./layout";

function attribution(input2) {
  let users = [...new Set(input2.processes.filter((p) => p.command.includes("/.fluxgate/remote/")).map((p) => p.user))];
  return {
    sshUser: input2.endpoint.user,
    sshHost: input2.endpoint.hostname,
    sshPort: input2.endpoint.effectivePort,
    remoteUser: input2.hello?.user ?? null,
    processUsers: users,
    elevated: !1,
    // First connect: preflight, SFTP probe and engine checks are separate logins (W5); later connects: at least the version check.
    logins: { perConnect: 1, helperLink: 1, perTerminalTab: 1, perBangCommand: 1, maxSessionsOne: input2.maxSessionsOne, note: "one_login_per_channel" }
  };
}
function remoteLogPaths(clientId) {
  return { current: `${runDirFor(clientId)}/${LOG_NAME}`, old: `${runDirFor(clientId)}/${LOG_OLD_NAME}`, inLocalZip: !1 };
}
function redactRemoteLog(text9, names) {
  let out2 = redactSecrets(text9), esc2 = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  names.home && names.home.length > 1 && (out2 = out2.replace(new RegExp(esc2(names.home), "g"), "~"));
  for (let h of names.hosts ?? []) h && h.length > 1 && (out2 = out2.replace(new RegExp(esc2(h), "gi"), "<host>"));
  return names.user && names.user.length > 1 && (out2 = out2.replace(new RegExp(`\\b${esc2(names.user)}\\b`, "g"), "<user>")), out2;
}

export { attribution, redactRemoteLog, remoteLogPaths };
