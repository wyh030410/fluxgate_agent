// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWindowsPath } from "./capabilities";
import { FORWARDING_OFF, NO_MULTIPLEXING, shQuote } from "../ssh-args";
import { sshChildEnv } from "../transport";

function remoteTerminalPlan(input2) {
  if (input2.remoteOs === "windows" && isWindowsPath(input2.remoteCwd)) return { available: !1, reason: "windows_path" };
  if (!input2.clientPath) return { available: !1, reason: "no_ssh_client" };
  let ep2 = input2.endpoint;
  if (!ep2) return { available: !1, reason: "not_connected" };
  let args = [
    "-tt",
    ...FORWARDING_OFF,
    ...NO_MULTIPLEXING,
    "-o",
    `ServerAliveInterval=${15}`,
    "-o",
    `ServerAliveCountMax=${3}`,
    "-o",
    "StrictHostKeyChecking=yes",
    "-o",
    "RequestTTY=force",
    "-o",
    "RemoteCommand=none"
  ];
  ep2.hostname && args.push("-o", `HostName=${ep2.hostname}`), ep2.user && args.push("-l", ep2.user), ep2.portArg && args.push("-p", String(ep2.portArg)), ep2.extraIdentity && args.push("-i", ep2.extraIdentity);
  let cwd = input2.remoteCwd.startsWith("~/") ? `"$HOME"/${shQuote(input2.remoteCwd.slice(2))}` : shQuote(input2.remoteCwd);
  args.push("--", ep2.destination, `cd ${cwd} && exec "\${SHELL:-/bin/sh}" -l`);
  let env2 = sshChildEnv(input2.baseEnv ?? process.env);
  return delete env2.SSH_ASKPASS, delete env2.SSH_ASKPASS_REQUIRE, { available: !0, file: input2.clientPath, args, env: env2, remoteCwd: input2.remoteCwd, loginsAdded: 1 };
}

export { remoteTerminalPlan };
