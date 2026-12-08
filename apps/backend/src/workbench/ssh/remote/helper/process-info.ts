// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function parsePs(text9) {
  let out2 = [];
  for (let line of text9.split(/\r?\n/)) {
    let m = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/.exec(line);
    m && out2.push({ pid: Number(m[1]), ppid: Number(m[2]), user: m[3], command: m[4].trim() });
  }
  return out2;
}
function leftoverProcesses(procs, user, live, marker40 = "/.fluxgate/remote/") {
  let mineAll = procs.filter((p) => !user || p.user === user), ours = mineAll.filter((p) => p.command.includes(marker40) && !live.has(p.pid) && p.pid !== process.pid), others = mineAll.filter((p) => !p.command.includes(marker40));
  return { ours, others };
}

export { leftoverProcesses, parsePs };
