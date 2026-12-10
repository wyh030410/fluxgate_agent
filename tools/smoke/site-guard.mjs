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
