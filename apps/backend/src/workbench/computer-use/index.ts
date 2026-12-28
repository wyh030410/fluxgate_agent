// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FakeDesktopDriver } from "./driver";
import { buildComputerUseServer } from "./mcp-server";
import { ComputerUseService } from "./service";
import { MemoryComputerUseStore, SqliteComputerUseStore } from "./store";
import { WindowsDesktopDriver } from "./windows-driver";
import { CU_SERVER_NAME } from "../contracts/computer-use";

function demoFakeDriver() {
  return new FakeDesktopDriver({
    windows: [
      { id: "1001", exePath: "C:\\Windows\\System32\\notepad.exe", title: "Untitled - Notepad", pid: 4101 },
      { id: "1002", exePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", title: "New Tab - Google Chrome", pid: 4102 }
    ],
    apps: [
      { id: "calc", name: "Calculator", exePath: "C:\\Program Files\\Calculator\\calculator.exe", signer: "Example Corp", window: { id: "1003", title: "Calculator", pid: 4103 } }
    ],
    launchMs: 800,
    typeDelayMs: 20
  });
}
function defaultDriver(opts) {
  let env2 = opts.env ?? process.env;
  return !opts.packaged && env2.FLUXGATE_WORKBENCH_CU_DRIVER === "fake" ? demoFakeDriver : (opts.platform ?? process.platform) === "win32" ? () => new WindowsDesktopDriver({ helperPath: opts.helperPath, env: env2, log: opts.log }) : () => new UnsupportedDesktopDriver();
}
function defaultClassify(opts) {
  return opts.classify ? opts.classify : process.versions.electron ? { selfPids: [process.pid, process.ppid], selfExePaths: [process.execPath] } : {};
}
function createComputerUse(opts = {}) {
  let store2 = opts.store ?? (opts.sqlite ? new SqliteComputerUseStore(opts.sqlite) : new MemoryComputerUseStore()), sdk = opts.sdk ?? null, loading2 = null, log2 = (line) => {
    try {
      opts.log?.(line);
    } catch {
    }
  }, loadSdk = () => sdk ? Promise.resolve(sdk) : (loading2 ??= (opts.loadSdk ?? (async () => {
    let m = await import("@anthropic-ai/claude-agent-sdk");
    return { createSdkMcpServer: m.createSdkMcpServer, tool: m.tool };
  }))().then((m) => (sdk = m, m), (err) => (log2(`computer use: SDK failed to load: ${String(err?.message ?? err).slice(0, 200)}`), loading2 = null, null)), loading2), service2 = new ComputerUseService({
    ...opts,
    store: store2,
    driver: opts.driver ?? defaultDriver(opts),
    classify: defaultClassify(opts),
    // Enabling at runtime loads the SDK in the background so the next engine start gets the tools.
    onEnabled: () => {
      loadSdk(), opts.onEnabled?.();
    }
  }), build = (ctx, m) => ({ [CU_SERVER_NAME]: buildComputerUseServer(m, service2, ctx) });
  return {
    service: service2,
    mcpServersFor(spec) {
      return service2.toolsAvailable() ? (service2.refreshSystemIfStale(), sdk ? build({ accountId: spec.accountId, sessionId: spec.sessionId }, sdk) : (loadSdk(), log2("computer use: tools not offered to this engine start (SDK still loading)"), {})) : {};
    },
    async mcpServersForAsync(spec) {
      if (await service2.settled(), !service2.toolsAvailable()) return {};
      let m = await loadSdk();
      return !m || !service2.toolsAvailable() ? {} : build({ accountId: spec.accountId, sessionId: spec.sessionId }, m);
    },
    async prepare() {
      try {
        await service2.recover();
      } catch {
      }
      service2.settings().enabled && await Promise.all([loadSdk(), service2.checkSystem()]);
    },
    async shutdown() {
      await service2.close();
    }
  };
}
let UnsupportedDesktopDriver;














    UnsupportedDesktopDriver = class {
      kind = "unsupported";
      async probe() {
        return { platform: process.platform, available: !1, reason: "unsupported_platform", canCapture: !1, canInput: !1, desktopLocked: !1 };
      }
      async listWindows() {
        throw new Error("unsupported");
      }
      async screenshot() {
        throw new Error("unsupported");
      }
      async mouse() {
        throw new Error("unsupported");
      }
      async keyboard() {
        throw new Error("unsupported");
      }
      async hideWindows() {
        return [];
      }
      async restoreWindows() {
        return 0;
      }
      async listApps() {
        throw new Error("unsupported");
      }
      async appInfo() {
        throw new Error("unsupported");
      }
      async launchApp() {
        throw new Error("unsupported");
      }
      cancelAll() {
      }
      async close() {
      }
    };

export { UnsupportedDesktopDriver, createComputerUse, defaultClassify, defaultDriver, demoFakeDriver };
