// --fluxgate-handoff=<code> is honoured only before "--". Everything after "--" is data handed over
// by the OS (the fluxgate:// protocol is registered as `exe -- "%1"`), never a switch, so a handoff
// code can only come from the command line that starts the app, not from a link.
var HANDOFF_PREFIX = "--fluxgate-handoff=";
function handoffCodeFromArgv(argv: unknown): string {
  if (!Array.isArray(argv)) return "";
  const end = argv.indexOf("--");
  const head = end < 0 ? argv : argv.slice(0, end);
  const arg = head.find((a): a is string => typeof a === "string" && a.startsWith(HANDOFF_PREFIX));
  return arg ? arg.slice(HANDOFF_PREFIX.length) : "";
}

export { HANDOFF_PREFIX, handoffCodeFromArgv };
