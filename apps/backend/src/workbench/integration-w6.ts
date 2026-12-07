// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { runDeepReviewCommand } from "./deep-review/service";
import { WorkbenchError } from "./errors";
import { createPermissionGuard } from "./guards";

function remoteRecoveryDecision(record4, store2) {
  if (record4.runnerKind !== "ssh") return "close";
  try {
    return store2().get(record4.accountId, record4.id)?.state === "live" ? "keep_open" : "close";
  } catch {
    return "close";
  }
}
async function remoteArchiveCheck(record4, ctx, remote2) {
  if (!record4.sshEnvironmentId || !record4.cwd) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "SSH workspace unavailable", { hint: "ssh_workspace_unavailable" });
  if (ctx.worktree?.decision === "discard") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Remote project folders are kept on archive", { hint: "ssh_remote_folder_kept" });
  if (ctx.worktree?.decision !== "keep" && (await remote2().uncommitted(record4.accountId, record4.sshEnvironmentId, record4.cwd)).dirty)
    throw new WorkbenchError("WORKTREE_DIRTY", "Remote folder has uncommitted changes", { hint: "worktree_uncommitted_changes" });
}
function wslAwarePermissionGuard(local, wslPaths) {
  return (req2) => {
    let paths = wslPaths(req2.sessionId);
    return paths ? createPermissionGuard({ platform: "linux", realpath: () => null, homeDir: paths.homeDir, scratchDirs: ["/tmp", "/dev/null"] })({
      ...req2,
      cwd: paths.cwd,
      additionalDirectories: paths.additionalDirectories
    }) : local(req2);
  };
}
function createWave6CommandHandler(deps, fallback) {
  return {
    ...fallback,
    async run(accountId, cmd, ctx) {
      if (cmd.type.startsWith("deep_review.")) return runDeepReviewCommand(deps.deepReview(), accountId, { ...cmd });
      switch (cmd.type) {
        case "message.retry_held":
          return { released: await deps.remote().retryHeld(accountId, cmd.sessionId, cmd.messageId) };
        case "chrome.pairing.create":
          try {
            return await deps.chrome().bridge.openPairing();
          } catch (err) {
            throw new WorkbenchError("CAPABILITY_UNAVAILABLE", String(err?.message ?? "browser extension bridge is not listening").slice(0, 200), { hint: "browser_bridge_unavailable" });
          }
        case "chrome.pairing.cancel":
          return { cancelled: deps.chrome().bridge.cancelOffer(cmd.offerId) };
        case "chrome.client.remove":
          return { removed: deps.chrome().bridge.removeClient(cmd.clientIdToRemove) };
        case "chrome.tab.revoke": {
          let result2 = deps.chrome().bridge.revokeTab(cmd.tab);
          return result2.ok ? { revoked: !0 } : { revoked: !1, reason: result2.code };
        }
        default:
          return fallback.run(accountId, cmd, ctx);
      }
    }
  };
}

export { createWave6CommandHandler, remoteArchiveCheck, remoteRecoveryDecision, wslAwarePermissionGuard };
