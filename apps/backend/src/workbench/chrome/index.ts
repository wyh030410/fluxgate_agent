// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { chromeRoutes } from "../../routes/workbench/chrome";
import { ExtensionBridge } from "./bridge";
import { browserExtensionMcpServers } from "./mcp";
import { BridgeStore } from "./store";

function registerBrowserExtension(opts) {
  let log2 = opts.log ?? (() => {
  }), store2 = new BridgeStore({ dir: opts.dataDir, ...opts.secretKey ? { secretKey: opts.secretKey } : {}, log: log2 }), bridge = new ExtensionBridge({
    ...opts.bridge ?? {},
    store: store2,
    log: log2,
    manageListener: !0,
    ...opts.enabled ? { enabled: opts.enabled } : {},
    ...opts.devServerPorts ? { devServerPorts: opts.devServerPorts } : {},
    ...opts.hostOwnedPorts ? { hostOwnedPorts: opts.hostOwnedPorts } : {}
  }), sync = async () => {
    try {
      await bridge.sync();
    } catch (err) {
      log2(`browser extension bridge unavailable: ${String(err?.message ?? err).slice(0, 200)}`);
    }
  };
  return {
    bridge,
    start: sync,
    sync,
    close: () => bridge.close(),
    mcpServers: (spec) => browserExtensionMcpServers({ bridge, ...opts.enabled ? { enabled: opts.enabled } : {}, ...opts.siteGate ? { siteGate: opts.siteGate } : {}, log: log2 }, spec),
    routes: () => chromeRoutes({ bridge: () => bridge, accountId: opts.accountId })
  };
}

export { registerBrowserExtension };
