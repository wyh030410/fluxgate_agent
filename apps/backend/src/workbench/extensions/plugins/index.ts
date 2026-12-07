// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PluginsManager } from "./manager";

function createPluginsService(opts) {
  return new PluginsManager(opts);
}

export { createPluginsService };
