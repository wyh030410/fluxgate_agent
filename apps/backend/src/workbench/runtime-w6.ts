// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { DATA_ROOT } from "../utils/paths";
import { newUuid } from "./contracts/common";
import { WorkbenchError } from "./errors";
import { createRegExeRegistryReader, readRegistrySources } from "./policies/reader";
import { getSshService, managedPolicy, sshOptions } from "./runtime-w5";
import { getWorkbenchKeyProxy, getWorkbenchService } from "./runtime";
import { createSshNetworkService } from "./ssh/network/index";
import { buildProxyCommandEnv, captureLoginShellEnv } from "./ssh/network/shell-env";
import { createSshProvisionService } from "./ssh/provision/service";
import { readHelperBundle } from "./ssh/remote/read-helper";
import { createSshRemoteService } from "./ssh/remote/service";
import { execSshG } from "./ssh/ssh-config";
import { sshChildEnv } from "./ssh/transport";

import path102 from "node:path";
function proxyCommandEnv() {
  return shell2 ??= captureLoginShellEnv().then((snapshot) => buildProxyCommandEnv(snapshot));
}
function getSshProvision() {
  return provision ??= createSshProvisionService({
    ssh: getSshService(),
    db: db.$client,
    machinePolicyPath: process.env.FLUXGATE_WORKBENCH_MACHINE_POLICY_PATH || void 0,
    extraSources: () => process.platform === "win32" ? readRegistrySources({ readRegistry: createRegExeRegistryReader() }).flatMap((e10) => e10.source === "default" ? [] : [{ ...e10, source: e10.source, parseError: !!e10.warnings.length }]) : [],
    listSessions(accountId) {
      let store2 = getSshService().store;
      return getWorkbenchService().listSessions(accountId).flatMap((s) => {
        let env2 = s.sshEnvironmentId && store2.getEnvironment(accountId, s.sshEnvironmentId), conn = env2 && store2.getConnection(accountId, env2.connectionId);
        return conn ? [{ sessionId: s.id, title: s.title, state: s.state, archived: s.state === "archived", sshHost: conn.sshHost, connectionId: conn.id }] : [];
      });
    },
    async archiveSession(accountId, sessionId2) {
      let result2 = await getWorkbenchService().dispatch(accountId, {
        v: 1,
        type: "session.archive",
        commandId: newUuid(),
        clientKind: "desktop",
        clientId: "ssh-provision",
        sessionId: sessionId2
      });
      if (!result2.ok) throw new WorkbenchError(result2.error.code, result2.error.message);
    }
  });
}
function getSshRemote() {
  return remote ??= createSshRemoteService({
    ...sshOptions(),
    db: db.$client,
    dataDir: DATA_ROOT,
    ssh: getSshService(),
    keyProxy: getWorkbenchKeyProxy(),
    modelTunnel: () => {
      let port3 = getWorkbenchKeyProxy().port;
      return port3 ? { port: port3 } : null;
    },
    // The desktop passes the bundled helper (resources/fluxgate-remote-host/host.mjs, built by
    // desktop/scripts/build-backend.mjs); without it nothing is installed on remote machines.
    helperBundle: async () => {
      let file4 = process.env.FLUXGATE_WORKBENCH_REMOTE_HELPER, bundle = file4 && path102.isAbsolute(file4) && readHelperBundle(file4);
      if (!bundle) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Remote helper bundle unavailable", { hint: "ssh_helper_bundle_missing" });
      return bundle;
    },
    previewScriptsDisabled: (accountId) => managedPolicy(accountId)?.disableRemotePreviewScripts === !0,
    publish: (accountId, sessionId2, kind, payload) => {
      try {
        getWorkbenchService().emitHostEvent(accountId, sessionId2, kind, payload);
      } catch {
      }
    }
  });
}
function remoteUserActive() {
  remote?.userActive();
}
function prepareRemoteQuit() {
  remote?.prepareAppQuit();
}
async function disposeRemote() {
  await remote?.dispose();
}
let remote, provision, shell2, sshNetwork;













    sshNetwork = createSshNetworkService({
      async runSshG(args) {
        let client = (await getSshService().clientDiagnostics()).chosen;
        if (!client || args[0] !== "-G") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "OpenSSH configuration lookup unavailable");
        return execSshG(client.path, sshChildEnv(await proxyCommandEnv()))(args.slice(1));
      }
    });

export { disposeRemote, getSshProvision, getSshRemote, prepareRemoteQuit, provision, proxyCommandEnv, remote, remoteUserActive, shell2, sshNetwork };
