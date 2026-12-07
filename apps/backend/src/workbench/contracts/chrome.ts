// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let BRIDGE_FAILURE_CODES, CHROME_CHANGED;

    BRIDGE_FAILURE_CODES = [
      "not_paired",
      // no browser paired at all
      "extension_disconnected",
      // paired browser not connected (or dropped while the call was in flight)
      "tab_not_found",
      // unknown tab handle
      "tab_not_granted",
      // tab exists but was never handed over
      "tab_revoked",
      // the user took the tab back
      "tab_closed",
      // the tab was closed
      "browser_unpaired",
      // the browser was removed from the workbench
      "page_restricted",
      // browser-internal page, store page, other extension's page
      "url_blocked",
      // navigation target refused by the URL policy (incl. loopback / private networks)
      "origin_changed",
      // the tab left the site(s) it was handed over for; the user must hand it over again
      "site_denied",
      // site approval rules refused the action
      "sensitive_action",
      // purchase / sign-up / captcha / payment: the user must do it
      "sensitive_field",
      // password / card / one-time code fields are never read or filled
      "element_not_found",
      "stale_ref",
      // the page changed since read_page
      "element_not_interactable",
      "invalid_args",
      "interrupted",
      // the extension restarted while running this command; not re-run
      "timeout",
      "internal"
    ], CHROME_CHANGED = "chrome.connection_changed";

export { BRIDGE_FAILURE_CODES, CHROME_CHANGED };
