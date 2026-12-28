// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { fetchOverview } from "../integration/fluxgate";
import { clearSupersededOwner, supersededOwners } from "../integration/personal-key";
import { DATA_ROOT } from "../utils/paths";
import { isPackagedRelease } from "../utils/provider-lock";
import { configureOutboundProxy, engineProxyEnv, proxyUrlFor } from "../utils/outbound-proxy";
import { CompanyNetwork } from "./company-network";
import { claimablePendingIds, currentAccountId, localAccountId, pendingAccountIdFor } from "./account";
import { wireLoginAdoption } from "./credentials/login-adoption";
import { askForTitle, createAutoTitler, smallModelOf, titleSdk } from "./auto-title";
import { createApprovalsDomain } from "./approvals/index";
import { WorkbenchAttachmentService } from "./attachments/service";
import { browserPolicyAllows, createBrowserToolGate } from "./browser/gate";
import { isSiteKey } from "./browser/site-policy";
import { BrowserSiteStore } from "./browser/site-store";
import { registerBrowserExtension } from "./chrome/index";
import { BrowserMcpServer } from "./chrome/mcp";
import { createSessionSites } from "./chrome/session-sites";
import { CliImportService, sessionResolverFromService2 } from "./cli-import/service";
import { createCollab } from "./collab/index";
import { COLLAB_AUTO_ALLOWED_TOOLS, createCollabEngineBinding } from "./collab/mcp";
import { validRemoteNetwork } from "./contracts/ssh-network";
import { closeEnginesForChannel } from "./credentials/channel-closing";
import { envSecretKeyProvider } from "./credentials/crypto";
import { createWorkbenchAuth } from "./credentials/wiring";
import { SqliteDeepReviewStore } from "./deep-review/schema";
import { WorkbenchDeepReviewService } from "./deep-review/service";
import { createDeepReviewSubagentRunner } from "./deep-review/subagent-runner";
import { createWorkbenchDiagnostics } from "./diagnostics";
import { SqliteDiffCommentStore } from "./diff/schema";
import { WorkbenchDiffService } from "./diff/service";
import { environmentProjects } from "./environments/projects";
import { createEnvironmentService } from "./environments/service";
import { approvedSettingsReader } from "./environments/settings";
import { WorkbenchError, redactSecrets } from "./errors";
import { createMcpService, mcpRuleCheck, mcpRunnerOption } from "./extensions/mcp/index";
import { createPluginsService } from "./extensions/plugins/index";
import { GitSource } from "./extensions/plugins/git-source";
import { PluginMarketplaces } from "./extensions/plugins/marketplace";
import { projectInstructions, projectPluginDir, syncEngineConfig } from "./extensions/skills/deliver";
import { modelHooksDir } from "./extensions/plugins/model-hooks";
import { startUpdateChecks, updateCheckEvery } from "./extensions/plugins/update-checks";
import { listStyleFiles } from "./settings-behaviors/style-files";
import { createSkillsService } from "./extensions/skills/index";
import { FolderSetupService, restrictionsOnly } from "./folder-setup/service";
import { BuiltinSkills, bundledRecord } from "./extensions/skills/library";
import { createPermissionGuard } from "./guards";
import { createDomainCommandHandler, engineHookCommands, environmentHook, sessionOf, thinkingCheck, withSessionExtras } from "./integration-w4";
import { createWave5CommandHandler } from "./integration-w5";
import { createWave6CommandHandler, remoteArchiveCheck, remoteRecoveryDecision, wslAwarePermissionGuard } from "./integration-w6";
import { IdleEngines, idleEngineMsOf } from "./idle-engines";
import { composeBeforeArchive, createDiffStatsRefresher, createModelCatalog, projectFolderOptions } from "./integration";
import { credentialResolverFromAuth } from "./keyproxy/engine-auth";
import { createKeyProxy } from "./keyproxy/proxy";
import { managedSettingsInspector } from "./managed-settings";
import { createReviewedModelCatalog } from "./models/capabilities";
import { createAccountUsageReader } from "./models/usage";
import { createOrchestrator } from "./orchestrator/index";
import { ORCH_AUTO_ALLOWED_TOOLS, sessionId } from "./orchestrator/mcp";
import { createPreviewServers } from "./preview-servers/index";
import { browserToolsPrompt, computerUsePrompt, filesPrompt } from "./prompt-additions";
import { withPreviewAllowRules } from "./preview-servers/mcp-tools";
import { toC2Payload } from "./preview-servers/types";
import { ProjectSessionService } from "./projects/session-service";
import { ProjectSettingsStore } from "./projects/settings";
import { repositoryReadRoots } from "./repo-read-roots";
import { SqliteReviewStore } from "./review/schema";
import { WorkbenchReviewService } from "./review/service";
import { workbenchRunners } from "./runner-table";
import { LocalClaudeRunner } from "./runners/local-claude";
import { FILES_AUTO_ALLOWED_TOOLS, FILES_MCP_SERVER, createFilesMcpServer } from "./files/mcp";
import { SCHED_AUTO_ALLOWED_TOOLS, SCHED_MCP_SERVER, createSchedulerMcpServer } from "./scheduler/mcp";
import { sharedProcessSnapshotter, shutdownProcessSnapshotter } from "./runners/process-snapshot";
import { guardedExecutableResolver, readPackagedRuntime } from "./runtime-package";
import { getComputerUse, getPullRequests, getScheduler, getSshService, managedPolicy, observeWave5Session, publishWave5, shutdownWave5 } from "./runtime-w5";
import { disposeRemote, getSshRemote, prepareRemoteQuit, proxyCommandEnv } from "./runtime-w6";
import { gitChangesProbe, trustGatedChangesProbe } from "./settings-behaviors/directory";
import { createSettingsBehaviors } from "./settings-behaviors/index";
import { EngineRestrictions } from "./approvals/restrictions";
import { createSideQuestionService, sideQuestionHandler } from "./side/index";
import { createSupportNetworkDiagnostics } from "./support/network";
import { createSupportService } from "./support/service";
import { bundledGitPathDirs } from "./terminal/env";
import { createTerminalService, sessionResolverFromService } from "./terminal/index";
import { LocalWorkspace } from "./workspace/local";
import { GitClient, gitLfsAvailable, packagedGitOptions } from "./worktree/git";
import { createWorktreeCommandHandlers, createWorktreeHooks, createWorktreeService, worktreeSessionsFromService, worktreeSettingsFromService } from "./worktree/index";
import { createWslRunner } from "./wsl/index";


function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var runtime_exports = {};
__export(runtime_exports, {
  getApprovalsDomain: () => getApprovalsDomain,
  getBehaviors: () => getBehaviors,
  getBrowserGate: () => getBrowserGate,
  getBrowserSites: () => getBrowserSites,
  getChrome: () => getChrome,
  getCliImport: () => getCliImport,
  getCollab: () => getCollab,
  getDeepReview: () => getDeepReview,
  getDiffService: () => getDiffService,
  getEnvironments: () => getEnvironments,
  getGitClient: () => getGitClient,
  getMcpService: () => getMcpService,
  getOrchestrator: () => getOrchestrator,
  getPackagedRuntime: () => getPackagedRuntime,
  getPluginsService: () => getPluginsService,
  getPluginMarketplaces: () => getPluginMarketplaces,
  getPreviewServers: () => getPreviewServers,
  getProjectLead: () => getProjectLead,
  getProjectStore: () => getProjectStore,
  getReviewService: () => getReviewService,
  getSkillsService: () => getSkillsService,
  getSupportService: () => getSupportService,
  getTerminalService: () => getTerminalService,
  getWorkbenchAttachments: () => getWorkbenchAttachments,
  getWorkbenchAuth: () => getWorkbenchAuth,
  getWorkbenchDiagnostics: () => getWorkbenchDiagnostics,
  getWorkbenchKeyProxy: () => getWorkbenchKeyProxy,
  getWorkbenchMigrator: () => getWorkbenchMigrator,
  getWorkbenchService: () => getWorkbenchService,
  getWorktreeService: () => getWorktreeService,
  hostOwnedPorts: () => hostOwnedPorts,
  initWorkbench: () => initWorkbench,
  isProtectedChildOrSideSession: () => isProtectedChildOrSideSession,
  mcpSessionInfo: () => mcpSessionInfo,
  processTreeOf: () => processTreeOf,
  projectWorkspace: () => projectWorkspace,
  readAccountUsage: () => readAccountUsage,
  resolveFolderHandle: () => resolveFolderHandle,
  reviewedModels: () => reviewedModels,
  revokeBrowserSite: () => revokeBrowserSite,
  shutdownWorkbench: () => shutdownWorkbench
});
import fs80 from "node:fs";
import os15 from "node:os";
import path98 from "node:path";
import crypto14 from "node:crypto";
function getDeepReview() {
  return getWorkbenchService(), deepReview;
}
const extensionSites = createSessionSites();
function getChrome() {
  return chrome2 || (chrome2 = registerBrowserExtension({
    dataDir: path98.join(DATA_ROOT, "workbench"),
    accountId: currentAccountId,
    secretKey: envSecretKeyProvider(),
    enabled: browserEnabled,
    devServerPorts: () => getPreviewServers().manager.servedPorts(),
    hostOwnedPorts,
    log: log("workbench-chrome"),
    siteGate: {
      allows: (account2, url2, action) => currentAccountId() === account2 && browserEnabled() && browserPolicyAllows(managedPolicy(account2), url2, action),
      isAlwaysAllowed: (account2, site) => getBrowserSites().isApproved(account2, site),
      approveSite: (account2, site) => getBrowserGate().approveSite(account2, site),
      sessionSites: extensionSites,
      async ask(req2) {
        let result2 = await getWorkbenchService().requestHostApproval(req2, {
          toolName: "mcp__fluxgate-browser__" + req2.action,
          input: { tab: req2.tab, url: req2.url },
          title: req2.summary,
          description: req2.url,
          site: req2.site,
          ...req2.scopes ? { siteScopes: req2.scopes } : {},
          allowAlways: !0
        });
        return result2.decision === "allow" ? result2.scope : "deny";
      }
    }
  }), chrome2);
}
function getOrchestrator() {
  return getOrchestration().service;
}
function getProjectLead() {
  return getOrchestration().lead;
}
function getCollab() {
  return getCollabWiring().service;
}
function getCollabWiring() {
  if (collabWiring) return collabWiring;
  let svc = getWorkbenchService();
  return collabWiring = createCollab({
    db: db.$client,
    service: svc,
    workbenchStore: workbenchStore(),
    git: getGitClient()
  }), svc.attachCollab({
    resolveInitialSessionConfig: (accountId, model, effort, override) => collabWiring.service.resolveInitialSessionConfig(accountId, model, effort, override),
    runCommand: (accountId, cmd) => collabWiring.runCommand(accountId, cmd),
    childToolPolicy: (accountId, sessionId2) => collabWiring.service.childToolPolicy(accountId, sessionId2),
    writeLeaseGroup: (accountId, sessionId2) => collabWiring.writeLeaseGroup(accountId, sessionId2)
  }), collabWiring;
}
function getOrchestration() {
  if (orchestration) return orchestration;
  let svc = getWorkbenchService();
  return orchestration = createOrchestrator({
    db: db.$client,
    sessions: svc,
    settings: (accountId) => {
      let settings = svc.getSettings(accountId);
      return {
        inboundDefault: settings.account["orchestrator.inboundDefault"],
        maxParallel: settings.machine["orchestrator.maxParallelSessions"]
      };
    },
    tokenConcurrency: () => null
  }), orchestration.service.onChange((change) => {
    let { kind, accountId, sessionIds, ...payload } = change;
    kind === "project.changed" && Object.assign(payload, { sessionIds }), publishWave5(accountId, kind, payload, sessionIds);
  }), orchestration;
}
function authWiring() {
  return wiring || (wiring = createWorkbenchAuth({
    sqlite: db.$client,
    // Our own proxy setting for the official sign-in CLI (system proxy variables are never inherited).
    proxyUrl: () => proxyUrlFor("general"),
    // Explicit local -> Fluxgate migration: stop that account's engines and forget its cached sessions first.
    beforeMigrate: async (from) => {
      await getWorkbenchService().releaseAccount(from);
    }
  }), wiring);
}
function getWorkbenchAuth() {
  return authWiring().auth;
}
function getWorkbenchMigrator() {
  return authWiring().migrator;
}
function getPackagedRuntime() {
  return packagedRuntime ??= readPackagedRuntime(process.env);
}
function getWorkbenchKeyProxy() {
  return keyProxy ??= createKeyProxy({
    resolveCredential: credentialResolverFromAuth(authWiring().auth, {
      // The Fluxgate key belongs to the signed-in user: a lease of another account gets nothing.
      sameAccount: (lease) => lease.mode !== "fluxgate" || lease.accountId === currentAccountId()
    }),
    modes: ["fluxgate", "anthropic_key"],
    onKeyRefused: (token, code) => authWiring().fluxgate.keyRefused(token, code),
    log: log("workbench-keyproxy")
  });
}
function hostOwnedPorts() {
  let ports = [Number(process.env.PORT), keyProxy?.port ?? null, chrome2?.bridge.port ?? null];
  return [...new Set(ports.filter((p) => Number.isInteger(p) && p > 0 && p < 65536))];
}
function getGitClient() {
  return git ??= new GitClient(packagedGitOptions(getPackagedRuntime(), {
    hooksPath: path98.join(DATA_ROOT, "workbench", "git-empty-hooks")
  }));
}
function getWorkbenchAttachments() {
  return attachments ??= new WorkbenchAttachmentService({
    storageDir: path98.join(DATA_ROOT, "workbench", "attachments"),
    sessionBelongsToAccount: (accountId, sessionId2) => {
      try {
        return getWorkbenchService().getSession(accountId, sessionId2), !0;
      } catch {
        return !1;
      }
    }
  });
}
function getWorkbenchDiagnostics() {
  return diagnostics ??= createWorkbenchDiagnostics();
}
async function projectWorkspace(accountId, projectId, sessionId2) {
  let svc = getWorkbenchService(), project2 = svc.getProject(accountId, projectId), session = sessionId2 ? svc.getSession(accountId, sessionId2) : null;
  if (session && session.projectId !== project2.id) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found in this project");
  if (project2.workspaceKind === "remote") {
    let id = project2.settings.sshEnvironmentId;
    if (typeof id != "string") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Remote project has no SSH environment");
    return getSshRemote().workspace(accountId, id);
  }
  return LocalWorkspace.open(session?.cwd ?? project2.rootPath);
}
function getTerminalService() {
  return terminals ??= createTerminalService({
    sessions: sessionResolverFromService(getWorkbenchService),
    remotePlan: (account2, env2, cwd) => getSshRemote().terminalPlan(account2, env2, cwd),
    manager: { pathPrepend: bundledGitPathDirs(getPackagedRuntime().gitExe) }
  });
}
function getWorktreeService() {
  if (worktrees) return worktrees;
  let svc = getWorkbenchService();
  return worktrees = createWorktreeService({
    db: db.$client,
    git: getGitClient(),
    settings: worktreeSettingsFromService(svc),
    sessions: worktreeSessionsFromService(svc),
    // PIT-09: nothing of ours may hold the tree when it is removed (terminals, dev servers).
    releaseResources: async ({ sessionId: sessionId2 }) => {
      await getTerminalService().closeForSession(sessionId2), await preview?.beforeArchive({ id: sessionId2 }).catch(() => {
      });
    },
    logger: { info: log("workbench-worktree"), warn: log("workbench-worktree"), error: log("workbench-worktree") }
  }), worktrees;
}
function getDiffService() {
  return diff ??= new WorkbenchDiffService({
    service: getWorkbenchService,
    commentStore: new SqliteDiffCommentStore(db.$client),
    git: getGitClient(),
    // S-02 ③: an untrusted repository is diffed like a non-git folder (no git status / diff).
    repoTrusted: async (accountId, _sessionId, cwd) => {
      let trust = getWorktreeService().trust;
      return trust ? trust.isTrusted(accountId, cwd) : !0;
    }
  });
}
function getBrowserSites() {
  return browserSites ??= new BrowserSiteStore(db.$client);
}
function browserEnabled() {
  try {
    return getWorkbenchService().getSettings(currentAccountId()).machine["browser.enabled"] !== !1;
  } catch {
    return !0;
  }
}
/** What Claude may read in this session now, for tools that give a file to a page or to the user. */
function readAccess({ accountId, sessionId: sessionId2 }) {
  let s = getWorkbenchService().getSession(accountId, sessionId2);
  return { directories: [...s.additionalDirectories ?? []], deny: [...engineRestrictions.rulesFor(accountId, s.projectId ?? null).denyRules, ...restrictionsOnly(s.cwd).restrict.deny] };
}
function filesHost({ accountId, sessionId: sessionId2, cwd }) {
  return {
    cwd, readAccess: () => readAccess({ accountId, sessionId: sessionId2 }), log: log("workbench-files"),
    storePicture: (data) => getWorkbenchAttachments().storeToolImage(accountId, sessionId2, data, "file"),
    shown: (payload) => getWorkbenchService().emitHostEvent(accountId, sessionId2, "file.shown", payload),
    planMode: () => getWorkbenchService().permissionModeOf({ accountId, sessionId: sessionId2 }) === "plan",
    createDocument: (input, toolUseId) => getWorkbenchService().documents.create(accountId, sessionId2, cwd, input, toolUseId)
  };
}
function getBrowserGate() {
  return browserGate ??= createBrowserToolGate({
    store: getBrowserSites(),
    isBrowserEnabled: browserEnabled,
    managedPolicy,
    hostOwnedPorts: () => hostOwnedPorts().map(String)
  });
}
function previewEventPayload(p) {
  return {
    ...toC2Payload(p),
    name: p.name ?? null,
    error: p.error ? p.error.message.slice(0, 2e3) : null,
    preferredPort: p.preferredPort ?? null,
    attached: p.attached === !0,
    toolUseId: p.toolUseId ?? null
  };
}
function getPreviewServers() {
  return preview ??= createPreviewServers({
    emit: (accountId, sessionId2, p) => {
      service?.emitHostEvent(accountId, sessionId2, "preview.server", previewEventPayload(p));
    },
    browserGate: getBrowserGate(),
    approvals: {
      request: (ctx, req2, signal) => getWorkbenchService().requestHostApproval(ctx, req2, signal),
      permissionMode: (ctx) => getWorkbenchService().permissionModeOf(ctx)
    },
    // What Claude may read in this session now, for tools that give a file to a page.
    readAccess,
    hostOwnedPorts,
    // The card of a website Claude opened. The event names the picture; its bytes are in the attachment store only.
    pageOpened: ({ accountId, sessionId: sessionId2 }, card, picture) => {
      getWorkbenchService().getSession(accountId, sessionId2);
      let image = null;
      if (picture) {
        try {
          image = getWorkbenchAttachments().storeToolImage(accountId, sessionId2, picture, "page");
        } catch (err) {
          console.warn("[workbench] the picture of a page was not kept", err?.code ?? "unknown");
        }
      }
      service?.emitHostEvent(accountId, sessionId2, "page.opened", { ...card, image });
    },
    notify: (ctx, n) => {
      service?.emitHostEvent(ctx.accountId, ctx.sessionId, "notification", n);
    },
    isBrowserEnabled: browserEnabled,
    db: db.$client,
    enabled: (spec) => !spec.automation && !["ssh", "wsl"].includes(getWorkbenchService().getSession(spec.accountId, spec.sessionId).runnerKind),
    log: log("workbench-preview"),
    // W4-ENVIRONMENTS ENV-08: dev servers get the host start environment + this machine's editor values only.
    baseEnv: getEnvironments().devServerEnv()
  });
}
function getApprovalsDomain() {
  return approvals ??= createApprovalsDomain({
    service: getWorkbenchService,
    store: () => workbenchStore(),
    refresher: (ctx) => getWorkbenchService().refreshApprovalRules({ accountId: ctx.accountId, projectId: ctx.projectId }),
    applyRules: (ctx) => getWorkbenchService().applyUserRule(ctx),
    logger: console
  });
}
function revokeBrowserSite(accountId, site) {
  if (!isSiteKey(site)) throw new WorkbenchError("INVALID_COMMAND", "site must be a host name such as example.com", { hint: "site_not_found" });
  if (!getBrowserSites().list(accountId).some((s) => s.site === site)) throw new WorkbenchError("INVALID_COMMAND", "site not found", { hint: "site_not_found" });
  return { kind: "browser_site", revoked: getBrowserSites().revoke(accountId, site), rule: null, site, enginesRefreshed: 0, sessionsNeedingRestart: [] };
}
function resolveFolderHandle(accountId, folderHandle2) {
  let resolve10 = projectFolderOptions(process.env, isPackagedRelease()).resolveHandle;
  return resolve10 ? resolve10(accountId, folderHandle2) : Promise.reject(new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" }));
}
function getEnvironments() {
  return environments ??= createEnvironmentService({
    db: db.$client,
    ...environmentProjects(workbenchStore(), resolveFolderHandle),
    // The dedicated, host-chosen settings file (ENV-06): defaults only, protected keys never taken.
    approvedSettings: approvedSettingsReader(path98.join(DATA_ROOT, "workbench", "environment-settings.json"))
  });
}
// Read for each new connection, so a change in Settings counts at once (utils/outbound-proxy.ts).
configureOutboundProxy({ setting: () => service?.getSettings(currentAccountId()).machine["network.proxyUrl"] ?? null });
/** Certificates of the user's own network. Loaded at start, before the first request (index.ts). */
function getCompanyNetwork() {
  return companyNetwork ??= new CompanyNetwork({ store: workbenchStore, dir: path98.join(DATA_ROOT, "workbench", "network"), changed: () => service?.refreshEngines(currentAccountId()), log: log("workbench-network") });
}
function machineProxyUrl() {
  return proxyUrlFor("general");
}
function projectRootOf(accountId, projectId) {
  try {
    return getWorkbenchService().getProject(accountId, projectId).rootPath;
  } catch {
    return null;
  }
}
function getMcpService() {
  return mcp2 ??= createMcpService({
    db: db.$client,
    dataDir: path98.join(DATA_ROOT, "workbench", "mcp"),
    projectRoot: projectRootOf,
    proxyUrl: machineProxyUrl,
    caFile: () => getCompanyNetwork().engineEnv().NODE_EXTRA_CA_CERTS ?? null,
    log: log("workbench-mcp")
  });
}
function getSkillsService() {
  return skills ??= createSkillsService({ db: db.$client, dataDir: path98.join(DATA_ROOT, "workbench", "skills"), projectRoot: projectRootOf, log: log("workbench-skills") });
}
const importsOff = (policy) => !!(policy?.strictPluginOnlyCustomization || policy?.disableSideload);
/** Account-wide imports and the user's own skills and sub-agents, as files of the engine's config folder. */
function syncSkillFiles(accountId, configDir) {
  syncEngineConfig(configDir, importsOff(managedPolicy(accountId)) ? [] : withBundled(getSkillsService().forSession(accountId, null).account), log("workbench-skills"));
}
/** The skills that come with the app count last: one of the user with the same name replaces them. */
function withBundled(records) {
  let own = bundledRecord(process.env.FLUXGATE_WORKBENCH_SKILLS_DIR);
  return own ? [...records, own] : records;
}
const builtinSkills = new BuiltinSkills(path98.join(DATA_ROOT, "workbench", "skills", "builtin.json"));
/** What the library page needs of the running workbench (routes/workbench/library.ts). */
const library = {
  builtin: builtinSkills,
  bundled: () => bundledRecord(process.env.FLUXGATE_WORKBENCH_SKILLS_DIR),
  base: () => DATA_ROOT,
  root: (accountId) => getSkillsService().libraryDir(accountId),
  overrides: (accountId) => getWorkbenchService().getSettings(accountId).account["skills.overrides"] ?? {},
  restricted: (accountId) => importsOff(managedPolicy(accountId)),
  // Skills are read again by a running engine; sub-agents only by a new one.
  changed: (accountId, kind) => kind === "agent" ? getWorkbenchService().refreshApprovalRules({ accountId, projectId: null }) : getWorkbenchService().refreshSkills(accountId, library.overrides(accountId), (configDir) => syncSkillFiles(accountId, configDir))
};
function getPluginsService() {
  return plugins ??= createPluginsService({ db: db.$client, dataDir: path98.join(DATA_ROOT, "workbench", "plugins"), projectRoot: projectRootOf, log: log("workbench-plugins") });
}
function getPluginMarketplaces() {
  return pluginMarketplaces ??= new PluginMarketplaces({
    db: db.$client,
    dataDir: path98.join(DATA_ROOT, "workbench", "plugin-marketplaces"),
    plugins: getPluginsService,
    git: new GitSource({ git: getGitClient, proxyEnv: () => engineProxyEnv(), log: log("workbench-plugins") }),
    allowed: (accountId) => {
      let policy = managedPolicy(accountId);
      return !(policy?.disableSideload || policy?.strictPluginOnlyCustomization);
    },
    log: log("workbench-plugins")
  });
}
/** The Claude setup a project folder brings itself (.claude/, CLAUDE.md of its parents) and the user's trust in it. */
function getFolderSetup() {
  return folderSetup ??= new FolderSetupService({ db: db.$client, protectedRoots: [DATA_ROOT], log: log("workbench-folder") });
}
/** Output styles from files: account-wide imports, and the session's project when it is trusted. */
async function outputStyleFiles(accountId, sessionId2) {
  let record4 = sessionId2 ? getWorkbenchService().getSession(accountId, sessionId2) : null, imports = getSkillsService().forSession(accountId, record4?.projectId ?? null), folders = [];
  for (let rec of [...imports.account, ...imports.project]) rec.dir && folders.push({ dir: path98.join(rec.dir, "output-styles"), prefix: rec.scope === "project" ? "fluxgate-skills:" : "", source: "import" });
  record4?.cwd && record4.runnerKind === "local-claude" && (await getFolderSetup().forEngine(accountId, { cwd: record4.cwd, additionalDirectories: record4.additionalDirectories })).sources.includes("project") && folders.push({ dir: path98.join(record4.cwd, ".claude", "output-styles"), prefix: "", source: "project" });
  for (let e10 of getPluginsService().engineEntries(accountId, record4?.projectId ?? null)) folders.push({ dir: e10.stylesDir, prefix: `${e10.engineName}:`, source: "plugin" });
  return listStyleFiles(folders);
}
function hooksEnabled(accountId) {
  return getWorkbenchService().getSettings(accountId).account["hooks.enabled"] !== !1;
}
/** The organization's policy leaves no room for servers of the user's own. */
function userMcpBlocked(accountId) {
  let policy = managedPolicy(accountId);
  return !!(policy?.strictPluginOnlyCustomization || policy?.strictPluginCategories?.includes("mcp") || policy?.managedMcpServers);
}
/** The user's switch and whether the organization's policy decides instead. */
function hooksState(accountId) {
  let policy = managedPolicy(accountId), locked = !!policy?.disableAllHooks || !!policy?.allowManagedHooksOnly || !!policy?.strictPluginCategories?.includes("hooks");
  return { enabled: !locked && hooksEnabled(accountId), locked };
}
function cliConfigDir() {
  let v10 = process.env.CLAUDE_CONFIG_DIR;
  return v10 && path98.isAbsolute(v10) ? v10 : path98.join(os15.homedir(), ".claude");
}
function getCliImport() {
  return cliImport ??= new CliImportService({
    cliConfigDir: cliConfigDir(),
    engineConfigDir: (accountId, authMode) => authWiring().auth.configDirFor(accountId, authMode),
    sessions: sessionResolverFromService2({ getSession: (accountId, id) => getWorkbenchService().getSession(accountId, id) }),
    onShellCommand: (accountId, event) => {
      let safe = { ...event, command: redactSecrets(event.command).slice(0, 8e3), output: redactSecrets(event.output).slice(0, 2e5) };
      service?.emitHostEvent(accountId, event.sessionId, "shell.command", safe);
      service?.deliverShellResult(accountId, safe).catch((err) => console.warn("[workbench] command output not delivered to the engine", err?.code ?? "INTERNAL"));
    }
  });
}
function getReviewService() {
  return review || (review = new WorkbenchReviewService({ service: getWorkbenchService, diff: getDiffService, reviewStore: new SqliteReviewStore(db.$client) }), unwireReview = review.onReviewUpdated((e10) => {
    try {
      service?.emitHostEvent(e10.accountId, e10.sessionId, "review.updated", e10.payload);
    } catch (err) {
      console.warn("[workbench] review.updated not delivered", err);
    }
  }), review);
}
function getBehaviors() {
  return behaviors ??= createSettingsBehaviors({
    db: db.$client,
    settingsStore: workbenchStore(),
    service: getWorkbenchService,
    accounts: () => [currentAccountId()],
    // WT-08: auto-archive keeps every change of a worktree (W2 never deletes a dirty tree).
    prepareArchive: (accountId, sessionId2) => getWorktreeService().recordArchiveDecision(accountId, sessionId2, { decision: "keep" }).then(() => {
    }),
    emitHostEvent: (accountId, sessionId2, kind, payload) => service?.emitHostEvent(accountId, sessionId2, kind, payload),
    // S-02 ③: no `git status` (filter drivers) in a repository the user has not trusted.
    changes: trustGatedChangesProbe(gitChangesProbe(getGitClient()), async (accountId, cwd) => {
      let trust = getWorktreeService().trust;
      return trust ? trust.isTrusted(accountId, cwd) : !0;
    }),
    // Only the schedules of the account in use run.
    activeSchedules: () => getScheduler().upcomingCount(currentAccountId()) + getWorkbenchService().loops.count(currentAccountId()),
    log: log("workbench-settings")
  });
}
function getSupportService() {
  if (support) return support;
  let userData = process.env.FLUXGATE_STUDIO_USER_DATA, logDirectory = userData && path98.isAbsolute(userData) ? path98.join(userData, "logs") : path98.join(DATA_ROOT, "logs");
  return support = createSupportService({
    logDirectory,
    metadata: (accountId) => {
      let errorCodes = /* @__PURE__ */ new Set();
      try {
        for (let s of getWorkbenchService().listSessions(accountId, { limit: 200 })) s.lastErrorCode && errorCodes.add(s.lastErrorCode);
      } catch {
      }
      return {
        // The desktop passes app.getVersion() as FLUXGATE_STUDIO_VERSION (never the engine / backend package version).
        applicationVersion: process.env.FLUXGATE_STUDIO_VERSION ?? "0.0.0",
        engineVersion: process.env.FLUXGATE_WORKBENCH_ENGINE_VERSION ?? null,
        errorCodes: [...errorCodes]
      };
    },
    network: () => createSupportNetworkDiagnostics({
      currentMode: () => getWorkbenchService().getSettings(currentAccountId()).machine["auth.mode"] ?? "fluxgate",
      // The proxy that model requests use. Certificates are the same everywhere: bundled plus the system's.
      profile: () => ({ proxyUrl: proxyUrlFor((getWorkbenchService().getSettings(currentAccountId()).machine["auth.mode"] ?? "fluxgate") === "fluxgate" ? "gateway" : "general"), engineParity: !0 })
    })(),
    secrets: () => []
  }), support;
}
function loadModelReviews() {
  if (isPackagedRelease()) return [];
  let file4 = process.env.FLUXGATE_WORKBENCH_MODEL_REVIEWS;
  if (!file4) return [];
  try {
    let v10 = JSON.parse(fs80.readFileSync(file4, "utf8"));
    return Array.isArray(v10) ? v10 : [];
  } catch {
    return [];
  }
}
function reviewFallbackDirectory(req2) {
  let rows = loadModelReviews().filter((r) => !!r && typeof r.modelId == "string").filter((r) => r.authMode === req2.authMode && r.runnerKind === req2.runnerKind);
  return rows.length > 0 ? rows.map((r) => ({ id: r.modelId, label: r.modelId, efforts: [], isDefault: !1 })) : null;
}
async function readAccountUsage(accountId) {
  let authMode = getWorkbenchService().getSettings(accountId).machine["auth.mode"] ?? "fluxgate", connectionId = createHashHex(`${accountId}\0${authMode}`);
  return createAccountUsageReader({
    fluxgateUsage: async (ctx) => {
      if (ctx.accountId !== currentAccountId() || !ctx.accountId.startsWith("fluxgate:")) return null;
      let data = await fetchOverview(!0);
      return !data || currentAccountId() !== ctx.accountId ? null : { accountId: ctx.accountId, connectionId: ctx.connectionId, asOf: data.as_of, balance: data.balance && { amount: data.balance.available, currency: data.balance.currency }, usage: null };
    }
  })({ accountId, authMode, connectionId });
}
function createHashHex(text9) {
  return crypto14.createHash("sha256").update(text9).digest("hex").slice(0, 24);
}
async function reviewedModels(accountId, authMode) {
  if (getWorkbenchService(), !reviewedCatalog) return null;
  let mode = authMode ?? getWorkbenchService().getSettings(accountId).machine["auth.mode"] ?? "fluxgate";
  return reviewedCatalog({ accountId, authMode: mode, runnerKind: getWorkbenchService().capabilities().kind });
}
function getProjectStore() {
  return store ??= new ProjectSettingsStore(db.$client, {
    dataRoot: DATA_ROOT,
    resolveHandle: resolveFolderHandle,
    environments: (account2) => getEnvironments().list(account2).saved.map((e10) => ({ id: e10.id, label: e10.name })),
    plugins: (account2) => getPluginsService().list(account2, null).map((p) => ({ id: p.id, label: p.name })),
    pullRequest(account2, id) {
      return getPullRequests().getPr(account2, id)?.prState === "open" ? "review" : null;
    },
    closeEngine: (account2, id) => getWorkbenchService().closeProjectEngine(account2, id)
  });
}
function workbenchStore() {
  return getProjectStore();
}
/** What the user added in Settings, and what the user's imports brought (these hold under every policy). */
const engineRestrictions = new EngineRestrictions([
  (accountId, projectId) => workbenchStore().restrictiveRules.rulesFor(accountId, projectId),
  (accountId, projectId) => getSkillsService().restrictions(accountId, projectId)
]);
const guardAll = (runners) => Object.fromEntries(Object.entries(runners).map(([kind, runner]) => [kind, engineRestrictions.guard(runner)]));
const folderSetupFor = (spec, restrictOnly, how = {}) => getFolderSetup().forEngine(spec.accountId, { cwd: spec.cwd, additionalDirectories: spec.additionalDirectories }, { ...how, restrictOnly });
function getWorkbenchService() {
  if (service) return service;
  let pkg2 = getPackagedRuntime(), previewServers = getPreviewServers(), userMcp = mcpRunnerOption(getMcpService(), { projectOf: (accountId, sessionId2) => sessionOf(getWorkbenchService, accountId, sessionId2)?.projectId ?? null, log: log("workbench-mcp") }), localOptions = {
    log: log("workbench-engine"),
    keyProxy: getWorkbenchKeyProxy(),
    gitBashPath: pkg2.gitBashPath,
    proxyEnv: (saved) => ({ ...engineProxyEnv(saved), ...getCompanyNetwork().engineEnv() }),
    // Like Claude Code itself on Windows: PowerShell next to Bash. Only for engines on this computer.
    powershellTool: process.platform === "win32",
    skipWebFetchPreflight: () => getWorkbenchService().getSettings(currentAccountId()).machine["webFetch.skipDomainCheck"] === !0,
    resolveExecutable: guardedExecutableResolver(pkg2),
    loadSdk: () => previewServers.toolkit.loadSdk()
  }, local = new LocalClaudeRunner({
    ...localOptions,
    documents: { has: (...a) => getWorkbenchService().documents.has(...a), decide: (...a) => getWorkbenchService().documents.decide(...a) },
    shellPrefixDir: path98.join(DATA_ROOT, "workbench", "bin"),
    mcpRuleHolds: mcpRuleCheck(getMcpService(), { projectOf: (accountId, sessionId2) => sessionOf(getWorkbenchService, accountId, sessionId2)?.projectId ?? null, rules: (accountId, projectId, sessionId2) => [...workbenchStore().listApprovalRules(accountId, projectId), ...workbenchStore().scheduleRules.of(sessionOf(getWorkbenchService, accountId, sessionId2))], log: log("workbench-mcp") }),
    folderSetup: (spec, { restrictOnly = !1, ...how } = {}) => {
      let policy = managedPolicy(spec.accountId), categories = policy?.strictPluginCategories ?? [];
      return folderSetupFor(spec, restrictOnly || !!(policy?.strictPluginOnlyCustomization || policy?.allowManagedPermissionRulesOnly || categories.includes("skills") || categories.includes("agents")), how);
    },
    mcpServers: async (spec) => {
      if (spec.automation) return;
      let merged = { ...userMcpBlocked(spec.accountId) ? {} : await userMcp(spec) ?? {}, ...getChrome().mcpServers(spec), ...previewServers.toolkit.mcpServersFor(spec) ?? {}, ...await getComputerUse().mcpServersForAsync(spec) }, binding = getOrchestration().engineBinding({
        base: () => merged,
        loadSdk: () => previewServers.toolkit.loadSdk(),
        enabled: (accountId) => getWorkbenchService().getSettings(accountId).account["orchestrator.enabled"] !== !1
      });
      return await binding.loadSdk(), Object.assign(merged, binding.mcpServers(spec) ?? {}), collabEngineBinding ??= createCollabEngineBinding(getCollab(), {
        loadSdk: () => previewServers.toolkit.loadSdk(),
        enabled: (s) => {
          try {
            return getWorkbenchService().getSession(s.accountId, s.sessionId).collabConfig?.enabled === !0;
          } catch {
            return !1;
          }
        }
      }), await collabEngineBinding.loadSdk(), Object.assign(merged, collabEngineBinding.mcpServers(spec) ?? {}), merged[SCHED_MCP_SERVER] = createSchedulerMcpServer(await previewServers.toolkit.loadSdk(), getScheduler(), { accountId: spec.accountId, projectId: () => getWorkbenchService().getSession(spec.accountId, spec.sessionId).projectId, permissionMode: () => getWorkbenchService().getSession(spec.accountId, spec.sessionId).permissionMode, loopPace: (answer) => getWorkbenchService().loops.pace(spec.accountId, spec.sessionId, answer) }), sessionOf(getWorkbenchService, spec.accountId, spec.sessionId) && (merged[FILES_MCP_SERVER] = createFilesMcpServer(await previewServers.toolkit.loadSdk(), filesHost(spec))), Object.keys(merged).length > 0 ? merged : void 0;
    },
    allowedTools: (spec, servers) => {
      let browser = servers["fluxgate-browser"], writes = browser?.type === "sdk" && browser.instance instanceof BrowserMcpServer ? ["navigate", "click", "fill"].map((tool4) => "mcp__fluxgate-browser__" + tool4) : [], orchestrationTools = getWorkbenchService().getSettings(spec.accountId).account["orchestrator.enabled"] === !1 || !servers.fluxgate_sessions ? [] : [...ORCH_AUTO_ALLOWED_TOOLS].filter((name40) => !spec.confirmOrchestratorStart || !name40.endsWith("__start_session")), collabTools = servers.fluxgate_collab ? [...COLLAB_AUTO_ALLOWED_TOOLS] : [];
      return [...writes, ...orchestrationTools, ...collabTools, ...servers[SCHED_MCP_SERVER] ? SCHED_AUTO_ALLOWED_TOOLS : [], ...servers[FILES_MCP_SERVER] ? FILES_AUTO_ALLOWED_TOOLS : []];
    }
  }), extras = async (spec) => {
    let policy = managedPolicy(spec.accountId), out2 = { confirmOrchestratorStart: getWorkbenchService().getSettings(spec.accountId).account["orchestrator.confirmStart"] === !0 };
    if (spec.automation) return out2;
    out2.skillOverrides = library.overrides(spec.accountId);
    try {
      out2.envBase = getEnvironments().sessionBase(spec.accountId, spec.sessionId);
    } catch (err) {
      if (err instanceof WorkbenchError) throw err;
      console.warn("[workbench] session environment unavailable", err);
    }
    let record4 = sessionOf(getWorkbenchService, spec.accountId, spec.sessionId);
    if (!record4) return out2;
    // A thinking choice stored by an earlier version is not used: nothing in the interface could undo it.
    let selected = workbenchStore().sessionOptions(spec.accountId, spec.sessionId)?.pluginIds, sideRole = db.$client.prepare("SELECT 1 FROM workbench_orchestrator_roles WHERE account_id=? AND session_id=? AND role='side'").get(spec.accountId, spec.sessionId), pluginEntries = (() => {
      try {
        return getPluginsService().engineEntries(spec.accountId, record4.projectId).filter((e10) => !sideRole || !selected || selected.includes(e10.pluginId));
      } catch {
        return [];
      }
    })(), pluginDirs = pluginEntries.map((e10) => ({ type: "local", path: e10.sdkPluginDir, rev: e10.rev })), imports = { account: [], project: [], allow: [], deny: [], ask: [], hooks: [] };
    try {
      imports = getSkillsService().forSession(spec.accountId, record4.projectId);
      let off = importsOff(policy);
      syncEngineConfig(spec.auth.configDir, off ? [] : withBundled(imports.account), log("workbench-skills"));
      let dir = off ? null : projectPluginDir(path98.join(DATA_ROOT, "workbench", "skills", "engine"), imports.project), notes = off ? "" : projectInstructions(imports.project);
      dir && pluginDirs.push({ type: "local", path: dir }), notes && (out2.promptAppend = [spec.promptAppend, notes].filter(Boolean).join("\n\n"));
    } catch (err) {
      console.warn("[workbench] imported configuration not attached", err);
    }
    // Allow rules the user confirmed in the import dialog; those that restrict come from engineRestrictions.
    imports.allow.length > 0 && !policy?.allowManagedPermissionRulesOnly && !policy?.strictPluginOnlyCustomization && (out2.allowRules = [...new Set([...spec.allowRules ?? [], ...imports.allow])]);
    pluginDirs.length > 0 && (out2.plugins = pluginDirs);
    let hooks2 = engineHookCommands(pluginEntries.flatMap((e10) => e10.hookCommands), imports.hooks), hooksOff = !hooksEnabled(spec.accountId) || !!policy?.disableAllHooks || !!policy?.allowManagedHooksOnly || !!policy?.strictPluginCategories?.includes("hooks");
    let configs = Object.fromEntries(pluginEntries.filter((e10) => Object.keys(e10.optionValues).length).map((e10) => [`${e10.engineName}@inline`, { options: e10.optionValues }])), hooksDir = hooksOff ? null : modelHooksDir(path98.join(DATA_ROOT, "workbench", "plugins", ".hooks"), hooks2);
    Object.keys(configs).length && (out2.pluginConfigs = configs), hooksDir && (out2.plugins = [...out2.plugins ?? [], { type: "local", path: hooksDir }]), out2.advancedSettings = getWorkbenchService().getSettings(spec.accountId).account["engine.advanced"] ?? {};
    record4.promptAdditionsEnabled && record4.runnerKind === "local-claude" && (out2.promptAppend = [out2.promptAppend ?? spec.promptAppend, filesPrompt(), getComputerUse().service.systemStatus().supported ? computerUsePrompt() : null].filter(Boolean).join("\n\n"));
    return out2.disableAllHooks = hooksOff, hooks2.length > 0 && !hooksOff && (out2.hooks = hooks2), (policy?.strictPluginOnlyCustomization || policy?.disableSideload) && (out2.plugins = []), out2;
  }, packaged = isPackagedRelease(), table = workbenchRunners(withPreviewAllowRules(local, {
    enabled: (spec) => previewServers.exposed(spec),
    promptAppend: (spec) => sessionOf(getWorkbenchService, spec.accountId, spec.sessionId)?.promptAdditionsEnabled ? browserToolsPrompt() : null
  }), { packaged }), defaultRunnerKind = table.defaultRunnerKind, wslPaths = /* @__PURE__ */ new Map(), localGuard2 = createPermissionGuard({ log: log("workbench-guard") }), wslStarting = /* @__PURE__ */ new Map(), wslRunner = createWslRunner({
    packaged,
    baseEnv: process.env,
    cacheDir: path98.join(DATA_ROOT, "workbench"),
    log: log("workbench-wsl"),
    onPrepareProgress: (_distro, p) => {
      for (let [sessionId2, accountId] of wslStarting)
        try {
          service?.emitHostEvent(accountId, sessionId2, "environment.preparing", { stage: p.step });
        } catch {
        }
    },
    session: {
      // Model traffic through the local key proxy; NAT networking gets a lease-scoped listener on the WSL host address only.
      local: { keyProxy: getWorkbenchKeyProxy() },
      wslBroker: (host) => getWorkbenchKeyProxy().wslBroker(host),
      onGuardPaths: (spec, homeDir) => wslPaths.set(spec.sessionId, { cwd: spec.cwd, additionalDirectories: spec.additionalDirectories, homeDir })
    }
  }), sshCapabilities = { kind: "ssh", permissionModes: ["default", "acceptEdits", "plan"], efforts: ["low", "medium", "high", "max", "xhigh"], steerPriorities: ["next", "now"], resume: !0, fork: !1, setModel: !0, setEffort: !0, contextReport: !0, attachments: { images: !0, pdf: !1 }, remote: !0 }, baseRunners = guardAll({
    ...Object.fromEntries(Object.entries(table.runners).map(([k2, r]) => [k2, withSessionExtras(r, extras)])),
    wsl: { kind: "wsl", capabilities: () => wslRunner.capabilities(), async start(spec) {
      wslStarting.set(spec.sessionId, spec.accountId);
      try {
        return await wslRunner.start({ ...spec, advancedSettings: getWorkbenchService().getSettings(spec.accountId).account["engine.advanced"] ?? {} });
      } finally {
        wslStarting.delete(spec.sessionId);
      }
    } },
    ssh: { kind: "ssh", capabilities: () => sshCapabilities, async start(spec) {
      if (!spec.sshEnvironmentId) throw new WorkbenchError("INVALID_COMMAND", "SSH environment is required");
      let runner = await getSshRemote().runnerFor(spec.accountId, spec.sshEnvironmentId), svc = getWorkbenchService(), projectId = svc.getSession(spec.accountId, spec.sessionId).projectId, network = svc.projectSetting(spec.accountId, projectId, "ssh.remoteNetwork");
      if (!validRemoteNetwork(network)) throw new WorkbenchError("INVALID_COMMAND", "Invalid remote network configuration");
      return runner.start({ ...spec, remoteNetwork: network });
    } }
  }), runners = Object.fromEntries(Object.entries(baseRunners).map(([k2, r]) => [k2, getBehaviors().wrapRunner(r)])), { auth, fluxgate } = authWiring();
  deepReview = new WorkbenchDeepReviewService({
    service: getWorkbenchService,
    diff: getDiffService,
    review: getReviewService,
    deepReviewStore: new SqliteDeepReviewStore(db.$client),
    runners,
    auth,
    subagentRunners: { "local-claude": engineRestrictions.guard(createDeepReviewSubagentRunner({ ...localOptions, folderSetup: (spec) => folderSetupFor(spec, !0) })) }
  }), deepReview.onDeepReviewUpdated((e10) => service?.emitHostEvent(e10.accountId, e10.sessionId, "deep_review.updated", e10.payload));
  let titleRunner = new LocalClaudeRunner({ ...localOptions, loadSdk: titleSdk(localOptions.loadSdk) }), worktreeHooks = () => createWorktreeHooks(getWorktreeService()), st2 = workbenchStore(), engineFilesElsewhere = async (row) => row.runnerKind === "wsl" ? wslRunner.removeEngineSessions(row.ownerId, row.engineIds) : getSshRemote().removeEngineSessions(row.ownerId, row.sshEnvironmentId, row.engineIds), catalog = createModelCatalog({
    fluxgateCatalog: () => fluxgate.catalog(),
    refreshFluxgateCatalog: () => fluxgate.refreshCatalog(),
    engineModels: (accountId, authMode) => getWorkbenchService().engineModels(accountId, authMode)
  });
  return reviewedCatalog = createReviewedModelCatalog({
    // Without a channel catalog (e.g. the development gateway key has no model list) an unpackaged
    // build may list the reviewed models themselves (FLUXGATE_WORKBENCH_MODEL_REVIEWS; never in packaged builds).
    directory: async (req2) => await catalog(req2) ?? reviewFallbackDirectory(req2),
    reviews: async () => loadModelReviews(),
    runner: (req2) => {
      let caps = (baseRunners[req2.runnerKind] ?? baseRunners[defaultRunnerKind]).capabilities();
      return { efforts: caps.efforts, vision: caps.attachments.images, pdf: caps.attachments.pdf, auto: caps.permissionModes.includes("auto") };
    }
  }).list, thinking = thinkingCheck(reviewedCatalog), side = createSideQuestionService({
    store: st2,
    engineFilesElsewhere,
    runners: baseRunners,
    defaultRunnerKind,
    auth,
    platform: process.platform,
    memoryDirectory: (accountId, mainSessionId, runnerKind, configDir) => st2.sessionMemoryDir(accountId, mainSessionId, runnerKind, configDir),
    askBeforeModelSwitch: (accountId) => service?.setting(accountId, "models.askBeforeSwitch") === !0,
    publish: (accountId, sessionId2, kind, payload) => {
      service?.emitSideEvent(accountId, sessionId2, kind, payload);
    }
  }), service = new ProjectSessionService({
    store: st2,
    runners,
    helperRunners: baseRunners,
    defaultRunnerKind,
    auth,
    attachments: getWorkbenchAttachments(),
    // S-15: DATA_ROOT (engine config folders, official login tokens) is never an extra session folder.
    projectFolders: { ...projectFolderOptions(process.env, packaged), protectedRoots: [DATA_ROOT] },
    // A13: app-managed scratch directory for no-folder sessions.
    scratchRoot: path98.join(DATA_ROOT, "workbench-scratch"),
    // S-02: the Git LFS probe runs through the hardened GitClient too.
    folderProbe: { lfsAvailable: () => gitLfsAvailable(getGitClient()) },
    hooks: {
      modelCatalog: catalog,
      onCatalogUpdated: (accountId, models) => {
        orchestration?.service.setCatalogModels(accountId, models), collabEngineBinding?.updateToolModels(accountId, models);
      },
      runnerOriginForClient: (accountId, client) => client.clientId ? getOrchestration().service.peerOriginFor(accountId, { clientId: client.clientId, kind: client.kind }) : null,
      // C6: a busy SSH session whose helper session is still live keeps its turn (session.resume re-joins it).
      recoverSession: (record4) => remoteRecoveryDecision(record4, () => getSshRemote().store),
      // C6: the Browser tools switch also opens / closes the extension bridge port (S-43).
      settingChanged: async (key) => {
        key === "browser.enabled" && await getChrome().sync();
        // Not awaited: the first start of the helper takes seconds, and the switch must not look stuck.
        key === "computerUse.enabled" && getComputerUse().service.applyEnabled().catch((err) => console.warn("[workbench-cu] switch not applied", err));
        key === "skills.overrides" && await library.changed(currentAccountId(), "skill");
        key === "hooks.enabled" && await getWorkbenchService().refreshApprovalRules({ accountId: currentAccountId(), projectId: null });
      },
      remoteProject(accountId, environmentId) {
        let environment = getSshService().store.getEnvironment(accountId, environmentId);
        if (!environment || !environment.folderTrusted) throw new WorkbenchError("FORBIDDEN", "SSH folder is not authorized");
        return { rootPath: environment.remoteFolder };
      },
      engineFilesElsewhere,
      async beforeDelete(record4) {
        wslPaths.delete(record4.id), extensionSites.reset(record4.id), await getTerminalService().closeForSession(record4.id), await previewServers.beforeArchive({ id: record4.id }), getComputerUse().service.forgetSession(record4.id), getPullRequests().onSessionClosed(record4.id), await side?.closeForSession(record4.accountId, record4.id);
      },
      // Managed settings are read from the trusted host policy sources.
      managedPolicy,
      mcpStatus: (record4, servers) => getMcpService().noteStatus(record4.accountId, record4.projectId, servers).catch(() => {
      }),
      mcpResources: async (record4, text9) => record4.runnerKind !== "local-claude" || userMcpBlocked(record4.accountId) ? [] : getMcpService().readMentions(record4.accountId, record4.projectId, text9),
      permissionGuard: wslAwarePermissionGuard(localGuard2, (sessionId2) => wslPaths.get(sessionId2)),
      prepareSession: (req2) => worktreeHooks().prepareSession(req2),
      // 0.6.1 (D7): sessions in a subfolder of a git repository read up to its top level (never DATA_ROOT, never above home).
      sessionReadRoots: (record4) => repositoryReadRoots(getGitClient(), record4.cwd, { protectedRoots: [DATA_ROOT] }),
      // WT-08 first (a refusal changes nothing, terminals / dev servers keep running), then the session's terminals and dev servers end.
      beforeArchive: composeBeforeArchive(
        (record4, ctx) => record4.runnerKind === "ssh" ? remoteArchiveCheck(record4, ctx, getSshRemote) : worktreeHooks().beforeArchive(record4, ctx),
        async (id) => {
          wslPaths.delete(id), extensionSites.reset(id), await getTerminalService().closeForSession(id), await previewServers.beforeArchive({ id }).catch((err) => console.warn("[workbench] stopping dev servers failed", err));
        }
      ),
      worktreeCommands: {
        initRepo: (accountId, project2, confirm) => createWorktreeCommandHandlers(getWorktreeService()).initRepo(accountId, project2, confirm),
        remove: (accountId, session, fingerprint3) => createWorktreeCommandHandlers(getWorktreeService()).remove(accountId, session, fingerprint3),
        recreate: (accountId, session) => createWorktreeCommandHandlers(getWorktreeService()).recreate(accountId, session)
      },
      diffComments: {
        resolve: (accountId, sessionId2, ids2) => getDiffService().resolveForSubmit(accountId, sessionId2, ids2),
        submitted: (accountId, sessionId2, ids2) => getDiffService().markSubmitted(accountId, sessionId2, ids2)
      },
      approvals: {
        add: (accountId, cmd) => getApprovalsDomain().rules.add(accountId, cmd),
        revoke: async (accountId, cmd) => cmd.kind === "browser_site" ? revokeBrowserSite(accountId, cmd.site) : getApprovalsDomain().rules.revoke(accountId, cmd.ruleId, { projectId: cmd.projectId ?? null })
      },
      sideQuestions: sideQuestionHandler(side, st2),
      restrictions: engineRestrictions,
      // ── C4 (W4-INTEG-BE) ──
      environments: environmentHook(getEnvironments),
      thinking,
      domainCommands: createWave6CommandHandler({ deepReview: getDeepReview, remote: getSshRemote, chrome: getChrome }, createWave5CommandHandler({
        orchestrator: getOrchestrator,
        lead: getProjectLead,
        scheduler: getScheduler,
        policy: managedPolicy,
        fallback: createDomainCommandHandler({
          mcp: getMcpService,
          skills: getSkillsService,
          plugins: getPluginsService,
          marketplaces: getPluginMarketplaces,
          pluginsChanged: (accountId, change) => getWorkbenchService().refreshPlugins(accountId, change),
          cliImport: getCliImport,
          review: getReviewService,
          behaviors: getBehaviors,
          resolveFolder: resolveFolderHandle,
          claudeHome: cliConfigDir,
          // Engines read imports and plugins when they start: the next message of a running session starts a new one.
          extensionsChanged: (accountId) => getWorkbenchService().refreshApprovalRules({ accountId, projectId: null }),
          configDirFor: (accountId, mode) => auth.configDirFor(accountId, mode)
        })
      }))
    }
  }), getMcpService().onChange = (accountId, reason) => service.syncMcpServers(accountId, reason), titler = createAutoTitler({
    service,
    log: log("workbench-title"),
    enabled: (accountId) => accountId === currentAccountId() && service.getSettings(accountId).account["sessionTitles.enabled"] !== !1,
    ask: async ({ accountId, record, text }) => {
      let cwd = path98.join(DATA_ROOT, "workbench", "titles");
      fs80.mkdirSync(cwd, { recursive: !0 });
      let model = smallModelOf(await catalog({ accountId, authMode: record.authMode })) ?? record.model;
      return askForTitle({ runner: titleRunner, auth: await auth.resolve(record.authMode, { accountId, model }), cwd, accountId, model, text });
    }
  }), getOrchestration(), getCollabWiring(), service.subscribeAll(observeWave5Session), service.subscribeAll((event) => builtinSkills.observe(event)), unwireChannels = auth.onChannelClosed(async (event) => {
    try {
      await closeEnginesForChannel(getWorkbenchService(), event.accountId ? [event.accountId] : null, event);
    } finally {
      event.mode !== "official" && getWorkbenchKeyProxy().revokeWhere({ accountId: event.accountId, mode: event.mode });
    }
  }), service;
}
function isProtectedChildOrSideSession(lead, accountId, sessionId2) {
  let meta3 = lead?.sessionSummaryRole(accountId, sessionId2);
  return meta3?.role === "side" || !!meta3?.parentSessionId;
}
function initWorkbench() {
  try {
    getWorkbenchDiagnostics(), getWorkbenchKeyProxy().start().catch((err) => console.warn("[workbench] key proxy failed to start", err)), proxyCommandEnv().catch((err) => console.warn("[workbench] SSH environment unavailable", err));
    let workbench2 = getWorkbenchService(), recovered = workbench2.recover(), accountId = currentAccountId();
    for (let row of getSshRemote().store.liveSessions(accountId))
      workbench2.resumeRecoveredRemote(accountId, row.sessionId).catch((err) => console.warn("[workbench] SSH session recovery failed", err));
    getOrchestration().service.init(), getOrchestration().lead?.init(), getCollabWiring().service.init();
    let cleanedEmpty = workbench2.cleanupEmptySessions({
      isSideSession: (acc, id) => isProtectedChildOrSideSession(getOrchestration().lead, acc, id)
    });
    loginAdoption?.dispose(), loginAdoption = wireLoginAdoption({
      db: db.$client,
      dataRoot: DATA_ROOT,
      attachmentsDir: path98.join(DATA_ROOT, "workbench", "attachments"),
      from: localAccountId,
      to: currentAccountId,
      claimable: claimablePendingIds,
      superseded: () => supersededOwners().map((o) => ({ accountId: pendingAccountIdFor(o), done: () => clearSupersededOwner(o) })),
      // Same guard as the explicit migration: a busy signed-out session postpones the adoption.
      beforeMigrate: async (from) => {
        await getWorkbenchService().releaseAccount(from), getWorkbenchAttachments().forgetAccount(from);
      }
    }), recovered > 0 && console.log(`[workbench] recovered ${recovered} interrupted session(s)`), cleanedEmpty > 0 && console.log(`[workbench] cleaned ${cleanedEmpty} empty session(s) on startup`), getWorktreeService().startCleanup(), diffRefresher ??= createDiffStatsRefresher({ service: getWorkbenchService, diff: getDiffService, log: log("workbench-diff") }), diffRefresher.start(), (idleEngines ??= new IdleEngines({
      service: getWorkbenchService,
      inUse: (acc, id) => !!side?.isAsking(acc, id),
      idleMs: idleEngineMsOf(process.env),
      log: log("workbench-idle")
    })).start(), getBehaviors().autoArchive?.start(), getReviewService(), getChrome().start(), stopUpdateChecks ??= startUpdateChecks({
      marketplaces: getPluginMarketplaces,
      accountId: currentAccountId,
      changed: (accountId, change) => getWorkbenchService().refreshPlugins(accountId, change),
      removeDir: (dir) => getPluginsService().removeVersion(dir),
      log: log("workbench-plugins"),
      everyMs: updateCheckEvery()
    }), getPullRequests(), getScheduler().startup().catch((err) => console.warn("[workbench-scheduler] startup failed", err)), getComputerUse().prepare().catch((err) => console.warn("[workbench-cu] preparation failed", err)), getPreviewServers().toolkit.loadSdk().catch(() => {
    }), managedSettingsInspector()().catch(() => {
    }), gitLfsAvailable(getGitClient()).catch(() => {
    });
  } catch (err) {
    console.warn("[workbench] init failed", err);
  }
}
async function shutdownWorkbench(timeoutMs = 4e3) {
  idleEngines?.stop(), stopUpdateChecks?.(), titler?.stop(), diffRefresher?.stop(), worktrees?.stopCleanup();
  try {
    behaviors?.dispose();
  } catch {
  }
  try {
    unwireReview?.();
  } catch {
  }
  try {
    orchestration?.lead?.dispose();
  } catch {
  }
  try {
    orchestration?.service.dispose();
  } catch {
  }
  try {
    collabWiring?.dispose();
  } catch {
  }
  prepareRemoteQuit();
  let ends = [shutdownWave5()];
  chrome2 && ends.push(chrome2.close()), side && ends.push(side.shutdown().catch(() => {
  })), preview && ends.push(preview.shutdown().catch(() => {
  })), service && ends.push(service.shutdown().catch(() => {
  })), terminals && ends.push(terminals.shutdown(timeoutMs).catch(() => {
  })), ends.length > 0 && await Promise.race([Promise.all(ends), new Promise((resolve10) => setTimeout(resolve10, timeoutMs))]), await disposeRemote(), unwireChannels?.(), loginAdoption?.dispose(), loginAdoption = null;
  try {
    await keyProxy?.close();
  } catch {
  }
  try {
    wiring?.auth.dispose();
  } catch {
  }
  try {
    support?.dispose?.();
  } catch {
  }
  try {
    shutdownProcessSnapshotter();
  } catch {
  }
}
function mcpSessionInfo(accountId, sessionId2) {
  let svc = getWorkbenchService(), s = svc.getSession(accountId, sessionId2), rs = svc.runnerFor(sessionId2), pid = rs?.diagnostics()?.pid ?? null;
  return { projectId: s.projectId, engineAlive: s.live.engineAlive, enginePid: pid, live: !!rs?.syncMcpServers, status: () => rs?.mcpStatus?.() ?? null };
}
function processTreeOf(pid) {
  return sharedProcessSnapshotter().tree(pid);
}
let loginAdoption = null, folderSetup = null, titler = null, idleEngines = null, stopUpdateChecks = null, companyNetwork = null;
let pluginMarketplaces, service, store, wiring, attachments, diagnostics, unwireChannels, worktrees, terminals, diff, diffRefresher, keyProxy, packagedRuntime, git, browserSites, browserGate, preview, approvals, side, environments, mcp2, skills, plugins, cliImport, deepReview, chrome2, review, behaviors, support, reviewedCatalog, thinking, unwireReview, orchestration, collabWiring, collabEngineBinding, log;




























































    service = null, store = null, wiring = null, attachments = null, diagnostics = null, unwireChannels = null, worktrees = null, terminals = null, diff = null, diffRefresher = null, keyProxy = null, packagedRuntime = null, git = null, browserSites = null, browserGate = null, preview = null, approvals = null, side = null, environments = null, mcp2 = null, skills = null, plugins = null, cliImport = null;
    review = null, behaviors = null, support = null, reviewedCatalog = null, thinking = null, unwireReview = null, orchestration = null, collabWiring = null, collabEngineBinding = null;
    log = (scope) => (message) => console.log(`[${scope}] ${message}`);

export { getPluginMarketplaces, library, approvals, attachments, authWiring, behaviors, browserEnabled, browserGate, browserSites, chrome2, cliConfigDir, cliImport, collabEngineBinding, collabWiring, createHashHex, deepReview, diagnostics, diff, diffRefresher, environments, getApprovalsDomain, getBehaviors, getBrowserGate, getBrowserSites, getChrome, getCliImport, getCollab, getCollabWiring, getCompanyNetwork, getDeepReview, getDiffService, getEnvironments, getFolderSetup, getGitClient, getMcpService, getOrchestration, getOrchestrator, getPackagedRuntime, getPluginsService, getPreviewServers, getProjectLead, getProjectStore, getReviewService, getSkillsService, getSupportService, getTerminalService, getWorkbenchAttachments, getWorkbenchAuth, getWorkbenchDiagnostics, getWorkbenchKeyProxy, getWorkbenchMigrator, getWorkbenchService, getWorktreeService, git, hostOwnedPorts, initWorkbench, isProtectedChildOrSideSession, keyProxy, loadModelReviews, log, machineProxyUrl, mcp2, hooksState, mcpSessionInfo, outputStyleFiles, orchestration, packagedRuntime, plugins, preview, previewEventPayload, processTreeOf, projectRootOf, projectWorkspace, readAccountUsage, resolveFolderHandle, review, reviewFallbackDirectory, reviewedCatalog, reviewedModels, revokeBrowserSite, runtime_exports, service, shutdownWorkbench, side, skills, store, support, terminals, thinking, unwireChannels, unwireReview,  wiring, workbenchStore, worktrees };
