// Local action rules, mirror of backend/src/workbench/chrome/policy.ts (kept in step by
// backend/tests/workbench-chrome-extension.test.ts). The extension enforces them even if the
// workbench side were bypassed.

/** Pages that may be handed over and operated: http(s) without credentials, not a store page. */
export function checkPageUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return { ok: false, reason: 'invalid' }
  const text = raw.trim()
  if (text.length > 4096) return { ok: false, reason: 'too_long' }
  let url
  try {
    url = new URL(text)
  } catch {
    return { ok: false, reason: 'invalid' }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { ok: false, reason: 'scheme' }
  if (url.username || url.password) return { ok: false, reason: 'credentials' }
  if (isExtensionStore(url)) return { ok: false, reason: 'store' }
  return { ok: true, url: url.href }
}

/**
 * Where the workbench may send a handed-over tab (S-14): never loopback, private, link-local,
 * single-label or local-only hosts, nor the application's own ports; the only exception is a
 * loopback port of a dev server the workbench runs (policy.devPorts, sent with each command).
 */
export function checkNavigationUrl(raw, policy = {}) {
  const page = checkPageUrl(raw)
  if (!page.ok) return page
  const url = new URL(page.url)
  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  const port = Number(url.port || (url.protocol === 'https:' ? 443 : 80))
  if (isLoopbackHost(host)) {
    if ((policy.hostOwnedPorts ?? []).includes(port)) return { ok: false, reason: 'host_owned' }
    if ((policy.devPorts ?? []).includes(port)) return page
    return { ok: false, reason: 'private_network' }
  }
  if (isPrivateNetworkHost(host)) return { ok: false, reason: 'private_network' }
  return page
}

function isExtensionStore(url) {
  const host = url.hostname.toLowerCase()
  if (host === 'chromewebstore.google.com') return true
  if (host === 'chrome.google.com') return url.pathname.startsWith('/webstore')
  if (host === 'microsoftedge.microsoft.com') return url.pathname.startsWith('/addons')
  return false
}

/** Tabs that may be handed over and operated. */
export function isOperablePageUrl(raw) {
  return checkPageUrl(raw).ok
}

function ipv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)
  if (!m) return null
  const o = m.slice(1).map(Number)
  return o.every(n => n <= 255) ? o : null
}

function mappedIpv4(inner) {
  const dotted = /^(?:0{0,4}:){0,5}(?:ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(inner)
  if (dotted) return ipv4(dotted[1])
  const hex = /^(?:0{0,4}:){0,5}ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(inner)
  if (!hex) return null
  const hi = parseInt(hex[1], 16)
  const lo = parseInt(hex[2], 16)
  return [hi >> 8, hi & 0xff, lo >> 8, lo & 0xff]
}

function isLoopbackV4(o) {
  return o[0] === 127 || o[0] === 0
}

function isPrivateV4(o) {
  const [a, b] = o
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
    || (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0 && o[2] === 0) || a >= 224
}

/** Loopback (or "any address") host names that reach this machine. */
export function isLoopbackHost(hostname) {
  const h = String(hostname).toLowerCase().replace(/\.$/, '')
  if (h === 'localhost' || h.endsWith('.localhost')) return true
  const v4 = ipv4(h)
  if (v4) return isLoopbackV4(v4)
  if (h.startsWith('[') && h.endsWith(']')) {
    const inner = h.slice(1, -1)
    if (inner === '::1' || inner === '::') return true
    const mapped = mappedIpv4(inner)
    return mapped ? isLoopbackV4(mapped) : false
  }
  return false
}

const LOCAL_SUFFIXES = ['.local', '.localdomain', '.internal', '.intranet', '.lan', '.home', '.corp', '.home.arpa']
const LOOPBACK_DNS = ['localtest.me', 'lvh.me', 'vcap.me', 'nip.io', 'sslip.io', 'xip.io']

/** Loopback, private, link-local, CGNAT, multicast, single-label and local-only names. */
export function isPrivateNetworkHost(hostname) {
  const h = String(hostname).toLowerCase().replace(/\.$/, '')
  if (!h || isLoopbackHost(h)) return true
  const v4 = ipv4(h)
  if (v4) return isPrivateV4(v4)
  if (h.startsWith('[') && h.endsWith(']')) {
    const inner = h.slice(1, -1)
    const mapped = mappedIpv4(inner)
    if (mapped) return isPrivateV4(mapped)
    const first = inner.split(':')[0] ?? ''
    return /^f[cd][0-9a-f]{0,2}$/.test(first) || /^fe[89ab][0-9a-f]?$/.test(first) || /^ff[0-9a-f]{0,2}$/.test(first) || first === ''
  }
  if (!h.includes('.')) return true
  if (LOCAL_SUFFIXES.some(s => h.endsWith(s))) return true
  return LOOPBACK_DNS.some(d => h === d || h.endsWith(`.${d}`))
}

/** What a tab grant covers: host (no trailing dot / leading www.) + non-default port. */
export function grantScopeOf(raw) {
  let u
  try { u = new URL(raw) } catch { return null }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
  const host = u.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')
  if (!host) return null
  return u.port ? `${host}:${u.port}` : host
}

/** Same sources as SENSITIVE_PATTERNS in policy.ts; passed into the injected page functions. */
export const SENSITIVE_PATTERNS = Object.freeze({
  actionText: String.raw`\b(buy( now)?|purchase|place (your )?order|check ?out|pay( now)?|complete (purchase|payment)|subscribe|sign ?up|register|create (an )?account|confirm (purchase|payment))\b|购买|立即购买|下单|提交订单|支付|付款|结算|去结算|注册|立即注册|订阅|开通|充值`,
  fieldAutocomplete: String.raw`\b(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp|cc-exp-month|cc-exp-year|cc-name|cc-type)\b`,
  fieldName: String.raw`pass(word|wd|code)?(?![a-z])|(?<![a-z])(pwd|cvv|cvc|otp)(?![a-z])|card.?(number|no)(?![a-z])|security.?code|one.?time|验证码|密码|卡号|安全码`,
  captcha: String.raw`recaptcha|hcaptcha|turnstile|captcha|geetest|验证码`,
})
