// The QA run must never reach the production site: every site origin it hands to the app or to a
// backend must be a loopback address (the mock gateway). Same rule as tools/smoke/site-guard.mjs on the
// 0.6.4 branch, kept here so this directory works on its own.
const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]"]);

export function loopbackSiteOrigin(env = process.env) {
  const raw = env.FLUXGATE_SITE_ORIGIN?.trim() || "http://127.0.0.1:9";
  let u;
  try { u = new URL(raw); } catch { throw new Error(`refusing to start: FLUXGATE_SITE_ORIGIN=${raw} is not a URL`); }
  if (!LOOPBACK.has(u.hostname)) throw new Error(`refusing to start: FLUXGATE_SITE_ORIGIN=${raw} is not a loopback address (QA runs must use the mock gateway, never the production site)`);
  return raw.replace(/\/+$/, "");
}
