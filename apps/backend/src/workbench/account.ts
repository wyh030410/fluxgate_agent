// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
//
// Owner of workbench rows (account_id), decided once when a row is created:
//   fluxgate:<id>          signed in;
//   pending:fluxgate.<id>  a stored session of user <id> exists but is not live yet (start-up restore
//                          running, or failing offline / on a 5xx). The user never signed out, so what
//                          they write now is theirs: only <id> claims it (credentials/login-adoption.ts);
//   pending:session.<tag>  the same for a session stored by an older build that did not record its user;
//                          claimed only by a restore of that very session, otherwise it stays isolated;
//   local:<install>        signed out (no stored session): anonymous drafts, adopted by the next sign-in.
import { getFluxgateStatus, storedSessionOwner } from "../integration/fluxgate";
import { installationId } from "../integration/platform-session";

function localAccountId() {
  return `local:${installationId().slice(0, 32)}`;
}
function pendingAccountIdFor(owner) {
  if (!owner) return null;
  if (Number.isSafeInteger(owner.userId)) return `pending:fluxgate.${owner.userId}`;
  return typeof owner.ownerTag == "string" && /^[0-9a-f]{32}$/.test(owner.ownerTag) ? `pending:session.${owner.ownerTag}` : null;
}
/** The pending owner while a stored session is not live, else null. */
function pendingAccountId() {
  let status2 = getFluxgateStatus();
  return status2.logged_in ? null : pendingAccountIdFor(storedSessionOwner());
}
function currentAccountId() {
  let status2 = getFluxgateStatus(), id = status2.logged_in ? status2.account?.id : null;
  return typeof id == "number" && Number.isSafeInteger(id) ? `fluxgate:${id}` : pendingAccountIdFor(storedSessionOwner()) ?? localAccountId();
}
/**
 * Pending owners a signed-in account may claim: its own `pending:fluxgate.<id>`, and the
 * `pending:session.<tag>` of the stored session when that session now belongs to it (it was restored,
 * not replaced by a new login: a login stores a new session without a tag).
 */
function claimablePendingIds(accountId) {
  let m = /^fluxgate:(\d+)$/.exec(String(accountId ?? ""));
  if (!m) return [];
  let out = [`pending:fluxgate.${m[1]}`], owner = storedSessionOwner();
  return owner && owner.userId === Number(m[1]) && owner.ownerTag && out.push(`pending:session.${owner.ownerTag}`), out;
}

export { claimablePendingIds, currentAccountId, localAccountId, pendingAccountId, pendingAccountIdFor };
