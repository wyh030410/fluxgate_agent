// Wire protocol v1 between this extension and the Fluxgate workbench bridge (127.0.0.1 WebSocket).
// Mirror of backend/src/workbench/chrome/protocol.ts; backend test
// workbench-chrome-extension.test.ts checks that both sides compute the same MACs.
// Plain ES module: runs in the service worker, extension pages and Node 24 (WebCrypto).

export const PROTOCOL_VERSION = 1
export const BRIDGE_PATH = '/fluxgate-workbench/extension/v1'
export const BRIDGE_PORTS = [47830, 47831, 47832, 47833, 47834, 47835, 47836, 47837]
export const MAC_LABELS = Object.freeze({
  auth: 'fluxgate-wb-ext/v1/auth',
  pair: 'fluxgate-wb-ext/v1/pair',
  key: 'fluxgate-wb-ext/v1/key',
  welcome: 'fluxgate-wb-ext/v1/welcome',
  session: 'fluxgate-wb-ext/v1/session',
  frame: 'fluxgate-wb-ext/v1/frame',
  revoked: 'fluxgate-wb-ext/v1/revoked',
  denied: 'fluxgate-wb-ext/v1/denied',
})

const enc = new TextEncoder()

export function b64url(bytes) {
  let bin = ''
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i])
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromB64url(text) {
  const s = String(text).replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function randomToken(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)))
}

/** HMAC-SHA256(key, [label, ...parts].join('|')) as base64url; key is base64url. */
export async function hmac(keyB64url, label, ...parts) {
  const key = await crypto.subtle.importKey('raw', fromB64url(keyB64url), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode([label, ...parts].join('|')))
  return b64url(new Uint8Array(sig))
}

/** Length-independent comparison of two base64url strings. */
export function macEquals(a, b) {
  const x = String(a)
  const y = String(b)
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0)
  return diff === 0
}

export function derivePairedKey(pairSecret, nonce, cnonce, clientId) {
  return hmac(pairSecret, MAC_LABELS.key, nonce, cnonce, clientId)
}

/** Per-connection session key (S-42), same derivation as the bridge. */
export function deriveSessionKey(key, nonce, cnonce, clientId) {
  return hmac(key, MAC_LABELS.session, nonce, cnonce, clientId)
}

/** Proof the bridge keeps for a removed browser; verifies a signed `denied / not_paired` (S-41). */
export function revocationKey(key) {
  return hmac(key, MAC_LABELS.revoked)
}

/** AES-256-GCM key for sealed frames from a base64url session key. */
export function importSessionKey(sessionKeyB64url) {
  return crypto.subtle.importKey('raw', fromB64url(sessionKeyB64url), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

/** 12-byte GCM nonce: direction byte (b2e 1, e2b 2), 3 zero bytes, 64-bit big-endian sequence. */
function frameIv(dir, seq) {
  const iv = new Uint8Array(12)
  iv[0] = dir === 'b2e' ? 1 : 2
  const view = new DataView(iv.buffer)
  view.setUint32(4, Math.floor(seq / 0x100000000))
  view.setUint32(8, seq >>> 0)
  return iv
}

function frameParams(dir, seq) {
  return { name: 'AES-GCM', iv: frameIv(dir, seq), additionalData: enc.encode(`${MAC_LABELS.frame}|${dir}|${seq}`), tagLength: 128 }
}

/** Seals one live message (key: CryptoKey from importSessionKey, or the base64url key). */
export async function sealFrame(key, dir, seq, text) {
  if (!Number.isSafeInteger(seq) || seq < 1) throw new Error('bad frame sequence')
  const k = typeof key === 'string' ? await importSessionKey(key) : key
  return b64url(new Uint8Array(await crypto.subtle.encrypt(frameParams(dir, seq), k, enc.encode(text))))
}

/** Opens a sealed frame; null unless sealed with this key, direction and sequence number. */
export async function openFrame(key, dir, seq, ct) {
  if (typeof ct !== 'string' || !Number.isSafeInteger(seq) || seq < 1) return null
  try {
    const k = typeof key === 'string' ? await importSessionKey(key) : key
    const plain = await crypto.subtle.decrypt(frameParams(dir, seq), k, fromB64url(ct))
    return new TextDecoder('utf-8', { fatal: true }).decode(plain)
  } catch {
    return null
  }
}

/** `twb1.<port>.<offerId>.<secret>` from the workbench settings page. */
export function parsePairingCode(code) {
  const m = /^twb1\.(\d{2,5})\.([A-Za-z0-9_-]{8,64})\.([A-Za-z0-9_-]{16,128})$/.exec(String(code ?? '').trim())
  if (!m) return null
  const port = Number(m[1])
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return null
  return { port, offerId: m[2], secret: m[3] }
}

export function isB64urlToken(value, minLen = 16, maxLen = 128) {
  return typeof value === 'string' && value.length >= minLen && value.length <= maxLen && /^[A-Za-z0-9_-]+$/.test(value)
}
