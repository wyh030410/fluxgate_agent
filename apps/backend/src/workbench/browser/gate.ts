// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { detectSensitiveAction } from "./sensitive";
import { classifyBrowserAction, classifyBrowserTarget, decideBrowserCall } from "./site-policy";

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
  let fallback = opts.fallback ?? DEFAULT_CLASSIFIER_FALLBACK, blocks = /* @__PURE__ */ new Map();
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
      let sensitive = external && action.kind === "write" ? detectSensitiveAction({ gesture: action.gesture ?? "other", target: req2.target, page: req2.page ?? { url: req2.url } }) : null, classifier = enabled && external && action.kind === "write" && !sensitive ? await classify2(req2, external.site) : void 0;
      if (!policyAllowed()) return { verdict: "deny", reason: "disabled", site: external?.site ?? null, message: "This browser action is disabled by device policy." };
      let verdict = decideBrowserCall({
        action: action.kind,
        target,
        permissionMode: req2.permissionMode,
        siteApproved: external ? safe(() => opts.store.isApproved(req2.accountId, external.site), !1) : !1,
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
    /** Forget classifier block counters (session closed / archived). */
    resetSession(sessionId2) {
      blocks.delete(sessionId2);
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
function sitePermissionPrompt(verdict, action) {
  return {
    title: verdict.reason === "classifier_fallback" ? `Allow this action on ${verdict.site}?` : `Allow Claude to use ${verdict.site}?`,
    description: verdict.reason === "classifier_fallback" ? `The safety check blocked several actions on ${verdict.site}. Review this one yourself: ${action}.` : `Claude wants to ${action} on ${verdict.url}. Allow once saves nothing; Always allow saves ${verdict.site} on this device.`,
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
let DEFAULT_CLASSIFIER_FALLBACK;


    DEFAULT_CLASSIFIER_FALLBACK = Object.freeze({ consecutive: 3, total: 20 });

export { DEFAULT_CLASSIFIER_FALLBACK, browserPolicyAllows, createBrowserToolGate, safe, sitePermissionPrompt, takeoverNotification };
