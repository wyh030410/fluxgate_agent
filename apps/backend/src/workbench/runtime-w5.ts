// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { DATA_ROOT } from "../utils/paths";
import { isPackagedRelease } from "../utils/provider-lock";
import { currentAccountId } from "./account";
import { createComputerUse } from "./computer-use/index";
import { SqliteComputerUseStore } from "./computer-use/store";
import { newUuid } from "./contracts/common";
import { DomainEventJournal } from "./domain-events";
import { WorkbenchError } from "./errors";
import { createScheduledSession, createWave5SessionObserver, scheduledSessionProblem } from "./integration-w5";
import { createManagedPolicyProvider, createPolicyDiagnosticsFn } from "./policies/provider";
import { createRegExeRegistryReader, defaultMachinePolicyPath } from "./policies/reader";
import { ProcessGhClient } from "./pull-requests/gh";
import { createPrService } from "./pull-requests/index";
import { SessionPrs } from "./pull-requests/session-prs";
import { getSshProvision, proxyCommandEnv } from "./runtime-w6";
import { getProjectStore, getWorkbenchAuth, getWorkbenchService, getWorktreeService } from "./runtime";
import { registerScheduler } from "./scheduler/index";
import { BUSY_STATES } from "./service";
import { createSshService } from "./ssh/service";
import { VoiceRecognitionError, createVoiceRecognitionService } from "./voice/index";

function managedPolicy(accountId) {
  if (!policyCache || policyCache.expires <= Date.now()) {
    let value = provider(accountId);
    if (value instanceof Promise) throw new WorkbenchError("INTERNAL", "managed policy provider must be synchronous");
    policyCache = { value, expires: Date.now() + 3e4 };
  }
  let allowed = policyCache.value?.disableSshSavedPasswords !== !0;
  return (passwordPolicy.has(accountId) && passwordPolicy.get(accountId) !== allowed || !allowed) && ssh?.store.requireReconsent(accountId), passwordPolicy.set(accountId, allowed), policyCache.value;
}
function getDomainEvents() {
  return journal ??= new DomainEventJournal(db.$client);
}
function publishWave5(accountId, kind, payload, sessionIds = []) {
  getDomainEvents().append(accountId, kind, payload);
  for (let sessionId2 of new Set(sessionIds))
    try {
      getWorkbenchService().emitHostEvent(accountId, sessionId2, kind, payload);
    } catch {
    }
}
async function archiveKeepingChanges(account2, id, clientId) {
  // Without a worktree there is nothing to decide about.
  if (getWorkbenchService().getSession(account2, id).worktreePath) await getWorktreeService().recordArchiveDecision(account2, id, { decision: "keep" });
  let result2 = await getWorkbenchService().dispatch(account2, { v: 1, type: "session.archive", commandId: newUuid(), clientId, clientKind: "desktop", sessionId: id });
  if (!result2.ok) throw new WorkbenchError(result2.error.code, result2.error.message);
}
function getScheduler() {
  return scheduler ??= registerScheduler({
    db: db.$client,
    activeAccountId: currentAccountId,
    catchUp: () => getWorkbenchService().getSettings(currentAccountId()).machine["schedules.catchUp"] !== !1,
    maxConcurrentRuns: 2,
    rulesTakenBack: (accountId, scheduleId) => getWorkbenchService().refreshApprovalRules({ accountId, projectId: null, scheduleId }),
    validateConfig: (account2, cfg) => scheduledSessionProblem(getWorkbenchService(), account2, cfg),
    createSession: (input2) => createScheduledSession(getWorkbenchService(), input2, (id) => {
      scheduler?.onSessionFinished(id, "failed", "message_start_failed");
    }, currentAccountId),
    archiveSession: async (accountId, id) => {
      let s = getWorkbenchService().getSession(accountId, id);
      s.archivedAt || BUSY_STATES.has(s.live.state) || await archiveKeepingChanges(accountId, id, "schedule-delete");
    },
    // A caught-up run says so in its session, which is also where the desktop notification comes from.
    onEvent: (accountId, kind, payload) => publishWave5(accountId, kind, payload, payload.catchUp ? [payload.sessionId] : [])
  });
}
function getPullRequests() {
  if (pr2) return pr2;
  pr2 = createPrService({
    db: db.$client,
    gh: new ProcessGhClient(),
    activeAccountId: currentAccountId,
    autoArchiveDefault: (account2) => getWorkbenchService().getSettings(account2).account["pr.autoArchive"] === !0,
    sessions: { getSession(account2, id) {
      let s = getWorkbenchService().getSession(account2, id);
      return { ...s, state: s.live.state };
    } },
    triggerAutoFix(account2, id, message) {
      return getWorkbenchService().triggerAutomation(account2, id, message).catch((error48) => {
        // Busy is normal: the repair waits for the next round.
        let code = error48 instanceof WorkbenchError ? error48.code : "INTERNAL";
        throw code !== "SESSION_BUSY" && console.warn("[workbench-pr] repair refused", code), error48;
      });
    },
    autoArchive: (account2, id) => archiveKeepingChanges(account2, id, "pr-archive"),
    onPrEvent(account2, payload) {
      payload.kind === "pr.created" ? getSessionPrs().record(account2, payload.sessionId, payload.prUrl, payload.title) : payload.kind === "pr.closed" && getSessionPrs().setState(account2, payload.sessionId, payload.prUrl, payload.state);
      publishWave5(account2, payload.kind, payload, [payload.sessionId]);
    }
  });
  return pr2.startResuming(), pr2;
}
function getSessionPrs() {
  if (sessionPrs) return sessionPrs;
  let gh = new ProcessGhClient();
  return sessionPrs = new SessionPrs({ db: db.$client, getPr: (url2) => gh.getPr(url2), accountId: currentAccountId, onOpen: (account2, id, url2) => getPullRequests().adopt(account2, id, url2) });
}
function sshOptions() {
  return {
    proxyCommandEnv,
    hostPolicy: (accountId, host) => getSshProvision().hostPolicyForAttempt(accountId, host),
    ...process.env.FLUXGATE_WORKBENCH_SSH_ASKPASS_PATH ? { askpassLauncher: { kind: "executable", path: process.env.FLUXGATE_WORKBENCH_SSH_ASKPASS_PATH, env: {} } } : {},
    askpassBuild: !isPackagedRelease(),
    allowRememberPassword: (account2) => managedPolicy(account2)?.disableSshSavedPasswords !== !0,
    // W6-FOLLOWUPS: managed sshFolderAllowlist for both SSH services (environment picker, remote sessions).
    folderAllowlist: (account2) => managedPolicy(account2)?.sshFolderAllowlist ?? null
  };
}
function getSshService() {
  return ssh ??= createSshService({ ...sshOptions(), db: db.$client, dataDir: DATA_ROOT });
}
function getComputerUse() {
  if (computer) return computer;
  let stored = new SqliteComputerUseStore(db.$client), getSettings2 = () => {
    let settings = getWorkbenchService().getSettings(currentAccountId()).machine;
    return {
      enabled: settings["computerUse.enabled"] === !0,
      unhideWhenDone: settings["computerUse.unhideWhenDone"] !== !1,
      hideOtherWindows: settings["computerUse.hideOtherWindows"] === !0,
      inputMode: settings["computerUse.inputMode"]
    };
  };
  computer = createComputerUse({
    sqlite: db.$client,
    // The desktop app always sets this: the real desktop. Only the hidden UI checks clear it to get the fake one.
    packaged: process.env.FLUXGATE_STUDIO_PACKAGED === "1",
    helperPath: process.env.FLUXGATE_WORKBENCH_CU_HELPER_PATH,
    classify: { selfPids: [process.pid, process.ppid], selfExePaths: [process.execPath] },
    store: {
      getSettings: getSettings2,
      setSettings(patch) {
        let st2 = getProjectStore();
        for (let [key, value] of Object.entries(patch)) st2.setSetting("machine", "machine", `computerUse.${key}`, value);
        return getSettings2();
      },
      listRules: () => stored.listRules(),
      getRule: (id) => stored.getRule(id),
      setRule: (rule) => stored.setRule(rule),
      deleteRule: (id) => stored.deleteRule(id),
      getHidden: () => stored.getHidden(),
      setHidden: (list) => stored.setHidden(list)
    },
    interruptTurn: async (ctx) => {
      let result2 = await getWorkbenchService().dispatch(ctx.accountId, { v: 1, commandId: newUuid(), clientId: "computer-use-stop", clientKind: "desktop", type: "turn.interrupt", sessionId: ctx.sessionId });
      if (!result2.ok) throw new WorkbenchError(result2.error.code, result2.error.message);
    },
    // Conversations that are open get the tools (or lose them) with their next message.
    onApplied: () => getWorkbenchService().renewEngines(currentAccountId()),
    onAccess: (request, phase) => publishWave5(request.accountId, "computer_use.access", { request, phase, resolvedBy: phase === "allowed" || phase === "denied" ? "user" : null }, [request.sessionId]),
    onStop: (ctx, source) => publishWave5(ctx.accountId, "computer_use.activity", { activity: null, phase: "stopped", stopSource: source }, [ctx.sessionId])
  });
  let previous = computer.service.activity.snapshot();
  return computer.service.activity.subscribe((snapshot) => {
    snapshot.active ? publishWave5(snapshot.active.accountId, "computer_use.activity", { activity: snapshot.active, phase: "acting", stopSource: null }, [snapshot.active.sessionId]) : previous.active && publishWave5(previous.active.accountId, "computer_use.activity", { activity: null, phase: "idle", stopSource: null }, [previous.active.sessionId]), previous = snapshot;
  }), computer;
}
function voiceForAccount(accountId) {
  return createVoiceRecognitionService({
    windowsScriptPath: process.env.FLUXGATE_WORKBENCH_VOICE_HELPER_PATH,
    async getWorkbenchKey() {
      if (!accountId.startsWith("fluxgate:") || currentAccountId() !== accountId) throw new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE");
      let auth = await getWorkbenchAuth().resolve("fluxgate", { accountId, model: null });
      if (currentAccountId() !== accountId || auth.mode !== "fluxgate" || auth.credential.kind !== "bearer") throw new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE");
      return auth.credential.token;
    }
  });
}
async function shutdownWave5() {
  scheduler?.shutdown(), pr2?.dispose(), sessionPrs?.dispose(), await Promise.allSettled([computer?.shutdown(), ssh?.dispose()]);
}
let scheduler, pr2, sessionPrs, ssh, computer, journal, policyCache, passwordPolicy, policyOptions, provider, policyDiagnostics, observeWave5Session, machinePolicyPathOverride;

















    scheduler = null, pr2 = null, sessionPrs = null, ssh = null, computer = null, journal = null, policyCache = null, passwordPolicy = /* @__PURE__ */ new Map(), policyOptions = {
      // Set by the desktop from the Windows Known Folder API. Without it the path is resolved
      // lazily on first policy read (never at module init), so importing this module cannot
      // block on or fail from the PowerShell Known Folder query.
      get machinePolicyPath() {
        return machinePolicyPathOverride ??= process.env.FLUXGATE_WORKBENCH_MACHINE_POLICY_PATH || defaultMachinePolicyPath();
      },
      set machinePolicyPath(value) {
        machinePolicyPathOverride = value;
      },
      readRegistry: createRegExeRegistryReader(),
      engineVersion: process.env.FLUXGATE_WORKBENCH_ENGINE_VERSION
    }, provider = createManagedPolicyProvider(policyOptions), policyDiagnostics = createPolicyDiagnosticsFn(policyOptions);
    observeWave5Session = createWave5SessionObserver({
      scheduler: () => scheduler,
      computer: () => computer?.service ?? null,
      pullRequests: () => pr2,
      sessionPrs: getSessionPrs,
      deleted: (accountId, sessionId2) => publishWave5(accountId, "session.deleted", { sessionId: sessionId2 })
    });

export { computer, getComputerUse, getDomainEvents, getPullRequests, getScheduler, getSessionPrs, getSshService, journal, managedPolicy, observeWave5Session, passwordPolicy, policyCache, policyDiagnostics, policyOptions, pr2, provider, publishWave5, scheduler, shutdownWave5, ssh, sshOptions, voiceForAccount };
