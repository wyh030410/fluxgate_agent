// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createParentPortBrowserHost, electronParentPort } from "./browser-host";
import { PreviewServerManager } from "./manager";
import { PreviewToolkit, engineToolName } from "./mcp-tools";
import { PreviewApprovalStore, createMemoryPreviewApprovalStore } from "./schema";

function createPreviewServers(opts = {}) {
  let gate = opts.browserGate, hostOwnedPorts2 = () => {
    let list = [];
    try {
      list = opts.hostOwnedPorts?.() ?? [];
    } catch {
      list = [];
    }
    let out2 = list.filter((p) => Number.isInteger(p) && p > 0 && p <= 65535);
    return opts.hostPort && out2.push(opts.hostPort), out2;
  }, externalUrlVerdict = gate ? async (ctx, url2) => {
    let v10 = await gate.evaluate({
      accountId: ctx.accountId,
      sessionId: ctx.sessionId,
      toolName: engineToolName("preview_navigate"),
      url: url2,
      permissionMode: "default",
      projectRoots: [ctx.root, ...ctx.authorizedDirs]
    });
    return v10.verdict === "allow" ? "allowed" : v10.verdict === "deny" ? "denied" : "unavailable";
  } : void 0, manager = new PreviewServerManager({ ...opts, emit: opts.emit, externalUrlVerdict, hostOwnedPorts: hostOwnedPorts2 }), browser = opts.browser;
  if (!browser) {
    let port3 = electronParentPort();
    port3 && (browser = createParentPortBrowserHost(port3));
  }
  let approvalStore = opts.approvalStore ?? (opts.db ? new PreviewApprovalStore(opts.db) : createMemoryPreviewApprovalStore()), toolkit = new PreviewToolkit({
    manager,
    browser,
    browserGate: gate,
    approvals: opts.approvals,
    readAccess: opts.readAccess,
    approvalStore,
    hostOwnedPorts: hostOwnedPorts2,
    notify: opts.notify,
    pageOpened: opts.pageOpened,
    isBrowserEnabled: opts.isBrowserEnabled,
    enabled: opts.enabled,
    importSdk: opts.importSdk,
    hostPort: null,
    log: opts.log
  });
  return {
    manager,
    toolkit,
    exposed: (spec) => toolkit.exposed(spec),
    contextOf: (record4) => ({ accountId: record4.accountId, sessionId: record4.id, root: record4.cwd, authorizedDirs: [...record4.additionalDirectories] }),
    async beforeArchive(record4) {
      toolkit.cards.drop(record4.id), await manager.stopAll(record4.id), manager.forget(record4.id), await toolkit.automation.release(record4.id), await toolkit.projectFiles.close(record4.id), gate?.resetSession(record4.id);
    },
    async shutdown() {
      await manager.shutdown(), await toolkit.automation.dispose(), await toolkit.projectFiles.dispose();
    }
  };
}

export { createPreviewServers };
