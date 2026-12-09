// Startup and process-level reliability helpers for the backend entry (index.ts).
//
// - runStartupStep isolates each boot-time recovery step so one failing step (a corrupt row,
//   a missing file) is logged and skipped instead of rejecting the top-level await in index.ts,
//   which would kill the backend before it ever starts listening.
// - installProcessGuards logs unhandled promise rejections instead of letting Node's default
//   ("throw") terminate the whole backend, which would also kill every running agent session.
//   Uncaught synchronous exceptions keep Node's default behavior (process state may be corrupt).

type Logger = { error: (...args: unknown[]) => void };

function describeError(error: unknown): string {
  if (error instanceof Error) return error.stack || error.message;
  try {
    return typeof error === "string" ? error : JSON.stringify(error);
  } catch {
    return String(error);
  }
}

async function runStartupStep<T>(name: string, step: () => T | Promise<T>, logger: Logger = console): Promise<{ ok: true; value: T } | { ok: false; error: unknown }> {
  try {
    return { ok: true, value: await step() };
  } catch (error) {
    logger.error(`[startup] step "${name}" failed; continuing without it: ${describeError(error)}`);
    return { ok: false, error };
  }
}

let guardsInstalled = false;

function onUnhandledRejection(reason: unknown, logger: Logger = console) {
  logger.error(`[process] unhandled promise rejection: ${describeError(reason)}`);
}

function installProcessGuards(target: Pick<NodeJS.Process, "on"> = process, logger: Logger = console): boolean {
  if (target === process) {
    if (guardsInstalled) return false;
    guardsInstalled = true;
  }
  target.on("unhandledRejection", (reason: unknown) => onUnhandledRejection(reason, logger));
  return true;
}

export { describeError, installProcessGuards, onUnhandledRejection, runStartupStep };
