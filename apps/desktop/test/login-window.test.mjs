import assert from "node:assert/strict";
import { build } from "esbuild";
import { EventEmitter } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

async function loadLoginWindow() {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "fluxgate-login-window-"));
  const output = path.join(tempDir, "login-window.mjs");
  await build({
    entryPoints: [path.resolve("apps/desktop/src/login-window.ts")],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: output,
    logLevel: "silent"
  });
  return { module: await import(`${pathToFileURL(output)}?${Date.now()}`), tempDir };
}

function pathToFileURL(file) {
  return new URL(`file:///${file.replace(/\\/g, "/")}`);
}

class FakeWindow extends EventEmitter {
  constructor() {
    super();
    this.destroyed = false;
    this.webContents = new FakeWebContents();
  }
  close() { this.destroyed = true; this.emit("closed"); }
  isDestroyed() { return this.destroyed; }
  isVisible() { return false; }
  show() {}
  setMenu() {}
}

class FakeWebContents extends EventEmitter {
  setWindowOpenHandler() {}
  loadURL() { return Promise.resolve(); }
  getURL() { return ""; }
}

test("closes with callback when the backend reports a browser-completed login", async () => {
  const { module, tempDir } = await loadLoginWindow();
  try {
    const session = {
      setPermissionRequestHandler() {},
      setPermissionCheckHandler() {},
      on() {},
      clearStorageData: async () => {},
      clearCache: async () => {},
      clearAuthCache: async () => {},
      getUserAgent: () => "Test",
      setUserAgent() {}
    };
    const controller = module.createLoginWindowController({
      createWindow: () => new FakeWindow(),
      getSession: () => session,
      siteOrigin: () => "https://fluxgate.tech",
      appVersion: "0.6.3",
      pollLogin: async (state) => {
        assert.equal(state, "browser-completed-state");
        return { status: "done" };
      },
      setTimeout: (fn, ms) => setTimeout(fn, ms === module.LOGIN_STATUS_POLL_MS ? 0 : 50),
      clearTimeout
    });
    const result = await controller.open("https://fluxgate.tech/oauth/desktop/authorize?state=browser-completed-state&redirect_uri=http%3A%2F%2F127.0.0.1%3A45678%2Fcallback");
    assert.deepEqual(result, { ok: true, outcome: "callback" });
    assert.equal(controller.current, null);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
