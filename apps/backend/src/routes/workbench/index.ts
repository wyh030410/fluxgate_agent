// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { logout } from "../../integration/fluxgate";
import { createWorkbenchRoutes } from "./app";
import { createSessionFileResolver } from "./files";
import { currentAccountId, localAccountId } from "../../workbench/account";
import { AUTH_MODES } from "../../workbench/contracts/auth";
import { createLocalDataService } from "../../workbench/local-data";
import { getComputerUse, getDomainEvents, getPullRequests, getScheduler, getSessionPrs, getSshService, policyDiagnostics, voiceForAccount } from "../../workbench/runtime-w5";
import { getSshProvision, getSshRemote, sshNetwork } from "../../workbench/runtime-w6";
import { getApprovalsDomain, getBehaviors, getBrowserSites, getChrome, getCliImport, getCollab, getCompanyNetwork, getDeepReview, getDiffService, getEnvironments, getFolderSetup, library, getGitClient, cliConfigDir, outputStyleFiles, hooksState, getMcpService, getOrchestrator, getPluginMarketplaces, getPluginsService, getPreviewServers, getProjectLead, getReviewService, getSkillsService, getSupportService, getTerminalService, getWorkbenchAttachments, getWorkbenchAuth, getWorkbenchDiagnostics, getWorkbenchMigrator, getWorkbenchService, getWorktreeService, hostOwnedPorts, mcpSessionInfo, processTreeOf, projectWorkspace, readAccountUsage, resolveFolderHandle, reviewedModels, revokeBrowserSite } from "../../workbench/runtime";

/* ---- */




async function bounded(step, ms2 = 8e3) {
  let timer = null;
  try {
    return await Promise.race([
      step().then(() => !0, (err) => (console.warn("[workbench-local-data] sign-out step failed", err?.message ?? err), !1)),
      new Promise((resolve10) => {
        timer = setTimeout(() => resolve10(!1), ms2), timer.unref?.();
      })
    ]);
  } finally {
    timer && clearTimeout(timer);
  }
}
var localData = null;
function getLocalData() {
  return localData ??= createLocalDataService({
    running: () => {
      let busy = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]);
      return { sessions: getWorkbenchService().listSessions(currentAccountId()).filter((s) => s.live.engineAlive || busy.has(s.live.state)).length, terminals: getTerminalService().manager.size, previews: getPreviewServers().manager.servedPorts().length };
    },
    stopAll: async () => {
      let service2 = getWorkbenchService();
      await Promise.allSettled(AUTH_MODES.map((mode) => service2.closeEngines({ accountId: null, authMode: mode }))), await Promise.allSettled([getTerminalService().manager.closeAll(), getPreviewServers().manager.stopAll()]);
    },
    // Listing only: the clear deletes no worktree (clean or not). Paths and branches of the current
    // account only; other accounts' trees are counted, not named.
    worktrees: () => getWorktreeService().localDataTrees(currentAccountId()),
    // Official sign-in tokens live in the engine config folder, which main deletes at the next start.
    signOut: async () => {
      let out2 = [], account2 = currentAccountId();
      return await bounded(() => getWorkbenchAuth().logout(account2, "fluxgate")) && out2.push("fluxgate"), await bounded(() => getWorkbenchAuth().logout(account2, "anthropic_key")) && out2.push("anthropic_key"), await bounded(() => logout()) && out2.push("fluxgate_desktop"), out2;
    },
    db: db.$client,
    log: (line) => console.log(line)
  });
}
var workbench = createWorkbenchRoutes({
  deepReview: getDeepReview,
  chrome: getChrome,
  remote: getSshRemote,
  provision: getSshProvision,
  network: sshNetwork,
  service: getWorkbenchService,
  accountId: currentAccountId,
  auth: getWorkbenchAuth,
  authManager: getWorkbenchAuth,
  localAccountId,
  migrator: getWorkbenchMigrator,
  attachments: getWorkbenchAttachments,
  workspace: projectWorkspace,
  // Only a trusted repository is read with git (same rule as the diff); others are walked.
  searchGit: async (accountId, cwd) => {
    let trust = getWorktreeService().trust;
    return !trust || await trust.isTrusted(accountId, cwd) ? getGitClient() : null;
  },
  // W2-FILES (fix round): the session's real working folder (worktree) + additional folders.
  sessionFiles: createSessionFileResolver({
    getSession: (accountId, sessionId2) => getWorkbenchService().getSession(accountId, sessionId2),
    openRemoteWorkspace: (accountId, env2) => getSshRemote().workspace(accountId, env2)
  }),
  diagnostics: getWorkbenchDiagnostics,
  worktrees: getWorktreeService,
  terminals: getTerminalService,
  diff: getDiffService,
  approvals: getApprovalsDomain,
  // The legacy revoke route shares approval.revoke's code path (same checks, same result).
  browserSites: () => ({
    list: (accountId) => getBrowserSites().list(accountId),
    revoke: (accountId, site) => revokeBrowserSite(accountId, site).revoked
  }),
  previewServers: getPreviewServers,
  hostOwnedPorts,
  // C4 (W4-INTEG-BE)
  modelCapabilities: reviewedModels,
  usage: readAccountUsage,
  environments: getEnvironments,
  mcp: getMcpService,
  mcpSession: mcpSessionInfo,
  processTree: processTreeOf,
  skills: getSkillsService,
  claudeHome: cliConfigDir,
  folderSetup: getFolderSetup,
  companyNetwork: getCompanyNetwork,
  library,
  outputStyleFiles,
  hooksPolicy: hooksState,
  plugins: getPluginsService,
  marketplaces: getPluginMarketplaces,
  resolveFolder: resolveFolderHandle,
  cliImport: getCliImport,
  review: getReviewService,
  behaviors: getBehaviors,
  support: getSupportService,
  scheduler: getScheduler,
  prService: getPullRequests,
  sessionPrs: getSessionPrs,
  ssh: getSshService,
  computerUse: getComputerUse,
  voiceForAccount,
  policyDiagnostics,
  domainEvents: getDomainEvents,
  orchestrator: getOrchestrator,
  projectLead: getProjectLead,
  collab: getCollab,
  localData: getLocalData
}), workbench_default = workbench;

export { bounded, getLocalData, localData, workbench, workbench_default };
