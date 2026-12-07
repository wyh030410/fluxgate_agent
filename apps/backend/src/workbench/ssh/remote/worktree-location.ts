// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function expand(p, home) {
  return p === "~" ? home : p.startsWith("~/") ? `${home.replace(/\/+$/, "")}/${p.slice(2)}` : p;
}
function clean2(p) {
  return p.replace(/\\/g, "/").replace(/\/+$/, "") || "/";
}
function isInside4(child, parent) {
  let c10 = clean2(child), p = clean2(parent);
  return c10 === p || c10.startsWith(`${p}/`);
}
function validFolder(p) {
  return p === "~" || p.startsWith("~/") || p.startsWith("/");
}
function resolveWorktreeLocation(i) {
  let fallback = `${clean2(i.projectRoot)}/.claude/worktrees`, ignored = [], candidates = [
    { source: "connection", value: i.connectionFolder },
    { source: "remote_setting", value: i.approvedRemoteSetting }
  ];
  for (let c10 of candidates) {
    if (!c10.value) continue;
    if (i.remoteOs === "windows") {
      ignored.push({ source: c10.source, reason: "windows_remote" });
      continue;
    }
    if (i.foldersRestricted) {
      ignored.push({ source: c10.source, reason: "folders_restricted" });
      continue;
    }
    if (!validFolder(c10.value)) {
      ignored.push({ source: c10.source, reason: "invalid" });
      continue;
    }
    let abs = clean2(expand(c10.value, i.home));
    if (isInside4(abs, i.projectRoot)) {
      ignored.push({ source: c10.source, reason: "inside_project" });
      continue;
    }
    return { base: abs, source: c10.source, ignored };
  }
  return { base: fallback, source: "default", ignored };
}

export { clean2, expand, isInside4, resolveWorktreeLocation, validFolder };
