// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createFluxgateWorkbenchKeyManager, workbenchGatewayBase } from "../../integration/fluxgate-workbench-key";
import { getAccessToken, getGatewayBase, getFluxgateStatus } from "../../integration/fluxgate";
import { installationId } from "../../integration/platform-session";
import { DATA_ROOT } from "../../utils/paths";
import { WorkbenchAuthManager } from "../auth";
import { LocalAccountMigrator } from "./account-migration";
import { EncryptedAnthropicKeyStore } from "./anthropic-key";
import { NetworkChecker } from "./network-check";
import { OfficialLoginController } from "./official-login";
import { CredentialStore } from "./store";

function createWorkbenchAuth(opts) {
  let dataRoot = opts.dataRoot ?? DATA_ROOT, credentials = new CredentialStore(opts.sqlite), fluxgateKeys = createFluxgateWorkbenchKeyManager({ getAccessToken, getFluxgateStatus, getGatewayBase, installationId }), fluxgateOrigin = () => workbenchGatewayBase(getGatewayBase), auth = new WorkbenchAuthManager({
    dataRoot,
    fluxgateKeys,
    fluxgateEndpoint: fluxgateOrigin,
    anthropicKey: new EncryptedAnthropicKeyStore(credentials),
    officialLogin: new OfficialLoginController({ proxyUrl: opts.proxyUrl }),
    credentials,
    network: new NetworkChecker({ fluxgateOrigin })
  }), migrator = new LocalAccountMigrator({ db: opts.sqlite, dataRoot, credentials, beforeMigrate: opts.beforeMigrate });
  return { auth, migrator, credentials, fluxgateKeys };
}

export { createWorkbenchAuth };
