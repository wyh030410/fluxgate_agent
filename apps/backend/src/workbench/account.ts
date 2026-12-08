// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getFluxgateStatus } from "../integration/fluxgate";
import { installationId } from "../integration/platform-session";

function localAccountId() {
  return `local:${installationId().slice(0, 32)}`;
}
function currentAccountId() {
  let status2 = getFluxgateStatus(), id = status2.logged_in ? status2.account?.id : null;
  return typeof id == "number" && Number.isSafeInteger(id) ? `fluxgate:${id}` : localAccountId();
}

export { currentAccountId, localAccountId };
