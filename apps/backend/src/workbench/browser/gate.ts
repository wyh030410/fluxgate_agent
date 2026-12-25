// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { detectSensitiveAction } from "./sensitive";
import { classifyBrowserAction, classifyBrowserTarget, decideBrowserCall, isOwnNetwork, isSiteKey } from "./site-policy";

function browserPolicyAllows(policy, url2, action) {
  if (!policy) return !0;
  let host;
  try {
    host = new URL(url2).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return !1;
  }
  let matches = (raw2) => {
    let pattern2 = raw2.toLowerCase().replace(/\.$/, "");
    return pattern2 === "*" ? !0 : pattern2.startsWith("*.") ? host.endsWith(pattern2.slice(1)) && host.length > pattern2.length - 1 : host === pattern2;
  };
  return policy.browserBlockList?.some(matches) || policy.browserAllowList !== void 0 && !policy.browserAllowList.some(matches) || action === "navigate" && policy.disableBrowserExternalNavigation ? !1 : policy.browserExternalPageTools !== "disabled" || action === "navigate";
}
function createBrowserToolGate(opts) {
  let fallback = opts.fallback ?? DEFAULT_CLASSIFIER_FALLBACK, blocks = /* @__PURE__ */ new Map(), now = opts.now ?? Date.now;
  // Site approvals that are not saved: the page a tab shows ("once"), and a site for this session ("session").
  // They cover reading and navigating, never a write.
  let grants = /* @__PURE__ */ new Map(), grantsOf = (accountId, sessionId2) => {
    let key = `${sessionId2}\0${accountId}`, found = grants.get(key);
    return found || grants.set(key, found = { pages: /* @__PURE__ */ new Map(), sites: /* @__PURE__ */ new Map(), askedAgain: /* @__PURE__ */ new Set() }), found;
  }, granted = (req2, site) => {
    let g = grants.get(`${req2.sessionId}\0${req2.accountId}`), doc = req2.page?.doc;
    return g ? now() < (g.sites.get(site) ?? 0) || !!doc && g.pages.get(doc.tab)?.doc === doc.id && g.pages.get(doc.tab).site === site : !1;
  };
  async function classify2(req2, site) {
    if (!opts.classifier) return { state: "unavailable" };
    let result2;
    try {
      result2 = await opts.classifier.review({ accountId: req2.accountId, sessionId: req2.sessionId, toolName: req2.toolName, input: { ...req2.input ?? {} }, url: req2.url, site });
    } catch {
      return { state: "unavailable" };
    }
    let counter = blocks.get(req2.sessionId) ?? { consecutive: 0, total: 0 };
    if (result2 === "allow")
      return counter.consecutive = 0, blocks.set(req2.sessionId, counter), { state: "allowed" };
    counter.consecutive++, counter.total++, blocks.set(req2.sessionId, counter);
    let fallbackNow = counter.consecutive >= fallback.consecutive || counter.total >= fallback.total;
    return fallbackNow && (counter.consecutive = 0), { state: "blocked", fallback: fallbackNow };
  }
  return {
    async evaluate(req2) {
      let action = classifyBrowserAction(req2.toolName, req2.input ?? null), target = classifyBrowserTarget(req2.url, { projectRoots: req2.projectRoots, hostOwnedPorts: opts.hostOwnedPorts?.() }), enabled = opts.isBrowserEnabled ? safe(() => opts.isBrowserEnabled(), !1) : !0, external = target.kind === "external" ? target : null, policyAllowed = () => !external || safe(() => browserPolicyAllows(opts.managedPolicy?.(req2.accountId) ?? null, external.url, action.kind), !1);
      if (!policyAllowed()) return { verdict: "deny", reason: "disabled", site: external?.site ?? null, message: "This browser action is disabled by device policy." };
      // The buttons of a shop the user builds and opens from another device are his to try, as on localhost.
      let sensitive = external && !isOwnNetwork(external.url) && action.kind === "write" ? detectSensitiveAction({ gesture: action.gesture ?? "other", target: req2.target, page: req2.page ?? { url: req2.url } }) : null, classifier = enabled && external && action.kind === "write" && !sensitive ? await classify2(req2, external.site) : void 0;
      if (!policyAllowed()) return { verdict: "deny", reason: "disabled", site: external?.site ?? null, message: "This browser action is disabled by device policy." };
      let verdict = decideBrowserCall({
        action: action.kind,
        target,
        permissionMode: req2.permissionMode,
        siteApproved: external ? granted(req2, external.site) || safe(() => opts.store.isApproved(req2.accountId, external.site), !1) : !1,
        browserEnabled: enabled,
        classifier,
        sensitive
      });
      return verdict.verdict === "allow" && verdict.reason === "approved" && verdict.site && safe(() => opts.store.touch(req2.accountId, verdict.site), void 0), verdict;
    },
    /** "Always allow" on a site card. Returns false for anything that is not a site key. */
    approveSite(accountId, site) {
      return safe(() => opts.store.approve(accountId, site), !1);
    },
    /** The choices of a site card, at most two: a site that was already allowed once in this session offers the session. */
    siteScopes(accountId, sessionId2, site) {
      return grants.get(`${sessionId2}\0${accountId}`)?.askedAgain.has(site) ? ["session", "always"] : ["once", "always"];
    },
    /** "Allow once" on the page `doc` a tab shows; it ends when the tab reloads or loads another page. */
    allowPage(accountId, sessionId2, site, doc) {
      if (!isSiteKey(site)) return !1;
      let g = grantsOf(accountId, sessionId2);
      return g.askedAgain.add(site), doc && g.pages.set(doc.tab, { doc: doc.id, site }), !0;
    },
    /** "Allow for this session": ends after a day, with the app or when the session is archived. */
    allowSession(accountId, sessionId2, site) {
      return isSiteKey(site) ? (grantsOf(accountId, sessionId2).sites.set(site, now() + SESSION_GRANT_MS), !0) : !1;
    },
    /** Forget classifier block counters and unsaved approvals (session closed / archived). */
    resetSession(sessionId2) {
      blocks.delete(sessionId2);
      for (let key of [...grants.keys()]) key.startsWith(`${sessionId2}\0`) && grants.delete(key);
    }
  };
}
function safe(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
function sitePermissionPrompt(verdict, action, scopes = ["once", "always"]) {
  if (verdict.reason === "external_write") return {
    title: `Allow this action on ${verdict.site}?`,
    description: `Claude wants to ${action} on ${verdict.url}. Only this one action is allowed.`,
    site: verdict.site,
    url: verdict.url
  };
  return {
    title: verdict.reason === "classifier_fallback" ? `Allow this action on ${verdict.site}?` : `Allow Claude to use ${verdict.site}?`,
    description: verdict.reason === "classifier_fallback" ? `The safety check blocked several actions on ${verdict.site}. Review this one yourself: ${action}.` : `Claude wants to ${action} on ${verdict.url}. ${scopes.includes("session") ? "Allow for this session ends after 24 hours" : "Allow once lasts until the page changes"}; Always allow saves ${verdict.site} on this device.`,
    site: verdict.site,
    url: verdict.url
  };
}
function takeoverNotification(kind, site) {
  return {
    level: "warning",
    key: `browser.takeover.${kind}`,
    text: site ? `${site}: this step needs you (${kind.replace("_", " ")}).` : `This step needs you (${kind.replace("_", " ")}).`,
    source: "host"
  };
}
let DEFAULT_CLASSIFIER_FALLBACK, SESSION_GRANT_MS = 24 * 60 * 60 * 1e3;


    DEFAULT_CLASSIFIER_FALLBACK = Object.freeze({ consecutive: 3, total: 20 });

export { DEFAULT_CLASSIFIER_FALLBACK, browserPolicyAllows, createBrowserToolGate, safe, sitePermissionPrompt, takeoverNotification };
