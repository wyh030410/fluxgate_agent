// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { dbPath } from "../db/index";
import { dirUsage, volumeFreeBytes } from "../utils/dirsize";
import { DATA_ROOT, STORAGE_ROOT } from "../utils/paths";
import { success } from "../utils/response";
import { Hono } from "hono";

/* ---- */

var app16 = new Hono(), USAGE_TTL_MS = 6e4, cache = { usage: null, computedAt: null, computing: !1 };
async function computeUsage() {
  if (!cache.computing) {
    cache.computing = !0;
    try {
      let usage = await dirUsage(DATA_ROOT, dbPath);
      cache.usage = usage, cache.computedAt = (/* @__PURE__ */ new Date()).toISOString();
    } finally {
      cache.computing = !1;
    }
  }
}
var warmup = setTimeout(() => {
  computeUsage();
}, 1e4);
warmup.unref?.();
app16.get("/", async (c10) => {
  let fresh = cache.computedAt && Date.now() - new Date(cache.computedAt).getTime() < USAGE_TTL_MS, usageStale = !1;
  fresh || (cache.usage ? (usageStale = !0, computeUsage()) : await computeUsage());
  let mode = process.env.FLUXGATE_STUDIO_DESKTOP === "1" ? "desktop" : "server";
  return success(c10, {
    mode,
    dataDir: DATA_ROOT,
    storageRoot: STORAGE_ROOT,
    sqlitePath: dbPath,
    usage: cache.usage,
    usageStale: usageStale || cache.computing,
    computedAt: cache.computedAt,
    freeBytes: await volumeFreeBytes(DATA_ROOT)
  });
});
var storage_default = app16;

export { USAGE_TTL_MS, app16, cache, computeUsage, storage_default, warmup };
