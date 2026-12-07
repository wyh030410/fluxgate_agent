// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var REFUSED_DEBUG_SWITCHES = Object.freeze([
  "inspect",
  "inspect-brk",
  "inspect-port",
  "inspect-publish-uid",
  "inspect-brk-node",
  "debug",
  "debug-brk",
  "remote-debugging-port",
  "remote-debugging-pipe",
  "remote-debugging-address",
  "remote-debugging-socket-name"
]);
var REFUSED_PREFIXES = ["inspect", "remote-debugging"];
function switchName(arg, platform) {
  let rest = null;
  if (arg.startsWith("--")) rest = arg.slice(2);
  else if (arg.startsWith("-")) rest = arg.slice(1);
  else if (platform === "win32" && arg.startsWith("/")) rest = arg.slice(1);
  if (!rest) return null;
  const eq = rest.indexOf("=");
  const name = (eq >= 0 ? rest.slice(0, eq) : rest).trim().toLowerCase();
  return name ? { name, value: eq >= 0 ? rest.slice(eq + 1) : null } : null;
}
function refusedName(name) {
  return REFUSED_DEBUG_SWITCHES.includes(name) || REFUSED_PREFIXES.some((p) => name === p || name.startsWith(`${p}-`));
}
function findRefusedDebugSwitches(argv, opts = {}) {
  const platform = opts.platform ?? process.platform;
  const found = /* @__PURE__ */ new Set();
  for (const raw of argv.slice(1)) {
    if (typeof raw !== "string") continue;
    if (raw === "--") break;
    const s = switchName(raw, platform);
    if (!s) continue;
    if (refusedName(s.name)) found.add(s.name);
    else if (s.name === "js-flags" && /inspect|debug/i.test(s.value ?? "")) found.add("js-flags");
  }
  if (opts.hasSwitch) {
    for (const name of REFUSED_DEBUG_SWITCHES) {
      try {
        if (opts.hasSwitch(name)) found.add(name);
      } catch {
      }
    }
  }
  return [...found].sort();
}
function refuseDebugLaunch(o) {
  if (!o.packaged) return false;
  const refused = findRefusedDebugSwitches(o.argv, { hasSwitch: o.hasSwitch, platform: o.platform });
  if (!refused.length) return false;
  try {
    o.log(`launch refused: debugging switches are not allowed in a packaged build (${refused.join(", ")})`);
  } catch {
  }
  o.exit(1);
  return true;
}

export { REFUSED_DEBUG_SWITCHES, REFUSED_PREFIXES, findRefusedDebugSwitches, refuseDebugLaunch, refusedName, switchName };
