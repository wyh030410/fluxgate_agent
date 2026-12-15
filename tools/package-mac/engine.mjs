// Bundled engine (Claude Code CLI) for the macOS packages: one lock per architecture in
// tools/package-mac/engine-lock.json, checked with the same trust chain as Windows
// (tools/package-win/engine.mjs): engine-lock.json <-> root package-lock.json <-> the lock embedded in
// the desktop app (embeddedEngineLockFor() in apps/desktop/src/workbench/runtime-manifest.ts) <->
// build/runtime-manifest.json in app.asar <-> the unpacked binary on disk.
import fs from "node:fs";
import path from "node:path";
import { embeddedLockProblems, validateEngineLock } from "../package-win/engine.mjs";

export const MAC_ENGINE_LOCK_FILE = path.join(import.meta.dirname, "engine-lock.json");
export const MAC_ARCHES = ["arm64", "x64"];
const macEngine = (arch) => ({ package: `@anthropic-ai/claude-agent-sdk-darwin-${arch}`, file: "claude" });

/** The validated lock for one architecture (same shape as tools/package-win/engine-lock.json). */
export function readMacEngineLock(arch, file = MAC_ENGINE_LOCK_FILE) {
  if (!MAC_ARCHES.includes(arch)) throw new Error(`no macOS engine for arch ${arch}`);
  const all = JSON.parse(fs.readFileSync(file, "utf8"));
  if (all?.schema !== 1 || !all.locks) throw new Error("tools/package-mac/engine-lock.json: schema must be 1 with locks");
  const lock = all.locks[`darwin-${arch}`];
  if (!lock) throw new Error(`tools/package-mac/engine-lock.json: no lock for darwin-${arch}`);
  return validateEngineLock(lock, macEngine(arch));
}

/** Reads the per-platform map in `embeddedEngineLockFor()` out of dist/main.js (or the TS source). */
export function extractEmbeddedMacLocks(text) {
  const m = /function embeddedEngineLockFor\([^)]*\)\s*\{[\s\S]{0,300}?JSON\.parse\('(\{[^']*\})'\)/.exec(text);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}

export function extractEmbeddedMacLock(text, arch) {
  return extractEmbeddedMacLocks(text)?.[`darwin-${arch}`] ?? null;
}

export function embeddedMacLockProblems(text, arch, lock) {
  return embeddedLockProblems(extractEmbeddedMacLock(text, arch), lock);
}

/** electron-builder must not re-sign the engine (Anthropic's signature, and its sha256, must stay). */
export function engineSignIgnore(lock) {
  return `${lock.package.replace(/[/.]/g, (c) => `\\${c}`)}/${lock.engine.file}$`;
}

// Staged app (tools/package-mac/build.mjs): the engine package declares os ["darwin"] and cpu [<arch>].
// npm checks a regular dependency against the real host even with --os/--cpu, so an x64 package staged on an
// arm64 Mac fails with EBADPLATFORM; --os/--cpu only apply to optional dependencies. The engine is therefore an
// optional dependency, installed with the target's --os/--cpu. If npm ever skips it, assertEngineBinary right
// after the install and verifyDist after packaging fail the build (apps/desktop/test/mac-engine-packaging.test.mjs).
export function stagedEngineDependency(lock, tgzRelPath) {
  return { optionalDependencies: { [lock.package]: `file:${tgzRelPath}` } };
}

export function stagedInstallArgs(arch) {
  if (!MAC_ARCHES.includes(arch)) throw new Error(`no macOS engine for arch ${arch}`);
  return ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--os=darwin", `--cpu=${arch}`];
}
