// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isWindowsPath(p) {
  return /^[A-Za-z]:[\\/]/.test(p) || p.startsWith("\\\\");
}
function remoteCapabilities(s) {
  let win = s.os === "windows", cmdLike = win && (s.shell === "cmd" || s.shell === "powershell");
  return {
    terminal: win && isWindowsPath(s.cwd) ? { available: !1, reason: "windows_path" } : { available: !0, reason: null },
    files: { editable: !1, reason: "remote_view_only" },
    preview: s.previewScriptsDisabled ? { html: !0, scripts: !1, network: !1, notice: "no_scripts_no_network" } : { html: !0, scripts: !0, network: !1, notice: "no_network" },
    history: { notice: cmdLike ? "connect_to_load_history" : null },
    fork: { from: cmdLike ? "first_message_only" : "any" },
    hostTools: { whileDisconnected: "fail_after_30s" },
    mcpHostProxyWhileDisconnected: !win,
    keepsRunningWhileDisconnected: win ? "test_first" : "yes",
    leftoverProcessesNote: win,
    worktreeFolder: s.foldersRestricted ? "hidden" : win ? "default_only" : "configurable",
    offlineEdits: offlineEditBoundary(s)
  };
}
function clean(p) {
  return p.replace(/\\/g, "/").replace(/\/+$/, "") || "/";
}
function offlineEditBoundary(s) {
  if (s.foldersRestricted) return { edits: "fail_after_10min", check: "host", reasons: ["folders_restricted"] };
  if (!s.usesWorktree) return { edits: "keep_working", check: "remote", reasons: [] };
  let reasons = [], cwd = clean(s.cwd), home = clean(s.home);
  return s.client === "builtin" && reasons.push("builtin_client"), (cwd === home || home.startsWith(`${cwd}/`) || cwd === "/") && reasons.push("repo_is_home_or_above"), (cwd === `${home}/.claude` || cwd.startsWith(`${home}/.claude/`)) && reasons.push("repo_is_claude_dir"), s.os === "darwin" && (cwd.startsWith("/Volumes/") && reasons.push("macos_volumes"), cwd.split("/").some((seg) => seg.includes("~") || /[^\x00-\x7f]/.test(seg)) && reasons.push("macos_special_name")), s.os === "windows" && reasons.push("windows_remote"), reasons.length ? { edits: "fail_after_30s", check: "host", reasons } : { edits: "keep_working", check: "remote", reasons: [] };
}
function mcpPlacements(remote2, desktop) {
  return [
    ...remote2.map((r) => ({ name: r.name, location: r.location, whileDisconnected: "keeps_working" })),
    ...desktop.map((name40) => ({ name: name40, location: "desktop_proxied", whileDisconnected: "fails_after_30s" }))
  ];
}

export { clean, isWindowsPath, mcpPlacements, offlineEditBoundary, remoteCapabilities };
