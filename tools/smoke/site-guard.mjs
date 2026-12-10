// Test and acceptance launches must never talk to the production site: a sign-in window or a
// browser page on the real fluxgate.tech can end up with a real account in a throwaway profile.
// FLUXGATE_SITE_ORIGIN must be a loopback address (a mock gateway); unset means an unreachable
// loopback port, so nothing leaves the machine.
const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]"]);

export function loopbackSiteOrigin(env = process.env) {
  const raw = env.FLUXGATE_SITE_ORIGIN?.trim() || "http://127.0.0.1:9";
  let u;
  try { u = new URL(raw); } catch { throw new Error(`refusing to start: FLUXGATE_SITE_ORIGIN=${raw} is not a URL`); }
  if (!LOOPBACK.has(u.hostname)) throw new Error(`refusing to start: FLUXGATE_SITE_ORIGIN=${raw} is not a loopback address (test runs must use a mock gateway, never the production site)`);
  return raw.replace(/\/+$/, "");
}

// Stricter form for tools that start the packaged app on their own (tools/package-mac/coldstart.mjs):
// the address must be given explicitly. Unset is refused too, instead of falling back to the app's
// production default.
export function requireLoopbackSiteOrigin(env = process.env) {
  if (!env.FLUXGATE_SITE_ORIGIN?.trim()) throw new Error("refusing to start: FLUXGATE_SITE_ORIGIN is not set; point it at a loopback mock gateway (e.g. node tools/package-mac/qa/gateway.mjs --port 47811 --log gw.jsonl), never the production site");
  return loopbackSiteOrigin(env);
}
