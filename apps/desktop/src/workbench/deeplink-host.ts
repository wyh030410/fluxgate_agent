// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { BUILD_KIND } from "../fluxgate-site";
import { createDeepLinkProtocolRegistrar, extractDeepLinkFromArgv } from "./deeplink";

function deepLinkRegistrarFor(app3, execPath, log = () => {
}) {
  // A qa build must not take the links over from an installed Fluxgate.
  if (!app3.isPackaged || BUILD_KIND === "qa") return void 0;
  const register = createDeepLinkProtocolRegistrar({
    setAsDefaultProtocolClient: (protocol2, exe, args) => app3.setAsDefaultProtocolClient(protocol2, exe, args),
    execPath,
    defaultApp: false
  });
  return (scheme) => {
    try {
      return register(scheme) === true;
    } catch (err) {
      log(`deep link protocol registration failed: ${err?.message ?? err}`);
      return false;
    }
  };
}
function createDeepLinkInbox(handle, startupArgv) {
  let ready2 = false;
  let waiting = extractDeepLinkFromArgv(startupArgv);
  const deliver = (url) => {
    try {
      const r = handle(url);
      if (r && typeof r.catch === "function") r.catch(() => {
      });
    } catch {
    }
  };
  const receive = (url) => {
    if (typeof url !== "string" || !url) return;
    if (!ready2) waiting = url;
    else deliver(url);
  };
  return {
    fromArgv(argv) {
      const url = extractDeepLinkFromArgv(argv);
      if (url) receive(url);
    },
    receive,
    backendReady() {
      ready2 = true;
      const url = waiting;
      waiting = null;
      if (url) deliver(url);
    },
    get waiting() {
      return waiting;
    }
  };
}
function createDeepLinkGate(deps) {
  return async () => {
    const accountId = await deps.accountId();
    const overview = await deps.overview();
    if (!overview || typeof overview.sshSessions?.disabled !== "boolean" || !Array.isArray(overview.savedConnections)) {
      throw new Error("malformed SSH provision overview");
    }
    if (accountId !== await deps.accountId()) throw new Error("account changed while reading the SSH policy");
    const connections = [];
    for (const raw of overview.savedConnections) {
      if (!raw || typeof raw.id !== "string" || typeof raw.sshHost !== "string") continue;
      connections.push({
        id: raw.id,
        sshHost: raw.sshHost,
        name: typeof raw.name === "string" ? raw.name : raw.sshHost,
        port: typeof raw.port === "number" ? raw.port : null,
        source: "saved"
      });
    }
    return { signedIn: accountId.startsWith("fluxgate:"), dialogOpen: deps.dialogOpen(), sshDisabled: overview.sshSessions.disabled, connections };
  };
}

export { createDeepLinkGate, createDeepLinkInbox, deepLinkRegistrarFor };
