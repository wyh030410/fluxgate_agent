// Which Fluxgate site the app talks to, for the backend and the desktop shell. The user's API key is sent
// there, so the address is https, or this computer itself (tests).
//
// A release build has no way to change it: the build replaces `process.env.FLUXGATE_SITE_ORIGIN` where this is
// called by `undefined` (tools/build-kind.mjs), so neither the environment nor a file name matters at run time.
declare const __FLUXGATE_BUILD_KIND__: "release" | "qa" | "development" | undefined;

/** What this build is for (tools/build-kind.mjs). */
const BUILD_KIND = typeof __FLUXGATE_BUILD_KIND__ === "string" ? __FLUXGATE_BUILD_KIND__ : "development";
const DEFAULT_SITE_ORIGIN = "https://fluxgate.tech";
const LOOPBACK_HOST_RE = /^(localhost|127(\.\d{1,3}){3}|\[::1\])$/;

/** The origin to use for `configured`; throws (the app does not start) when it is set but not acceptable. */
function siteOrigin(configured: string | undefined): string {
  const value = configured?.trim();
  if (!value) return DEFAULT_SITE_ORIGIN;
  const url = URL.canParse(value) ? new URL(value) : null;
  const allowed = url && !url.username && !url.password && (url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOST_RE.test(url.hostname)));
  if (!allowed) throw new Error("FLUXGATE_SITE_ORIGIN must be an https address (http only for this computer, e.g. http://127.0.0.1:18091)");
  return url.origin;
}

export { BUILD_KIND, DEFAULT_SITE_ORIGIN, siteOrigin };
