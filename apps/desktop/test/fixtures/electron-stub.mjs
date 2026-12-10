// Minimal stand-in for the "electron" module, for tests that bundle main-process modules.
// Each test sets globalThis.__electronStub before importing a fresh bundle.
const s = () => globalThis.__electronStub;
export const app = {
  get isPackaged() { return s().isPackaged ?? false; },
  getVersion: () => s().version,
  getPath: (name) => s().paths[name] ?? s().paths.userData
};
export const ipcMain = { handle: (channel, fn) => { s().handlers[channel] = fn; } };
export const net = { isOnline: () => s().online ?? true };
export const shell = { openExternal: async (url) => { (s().opened ??= []).push(url); } };
export default { app, ipcMain, net, shell };
