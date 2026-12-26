// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { approvalsRoutes } from "./approvals";
import { attachmentRoutes } from "./attachments";
import { authRoutes } from "./auth";
import { browserRoutes } from "./browser";
import { chromeRoutes } from "./chrome";
import { cliImportRoutes } from "./cli-import";
import { commandRoutes } from "./commands";
import { computerUseRoutes } from "./computer-use";
import { deepReviewRoutes } from "./deep-review";
import { diagnosticsRoutes } from "./diagnostics";
import { diffRoutes } from "./diff";
import { environmentsRoutes } from "./environments";
import { eventRoutes } from "./events";
import { filesQueryRoutes } from "./files-query";
import { filesRoutes } from "./files";
import { localDataRoutes } from "./local-data";
import { mcpRoutes } from "./mcp";
import { orchestratorRoutes } from "./orchestrator";
import { pluginMarketplaceRoutes } from "./plugin-marketplaces";
import { pluginsRoutes } from "./plugins";
import { policyRoutes } from "./policies";
import { previewServerRoutes } from "./preview-servers";
import { folderSetupRoutes } from "./folder-setup";
import { companyNetworkRoutes } from "./company-network";
import { libraryRoutes } from "./library";
import { githubIssuesRoutes, pullRequestRoutes } from "./pull-requests";
import { queryRoutes } from "./queries";
import { reviewRoutes } from "./review";
import { schedulerRoutes } from "./scheduler";
import { advancedSettingsRoutes } from "./advanced-settings";
import { settingsBehaviorRoutes } from "./settings-behaviors";
import { skillsRoutes } from "./skills";
import { sshNetworkRoutes } from "./ssh-network";
import { sshRemoteRoutes } from "./ssh-remote";
import { sshRoutes } from "./ssh";
import { terminalRoutes } from "./terminal";
import { w4CompatRoutes } from "./w4-compat";
import { worktreeRoutes } from "./worktrees";
import { createCollabRoutes } from "../../workbench/collab/routes";
import { legacyC5Command } from "../../workbench/integration-w5";
import { projectLeadRoutes } from "../../workbench/orchestrator/lead-routes";
import { sshProvisionRoutes } from "../../workbench/ssh/provision/routes";
import { supportRoutes } from "../../workbench/support/routes";
import { voiceRoutes } from "../../workbench/voice/routes";
import { Hono } from "hono";

/* ---- */




/* ---- */

/* ---- */
function createWorkbenchRoutes(deps) {
  let app36 = new Hono();
  app36.route("/commands", commandRoutes(deps)), deps.authManager && app36.route("/auth", authRoutes({
    service: deps.service,
    accountId: deps.accountId,
    auth: deps.authManager,
    localAccountId: deps.localAccountId,
    migrator: deps.migrator
  })), deps.attachments && app36.route("/attachments", attachmentRoutes({ ...deps, attachments: deps.attachments })), deps.localData && app36.route("/local-data", localDataRoutes({ localData: deps.localData })), deps.diagnostics && app36.route("/", diagnosticsRoutes({ accountId: deps.accountId, collect: () => deps.diagnostics()() })), deps.sessionFiles && app36.route("/files", filesRoutes({ accountId: deps.accountId, sessionFiles: deps.sessionFiles, saved: (accountId, file, sessionId2) => deps.service().instructionsSaved(accountId, file, sessionId2) })), deps.workspace && app36.route("/", filesQueryRoutes({ ...deps, workspace: deps.workspace })), deps.worktrees && app36.route("/", worktreeRoutes({ ...deps, worktrees: deps.worktrees })), deps.terminals && app36.route("/terminal", terminalRoutes({ accountId: deps.accountId, terminals: deps.terminals })), deps.diff && app36.route("/", diffRoutes({ ...deps, diff: deps.diff })), deps.approvals && app36.route("/", approvalsRoutes({ accountId: deps.accountId, approvals: deps.approvals, sites: deps.browserSites })), deps.browserSites && app36.route("/", browserRoutes({ accountId: deps.accountId, sites: deps.browserSites })), deps.previewServers && app36.route("/", previewServerRoutes({ service: deps.service, accountId: deps.accountId, preview: deps.previewServers })), app36.route("/", w4CompatRoutes(deps)), deps.environments && app36.route("/environments", environmentsRoutes({
    accountId: deps.accountId,
    environments: deps.environments,
    assertSession: (accountId, sessionId2) => {
      deps.service().getSession(accountId, sessionId2);
    }
  })), deps.mcp && app36.route("/", mcpRoutes({
    manager: deps.mcp,
    accountId: deps.accountId,
    session: deps.mcpSession,
    processTree: deps.processTree
  })), deps.skills && app36.route("/", skillsRoutes({ manager: deps.skills, accountId: deps.accountId, claudeHome: deps.claudeHome })), deps.library && app36.route("/", libraryRoutes(deps)), deps.companyNetwork && app36.route("/", companyNetworkRoutes(deps.companyNetwork)), deps.folderSetup && app36.route("/", folderSetupRoutes({ ...deps, folderSetup: deps.folderSetup })), deps.marketplaces && app36.route("/", pluginMarketplaceRoutes({ marketplaces: deps.marketplaces, accountId: deps.accountId })), deps.plugins && app36.route("/", pluginsRoutes({ manager: deps.plugins, accountId: deps.accountId })), deps.cliImport && app36.route("/", cliImportRoutes({ ...deps, cliImport: deps.cliImport })), deps.review && app36.route("/", reviewRoutes({ ...deps, review: deps.review })), deps.behaviors && app36.route("/", settingsBehaviorRoutes({ accountId: deps.accountId, service: deps.service, behaviors: deps.behaviors, outputStyleFiles: deps.outputStyleFiles })), app36.route("/", advancedSettingsRoutes(deps)), deps.support && app36.route("/support", supportRoutes({ service: deps.support(), accountId: () => deps.accountId() }));
  for (let route of ["/orchestrator/commands", "/lead/commands"]) app36.post(route, async (c10) => {
    try {
      let raw2 = await c10.req.json();
      if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) return c10.json({ ok: !1, error: { code: "INVALID_COMMAND" } }, 400);
      let result2 = await deps.service().dispatch(deps.accountId(), legacyC5Command(raw2));
      return c10.json(result2, result2.ok ? 200 : 400);
    } catch {
      return c10.json({ ok: !1, error: { code: "INVALID_COMMAND" } }, 400);
    }
  });
  return deps.scheduler && app36.route("/schedules", schedulerRoutes({ accountId: deps.accountId, scheduler: deps.scheduler })), app36.route("/", githubIssuesRoutes(deps)), deps.prService && app36.route("/", pullRequestRoutes({ ...deps, prService: deps.prService })), deps.deepReview && app36.route("/", deepReviewRoutes({ ...deps, deepReview: deps.deepReview })), deps.chrome && app36.route("/chrome", chromeRoutes({ accountId: deps.accountId, bridge: () => deps.chrome().bridge })), deps.remote && app36.route("/", sshRemoteRoutes({ accountId: deps.accountId, remote: deps.remote })), deps.provision && app36.route("/", sshProvisionRoutes({ accountId: deps.accountId, provision: deps.provision })), deps.network && app36.route("/", sshNetworkRoutes({ accountId: deps.accountId, network: deps.network, ssh: deps.ssh })), deps.ssh && app36.route("/", sshRoutes({ accountId: deps.accountId, ssh: deps.ssh })), deps.computerUse && app36.route("/computer-use", computerUseRoutes({ accountId: deps.accountId, computerUse: deps.computerUse })), deps.voiceForAccount && app36.route("/voice", voiceRoutes({ accountId: deps.accountId, serviceForAccount: deps.voiceForAccount })), deps.policyDiagnostics && app36.route("/", policyRoutes({ accountId: deps.accountId, diagnostic: deps.policyDiagnostics })), deps.domainEvents && app36.get("/domain-events", (c10) => {
    let after2 = Number(c10.req.query("after") ?? 0);
    return !Number.isSafeInteger(after2) || after2 < 0 ? c10.json({ ok: !1, error: { code: "INVALID_COMMAND" } }, 400) : (c10.header("Cache-Control", "no-store"), c10.json({ ok: !0, data: deps.domainEvents().list(deps.accountId(), after2) }));
  }), deps.orchestrator && app36.route("/", orchestratorRoutes({ orchestrator: deps.orchestrator, accountId: deps.accountId })), deps.projectLead && app36.route("/", projectLeadRoutes({ lead: () => {
    let lead = deps.projectLead();
    if (!lead) throw new Error("project lead unavailable");
    return lead;
  }, accountId: deps.accountId })), deps.collab && app36.route("/collab", createCollabRoutes({ collab: deps.collab, accountId: () => deps.accountId() })), app36.route("/", eventRoutes(deps)), app36.route("/", queryRoutes(deps)), app36;
}

export { createWorkbenchRoutes };
