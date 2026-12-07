// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function checkPageUrl(raw2) {
  if (typeof raw2 != "string" || !raw2.trim()) return { ok: !1, reason: "invalid" };
  let text9 = raw2.trim();
  if (text9.length > 4096) return { ok: !1, reason: "too_long" };
  let url2;
  try {
    url2 = new URL(text9);
  } catch {
    return { ok: !1, reason: "invalid" };
  }
  return url2.protocol !== "http:" && url2.protocol !== "https:" ? { ok: !1, reason: "scheme" } : url2.username || url2.password ? { ok: !1, reason: "credentials" } : isExtensionStore(url2) ? { ok: !1, reason: "store" } : { ok: !0, url: url2.href };
}
function checkNavigationUrl(raw2, policy = {}) {
  let page = checkPageUrl(raw2);
  if (!page.ok) return page;
  let url2 = new URL(page.url), host = url2.hostname.toLowerCase().replace(/\.$/, ""), port3 = Number(url2.port || (url2.protocol === "https:" ? 443 : 80));
  return isLoopbackHost(host) ? (policy.hostOwnedPorts ?? []).includes(port3) ? { ok: !1, reason: "host_owned" } : (policy.devPorts ?? []).includes(port3) ? page : { ok: !1, reason: "private_network" } : isPrivateNetworkHost(host) ? { ok: !1, reason: "private_network" } : page;
}
function isExtensionStore(url2) {
  let host = url2.hostname.toLowerCase();
  return host === "chromewebstore.google.com" ? !0 : host === "chrome.google.com" ? url2.pathname.startsWith("/webstore") : host === "microsoftedge.microsoft.com" ? url2.pathname.startsWith("/addons") : !1;
}
function ipv43(host) {
  let m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  let o = m.slice(1).map(Number);
  return o.every((n) => n <= 255) ? o : null;
}
function mappedIpv4(inner) {
  let dotted = /^(?:0{0,4}:){0,5}(?:ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(inner);
  if (dotted) return ipv43(dotted[1]);
  let hex3 = /^(?:0{0,4}:){0,5}ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(inner);
  if (!hex3) return null;
  let hi2 = parseInt(hex3[1], 16), lo2 = parseInt(hex3[2], 16);
  return [hi2 >> 8, hi2 & 255, lo2 >> 8, lo2 & 255];
}
function isLoopbackV4(o) {
  return o[0] === 127 || o[0] === 0;
}
function isPrivateV4(o) {
  let [a, b] = o;
  return a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a === 100 && b >= 64 && b <= 127 || a === 192 && b === 0 && o[2] === 0 || a >= 224;
}
function isLoopbackHost(hostname3) {
  let h = hostname3.toLowerCase().replace(/\.$/, "");
  if (h === "localhost" || h.endsWith(".localhost")) return !0;
  let v44 = ipv43(h);
  if (v44) return isLoopbackV4(v44);
  if (h.startsWith("[") && h.endsWith("]")) {
    let inner = h.slice(1, -1);
    if (inner === "::1" || inner === "::") return !0;
    let mapped = mappedIpv4(inner);
    return mapped ? isLoopbackV4(mapped) : !1;
  }
  return !1;
}
function isPrivateNetworkHost(hostname3) {
  let h = hostname3.toLowerCase().replace(/\.$/, "");
  if (!h || isLoopbackHost(h)) return !0;
  let v44 = ipv43(h);
  if (v44) return isPrivateV4(v44);
  if (h.startsWith("[") && h.endsWith("]")) {
    let inner = h.slice(1, -1), mapped = mappedIpv4(inner);
    if (mapped) return isPrivateV4(mapped);
    let first2 = inner.split(":")[0] ?? "";
    return /^f[cd][0-9a-f]{0,2}$/.test(first2) || /^fe[89ab][0-9a-f]?$/.test(first2) || /^ff[0-9a-f]{0,2}$/.test(first2) || first2 === "";
  }
  return !h.includes(".") || LOCAL_SUFFIXES.some((s) => h.endsWith(s)) ? !0 : LOOPBACK_DNS.some((d) => h === d || h.endsWith(`.${d}`));
}
function grantScopeOf(raw2) {
  let u2;
  try {
    u2 = new URL(raw2);
  } catch {
    return null;
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:") return null;
  let host = u2.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  return host ? u2.port ? `${host}:${u2.port}` : host : null;
}
function siteKeyOf(raw2) {
  let u2;
  try {
    u2 = new URL(raw2);
  } catch {
    return null;
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:") return null;
  let host = u2.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  return host && host.length <= 253 ? host : null;
}
let LOCAL_SUFFIXES, LOOPBACK_DNS, SENSITIVE_PATTERNS;

    LOCAL_SUFFIXES = [".local", ".localdomain", ".internal", ".intranet", ".lan", ".home", ".corp", ".home.arpa"], LOOPBACK_DNS = ["localtest.me", "lvh.me", "vcap.me", "nip.io", "sslip.io", "xip.io"];
    SENSITIVE_PATTERNS = {
      /** Button / link text that commits money or creates an account. */
      actionText: String.raw`\b(buy( now)?|purchase|place (your )?order|check ?out|pay( now)?|complete (purchase|payment)|subscribe|sign ?up|register|create (an )?account|confirm (purchase|payment))\b|购买|立即购买|下单|提交订单|支付|付款|结算|去结算|注册|立即注册|订阅|开通|充值`,
      /** autocomplete tokens of fields we never fill or read. */
      fieldAutocomplete: String.raw`\b(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp|cc-exp-month|cc-exp-year|cc-name|cc-type)\b`,
      /** name / id / placeholder / label of fields we never fill or read. */
      fieldName: String.raw`pass(word|wd|code)?(?![a-z])|(?<![a-z])(pwd|cvv|cvc|otp)(?![a-z])|card.?(number|no)(?![a-z])|security.?code|one.?time|验证码|密码|卡号|安全码`,
      /** Captcha widgets. */
      captcha: String.raw`recaptcha|hcaptcha|turnstile|captcha|geetest|验证码`
    };

export { LOCAL_SUFFIXES, LOOPBACK_DNS, SENSITIVE_PATTERNS, checkNavigationUrl, checkPageUrl, grantScopeOf, ipv43, isExtensionStore, isLoopbackHost, isLoopbackV4, isPrivateNetworkHost, isPrivateV4, mappedIpv4, siteKeyOf };
