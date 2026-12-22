// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_ORIGIN } from "../contracts/site-urls";
import { DATA_ROOT } from "../../utils/paths";
import { WorkbenchAuthManager } from "../auth";
import { LocalAccountMigrator } from "./account-migration";
import { EncryptedAnthropicKeyStore } from "./anthropic-key";
import { FluxgateChannel } from "./fluxgate-channel";
import { NetworkChecker } from "./network-check";
import { OfficialLoginController } from "./official-login";
import { CredentialStore } from "./store";

function createWorkbenchAuth(opts) {
  let dataRoot = opts.dataRoot ?? DATA_ROOT, credentials = new CredentialStore(opts.sqlite), fluxgate = new FluxgateChannel(), auth = new WorkbenchAuthManager({
    dataRoot,
    fluxgate,
    anthropicKey: new EncryptedAnthropicKeyStore(credentials),
    officialLogin: new OfficialLoginController({ proxyUrl: opts.proxyUrl }),
    credentials,
    network: new NetworkChecker({ fluxgateOrigin: () => FLUXGATE_SITE_ORIGIN })
  }), migrator = new LocalAccountMigrator({ db: opts.sqlite, dataRoot, credentials, beforeMigrate: opts.beforeMigrate });
  return { auth, migrator, credentials, fluxgate };
}

export { createWorkbenchAuth };
