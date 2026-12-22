// What a build is for: FLUXGATE_BUILD_KIND, compiled into the desktop main process and the backend.
//
//   release   the site is fixed to https://fluxgate.tech: FLUXGATE_SITE_ORIGIN is not read at all.
//   qa        FLUXGATE_SITE_ORIGIN may name another https site or this computer. The app keeps away from an installed
//             Fluxgate: it does not register the fluxgate:// links, starts only with a data directory of its own
//             (FLUXGATE_STUDIO_USER_DATA) and keeps its crash dumps there, never uploaded (apps/desktop/src/qa-build.ts).
//   (unset)   development: FLUXGATE_SITE_ORIGIN works too; the packaging scripts refuse such a build.
//
// The code of the two differs in the kind and the site address only (test: site-origin.test.mjs). Both are
// compile-time constants: nothing at run time (file name, environment) turns one kind into the other.
//
// Check a finished package or an unpacked installer, without starting it:
//   node tools/build-kind.mjs <directory with app.asar>
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readAsarFile } from "./package-win/engine.mjs";

const SITE_ENV_READ = "process.env.FLUXGATE_SITE_ORIGIN";
const BUNDLES = { main: "apps/desktop/dist/main.js", backend: "apps/backend/build/backend.mjs" };

export function buildKind(env = process.env) {
  const kind = env.FLUXGATE_BUILD_KIND?.trim() || "development";
  if (!["release", "qa", "development"].includes(kind)) throw new Error(`FLUXGATE_BUILD_KIND must be "release" or "qa", got "${kind}"`);
  return kind;
}

/** esbuild `define` of a kind, for both bundles. In every kind the telemetry of @mastra/core (PostHog) is off for good. */
export const buildKindDefine = (kind) => ({
  __FLUXGATE_BUILD_KIND__: JSON.stringify(kind),
  "process.env.MASTRA_TELEMETRY_DISABLED": '"1"',
  ...(kind === "release" ? { [SITE_ENV_READ]: "undefined" } : {})
});

/** The kind a bundle was built as, read from its code. Throws when the code contradicts it. */
export function kindOfBundle(text, name) {
  const kind = /\bBUILD_KIND = true \? "(release|qa|development)"/.exec(text)?.[1];
  if (!kind) throw new Error(`${name}: no build kind compiled in`);
  // Any mention outside error texts, e.g. process.env["FLUXGATE_SITE_ORIGIN"] or destructuring, would be a second way in.
  const reads = text.replaceAll("FLUXGATE_SITE_ORIGIN must be an https address", "").match(/(?:\benv\d*\s*(?:\?\.)?(?:\.|\[\s*["'`])|["'`])FLUXGATE_SITE_ORIGIN/g) ?? [];
  if (kind === "release" ? reads.length : !text.includes(SITE_ENV_READ)) throw new Error(`${name}: a ${kind} build ${kind === "release" ? "must not read" : "does not read"} FLUXGATE_SITE_ORIGIN`);
  return kind;
}

const sameKind = (bundles) => {
  const kinds = bundles.map(([name, text]) => kindOfBundle(text, name));
  if (new Set(kinds).size !== 1) throw new Error(`the bundles are of different kinds: ${bundles.map(([name], i) => `${name} ${kinds[i]}`).join(", ")}`);
  return kinds[0];
};
export const kindOfRepoBuild = (root) => sameKind(Object.values(BUNDLES).map((f) => [f, fs.readFileSync(path.join(root, f), "utf8")]));
export const kindOfPackage = (asar) => sameKind(["dist/main.js", "build/backend.mjs"].map((f) => [f, readAsarFile(asar, f).toString("utf8")]));

/** Packaging: only a declared kind may be packaged. */
export function assertPackagedKind(root) {
  const kind = kindOfRepoBuild(root);
  if (kind === "development") throw new Error("the build did not declare what it is for: rebuild with FLUXGATE_BUILD_KIND=release or FLUXGATE_BUILD_KIND=qa (docs/RELEASE.md)");
  console.log(`build kind: ${kind}`);
  return kind;
}

/** Test launches: a release build would ignore the loopback address and talk to the real site. */
export function assertSiteCanBeSet(kind) {
  if (kind === "release") throw new Error("refusing to start: this is a release build, it ignores FLUXGATE_SITE_ORIGIN and would use the production site; build without FLUXGATE_BUILD_KIND, or with qa");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = process.argv[2];
  if (!dir) { console.error("usage: node tools/build-kind.mjs <directory with app.asar>"); process.exit(2); }
  const kind = kindOfPackage(path.join(dir, "app.asar"));
  console.log(`build kind: ${kind}; FLUXGATE_SITE_ORIGIN is ${kind === "release" ? "not read, the site is fixed" : "read"}`);
}
