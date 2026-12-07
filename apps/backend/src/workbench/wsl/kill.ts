// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

function parseSessionProcs(stdout) {
  let out2 = [];
  for (let m of stdout.matchAll(/^FLUXGATE_PROC (\d+) (\d+)$/gm)) out2.push({ pid: Number(m[1]), pgid: Number(m[2]) });
  return out2;
}
function killTargets(procs) {
  let pids = new Set(procs.map((p) => p.pid).filter((p) => p > 1));
  return [...[...new Set(procs.filter((p) => p.pgid > 1 && pids.has(p.pgid)).map((p) => p.pgid))].map((g) => `-${g}`), ...[...pids].map(String)];
}
function assertMarker(marker40) {
  if (!/^[0-9a-f]{32}$/.test(marker40)) throw new WorkbenchError("INTERNAL", "invalid WSL session marker");
}
async function findSessionProcs(host, distro, marker40) {
  assertMarker(marker40);
  let res = await host.exec(distro, ["/bin/sh", "-c", WSL_SESSION_PROCS_SCRIPT, "sh", marker40], { timeoutMs: 15e3 });
  return /^FLUXGATE_READY$/m.test(res.stdout) ? parseSessionProcs(res.stdout) : [];
}
async function killWslSession(host, distro, marker40, opts = {}) {
  let sleep4 = opts.sleep ?? ((ms2) => new Promise((r) => setTimeout(r, ms2))), signals = [], send = async (signal, procs) => {
    let targets = killTargets(procs);
    if (targets.length === 0) return;
    let args = ["-s", signal, "--", ...targets];
    signals.push(args), opts.log?.(`wsl ${distro}: kill ${args.join(" ")}`), await host.exec(distro, ["kill", ...args], { timeoutMs: 15e3 });
  }, first2 = await findSessionProcs(host, distro, marker40);
  if (first2.length === 0) return { found: 0, signals };
  if (opts.sweep)
    return await send("KILL", first2), { found: first2.length, signals };
  await send("TERM", first2), await sleep4(opts.graceMs ?? 1e3);
  let left = await findSessionProcs(host, distro, marker40);
  return await send("KILL", left), { found: first2.length, signals };
}
let WSL_SESSION_PROCS_SCRIPT;

    WSL_SESSION_PROCS_SCRIPT = `# FLUXGATE_SCRIPT=wsl_session_procs
echo FLUXGATE_READY
m="$1"
root="\${2:-/proc}"
for d in "$root"/[0-9]*; do
  [ -r "$d/environ" ] || continue
  p=\${d##*/}
  [ "$p" = "$$" ] && continue
  if tr '\\000' '\\n' < "$d/environ" 2>/dev/null | grep -qx "FLUXGATE_WSL_SESSION=$m"; then
    s=$(cat "$d/stat" 2>/dev/null) || continue
    rest=\${s##*) }
    set -- $rest
    echo "FLUXGATE_PROC $p $3"
  fi
done
echo FLUXGATE_PROCS_END
`;

export { WSL_SESSION_PROCS_SCRIPT, assertMarker, findSessionProcs, killTargets, killWslSession, parseSessionProcs };
