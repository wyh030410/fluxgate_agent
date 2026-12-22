// Owner of workbench rows (account_id), decided once when a row is created:
//   fluxgate:<owner>          <owner> is the random id that integration/personal-key.ts gave the account on
//                             this machine. It stays current while the gateway refuses the key: the user did
//                             not sign out, so their sessions stay open and what they write is theirs;
//   local:k.<install>         signed out: anonymous drafts, adopted by the next account that connects;
//   pending:fluxgate.<owner>  never current. Holds anonymous drafts that were still waiting for adoption by
//                             <owner> when another account connected; only <owner> claims them
//                             (credentials/login-adoption.ts).
//
// Rows written for the retired gateway are owned by `fluxgate:<number>`, `pending:fluxgate.<number>`,
// `pending:session.<tag>` or `local:<install>`. None of these can equal an owner above, so they stay in the
// database and on disk, untouched, and are shown to nobody.
import { currentOwner } from "../integration/personal-key";
import { installationId } from "../integration/platform-session";

const pendingAccountIdFor = (owner: string): string => `pending:fluxgate.${owner}`;

function localAccountId(): string {
  return `local:k.${installationId().slice(0, 32)}`;
}

function currentAccountId(): string {
  const owner = currentOwner();
  return owner ? `fluxgate:${owner}` : localAccountId();
}

/** The pending owner a connected account may claim: its own. */
function claimablePendingIds(accountId: string): string[] {
  const m = /^fluxgate:([0-9a-f]{32})$/.exec(accountId);
  return m ? [pendingAccountIdFor(m[1])] : [];
}

export { claimablePendingIds, currentAccountId, localAccountId, pendingAccountIdFor };
