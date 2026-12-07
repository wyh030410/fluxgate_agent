// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WORKTREE_ERROR_REASONS } from "../contracts/errors";
import { WorkbenchError } from "../errors";

function worktreeError(reason, message, extra = {}) {
  return new WorkbenchError(WORKTREE_ERROR_REASONS[reason], message, { hint: reason, detail: extra.detail ?? null, cause: extra.cause });
}
function isWorktreeError(err, reason) {
  return err instanceof WorkbenchError && typeof err.hint == "string" && Object.hasOwn(WORKTREE_ERROR_REASONS, err.hint) && (reason === void 0 || err.hint === reason);
}

export { isWorktreeError, worktreeError };
