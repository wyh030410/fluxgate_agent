// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function hostArgs(ep2, opts, remoteCommand) {
  let args = [
    "-T",
    ...FORWARDING_OFF,
    ...NO_MULTIPLEXING,
    "-o",
    `ServerAliveInterval=${15}`,
    "-o",
    `ServerAliveCountMax=${3}`,
    "-o",
    `StrictHostKeyChecking=${opts.interactive ? "ask" : "yes"}`,
    "-o",
    "RequestTTY=no",
    "-o",
    "RemoteCommand=none",
    "-o",
    "BatchMode=no"
  ];
  return opts.connectTimeout !== null && args.push("-o", `ConnectTimeout=${opts.connectTimeout}`), ep2.hostname && args.push("-o", `HostName=${ep2.hostname}`), ep2.user && args.push("-l", ep2.user), ep2.portArg && args.push("-p", String(ep2.portArg)), ep2.extraIdentity && args.push("-i", ep2.extraIdentity), opts.subsystem && args.push("-s"), args.push("--", ep2.destination), opts.subsystem ? args.push(opts.subsystem) : remoteCommand && args.push(remoteCommand), args;
}
function shQuote(word) {
  return word === "" ? "''" : /^[A-Za-z0-9_@%+=:,./-]+$/.test(word) ? word : `'${word.replace(/'/g, "'\\''")}'`;
}
function shPath(p) {
  return p === "~" ? '"$HOME"' : p.startsWith("~/") ? `"$HOME"/${shQuote(p.slice(2))}` : shQuote(p);
}
let FORWARDING_OFF, NO_MULTIPLEXING;

    FORWARDING_OFF = [
      "-o",
      "ClearAllForwardings=yes",
      "-o",
      "ForwardAgent=no",
      "-o",
      "ForwardX11=no",
      "-o",
      "Tunnel=no",
      "-o",
      "PermitLocalCommand=no"
    ], NO_MULTIPLEXING = ["-o", "ControlMaster=no", "-o", "ControlPath=none"];

export { FORWARDING_OFF, NO_MULTIPLEXING, hostArgs, shPath, shQuote };
