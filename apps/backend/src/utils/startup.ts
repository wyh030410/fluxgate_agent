// Startup and process-level reliability helpers for the backend entry (index.ts).
//
// - runStartupStep isolates each boot-time recovery step so one failing step (a corrupt row,
//   a missing file) is logged and skipped instead of rejecting the top-level await in index.ts,
//   which would kill the backend before it ever starts listening.
// - installProcessGuards logs unhandled promise rejections instead of letting Node's default
//   ("throw") terminate the whole backend, which would also kill every running agent session.
//   Uncaught synchronous exceptions keep Node's default behavior (process state may be corrupt).
// - Errors are logged only as describeError() summaries (name, code, sanitized first line):
//   never raw objects or stacks, which can carry SQL, bound values, or secrets.

import { describeError } from "./error-summary";

type Logger = { error: (...args: unknown[]) => void };

// Milliseconds each boot step took, in the order they ran; index.ts logs them as one line when it listens.
const timings: string[] = [];
function startupTimings(): string {
  return timings.join(" ");
}

async function runStartupStep<T>(name: string, step: () => T | Promise<T>, logger: Logger = console): Promise<{ ok: true; value: T } | { ok: false; error: unknown }> {
  const begun = performance.now();
  try {
    return { ok: true, value: await step() };
  } catch (error) {
    try {
      logger.error(`[startup] step "${name}" failed; continuing without it: ${describeError(error)}`);
    } catch {}
    return { ok: false, error };
  } finally {
    timings.push(`${name}=${Math.round(performance.now() - begun)}`);
  }
}

let guardsInstalled = false;

// Must never throw: a throwing listener would itself become an uncaught exception.
function onUnhandledRejection(reason: unknown, logger: Logger = console) {
  try {
    logger.error(`[process] unhandled promise rejection: ${describeError(reason)}`);
  } catch {
    try {
      process.stderr.write("[process] unhandled promise rejection (unprintable)\n");
    } catch {}
  }
}

function installProcessGuards(target: Pick<NodeJS.Process, "on"> = process, logger: Logger = console): boolean {
  if (target === process) {
    if (guardsInstalled) return false;
    guardsInstalled = true;
  }
  target.on("unhandledRejection", (reason: unknown) => onUnhandledRejection(reason, logger));
  return true;
}

export { describeError, installProcessGuards, onUnhandledRejection, runStartupStep, startupTimings };
