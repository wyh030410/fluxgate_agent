// The app window loads the bundled frontend from http://127.0.0.1:<port>, and the port is kept
// across launches (app-port.json), so Chromium's HTTP cache can serve frontend chunks from the
// previous version after an upgrade (the files carry Last-Modified but, in older builds, no
// Cache-Control, which allows heuristic caching). Chunk file names are not always renamed when
// their content changes (e.g. the media-creation retirement patched existing chunks in place), so
// a stale chunk could bring back removed UI. When the bundled frontend changes, clear the HTTP
// cache once before the window loads it. Only the HTTP cache is cleared: localStorage, cookies and
// IndexedDB are untouched.
import * as fs from "node:fs";
import * as path from "node:path";

export const FRONTEND_CACHE_STAMP_FILE = "frontend-cache-stamp.json";

/** Identifies the bundled frontend: app version plus the size and mtime of index.html. */
export function frontendCacheStamp(frontendDir: string, appVersion: string): string | null {
  try {
    const st = fs.statSync(path.join(frontendDir, "index.html"));
    return `${appVersion}|${path.resolve(frontendDir)}|${st.size}|${Math.round(st.mtimeMs)}`;
  } catch {
    return null;
  }
}

function readStamp(file: string): string | null {
  try {
    const v = JSON.parse(fs.readFileSync(file, "utf8"));
    return v && typeof v.stamp === "string" ? v.stamp : null;
  } catch {
    return null;
  }
}

function writeStamp(file: string, stamp: string): void {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify({ stamp }));
    fs.renameSync(tmp, file);
  } catch {
    // Best effort: without the stamp the cache is simply cleared again next launch.
  }
}

export interface FrontendCacheDeps {
  frontendDir: string;
  appVersion: string;
  stampFile: string;
  clearCache: () => Promise<void>;
  log?: (line: string) => void;
}

/** Returns "cleared" when the HTTP cache was cleared, "unchanged" when the frontend is the same. */
export async function clearStaleFrontendCache(deps: FrontendCacheDeps): Promise<"cleared" | "unchanged" | "skipped" | "failed"> {
  const stamp = frontendCacheStamp(deps.frontendDir, deps.appVersion);
  if (!stamp) return "skipped";
  if (readStamp(deps.stampFile) === stamp) return "unchanged";
  try {
    await deps.clearCache();
  } catch (err) {
    deps.log?.(`frontend cache: clear failed: ${(err as Error)?.message ?? err}`);
    return "failed";
  }
  writeStamp(deps.stampFile, stamp);
  deps.log?.("frontend cache: bundled frontend changed, HTTP cache cleared");
  return "cleared";
}
