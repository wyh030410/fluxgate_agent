// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { readFileSync as readFileSync2 } from "fs";
import path13 from "path";
import { fileURLToPath as fileURLToPath5 } from "url";
var FEED_URLS = process.env.FLUXGATE_STUDIO_UPDATE_FEED ? [process.env.FLUXGATE_STUDIO_UPDATE_FEED] : [], WATCHTOWER_URL = process.env.FLUXGATE_STUDIO_WATCHTOWER_URL?.replace(/\/+$/, ""), WATCHTOWER_TOKEN = process.env.FLUXGATE_STUDIO_WATCHTOWER_TOKEN || "", lastState = null;
function currentVersion() {
  if (process.env.FLUXGATE_STUDIO_VERSION) return process.env.FLUXGATE_STUDIO_VERSION.replace(/^v/, "");
  try {
    let pkg2 = path13.resolve(path13.dirname(fileURLToPath5(import.meta.url)), "../../package.json");
    return JSON.parse(readFileSync2(pkg2, "utf-8")).version || "0.0.0";
  } catch {
    return "0.0.0";
  }
}
function updateMode() {
  return WATCHTOWER_URL ? "watchtower" : "manual";
}
function compareVersions2(a, b) {
  let pa2 = a.replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0), pb2 = b.replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++)
    if ((pa2[i] ?? 0) !== (pb2[i] ?? 0)) return (pa2[i] ?? 0) - (pb2[i] ?? 0);
  return 0;
}
function getServerUpdateState() {
  return {
    status: lastState?.status ?? "idle",
    currentVersion: currentVersion(),
    latestVersion: lastState?.latestVersion,
    notes: lastState?.notes,
    error: lastState?.error,
    updateMode: updateMode()
  };
}
async function checkServerUpdate() {
  if (!FEED_URLS.length)
    return lastState = { status: "idle", currentVersion: currentVersion() }, getServerUpdateState();
  try {
    let feed, lastError;
    for (let url2 of FEED_URLS)
      try {
        let res = await fetch(url2, { signal: AbortSignal.timeout(15e3) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (feed = await res.json(), !feed?.version) throw new Error("\u7248\u672C\u6E05\u5355\u683C\u5F0F\u4E0D\u6B63\u786E");
        break;
      } catch (err) {
        lastError = err;
      }
    if (!feed) throw new Error(`\u7248\u672C\u6E05\u5355\u8BF7\u6C42\u5931\u8D25\uFF08\u5DF2\u5C1D\u8BD5 ${FEED_URLS.length} \u4E2A\u6E90\uFF09\uFF1A${lastError?.message ?? ""}`);
    let latestVersion = String(feed.version).replace(/^v/, "");
    lastState = {
      status: compareVersions2(latestVersion, currentVersion()) > 0 ? "available" : "up-to-date",
      currentVersion: currentVersion(),
      latestVersion,
      notes: feed.notes
    };
  } catch (err) {
    lastState = {
      status: "error",
      currentVersion: currentVersion(),
      error: err.message
    };
  }
  return getServerUpdateState();
}
async function triggerWatchtowerUpdate() {
  if (!WATCHTOWER_URL) throw new Error("\u672A\u914D\u7F6E Watchtower\uFF08FLUXGATE_STUDIO_WATCHTOWER_URL\uFF09\uFF0C\u65E0\u6CD5\u5E94\u7528\u5185\u66F4\u65B0");
  let res = await fetch(`${WATCHTOWER_URL}/v1/update`, {
    method: "POST",
    headers: WATCHTOWER_TOKEN ? { Authorization: `Bearer ${WATCHTOWER_TOKEN}` } : {},
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) throw new Error(`Watchtower \u89E6\u53D1\u5931\u8D25\uFF08HTTP ${res.status}\uFF09`);
}

export { FEED_URLS, WATCHTOWER_TOKEN, WATCHTOWER_URL, checkServerUpdate, compareVersions2, currentVersion, getServerUpdateState, lastState, triggerWatchtowerUpdate, updateMode };
