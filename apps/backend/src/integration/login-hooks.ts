// Work that must finish after a Fluxgate account becomes current (login, handoff, restore) and before
// the UI is told the login is done. The workbench registers "adopt the signed-out conversations into
// this account" here (workbench/credentials/login-adoption.ts), so the session the user wrote while
// signed out is already visible under the account when the frontend reloads after login (QA r3 D6).
// A hook never fails or blocks the login: errors are logged and the wait is capped.
import { describeError } from "../utils/error-summary";
import { logTaskWarn } from "../utils/task-logger";

export type AccountReadyStage = "login" | "handoff" | "restore";
export type AccountReadyHook = (stage: AccountReadyStage) => unknown;

const ACCOUNT_READY_HOOK_TIMEOUT_MS = 15e3;
const hooks = new Set<AccountReadyHook>();

function onAccountReady(hook: AccountReadyHook): () => void {
  hooks.add(hook);
  return () => {
    hooks.delete(hook);
  };
}

async function runAccountReadyHooks(stage: AccountReadyStage, timeoutMs = ACCOUNT_READY_HOOK_TIMEOUT_MS): Promise<void> {
  for (const hook of [...hooks]) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.resolve().then(() => hook(stage)),
        new Promise<void>((resolve) => {
          timer = setTimeout(() => {
            logTaskWarn("FluxgateIntegration", "account-ready-hook-slow", { stage, timeoutMs });
            resolve();
          }, timeoutMs);
          timer.unref?.();
        })
      ]);
    } catch (err) {
      logTaskWarn("FluxgateIntegration", "account-ready-hook-failed", { stage, error: describeError(err) });
    } finally {
      clearTimeout(timer);
    }
  }
}

export { ACCOUNT_READY_HOOK_TIMEOUT_MS, onAccountReady, runAccountReadyHooks };
